// A page of its own at Sentence Bakery's start page, for bakery-play-check and
// bakery-shot (GAME-23): it plays a round as a child would, in each way to
// play. Luna is silent and quick, and what she's asked to say is logged. The
// sentences and the rules are the game's own, imported in the page.

export const at = n => `[data-shot="${n}"]`;
// (a page behind another one gets few animation frames, so every wait here polls by the clock)
const wait = ms => new Promise(r => setTimeout(r, ms));
const KEY = 'ms_luna_learning_progress_v1';
const PHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';

/**
 * A wrong order of a sentence that keeps exactly its first `keep` words. The
 * rest just reversed can be right too ("Owls silently hunt."), and then the
 * miss a check waits for never comes.
 */
export const wrongOrder = (orders, keep) => {
  const stays = words => Math.max(...orders.map(o => words.findIndex((w, i) => w !== o.words[i])).map(i => (i === -1 ? words.length : i)));
  const every = list => (list.length < 2 ? [list] : list.flatMap((w, i) => every(list.toSpliced(i, 1)).map(rest => [w, ...rest])));
  const { words } = orders[0];
  const wrong = every(words.slice(keep).reverse()).map(rest => [...words.slice(0, keep), ...rest]).find(w => stays(w) === keep);
  if (!wrong) throw new Error(`no wrong order of "${words.join(' ')}" keeps its first ${keep}`);
  return wrong;
};

// Pages load four at a time, each one's clock starting on its turn. A check asks for up to 30 at
// once, three checks run side by side, and a fresh dev server serves every file on its own: all
// at once they passed the 30 seconds a page has to load, with nothing wrong in the game
const LOADS = 4;
let loading = 0;
const queue = [];
async function inTurn(load) {
  if (loading >= LOADS) await new Promise(go => queue.push(go));
  else loading += 1;
  try {
    return await load();
  } finally {
    // the place goes straight to the next in line, or is given up
    if (queue.length) queue.shift()();
    else loading -= 1;
  }
}

/**
 * `report(ok, what, seen)` gets page errors. `setup`: the save it starts with;
 * `sentences`: the only ones it deals; `stopClock`: no time passes, for the countdown; `howTo`: Start opens the steps, and
 * `start` skips them otherwise.
 */
