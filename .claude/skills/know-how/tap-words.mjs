// What a check reads off the kit's TapWords (GAME-28), in the page:
// `await page.evaluate(TAP_WORDS)` once, then `window.__tapWords(row?)`.
// For each word: its tile as drawn (up or not), its letters, its line, and who
// gets a tap on its first and last letter. `clash` names a tile over another
// word's letters or another tile, a caption out of its tile, or a tile past the
// sentence's own box.

export const TAP_WORDS = `window.__tapWords = (root = document) => {
  const words = [...root.querySelectorAll('button[data-plain]')].map(el => {
    const b = el.getBoundingClientRect();
    const scale = b.width / el.offsetWidth || 1;
    const own = (parseFloat(el.style.getPropertyValue('--tap-own')) || 0) * scale;
    const range = document.createRange();
    range.selectNodeContents([...el.children].find(c => !c.dataset.caption && c.getAttribute('aria-hidden') !== 'true' && !c.hasAttribute('data-caption')));
    const letters = range.getBoundingClientRect();
    const caption = el.querySelector('[data-caption]')?.getBoundingClientRect();
    const y = letters.top + letters.height / 2;
    return {
      text: el.textContent, row: el.parentElement, up: Number(getComputedStyle(el, '::before').opacity) > 0.5,
      tile: { left: b.left - own, right: b.right + own, top: b.top, bottom: b.bottom },
      letters: { left: letters.left, right: letters.right, top: letters.top, bottom: letters.bottom }, caption,
      line: el.offsetTop, left: b.left, state: el.dataset.state ?? '',
      mine: el.disabled || [letters.left + 1, letters.right - 1].every(x => el.contains(document.elementFromPoint(x, y)))
    };
  });
  const over = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
  const clash = words.flatMap((w, i) => !w.up ? [] : [
    ...words.filter((o, j) => j !== i && (over(w.tile, o.letters) || (o.up && over(w.tile, o.tile)))).map(o => w.text + ' is over ' + o.text),
    ...(w.caption && (w.caption.left < w.tile.left - 1 || w.caption.right > w.tile.right + 1) ? [w.text + "'s name runs out of its tile"] : []),
    ...(w.tile.left < w.row.getBoundingClientRect().left - 1 || w.tile.right > w.row.getBoundingClientRect().right + 1 ? [w.text + ' runs past its sentence'] : [])
  ]);
  return { words: words.map(({ row, ...w }) => w), clash };
};`;
