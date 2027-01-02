// npm run check: the checks a change needs, quietly (OPS-15).
//
//   npm run check                         types and lint, plus the checks for the files changed (git diff)
//   npm run check -- --push               before a push: the checks for everything not pushed yet, slow ones too
//   npm run check -- --all                every check, whatever changed or passed (rarely needed)
//   npm run check -- --fast               types and lint only
//   npm run check -- gate perch           the quick checks plus these (part of a name will do)
//   npm run check -- src/components/kit/Luna   the quick checks plus what that path wakes
//   npm run check -- --shots              also every screen at the four iPads (ui:shots, label "check")
//   npm run check -- --port 5198          a second chat's port (5199 is the default; 5173 is Alex's)
//   npm run check -- --all --serial       one check at a time, as if run by hand (slower; for timing)
//   npm run check -- --list               each check, what wakes it, and the command to run it by hand
//   npm run check -- --which              which checks this change would run, and about how long, without running them
//
// A check that already passed on the very files it covers is skipped (OPS-24);
// one named by hand always runs, and so does everything under --all.
//
// Types, lint and the checks with no browser go first, then the browser checks,
// as many as the Mac's cores hold, longest first, on one Vite on 5199, started here and stopped after. The output is one summary line,
// plus details for anything that failed; full logs are kept in a temp folder.
// The know-how skill, checking.md, says how it works and how to add a check.
import { spawn, execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir, availableParallelism } from 'node:os';

const KNOW_HOW = '.claude/skills/know-how';
const APP = 'src/apps/reading/';
const GAMES = `${APP}games/`, LESSONS = `${APP}lessons/`, ENGINE = `${APP}engine/`, PAGES = `${APP}pages/`;
const KIT = 'src/components/kit/', OS = 'src/components/os/', UTILS = 'src/utils/', DATA = 'src/data/';
const SHELL = `${ENGINE}GameShell/`;

