#!/usr/bin/env node
// Self-test for the assessments on a phone (OKF-TOGAF#307): each question can be read, every grade chosen and the
// assessment finished, with nothing cut off at the side. Since OKF-TOGAF#308 a screen up to 950px wide, such as an
// iPad held upright, has the same layout: beside the list, seven grades have room at their full size only above that
// (the owner's choice, 2026-12-27). Above 950px the page is as it was.
//
// HOW IT IS BUILT, since the checks below follow from it: on a phone the list of dimensions folds into one line above
// the question, with an arrow on each side (the owner's choice, 2026-12-27). The line opens the list. An arrow and a
// tap in the list are the same step, so the address and the Back button work as OKF-TOGAF#130 has them.
//
// Each check is also run on a copy with that one thing broken, and must catch it there. A break that changes
// nothing, or that the real files already have, is a failure too. Offline; with --built, the five built pages as
// well. Exit 1 on a failing case.
//
// HOW IT CAN BE CROSSED (RULE-10): it runs in `prebuild`; `npm run build:local` skips it. It reads the component and
// the styles and opens no browser, so that nothing is cut off is measured in one, not here. It weighs the rules
// written for these parts by name; a rule that reaches them another way gets by.
"use strict";

const fs = require("fs");
const path = require("path");
const { rulesOf, value } = require("./css-rules");

let bad = 0;
const say = (ok, name, shown) => {
  console.log("  " + (ok ? "PASS" : "FAIL") + "  " + name.padEnd(74) + (shown || ""));
  if (!ok) bad = 1;
};
const root = path.join(__dirname, "..");
const read = (p) => { try { return fs.readFileSync(path.join(root, p), "utf8").replace(/\r\n/g, "\n"); } catch { return ""; } };

const PHONE = [320, 375, 430, 760, 768, 834, 950], WIDE = [951, 1280];
const LIST = [".assess-left", ".assess-left.is-open"];
const part = (page, from, to) => { const a = page.indexOf(from), z = page.indexOf(to, a); return a < 0 || z < 0 ? "" : page.slice(a, z); };
const fold = (page) => part(page, '<div className="assess-fold"', '<div className="assess-body">');
const at = (rules, sels, prop, widths, want) => widths.every((w) => { const got = value(rules, sels, prop, w, true); return typeof want === "function" ? want(got) : got === want; });

