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
//   preposition is last ("alone", "verb"), or "to" with a verb after it;
// - level 6 (GAME-27): 120 stories or more of 3 sentences, 24 words at most, 4 or
//   5 prepositions and none twice, every one in brackets with a noun last and a
//   line for what it tells; two questions each, whose answer isn't in them; one
//   about where or when has the verb of its sentence, which no other sentence
//   there has, and only one phrase in that sentence tells it; one about who, only
//   one in the whole story; no preposition answers more than 1 in 8.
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
const NAMES = new Set('Mochi Waffles Clover Sprout Juniper Marigold Flurry Sam Mia Mom Dad Grandma Grandpa Monday Tuesday Wednesday Thursday Friday Saturday Sunday I'.split(' '));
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
function storyBreaks(d) {
  const breaks = [], stories = new Map(), tags = new Map(), answers = {}, questions = new Set();
  for (const s of [...d.GRADE2_SENTENCES, ...d.GRADE34_SENTENCES]) for (const w of s.words) tags.set(w.word.toLowerCase(), w.tag);
  for (const a of d.STORY_ASKS) stories.set(a.story.text, [...(stories.get(a.story.text) ?? []), a]);
  if (stories.size < 120) breaks.push(`level 6: ${stories.size} stories, wants 120`);
  for (const [text, asks] of stories) {
    const no = why => breaks.push(`level 6: "${text}" ${why}`);
    const { sentences, phrases } = asks[0].story, words = sentences.flat(), low = words.map(w => w.word.toLowerCase());
    if (sentences.length !== 3) no(`has ${sentences.length} sentences, wants 3`);
    if (words.length > 24) no(`is ${words.length} words, wants 24 or fewer`);
    if (phrases.length < 4 || phrases.length > 5) no(`has ${phrases.length} prepositions, wants 4 or 5`);
    if (new Set(phrases.map(p => low[p.prep])).size < phrases.length) no('has a preposition twice, so two would be right');
    if (asks.length !== 2) no(`has ${asks.length} questions, wants 2`);
    let from = 0;
    const spans = sentences.map(s => [from, (from += s.length)]);
    sentences.forEach((s, n) => {
      if (!/^[A-Z]/.test(s[0].word)) no('a sentence starts with no capital');
      const verbs = s.filter(w => w.tag === 'v').map(w => w.word);
      if (verbs.length !== 1) no(`has ${verbs.length} doing words in a sentence, wants 1 (${verbs})`);
      s.forEach((w, i) => {
        const at = spans[n][0] + i, phrase = phrases.find(p => at >= p.prep && at <= p.object);
        if (i && /[A-Z]/.test(w.word) && !NAMES.has(w.word)) no(`has a capital in "${w.word}"`);
        const comma = phrase?.prep === spans[n][0] && at === phrase.object;
        if (w.after !== (i === s.length - 1 ? '.' : comma ? ',' : '')) no(`has "${w.after}" after "${w.word}"`);
        if (at !== phrase?.prep && (PREPOSITIONS.has(low[at]) || w.tag === 'prep')) no(`has "${w.word}", a preposition out of brackets`);
        if (BE.has(low[at])) no(`has "${w.word}", which tells nothing that happens`);
        if (TWO_WAYS.has(low[at])) no(`has "${w.word}", said two ways`);
        if (tags.has(low[at]) && tags.get(low[at]) !== w.tag && !TWO_TAGS.has(low[at])) no(`tags "${w.word}" ${w.tag}, another ${tags.get(low[at])}`);
        tags.set(low[at], w.tag);
        if (w.tag !== 'prep' && !d.NOT_PREPOSITION[w.tag]) no(`has no miss line for a word tagged ${w.tag}`);
      });
    });
    for (const p of phrases) {
      const named = words.slice(p.prep, p.object + 1).filter(w => w.tag === 'n' || w.tag === 'pro');
      if (!PREPOSITIONS.has(low[p.prep]) || named.length !== 1 || !['n', 'pro'].includes(words[p.object]?.tag)) no(`"${low[p.prep]}" and its phrase want one noun, last`);
    }
    for (const { ask, phrase, sentence } of asks) {
      const q = ask.text.toLowerCase().replace(/[?]/g, '').split(' '), answer = low[phrase.prep];
      const [, wh] = /^Which preposition tells (where|when|who) .+[a-z]\?$/.exec(ask.text) ?? [];
      if (wh !== phrase.tells) no(`asks "${ask.text}", and "${answer}" tells ${phrase.tells}`);
      if (q.includes(answer)) no(`asks "${ask.text}", which has its answer in it`);
      if (!d.TELLS[phrase.tells]?.[answer]) no(`has no line for "${answer}" telling ${phrase.tells}`);
      if (questions.has(text + ask.text)) no('asks the same thing twice');
      questions.add(text + ask.text);
      answers[answer] = (answers[answer] ?? 0) + 1;
      const n = spans.findIndex(([a, b]) => phrase.prep >= a && phrase.prep < b), [a, b] = spans[n];
      if (sentence.text !== sentences[n].map(w => w.word + w.after).join(' ')) no('is read another sentence than its answer\'s');
      const same = phrases.filter(p => p.tells === phrase.tells);
      if (wh === 'who') {
        if (same.length !== 1) no(`asks "${ask.text}", and ${same.length} phrases tell who`);
        continue;
      }
      const verb = sentences[n].find(w => w.tag === 'v')?.word;
      if (!q.includes(verb)) no(`asks "${ask.text}", without its sentence's "${verb}"`);
      if (low.filter(w => w === verb).length !== 1) no(`has "${verb}" twice, so "${ask.text}" has two answers`);
      if (same.filter(p => p.prep >= a && p.prep < b).length !== 1) no(`has two phrases telling ${wh} where "${ask.text}" asks`);
    }
  }
  for (const [p, n] of Object.entries(answers)) if (n > d.STORY_ASKS.length / 8) breaks.push(`level 6: "${p}" answers ${n} of ${d.STORY_ASKS.length}, too many`);
  return breaks;
}
const allBreaks = d => [...spotBreaks(d), ...setBreaks(d), ...hereBreaks(d.HERE_SENTENCES), ...storyBreaks(d)];

