// Mochi's Hide & Seek's content check (GAME-22b): holds the hiding spots and
// the sentences in src/data/hideAndSeek.ts to the rules at the top of that
// file, and Luna's lines for them (HideAndSeek/lines.ts). No browser. Exits 1
// if anything breaks one.
//
//   node .claude/skills/know-how/mochi-check.mjs            # this tree
//   node .claude/skills/know-how/mochi-check.mjs <src-root> # another copy
//
// - each thing has at least 3 places, none twice, no two that could both be
//   true of one picture; at least 16 things, 72 pictures, 4 with each place;
// - 120 sentences or more for 1st & 2nd grade, 5 to 7 words; 120 for 3rd & 4th, 7 to
//   10 words (GAME-25) and 25 prepositions; 7 to 15 in 100 start with theirs; no
//   preposition in more than 1 in 8 of a set; none twice;
// - a capital first and none after but a name's or "I"; a comma after a phrase
//   that starts its sentence and nowhere else; a period last;
// - one preposition, and no other word that could be one; its phrase has one
//   noun or pronoun, last; no form of "be"; no word said two ways;
// - the same word has the same tag everywhere (but her: pos or pro);
// - what each preposition tells has its line, naming it; no line is for none;
// - every kind of word has its miss line, in step 1, and step 2 if it's ever
//   inside a phrase;
// - level 5: 60 of each, every marked word in both jobs; one that isn't a
//   preposition is last ("alone", "verb"), or "to" with a verb after it.
// A self-test plants one fault per rule first, so a rule that stops working
// fails too.

import { build } from 'esbuild';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const root = resolve(process.argv[2] ?? repo);
const out = mkdtempSync(join(tmpdir(), 'mochi-check-'));
await build({
  stdin: { contents: `export * from './src/data/hideAndSeek'; export * from './src/apps/reading/games/HideAndSeek/lines';`, resolveDir: root, loader: 'ts' },
  bundle: true, format: 'esm', platform: 'node', outfile: join(out, 'bundle.mjs'), alias: { '@': join(root, 'src') }, logLevel: 'error'
});
const D = await import(pathToFileURL(join(out, 'bundle.mjs')).href);
rmSync(out, { recursive: true, force: true });

/** Every word that can be a preposition: only a sentence's own may be in it. */
const PREPOSITIONS = new Set('aboard about above across after against along alongside amid among around as at before behind below beneath beside besides between beyond by concerning despite down during except for from in inside into like near of off on onto opposite out outside over past per since through throughout till to toward towards under underneath unlike until up upon via with within without'.split(' '));
const BE = new Set('am is are was were be been being'.split(' '));
/** Said two ways: the voice may pick the other. */
const TWO_WAYS = new Set('bow bowed bows close content desert dove lead live lives minute object read record refuse row sow tear tears use wound'.split(' '));
const NAMES = new Set('Sam Mia Mom Dad Grandma Grandpa Monday Tuesday Wednesday Thursday Friday Saturday Sunday I'.split(' '));
const TWO_TAGS = new Set(['her', 'his']);
/** The verbs that come after level 5's "to". */
const VERBS = new Set('swim paint lock walk dance bake find'.split(' '));
const SETS = { GRADE2_SENTENCES: { name: '1st & 2nd', least: 120, words: [5, 7], preps: 15 }, GRADE34_SENTENCES: { name: '3rd & 4th', least: 120, words: [7, 10], preps: 25 } };

function spotBreaks({ THINGS, PLACES, CLASH }) {
  const breaks = [], count = Object.fromEntries(Object.keys(PLACES).map(p => [p, 0]));
  for (const [id, { places }] of Object.entries(THINGS)) {
    if (places.length < 3) breaks.push(`${id}: ${places.length} places, wants 3 for two wrong answers`);
    if (new Set(places).size < places.length) breaks.push(`${id}: a place twice`);
    for (const [a, b] of CLASH) if (places.includes(a) && places.includes(b)) breaks.push(`${id}: "${PLACES[a]}" and "${PLACES[b]}" could both be true`);
    for (const p of places) count[p]++;
  }
  const all = Object.values(count).reduce((n, c) => n + c, 0);
  if (Object.keys(THINGS).length < 16) breaks.push(`${Object.keys(THINGS).length} things, wants 16`);
  if (all < 72) breaks.push(`${all} pictures, wants 72`);
  for (const [p, n] of Object.entries(count)) if (n < 4) breaks.push(`"${PLACES[p]}" has ${n} pictures, wants 4`);
  return breaks;
}