const CHECKS = {
  "the arrows go through the dimensions in order, and stop at the ends": ({ placeOf }) => {
    if (typeof placeOf !== "function") return false;
    const ids = ["D1", "D2", "D3"], show = (id) => { const p = placeOf(ids, id); return [p.at, p.of, p.before, p.after].join(" "); };
    return show("D1") === "1 3  D2" && show("D2") === "2 3 D1 D3" && show("D3") === "3 3 D2 " && show("D9") === "1 3  D2";
  },
  "one line above the question: back, the dimension in view, on": ({ page }) => {
    const f = fold(page), order = ["place.before && chooseDim(place.before)", "{dim.id}", "{dim.name}", "{place.at} of {place.of}", "place.after && chooseDim(place.after)"].map((s) => f.indexOf(s));
    return (f.match(/<button type="button"/g) || []).length === 3 && order.every((n, i) => n > 0 && (i === 0 || n > order[i - 1]));
  },
  "each arrow says where it leads, and the line says whether the list is open": ({ page }) => {
    const f = fold(page);
    return /aria-label=\{place\.before \? `Back to \$\{nameOf\(place\.before\)\}`/.test(f) && /aria-label=\{place\.after \? `On to \$\{nameOf\(place\.after\)\}`/.test(f)
      && f.includes('aria-expanded={listOpen} aria-controls="assess-list"') && page.includes('<div id="assess-list"');
  },
  "an arrow and a tap in the list are the same step, which Back undoes": ({ page }) =>
    /const setSelectedDim = \(id\) => commit\(\(prev\) => \(\{ \.\.\.prev, dim: id \}\), \{ step: true \}\);/.test(page)
      && /function chooseDim\(id\) \{\n    setSelectedDim\(id\);/.test(page) && (page.match(/setSelectedDim\(/g) || []).length === 1
      && /function pickFromList\(id\) \{\n    chooseDim\(id\);/.test(page) && page.includes("onClick={() => pickFromList(d.id)}"),
  "choosing from the open list folds it away and keeps the keyboard's place": ({ page }) => {
    const f = part(page, "function pickFromList(id) {", "\n  }\n");
    return /function chooseDim\(id\) \{\n    setSelectedDim\(id\);\n    setListOpen\(false\);\n  \}/.test(page) && f.includes("line.focus({ preventScroll: true });") && f.includes("line.scrollIntoView(");
  },
  "on a phone the line shows, and the list only when it is opened": ({ rules }) => at(rules, [".assess-fold"], "display", PHONE, "flex")
    && at(rules, [".assess-left"], "display", PHONE, "none") && at(rules, LIST, "display", PHONE, "flex"),
  "on a phone the list and the question each have the screen's width": ({ rules }) => at(rules, [".assess-body"], "display", PHONE, "block")
    && at(rules, LIST, "width", PHONE, "auto") && at(rules, [".assess-pill-name"], "white-space", PHONE, "normal"),
  "on a phone every grade shares one row, each tall enough for a thumb": ({ rules }) => {
    const b = [".assess-level-btn", ".assess-state-btn"];
    return at(rules, b, "flex", PHONE, "1 1 0") && at(rules, b, "min-width", PHONE, "0") && at(rules, b, "width", PHONE, "auto") && at(rules, b, "padding", PHONE, "0")
      && at(rules, b, "height", PHONE, (h) => parseInt(h, 10) >= 44) && at(rules, [".assess-levels"], "gap", PHONE, "6px");
  },
  "on a phone the two buttons at the foot have a row of their own": ({ rules }) => at(rules, [".assess-bottom"], "flex-wrap", PHONE, "wrap")
    && at(rules, [".assess-progress"], "flex", PHONE, "1 0 100%") && at(rules, [".assess-btn", ".assess-bottom .assess-btn"], "flex", PHONE, "1 1 auto"),
  "the arrows and the line are tall enough for a thumb, and show the keyboard": ({ rules }) =>
    at(rules, [".assess-fold button"], "min-height", PHONE, (h) => parseInt(h, 10) >= 44) && at(rules, [".assess-pill"], "min-height", PHONE, (h) => parseInt(h, 10) >= 44)
      && at(rules, [".assess-fold button:focus-visible"], "outline", PHONE, (o) => /^2px solid/.test(o || "")),
  "typing an Exempt reason does not make an iPhone zoom in": ({ rules }) => at(rules, [".assess-exempt-reason input"], "font-size", PHONE, "16px")
    && at(rules, [".assess-exempt-reason input"], "width", PHONE, "100%"),
  "the line of help is true at both widths": ({ page, rules }) =>
    page.replace(/\s+/g, " ").includes('select any dimension{" "} <span className="assess-wide">on the left</span><span className="assess-narrow">from the list</span>.')
      && at(rules, [".assess-wide"], "display", PHONE, "none") && at(rules, [".assess-narrow"], "display", PHONE, "inline")
      && at(rules, [".assess-wide"], "display", WIDE, null) && at(rules, [".assess-narrow"], "display", WIDE, "none"),
  "above 950px the line is not there, and the list always is": ({ rules }) => at(rules, [".assess-fold"], "display", WIDE, "none")
    && at(rules, [".assess-left"], "display", WIDE, "flex") && at(rules, LIST, "display", WIDE, "flex"),
  "above 950px the sizes are what they were": ({ rules }) => Object.entries({
    ".assess-body display": "flex", ".assess-body min-height": "520px", ".assess-left width": "230px", ".assess-left border-bottom": null, ".assess-pill padding": "8px 10px", ".assess-pill font-size": "12.5px",
    ".assess-pill min-height": null, ".assess-pill-name white-space": "nowrap", ".assess-right padding": "22px 26px", ".assess-banner padding": "12px 20px", ".assess-levels gap": "8px",
    ".assess-level-btn width": "40px", ".assess-level-btn height": "40px", ".assess-level-btn flex": null, ".assess-level-def padding": "14px 18px", ".assess-exempt-reason input": null,
    ".assess-bottom padding": "12px 20px", ".assess-bottom flex-wrap": null, ".assess-progress flex": "1", ".assess-btn padding": "8px 20px",
  }).every(([k, v]) => { const i = k.lastIndexOf(" "), s = k.slice(0, i); return at(rules, s === ".assess-btn" ? [s, ".assess-bottom .assess-btn"] : [s], k.slice(i + 1), WIDE, v); }),
  "the count of assessments started is only ever made by a grade": ({ page }) => (page.match(/countStart\(\)/g) || []).length === 2 && /function selectLevel\(letter\) \{\n    countStart\(\);/.test(page),
  "this test runs in every build": ({ pkg }) => pkg.includes("node scripts/assessment-phone-self-test.js"),
};

let placeOf = null;
try { placeOf = require("../lib/assessment-steps").placeOf; } catch { /* the cases below fail */ }
const real = { page: read("components/Assessment.js"), css: read("styles/globals.css"), pkg: read("package.json"), placeOf };
const run = (name, f) => { try { return !!CHECKS[name]({ ...f, rules: rulesOf(f.css) }); } catch { return false; } };
const names = Object.keys(CHECKS);

console.log("--- the site as it is ---");
for (const n of names) say(run(n, real), n);

console.log("--- each check, on a copy with that one thing broken ---");
const swap = (key, a, b) => (f) => ({ ...f, [key]: f[key].replace(a, () => b) });
const page = (a, b) => swap("page", a, b), css = (a, b) => swap("css", a, b);
const more = (rule) => (f) => ({ ...f, css: f.css + "\n" + rule + "\n" });
const phone = (rule) => more("@media (max-width: 950px) { " + rule + " }");
const BREAKS = [
  [0, "an arrow that goes round from the last to the first", (f) => ({ ...f, placeOf: (ids, id) => { const p = f.placeOf(ids, id); return { ...p, after: p.after || ids[0] }; } })],
  [0, "arrows that lead nowhere for an unknown dimension", (f) => ({ ...f, placeOf: (ids, id) => (ids.includes(id) ? f.placeOf(ids, id) : { at: 0, of: ids.length, before: null, after: null }) })],
  [1, "an arrow that goes the wrong way", page("place.after && chooseDim(place.after)", "place.before && chooseDim(place.before)")],
  [1, "a line that leaves out how many there are", page("{place.at} of {place.of}", "{place.at}")],
  [2, "an arrow with no name", page("aria-label={place.after ?", "title={place.after ?")],
  [2, "a line that does not say the list is open", page(" aria-controls=\"assess-list\"", "")],
  [3, "a step the Back button skips", page("dim: id }), { step: true });", "dim: id }));")],
  [3, "a tap in the list that goes another way", page("onClick={() => pickFromList(d.id)}", "onClick={() => setSelectedDim(d.id)}")],
  [4, "a list that stays open over the question", page("    setListOpen(false);\n", "")],
  [4, "the keyboard's place lost when the list folds", page("line.focus({ preventScroll: true });", "")],
  [5, "no line on a phone", phone(".assess-fold { display: none; }")],
  [5, "an iPad held upright left with the list beside the question", css("@media (max-width: 950px) {\n  .assess-wide", "@media (max-width: 760px) {\n  .assess-wide")],
  [5, "a list that is always open on a phone", phone(".assess-left { display: flex; }")],
  [5, "a list that never opens on a phone", css(".assess-left.is-open { display: flex; }", "")],
  [6, "the list beside the question on a phone", phone(".assess-body { display: flex; }")],
  [6, "names cut short in the open list", css(".assess-pill-name { white-space: normal; }", "")],
  [7, "grades of a fixed width", css(".assess-level-btn { flex: 1 1 0; min-width: 0; width: auto;", ".assess-level-btn {")],
  [7, "grades too short for a thumb", phone(".assess-level-btn { height: 30px; }")],
  [8, "the foot's buttons beside the progress", css(".assess-progress { flex: 1 0 100%; }", "")],
  [9, "arrows too small for a thumb", phone(".assess-fold button { min-height: 24px; }")],
  [9, "a keyboard that cannot see where it is", css(".assess-fold button:focus-visible { outline: 2px solid var(--orange); outline-offset: -3px; }", "")],
  [10, "small type in the reason's box", phone(".assess-exempt-reason input { font-size: 13px; }")],
  [11, "help that says left on a phone", phone(".assess-wide { display: inline; }")],
  [11, "help that says both on a computer", css(".assess-fold, .assess-narrow { display: none; }", ".assess-fold { display: none; }")],
  [12, "the line showing on a computer", more(".assess-fold { display: flex; }")],
  [12, "the list folded away on a computer", more(".assess-left { display: none; }")],
  [13, "the phone's grades carried over to a computer", more(".assess-level-btn { flex: 1 1 0; width: auto; }")],
  [13, "the phone's foot carried over to a computer", more(".assess-bottom { flex-wrap: wrap; }")],
  [14, "an arrow that counts as a start", page("function chooseDim(id) {\n", "function chooseDim(id) {\n    countStart();\n")],
  [15, "a build that skips this test", swap("pkg", " && node scripts/assessment-phone-self-test.js", "")],
];
for (const [i, what, f] of BREAKS) {
  const broken = f(real);
  const changed = ["page", "css", "pkg", "placeOf"].some((k) => broken[k] !== real[k]);
  const was = run(names[i], real), now = run(names[i], broken);
  say(changed && was && !now, "caught: " + what, !changed ? "the break changed nothing" : !was ? "the site has this fault already" : now ? "not caught" : "");
}
say(names.every((_, i) => BREAKS.some((b) => b[0] === i)), "every check above has a break of its own");

if (process.argv.includes("--built")) {
  console.log("--- the five built assessments ---");
  for (const m of ["ea", "sdlc", "pdlc", "prioritization", "productmarketing"]) {
    const h = ["/assessment.html", "/assessment/index.html"].map((f) => read(".next/server/pages/models/" + m + f)).find(Boolean) || "";
    const line = (h.match(/<div class="assess-fold"[\s\S]*?<\/div>/) || [""])[0].replace(/<!-- -->/g, "");
    const dims = (h.match(/class="assess-pill(?: [^"]*)?"/g) || []).length;
    say(dims > 1 && h.split('<div class="assess-fold"').length === 2 && line.includes("1 of " + dims + " ") && /aria-label="On to D2, /.test(line) && line.includes('aria-expanded="false"'),
      m + ": the line is there once, on the first dimension", dims + " dimensions");
  }
}

console.log(bad ? "ASSESSMENT PHONE SELF-TEST FAIL" : "ASSESSMENT PHONE SELF-TEST PASS");
process.exit(bad);