// ---- The self-test: each fault, planted alone, must be caught
const plant = change => {
  const copy = Object.fromEntries(['THINGS', 'PLACES', 'CLASH', 'GRADE2_SENTENCES', 'GRADE34_SENTENCES', 'HERE_SENTENCES', 'STORY_ASKS', 'TELLS', 'NOT_PREPOSITION', 'LEADS_UP'].map(k => [k, structuredClone(D[k])]));
  change(copy); return allBreaks(copy);
};
const g2 = (tagged, tells = 'where') => d => { d.GRADE2_SENTENCES[0] = D.q(tagged, tells); };
// the ticket's own example, with one thing changed in it
const l6 = (from, to, asks = [['where Mochi hid', 'behind'], ['when Mochi slept', 'after']]) => d => {
  const good = 'Mochi/n ran/v [across/prep:where the/art yard/n]. Mochi/n hid/v [behind/prep:where the/art barn/n] [until/prep:when dinner/n]. [After/prep:when dinner/n], Mochi/n slept/v [beside/prep:where the/art warm/adj stove/n].';
  if (from && !good.includes(from)) throw new Error(`nothing to change: ${from}`);
  d.STORY_ASKS.splice(0, 2, ...D.story(good.replace(from, to), ...asks));
};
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
  ['level 6, too few', /119 stories/, d => { d.STORY_ASKS.splice(0, 2); }],
  ['level 6, four sentences', /has 4 sentences/, l6('stove/n].', 'stove/n]. Mochi/n ate/v.')],
  ['level 6, too long', /is 2[5-9] words/, l6('warm/adj', 'very/adv big/adj old/adj warm/adj red/adj blue/adj')],
  ['level 6, a preposition twice', /has a preposition twice/, l6('across/prep', 'behind/prep')],
  ['level 6, one out of brackets', /out of brackets/, l6('slept/v', 'slept/v inside/adv')],
  ['level 6, a thing tagged as a doing word', /has 2 doing words/, l6('barn/n', 'barn/v')],
  ['level 6, one question', /has 1 questions/, d => { d.STORY_ASKS.pop(); d.STORY_ASKS.push(...D.story('Mochi/n sat/v [on/prep:where beds/n].', ['where Mochi sat', 'on'])); }],
  ['level 6, the answer asked', /has its answer in it/, l6('', '', [['where Mochi hid behind it', 'behind'], ['when Mochi slept', 'after']])],
  ['level 6, where for when', /tells when/, l6('', '', [['where Mochi hid', 'until'], ['when Mochi slept', 'after']])],
  ['level 6, no verb asked', /without its sentence's/, l6('', '', [['where Mochi went', 'behind'], ['when Mochi slept', 'after']])],
  ['level 6, a verb twice', /has "hid" twice/, l6('ran/v', 'hid/v')],
  ['level 6, two wheres', /has two phrases telling where/, l6('[until/prep:when dinner/n]', '[near/prep:where trees/n]')],
  ['level 6, no line', /has no line for/, l6('behind/prep:where', 'despite/prep:where', [['where Mochi hid', 'despite'], ['when Mochi slept', 'after']])],
  ['level 5, too long', /wants 9 or fewer/, l5('The very big and very old cat ran [up the stairs].')]
];
const missed = FAULTS.filter(([, want, change]) => !plant(change).some(b => want.test(b))).map(([name]) => name);
console.log(missed.length ? `FAIL self-test: not caught: ${missed.join('; ')}` : `ok   self-test: ${FAULTS.length} planted faults caught`);

const breaks = allBreaks(D);
for (const b of breaks) console.log(`FAIL ${b}`);
const preps = key => new Set(D[key].map(s => s.words[s.prep].word.toLowerCase())).size;
console.log(`${D.SPOTS.length} pictures of ${Object.keys(D.THINGS).length} things; ${D.GRADE2_SENTENCES.length} sentences for 1st & 2nd grade (${preps('GRADE2_SENTENCES')} prepositions), ${D.GRADE34_SENTENCES.length} for 3rd & 4th (${preps('GRADE34_SENTENCES')}), ${D.HERE_SENTENCES.length} for level 5, ${D.STORY_ASKS.length} questions about ${new Set(D.STORY_ASKS.map(a => a.story.text)).size} stories for level 6`);
console.log(missed.length || breaks.length ? `${breaks.length} broken` : 'ALL PASS');
process.exit(missed.length || breaks.length ? 1 : 0);
