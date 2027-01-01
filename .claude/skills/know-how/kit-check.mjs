// The kit's behaviour on the Kit page, in a real browser. DES-7a: the press, a
// disabled button, the Modal (focus in and back, Escape, the X, the dim) and
// the focus ring. DES-7b: Choice's wrong wobble and right pop (and under
// reduced motion), ListenCue keeping its answer hidden and rippling, StarRow
// (earned golden, still to earn a dashed empty outline, 96 on the end screen)
// landing. DES-7c: ProgressBar's count and fill, LessonCard's states (the
// "Up next" tag centred even under reduced motion, a locked card wobbling),
// Squishy's squish, ghost and colours, the shimmering tag (DES-37: its pickable
// colour dots and `fit`; GAME-12e: a still one). DES-15: Luna's 8
// moods all differ, her palette colours, the blink, the talk (held, and
// following the voice), pop, wobble and float, the press, and reduced motion.
// DES-9b: the Switch flips and slides its knob (at once under reduced motion),
// and a selected ChunkyButton (aria-pressed) takes the action colour.
// DES-9c: a picked Tile (aria-pressed) takes the action colour too.
// CUR-9: a pick-many set of Tiles, and a disabled one faded and still.
// CUR-28: a done LessonCard as a chip, round and 64px, its number alone.
// DES-13: a LessonCard with no time shows none, and the one that just opened
// pops then glows (no pop under reduced motion).
// CUR-7: SkillCard's states: up next glows with a centred tag, done has a
// check, waiting is dashed on the well, open sits on the shelves' soil with
// its count in the main ink;
// its bar reads its lessons; it sinks when pressed; nothing glows under
// reduced motion.
// DES-22a: a SpeechBubble with no tail draws none, and its line is a 48px
// button that still reads as her words.
// DES-22d: Icon's 96 size, and PaperCard's dashed reward panel.
// DES-11: Flower's kinds in the illustration palette, growing a step apart
// then swaying (still under reduced motion); Petals falling (30, in 7
// colours, never taking a tap), the delayed ones waiting, none under reduced
// motion.
// DES-22b: ChunkyButton's prompt pill (soft accent, round, 48px, flat,
// faded while it waits); a found ListenCue's burst of five sparks (none
// under reduced motion).
// DES-22c: Choice's phrase kind (22px, bold, at least 64px tall).
// SET-1: ChunkyButton's hold mode: the ring drawn from --hold-progress, the
// note only after a quick tap, and a press held 2s (not 1s) opening, with
// the same wait and a filling ring under reduced motion.
// DES-32a: iconOnlyOnPhone, a square with the icon alone on a phone page,
// still named for a screen reader; the longest prompt wrapping on a phone;
// a Tile's time fitting a Play Shelf tile on a phone ("3 min").
// DES-33: Chip's skill tag (no fill, a ring, the tag's corners) wrapping in a
// narrow box, and a Tile's tag under its name, above its time, inside the
// tile, wrapping on a phone.
// BUG-37: a Tile's time drops "about" (still read out) wherever its words
// are too narrow for it, as on the iPad mini's Play Shelf, not only on a phone.
// GAME-22: Choice's mark (a cross on a wrong one and a check on a right one,
// none while it's idle) and its found state (a part of the answer in its own
// colour, with no ledge); StepTracker's steps (done, now, next) and its line.
// GAME-14: PopUp's lost tone is the try-again red, at="bottom" sits it at
// its box's foot, and Verdict says how an
// answer went, right in green, missed in red, in the reading font, bold.
// GAME-13f: PopUp pops up at the top of its box, centred, lifted, edged in
// the right green and in the reading font, never taking a tap; it stays to be
// read, then goes, and under reduced motion is simply there, for as long.
// GAME-15: a Tile carries a game's area (Chip's area variant, filled with the
// well, in the ink) before its skill, and its description under them, in the
// reading font a size down, not bold. GAME-16: that one sentence is all
// (the teacher: "less wordy"), with no bold focus line under it.
// DES-38: ListRow, the teacher's corner's sidebar row: no fill idle, the
// card held, the action look picked (aria-current), a tap picking it; and
// Highlight marking every word searched, any case, inside words too, on the
// accent in its ink, never changing the words.
// GAME-17: KeyTable, the power-up key's rows: a card with an edge and a
// ledge, at least a chrome target tall, its picture in a well, a speaker on
// it; held, it sinks; heard, the soft accent; a tap marks it heard alone.
// Start Vite on 5199 first (or name another port), then from the repo root:
//   node .claude/skills/know-how/kit-check.mjs [port=5199]
// Exits 1 on any ❌.
import { TAP_WORDS } from './tap-words.mjs';
import puppeteer from 'puppeteer-core';
import { chromePath } from '../../../scripts/chrome-path.cjs';

const port = process.argv.find(a => /^\d+$/.test(a)) ?? '5199';
const URL = `http://localhost:${port}/?kit&tab=components&mode=light`;
const results = [];
const ok = (name, pass, detail = '') => { results.push(pass); console.log(`${pass ? '✅' : '❌'} ${name}${detail ? `  (${detail})` : ''}`); };

const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--mute-audio'] });
const page = await browser.newPage();
await page.setViewport({ width: 1180, height: 820 });
await page.goto(URL, { waitUntil: 'networkidle0' });
const focusOnLoad = await page.evaluate(() => document.activeElement?.getAttribute('role') === 'dialog');

