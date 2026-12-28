// A small reader of styles/globals.css for the self-tests that hold a layout: which rules there are, whether one
// applies at a width, and what a property ends up as. Moved here from phone-menu-self-test.js (OKF-TOGAF#295),
// which holds it, when assessment-phone-self-test.js came to need it too (OKF-TOGAF#307).
"use strict";

const POPOVERS = "@supports selector(:popover-open)";

// The styles as a list of { sel, body, when }, `when` being the @media and @supports conditions around the rule.
function rulesOf(css) {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const out = [], when = [];
  let from = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === ";" && !when.some((w) => w === null)) from = i + 1;
    if (text[i] === "{") {
      const head = text.slice(from, i).trim();
      if (/^@(media|supports)/.test(head)) { when.push(head); from = i + 1; continue; }
      const end = text.indexOf("}", i);
      if (!head.startsWith("@")) for (const sel of head.split(/,(?![^(]*\))/)) out.push({ sel: sel.trim(), body: text.slice(i + 1, end), when: [...when] });
      if (head.startsWith("@")) { let depth = 1, j = i + 1; while (depth && j < text.length) { if (text[j] === "{") depth++; if (text[j] === "}") depth--; j++; } i = j - 1; } else i = end;
      from = i + 1;
    } else if (text[i] === "}") { when.pop(); from = i + 1; }
  }
  return out;
}
// Does a rule apply at this width, in a browser with or without popovers? A condition this does not know: no.
const applies = (r, width, popovers) => r.when.every((w) => {
  if (w === POPOVERS) return popovers;
  const m = w.match(/^@media \((max|min)-width: (\d+)px\)$/);
  return m ? (m[1] === "max" ? width <= +m[2] : width >= +m[2]) : false;
});
// What a property ends up as for a set of selectors, the last named being the strongest.
const value = (rules, sels, prop, width, popovers) => {
  let got = null, rank = -1;
  for (const r of rules) {
    const at = sels.indexOf(r.sel);
    if (at < 0 || !applies(r, width, popovers)) continue;
    const m = r.body.match(new RegExp("(?:^|[;\\s])" + prop + ":\\s*([^;]+)"));
    if (!m) continue;
    const mine = at + (/!important/.test(m[1]) ? 100 : 0);
    if (mine >= rank) { got = m[1].replace("!important", "").trim(); rank = mine; }
  }
  return got;
};

module.exports = { rulesOf, value };
