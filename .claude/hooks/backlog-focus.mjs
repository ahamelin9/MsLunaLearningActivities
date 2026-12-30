#!/usr/bin/env node
// UserPromptSubmit hook: hands Claude the current agenda from the backlog
// (kanban/) with every message, so a request for other work gets a quick
// priority check (rules in .claude/skills/focus/SKILL.md), plus anything in the
// backlog that breaks its rules, so a half-finished deletion gets tidied. It
// never blocks a prompt, and it stays silent if the backlog is missing or
// unreadable. Since OPS-10 it also says where the session runs (Alex's Mac, or
// a cloud session: the git rule differs) and how much waits in the voice queue.

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { checkBacklog, loadBacklog, parseBacklog } from './backlog-lib.mjs';

// a notice that a background command ended isn't Alex asking for something, so
// it needs no agenda (OPS-30)
try {
  const { prompt = '' } = JSON.parse(readFileSync(0, 'utf8'));
  if (/^\s*(\[SYSTEM NOTIFICATION|<task-notification>)/.test(prompt)) process.exit(0);
} catch {
  // nothing to read: give the agenda
}

const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();

// Alex works on a Mac; a Claude Code cloud session runs on Linux (OPS-10)
const onMac = process.platform === 'darwin';
let queued = 0;
try {
  queued = readFileSync(join(root, '.claude/skills/voice-queue/queue.md'), 'utf8')
    .split('\n')
    .filter(line => line.startsWith('- ')).length;
} catch {
  // no queue file: nothing waiting
}

let backlog;
try {
  backlog = loadBacklog(root);
} catch {
  process.exit(0);
}
const { text, mode, missing, unlinked } = backlog;

const { phase, now, next, tickets } = parseBacklog(text);
const { blocking, warnings } = checkBacklog(text);

const inProgress = tickets.filter(t => /^in progress/i.test(t.status));
const blocked = tickets.filter(t => /^blocked/i.test(t.status));
const openP0 = tickets.filter(t => t.priority === 'P0');
// it comes with every message, so a long Now or Next is cut (OPS-30)
const MOST = 450;
const short = s => (s.length > MOST ? `${s.slice(0, s.lastIndexOf(' ', MOST))} … (cut here: shorten it in kanban/README.md)` : s);
const list = ts => (ts.length ? ts.map(t => `${t.id} ${t.title}`).join('; ') : 'none');
const problems = [
  ...blocking,
  ...warnings,
  ...missing.map(f => `${f} is linked from kanban/README.md but doesn't exist.`),
  ...unlinked.map(f => `${f} isn't linked from kanban/README.md, so it isn't part of the backlog.`)
];

const context = [
  `Backlog agenda (${mode === 'kanban' ? 'kanban/' : 'BACKLOG.md'}):`,
  `- ${phase}`,
  `- Now: ${short(now)} | Next: ${short(next)}`,
  '- What waits on Alex or the teacher: the lists under Now / Next in kanban/README.md',
  `- In progress: ${list(inProgress)}${blocked.length ? ` | Blocked: ${list(blocked)}` : ''}`,
  `- Open P0: ${openP0.map(t => t.id).join(', ') || 'none'}`,
  ...(problems.length ? [`- Backlog needs tidying: ${problems.join(' ')}`] : []),
  onMac
    ? '- Session: on Alex\'s Mac. Alex runs git himself (suggest commits, never run them).'
    : '- Session: a cloud session. Claude commits (code, then close-out) and pushes only on Alex\'s OK (backlog skill, "Git").',
  ...(queued
    ? [`- Voice queue: ${queued} waiting (voice-queue skill)${onMac ? ': render them before other work.' : ', for the next session on the Mac.'}`]
    : []),
  'Focus check (focus skill): if this message starts new work that is not the in-progress or Now ticket, open your reply with one line naming what is next on the agenda and how this request ranks against it, then do what was asked: the user decides. Offer to log untracked work as a ticket. Skip this for questions, chat, and work on the current ticket.'
].join('\n');

process.stdout.write(
  JSON.stringify({ hookSpecificOutput: { hookEventName: 'UserPromptSubmit', additionalContext: context } })
);