function sentenceBreaks(s, [min, max]) {
  const breaks = [], { words, prep, object } = s, low = words.map(w => w.word.toLowerCase());
  if (words.length < min || words.length > max) breaks.push(`${words.length} words, wants ${min} to ${max}`);
  if (!/^[A-Z]/.test(s.text)) breaks.push('no capital first');
  if (!/[a-z]\.$/.test(s.text)) breaks.push('no period last');
  words.forEach((w, i) => {
    if (i && /[A-Z]/.test(w.word) && !NAMES.has(w.word)) breaks.push(`a capital in "${w.word}"`);
    const comma = prep === 0 && i === object;
    if ((w.after === ',') !== comma) breaks.push(comma ? 'no comma after the phrase it starts with' : `a comma after "${w.word}"`);
    if (i !== prep && (PREPOSITIONS.has(low[i]) || w.tag === 'prep')) breaks.push(`"${w.word}" could be a preposition too`);
    if (BE.has(low[i])) breaks.push(`has "${w.word}", which tells nothing that happens`);
    if (TWO_WAYS.has(low[i])) breaks.push(`"${w.word}" is said two ways`);
  });
  if (words[prep].tag !== 'prep' || !PREPOSITIONS.has(low[prep])) breaks.push('its phrase doesn\'t start with a preposition');
  if (prep !== 0 && object !== words.length - 1) breaks.push('words after its phrase');
  const named = words.slice(prep, object + 1).filter(w => w.tag === 'n' || w.tag === 'pro');
  if (named.length !== 1 || !['n', 'pro'].includes(words[object].tag)) breaks.push(`its phrase has ${named.length} nouns, or doesn't end with one`);
  return breaks;
}

function setBreaks(data) {
  const breaks = [], seen = new Map(), tags = new Map(), said = new Set(), kinds = new Set(), inside = new Set();
  for (const [key, { name, least, words, preps }] of Object.entries(SETS)) {
    const list = data[key], used = {};
    if (list.length < least) breaks.push(`${name}: ${list.length} sentences, wants ${least}`);
    for (const s of list) {
      for (const b of sentenceBreaks(s, words)) breaks.push(`${name}: "${s.text}" ${b}`);
      if (seen.has(s.text)) breaks.push(`${name}: "${s.text}" is there twice`);
      seen.set(s.text, name);
      const p = s.words[s.prep].word.toLowerCase();
      used[p] = (used[p] ?? 0) + 1;
      said.add(`${s.tells} ${p}`);
      s.words.forEach((w, i) => {
        const l = w.word.toLowerCase();
        if (tags.has(l) && tags.get(l) !== w.tag && !TWO_TAGS.has(l)) breaks.push(`${name}: "${s.text}" tags "${w.word}" ${w.tag}, another ${tags.get(l)}`);
        tags.set(l, w.tag);
        if (i !== s.prep) kinds.add(w.tag);
        if (i > s.prep && i < s.object) inside.add(w.tag);
      });
      if (!data.TELLS[s.tells]?.[p]?.text.startsWith(`${p[0].toUpperCase()}${p.slice(1)} tells `)) breaks.push(`no line says what "${p}" tells (${s.tells}): "${s.text}"`);
    }
    const starts = list.filter(s => s.prep === 0).length / list.length;
    if (starts < 0.07 || starts > 0.15) breaks.push(`${name}: ${Math.round(starts * 100)} in 100 start with the preposition, wants 7 to 15`);
    if (Object.keys(used).length < preps) breaks.push(`${name}: ${Object.keys(used).length} prepositions, wants ${preps}`);
    for (const [p, n] of Object.entries(used)) if (n > list.length / 8) breaks.push(`${name}: "${p}" in ${n} of ${list.length}, too many`);
  }
  for (const [tells, lines] of Object.entries(data.TELLS)) for (const p of Object.keys(lines)) if (!said.has(`${tells} ${p}`)) breaks.push(`a line for "${p}" telling ${tells}, which no sentence has`);
  for (const k of kinds) if (!data.NOT_PREPOSITION[k]) breaks.push(`no miss line for a word tagged ${k}`);
  for (const k of inside) if (!data.LEADS_UP[k]) breaks.push(`no step 2 line for a word tagged ${k} in a phrase`);
  return breaks;
}