// ---- The checks, and the paths that wake each one
// `on` lists path starts (or regexes); a changed file wakes every check it
// matches. A check's own script, or a helper it names (library.mjs,
// sizes.mjs, chrome-path.cjs), wakes it too. `browser` checks share the
// Vite; `cmd` uses PORT, LOG (the log folder) and WAV (a stand-in clip).
// `slow` marks a check of many minutes: a change wakes it only under --push,
// --all or by name. Add a row here when you add a check, with every path that
// can change its answer: a path left out means a run skips it when it shouldn't.
// `cores` is how many a browser check keeps busy, when it opens several pages or
// Chromes at once (OPS-26, measured; the rest use under one): the run fills the
// Mac's cores and no further, since past that every check crawls and some fail
// for no reason.
// `perGame` marks a check that opens every game and takes `games=<folders>`
// (OPS-26): a game's folder that changed is checked alone, and everything again
// when a shared path did. A new check over every game needs it, or it grows
// with each game we add.
// `mayTake` (ms) is for one that can't get under 2 minutes without checking less:
// it's named only past that (OPS-29). Boat Race and Word Quest play whole races
// and trips, four parts at once already.
const node = (file, ...args) => ['node', file, ...args];
const kh = (file, ...args) => node(`${KNOW_HOW}/${file}`, ...args);
// fit-check's rows, and how each kind is drawn: a change there opens them all again
const FIT_PARTS = [0, 1, 2].flatMap(g => [['stories', g, '1/2'], ['stories', g, '2/2'], ['passages', g], ['lessons', g, '1/2'], ['lessons', g, '2/2']]);
const FIT_DRAWN = { stories: [`${GAMES}StoryTime/`], passages: [`${GAMES}TreasureRead/`], lessons: [LESSONS] };
const CHECKS = [
  // -- no browser
  // the skills and docs: every one found, linked and short (npm run know)
  { name: 'know-check', cmd: node('scripts/know.mjs', '--check'), on: ['.claude/', 'docs/', 'CLAUDE.md', 'README.md', 'src/', 'scripts/', 'worker/'] },
  // this table: every file in src watched, every check with a row
  { name: 'table-check', cmd: node('scripts/check-table.mjs'), on: ['src/', 'scripts/check.mjs', `${KNOW_HOW}/`] },
  { name: 'distractor-check', cmd: kh('distractor-check.mjs'), on: [`${ENGINE}distractors.ts`, `${ENGINE}content.ts`, `${ENGINE}deck.ts`, DATA, GAMES, LESSONS] },
  { name: 'deck-check', cmd: kh('deck-check.mjs'), on: [`${ENGINE}deck.ts`, `${ENGINE}practice.ts`, `${ENGINE}lessons.ts`, `${ENGINE}times.ts`, `${ENGINE}content.ts`, DATA, GAMES, LESSONS] },
  { name: 'hear-check', cmd: kh('hear-check.mjs'), on: [`${DATA}lessonRounds.ts`, `${DATA}lessons/kindergarten.ts`, `${DATA}lessons/grade1.ts`, `${DATA}readingCurriculum.ts`] },
  { name: 'passage-check', cmd: kh('passage-check.mjs'), on: [`${ENGINE}content.ts`, `${GAMES}TreasureRead/`] },
  { name: 'story-check', cmd: kh('story-check.mjs'), on: [`${ENGINE}content.ts`, `${DATA}stories.ts`, `${GAMES}StoryTime/`] },
  { name: 'commas-check', cmd: kh('commas-check.mjs'), on: [`${DATA}grade34/commas.ts`, `${GAMES}CommaTrain/commaRules.ts`, `${GAMES}CommaTrain/rounds.ts`, `${ENGINE}deck.ts`] },
  { name: 'bakery-check', cmd: kh('bakery-check.mjs'), on: [`${DATA}bakerySentences.ts`, `${GAMES}SentenceBakery/treats.ts`, `${GAMES}SentenceBakery/lines.ts`, `${KNOW_HOW}/bakery-orders.mjs`] },
  { name: 'mochi-check', cmd: kh('mochi-check.mjs'), on: [`${DATA}hideAndSeek.ts`, `${DATA}grade34/kindsOfWords.ts`, `${GAMES}HideAndSeek/lines.ts`] },
  { name: 'kinds-of-words-check', cmd: kh('kinds-of-words-check.mjs'), on: [`${DATA}grade34/kindsOfWords.ts`, `${GAMES}WordQuest/quest.ts`, `${KNOW_HOW}/kinds-of-words-lexicon.mjs`] },
  { name: 'main-idea-check', cmd: kh('main-idea-check.mjs'), on: [`${DATA}grade34/mainIdea.ts`, `${DATA}grade34/mainIdeaLevel2.ts`] },
  // Boat Race's rules in Node: the river, the moves, the boxes' odds, the questions dealt
  { name: 'boat-race-rules', cmd: kh('boat-race-check.mjs', '--rules'), on: [`${GAMES}BoatRace/race.ts`, `${DATA}grade34/mainIdea`] },
  { name: 'bubble-letters-check', cmd: kh('bubble-letters-check.mjs'), on: [`${GAMES}BubbleSounds/`, `${ENGINE}deck.ts`] },
  { name: 'squishy-check', cmd: kh('squishy-check.mjs'), on: [`${ENGINE}squishies.ts`, `${ENGINE}stickers.ts`] },
  { name: 'read-tense-check', cmd: kh('read-tense-check.mjs'), on: [`${ENGINE}content.ts`, `${ENGINE}luna.ts`, DATA] },
  { name: 'module-refs-check', cmd: kh('module-refs-check.mjs', process.cwd(), 'src/components', 'src/apps', 'src/dev', 'src/App.tsx'), on: [/^src\/.*\.(tsx|module\.scss)$/] },
  { name: 'guide-check', cmd: node('.claude/skills/luna-design/guide-check.mjs', process.cwd()), on: ['.claude/hooks/design-guide.mjs', 'docs/design-system/'] },
  { name: 'guard-check', cmd: node('.claude/skills/backlog/guard-check.mjs', process.cwd()), on: ['.claude/hooks/backlog-guard.mjs', '.claude/hooks/backlog-lib.mjs'] },
  { name: 'voice-audit', cmd: node('scripts/voice/audit.mjs', '--lines-only'), on: ['scripts/voice/', 'public/voice/', `${UTILS}pronunciation.ts`, `${UTILS}phonics.ts`, `${UTILS}voiceClips.ts`, `${UTILS}voiceKeys.ts`, `${UTILS}speechParts.ts`, `${ENGINE}content.ts`, `${ENGINE}luna.ts`, `${ENGINE}lessons.ts`, `${ENGINE}squishies.ts`, DATA, GAMES] },
  { name: 'password-check', build: true, cmd: kh('password-check.mjs'), on: ['worker/', 'gate.html', 'src/gate.tsx', `${OS}SignIn/`, 'wrangler.jsonc'] },
  // -- in a browser, on the shared Vite
  { name: 'kit-check', browser: true, cmd: kh('kit-check.mjs', 'PORT'), on: [KIT, `${UTILS}motion.ts`, 'src/dev/KitPage/', 'src/styles/tokens/'] },
  { name: 'layout-audit', browser: true, cores: 3, slow: true, cmd: kh('layout-audit.mjs', 'PORT'), on: [PAGES, OS, SHELL, `${ENGINE}DoneScreen/`, `${ENGINE}ShelfRows/`, `${GAMES}shared/`, `${LESSONS}shared/`, 'src/styles/', 'src/App.', `${APP}ReadingApp.tsx`] },
  // the browser's Back, Forward and reload on every kind of screen (DES-45)
  ...[['back-check', 'only=screens,windows,gameWindows,chain,guards,lesson,quiet,taps'], ['back-steps-check', 'only=steps,steps34']].map(([name, parts]) => (
    { name, browser: true, cores: 2, cmd: kh('back-check.mjs', 'PORT', parts), on: ['src/navigation/', 'src/main.tsx', 'src/App.tsx', 'src/apps/registry.ts', `${APP}ReadingApp.tsx`, `${UTILS}backLayers.ts`, `${UTILS}pronunciation.ts`, `${KIT}Modal/`, SHELL, `${ENGINE}DoneScreen/`, `${PAGES}Shelf/`, `${PAGES}Hub/`, `${OS}AppHeader/`, `${OS}AppWindow/`, `${OS}SettingsModal/`, `${OS}CheatSheet/`, `${OS}WeekWords/`, `${OS}TrophyModal/`, GAMES, `${KIT}HowTo/`] }
  )),
  { name: 'gate-check', browser: true, cmd: kh('gate-check.mjs', 'PORT'), on: [`${KIT}ChunkyButton/`, `${OS}HomeScreen/`, `${OS}AppHeader/`, `${OS}SettingsModal/`, `${OS}CheatSheet/`] },
  { name: 'theme-check', browser: true, cmd: kh('theme-check.mjs', 'PORT'), on: [`${UTILS}storage.ts`, 'index.html', 'gate.html', `${OS}SettingsModal/`, `${OS}HomeScreen/`, `${OS}StatusBar/`, 'src/styles/tokens/', 'src/styles/base/'] },
  { name: 'fullscreen-check', browser: true, cmd: kh('fullscreen-check.mjs', 'PORT'), on: [`${UTILS}fullscreen.ts`, `${OS}FullscreenButton/`, `${OS}AppHeader/`, `${OS}StatusBar/`, `${KIT}Icon/shapes.tsx`] },
  { name: 'header-title-check', browser: true, cores: 2, perGame: true, cmd: kh('header-title-check.mjs', 'PORT'), on: [`${OS}AppHeader/`, `${OS}FullscreenButton/`, `${KIT}ChunkyButton/`, `${KIT}CountdownPie/`, `${KIT}ProgressBar/`, SHELL, GAMES] },
  { name: 'offline-check', browser: true, cmd: ['node', '--input-type=module', '-e', 'SOURCE:offline-check.mjs', 'LOG/offline-letters.png', 'PORT'], pass: out => /^blocked requests: none$/m.test(out), on: ['src/styles/base/_fonts.scss', 'public/fonts/', 'index.html'] },
  { name: 'icon-check', browser: true, cmd: kh('icon-check.mjs', 'PORT'), on: ['index.html', 'gate.html', 'public/icon', 'public/apple-touch-icon', 'public/manifest.webmanifest'] },
  { name: 'achievements-check', browser: true, cmd: kh('achievements-check.mjs', 'PORT'), on: [`${DATA}achievements.ts`, `${UTILS}storage.ts`, `${OS}TrophyModal/`] },
  { name: 'streak-check', browser: true, cmd: kh('streak-check.mjs', 'PORT'), on: [`${UTILS}storage.ts`] },
  { name: 'audio-engine-check', browser: true, cmd: kh('audio-engine-check.mjs', 'PORT'), on: [`${UTILS}audio.ts`, `${UTILS}audioEngine.ts`, `${UTILS}voiceClips.ts`, `${GAMES}SentenceBakery/readWords.ts`] },
  { name: 'stale-index-check', browser: true, cmd: kh('stale-index-check.cjs', 'PORT'), on: [`${UTILS}voiceClips.ts`, `${UTILS}voiceKeys.ts`, `${UTILS}pronunciation.ts`] },
  { name: 'settings-offline-check', browser: true, cmd: kh('settings-offline-check.mjs', 'PORT'), on: [`${OS}SettingsModal/`, `${UTILS}voiceClips.ts`] },
  { name: 'unlock-all-check', browser: true, cmd: kh('unlock-all-check.mjs', 'PORT'), on: [`${OS}SettingsModal/`, `${UTILS}storage.ts`, `${ENGINE}lessons.ts`, `${PAGES}Hub/`, 'src/navigation/', `${APP}ReadingApp.tsx`, `${KIT}LessonCard/`, `${KIT}Switch/`, `${GAMES}CommaTrain/save.ts`, `${GAMES}CommaTrain/ClassTrain.tsx`, `${GAMES}SentenceBakery/save.ts`, `${GAMES}SentenceBakery/BakeryCase.tsx`, `${GAMES}HideAndSeek/save.ts`, `${GAMES}HideAndSeek/FriendClub.tsx`, `${GAMES}WordQuest/quest.ts`, `${GAMES}WordQuest/QuestStart.tsx`, `${GAMES}WordQuest/useQuest.ts`, `${GAMES}WordQuest/Explorers.tsx`, `${ENGINE}squishies.ts`, `${ENGINE}ShelfRows/`, `${PAGES}Shelf/`, `${DATA}achievements.ts`, `${OS}TrophyModal/`, 'src/types/user.ts', `${UTILS}unlock.ts`, 'scripts/dev-unlock.mjs', 'vite.config.ts'] },
  { name: 'settings-audit', browser: true, cmd: kh('settings-audit.mjs', 'PORT'), on: [`${OS}SettingsModal/`, `${UTILS}audio.ts`, `${UTILS}pronunciation.ts`] },
  { name: 'luna-talk-check', browser: true, cmd: kh('luna-talk-check.mjs', 'PORT'), on: [`${KIT}Luna/`, `${UTILS}useSpeaking.ts`] },
  { name: 'perch-check', browser: true, cmd: kh('perch-check.mjs', 'PORT'), on: [`${KIT}Luna/`, `${KIT}SpeechBubble/`, SHELL, `${GAMES}shared/StagePrompt/`, `${GAMES}FeedLuna/`] },
  { name: 'greeting-check', browser: true, cmd: kh('greeting-check.mjs', 'PORT'), on: [`${PAGES}Hub/`, `${ENGINE}luna.ts`, 'src/navigation/', `${APP}ReadingApp.tsx`] },
  { name: 'skill-say-check', browser: true, cmd: kh('skill-say-check.mjs', 'PORT'), on: [`${KIT}SkillCard/`, `${PAGES}Hub/`, `${ENGINE}buckets.ts`] },
  { name: 'library-fit-check', browser: true, cmd: kh('library-fit-check.mjs', 'PORT'), on: [`${PAGES}Hub/`, `${KIT}SkillCard/`, `${KIT}LessonCard/`, `${ENGINE}ShelfRows/`] },
  { name: 'lesson-order-check', browser: true, cmd: kh('lesson-order-check.mjs', 'PORT'), on: [`${ENGINE}lessons.ts`, `${ENGINE}practice.ts`, `${KIT}LessonCard/`, `${PAGES}Hub/`, `${DATA}lessons/`, `${DATA}readingCurriculum.ts`] },
  { name: 'hear-play-check', browser: true, cmd: kh('hear-play-check.mjs', 'PORT'), on: [`${LESSONS}HearSounds/`, `${LESSONS}shared/`, `${KIT}ListenCue/`] },
  { name: 'change-play-check', browser: true, cmd: kh('change-play-check.mjs', 'PORT'), on: [`${LESSONS}ChangeSound/`, `${LESSONS}shared/`] },
  { name: 'cheatsheet-check', browser: true, cmd: kh('cheatsheet-check.mjs', 'PORT'), on: [`${OS}CheatSheet/`, `${ENGINE}lessons.ts`, `${ENGINE}buckets.ts`] },
  { name: 'game-tag-check', browser: true, cmd: kh('game-tag-check.mjs', 'PORT'), on: [GAMES, `${ENGINE}types.ts`, `${DATA}readingCurriculum.ts`, `${KIT}Chip/`, `${KIT}Tile/`, `${PAGES}Hub/`, `${OS}CheatSheet/`] },
  { name: 'grade-shelf-check', browser: true, cmd: kh('grade-shelf-check.mjs', 'PORT'), on: [GAMES, `${ENGINE}types.ts`, `${ENGINE}lessons.ts`, `${DATA}readingCurriculum.ts`, 'src/types/reading.ts', `${PAGES}Hub/`, `${PAGES}GradeSelect/`, `${OS}CheatSheet/`, `${OS}SettingsModal/`, 'src/navigation/', `${APP}ReadingApp.tsx`] },
  { name: 'week-words-check', browser: true, cmd: kh('week-words-check.mjs', 'PORT'), on: [`${OS}WeekWords/`, `${ENGINE}weekWords.ts`, `${GAMES}index.ts`, `${GAMES}SentenceBakery/rounds.ts`, `${DATA}bakerySentences.ts`] },
  ...['good', 'weak', 'older', 'twenty'].map(part => (
    // `twenty` plays 20 rounds twice: what comes back in the second is what it checks
    { name: `practice-${part}`, browser: true, ...(part === 'twenty' && { mayTake: 200000 }), cmd: kh('practice-check.mjs', 'PORT', `only=${part}`), on: [`${ENGINE}practice.ts`, `${ENGINE}deck.ts`, `${ENGINE}lessons.ts`, `${LESSONS}shared/`, `${DATA}lessons/`, `${DATA}lessonRounds.ts`, `${DATA}readingCurriculum.ts`] }
  )),
  { name: 'partway-check', browser: true, cmd: kh('partway-check.mjs', 'PORT'), on: [`${LESSONS}shared/`, `${KIT}LessonCard/`, `${ENGINE}practice.ts`] },
  { name: 'twenty-check', browser: true, cores: 3, cmd: kh('twenty-check.mjs', 'PORT'), on: [`${ENGINE}deck.ts`, `${KIT}ProgressBar/`, SHELL, `${LESSONS}shared/`] },
  { name: 'reveal-check', browser: true, cores: 4, cmd: kh('reveal-check.mjs', 'PORT'), on: [SHELL, `${LESSONS}shared/`] },
  { name: 'answer-check', browser: true, cores: 3, cmd: kh('answer-check.mjs', 'PORT'), on: [SHELL, `${GAMES}shared/`, `${GAMES}index.ts`] },
  { name: 'difficulty-memory-check', browser: true, cmd: kh('difficulty-memory-check.mjs', 'PORT'), on: [SHELL, `${GAMES}LetterHunt/`] },
  { name: 'timer-check', browser: true, cores: 4, cmd: kh('timer-check.mjs', 'PORT'), on: [`${ENGINE}timer.ts`, `${KIT}CountdownPie/`, SHELL] },
  { name: 'time-check', browser: true, cmd: kh('time-check.mjs', 'PORT'), on: [`${ENGINE}times.ts`, `${KIT}LessonCard/`, `${KIT}Tile/`] },
  ...['lesson', 'again', 'game', 'older'].map(part => (
    { name: `stars-${part}`, browser: true, cmd: kh('stars-check.mjs', 'PORT', `only=${part}`), on: [`${ENGINE}stars.ts`, `${KIT}StarRow/`, `${ENGINE}DoneScreen/`] }
  )),
  ...['fast', 'normal', 'slow'].map(part => (
    { name: `star-time-${part}`, browser: true, cmd: kh('star-time-check.mjs', 'PORT', `only=${part}`), on: [`${ENGINE}stars.ts`, `${ENGINE}times.ts`] }
  )),
  ...['first', 'stars', 'last', 'game'].map(part => (
    { name: `moon-${part}`, browser: true, cmd: kh('moon-check.mjs', 'PORT', `only=${part}`), on: [`${KIT}MilestoneMoon/`, `${ENGINE}milestones.ts`, `${ENGINE}DoneScreen/`] }
  )),
  { name: 'shelf-check', browser: true, cmd: kh('shelf-check.mjs', 'PORT'), on: [`${PAGES}Shelf/`, `${ENGINE}ShelfRows/`, `${ENGINE}DoneScreen/`, `${KIT}Squishy/`, `${ENGINE}squishies.ts`] },
  { name: 'shelf-colours-check', browser: true, cmd: kh('shelf-colours-check.mjs', 'PORT'), on: [`${PAGES}Shelf/`, `${ENGINE}ShelfRows/`, `${ENGINE}DoneScreen/`, `${ENGINE}squishies.ts`, `${KIT}Squishy/`, `${UTILS}storage.ts`, 'src/types/user.ts', `${GAMES}WordQuest/quest.ts`, `${GAMES}WordQuest/useQuest.ts`, `${GAMES}WordQuest/Explorers.tsx`, `${GAMES}WordQuest/WorldMap.tsx`, SHELL] },
  { name: 'plank-check', browser: true, cmd: kh('plank-check.mjs', 'PORT'), on: [`${KIT}Squishy/`, `${KIT}PaperCard/`, `${PAGES}Hub/`] },
  { name: 'squeeze-check', browser: true, cmd: kh('squeeze-check.mjs', 'PORT'), on: [`${KIT}Squishy/`, `${ENGINE}firstSqueeze.ts`, `${PAGES}Shelf/`] },
  { name: 'trophy-check', browser: true, cmd: kh('trophy-check.mjs', 'PORT'), on: [`${OS}TrophyModal/`, `${ENGINE}squishies.ts`] },
  { name: 'read-first-check', browser: true, cmd: kh('read-first-check.mjs', 'PORT'), on: [`${LESSONS}SentenceReader/`, `${LESSONS}StoryReader/`, `${LESSONS}ReadAndMatch/`, `${LESSONS}shared/`] },
  { name: 'word-space-check', browser: true, cmd: kh('word-space-check.mjs', 'PORT'), on: [`${LESSONS}SentenceReader/`, `${LESSONS}StoryReader/`, `${LESSONS}shared/`] },
  { name: 'story-lesson-check', browser: true, cmd: kh('story-lesson-check.mjs', 'PORT'), on: [`${LESSONS}StoryReader/`] },
  { name: 'story-speed-check', browser: true, cmd: kh('story-speed-check.mjs', 'PORT'), on: [`${LESSONS}StoryReader/`, `${UTILS}voiceClips.ts`] },
  { name: 'sight-check', browser: true, cmd: kh('sight-check.mjs', 'PORT'), on: [`${LESSONS}SightWordReader/`, `${DATA}lessons/dolch.ts`, `${ENGINE}lessons.ts`] },
  { name: 'blend-gap-check', browser: true, cmd: kh('blend-gap-check.mjs', 'PORT'), on: [`${LESSONS}BlendAndRead/`, `${UTILS}phonics.ts`, `${UTILS}pronunciation.ts`] },
  // every lesson, story and passage at the four iPads, a grade at a time side by
  // side; only what hasn't fit before, as it's written and drawn now (OPS-27)
  ...FIT_PARTS.map(([what, g, part]) => (
    { name: `fit-${what}-g${g}${part ? `-${part[0]}` : ''}`, browser: true, cmd: kh('fit-check.mjs', 'PORT', what, `grade=${g}`, ...(part ? [`part=${part}`] : []), 'SEEN'), on: [...(what === 'lessons' ? [`${DATA}lessons/`, `${DATA}lessonRounds.ts`, `${DATA}readingCurriculum.ts`] : what === 'stories' ? [`${ENGINE}content.ts`, `${DATA}stories.ts`] : [`${ENGINE}content.ts`]), ...FIT_DRAWN[what]] }
  )),
  { name: 'cookie-check', browser: true, cores: 3, cmd: kh('cookie-check.mjs', 'PORT'), on: [`${GAMES}FeedLuna/`, 'src/styles/tokens/_illustration.scss'] },
  { name: 'feed-check', browser: true, cmd: kh('feed-check.mjs', 'PORT'), on: [`${GAMES}FeedLuna/`] },
  { name: 'bubble-check', browser: true, cmd: kh('bubble-check.mjs', 'PORT'), on: [`${GAMES}BubbleSounds/`] },
  { name: 'muddled-check', browser: true, cmd: kh('muddled-check.mjs', 'PORT'), on: [`${GAMES}MemoryMatch/`] },
  { name: 'muddled-twenty-check', browser: true, cmd: kh('muddled-twenty-check.mjs', 'PORT'), on: [`${GAMES}MemoryMatch/`] },
  { name: 'missing-lines-check', browser: true, cmd: kh('missing-lines-check.mjs', 'PORT'), on: [`${GAMES}WhatsMissing/`] },
  { name: 'story-answers-check', browser: true, cmd: kh('story-answers-check.mjs', 'PORT'), on: [`${GAMES}StoryTime/`] },
  { name: 'story-bar-check', browser: true, cmd: kh('story-bar-check.mjs', 'PORT'), on: [`${GAMES}StoryTime/`] },
  { name: 'story-found-space-check', browser: true, cmd: kh('story-found-space-check.mjs', 'PORT'), on: [`${GAMES}StoryTime/`] },
  { name: 'treasure-check', browser: true, cmd: kh('treasure-check.cjs', 'PORT'), pass: out => !/❌|"leak": true/.test(out), on: [`${GAMES}TreasureRead/`] },
  // plays every world, and trips that miss and run out, in four parts at once
  { name: 'word-quest-check', browser: true, cores: 4, mayTake: 180000, cmd: kh('word-quest-check.mjs', 'PORT'), on: [`${GAMES}WordQuest/`, `${DATA}grade34/kindsOfWords.ts`, SHELL, `${ENGINE}DoneScreen/`] },
  // plays races at 1, 2 and 5 players and every length, its four kinds of
  // question, the hint, misses, End race and the done screen, in four parts at once
  { name: 'boat-race-check', browser: true, cores: 4, mayTake: 180000, cmd: kh('boat-race-check.mjs', 'PORT'), on: [`${GAMES}BoatRace/`, `${DATA}grade34/mainIdea`, SHELL, `${ENGINE}DoneScreen/`, `${UTILS}storage.ts`] },
  // the start screen and its save, a round of each level with its misses, the
  // end, the tickets and a new car, the class train and Start a new train
  { name: 'comma-train-check', browser: true, cmd: kh('comma-train-check.mjs', 'PORT'), on: [`${GAMES}CommaTrain/`, `${DATA}grade34/commas.ts`, SHELL, `${ENGINE}DoneScreen/`, `${UTILS}storage.ts`] },
  // Sentence Bakery in three parts, each about a minute: the start page, each way
  // to play with its misses, the countdown and the end; nine whole plays and the
  // case; how to play, a round and all 360 sentences fitting at five sizes
  { name: 'bakery-play-check', browser: true, cores: 4, cmd: kh('bakery-play-check.mjs', 'PORT', 'only=start,cookies,round,other,fix,which,timer,end'), on: [`${GAMES}SentenceBakery/`, `${DATA}bakerySentences.ts`, SHELL, `${ENGINE}DoneScreen/`, `${UTILS}storage.ts`] },
  { name: 'bakery-plays-check', browser: true, cores: 3, cmd: kh('bakery-play-check.mjs', 'PORT', 'only=plays,case'), on: [`${GAMES}SentenceBakery/`, `${DATA}bakerySentences.ts`, SHELL, `${ENGINE}DoneScreen/`, `${UTILS}storage.ts`, `${GAMES}shared/seasons.ts`] },
  { name: 'bakery-fit-check', browser: true, cores: 4, cmd: kh('bakery-play-check.mjs', 'PORT', 'only=front,fit'), on: [`${GAMES}SentenceBakery/`, `${DATA}bakerySentences.ts`, SHELL, `${KIT}HowTo/`, `${KIT}Choice/`, 'src/styles/'] },
  // the power-up key (GAME-17): its table from the start page and the perch,
  // matching each 3rd & 4th game's rules, heard, and the game waiting while it's open
  // how to play, step by step (GAME-18a): the bar, Back, Next and Skip, each line heard, nothing real shown
  { name: 'howto-boat', browser: true, cmd: kh('howto-check.mjs', 'PORT', 'only=boat'), on: [`${GAMES}BoatRace/`, `${DATA}grade34/mainIdea`, `${GAMES}shared/howTo.ts`, `${KIT}HowTo/`, SHELL] },
  { name: 'howto-word', browser: true, cmd: kh('howto-check.mjs', 'PORT', 'only=word'), on: [`${GAMES}WordQuest/`, `${DATA}grade34/kindsOfWords`, `${GAMES}shared/howTo.ts`, `${KIT}HowTo/`, SHELL] },
  { name: 'howto-comma', browser: true, cmd: kh('howto-check.mjs', 'PORT', 'only=comma'), on: [`${GAMES}CommaTrain/`, `${DATA}grade34/commas`, `${GAMES}shared/howTo.ts`, `${KIT}HowTo/`, SHELL] },
  // Mochi's Hide & Seek (GAME-22), in halves that run side by side
  ...[['mochi-play-check', 4, 'only=start,deal,places,words,steps,here,story,tiles'], ['mochi-plays-check', 3, 'only=friends,plays,end,timer,still'], ['mochi-fit-check', 2, 'only=wide'], ['mochi-fit-upright', 3, 'only=upright,phone']].map(([name, cores, parts]) => (
    { name, browser: true, cores, cmd: kh('mochi-play-check.mjs', 'PORT', parts), on: [`${GAMES}HideAndSeek/`, `${DATA}hideAndSeek.ts`, `${DATA}grade34/kindsOfWords.ts`, SHELL, `${ENGINE}DoneScreen/`, `${UTILS}storage.ts`, `${GAMES}shared/seasons.ts`, ...(/fit/.test(name) ? [`${KIT}HowTo/`, `${KIT}Choice/`, `${KIT}StepTracker/`, 'src/styles/'] : []), `${KIT}TapWords/`] }
  )),
  // every done screen: its buttons fit whatever squishy it brings, and the moon covers nothing (BUG-40, BUG-41)
  { name: 'done-check', browser: true, cores: 4, cmd: kh('done-check.mjs', 'PORT'), on: [`${ENGINE}DoneScreen/`, `${ENGINE}ShelfRows/`, `${KIT}MilestoneMoon/`, ...['BoatRace/RaceEnd', 'WordQuest/QuestEnd', 'CommaTrain/TrainEnd', 'CommaTrain/ClassTrain', 'SentenceBakery/BakeryEnd', 'SentenceBakery/BakeryCase', 'HideAndSeek/MochiEnd', 'HideAndSeek/FriendClub'].map(f => `${GAMES}${f}`)] },
  { name: 'howto-mochi', browser: true, cmd: kh('howto-check.mjs', 'PORT', 'only=mochi'), on: [`${GAMES}HideAndSeek/`, `${DATA}hideAndSeek.ts`, `${DATA}grade34/kindsOfWords.ts`, `${GAMES}shared/howTo.ts`, `${KIT}HowTo/`, `${KIT}StepTracker/`, SHELL] },
  { name: 'howto-bakery-build', browser: true, cmd: kh('howto-check.mjs', 'PORT', 'only=build'), on: [`${GAMES}SentenceBakery/`, `${DATA}bakerySentences.ts`, `${GAMES}shared/howTo.ts`, `${KIT}HowTo/`, SHELL] },
  { name: 'howto-bakery-fix', browser: true, cmd: kh('howto-check.mjs', 'PORT', 'only=fix'), on: [`${GAMES}SentenceBakery/`, `${DATA}bakerySentences.ts`, `${GAMES}shared/howTo.ts`, `${KIT}HowTo/`, SHELL] },
  { name: 'howto-bakery-which', browser: true, cmd: kh('howto-check.mjs', 'PORT', 'only=which'), on: [`${GAMES}SentenceBakery/`, `${DATA}bakerySentences.ts`, `${GAMES}shared/howTo.ts`, `${KIT}HowTo/`, SHELL] },
  { name: 'powerup-key-check', browser: true, cmd: kh('powerup-key-check.mjs', 'PORT'), on: [`${GAMES}BoatRace/`, `${GAMES}WordQuest/`, `${GAMES}CommaTrain/`, `${KIT}KeyTable/`, SHELL, `${DATA}grade34/`] },
  { name: 'record-check', browser: true, cmd: kh('record-check.mjs', 'WAV'), on: ['src/dev/RecordPage/', 'scripts/voice/takes-server.mjs'] },
];
// Not run here: speech-check.cjs (a template to copy), the *-shot.mjs and
// other helpers, the Python list checks (they read a drafted list), and the
// luna-board mod's test (`claude plugin test`).

