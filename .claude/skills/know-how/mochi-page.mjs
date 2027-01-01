// A page of its own at Mochi's Hide & Seek's start page, for mochi-play-check
// and mochi-shot (GAME-22): it plays a round as a child would, at any level.
// Luna is silent and quick, and what she's asked to say is logged. What's being
// asked is read from the round itself.

import { playOn } from './play-on.mjs';
import { TAP_WORDS } from './tap-words.mjs';

export const at = n => `[data-shot="${n}"]`;
const wait = ms => new Promise(r => setTimeout(r, ms));
const KEY = 'ms_luna_learning_progress_v1';
const PHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';

// Pages load a few at a time, each one's clock starting on its turn (as bakery-page.mjs)
const LOADS = 4;
let loading = 0;
const queue = [];
async function inTurn(load) {
  if (loading >= LOADS) await new Promise(go => queue.push(go));
  else loading += 1;
  try {
    return await load();
  } finally {
    if (queue.length) queue.shift()();
    else loading -= 1;
  }
}

/**
 * `report(ok, what, seen)` gets page errors. `picks`: the levels and size the
 * start page has; `club`: the friends met; `only`: the only sentences it deals;
 * `date`: the day it is there; `stopClock`: no time passes, for the countdown.
 */
export async function mochiPage(browser, port, report, { grade = 'grade2', picks, club, only, date, width = 1024, height = 768, reduced = false, phone = false, theme, unlockAll, stopClock = false } = {}) {
  const context = await browser.createBrowserContext();
  const page = await context.newPage();
  await page.setViewport({ width, height, hasTouch: true, isMobile: phone, deviceScaleFactor: phone ? 2 : 1 });
  if (phone) await page.setUserAgent(PHONE);
  if (reduced) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  page.on('pageerror', e => report(false, `page error: ${e.message}`));
  page.on('console', m => m.type() === 'error' && /React|Warning|validateDOM|key/.test(m.text()) && report(false, `React says: ${m.text().slice(0, 200)}`));
  const setup = (picks || club) && { ...(picks && { picks: { [grade]: picks } }), ...(club && { club }) };
  await page.evaluateOnNewDocument(
    (key, save, day, stopClock) => {
      window.speechSynthesis.speak = u => setTimeout(() => u.onend?.(), 0);
      // window.__mod finds the app's modules in this list, which stops at 250 unless told
      performance.setResourceTimingBufferSize(5000);
      if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(save));
      // the day, and a clock that a check can stop or push on (window.__skip)
      window.__skip = 0;
      const Real = Date;
      const from = Real.now();
      const start = day ? Real.parse(day) : from;
      const now = () => start + (stopClock ? 0 : Real.now() - from) + window.__skip;
      window.Date = class extends Real {
        constructor(...a) { super(...(a.length ? a : [now()])); }
        static now() { return now(); }
      };
    },
    KEY,
    { selectedGrade: grade, ...((theme || unlockAll) && { settings: { theme, unlockAll } }), ...(setup && { gameSetups: { 'hide-and-seek': setup } }) },
    date,
    stopClock
  );

  const enter = () => inTurn(async () => {
    await page.goto(`http://localhost:${port}/?game=hide-and-seek`, { waitUntil: 'load' });
    await page.waitForSelector(at('open-reading'), { timeout: 30000 });
    await page.evaluate(async only => {
      window.__said = [];
      // the app's own copy of a module: Vite serves one edited since it started at another address
      window.__mod = path => import(performance.getEntriesByType('resource').map(e => e.name).findLast(n => new URL(n).pathname === path) ?? path);
      const { pronunciation } = await window.__mod('/src/utils/pronunciation.ts');
      pronunciation.say = function (r, text, o) {
        window.__said.push(String(text));
        if (o?.interrupt !== false) this.stop();
        o?.onStart?.();
        setTimeout(() => o?.onEnd?.(), 25);
        return Promise.resolve();
      };
      const data = await window.__mod('/src/data/hideAndSeek.ts');
      if (only) for (const list of [data.GRADE2_SENTENCES, data.GRADE34_SENTENCES, data.HERE_SENTENCES]) {
        const kept = list.filter(s => only.includes(s.text));
        if (kept.length) list.splice(0, list.length, ...kept);
      }
      // all of them, for the check that every story fits
      window.__stories = [...new Set(data.STORY_ASKS.map(a => a.story))];
      const asks = data.STORY_ASKS.filter(a => only?.includes(a.story.text));
      if (asks.length) data.STORY_ASKS.splice(0, data.STORY_ASKS.length, ...asks);
      const spots = data.ASKED_SPOTS.filter(s => only?.includes(data.sentenceOf(s)));
      if (spots.length) data.ASKED_SPOTS.splice(0, data.ASKED_SPOTS.length, ...spots);
      // the round being asked, from the component that drew it
      window.__round = () => {
        const el = document.querySelector('[data-shot="mochi-round"]');
        let fiber = el && el[Object.keys(el).find(k => k.startsWith('__reactFiber'))];
        while (fiber && !fiber.memoizedProps?.round?.level) fiber = fiber.return;
        return fiber?.memoizedProps.round;
      };
      // what's right, and what isn't, as the places of the tiles or the answers on screen
      window.__now = () => {
        const r = window.__round();
        if (!r) return null;
        const el = document.querySelector('[data-shot="mochi-round"]');
        const step = document.querySelector('[data-shot="mochi-steps"] li:nth-child(2)[data-state="now"]') ? 2 : 1;
        const base = { level: r.level, step, solved: el.dataset.state === 'solved', done: r.hunt.done.length, friends: [...r.hunt.friends] };
        if (r.level <= 2) return { ...base, text: data.sentenceOf(r.spot), key: `${r.spot.thing}-${r.spot.place}`, places: r.places, texts: r.places.map(place => data.sentenceOf({ thing: r.spot.thing, place })), right: r.places.indexOf(r.spot.place), all: r.places.length };
        if (r.level === 5) return { ...base, text: r.here.text, why: r.here.why, right: r.here.why ? 1 : 0, all: 2 };
        // level 6 reads only the sentence that answers, once it's solved
        if (r.level === 6) {
          const { story, ask, phrase, sentence } = r.asked;
          const words = story.sentences.flat();
          return { ...base, text: sentence.text, key: story.text, texts: [story.text, ...story.sentences.map(s => s.map(w => w.word + w.after).join(' '))], ask: ask.text, words, prep: phrase.prep, object: phrase.object, right: phrase.prep, all: words.length };
        }
        const { text, words, prep, object, tells } = r.sentence;
        return { ...base, text, words, prep, object, tells, right: step === 2 ? object : prep, all: words.length };
      };
      window.__tiles = () => [...document.querySelectorAll('[data-shot="mochi-way"], [data-shot="mochi-word"]')];
    }, only);
    await page.evaluate(TAP_WORDS);
    await page.click(at('open-reading'));
    await page.waitForSelector(at('mochi-start'), { timeout: 10000 });
  });
  await enter();

  const now = () => page.evaluate(() => window.__now());
  const tap = shot => page.evaluate(s => document.querySelector(s).click(), at(shot));
  const tapTile = i => page.evaluate(i => window.__tiles()[i].click(), i);
  const until = (fn, ms = 8000, ...a) => page.waitForFunction(fn, { timeout: ms, polling: 20 }, ...a).then(() => true, () => false);
  /** taps wait while an answer is said: this is when the next one counts */
  const settled = () => wait(120);
  const solve = async () => {
    const r = await now();
    await tapTile(r.right);
    if (r.level === 4 && r.step === 1) {
      await until(() => window.__now().step === 2);
      await settled();
      await tapTile((await now()).right);
    }
    return until(() => window.__now()?.solved && document.querySelector('[data-shot="mochi-next"], [data-shot="mochi-someone"]'));
  };

  return {
    page, enter, now, tap, tapTile, until, settled, solve,
    says: () => page.evaluate(() => window.__said.slice()),
    forget: () => page.evaluate(() => { window.__said = []; }),
    heard: (text, ms = 8000) => until(t => window.__said.some(s => s.includes(t)), ms, text),
    tiles: () => page.evaluate(() => window.__tiles().map(t => ({ text: t.textContent, state: t.dataset.state ?? '', colour: t.dataset.colour ?? '', off: t.getAttribute('aria-disabled') === 'true' || t.disabled, label: t.getAttribute('aria-label') }))),
    /** Start, past how to play. */
    start: async () => {
      await tap('mochi-go');
      await until(() => document.querySelector('[data-shot="mochi-round"], [data-shot="howto-skip"]'), 20000);
      if (await page.$(at('howto-skip'))) await tap('howto-skip');
      await page.waitForSelector(at('mochi-round'));
    },
    /** A wrong tile, the first that isn't marked yet; gives its place. */
    miss: async () => {
      const i = await page.evaluate(() => {
        const { right } = window.__now();
        return window.__tiles().findIndex((t, i) => i !== right && t.getAttribute('aria-disabled') !== 'true' && !t.disabled);
      });
      await tapTile(i);
      await until(i => window.__tiles()[i].dataset.state?.includes('wrong'), 4000, i);
      await settled();
      return i;
    },
    text: s => page.$eval(at(s), e => e.textContent.trim()).catch(() => null),
    has: s => page.$(at(s)).then(Boolean),
    /** Where someone is hiding, at the end of the paw prints. */
    hideout: () => page.$eval(`${at('mochi-paws')} ${at('mochi-hideout')}`, e => e.dataset.at).catch(() => null),
    /** On to the next one, meeting who's hiding first. */
    next: async () => {
      if (await page.$(at('mochi-someone'))) {
        await tap('mochi-someone');
        await page.waitForSelector(at('mochi-next'));
      }
      await tap('mochi-next');
      const on = await until(() => !document.querySelector('[data-shot="mochi-next"]') && (document.querySelector('[data-shot="mochi-summary"]') || (window.__now() && !window.__now().solved)));
      // a tap in the moment between two questions is still the last one's
      await settled();
      return on;
    },
    /** The countdown's seconds left, or null. */
    pie: () => page.$eval(at('countdown-pie'), e => Number(e.getAttribute('aria-label').match(/\d+/)[0])).catch(() => null),
    skip: ms => playOn(page, ms),
    /** The paw prints, by state. */
    paws: () => page.$$eval(`${at('mochi-paws')} [role="img"] > span`, e => e.map(x => x.dataset.state ?? '')),
    save: () => page.evaluate(k => JSON.parse(localStorage.getItem(k)).gameSetups?.['hide-and-seek'], KEY),
    close: () => context.close()
  };
}