// 1. a real press sinks the button onto its ledge
const btn = await page.evaluateHandle(() => [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Play again' && !b.disabled && !b.dataset.state));
await btn.evaluate(el => el.scrollIntoView({ block: 'center' }));
const style = () => btn.evaluate(el => { const s = getComputedStyle(el); return { t: s.transform, sh: s.boxShadow }; });
const idle = await style();
const box = await btn.boundingBox();
await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
await page.mouse.down();
await new Promise(r => setTimeout(r, 400));
const pressed = await style();
await page.mouse.up();
await new Promise(r => setTimeout(r, 400));
const back = await style();
ok('press sinks by --press-depth', pressed.t.includes('3)') && idle.t === 'none', `idle ${idle.t}, pressed ${pressed.t}`);
ok('ledge shrinks to a hairline on press', pressed.sh.includes(' 0px 1px 0px') && idle.sh.includes(' 0px 5px 0px'), `idle ${idle.sh} → ${pressed.sh}`);
ok('it comes back up', back.t === 'none');

// 2. a disabled button doesn't sink
const dis = await page.evaluateHandle(() => [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Play again' && b.disabled));
await dis.evaluate(el => el.scrollIntoView({ block: 'center' }));
const dbox = await dis.boundingBox();
await page.mouse.move(dbox.x + dbox.width / 2, dbox.y + dbox.height / 2);
await page.mouse.down();
await new Promise(r => setTimeout(r, 400));
const dt = await dis.evaluate(el => getComputedStyle(el).transform);
await page.mouse.up();
ok('disabled stays put', dt === 'none', dt);

// 3. the Modal: open on load, focus inside, Escape / X / the dim close it, focus goes back
const dialogs = () => page.$$eval('[role=dialog]', d => d.length);
ok('modal open on load', (await dialogs()) === 1);
ok('focus moves into the dialog when it opens', focusOnLoad);
await page.keyboard.press('Escape');
ok('Escape closes it', (await dialogs()) === 0);
const openIt = await page.evaluateHandle(() => [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Open it'));
await openIt.evaluate(el => el.scrollIntoView({ block: 'center' }));
await openIt.click();
ok('Open it opens it again', (await dialogs()) === 1);
const close = await page.$('[data-shot="modal-close"]');
ok('close button is 48px', JSON.stringify(await close.evaluate(el => [el.offsetWidth, el.offsetHeight])) === '[48,48]');
ok('close button has a name', (await close.evaluate(el => el.getAttribute('aria-label'))) === 'Close');
await close.click();
ok('the X closes it', (await dialogs()) === 0);
ok('focus goes back to Open it', await page.evaluate(() => document.activeElement?.textContent?.trim() === 'Open it'));
await openIt.click();
const dim = await page.evaluate(() => { const r = document.querySelector('[role=dialog]').parentElement.getBoundingClientRect(); return { x: r.x + 8, y: r.y + 8 }; });
await page.mouse.click(dim.x, dim.y);
ok('a tap on the dim closes it', (await dialogs()) === 0);
await openIt.click();
const inside = await page.evaluate(() => { const r = document.querySelector('[role=dialog] p').getBoundingClientRect(); return { x: r.x + 4, y: r.y + 4 }; });
await page.mouse.click(inside.x, inside.y);
ok('a tap inside the card does not', (await dialogs()) === 1);
ok('the dim is --shade-deep', await page.evaluate(() => {
  const dimEl = document.querySelector('[role=dialog]').parentElement;
  const probe = document.createElement('span'); probe.style.background = 'var(--shade-deep)'; dimEl.parentElement.append(probe);
  const want = getComputedStyle(probe).backgroundColor; probe.remove();
  return getComputedStyle(dimEl).backgroundColor === want;
}));

// 4. keyboard focus shows the ring
await page.goto(URL, { waitUntil: 'networkidle0' });
await page.keyboard.press('Escape'); // close the light panel's modal
await page.evaluate(() => document.body.focus());
let ring = 'none';
let tileRing = 'none';
// the Kit page's buttons come before the first Tile (DES-37 added 14 in Squishy)
for (let i = 0; i < 160 && (ring === 'none' || tileRing === 'none'); i++) {
  await page.keyboard.press('Tab');
  const r = await page.evaluate(() => {
    const a = document.activeElement;
    const kind = a?.dataset.tint ? 'tile' : a?.dataset.variant && a.tagName === 'BUTTON' ? 'button' : null;
    return kind && { kind, ring: getComputedStyle(a).outlineStyle + ' ' + getComputedStyle(a).outlineWidth };
  });
  if (r?.kind === 'button') ring = r.ring;
  if (r?.kind === 'tile') tileRing = r.ring;
}
ok('a ChunkyButton shows the focus ring when tabbed to', ring === 'solid 3px', ring);
ok('a Tile shows the focus ring when tabbed to', tileRing === 'solid 3px', tileRing);

// 5. Tile pressed state and the Icon's label rule
ok('icons without a label are hidden from screen readers', await page.evaluate(() => [...document.querySelectorAll('svg[viewBox="0 0 24 24"]')].every(s => s.getAttribute('aria-hidden') === 'true' || s.getAttribute('aria-label'))));
ok('every kit Tile carries data-shot="tile-title"', await page.evaluate(() => [...document.querySelectorAll('button[data-tint]')].every(t => t.querySelector('[data-shot="tile-title"]'))));
// PRG-6: a Tile given minutes shows "about N min" under its name, below the
// name and inside the tile; one without shows none
const tileTimes = await page.evaluate(() => {
  const tiles = [...document.querySelectorAll('button[data-tint]')].filter(t => t.textContent.includes('Bubble Sounds'));
  return tiles.map(t => {
    const name = t.querySelector('[data-shot="tile-title"]').getBoundingClientRect();
    const chip = [...t.querySelectorAll('span')].find(s => /^about \d+ min$/.test(s.textContent.trim()) && s.children.length > 0);
    const box = t.getBoundingClientRect();
    const c = chip?.getBoundingClientRect();
    return { time: chip?.textContent.trim() ?? null, below: c ? c.top >= name.bottom - 1 && c.bottom <= box.bottom + 1 : null };
  });
});
ok('a Tile with minutes shows "about 4 min" under its name; without, no time', tileTimes.some(t => t.time === 'about 4 min' && t.below) && tileTimes.some(t => t.time === null), JSON.stringify(tileTimes));

// ── DES-7b ────────────────────────────────────────────────────────────────
const sleep = ms => new Promise(r => setTimeout(r, ms));
const choice = l => page.evaluateHandle(l => [...document.querySelectorAll('button[aria-label]')].find(b => b.getAttribute('aria-label') === `letter ${l}`), l);
const anim = el => el.evaluate(e => getComputedStyle(e).animationName);
await page.goto(URL, { waitUntil: 'networkidle0' });
await page.keyboard.press('Escape');
let s = await choice('S');
await s.evaluate(el => el.scrollIntoView({ block: 'center' }));
await s.click();
ok('a wrong Choice shows wrong', (await s.evaluate(e => e.dataset.state)) === 'wrong');
ok('wrong uses the shared wobble', (await anim(s)) === 'luna-wobble', await anim(s));
await sleep(600);
ok('wrong clears when the wobble ends', (await s.evaluate(e => e.dataset.state)) === undefined);
const m = await choice('M');
await m.click();
ok('the right Choice shows right', (await m.evaluate(e => e.dataset.state)) === 'right');
ok('right uses the shared pop', (await anim(m)) === 'luna-pop', await anim(m));
ok('right wears the glow ring', (await m.evaluate(e => getComputedStyle(e).boxShadow)).split('rgb').length === 3);
s = await choice('S');
ok('the others fade and can\'t be tapped', (await s.evaluate(e => e.dataset.state === 'faded' && e.disabled)));
ok('a revealed Choice can still be tapped', await page.evaluate(() => [...document.querySelectorAll('button[data-state~="revealed"]')].every(b => !b.disabled)));

const cue = await page.evaluateHandle(() => [...document.querySelectorAll('button[aria-label="Hear it again"]')].at(-1));
ok('a waiting cue keeps its answer hidden', await page.evaluate(() => [...document.querySelectorAll('button[aria-label="Hear it again"]')].every(b => !/M|ship/.test(b.textContent))));
ok('a waiting cue pulses with the shared glow', (await anim(cue)) === 'luna-glow');
await cue.evaluate(el => el.scrollIntoView({ block: 'center' }));
await cue.click();
const rippleNow = await cue.evaluate(b => { const r = b.nextElementSibling; return r ? getComputedStyle(r).animationName + ' ' + getComputedStyle(r).animationIterationCount : 'none'; });
ok('a tap ripples once', rippleNow === 'luna-glow 1', rippleNow);
await sleep(900);
ok('the ripple clears after one beat', await cue.evaluate(b => !b.nextElementSibling));
const foundBtn = await page.evaluateHandle(() => [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Found it'));
await foundBtn.click();
const foundText = await page.evaluate(() => [...document.querySelectorAll('[data-state~="found"] button')].at(-1)?.textContent);
ok('found shows the answer and "found it!"', foundText === 'Mfound it!', foundText);

const stars = await page.evaluate(() => [...document.querySelectorAll('[role="img"][aria-label$="stars"]')].map(r => r.getAttribute('aria-label')));
ok('StarRow says how many stars', stars.includes('0 of 3 stars') && stars.includes('3 of 3 stars'));
// a star still to earn is a dashed outline, empty; an earned one golden, solid (Alex, 2026-12-11)
const starLook = await page.evaluate(() => {
  const row = [...document.querySelectorAll('[role="img"][aria-label="1 of 3 stars"]')].find(r => r.dataset.size === '96');
  const [earned, left] = [...row.querySelectorAll('svg')].map(s => getComputedStyle(s));
  const gold = getComputedStyle(document.documentElement).getPropertyValue('--illo-squishy-honey').trim();
  return { size: row.querySelector('svg').getBoundingClientRect().width, earnedFill: earned.fill, earnedDash: earned.strokeDasharray, leftFill: left.fill, leftDash: left.strokeDasharray, gold };
});
const hex = c => '#' + c.match(/\d+/g).slice(0, 3).map(n => Number(n).toString(16).padStart(2, '0')).join('').toUpperCase();
ok('an earned star is golden and solid, one still to earn a dashed outline, empty; the end screen\'s are 96 wide',
  hex(starLook.earnedFill) === starLook.gold.toUpperCase() && starLook.earnedDash === 'none' && /^(none|transparent|rgba\(0, 0, 0, 0\))$/.test(starLook.leftFill) && starLook.leftDash !== 'none' && Math.round(starLook.size) === 96, starLook);
const landing = await page.evaluate(() => [...document.querySelector('[data-state="landing"]').querySelectorAll('svg')].map(s => `${getComputedStyle(s).animationName}@${getComputedStyle(s).animationDelay}`));
ok('stars land one after another with the shared pop', landing.join(' ') === 'luna-pop@0s luna-pop@0.15s luna-pop@0.3s', landing.join(' '));

// reduced motion: no wobble, and wrong still clears
await page.goto(URL, { waitUntil: 'networkidle0' });
await page.keyboard.press('Escape');
await page.evaluate(() => document.documentElement.setAttribute('data-reduced-motion', ''));
s = await choice('B');
await s.evaluate(el => el.scrollIntoView({ block: 'center' }));
await s.click();
const rmAnim = await anim(s);
await sleep(100);
ok('reduced motion: no wobble, and wrong clears at once', rmAnim === 'none' && (await s.evaluate(e => e.dataset.state)) === undefined, rmAnim);

// ── DES-7c ────────────────────────────────────────────────────────────────
await page.goto(URL, { waitUntil: 'networkidle0' });
await page.keyboard.press('Escape');
const bar = await page.evaluate(() => {
  const t = [...document.querySelectorAll('[role="progressbar"]')].find(b => b.getAttribute('aria-label') === '3 of 6 lessons done');
  const fill = t.firstElementChild.getBoundingClientRect().width;
  const inner = t.clientWidth;
  return { now: t.getAttribute('aria-valuenow'), max: t.getAttribute('aria-valuemax'), share: fill / inner, ticks: t.children.length - 1 };
});
ok('ProgressBar reads its count from the data', bar.now === '3' && bar.max === '6', JSON.stringify(bar));
ok('the fill is done / total of the track', Math.abs(bar.share - 0.5) < 0.02, bar.share.toFixed(3));
ok('one tick between each segment', bar.ticks === 5);
ok('the fill grows with the soft spring', await page.evaluate(() => {
  const f = document.querySelector('[role="progressbar"]').firstElementChild;
  const s = getComputedStyle(f);
  return s.transitionProperty === 'width' && s.transitionDuration === '0.6s' && s.transitionTimingFunction.includes('0.34, 1.3');
}));

const card = label => page.evaluateHandle(l => [...document.querySelectorAll('button[aria-label^="Lesson"]')].find(b => b.getAttribute('aria-label').includes(l) && !b.dataset.state.includes('pressed')), label);
const centred = () => page.evaluate(() => {
  const b = [...document.querySelectorAll('button[aria-label*="up next"]')][0];
  const tag = [...b.children].find(c => c.textContent === 'Up next');
  const [a, c] = [tag.getBoundingClientRect(), b.getBoundingClientRect()];
  return Math.abs((a.left + a.width / 2) - (c.left + c.width / 2));
});
ok('the "Up next" tag is centred', (await centred()) < 1, (await centred()).toFixed(2));
const next = await card('up next');
ok('up next glows', (await anim(next)) === 'luna-glow');
const done = await card('done, took 4 minutes');
ok('done says its time and shows "took 4 min"', (await done.evaluate(b => b.textContent.includes('took 4 min'))));
const locked = await card('locked');
await locked.evaluate(el => el.scrollIntoView({ block: 'center' }));
const lbox = await locked.boundingBox();
await page.mouse.move(lbox.x + lbox.width / 2, lbox.y + lbox.height / 2);
await page.mouse.down();
await sleep(150);
const lockedPressed = await locked.evaluate(e => getComputedStyle(e).transform);
await page.mouse.up();
ok('a locked card doesn\'t sink', lockedPressed === 'none', lockedPressed);
ok('a tapped locked card wobbles', (await locked.evaluate(e => e.dataset.state)).includes('wobbling') && (await anim(locked)) === 'luna-wobble');
await sleep(600);
ok('the wobble clears', !(await locked.evaluate(e => e.dataset.state)).includes('wobbling'));
await page.evaluate(() => document.documentElement.setAttribute('data-reduced-motion', ''));
ok('reduced motion: the tag stays centred and nothing glows', (await centred()) < 1 && (await anim(next)) === 'none');
await page.evaluate(() => document.documentElement.removeAttribute('data-reduced-motion'));

// DES-13: a card with no time yet (until PRG-6), and the lesson that just opened
ok('a card with no minutes shows no time', await page.evaluate(() => {
  const b = [...document.querySelectorAll('button[aria-label^="Lesson"]')].find(x => x.getAttribute('aria-label').endsWith(', done'));
  return !!b && !/min/.test(b.textContent);
}));
const opened = await page.evaluateHandle(() => document.querySelector('button[data-state~="opened"]'));
ok('the lesson that just opened pops, then glows', (await anim(opened)) === 'luna-pop, luna-glow', await anim(opened));
await page.evaluate(() => document.documentElement.setAttribute('data-reduced-motion', ''));
ok('reduced motion: it opens with no pop', /^none(, none)?$/.test(await anim(opened)), await anim(opened));
await page.evaluate(() => document.documentElement.removeAttribute('data-reduced-motion'));

// CUR-28: a done lesson as a chip: round, a child's tap wide, just its number
// and the check, its time said in its label only; it sinks when pressed
const chip = await page.evaluateHandle(() => [...document.querySelectorAll('button[data-variant="chip"]')].find(b => !b.dataset.state.includes('pressed')));
const chipLook = await chip.evaluate(b => {
  const s = getComputedStyle(b);
  const r = b.getBoundingClientRect();
  return { w: Math.round(r.width), h: Math.round(r.height), round: s.borderRadius, text: b.textContent, label: b.getAttribute('aria-label'), check: !!b.querySelector('svg') };
});
ok('a done chip is round and 64px, with just its number and the check', chipLook.w === 64 && chipLook.h === 64 && parseFloat(chipLook.round) >= 32 && chipLook.text === '7' && chipLook.check, JSON.stringify(chipLook));
ok('a done chip says its lesson and time in its label', chipLook.label === 'Lesson 7, Sight Words 7, done, took 4 minutes', chipLook.label);
const pressedChip = await page.$('button[data-variant="chip"][data-state~="pressed"]');
ok('a pressed chip sinks', (await pressedChip.evaluate(e => getComputedStyle(e).transform)) !== 'none');

// CUR-7: SkillCard, a skill on the library. Found by its name and whether it's open
const skill = (name, open) => page.evaluateHandle((n, o) =>
  [...document.querySelectorAll('button[aria-expanded]')].find(b => b.getAttribute('aria-label').startsWith(`${n},`) && b.getAttribute('aria-expanded') === String(o) && !(b.dataset.state ?? '').includes('pressed')), name, open);
// a role's colour where the card sits (the Kit page sets light and dark per pane)
const roleColour = (role, near) => near.evaluate((el, r) => {
  const probe = document.createElement('div');
  probe.style.background = `var(${r})`;
  el.parentElement.append(probe);
  const c = getComputedStyle(probe).backgroundColor;
  probe.remove();
  return c;
}, role);
const skillNext = await skill('Sight words', false);
ok('a skill up next glows', (await anim(skillNext)) === 'luna-glow', await anim(skillNext));
const skillTag = () => skillNext.evaluate(b => {
  const tag = [...b.children].find(c => c.textContent === 'Up next');
  if (!tag) return Infinity;
  const [a, c] = [tag.getBoundingClientRect(), b.getBoundingClientRect()];
  return Math.abs((a.left + a.width / 2) - (c.left + c.width / 2));
});
ok('its "Up next" tag is centred', (await skillTag()) < 1, String(await skillTag()));
const skillBar = await skillNext.evaluate(b => {
  const bar = b.querySelector('[role="progressbar"]');
  return { label: bar?.getAttribute('aria-label'), now: bar?.getAttribute('aria-valuenow'), max: bar?.getAttribute('aria-valuemax'), said: b.getAttribute('aria-label') };
});
ok('its bar and name read its lessons done', skillBar.label === '1 of 4 lessons done' && skillBar.now === '1' && skillBar.max === '4' && skillBar.said === 'Sight words, 1 of 4 lessons done, up next', JSON.stringify(skillBar));
const skillDone = await skill('Letter shapes', false);
ok('a skill with every lesson done has a check badge', await skillDone.evaluate(b => !!b.querySelector('svg') && b.getAttribute('data-state').includes('done')));
const waitingCard = await skill('Rhymes', false);
const waiting = await waitingCard.evaluate(b => ({ style: getComputedStyle(b).borderStyle, bg: getComputedStyle(b).backgroundColor }));
ok('a skill with none open yet is dashed on the well', waiting.style === 'dashed' && waiting.bg === (await roleColour('--well', waitingCard)), JSON.stringify(waiting));
const started = await skill('Letter sounds', false);
const openOne = await skill('Letter sounds', true);
const [shutBg, openBg] = [await started.evaluate(b => getComputedStyle(b).backgroundColor), await openOne.evaluate(b => getComputedStyle(b).backgroundColor)];
ok('an open skill sits on the shelves\' soil, a shut one on the card', openBg === (await roleColour('--soil', openOne)) && shutBg === (await roleColour('--card', started)), `${shutBg} → ${openBg}`);
// soil's text pair is the main ink, so its count turns from the soft ink
const countInk = b => b.evaluate(el => getComputedStyle([...el.querySelectorAll('span')].find(s => /^\d+ of \d+$/.test(s.textContent))).color);
const inkOf = (role, near) => near.evaluate((el, r) => {
  const probe = document.createElement('span');
  probe.style.color = `var(${r})`;
  el.parentElement.append(probe);
  const c = getComputedStyle(probe).color;
  probe.remove();
  return c;
}, role);
ok('its count is in the main ink when open, the soft ink when shut', (await countInk(openOne)) === (await inkOf('--ink', openOne)) && (await countInk(started)) === (await inkOf('--ink-soft', started)), `${await countInk(started)} → ${await countInk(openOne)}`);
await started.evaluate(el => el.scrollIntoView({ block: 'center' }));
const sbox = await started.boundingBox();
await page.mouse.move(sbox.x + sbox.width / 2, sbox.y + sbox.height / 2);
await page.mouse.down();
await sleep(400);
const skillPressed = await started.evaluate(e => getComputedStyle(e).transform);
await page.mouse.up();
ok('a skill sinks when pressed', skillPressed !== 'none', skillPressed);
await page.evaluate(() => document.documentElement.setAttribute('data-reduced-motion', ''));
ok('reduced motion: its tag stays centred and nothing glows', (await skillTag()) < 1 && (await anim(skillNext)) === 'none');
await page.evaluate(() => document.documentElement.removeAttribute('data-reduced-motion'));

const sq = l => page.evaluateHandle(l => document.querySelector(`button[aria-label="${l}"]`), l);
const cat = await sq('Mochi Cat, caramel');
await cat.evaluate(el => el.scrollIntoView({ block: 'center' }));
await cat.click();
const catArt = await cat.evaluate(b => getComputedStyle(b.firstElementChild).animationName);
ok('a found squishy squishes when tapped', catArt === 'luna-squish', catArt);
await sleep(900);
ok('the squish clears', !(await cat.evaluate(b => b.dataset.state)).includes('squish'));
ok('its colours come from the illustration palette', await cat.evaluate(b => {
  const body = b.querySelector('ellipse:nth-of-type(2), path');
  const probe = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  probe.style.fill = 'var(--illo-squishy-caramel)';
  b.querySelector('svg').append(probe);
  const want = getComputedStyle(probe).fill;
  probe.remove();
  return getComputedStyle(body).fill === want;
}));
const ghost = await sq('Not found yet: Bear');
await ghost.click();
ok('a ghost wobbles when tapped', (await ghost.evaluate(b => getComputedStyle(b.firstElementChild).animationName)) === 'luna-wobble');
ok('a ghost has no face', await ghost.evaluate(b => b.querySelectorAll('[class*="eye"], [class*="mouth"]').length === 0 && b.querySelectorAll('[class*="body"]').length > 0));
ok('a mystery squishy is a "?" slot', (await page.evaluate(() => document.querySelector('button[aria-label="Not found yet: a mystery squishy"]').textContent)) === '?');
ok('rare and super-rare wear a sparkle, usual doesn\'t', await page.evaluate(() => {
  const badge = l => !!document.querySelector(`button[aria-label="${l}"] [data-variant]`);
  return badge('Bear, blush') && badge('Bear, glow') && !badge('Bear, toffee');
}));

// DES-37: the pickable colour dots, and a squishy that fits its column
const picker = () => page.evaluate(() => {
  const group = document.querySelector('[role="group"][aria-label="ball: its colours"]');
  const dots = [...group.querySelectorAll('button')];
  const fig = group.closest('figure');
  return {
    buttons: dots.length,
    spans: group.querySelectorAll(':scope > span').length,
    pressed: dots.map(d => d.getAttribute('aria-pressed')).join(','),
    ring: getComputedStyle(dots.find(d => d.getAttribute('aria-pressed') === 'true').firstElementChild).outlineStyle,
    plain: getComputedStyle(dots.find(d => d.getAttribute('aria-pressed') === 'false').firstElementChild).outlineStyle,
    shown: fig.querySelector('button[aria-label^="Squish Ball"]').getAttribute('aria-label')
  };
});
const before = await picker();
ok('pickable dots: each colour found is a button, the one showing ringed', before.buttons === 3 && before.pressed === 'false,true,false' && before.ring === 'solid' && before.plain === 'none' && before.shown === 'Squish Ball, blush', JSON.stringify(before));
ok('a colour still to find is a dot, not a button', await page.evaluate(() => {
  const g = document.querySelector('[role="group"][aria-label="cat: its colours"]');
  return g.querySelectorAll('button').length === 2 && g.textContent.includes('?');
}));
await page.evaluate(() => document.querySelector('[role="group"][aria-label="ball: its colours"] button[aria-label$="super rare"]').click());
await sleep(80);
const after = await picker();
ok('a tap on a dot shows the squishy in it, and moves the ring', after.pressed === 'false,false,true' && after.shown === 'Squish Ball, swirl', JSON.stringify(after));
const zone = await page.evaluate(() => {
  const b = document.querySelector('[role="group"][aria-label="ball: its colours"] button').getBoundingClientRect();
  return { w: b.width, ledge: getComputedStyle(document.querySelector('[role="group"][aria-label="ball: its colours"] button > span')).boxShadow };
});
ok('a dot stands on a ledge, its zone at most 32px wide', zone.w <= 32.5 && !zone.ledge.includes('none') && zone.ledge !== '', JSON.stringify(zone));
ok('a held dot sinks onto its ledge', await page.evaluate(() => {
  const held = document.querySelector('[role="group"][aria-label="Pressed"] button[data-state="pressed"] > span');
  return held && getComputedStyle(held).transform !== 'none';
}));
ok('fit: a 96 squishy in a 64 column is 64 wide', await page.evaluate(() => {
  const toast = [...document.querySelectorAll('figure')].find(f => f.textContent.includes('fit: 96 in a 64 column')).querySelector('button');
  return Math.round(toast.getBoundingClientRect().width) === 64;
}));

// GAME-12e: a still squishy, the drawing alone, for inside another control (My Explorers' face)
const stillOf = label => page.evaluate(l => {
  const fig = [...document.querySelectorAll('figure')].find(f => f.querySelector('figcaption')?.textContent.trim() === l);
  const sq = fig?.querySelector('[data-size]');
  return sq && { tag: sq.tagName, hidden: sq.getAttribute('aria-hidden'), drawn: !!sq.querySelector('svg [class*="body"]'), badge: !!sq.querySelector('[class*="badge"]'), state: sq.dataset.state, width: Math.round(sq.getBoundingClientRect().width), buttons: fig.querySelectorAll('button').length };
}, label);
const still = await stillOf('still, 64');
ok('still: the drawing alone, not a button, hidden from screen readers', still?.tag === 'SPAN' && still.hidden === 'true' && still.drawn && still.buttons === 0, JSON.stringify(still));
const stillSuper = await stillOf('still, super rare: its look, no sparkle');
ok('still: no sparkle, even super rare', stillSuper && !stillSuper.badge, JSON.stringify(stillSuper));
const stillFit = await stillOf('still, fit in a 64 column');
ok('still: fits its column too', stillFit?.width === 64, JSON.stringify(stillFit));
await page.evaluate(() => [...document.querySelectorAll('figure')].find(f => f.querySelector('figcaption')?.textContent.trim() === 'still, 64').querySelector('[data-size]').click());
await new Promise(r => setTimeout(r, 120));
ok('still: a tap doesn\'t squish it', !/squish/.test((await stillOf('still, 64')).state ?? ''), (await stillOf('still, 64')).state);

// PRG-5b: the board's 18 kinds, every colour's outline, the looks, Pearl Moon
const allKinds = ['Squish Ball, oat', 'Mochi Cat, caramel', 'Butter Block, cream', 'Peach, oat', 'Frog, oat', 'Donut, caramel', 'Cloud, cream', 'Little Moon, oat', 'Bear, toffee', 'Bunny, cream', 'Mushroom, toffee', 'Toast, caramel', 'Dumpling, cream', 'Acorn, caramel', 'Hamster, oat', 'Heart, cocoa', 'Star, cream', 'Penguin, cocoa'];
const drawn = await page.evaluate(names => names.filter(n => {
  const b = document.querySelector(`button[aria-label="${n}"]`);
  return !(b?.querySelector('[class*="body"]') && b?.querySelector('[class*="eye"]'));
}), allKinds);
ok('all 18 kinds are drawn, each with a body and a face', drawn.length === 0, drawn.join(', '));
const outlines = await page.evaluate(() => ['cocoa', 'sage', 'sky', 'lilac', 'oat', 'caramel', 'toffee', 'cream', 'blush', 'butter'].filter(c => {
  const b = document.querySelector(`button[aria-label="Bear, ${c}"]`);
  const body = b?.querySelector('[class*="body"]');
  if (!body) return true;
  const probe = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  probe.style.stroke = `var(--illo-squishy-${c}-edge)`;
  probe.style.fill = `var(--illo-squishy-${c})`;
  b.querySelector('svg').append(probe);
  const [wantEdge, wantFill] = [getComputedStyle(probe).stroke, getComputedStyle(probe).fill];
  probe.remove();
  return wantEdge === 'none' || getComputedStyle(body).stroke !== wantEdge || getComputedStyle(body).fill !== wantFill;
}));
ok('every colour has its own fill and outline', outlines.length === 0, outlines.join(', '));
const lookMotion = () => page.evaluate(() => {
  const name = (l, part) => {
    const el = document.querySelector(`button[aria-label="${l}"] [class*="${part}"]`);
    return el ? getComputedStyle(el).animationName : 'missing';
  };
  return {
    swirl: name('Little Moon, swirl', 'waves'), sheen: name('Cloud, shimmer', 'sheen'), halo: name('Heart, glow', 'halo'),
    stillSwirl: name('Squish Ball, swirl', 'waves'), stillSheen: name('Donut, shimmer', 'sheen'), stillHalo: name('Bear, glow', 'halo')
  };
});
const moving = await lookMotion();
ok('the select few looks move: swirl, shimmer and glow', moving.swirl === 'luna-swirl' && moving.sheen === 'luna-sheen' && moving.halo === 'luna-halo', JSON.stringify(moving));
ok('the rest wear their look still', moving.stillSwirl === 'none' && moving.stillSheen === 'none' && moving.stillHalo === 'none', JSON.stringify(moving));
ok('a swirl is caramel with cream waves, a shimmer honey', await page.evaluate(() => {
  const fill = l => getComputedStyle(document.querySelector(`button[aria-label="${l}"] [class*="body"]`)).fill;
  return fill('Squish Ball, swirl') !== fill('Donut, shimmer') && fill('Donut, shimmer') === fill('Bear, glow');
}));
const pearlParts = await page.evaluate(() => {
  const empty = document.querySelector('button[aria-label="Something special"]');
  const found = document.querySelector('button[aria-label="Pearl Moon"]');
  const niche = found?.querySelector('[class*="niche"]');
  return {
    mark: empty?.textContent.trim(),
    emptyDrawn: Boolean(empty?.querySelector('[class*="drawing"]')),
    drawn: Boolean(found?.querySelector('[class*="drawing"]')),
    glow: niche ? getComputedStyle(niche).animationName : 'missing',
    sweep: niche ? getComputedStyle(niche, '::after').animationName : 'missing',
    sparks: found?.querySelectorAll('[class*="spark"]').length
  };
});
ok('Pearl Moon: a "?" until she\'s found, then her drawing', pearlParts.mark === '?' && !pearlParts.emptyDrawn && pearlParts.drawn, JSON.stringify(pearlParts));
ok('her niche glows, a light sweeps it, three sparkles', pearlParts.glow === 'luna-pearl-glow' && pearlParts.sweep === 'luna-shimmer' && pearlParts.sparks === 3, JSON.stringify(pearlParts));
await page.evaluate(() => document.querySelector('button[aria-label="Pearl Moon"]').click());
await sleep(80);
ok('she squishes when tapped', (await page.evaluate(() => getComputedStyle(document.querySelector('button[aria-label="Pearl Moon"] [class*="art"]')).animationName)) === 'luna-squish');
await page.evaluate(() => document.querySelector('button[aria-label="Something special"]').click());
await sleep(80);
ok('the "?" wobbles when tapped', (await page.evaluate(() => getComputedStyle(document.querySelector('button[aria-label="Something special"] [class*="art"]')).animationName)) === 'luna-wobble');
await sleep(900);
await page.evaluate(() => document.documentElement.setAttribute('data-reduced-motion', ''));
const stilled = await lookMotion();
const stillPearl = await page.evaluate(() => {
  const found = document.querySelector('button[aria-label="Pearl Moon"]');
  const niche = found.querySelector('[class*="niche"]');
  return [getComputedStyle(niche).animationName, getComputedStyle(niche, '::after').animationName, getComputedStyle(found.querySelector('[class*="spark"]')).animationName];
});
ok('reduced motion: every look holds still', Object.values(stilled).every(n => n === 'none'), JSON.stringify(stilled));
ok('reduced motion: Pearl Moon holds still', stillPearl.every(n => n === 'none'), stillPearl.join(', '));
await page.evaluate(() => document.documentElement.removeAttribute('data-reduced-motion'));
ok('a shimmering tag sweeps with the shared shimmer', await page.evaluate(() => {
  const t = document.querySelector('[data-shimmer]');
  return getComputedStyle(t, '::after').animationName === 'luna-shimmer';
}));

// ── Luna (DES-15) ──────────────────────────────────────────────────────────
const MOODS = ['idle', 'happy', 'cheer', 'think', 'oops', 'surprise', 'listen', 'sleepy'];
const luna = m => page.evaluateHandle(m => document.querySelector(`button[aria-label="Ms. Luna, ${m}"]`), m);
// a mood is its pose, and every pose is in her drawing's markup (screenshots
// can't tell: each specimen sits at a different sub-pixel, so even two
// identical poses never match byte for byte)
const frames = [];
for (const m of MOODS) frames.push(await (await luna(m)).evaluate(b => b.querySelector('svg').outerHTML));
const same = [];
for (let i = 0; i < MOODS.length; i++) for (let j = i + 1; j < MOODS.length; j++) if (frames[i] === frames[j]) same.push(`${MOODS[i]} = ${MOODS[j]}`);
ok('her 8 moods all look different', same.length === 0, same.join(', '));
ok('her paint comes from the illustration palette', await (await luna('idle')).evaluate(b => {
  const body = b.querySelector('svg g path:nth-of-type(3)');
  const probe = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  probe.style.fill = 'var(--illo-luna-paint)';
  b.querySelector('svg').append(probe);
  const want = getComputedStyle(probe).fill;
  probe.remove();
  return getComputedStyle(body).fill === want;
}));
// her parts, found by what they animate
const animOf = (el, test) => el.evaluate((b, test) => {
  const parts = [b.firstElementChild, ...b.querySelectorAll('g')];
  return parts.map(p => getComputedStyle(p).animationName).filter(n => n !== 'none').join(' ') || 'none';
}, test);
const idleAnim = await animOf(await luna('idle'));
ok('idle blinks and stays put', idleAnim === 'luna-blink', idleAnim);
ok('sleepy and cheer don\'t blink (their eyes are lines)', !(await animOf(await luna('sleepy'))).includes('blink') && !(await animOf(await luna('cheer'))).includes('blink'));
ok('cheer and surprise pop, oops wobbles', (await animOf(await luna('cheer'))) === 'luna-pop' && (await animOf(await luna('surprise'))).startsWith('luna-pop') && (await animOf(await luna('oops'))).startsWith('luna-wobble'));
const fig = l => page.evaluateHandle(l => [...document.querySelectorAll('figure')].find(f => f.textContent.includes(l)).querySelector('[data-mood]'), l);
const talker = await fig('talking (only while');
const floater = await fig('float (off-round');
const follower = await fig('follows the voice');
ok('held talking moves her mouth', (await animOf(talker)).includes('luna-talk'), await animOf(talker));
ok('not talking, her mouth is still', !idleAnim.includes('luna-talk'));
ok('float bobs her with the shared float', (await animOf(floater)).includes('luna-float'));
// the app's own instance: after a hot reload Vite serves it as …/pronunciation.ts?t=…,
// and a bare import('/src/utils/pronunciation.ts') would load a second copy
const speak = on => page.evaluate(async on => {
  const url = performance.getEntriesByType('resource').map(e => e.name).find(n => n.includes('/src/utils/pronunciation.ts'));
  (await import(url)).pronunciation.setSpeaking(on);
}, on);
ok('left to follow the voice, she is still while no clip plays', !(await animOf(follower)).includes('luna-talk'));
await speak(true);
await sleep(100);
ok('… and talks while a clip plays', (await animOf(follower)).includes('luna-talk'), await animOf(follower));
await speak(false);
await sleep(100);
ok('… and stops when it ends', !(await animOf(follower)).includes('luna-talk'));
const tap = await luna('happy');
await tap.evaluate(e => e.scrollIntoView({ block: 'center' }));
const tb = await tap.boundingBox();
await page.mouse.move(tb.x + tb.width / 2, tb.y + tb.height / 2);
await page.mouse.down();
await sleep(300);
const sunk = await tap.evaluate(b => getComputedStyle(b.querySelector('svg')).transform);
await page.mouse.up();
ok('tapped, she sinks a little', sunk.startsWith('matrix(0.94'), sunk);
await page.evaluate(() => document.documentElement.setAttribute('data-reduced-motion', ''));
await sleep(100);
const rm = [await animOf(talker), await animOf(floater), await animOf(await luna('idle'))];
ok('reduced motion: no talk, float or blink', rm.every(a => a === 'none'), rm.join(' | '));
await page.evaluate(() => document.documentElement.removeAttribute('data-reduced-motion'));

// ── TextField (OPS-14) ─────────────────────────────────────────────────────
ok('a wrong TextField takes the try-again edge, an idle one the plain edge', await page.evaluate(() => {
  // a role's colour where the field is (the Kit page shows light and dark panels)
  const probe = (near, role) => {
    const s = document.createElement('span');
    s.style.color = `var(${role})`;
    near.append(s);
    const c = getComputedStyle(s).color;
    s.remove();
    return c;
  };
  // the field's own root is the input's parent, holding data-state="wrong" or nothing
  const fields = [...document.querySelectorAll('input')].filter(i => i.labels?.[0]?.textContent === 'Class password');
  const wrong = fields.find(i => i.parentElement.getAttribute('data-state') === 'wrong');
  const idle = fields.find(i => !i.parentElement.hasAttribute('data-state'));
  return !!wrong && !!idle
    && getComputedStyle(wrong).borderTopColor === probe(wrong.parentElement, '--try-again-edge')
    && getComputedStyle(idle).borderTopColor === probe(idle.parentElement, '--edge')
    && wrong.getAttribute('aria-invalid') === 'true'
    && document.getElementById(wrong.getAttribute('aria-describedby'))?.getAttribute('role') === 'alert';
}));

// ── Switch and the picked button (DES-9b) ──────────────────────────────────
const flip = await page.evaluateHandle(() => document.querySelector('button[role="switch"][aria-label="Try me"]'));
await flip.evaluate(e => e.scrollIntoView({ block: 'center' }));
const knobX = () => flip.evaluate(b => new DOMMatrix(getComputedStyle(b.querySelector('span span')).transform).m41);
const offX = await knobX();
await flip.click();
await sleep(400);
const onX = await knobX();
ok('a Switch flips when tapped', (await flip.evaluate(b => b.getAttribute('aria-checked'))) === 'true');
ok('… and its knob slides across', onX > offX + 10, `${offX} → ${onX}`);
await page.evaluate(() => document.documentElement.setAttribute('data-reduced-motion', ''));
ok('reduced motion: the knob jumps, no slide', await flip.evaluate(b => getComputedStyle(b.querySelector('span span')).transitionDuration === '0s'));
await page.evaluate(() => document.documentElement.removeAttribute('data-reduced-motion'));
await flip.click();
ok('… and flips back', (await flip.evaluate(b => b.getAttribute('aria-checked'))) === 'false');
ok('the picked button in a row takes the action colour, the others don\'t', await page.evaluate(() => {
  const row = [...document.querySelectorAll('button')].filter(b => ['Beginner', 'Normal', 'Quick'].includes(b.textContent.trim()) && b.hasAttribute('aria-pressed'));
  const probe = document.createElement('span');
  probe.style.background = 'var(--action)';
  row[0].parentElement.append(probe);
  const action = getComputedStyle(probe).backgroundColor;
  probe.remove();
  const bg = b => getComputedStyle(b).backgroundColor;
  const picked = row.find(b => b.getAttribute('aria-pressed') === 'true');
  return row.length === 3 && bg(picked) === action && row.filter(b => b !== picked).every(b => bg(b) !== action);
}));

// ── ListRow and Highlight (DES-38) ─────────────────────────────────────────
// a role's colour where an element is (the Kit page shows light and dark panels)
const rowLook = () => page.evaluate(() => {
  const probe = (near, prop, role) => {
    const s = document.createElement('span');
    s.style[prop] = `var(${role})`;
    near.append(s);
    const c = getComputedStyle(s)[prop];
    s.remove();
    return c;
  };
  const look = sel => [...document.querySelectorAll(`[data-shot="${sel}"]`)].map(el => ({
    fill: getComputedStyle(el).backgroundColor,
    ink: getComputedStyle(el).color,
    height: el.getBoundingClientRect().height,
    current: el.getAttribute('aria-current'),
    action: probe(el.parentElement, 'backgroundColor', '--action'),
    actionInk: probe(el.parentElement, 'color', '--action-ink'),
    card: probe(el.parentElement, 'backgroundColor', '--card'),
    target: parseFloat(probe(el.parentElement, 'width', '--target-chrome'))
  }));
  return { idle: look('kit-row-idle'), picked: look('kit-row-picked'), pressed: look('kit-row-pressed') };
});
const rows38 = await rowLook();
ok('an idle ListRow has no fill of its own, and is at least a chrome target tall', rows38.idle.length > 0 && rows38.idle.every(r => r.fill === 'rgba(0, 0, 0, 0)' && r.height >= r.target && !r.current),
  rows38.idle.map(r => `${r.fill} ${r.height}px`).join('; '));
ok('the picked ListRow takes the action look, as a pick-one button does, and is the current one', rows38.picked.length > 0 && rows38.picked.every(r => r.fill === r.action && r.ink === r.actionInk && r.current === 'true'),
  rows38.picked.map(r => `${r.fill} vs ${r.action}`).join('; '));
ok('a held ListRow takes the card', rows38.pressed.length > 0 && rows38.pressed.every(r => r.fill === r.card), rows38.pressed.map(r => r.fill).join('; '));
const pickedIn = () => page.$$eval('[data-shot="kit-list"]', lists => lists.map(l => [...l.querySelectorAll('button')].findIndex(b => b.getAttribute('aria-current') === 'true')));
const before38 = await pickedIn();
const listRows38 = await page.$$('[data-shot="kit-list"] button');
await listRows38[1].evaluate(b => b.scrollIntoView({ block: 'center' }));
await listRows38[1].click();
await sleep(150);
const after38 = await pickedIn();
ok('tapping a ListRow picks it, and only it', before38[0] === 0 && after38[0] === 1, `${before38} → ${after38}`);

const marks38 = await page.evaluate(() => {
  const probe = (near, prop, role) => {
    const s = document.createElement('span');
    s.style[prop] = `var(${role})`;
    near.append(s);
    const c = getComputedStyle(s)[prop];
    s.remove();
    return c;
  };
  const LINE = 'Students pick, add and fix commas in lists of three or more, and leave them out of lists of two.';
  const at = sel => [...document.querySelectorAll(`[data-shot="${sel}"]`)].map(p => ({
    text: p.textContent,
    marks: [...p.querySelectorAll('mark')].map(m => m.textContent),
    looks: [...p.querySelectorAll('mark')].every(m => getComputedStyle(m).backgroundColor === probe(p, 'backgroundColor', '--accent')
      && getComputedStyle(m).color === probe(p, 'color', '--accent-ink'))
  }));
  return { LINE, plain: at('kit-mark-plain'), one: at('kit-mark-one'), two: at('kit-mark-two'), inside: at('kit-mark-inside') };
});
const same38 = list => list.length > 0 && list.every(p => p.text === marks38.LINE);
ok('Highlight never changes the words, only marks them', same38(marks38.plain) && same38(marks38.one) && same38(marks38.two) && same38(marks38.inside));
ok('… with nothing searched, nothing is marked', marks38.plain.every(p => p.marks.length === 0));
ok('… one word is marked everywhere it is, on the accent in its ink', marks38.one.every(p => p.marks.join() === 'lists,lists' && p.looks), JSON.stringify(marks38.one[0]?.marks));
ok('… two words are marked whatever their case', marks38.two.every(p => p.marks.join() === 'commas,two' && p.looks), JSON.stringify(marks38.two[0]?.marks));
ok('… and inside a longer word', marks38.inside.every(p => p.marks.join() === 'ix'), JSON.stringify(marks38.inside[0]?.marks));
const tryField38 = await page.$('[data-shot="kit-mark-try"]');
const tryInput38 = await tryField38.evaluateHandle(p => p.parentElement.querySelector('input'));
await tryInput38.evaluate(i => i.scrollIntoView({ block: 'center' }));
await tryInput38.click();
await tryInput38.evaluate(i => i.select());
await page.keyboard.type('THREE');
await sleep(150);
const typed38 = await tryField38.evaluate(p => ({ value: p.parentElement.querySelector('input').value, marks: [...p.querySelectorAll('mark')].map(m => m.textContent).join() }));
ok('typing in the search box marks what it now finds', typed38.marks === 'three', JSON.stringify(typed38));


// ── KeyTable (GAME-17) ─────────────────────────────────────────────────────
const keyLook = () => page.evaluate(() => {
  const probe = (near, prop, role) => {
    const s = document.createElement('span');
    s.style[prop] = `var(${role})`;
    near.append(s);
    const c = getComputedStyle(s)[prop];
    s.remove();
    return c;
  };
  const look = sel => [...document.querySelectorAll(`[data-shot="${sel}"] [data-shot="key-row"]`)].map(el => ({
    fill: getComputedStyle(el).backgroundColor,
    border: getComputedStyle(el).borderTopColor,
    ledge: getComputedStyle(el).boxShadow,
    sunk: getComputedStyle(el).transform,
    height: el.getBoundingClientRect().height,
    well: getComputedStyle(el.querySelector('[aria-hidden="true"]')).backgroundColor,
    speaker: !!el.querySelector('svg:last-child'),
    name: el.querySelector('[data-part="name"]')?.textContent,
    line: el.querySelector('[data-part="line"]')?.textContent,
    card: probe(el.parentElement, 'backgroundColor', '--card'),
    edge: probe(el.parentElement, 'color', '--edge'),
    soft: probe(el.parentElement, 'backgroundColor', '--accent-soft'),
    wellRole: probe(el.parentElement, 'backgroundColor', '--well'),
    target: parseFloat(probe(el.parentElement, 'width', '--target-chrome'))
  }));
  return { idle: look('kit-key-idle'), pressed: look('kit-key-pressed'), hearing: look('kit-key-hearing') };
});
const keys17 = await keyLook();
ok('an idle KeyTable row is a card with an edge and a ledge, as tappable things are, and at least a chrome target tall',
  keys17.idle.length > 0 && keys17.idle.every(r => r.fill === r.card && r.border === r.edge && r.ledge !== 'none' && r.height >= r.target),
  keys17.idle.map(r => `${r.fill} ${r.border} ${r.ledge} ${r.height}px`).join('; '));
ok('… its picture sits in a well, its name and line are shown, and a speaker says it can be heard',
  keys17.idle.every(r => r.well === r.wellRole && r.name && r.line && r.speaker));
ok('a held row sinks onto its ledge', keys17.pressed.length > 0 && keys17.pressed.every(r => r.sunk !== 'none'), keys17.pressed.map(r => r.sunk).join('; '));
ok('the row being heard takes the soft accent', keys17.hearing.length > 0 && keys17.hearing.every(r => r.fill === r.soft), keys17.hearing.map(r => `${r.fill} vs ${r.soft}`).join('; '));
const hearingIn = () => page.$$eval('[data-shot="kit-key-tap"]', ts => ts.map(t => [...t.querySelectorAll('[data-shot="key-row"]')].map(r => r.dataset.state ?? '').join('|')));
const before17 = await hearingIn();
const tapRows17 = await page.$$('[data-shot="kit-key-tap"] [data-shot="key-row"]');
await tapRows17[1]?.evaluate(b => b.scrollIntoView({ block: 'center' }));
await tapRows17[1]?.click();
await sleep(150);
const after17 = await hearingIn();
ok('tapping a row marks it as the one being heard, and only it', before17[0] === '||' && after17[0] === '|hearing|', `${before17[0]} → ${after17[0]}`);

// a row that holds others (GAME-19): they sit under it, further in, with a label
const inside19 = await page.$$eval('[data-shot="kit-key-inside"]', els => els.map(el => {
  const box = el.querySelector('[data-key="box"]').getBoundingClientRect();
  const group = el.querySelector('[data-shot="key-inside"]');
  const label = group?.querySelector('[data-part="label"]');
  const held = [...(group?.querySelectorAll('[data-shot="key-row"]') ?? [])].map(r => r.getBoundingClientRect());
  const after = [...el.querySelectorAll('[data-shot="key-row"]')].at(-1).getBoundingClientRect();
  return { label: label?.textContent, labelY: label?.getBoundingClientRect().top, bottom: box.bottom, left: box.left, right: box.right, held: held.map(h => [h.left, h.right, h.top]), after: after.left };
}));
ok('a KeyTable row that holds others shows them under it, set in, below a label, and the next row is back out',
  inside19.length > 0 && inside19.every(g => g.label && g.labelY >= g.bottom && g.held.length === 2 && g.held.every(([l, r, t]) => l >= g.left + 24 && r <= g.right + 1 && t > g.labelY) && Math.abs(g.after - g.left) < 1),
  JSON.stringify(inside19));

// ── HowTo (GAME-18a) ───────────────────────────────────────────────────────
const howLook = () => page.evaluate(() => {
  const probe = (near, role) => {
    const s = document.createElement('span');
    s.style.backgroundColor = `var(${role})`;
    near.append(s);
    const c = getComputedStyle(s).backgroundColor;
    s.remove();
    return c;
  };
  return [0, 1, 2].map(at => {
    const root = document.querySelector(`[data-shot="kit-howto-${at}"]`);
    if (!root) return null;
    const sections = [...root.querySelectorAll('[data-shot="howto-section"]')];
    return {
      step: Number(root.querySelector('[data-shot="howto"]')?.dataset.step),
      fills: sections.map(s => getComputedStyle(s, '::before').backgroundColor),
      tall: sections.map(s => s.getBoundingClientRect().height),
      current: sections.findIndex(s => s.getAttribute('aria-current') === 'step'),
      back: !!root.querySelector('[data-shot="howto-back"]'),
      next: root.querySelector('[data-shot="howto-next"]')?.textContent.trim(),
      line: root.querySelector('[data-shot="howto-line"]')?.textContent.trim(),
      action: probe(root, '--action'),
      well: probe(root, '--well'),
      target: (() => { const s = document.createElement('span'); s.style.display = 'block'; s.style.width = 'var(--target-chrome)'; root.append(s); const w = s.getBoundingClientRect().width; s.remove(); return w; })()
    };
  });
});
const how18 = await howLook();
const [first18, on18, last18] = how18;
ok('HowTo: the bar is a section a step, each a chrome target tall to tap',
  how18.every(h => h && h.fills.length === 3 && h.tall.every(t => t >= h.target)),
  how18.map(h => h && `${h.fills.length} sections, ${h.tall.join('/')}px vs ${h.target}`).join('; '));
ok('… done and current sections take the action fill, the rest the well',
  how18.every(h => h && h.fills.every((f, i) => f === (i <= h.step ? h.action : h.well)) && h.current === h.step),
  how18.map(h => h && h.fills.join(' | ')).join('; '));
ok('… the step\'s line shows under the bar', how18.every(h => h && h.line && h.line.length > 10));
ok('… no Back on the first step, Back after it', first18 && !first18.back && on18?.back && last18?.back);
ok('… Next says "Next", and "Let\'s play!" on the last step',
  first18?.next === 'Next' && on18?.next === 'Next' && last18?.next === 'Let’s play!', `${first18?.next} / ${on18?.next} / ${last18?.next}`);
const opening20 = await page.$$eval('[data-shot="kit-howto-opening"]', els => els.map(el => ({
  line: el.querySelector('[data-shot="howto-line"]')?.textContent.trim(),
  skip: !!el.querySelector('[data-shot="howto-skip"]'),
  sections: el.querySelectorAll('[data-shot="howto-section"]').length
})));
await page.$eval('[data-shot="kit-howto-opening"] [data-shot="howto-begin"]', b => b.click());
await sleep(200);
const begun20 = await page.$eval('[data-shot="kit-howto-opening"] [data-shot="howto"]', e => e.dataset.step).catch(() => null);
ok('… its opening page has a line and Skip and no steps yet, and "Show me how" opens the first (GAME-20)',
  opening20.length > 0 && opening20.every(o => o.line && o.skip && o.sections === 0) && begun20 === '0', `${JSON.stringify(opening20)} → ${begun20}`);
const firstSections = await page.$$('[data-shot="kit-howto-0"] [data-shot="howto-section"]');
await firstSections[2]?.evaluate(b => b.scrollIntoView({ block: 'center' }));
await firstSections[2]?.click();
// past the fill's colour change (--dur-quick)
await sleep(600);
const tapped18 = (await howLook())[0];
ok('… a section\'s tap opens its step, and the bar fills up to it',
  tapped18?.step === 2 && tapped18.fills.every(f => f === tapped18.action) && tapped18.back, `step ${tapped18?.step}`);

// ── the picked Tile (DES-9c, Grade Select) ─────────────────────────────────
// the pick-one set; CUR-9's pick-many set carries data-set="many"
ok('the picked Tile in a set takes the action colour, the others don\'t', await page.evaluate(() => {
  const set = [...document.querySelectorAll('button[data-tint]')].filter(b => b.hasAttribute('aria-pressed') && !b.dataset.set);
  const probe = document.createElement('span');
  probe.style.background = 'var(--action)';
  set[0].parentElement.append(probe);
  const action = getComputedStyle(probe).backgroundColor;
  probe.remove();
  const bg = b => getComputedStyle(b).backgroundColor;
  const picked = set.find(b => b.getAttribute('aria-pressed') === 'true');
  return set.length === 3 && bg(picked) === action && set.filter(b => b !== picked).every(b => bg(b) !== action);
}));
ok('… and its picture keeps the ink, not the action ink', await page.evaluate(() => {
  const set = [...document.querySelectorAll('button[data-tint]')].filter(b => b.hasAttribute('aria-pressed') && !b.dataset.set);
  const ink = b => getComputedStyle(b.firstElementChild).color;
  const picked = set.find(b => b.getAttribute('aria-pressed') === 'true');
  return ink(picked) === ink(set.find(b => b !== picked)) && ink(picked) !== getComputedStyle(picked).color;
}));

// ── a pick-many set of Tiles (CUR-9, this week's words) ─────────────────────
// the picked one takes the action colour; once the set is full the unpicked
// ones are disabled: faded, and they don't sink when pressed
const many = await page.$$('button[data-set="many"]');
ok('a pick-many set: the picked Tile takes the action colour, the unpicked don\'t', await page.evaluate(() => {
  const set = [...document.querySelectorAll('button[data-set="many"]')];
  const probe = document.createElement('span');
  probe.style.background = 'var(--action)';
  set[0].parentElement.append(probe);
  const action = getComputedStyle(probe).backgroundColor;
  probe.remove();
  const bg = b => getComputedStyle(b).backgroundColor;
  return set.length === 3 && bg(set[0]) === action && bg(set[1]) !== action && bg(set[2]) !== action;
}));
const heldTile = async tile => {
  await tile.evaluate(e => e.scrollIntoView({ block: 'center' }));
  const at = await tile.boundingBox();
  await page.mouse.move(at.x + at.width / 2, at.y + at.height / 2);
  await page.mouse.down();
  await new Promise(r => setTimeout(r, 300));
  const held = await tile.evaluate(b => ({ opacity: getComputedStyle(b).opacity, transform: getComputedStyle(b).transform }));
  await page.mouse.up();
  return held;
};
const heldDisabled = await heldTile(many[2]);
const heldEnabled = await heldTile(many[1]);
ok('… a disabled Tile is faded and doesn\'t sink; an enabled one does', heldDisabled.opacity === '0.5' && heldDisabled.transform === 'none' && heldEnabled.opacity === '1' && heldEnabled.transform !== 'none', `disabled ${JSON.stringify(heldDisabled)}, enabled ${JSON.stringify(heldEnabled)}`);

// ── a SpeechBubble with no tail (DES-22a, the perch of a game with its own Luna) ──
const bare = await page.evaluateHandle(() => document.querySelector('button[aria-label="Hear Ms. Luna again"]'));
await bare.evaluate(e => e.scrollIntoView({ block: 'center' }));
ok('a no-tail bubble draws no tail', await bare.evaluate(b => {
  const root = b.closest('[data-variant]');
  return root.dataset.variant === 'none' && root.children.length === 1;
}));
ok('… its line is a button at least 48px tall', await bare.evaluate(b => b.getBoundingClientRect().height >= 48), `${await bare.evaluate(b => b.getBoundingClientRect().height)}px`);
ok('… that reads as her words, not a grey button', await bare.evaluate(b => {
  const said = getComputedStyle(b);
  const line = getComputedStyle(document.querySelector('[data-variant="left"] p'));
  return said.borderTopStyle === 'none' && said.backgroundColor === 'rgba(0, 0, 0, 0)' &&
    said.fontSize === line.fontSize && said.fontFamily === line.fontFamily && said.color === line.color;
}));

// ── the done screen's pieces (DES-22d): the 96px mark, the dashed reward panel ──
const mark = await page.evaluate(() => {
  const svg = document.querySelector('svg[data-size="96"]');
  return svg ? svg.getBoundingClientRect().width : 0;
});
ok('Icon\'s 96 size is 96px (the done screen\'s mark)', mark === 96, `${mark}px`);
ok('the reward PaperCard is flat, on a thick dashed accent border', await page.evaluate(() => {
  const card = document.querySelector('[data-variant="reward"]');
  const probe = document.createElement('span');
  probe.style.color = 'var(--accent)';
  card.parentElement.append(probe);
  const accent = getComputedStyle(probe).color;
  probe.remove();
  const s = getComputedStyle(card);
  return s.borderTopStyle === 'dashed' && s.borderTopWidth === '3px' && s.borderTopColor === accent && s.boxShadow === 'none';
}));

// ── a won round's garden and petals (DES-11): Flower and Petals ──
const clickText = async text => {
  const b = await page.evaluateHandle(t => [...document.querySelectorAll('button')].find(x => x.textContent.trim() === t), text);
  await b.evaluate(e => e.scrollIntoView({ block: 'center' }));
  await b.click();
};
ok('a red rose, a blush rose and a daisy, in the illustration palette', await page.evaluate(() => {
  const probe = (near, v) => {
    const p = document.createElement('span');
    p.style.color = `var(${v})`;
    near.append(p);
    const c = getComputedStyle(p).color;
    p.remove();
    return c;
  };
  const fill = el => getComputedStyle(el).fill;
  // the drawing's children: soil, stem, leaf, then the head
  const head = kind => document.querySelector(`[data-kind="${kind}"] svg`).children;
  const near = document.querySelector('[data-kind="daisy"]').parentElement;
  return fill(head('rose-red')[4]) === probe(near, '--illo-rose-red') &&
    fill(head('rose-blush')[4]) === probe(near, '--illo-rose-blush') &&
    fill(head('daisy')[3]) === probe(near, '--illo-daisy-petal') &&
    fill(head('daisy')[9]) === probe(near, '--illo-daisy-heart') &&
    fill(head('daisy')[1]) === 'none' && fill(head('daisy')[0]) === probe(near, '--soil');
}));
ok('a still flower doesn\'t move', await page.evaluate(() => {
  const f = document.querySelector('[data-kind="rose-red"]');
  return getComputedStyle(f).animationName === 'none' && getComputedStyle(f.querySelector('svg')).animationName === 'none';
}));
await clickText('Grow again');
await new Promise(r => setTimeout(r, 50));
const growing = await page.evaluate(() => [...document.querySelector('[data-shot="kit-flower-row"]').children].map(f => ({
  grow: getComputedStyle(f).animationName,
  wait: parseFloat(getComputedStyle(f).animationDelay),
  sway: getComputedStyle(f.querySelector('svg')).animationName
})));
ok('a growing row grows in one step after another, then sways',
  growing.every(g => g.grow === 'luna-grow-in' && g.sway === 'luna-sway') && growing[0].wait < growing[1].wait && growing[1].wait < growing[2].wait,
  growing.map(g => `${g.grow} ${g.wait}s ${g.sway}`).join(' | '));
await page.evaluate(() => document.documentElement.setAttribute('data-reduced-motion', ''));
await clickText('Grow again');
await new Promise(r => setTimeout(r, 50));
ok('reduced motion: the flowers are simply there, and don\'t sway', await page.evaluate(() => [...document.querySelector('[data-shot="kit-flower-row"]').children].every(f => {
  const s = getComputedStyle(f);
  return s.animationName === 'none' && getComputedStyle(f.querySelector('svg')).animationName === 'none' && s.opacity === '1' && s.transform === 'none';
})));
await page.evaluate(() => document.documentElement.removeAttribute('data-reduced-motion'));

// the petals fall once, so drop them again and look while they're falling
const petalsNow = () => page.evaluate(() => [...document.querySelectorAll('[data-shot="petals"]')].slice(0, 2).map(root => ({
  count: root.children.length,
  taps: getComputedStyle(root).pointerEvents,
  z: getComputedStyle(root).zIndex,
  fall: getComputedStyle(root.firstElementChild).animationName,
  shown: [...root.children].filter(p => parseFloat(getComputedStyle(p).opacity) > 0.05).length,
  colours: new Set([...root.children].map(p => getComputedStyle(p).backgroundColor)).size
})));
await clickText('Drop again');
await new Promise(r => setTimeout(r, 600));
const [now, late] = await petalsNow();
ok('30 petals fall with the shared petal fall, in 7 colours', now.count === 30 && now.fall === 'luna-petal-fall' && now.colours === 7, JSON.stringify(now));
ok('… they never take a tap, over the screen on --z-celebrate', now.taps === 'none' && now.z === '60');
ok('… a won round\'s start at once; the done screen\'s wait for it to arrive', now.shown > 5 && late.shown === 0, `at once ${now.shown} shown, delayed ${late.shown}`);
await new Promise(r => setTimeout(r, 1400));
const [, lateNow] = await petalsNow();
ok('… then the done screen\'s fall too', lateNow.shown > 5, `${lateNow.shown} shown`);
await page.evaluate(() => document.documentElement.setAttribute('data-reduced-motion', ''));
await clickText('Drop again');
await new Promise(r => setTimeout(r, 600));
const rmPetals = await petalsNow();
ok('reduced motion: no petals at all', rmPetals.every(p => p.shown === 0 && p.fall === 'none'), JSON.stringify(rmPetals.map(p => p.shown)));
await page.evaluate(() => document.documentElement.removeAttribute('data-reduced-motion'));

// ── a game's prompt pill (DES-22b): ChunkyButton's prompt variant ──
const promptPill = () => page.evaluate(() => {
  const all = [...document.querySelectorAll('[data-variant="prompt"]')];
  const idle = all.find(b => !b.disabled && !b.dataset.state);
  const off = all.find(b => b.disabled);
  const probe = (near, v) => {
    const p = document.createElement('span');
    p.style.color = `var(${v})`;
    near.parentElement.append(p);
    const c = getComputedStyle(p).color;
    p.remove();
    return c;
  };
  const s = getComputedStyle(idle);
  return {
    bg: s.backgroundColor === probe(idle, '--accent-soft'),
    round: parseFloat(s.borderTopLeftRadius) >= idle.offsetHeight / 2,
    tall: idle.offsetHeight,
    ledge: s.boxShadow,
    speaker: Boolean(idle.querySelector('svg')),
    font: s.fontSize,
    faded: parseFloat(getComputedStyle(off).opacity) < 1
  };
});
const pill = await promptPill();
ok('the prompt pill: the soft accent, round ends, 48px, a speaker, the reading size', pill.bg && pill.round && pill.tall >= 48 && pill.speaker && pill.font === '22px', JSON.stringify(pill));
ok('… flat, with no ledge', pill.ledge === 'none' || /0px 0px 0px/.test(pill.ledge), pill.ledge);
ok('… and faded while it waits for a try', pill.faded);

// ── a found ListenCue's burst (DES-22b) ──
// the Try it row's cue (the first, in the light panel), which "Found it" finds
const sparksNow = () => page.evaluate(() => {
  const row = [...document.querySelectorAll('h4')].find(h => h.textContent.startsWith('Try it: tap the arch')).parentElement;
  const burst = row.querySelector('[data-shot="cue-burst"]');
  if (!burst) return { count: 0, anim: [], colours: false, shown: 0, taps: null };
  const probe = v => {
    const p = document.createElement('span');
    p.style.color = `var(${v})`;
    burst.append(p);
    const c = getComputedStyle(p).color;
    p.remove();
    return c;
  };
  const sparks = [...burst.children];
  const win = ['--illo-spark-win-1', '--illo-spark-win-2', '--illo-spark-win-3', '--illo-spark-win-4'].map(probe);
  return {
    count: sparks.length,
    anim: sparks.map(s => getComputedStyle(s).animationName),
    colours: sparks.every(s => win.includes(getComputedStyle(s).color)),
    shown: sparks.filter(s => parseFloat(getComputedStyle(s).opacity) > 0.05).length,
    taps: getComputedStyle(burst).pointerEvents
  };
});
ok('only a found cue has a burst', await page.evaluate(() => {
  const bursts = [...document.querySelectorAll('[data-shot="cue-burst"]')];
  return bursts.length > 0 && bursts.every(b => (b.parentElement.dataset.state ?? '').split(' ').includes('found'));
}));
// a fresh find in the Try it row: back to waiting if an earlier check left it found
const freshFind = () => page.evaluate(() => {
  const row = [...document.querySelectorAll('h4')].find(h => h.textContent.startsWith('Try it: tap the arch')).parentElement;
  const toggle = () => [...row.querySelectorAll('button')].find(b => ['Found it', 'Again'].includes(b.textContent.trim()));
  if (toggle().textContent.trim() === 'Again') toggle().click();
  return new Promise(r => requestAnimationFrame(() => { toggle().click(); r(); }));
});
await freshFind();
await new Promise(r => setTimeout(r, 300));
const sparks = await sparksNow();
ok('found: five sparks burst out with the shared burst, in the win sparkle colours', sparks.count === 5 && sparks.anim.every(a => a === 'luna-burst') && sparks.colours && sparks.shown >= 3 && sparks.taps === 'none', JSON.stringify(sparks));
await page.evaluate(() => document.documentElement.setAttribute('data-reduced-motion', ''));
await freshFind();
await new Promise(r => setTimeout(r, 300));
const rmSparks = (await sparksNow()).shown;
ok('reduced motion: no sparks', rmSparks === 0, `${rmSparks} shown`);

// ── Choice's phrase kind (DES-22c): a few words, in the reading type ──
const phrase = await page.evaluate(() => {
  const c = [...document.querySelectorAll('button[data-kind="phrase"]')].find(b => !b.dataset.state);
  const s = getComputedStyle(c);
  return { size: s.fontSize, weight: s.fontWeight, tall: c.offsetHeight };
});
ok('a phrase Choice is the reading type, bold, and an answer tall', phrase.size === '22px' && phrase.weight === '700' && phrase.tall >= 64 && phrase.tall < 88, JSON.stringify(phrase));

// ── Choice's mark and found state, and the StepTracker (GAME-22) ──
const marks = await page.evaluate(() => {
  const el = n => document.querySelector(`[data-shot="kit-choice-${n}"]`);
  const look = n => {
    const s = getComputedStyle(el(n));
    return { fill: s.backgroundColor, ledge: s.boxShadow };
  };
  return {
    icons: ['mark-wrong', 'mark-right', 'mark-idle'].map(n => el(n).querySelectorAll('svg').length),
    fills: ['found-blue', 'found-soft', 'found-purple', 'mark-idle'].map(n => look(n).fill),
    ledges: ['found-blue', 'found-purple'].map(n => look(n).ledge),
    captions: ['found-blue', 'found-purple'].map(n => el(n).textContent)
  };
});
ok('a marked Choice has a cross when wrong and a check when right, and nothing while idle', marks.icons.join() === '1,1,0', marks.icons.join());
ok('a found Choice takes its part\'s own colour, with no ledge, and can say what it is', new Set(marks.fills).size === 4 && marks.ledges.every(l => l === 'none') && /preposition/.test(marks.captions[0]) && /object/.test(marks.captions[1]), JSON.stringify(marks));
const trackers = await page.evaluate(() => {
  const read = n => {
    const el = document.querySelector(`[data-shot="kit-tracker-${n}"]`);
    return { line: document.querySelector(`[data-shot="kit-tracker-${n}-line"]`).textContent, steps: [...el.querySelectorAll('li')].map(l => l.dataset.state).join(), now: [...el.querySelectorAll('[aria-current="step"]')].length };
  };
  return { first: read('3-0'), last: read('3-2'), all: read('3-3'), two: read('2-1'), both: read('2-2') };
});
ok('a StepTracker says which step it is, and marks the ones done, now and next', trackers.first.line === 'Step 1 of 3' && trackers.first.steps === 'now,next,next' && trackers.last.steps === 'done,done,now' && trackers.first.now === 1 && trackers.two.line === 'Step 2 of 2', JSON.stringify(trackers));
ok('… and when they\'re all done', trackers.all.line === 'All 3 steps done!' && trackers.all.steps === 'done,done,done' && trackers.all.now === 0 && trackers.both.line === 'Both steps done!', JSON.stringify(trackers));

// ── TapWords (GAME-28): plain words, a tile only round the ones touched or picked ──
await page.evaluate(TAP_WORDS);
const tapWords = await page.evaluate(async () => {
  const row = document.querySelector('[data-shot="kit-tap-words"]');
  const rest = window.__tapWords(row);
  const settle = () => new Promise(go => setTimeout(go, 600));
  for (const word of row.children) {
    word.click();
    await new Promise(go => setTimeout(go, 30));
  }
  await settle();
  const all = window.__tapWords(row);
  for (const word of row.children) word.click();
  await settle();
  const again = window.__tapWords(row);
  const faded = [...document.querySelectorAll('button[data-plain][data-state~="faded"]')];
  return { rest: rest.words.filter(w => w.up).length, all: all.words.filter(w => w.up).length, clash: all.clash, again: again.words.filter(w => w.up).length, home: again.words.every((w, i) => Math.abs(w.left - rest.words[i].left) < 1), faded: faded.length > 0 && faded.every(f => getComputedStyle(f).opacity === '1') };
});
ok('TapWords: plain at rest; with every word picked, all their tiles are up and none is over another', tapWords.rest === 0 && tapWords.all === 7 && tapWords.clash.length === 0, JSON.stringify(tapWords));
ok('… let go, every word is back where it was; a solved sentence can still be read', tapWords.again === 0 && tapWords.home && tapWords.faded, JSON.stringify(tapWords));

// ── Choice's picked state (GAME-10b): picked before a Check, never revealed's dashed ring ──
const picked = await page.evaluate(() => {
  const c = document.querySelector('button[data-kind="phrase"][data-state~="picked"]');
  if (!c) return null;
  const s = getComputedStyle(c);
  // the action colour where the Choice is: the kit's light panel, not the
  // page, which turns dark at night (this failed only after dark)
  const action = s.getPropertyValue('--action').trim();
  const probe = document.createElement('i');
  probe.style.color = action;
  c.parentElement.append(probe);
  const actionRgb = getComputedStyle(probe).color;
  probe.remove();
  return { border: s.borderTopColor, style: s.borderTopStyle, rings: s.boxShadow.split('rgb').length - 1, actionRgb, disabled: c.disabled };
});
ok('a picked Choice has the action edge, solid, with its glow ring, and can be tapped', !!picked && picked.border === picked.actionRgb && picked.style === 'solid' && picked.rings === 2 && !picked.disabled, JSON.stringify(picked));
await page.evaluate(() => document.documentElement.removeAttribute('data-reduced-motion'));

// ── ChunkyButton's hold mode (SET-1): the grown-up gate ──
const heldRing = await page.evaluate(() => {
  const b = [...document.querySelectorAll('button[data-hold]')].find(el => el.style.getPropertyValue('--hold-progress') === '0.6');
  const after = getComputedStyle(b, '::after');
  return { bg: after.backgroundImage, wider: parseFloat(after.width) > b.offsetWidth };
});
ok('a held-part-way gate draws its ring round the button, in the action colour', heldRing.bg.startsWith('conic-gradient') && heldRing.wider, JSON.stringify(heldRing));
const notes = await page.$$eval('button[data-hold] + [role="status"]', els => els.map(el => `${el.dataset.state ?? '-'}:${getComputedStyle(el).display}`));
ok('the note shows only where it was asked for', notes.filter(n => n === 'shown:block').length === 2 && notes.every(n => n === 'shown:block' || n.endsWith(':none')), notes.join(' '));
// SET-2: by default the note lines up with the button's right edge; with
// holdNoteAt="start", its left edge (for Luna's mute, near the screen's left)
const edges = await page.$$eval('button[data-hold] + [role="status"][data-state="shown"]', els => els.map(el => {
  const b = el.previousElementSibling.getBoundingClientRect();
  const n = el.getBoundingClientRect();
  return { start: el.parentElement.dataset.note === 'start', left: Math.round(n.left - b.left), right: Math.round(b.right - n.right) };
}));
ok('the note lines up with the button\'s right edge, or its left with holdNoteAt="start"',
  edges.length === 2 && edges.every(e => (e.start ? e.left === 0 : e.right === 0)) && edges.some(e => e.start), JSON.stringify(edges));
const tryHold = await page.$('[data-shot="kit-hold"]');
const tryLabel = () => tryHold.evaluate(b => b.closest('figure').querySelector('figcaption').textContent.trim());
const holdFor = async (ms, mid) => {
  await tryHold.evaluate(b => b.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const box = await tryHold.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await sleep(mid);
  const ring = await tryHold.evaluate(b => Number(getComputedStyle(b).getPropertyValue('--hold-progress')) || 0);
  await sleep(ms - mid);
  await page.mouse.up();
  await sleep(300);
  return ring;
};
for (const rm of [false, true]) {
  if (rm) await page.evaluate(() => document.documentElement.setAttribute('data-reduced-motion', ''));
  const before = await tryLabel();
  await holdFor(80, 40);
  const tapNote = await tryHold.evaluate(b => getComputedStyle(b.nextElementSibling).display);
  const ring = await holdFor(1000, 500);
  const afterShort = await tryLabel();
  await holdFor(2300, 1000);
  const afterLong = await tryLabel();
  ok(`${rm ? 'reduced motion: ' : ''}a tap or a 1s hold doesn't open, a 1.5s hold does; the ring fills meanwhile`,
    afterShort === before && afterLong !== before && tapNote === 'block' && ring > 0.1 && ring < 0.5,
    `${before} → ${afterShort} → ${afterLong}, note ${tapNote}, ring ${ring.toFixed(2)} at 0.5s`);
}
await page.evaluate(() => document.documentElement.removeAttribute('data-reduced-motion'));

// ── a header button on a phone (DES-32a): ChunkyButton's iconOnlyOnPhone ──
// outside a data-device="phone" page it keeps its words; inside one it is a
// square with the icon alone, and the words are clipped, not removed, so
// the button's accessible name is still "Home"
const phoneButton = async shot => {
  const el = await page.$(`[data-shot="${shot}"]`);
  const box = await el.evaluate(b => {
    const r = b.getBoundingClientRect();
    // a clip-path hides without shrinking the box, so read the clip, and
    // where the icon sits: in the middle once the words are out of the flow
    const words = [...b.querySelectorAll('span')].find(s => s.textContent.trim() === b.textContent.trim());
    const ws = words ? getComputedStyle(words) : null;
    const icon = b.querySelector('svg').getBoundingClientRect();
    return {
      w: Math.round(r.width), h: Math.round(r.height),
      wordsHidden: ws ? ws.position === 'absolute' && ws.clipPath === 'inset(50%)' : false,
      iconOffCentre: Math.round(Math.abs(icon.left + icon.width / 2 - (r.left + r.width / 2)))
    };
  });
  const name = (await page.accessibility.snapshot({ root: el }))?.name;
  return { ...box, name };
};
const ipadBtn = await phoneButton('kit-phone-off');
const phoneBtn = await phoneButton('kit-phone-on');
ok('iconOnlyOnPhone off a phone: the icon and the words show', ipadBtn.w > ipadBtn.h && !ipadBtn.wordsHidden && ipadBtn.name === 'Home', JSON.stringify(ipadBtn));
ok('… on a phone: a square with the icon alone, in the middle', phoneBtn.w === phoneBtn.h && phoneBtn.wordsHidden && phoneBtn.iconOffCentre <= 1, JSON.stringify(phoneBtn));
ok('… and a screen reader still hears "Home"', phoneBtn.name === 'Home', phoneBtn.name);
// … and iconOnlyWhenNarrow (DES-35): the same on a portrait iPad (bp(narrow)),
// the words kept on a landscape one. A breakpoint reads the window, so the
// page is set to 820×1180 and back
const wideBtn = await phoneButton('kit-narrow');
await page.setViewport({ width: 820, height: 1180 });
await new Promise(r => setTimeout(r, 300));
const narrowBtn = await phoneButton('kit-narrow');
await page.setViewport({ width: 1180, height: 820 });
await new Promise(r => setTimeout(r, 300));
ok('iconOnlyWhenNarrow on a landscape iPad: the icon and the words show', wideBtn.w > wideBtn.h && !wideBtn.wordsHidden && wideBtn.name === 'Library', JSON.stringify(wideBtn));
ok('… on a portrait iPad: a square with the icon alone, still named "Library"', narrowBtn.w === narrowBtn.h && narrowBtn.wordsHidden && narrowBtn.iconOffCentre <= 1 && narrowBtn.name === 'Library', JSON.stringify(narrowBtn));
// the longest prompt, 1.3× on a phone, wraps inside its box instead of running off it
const phonePrompt = await page.$eval('[data-shot="kit-phone-prompt"]', b => {
  const r = b.getBoundingClientRect();
  const box = b.parentElement.getBoundingClientRect();
  return { inside: r.left >= box.left - 1 && r.right <= box.right + 1, h: Math.round(r.height), w: Math.round(r.width), box: Math.round(box.width) };
});
ok('a prompt on a phone: the longest wraps inside its box', phonePrompt.inside && phonePrompt.h > 48, JSON.stringify(phonePrompt));
// a Play Shelf tile on a phone: "3 min", inside the tile, and "about" still in its words
const phoneTile = await page.$eval('[data-shot="kit-phone-tile"]', t => {
  const chip = [...t.querySelectorAll('span')].find(s => /^about \d+ min$/.test(s.textContent.trim()) && s.querySelector('svg'));
  const c = chip.getBoundingClientRect();
  // the room it's given, as a Play Shelf column: the tile grows to fit what won't
  const room = t.parentElement.getBoundingClientRect();
  return { inside: c.right <= room.right + 1 && t.getBoundingClientRect().right <= room.right + 1, chip: Math.round(c.width), room: Math.round(room.width), words: chip.textContent.trim() };
});
ok('a Tile\'s time on a phone fits the tile, "about" kept for screen readers', phoneTile.inside && phoneTile.words === 'about 3 min', JSON.stringify(phoneTile));
// BUG-37: an iPad mini's Play Shelf tile, on no phone page: its words are
// too narrow for "about 13 min", so "about" is clipped (still read out) and
// "13 min" sits inside the tile, inside its column (a tile grows past its
// column to fit a chip that won't); a wide tile keeps "about"
const miniTime = await page.evaluate(() => {
  const look = t => {
    const chip = t.querySelector('[data-variant="time"]');
    const about = [...chip.querySelectorAll('span')].find(s => s.textContent === 'about ');
    const c = chip.getBoundingClientRect();
    const b = t.getBoundingClientRect();
    const room = t.parentElement.getBoundingClientRect();
    return {
      words: chip.textContent.trim(),
      clipped: about ? getComputedStyle(about).clipPath !== 'none' : null,
      inside: c.right <= b.right - t.clientLeft + 1 && b.right <= room.right + 1,
      phone: !!t.closest('[data-device="phone"]')
    };
  };
  const wide = [...document.querySelectorAll('button[data-tint]')].find(t => t.textContent.includes('about 4 min'));
  return { mini: look(document.querySelector('[data-shot="kit-mini-tile"]')), wide: look(wide) };
});
ok('a Tile too narrow for "about" on no phone (the iPad mini): "13 min" inside it, "about" still read out; a wide one keeps "about"',
  miniTime.mini.clipped === true && miniTime.mini.inside && miniTime.mini.words === 'about 13 min' && !miniTime.mini.phone && miniTime.wide.clipped === false,
  JSON.stringify(miniTime));

// ── a game's skill tag (DES-33): Chip's skill variant, and a Tile's tag ──
// a label, not a button: no fill, a ring and the tag's corners, no ledge;
// in a narrow box it wraps onto more lines instead of running out of it
const skillChip = await page.evaluate(() => {
  const look = c => {
    const s = getComputedStyle(c);
    return { bg: s.backgroundColor, ring: s.boxShadow, radius: s.borderTopLeftRadius, wrap: s.whiteSpace, h: Math.round(c.getBoundingClientRect().height) };
  };
  const one = [...document.querySelectorAll('[data-variant="skill"]')].find(c => c.textContent.trim() === 'Big and little letters' && !c.closest('button, [data-shot="kit-skill-wrap"]'));
  const box = document.querySelector('[data-shot="kit-skill-wrap"]');
  const wrapped = box.querySelector('[data-variant="skill"]');
  const time = [...document.querySelectorAll('[data-variant="time"]')].find(c => c.textContent.trim() === 'about 5 min');
  const r = wrapped.getBoundingClientRect(), b = box.getBoundingClientRect();
  return { one: look(one), wrapped: { ...look(wrapped), inside: r.right <= b.right + 1 }, time: look(time) };
});
ok('a skill Chip: no fill, a ring, the tag\'s corners (not the pill\'s), no ledge',
  skillChip.one.bg === 'rgba(0, 0, 0, 0)' && /^rgb\(\d+, \d+, \d+\) 0px 0px 0px 2px$/.test(skillChip.one.ring) && skillChip.one.radius === '8px' && skillChip.one.radius !== skillChip.time.radius,
  JSON.stringify(skillChip.one));
ok('… in a narrow box it wraps onto a second line, inside the box; a time chip stays on one',
  skillChip.wrapped.wrap === 'normal' && skillChip.wrapped.h > skillChip.one.h * 1.5 && skillChip.wrapped.inside && skillChip.time.wrap === 'nowrap',
  JSON.stringify({ wrapped: skillChip.wrapped, one: skillChip.one.h }));
// a Tile with a tag: under its name, above its time, inside the tile; on a
// phone's narrow tile, the same, wrapped
const tagTile = shot => page.$eval(`[data-shot="${shot}"]`, t => {
  const name = t.querySelector('[data-shot="tile-title"]').getBoundingClientRect();
  const tag = t.querySelector('[data-variant="skill"]');
  const c = tag?.getBoundingClientRect();
  const time = t.querySelector('[data-variant="time"]').getBoundingClientRect();
  const box = t.getBoundingClientRect();
  return c && {
    tag: tag.textContent.trim(), h: Math.round(c.height),
    placed: c.top >= name.bottom - 1 && c.bottom <= time.top + 1 && c.right <= box.right - 1 && c.bottom <= box.bottom
  };
});
const ipadTag = await tagTile('kit-tag-tile');
const phoneTag = await tagTile('kit-phone-tag-tile');
ok('a Tile with a tag shows it under its name, above its time, inside the tile',
  ipadTag?.tag === 'Big and little letters' && ipadTag.placed, JSON.stringify(ipadTag));
ok('… on a phone\'s Play Shelf tile it wraps and stays inside',
  phoneTag?.placed && phoneTag.h > ipadTag?.h * 1.5, JSON.stringify(phoneTag));
// a game's area and description (GAME-15): the area Chip filled with the
// well, in the full ink and the tag's corners, before the skill; the
// description under them in the reading font, smaller than the name and not
// bold, above the time; and GAME-16: no bold focus line, nothing else bold
// under the name but the chips
const aboutTile = await page.$eval('[data-shot="kit-about-tile"]', t => {
  const probe = v => { const i = document.createElement('i'); i.style.color = v; t.append(i); const c = getComputedStyle(i).color; i.remove(); return c; };
  const area = t.querySelector('[data-variant="area"]');
  const skill = t.querySelector('[data-variant="skill"]');
  const d = t.querySelector('[data-shot="tile-description"]');
  const title = t.querySelector('[data-shot="tile-title"]');
  const name = getComputedStyle(title);
  if (!area || !skill || !d) return { area: !!area, skill: !!skill, description: !!d };
  const a = getComputedStyle(area), ds = getComputedStyle(d);
  const r = d.getBoundingClientRect(), time = t.querySelector('[data-variant="time"]').getBoundingClientRect();
  // any words under the name, outside the chips, set bold: the old focus line was
  const bold = [...t.querySelectorAll('span')].filter(e => e !== title && !e.closest('[data-variant]') && !e.children.length && e.textContent.trim() && Number(getComputedStyle(e).fontWeight) >= 600).map(e => e.textContent.trim());
  return {
    bg: a.backgroundColor === probe('var(--well)'), ink: a.color === probe('var(--ink)'), radius: a.borderTopLeftRadius,
    first: !!(area.compareDocumentPosition(skill) & Node.DOCUMENT_POSITION_FOLLOWING),
    font: ds.fontFamily.split(',')[0].replace(/['"]/g, '').trim(), size: ds.fontSize, nameSize: name.fontSize, weight: ds.fontWeight,
    placed: r.top >= skill.getBoundingClientRect().bottom - 1 && r.bottom <= time.top + 1,
    focusLine: !!t.querySelector('[data-shot="tile-focus"]'), bold
  };
});
ok('a Tile with an area and a description (GAME-15): the area Chip filled with the well in the ink, the tag\'s corners, before the skill; the description under them in the reading font, smaller than the name, not bold, above the time; and no bold focus line under it (GAME-16)',
  aboutTile.bg && aboutTile.ink && aboutTile.radius === '8px' && aboutTile.first && aboutTile.font === 'Andika' &&
    parseFloat(aboutTile.size) < parseFloat(aboutTile.nameSize) && aboutTile.weight === '400' && aboutTile.placed &&
    !aboutTile.focusLine && aboutTile.bold?.length === 0,
  JSON.stringify(aboutTile));

// ── CountdownPie (CUR-16) ──────────────────────────────────────────────────
// five specimens of 15 seconds: 15, 11.5, 7.5, 3.2 and 0.4 left (the phone's is apart)
const pieFacts = p =>
  p.$$eval('[data-shot^="kit-pie-"]:not([data-shot="kit-pie-phone"]) [data-shot="countdown-pie"]', ps => {
    // read beside the pie, so a dark page's roles are the ones resolved
    const colour = (value, beside) => {
      const probe = document.createElement('span');
      probe.style.color = value;
      beside.append(probe);
      const c = getComputedStyle(probe).color;
      probe.remove();
      return c;
    };
    return ps.map(el => {
      const cs = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      const f = el.firstElementChild.getBoundingClientRect();
      // the pie's edge, where the time left ends: its first colour stop
      const stop = cs.backgroundImage.match(/\) (-?[\d.]+)(turn|deg)/);
      return {
        label: el.getAttribute('aria-label'),
        role: el.getAttribute('role'),
        number: el.textContent.trim(),
        turn: stop ? Number(stop[1]) / (stop[2] === 'deg' ? 360 : 1) : null,
        fill: cs.backgroundImage.includes(colour('var(--accent)', el.parentElement)),
        track: cs.backgroundImage.includes(colour('var(--well)', el.parentElement)),
        size: [Math.round(r.width), Math.round(r.height)],
        centred: Math.abs(f.left + f.width / 2 - (r.left + r.width / 2)) <= 1 && Math.abs(f.top + f.height / 2 - (r.top + r.height / 2)) <= 1,
        flat: cs.boxShadow === 'none' && el.tagName === 'SPAN' && el.tabIndex === -1,
        image: cs.backgroundImage
      };
    });
  });
const pies = await pieFacts(page);
ok('CountdownPie: its number counts whole seconds up, and a screen reader hears it as a timer',
  pies.map(p => p.number).join(',') === '15,12,8,4,1' && pies.every(p => p.role === 'timer') && pies[0].label === '15 seconds left' && pies[4].label === '1 second left',
  pies.map(p => `${p.number} "${p.label}"`).join(', '));
const turns = pies.map(p => (p.turn === null ? null : Math.round(p.turn * 100) / 100));
ok('… its pie is the time left, from full to nearly empty', turns.join(',') === '1,0.77,0.5,0.21,0.03', turns.join(', '));
ok('… in the accent, on the well', pies.every(p => p.fill && p.track), pies[2].image);
ok('… the size of a header button (48px), the number in its middle', pies.every(p => p.size.join('x') === '48x48' && p.centred), pies.map(p => p.size.join('x')).join(', '));
ok('… and it isn\'t a button: no ledge, no tab stop', pies.every(p => p.flat));
// on a phone the label is 1.3× (DES-32a): "44" stays inside the face, off the ring
const phonePie = await page.$eval('[data-shot="kit-pie-phone"] [data-shot="countdown-pie"]', el => {
  const face = el.firstElementChild;
  const range = document.createRange();
  range.selectNodeContents(face);
  const text = range.getBoundingClientRect();
  const f = face.getBoundingClientRect();
  return { number: face.textContent, text: Math.round(text.width), face: Math.round(f.width), inside: text.left >= f.left + 2 && text.right <= f.right - 2 };
});
ok('… on a phone, "44" in the bigger label stays inside the face', phonePie.number === '44' && phonePie.inside, JSON.stringify(phonePie));
{
  const dark = await browser.newPage();
  await dark.setViewport({ width: 1180, height: 820 });
  await dark.goto(URL.replace('mode=light', 'mode=dark'), { waitUntil: 'networkidle0' });
  const darkPies = await pieFacts(dark);
  ok('… in dark, its own dark colours from the same roles', darkPies[2].image !== pies[2].image && darkPies.every(p => p.fill && p.track), darkPies[2].image);
  await dark.close();
}

// ── MilestoneMoon (DES-17) ─────────────────────────────────────────────────
// her specimens, found by their captions; her parts by what they animate
const moonIn = l => page.evaluateHandle(l => [...document.querySelectorAll('figure')].find(f => f.textContent.includes(l))?.querySelector('[data-mood]'), l);
const moonAnim = el => el.evaluate(m => [...m.querySelectorAll('g')].map(p => getComputedStyle(p).animationName).filter(n => n !== 'none').join(' ') || 'none');
const moonHappy = await moonIn('happy: open eyes');
const moonCheer = await moonIn('cheer: smiling eyes');
const moonTalker = await moonIn('her mouth talking');
const moonFollower = await moonIn('her mouth follows');
ok('the moon\'s two looks differ', await moonHappy.evaluate(m => m.innerHTML) !== await moonCheer.evaluate(m => m.innerHTML));
ok('the moon is drawn in moon colours from the illustration palette', await moonHappy.evaluate(m => {
  const face = m.querySelector('path');
  const probe = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  probe.style.fill = 'var(--illo-moon-pale)';
  m.querySelector('svg').append(probe);
  const want = getComputedStyle(probe).fill;
  probe.remove();
  return getComputedStyle(face).fill === want;
}));
const happyMoon = await moonAnim(moonHappy);
ok('happy rocks and blinks, her mouth still', happyMoon.includes('luna-sway') && happyMoon.includes('luna-blink') && !happyMoon.includes('luna-talk'), happyMoon);
ok('cheer doesn\'t blink (her eyes are lines)', !(await moonAnim(moonCheer)).includes('luna-blink'));
ok('held talking moves her mouth', (await moonAnim(moonTalker)).includes('luna-talk'), await moonAnim(moonTalker));
ok('left to follow the voice, her mouth is still while no clip plays', !(await moonAnim(moonFollower)).includes('luna-talk'));
await speak(true);
await sleep(100);
ok('… and moves while a clip plays', (await moonAnim(moonFollower)).includes('luna-talk'));
await speak(false);
await sleep(100);
ok('… and stops when it ends', !(await moonAnim(moonFollower)).includes('luna-talk'));
await page.evaluate(() => document.documentElement.setAttribute('data-reduced-motion', ''));
await sleep(100);
ok('reduced motion: the moon is still', (await moonAnim(moonTalker)) === 'none', await moonAnim(moonTalker));
await page.evaluate(() => document.documentElement.removeAttribute('data-reduced-motion'));

// ── PopUp (GAME-13f): what just happened, popped up at the top of a box ──
const popUpNow = () => page.evaluate(() => {
  const probe = (near, v) => {
    const p = document.createElement('span');
    p.style.color = `var(${v})`;
    near.append(p);
    const c = getComputedStyle(p).color;
    p.style.display = 'none';
    return c;
  };
  const one = shot => {
    const pill = document.querySelector(`[data-shot="${shot}"]`);
    const root = pill.parentElement;
    const box = root.offsetParent.getBoundingClientRect();
    const r = pill.getBoundingClientRect();
    const s = getComputedStyle(pill);
    return {
      state: pill.dataset.state,
      pop: s.animationName,
      lifted: s.boxShadow !== 'none',
      font: s.fontFamily.split(',')[0].replace(/["']/g, ''),
      green: s.borderTopColor === probe(root, '--right-edge'),
      taps: getComputedStyle(root).pointerEvents,
      z: getComputedStyle(root).zIndex,
      status: root.getAttribute('role'),
      // where it sits, inside its box's border (its root: the pill scales as it pops)
      atTop: root.offsetTop,
      centred: Math.abs((r.left + r.right) / 2 - (box.left + box.right) / 2) <= 1,
      seen: s.visibility !== 'hidden' && parseFloat(s.opacity) > 0.5
    };
  };
  return { stays: one('kit-popup'), game: one('kit-popup-game') };
});
await clickText('Pop again');
await new Promise(r => setTimeout(r, 100));
let pops = await popUpNow();
ok('PopUp pops up with the shared pop, lifted, edged in the right green, in the reading font, at the top of its box and centred', pops.stays.pop === 'luna-pop' && pops.stays.font === 'Andika' && pops.stays.lifted && pops.stays.green && pops.stays.atTop === 16 && pops.stays.centred && pops.stays.seen, JSON.stringify(pops.stays));
ok('… it never takes a tap, on --z-float, and a screen reader hears it', pops.stays.taps === 'none' && pops.stays.z === '20' && pops.stays.status === 'status', JSON.stringify(pops.stays));
// the lost tone (GAME-14): the try-again red, edge and words, as a miss is
const lostPop = await page.evaluate(() => {
  const pill = document.querySelector('[data-shot="kit-popup-lost"]');
  const root = pill.parentElement;
  const probe = v => {
    const p = document.createElement('span');
    p.style.color = `var(${v})`;
    root.append(p);
    const c = getComputedStyle(p).color;
    p.remove();
    return c;
  };
  const s = getComputedStyle(pill);
  const won = getComputedStyle(document.querySelector('[data-shot="kit-popup"]'));
  return {
    red: s.borderTopColor === probe('--try-again-edge') && s.color === probe('--try-again-text'),
    wonGreen: won.borderTopColor === probe('--right-edge'),
    lifted: s.boxShadow !== 'none',
    font: s.fontFamily.split(',')[0].replace(/["']/g, '')
  };
});
ok('a lost PopUp (GAME-14) is edged and written in the try-again red, lifted, in the reading font; a won one stays green', lostPop.red && lostPop.wonGreen && lostPop.lifted && lostPop.font === 'Andika', JSON.stringify(lostPop));
const lowPop = await page.evaluate(() => {
  const root = document.querySelector('[data-shot="kit-popup-bottom"]').parentElement;
  const box = root.offsetParent;
  return { fromBottom: box.clientHeight - (root.offsetTop + root.offsetHeight), fromTop: root.offsetTop };
});
ok('… and at="bottom" sits at the bottom of its box, as far in as one at the top', lowPop.fromBottom === 16 && lowPop.fromTop > 16, JSON.stringify(lowPop));
await new Promise(r => setTimeout(r, 2000));
pops = await popUpNow();
ok('… as in a game it stays to be read (2 s in)', pops.game.state === 'in' && pops.game.seen, JSON.stringify(pops.game));
await new Promise(r => setTimeout(r, 1500));
pops = await popUpNow();
ok('… then goes, left in place so nothing moves (3.5 s in)', pops.game.state === 'gone' && !pops.game.seen && pops.stays.seen, JSON.stringify(pops.game));
await page.evaluate(() => document.documentElement.setAttribute('data-reduced-motion', ''));
await clickText('Pop again');
await new Promise(r => setTimeout(r, 1500));
pops = await popUpNow();
ok('reduced motion: PopUp is simply there, with no pop, and still stays to be read', pops.game.pop === 'none' && pops.game.state === 'in' && pops.game.seen, JSON.stringify(pops.game));
await new Promise(r => setTimeout(r, 1300));
pops = await popUpNow();
ok('… then goes at once', pops.game.state === 'gone' && !pops.game.seen, JSON.stringify(pops.game));
await page.evaluate(() => document.documentElement.removeAttribute('data-reduced-motion'));

// ── Verdict (GAME-14): how an answer went, in green or red, where it is ──
const verdictNow = () => page.evaluate(() => {
  const one = (shot, fill, edge, ink) => {
    const v = document.querySelector(`[data-shot="${shot}"]`);
    const probe = name => {
      const p = document.createElement('span');
      p.style.color = `var(${name})`;
      v.parentElement.append(p);
      const c = getComputedStyle(p).color;
      p.remove();
      return c;
    };
    const s = getComputedStyle(v);
    return {
      colours: s.backgroundColor === probe(fill) && s.borderTopColor === probe(edge) && s.color === probe(ink),
      font: s.fontFamily.split(',')[0].replace(/["']/g, ''),
      size: s.fontSize,
      bold: Number(s.fontWeight) >= 700,
      pop: s.animationName,
      status: v.getAttribute('role')
    };
  };
  return {
    right: one('kit-verdict-right', '--right-soft', '--right-edge', '--right-text'),
    missed: one('kit-verdict-missed', '--try-again-soft', '--try-again-edge', '--try-again-text')
  };
});
let verdicts = await verdictNow();
ok('Verdict says how an answer went: right in the right green, missed in the try-again red, in the reading font, bold, popping up, heard by a screen reader',
  verdicts.right.colours && verdicts.missed.colours && verdicts.right.font === 'Andika' && verdicts.right.size === '22px' &&
    verdicts.right.bold && verdicts.missed.bold && verdicts.right.pop === 'luna-pop' && verdicts.right.status === 'status',
  JSON.stringify(verdicts));
await page.evaluate(() => document.documentElement.setAttribute('data-reduced-motion', ''));
await new Promise(r => setTimeout(r, 100));
verdicts = await verdictNow();
ok('reduced motion: Verdict is simply there, with no pop', verdicts.right.pop === 'none' && verdicts.missed.pop === 'none', JSON.stringify(verdicts));
await page.evaluate(() => document.documentElement.removeAttribute('data-reduced-motion'));

// ── the arch at any width (DES-26) ──
// elementFromPoint follows a box's rounded corners, so a point just inside a
// corner's square but outside its curve lands on what's behind. With the old
// 999px tops the bottom corners shrank to ~2px and that point hit the arch.
for (const mode of ['light', 'dark']) {
  await page.goto(`http://localhost:${port}/?kit&tab=tokens&mode=${mode}`, { waitUntil: 'networkidle0' });
  const arches = await page.$$eval('[data-shot="kit-arch"]', els => els.map(el => {
    el.scrollIntoView({ block: 'center' });
    const r = el.getBoundingClientRect();
    const hit = (x, y) => document.elementFromPoint(x, y) === el;
    return {
      width: Math.round(r.width),
      // 4px in from each bottom corner: outside a 22px curve, inside a 2px one
      bottomCornersRound: !hit(r.left + 4, r.bottom - 4) && !hit(r.right - 4, r.bottom - 4),
      // the middle of the bottom edge and of the top are the arch's own
      filled: hit(r.left + r.width / 2, r.bottom - 4) && hit(r.left + r.width / 2, r.top + 4),
      // a half-circle top: 10% in from a top corner is outside it (0.57 of
      // the width from its centre, against a radius of 0.5)
      topRound: !hit(r.left + r.width * 0.1, r.top + r.width * 0.1)
    };
  }));
  ok(`${mode}: the Kit page shows the arch at 192 and 400 wide`, arches.map(a => a.width).join(',') === '192,400', arches.map(a => a.width).join(', '));
  for (const a of arches) {
    ok(`${mode}: the ${a.width}px arch has a half-circle top and 22px bottom corners`, a.bottomCornersRound && a.filled && a.topRound, JSON.stringify(a));
  }
}

await browser.close();
console.log(results.every(Boolean) ? '\nALL PASS' : '\nSOME FAILED');
process.exit(results.every(Boolean) ? 0 : 1);