// ---- Arguments
const args = process.argv.slice(2);
const flag = f => args.includes(f);
const portAt = args.indexOf('--port');
const PORT = portAt === -1 ? '5199' : args[portAt + 1];
if (PORT === '5173') { console.error('check: 5173 is Alex\'s dev server; use 5199, or 5198 for a second chat'); process.exit(2); }
// skip the value after --port, only when --port is given (without the guard, -1 + 1 dropped the first name)
const rest = args.filter((a, i) => !a.startsWith('--') && (portAt === -1 || i !== portAt + 1));
const asPath = a => a.includes('/') || /\.\w+$/.test(a);
const names = rest.filter(a => !asPath(a)), paths = rest.filter(asPath);
const all = flag('--all'), push = flag('--push'), fast = flag('--fast'), shots = flag('--shots'), serial = flag('--serial');
const secs = ms => `${Math.round(ms / 1000)}s`;

const wakes = (check, file) =>
  check.on.some(p => (p instanceof RegExp ? p.test(file) : file.startsWith(p)))
  || own(check, file);
// a check's own script, or a helper it names, wakes it
const sources = {};
const sourceOf = check => (sources[check.name] ??= readFileSync(scriptOf(check), 'utf8'));
const scriptOf = check => check.cmd.find(a => /\.(mjs|cjs)$/.test(a))?.replace(/^SOURCE:/, `${KNOW_HOW}/`);
function own(check, file) {
  if (file === scriptOf(check)) return true;
  const helper = file.match(/^(?:\.claude\/skills\/know-how|scripts|scripts\/ui)\/([\w-]+\.(?:mjs|cjs))$/)?.[1];
  if (!helper || CHECKS.some(c => scriptOf(c) === file)) return false;
  const named = new RegExp(`[/'"]${helper.replace(/\./g, '\\.')}['"]`);
  return sourceOf(check).split('\n').some(line => /\bimport\b|\bfrom\b|require/i.test(line) && named.test(line));
}

