// OKF-TOGAF#309: the whole-model page on a phone or tablet, one dimension at a time with its five levels one under
// another. What the keys do there, and how far the page moves when a level is picked. Held by
// scripts/model-view-phone-self-test.js.
const LEVELS = ["A", "B", "C", "D", "E"];
const within = (list, i) => list[Math.max(0, Math.min(list.length - 1, i))];

// The levels run down the screen, so up and down go through them, and left and right through the dimensions, as the
// arrows on the line do. The ends stop. Any other key is not ours: null.
function keyStep(ids, { dimId, level }, key) {
  const d = ids.indexOf(dimId), l = LEVELS.indexOf(level);
  switch (key) {
    case "ArrowDown": return { dimId, level: within(LEVELS, l + 1) };
    case "ArrowUp": return { dimId, level: within(LEVELS, l - 1) };
    case "ArrowRight": return { dimId: within(ids, d + 1), level };
    case "ArrowLeft": return { dimId: within(ids, d - 1), level };
    case "Home": return { dimId, level: "A" };
    case "End": return { dimId, level: "E" };
    default: return null;
  }
}

// Where the picked level and its detail stand on the screen, and so how far to move the page: not at all when both
// are whole in view, otherwise until the level sits just under the line. A detail longer than the screen then shows
// as much as fits.
const GAP = 8;
function scrollBy({ top, bottom, lineHeight, screen }) {
  return top >= lineHeight && bottom <= screen ? 0 : top - lineHeight - GAP;
}

module.exports = { keyStep, scrollBy };