export async function bakeryPage(browser, port, report, { grade = 'kindergarten', setup, sentences, width = 1024, height = 768, reduced = false, phone = false, theme, unlockAll, stopClock = false } = {}) {
  const context = await browser.createBrowserContext();
  const page = await context.newPage();
  await page.setViewport({ width, height, hasTouch: true, isMobile: phone, deviceScaleFactor: phone ? 2 : 1 });
  if (phone) await page.setUserAgent(PHONE);
  if (reduced) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  page.on('pageerror', e => report(false, `page error: ${e.message}`));
  await page.evaluateOnNewDocument(
    (key, save, stopClock) => {
      window.speechSynthesis.speak = u => setTimeout(() => u.onend?.(), 0);
      // what's over in a moment is noted as it happens, so a busy machine can't
      // make a check look too late: every glide, the pie's numbers, whose hop it is
      window.__glides = 0;
      const animate = Element.prototype.animate;
      Element.prototype.animate = function (...a) {
        if (this.dataset?.cookie) window.__glides += 1;
        return animate.apply(this, a);
      };
      window.__pies = [];
      window.__hops = [];
      window.__lines = [];
      setInterval(() => {
        const line = document.querySelector('[data-shot="bakery-said"]')?.textContent.trim();
        if (line && line !== window.__lines.at(-1)) window.__lines.push(line);
        const pie = document.querySelector('[data-shot="countdown-pie"]')?.getAttribute('aria-label').match(/\d+/)?.[0];
        if (pie) window.__pies.push(Number(pie));
        const hops = [...document.querySelectorAll('[data-shot="bakery-belt"] [data-cookie]')].flatMap((c, i) => (c.dataset.state === 'hop' ? [i] : []));
        if (hops.length && hops.join() !== window.__hops.at(-1)) window.__hops.push(hops.join());
      }, 30);
      window.__skip = 0;
      const opened = Date.now();
      const now = stopClock ? () => opened : Date.now.bind(Date);
      Date.now = () => now() + window.__skip;
      if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(save));
    },
    KEY,
    { selectedGrade: grade, ...((theme || unlockAll) && { settings: { theme, unlockAll } }), ...(setup && { gameSetups: { 'sentence-bakery': setup } }) },
    stopClock
  );

  const enter = () => inTurn(async () => {
    await page.goto(`http://localhost:${port}/?game=sentence-bakery`, { waitUntil: 'load' });
    await page.waitForSelector(at('open-reading'), { timeout: 30000 });
    await page.evaluate(async sentences => {
      window.__said = [];
      const { pronunciation } = await import('/src/utils/pronunciation.ts');
      pronunciation.say = function (r, text, o) {
        window.__said.push(String(text));
        if (o?.interrupt !== false) this.stop();
        o?.onStart?.();
        setTimeout(() => o?.onEnd?.(), 25);
        return Promise.resolve();
      };
      const { BAKERY_SENTENCES } = await import('/src/data/bakerySentences.ts');
      const { rightOrders } = await import('/src/apps/reading/games/SentenceBakery/rounds.ts');
      const all = Object.values(BAKERY_SENTENCES).flatMap(l => Object.values(l).flat());
      if (sentences) for (const lengths of Object.values(BAKERY_SENTENCES)) for (const l of Object.keys(lengths)) lengths[l] = all.filter(s => sentences.includes(s.text));
      const q = s => document.querySelector(`[data-shot="${s}"]`);
      const words = where => [...document.querySelectorAll(`[data-shot="${where}"] [data-cookie]:not([data-mark])`)].map(e => e.textContent);
      const bag = list => [...list].sort().join(' ');
      // what's on the stage, and which sentence it is: its right orders, the one it was written as first
      window.__now = () => {
        const way = q('bakery-round')?.dataset.way;
        if (way === 'which') {
          const ways = [...document.querySelectorAll('[data-shot="bakery-written"]')].map(e => e.textContent);
          const s = all.find(s => ways.includes(s.text));
          return { way, ways, text: s?.text };
        }
        const belt = words('bakery-belt');
        const counter = words('bakery-counter');
        const key = bag([...belt, ...counter]);
        const s = all.find(s => bag(rightOrders(s, way)[0].words) === key);
        const orders = s && rightOrders(s, way);
        return { way, belt, counter, text: s?.text, orders, order: orders?.[0].words };
      };
      window.__tap = word => [...document.querySelectorAll('[data-shot="bakery-counter"] button[data-cookie]')].find(e => e.textContent === word).click();
      window.__build = async order => {
        for (const word of order.slice(window.__now().belt.length)) {
          window.__tap(word);
          await new Promise(r => setTimeout(r, 30));
        }
      };
    }, sentences);
    await page.click(at('open-reading'));
    await page.waitForSelector(at('bakery-start'), { timeout: 15000 });
  });
  await enter();

  const now = () => page.evaluate(() => window.__now());
  const build = order => page.evaluate(o => window.__build(o), order);
  const solved = () => page.waitForSelector(at('bakery-next'), { timeout: 8000 }).then(() => true, () => false);
  const tap = shot => page.evaluate(s => document.querySelector(s).click(), at(shot));
  /** Build & fix's place in the round, by what's on the stage. */
  const PHASE = {
    alone: () => document.querySelector('[data-shot="bakery-round"]').dataset.state === 'alone',
    // the tracker is on step 2, its line has had its moment, and the cookies can be tapped
    capital: () => document.querySelector('[data-shot="bakery-round"]').dataset.state !== 'alone' && document.querySelectorAll('[data-shot="bakery-tracker"] li')[1]?.dataset.state === 'now' && Boolean(document.querySelector('[data-shot="bakery-belt"] button')),
    end: () => Boolean(document.querySelector('[data-shot="bakery-counter"] button[data-mark]'))
  };
  const phase = (name, ms = 8000) => page.waitForFunction(PHASE[name], { timeout: ms, polling: 20 }).then(() => true, () => false);
  const tapBelt = i => page.evaluate(i => document.querySelectorAll('[data-shot="bakery-belt"] [data-cookie]')[i].click(), i);
  // the end mark that's right for the words on the belt, or the other one
  const tapEnd = right =>
    page.evaluate(right => {
      const built = document.querySelector('[data-shot="bakery-belt"]').textContent;
      const flat = t => t.replaceAll(' ', '').toLowerCase();
      const s = window.__ends ??= {};
      const end = s[flat(built)];
      const marks = [...document.querySelectorAll('[data-shot="bakery-counter"] button[data-mark]')];
      marks.find(m => (m.dataset.mark === end) === right).click();
    }, right);
  const learnEnds = () =>
    page.evaluate(async () => {
      const { BAKERY_SENTENCES } = await import('/src/data/bakerySentences.ts');
      window.__ends = Object.fromEntries(
        Object.values(BAKERY_SENTENCES).flatMap(l => Object.values(l).flat()).flatMap(s => [s.text, ...(s.alsoRight ?? [])]).map(t => [t.slice(0, -1).replaceAll(' ', '').toLowerCase(), t.slice(-1)])
      );
    });
  await learnEnds();
  /** In Build & fix, from its words done: the capital, unless it's skipped, then the end mark. */
  const fixIt = async () => {
    await Promise.race([phase('capital'), phase('end')]);
    if (!(await page.evaluate(PHASE.end))) await tapBelt(0);
    await phase('end');
    await tapEnd(true);
  };
  /** Picks one of the three ways: the right one, or one that's wrong and not picked yet. */
  const pick = right =>
    page.evaluate(right => {
      const { text } = window.__now();
      const ways = [...document.querySelectorAll('[data-shot="bakery-way"]')].filter(e => e.dataset.state !== 'wrong');
      ways.find(e => (e.querySelector('[data-shot="bakery-written"]').textContent === text) === right).click();
    }, right);

  return {
    page, enter, now, build, solved, tap, phase, tapBelt, tapEnd, fixIt, pick,
    says: () => page.evaluate(() => window.__said.slice()),
    forget: () => page.evaluate(() => { window.__said = []; }),
    heard: (text, ms = 8000) => page.waitForFunction(t => window.__said.some(s => s.includes(t)), { timeout: ms, polling: 50 }, text).then(() => true, () => false),
    /** Start, past how to play. */
    start: async () => {
      await tap('bakery-go');
      await page.waitForFunction(() => document.querySelector('[data-shot="bakery-round"], [data-shot="howto-skip"]'), { timeout: 20000, polling: 50 });
      if (await page.$(at('howto-skip'))) await tap('howto-skip');
      await page.waitForSelector(at('bakery-round'));
    },
    /** The round, whole, whichever way it's played. */
    solve: async () => {
      const r = await now();
      if (r.way === 'which') await pick(true);
      else await build(r.order);
      if (r.way === 'fix') await fixIt();
      return solved();
    },
    /** A full belt, wrong after its first `keep` words, and the rest back on the counter. */
    miss: async keep => {
      const { orders } = await now();
      await page.waitForFunction(() => window.__now().counter.length, { polling: 50 });
      await build(wrongOrder(orders, keep));
      await page.waitForFunction(k => document.querySelector('[data-tone="missed"]') && window.__now().belt.length === k && window.__now().counter.length, { timeout: 12000, polling: 50 }, keep);
      await wait(600);
    },
    text: s => page.$eval(at(s), e => e.textContent.trim()).catch(() => null),
    next: async () => {
      await tap('bakery-next');
      await page.waitForFunction(() => !document.querySelector('[data-shot="bakery-next"]'), { timeout: 5000, polling: 50 });
    },
    spots: () => page.$$eval(`${at('bakery-spots')} > *`, e => e.map(x => x.dataset.state ?? '')),
    pie: () => page.$eval(at('countdown-pie'), e => Number(e.getAttribute('aria-label').match(/\d+/)[0])).catch(() => null),
    /** The most the countdown has shown since `forgetPie`. */
    pieMost: async () => {
      await page.waitForFunction(() => window.__pies.length > 0, { timeout: 5000, polling: 50 }).catch(() => {});
      return page.evaluate(() => Math.max(0, ...window.__pies));
    },
    forgetPie: () => page.evaluate(() => { window.__pies = []; }),
    glides: () => page.evaluate(() => window.__glides),
    hops: () => page.evaluate(() => window.__hops.slice()),
    /** Every line the round has shown, some for only a moment. */
    lines: () => page.evaluate(() => window.__lines.slice()),
    /** The three steps along the top of Build & fix: each one's state, and the line over them. */
    tracker: () => page.evaluate(() => ({
      line: document.querySelector('[data-shot="bakery-tracker-line"]')?.textContent,
      states: [...document.querySelectorAll('[data-shot="bakery-tracker"] li')].map(l => l.dataset.state),
      current: [...document.querySelectorAll('[data-shot="bakery-tracker"] li')].findIndex(l => l.getAttribute('aria-current') === 'step')
    })),
    belt: () => page.$$eval(`${at('bakery-belt')} [data-cookie]`, e => e.map(c => ({ text: c.textContent, state: c.dataset.state ?? '' }))),
    save: () => page.evaluate(k => JSON.parse(localStorage.getItem(k)).gameSetups?.['sentence-bakery'], KEY),
    close: () => context.close()
  };
}