if (flag('--list')) {
  const rows = CHECKS.map(c => {
    const on = c.on.map(p => (p instanceof RegExp ? String(p) : p)).join(' ');
    return `${c.name}${c.browser ? ' (browser)' : ''}\n  wakes on: ${on}\n  by hand:  ${handCommand(c)}\n`;
  });
  // written out before the exit: cut off on a busy machine, table-check said the last rows were missing
  await new Promise(done => process.stdout.write(rows.join(''), done));
  process.exit(0);
}

function handCommand(c) {
  const cmd = c.cmd.filter(a => a !== 'SEEN').map(a => a === 'PORT' ? PORT : a === 'WAV' ? '<stand-in.wav>' : a.replace(/^LOG\//, '<out>/'))
    .map(a => (a === process.cwd() ? '"$PWD"' : a));
  const i = cmd.findIndex(a => a.startsWith('SOURCE:'));
  if (i !== -1) cmd[i] = `"$(cat ${KNOW_HOW}/${cmd[i].slice(7)})"`;
  return `${c.build ? 'npm run build && ' : ''}${cmd.join(' ')}`;
}

// ---- Which checks
const git = (...a) => execFileSync('git', ['-c', 'core.quotePath=off', ...a], { encoding: 'utf8', maxBuffer: 1 << 28 }).split('\n').filter(Boolean);
const changedFiles = since => [...new Set([...git('diff', '--name-only', since), ...git('ls-files', '--others', '--exclude-standard')])];
// a package that changed, or Vite's setup, can change any check's answer
const EVERY = ['package-lock.json', 'vite.config.ts'];
/**
 * Whether these changed files call for every check. A package that's only been
 * added can't: nothing used it before, so the files that use it now have
 * changed too, and wake their own checks (Alex, 2026-12-29).
 */
function callsForEvery(files, since) {
  if (files.includes('vite.config.ts')) return true;
  if (!files.includes('package-lock.json')) return false;
  const packages = text => JSON.parse(text).packages;
  const was = packages(execFileSync('git', ['show', `${since}:package-lock.json`], { encoding: 'utf8', maxBuffer: 1 << 28 }));
  const now = packages(readFileSync('package-lock.json', 'utf8'));
  // '' is the app itself, whose list of packages an added one is on
  return Object.keys(was).some(name => name !== '' && JSON.stringify(was[name]) !== JSON.stringify(now[name]));
}

// ---- What already passed (OPS-24): each check's last pass, with a
// fingerprint of the files that wake it, and how long it took. On this Mac
// only; losing the file just runs the checks again.
const PASSED = 'node_modules/.cache/luna-check.json';
const passed = existsSync(PASSED) ? JSON.parse(readFileSync(PASSED, 'utf8')) : {};
/** Each check's last time, from before this run. */
const wasMs = Object.fromEntries(Object.entries(passed).map(([name, p]) => [name, p.ms]));
const hashOf = lines => createHash('sha1').update(lines.join('\n')).digest('hex');
let contents;
/** Every file git knows or would add, as [path, its content's hash]; Luna's clips, thousands of them, count as one. */
function fileContents() {
  if (contents) return contents;
  const files = new Map(git('ls-files', '-s').map(l => [l.slice(l.indexOf('\t') + 1), l.split(' ')[1]]));
  const edited = [...new Set([...git('ls-files', '-m'), ...git('ls-files', '--others', '--exclude-standard')])];
  const here = edited.filter(f => existsSync(f));
  const hashes = here.length ? execFileSync('git', ['hash-object', '--stdin-paths'], { input: here.join('\n'), encoding: 'utf8', maxBuffer: 1 << 28 }).split('\n') : [];
  for (const f of edited) files.delete(f);
  here.forEach((f, i) => files.set(f, hashes[i]));
  const CLIPS = 'public/voice/';
  const clips = [...files].filter(([f]) => f.startsWith(CLIPS)).map(e => e.join(' ')).sort();
  contents = [...files].filter(([f]) => !f.startsWith(CLIPS));
  if (clips.length) contents.push([CLIPS, hashOf(clips)]);
  return contents;
}
const fingerprint = c => hashOf(fileContents().filter(([f]) => EVERY.includes(f) || wakes(c, f)).map(e => e.join(' ')).sort());
// ---- A check over every game, one game at a time (OPS-26): a fingerprint for
// each game's folder, and one for the rest of what wakes it. No game uses
// another's files. The games' list only names them, so a new game is just a
// folder that hasn't passed yet.
const GAME_FILE = new RegExp(`^${GAMES}(?!shared/)([^/]+)/`);
function gamePrints(c) {
  const byGame = {}, shared = [];
  for (const [f, hash] of fileContents()) {
    if (!EVERY.includes(f) && !wakes(c, f)) continue;
    const game = f.match(GAME_FILE)?.[1];
    if (game) (byGame[game] ??= []).push(`${f} ${hash}`);
    else if (f !== `${GAMES}index.ts`) shared.push(`${f} ${hash}`);
  }
  return { shared: hashOf(shared.sort()), games: Object.fromEntries(Object.entries(byGame).map(([g, lines]) => [g, hashOf(lines.sort())])) };
}
/** The folders of the games to check, or null for every game. */
function gamesToCheck(c) {
  // a path given by hand: its own game, when that's all it names
  if (paths.length) {
    const named = paths.map(p => (p.endsWith('/') ? p : `${p}/`).match(GAME_FILE)?.[1]);
    return named.every(Boolean) ? [...new Set(named)] : null;
  }
  const was = passed[c.name], now = prints.get(c.name).byGame;
  if (!was?.games || was.shared !== now.shared) return null;
  const changed = Object.keys(now.games).filter(g => was.games[g] !== now.games[g]);
  return changed.length ? changed : null;
}

/** Keeps a check's time, and its pass; a failure forgets the pass. Read afresh, as a second chat may have written too. */
function remember({ label, ok, ms }, { print, byGame }, only) {
  const now = existsSync(PASSED) ? JSON.parse(readFileSync(PASSED, 'utf8')) : {};
  // some of the games failed: the others' passes still stand
  const kept = only && now[label]?.games ? { shared: now[label].shared, games: now[label].games } : {};
  now[label] = { print: ok ? print : null, ms, ...(ok ? byGame : kept) };
  mkdirSync('node_modules/.cache', { recursive: true });
  writeFileSync(PASSED, JSON.stringify(now, null, 1));
}
let picked = [];
if (all) picked = CHECKS;
else if (names.length || paths.length) {
  // a check's whole name picks just that one ("shelf-check" isn't "grade-shelf-check" too); part of a name picks every match
  const byName = n => (CHECKS.some(c => c.name === n) ? CHECKS.filter(c => c.name === n) : CHECKS.filter(c => c.name.includes(n)));
  const unknown = names.filter(n => !byName(n).length);
  if (unknown.length) { console.error(`check: no check matches ${unknown.join(', ')} (npm run check -- --list)`); process.exit(2); }
  picked = CHECKS.filter(c => names.some(n => byName(n).includes(c)) || paths.some(p => wakes(c, p)));
} else if (!fast) {
  const since = push ? 'origin/main' : 'HEAD';
  const files = changedFiles(since);
  picked = callsForEvery(files, since) ? CHECKS : CHECKS.filter(c => files.some(f => wakes(c, f)));
  // a new package goes in every game: the checks that open them all see it load
  if (files.includes('package-lock.json')) picked = CHECKS.filter(c => picked.includes(c) || c.perGame);
}
// what a change woke, less what already passed on these very files
const prints = new Map(picked.map(c => [c.name, { print: fingerprint(c), byGame: c.perGame && gamePrints(c) }]));
const already = all || names.length || paths.length ? [] : picked.filter(c => passed[c.name]?.print === prints.get(c.name).print);
picked = picked.filter(c => !already.includes(c));
// a slow check (`slow`, many minutes on its own) waits for --push, or its name
const leftForPush = all || push || names.length ? [] : picked.filter(c => c.slow);
picked = picked.filter(c => !leftForPush.includes(c));
// one named by hand, or under --all, opens every game
const onlyGames = new Map(all || names.length ? [] : picked.filter(c => c.perGame).map(c => [c.name, gamesToCheck(c)]).filter(([, games]) => games));
const browser = picked.filter(c => c.browser), plain = picked.filter(c => !c.browser);
const cores = Math.max(1, availableParallelism() - 1);
const needs = c => Math.min(c.cores ?? 1, cores);
/** About how long this run takes, from each check's last time: the longest one, or all of them shared over the cores. */
const estimate = () => {
  const lasts = picked.map(c => ({ ms: passed[c.name]?.ms ?? 60000, cores: needs(c) }));
  const ms = 25000 + Math.max(0, ...lasts.map(l => l.ms), lasts.reduce((n, l) => n + l.ms * l.cores, 0) / cores);
  return ms < 90000 ? 'about a minute' : `about ${Math.round(ms / 60000)} min`;
};
if (flag('--which')) {
  const slow = leftForPush.length ? ` (slow, left for --push: ${leftForPush.map(c => c.name).join(' ')})` : '';
  const skipped = already.length ? ` (already passed, skipped: ${already.map(c => c.name).join(' ')})` : '';
  console.log(`${picked.map(c => c.name + (onlyGames.has(c.name) ? `[${onlyGames.get(c.name).join(',')}]` : '')).join(' ') || 'only types and lint'}${slow}${skipped}${picked.length ? `: ${estimate()}` : ''}`);
  process.exit(0);
}

// ---- One Vite on PORT, for the browser checks (and --shots)
const APP_URL = `http://localhost:${PORT}/`;
const listening = async () => { try { return (await fetch(APP_URL)).ok; } catch { return false; } };
let vite;
const stopVite = () => { if (vite) { try { process.kill(-vite.pid); } catch { /* gone */ } vite = null; } };
async function startVite() {
  if (await listening()) {
    console.error(`check: something already answers on ${PORT} (another check?). Wait for it, stop it, or pass --port 5198.`);
    process.exit(2);
  }
  vite = spawn('node_modules/.bin/vite', ['--port', PORT, '--strictPort'], { stdio: 'ignore', detached: true });
  const end = Date.now() + 30000;
  while (!(await listening())) {
    if (Date.now() > end) { console.error(`check: Vite on ${PORT} never answered`); stopVite(); process.exit(2); }
    await new Promise(r => setTimeout(r, 200));
  }
}
process.on('exit', stopVite);
process.on('SIGINT', () => process.exit(130));
process.on('SIGTERM', () => process.exit(143));

// ---- Run it all side by side
const logDir = mkdtempSync(join(tmpdir(), 'luna-check-'));
const started = Date.now();

/** Runs a command, its output to a log; resolves { label, ok, out, ms }. */
const run = (label, cmd, pass) => new Promise(resolve => {
  const t0 = Date.now();
  const p = spawn(cmd[0], cmd.slice(1), { env: { ...process.env, FORCE_COLOR: '0' } });
  let out = '';
  p.stdout.on('data', d => { out += d; });
  p.stderr.on('data', d => { out += d; });
  p.on('close', code => {
    writeFileSync(join(logDir, `${label}.log`), out);
    resolve({ label, ok: pass ? code === 0 && pass(out) : code === 0, out, ms: Date.now() - t0 });
  });
});

let wav;
function standInWav() {
  // a second of a quiet tone, for the recording page's stand-in microphone
  if (!wav) {
    wav = join(logDir, 'stand-in.wav');
    execFileSync('node_modules/ffmpeg-static/ffmpeg', ['-loglevel', 'error', '-f', 'lavfi', '-i', 'sine=frequency=220:duration=1.5', '-ac', '1', '-ar', '24000', wav]);
  }
  return wav;
}
/** What already fit, for fit-check: its marks, and a stamp of how its screens are drawn. By name or under --all it opens everything. */
const seenFor = c => {
  const what = c.cmd.find(a => a in FIT_DRAWN);
  const drawn = f => EVERY.includes(f) || f.startsWith('src/styles/') || FIT_DRAWN[what].some(p => f.startsWith(p)) || /\/(fit-check|fit-measure)\.mjs$/.test(f);
  mkdirSync('node_modules/.cache/luna-fit', { recursive: true });
  return [`seen=node_modules/.cache/luna-fit/${c.name}.json`, `stamp=${hashOf(fileContents().filter(([f]) => drawn(f)).map(e => e.join(' ')).sort())}`, ...(all || names.length ? ['afresh'] : [])];
};
const commandOf = c => c.cmd.flatMap(a => {
  if (a === 'SEEN') return seenFor(c);
  if (a === 'PORT') return PORT;
  if (a === 'WAV') return standInWav();
  if (a.startsWith('LOG/')) return join(logDir, a.slice(4));
  if (a.startsWith('SOURCE:')) return readFileSync(`${KNOW_HOW}/${a.slice(7)}`, 'utf8');
  return a;
});
// The build goes first, before Vite starts: it writes dist/*.html, and a new
// .html anywhere in the repo reloads every page Vite serves (know-how).
let built;
if (picked.some(c => c.build)) built = await run('build', ['node_modules/.bin/vite', 'build', '--logLevel', 'error']);
const runCheck = async c => {
  const only = onlyGames.get(c.name);
  const cmd = [...commandOf(c), ...(only ? [`games=${only.join(',')}`] : [])];
  const result = c.build && !built.ok ? { ...built, label: c.name } : await run(c.name, cmd, c.pass);
  // the files as they were when it started, so an edit during the run runs it again
  remember(result, prints.get(c.name), only);
  return result;
};

if (browser.length) {
  console.log(`check: ${picked.length} checks, ${estimate()}`);
  await startVite();
}
const QUICK = [['types', ['node_modules/.bin/tsc', '-b']], ['lint', ['npm', 'run', 'lint', '--silent']]];
let quickResults, plainResults;
const browserResults = [];
if (serial) {
  // one at a time, as if each were run by hand: the baseline for timing
  quickResults = []; plainResults = [];
  for (const [label, cmd] of QUICK) quickResults.push(await run(label, cmd));
  for (const c of plain) plainResults.push(await runCheck(c));
  for (const c of browser) browserResults.push(await runCheck(c));
} else {
  // the longest first, so none is left running alone at the end
  const lasts = c => passed[c.name]?.ms ?? (c.slow ? Infinity : 60000);
  const inTurn = (checks, atOnce, results) => {
    const queue = [...checks].sort((a, b) => (lasts(a) === lasts(b) ? 0 : lasts(b) - lasts(a)));
    return Array.from({ length: Math.min(atOnce, queue.length) }, async () => {
      while (queue.length) results.push(await runCheck(queue.shift()));
    });
  };
  // the browser checks, as many as the cores hold: the longest that fits goes next
  const fill = checks => new Promise(resolve => {
    const queue = [...checks].sort((a, b) => (lasts(a) === lasts(b) ? 0 : lasts(b) - lasts(a)));
    let free = cores, running = 0;
    const next = () => {
      if (!queue.length && !running) return resolve();
      for (let i = queue.findIndex(c => needs(c) <= free); i !== -1; i = queue.findIndex(c => needs(c) <= free)) {
        const [c] = queue.splice(i, 1);
        free -= needs(c);
        running += 1;
        runCheck(c).then(r => { browserResults.push(r); free += needs(c); running -= 1; next(); });
      }
    };
    next();
  });
  // types, lint and the no-browser checks first, then the browsers (OPS-26):
  // side by side, a 15 s check took 215
  plainResults = [];
  [quickResults] = await Promise.all([Promise.all(QUICK.map(([label, cmd]) => run(label, cmd))), ...inTurn(plain, 3, plainResults)]);
  await fill(browser);
}
stopVite();
writeFileSync(join(logDir, 'timings.txt'), [...quickResults, ...plainResults, ...browserResults]
  .map(r => `${secs(r.ms).padStart(5)}  ${r.ok ? 'ok  ' : 'FAIL'}  ${r.label}`).join('\n') + '\n');
let shotsResult;
if (shots) shotsResult = await run('ui-shots', ['node', 'scripts/ui/shots.mjs', '--label', 'check', '--port', PORT]);

// ---- Report: one line, then only what failed
const results = [...quickResults, ...plainResults, ...browserResults, ...(shotsResult ? [shotsResult] : [])];
const failed = results.filter(r => !r.ok);
const checks = [...plainResults, ...browserResults];
const steps = checks.reduce((n, r) => n + (r.out.match(/^\s*(✅|✓)/gm) ?? []).length, 0);
const parts = [quickResults.every(r => r.ok) ? 'types, lint ok' : `${quickResults.filter(r => !r.ok).map(r => r.label).join(', ')} failed`];
if (checks.length) {
  const order = picked.map(c => c.name);
  const named = [...checks].sort((a, b) => order.indexOf(a.label) - order.indexOf(b.label)).map(r => r.label.replace(/-check$/, ''));
  parts.push(`${checks.filter(r => r.ok).length}/${checks.length} checks ok (${named.join(', ')}: ${steps} steps)`);
} else if (!fast) parts.push('no other checks needed');
if (already.length) parts.push(`${already.length} skipped, already passed on these files`);
if (leftForPush.length) parts.push(`slow, left for --push: ${leftForPush.map(c => c.name).join(', ')}`);
if (shotsResult) parts.push(shotsResult.ok ? 'screenshots in screenshots/check/' : 'ui:shots failed');
// over 2 minutes is where the last slowdowns began unseen (OPS-26); a `slow` row is known to be
const OVER_MS = 120000;
const over = checks.filter(r => r.ms > (CHECKS.find(c => c.name === r.label)?.mayTake ?? OVER_MS) && !CHECKS.find(c => c.name === r.label)?.slow).sort((a, b) => b.ms - a.ms);
const logs = all || push || serial ? ` (logs and timings: ${logDir})` : '';
console.log(`check: ${failed.length ? 'FAILED' : 'ok'}: ${parts.join('; ')} in ${secs(Date.now() - started)}${logs}`);
if (over.length) console.log(`⏱ over 2 minutes: ${over.map(r => `${r.label} ${secs(r.ms)}`).join(', ')}. Speed it up, split it, or log a ticket (know-how, checking.md, "Keeping it quick").`);
// one that takes half as long again as last time is where it starts (OPS-28)
const slower = checks.filter(r => r.ok && !onlyGames.has(r.label) && r.ms > 45000 && wasMs[r.label] && r.ms > wasMs[r.label] * 1.5 && !over.includes(r));
if (slower.length) console.log(`⏱ slower than last time: ${slower.map(r => `${r.label} ${secs(r.ms)} (was ${secs(wasMs[r.label])})`).join(', ')}. If what you added did it, "Keeping it quick" says how to stop it growing.`);
for (const r of failed) {
  console.log(`\n✗ ${r.label} (${secs(r.ms)}), full log: ${join(logDir, `${r.label}.log`)}`);
  const fails = r.out.split('\n').filter(l => /^\s*(❌|✗|FAIL\b)/.test(l));
  const lines = fails.length ? fails : r.out.trim().split('\n').slice(-25);
  console.log(lines.slice(0, 25).map(l => `  ${l.trim()}`).join('\n'));
  if (lines.length > 25) console.log(`  … and ${lines.length - 25} more`);
}
process.exitCode = failed.length ? 1 : 0;