function hereBreaks(list) {
  const breaks = [], jobs = { yes: new Set(), no: new Set() }, seen = new Set(), count = { yes: 0, no: 0 };
  for (const s of list) {
    const word = s.words[s.marked].replace(/[.,]/g, ''), after = s.words.length - 1 - s.marked, job = s.why ? 'no' : 'yes';
    count[job]++; jobs[job].add(word);
    if (seen.has(s.text)) breaks.push(`level 5: "${s.text}" is there twice`);
    seen.add(s.text);
    if (!/^[A-Z].*[a-z]\.$/.test(s.text)) breaks.push(`level 5: "${s.text}" no capital first, or no period last`);
    if (!PREPOSITIONS.has(word)) breaks.push(`level 5: "${s.text}" marks "${word}", never a preposition`);
    if (s.words.length > 9) breaks.push(`level 5: "${s.text}" is ${s.words.length} words, wants 9 or fewer`);
    if (!s.why && !after) breaks.push(`level 5: "${s.text}" has nothing after its preposition`);
    if ((s.why === 'alone' || s.why === 'verb') && after) breaks.push(`level 5: "${s.text}" has words after "${word}"`);
    if (s.why === 'to' && (word !== 'to' || !VERBS.has(s.words[s.marked + 1]?.replace('.', '')))) breaks.push(`level 5: "${s.text}" wants "to" and then a verb`);
  }
  if (count.yes !== 60 || count.no !== 60) breaks.push(`level 5: ${count.yes} are and ${count.no} aren't, wants 60 of each`);
  for (const w of jobs.yes) if (!jobs.no.has(w)) breaks.push(`level 5: "${w}" is always a preposition`);
  for (const w of jobs.no) if (!jobs.yes.has(w)) breaks.push(`level 5: "${w}" is never one`);
  return breaks;
}
const allBreaks = d => [...spotBreaks(d), ...setBreaks(d), ...hereBreaks(d.HERE_SENTENCES)];

// ---- The self-test: each fault, planted alone, must be caught
const plant = change => {
  const copy = Object.fromEntries(['THINGS', 'PLACES', 'CLASH', 'GRADE2_SENTENCES', 'GRADE34_SENTENCES', 'HERE_SENTENCES', 'TELLS', 'NOT_PREPOSITION', 'LEADS_UP'].map(k => [k, structuredClone(D[k])]));
  change(copy); return allBreaks(copy);
};
const g2 = (tagged, tells = 'where') => d => { d.GRADE2_SENTENCES[0] = D.q(tagged, tells); };
const l5 = (...a) => d => { d.HERE_SENTENCES[0] = D.h(...a); };
const FAULTS = [
  ['two places only', /wants 3 for two/, d => { d.THINGS.box.places = ['in', 'behind']; }],
  ['a place twice', /a place twice/, d => { d.THINGS.box.places = ['in', 'in', 'behind']; }],
  ['two true places', /could both be true/, d => { d.THINGS.plants.places.push('next'); }],
  ['too few things', /things, wants 16/, d => { for (const k of Object.keys(d.THINGS).slice(0, 8)) delete d.THINGS[k]; }],
  ['too few pictures', /pictures, wants 72/, d => { for (const t of Object.values(d.THINGS)) t.places = t.places.slice(0, 3); }],
  ['a rare place', /"between" has/, d => { for (const k of ['plants', 'pillows']) delete d.THINGS[k]; }],
  ['too few sentences', /119 sentences/, d => { d.GRADE2_SENTENCES.pop(); }],
  ['too short', /4 words/, g2('Cats/n sleep/v [on/prep beds/n].')],
  ['too short for 3rd & 4th', /3rd & 4th: .* 6 words, wants 7/, d => { d.GRADE34_SENTENCES[0] = D.q('The/art cat/n sleeps/v [under/prep the/art bed/n].', 'where'); }],
  ['no capital', /no capital first/, g2('the/art cat/n sleeps/v [under/prep the/art bed/n].')],
  ['no period', /no period/, g2('The/art cat/n sleeps/v [under/prep the/art bed/n]')],
  ['a capital inside', /a capital in/, g2('The/art Cat/n sleeps/v [under/prep the/art bed/n].')],
  ['no comma', /no comma/, g2('[Under/prep the/art bed/n] a/art cat/n sleeps/v.')],
  ['a stray comma', /a comma after/, g2('The/art cat/n, sleeps/v [under/prep the/art bed/n].')],
  ['a second preposition', /could be a preposition too/, g2('The/art cat/n sits/v up/adv [on/prep the/art bed/n].')],
  ['a form of be', /tells nothing/, g2('The/art cat/n is/v [under/prep the/art bed/n].')],
  ['a word said two ways', /said two ways/, g2('The/art dove/n sleeps/v [under/prep the/art bed/n].')],
  ['no preposition first', /doesn't start with a preposition/, g2('The/art cat/n sleeps/v [the/art big/adj bed/n].')],
  ['words after the phrase', /words after its phrase/, g2('The/art cat/n sleeps/v [under/prep beds/n] quietly/adv.')],
  ['two nouns in the phrase', /has 2 nouns/, g2('The/art cat/n sleeps/v [under/prep the/art school/n bus/n].')],
  ['two tags for a word', /another/, g2('The/art cat/n sleeps/v [under/prep the/art red/n].')],
  ['a sentence twice', /there twice/, d => { d.GRADE2_SENTENCES[0] = d.GRADE2_SENTENCES[1]; }],
  ['none start with it', /start with the preposition/, d => { d.GRADE2_SENTENCES = d.GRADE2_SENTENCES.map((s, i) => s.prep ? s : D.q(`${'abcdefghij'[i % 10].toUpperCase()}ed/n sleeps/v [under/prep the/art bed/n].`, 'where')); }],
  ['one too often', /too many/, d => { for (let i = 0; i < 16; i++) d.GRADE2_SENTENCES[i] = D.q(`The/art ${'abcdefghijklmnop'[i]}at/n sleeps/v [under/prep the/art bed/n].`, 'where'); }],
  ['too few prepositions', /prepositions, wants 25/, d => { d.GRADE34_SENTENCES = d.GRADE34_SENTENCES.map(s => ['near', 'past', 'among', 'beyond', 'below', 'onto', 'beneath', 'beside', 'against', 'toward', 'outside', 'until', 'without', 'above', 'over', 'up'].includes(s.words[s.prep].word.toLowerCase()) ? d.GRADE34_SENTENCES[0] : s); }],
  ['a missing line', /no line says what/, d => { delete d.TELLS.where.under; }],
  ['another word\'s line', /no line says what/, d => { d.TELLS.where.under = d.TELLS.where.on; }],
  ['a line for nothing', /which no sentence has/, d => { d.TELLS.when.under = d.TELLS.where.under; }],
  ['a kind with no miss line', /no miss line/, d => { delete d.NOT_PREPOSITION.adv; }],
  ['a kind with no step 2 line', /no step 2 line/, d => { delete d.LEADS_UP.num; }],
  ['level 5 uneven', /wants 60 of each/, d => { d.HERE_SENTENCES.pop(); }],
  ['level 5, words after', /has words after/, l5('The cat ran *up* fast.', 'alone')],
  ['level 5, nothing after', /nothing after its/, l5('The cat ran [up].')],
  ['level 5, no verb after to', /then a verb/, l5('I went *to* school.', 'to')],
  ['level 5, never one', /never a preposition/, l5('The cat ran *fast*.', 'alone')],
  ['level 5, one job', /is always a preposition/, l5('The cat ran [toward the door].')],
  ['level 5, twice', /level 5: .* there twice/, d => { d.HERE_SENTENCES[0] = d.HERE_SENTENCES[2]; }],
  ['level 5, too long', /wants 9 or fewer/, l5('The very big and very old cat ran [up the stairs].')]
];
const missed = FAULTS.filter(([, want, change]) => !plant(change).some(b => want.test(b))).map(([name]) => name);
console.log(missed.length ? `FAIL self-test: not caught: ${missed.join('; ')}` : `ok   self-test: ${FAULTS.length} planted faults caught`);

const breaks = allBreaks(D);
for (const b of breaks) console.log(`FAIL ${b}`);
const preps = key => new Set(D[key].map(s => s.words[s.prep].word.toLowerCase())).size;
console.log(`${D.SPOTS.length} pictures of ${Object.keys(D.THINGS).length} things; ${D.GRADE2_SENTENCES.length} sentences for 1st & 2nd grade (${preps('GRADE2_SENTENCES')} prepositions), ${D.GRADE34_SENTENCES.length} for 3rd & 4th (${preps('GRADE34_SENTENCES')}), ${D.HERE_SENTENCES.length} for level 5`);
console.log(missed.length || breaks.length ? `${breaks.length} broken` : 'ALL PASS');
process.exit(missed.length || breaks.length ? 1 : 0);
