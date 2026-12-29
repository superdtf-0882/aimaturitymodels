#!/usr/bin/env node
// Self-test for the whole-model pages on a phone or tablet (OKF-TOGAF#309): every level of every dimension can be
// reached and read, on all five models. Before it, four of the five tables had two pixels' width on a phone.
//
// HOW IT IS BUILT, since the checks below follow from it: at 1119px and under (1024 until OKF-TOGAF#317), the table gives way to one dimension at
// a time, its five levels one under another, the open one with its detail beneath (the owner's choice, 2026-12-27).
// The line above them, with an arrow on each side, stays at the top of the screen and opens the list of dimensions.
// Above that is scripts/model-view-laptop-self-test.js's. Both read and write the same cell in the address (OKF-TOGAF#130).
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
  console.log("  " + (ok ? "PASS" : "FAIL") + "  " + name.padEnd(76) + (shown || ""));
  if (!ok) bad = 1;
};
const root = path.join(__dirname, "..");
const read = (p) => { try { return fs.readFileSync(path.join(root, p), "utf8").replace(/\r\n/g, "\n"); } catch { return ""; } };
const MODELS = ["ea", "sdlc", "pdlc", "prioritization", "productmarketing"];

const NARROW = [320, 375, 430, 760, 768, 950, 1024, 1119], WIDE = [1120, 1280, 1500, 1920];
const part = (page, from, to) => { const a = page.indexOf(from), z = page.indexOf(to, a); return a < 0 || z < 0 ? "" : page.slice(a, z); };
const stack = (page) => part(page, "function LevelStack(", "\n}\n");
const line = (page) => part(stack(page), '<div className="wmv-line"', "</div>");
const levels = (page) => part(stack(page), '<div className="wmv-levels"', "\n      </div>");
const at = (rules, sel, prop, widths, want) => widths.every((w) => { const got = value(rules, [].concat(sel), prop, w, true); return typeof want === "function" ? want(got || "") : got === want; });
const px = (least) => (v) => parseInt(v, 10) >= least;

const CHECKS = {
  "the keys: up and down for the levels, left and right for the dimensions": ({ lib }) => {
    const ids = ["D1", "D2", "D3"], go = (dimId, level, key) => { const c = lib.keyStep(ids, { dimId, level }, key); return c ? c.dimId + c.level : null; };
    return go("D2", "C", "ArrowDown") === "D2D" && go("D2", "C", "ArrowUp") === "D2B" && go("D2", "C", "ArrowRight") === "D3C" && go("D2", "C", "ArrowLeft") === "D1C"
      && go("D2", "C", "Home") === "D2A" && go("D2", "C", "End") === "D2E" && go("D1", "A", "ArrowUp") === "D1A" && go("D3", "E", "ArrowDown") === "D3E"
      && go("D1", "A", "ArrowLeft") === "D1A" && go("D3", "E", "ArrowRight") === "D3E" && go("D2", "C", "Enter") === null && go("D2", "C", "Tab") === null;
  },
  "a level that was picked comes into view with its detail, clear of the line": ({ lib }) => {
    const by = (top, bottom) => lib.scrollBy({ top, bottom, lineHeight: 46, screen: 740 });
    return by(100, 600) === 0 && by(-300, 200) === -300 - 54 && by(500, 1100) === 500 - 54 && by(100, 900) === 100 - 54 && by(20, 400) === 20 - 54 && by(54, 740) === 0;
  },
  "the page uses both, for a tap and for a key": ({ page }) =>
    /const next = keyStep\(ids, sel, e\.key\);\n    if \(!next\) return;\n    e\.preventDefault\(\);\n    select\(next\.dimId, next\.level, \{ focus: true \}\);/.test(stack(page))
      && page.includes("window.scrollBy({ top: scrollBy({ top: box.top, bottom: box.bottom, lineHeight: line.offsetHeight, screen: window.innerHeight }), behavior: \"instant\" });")
      && page.includes("movedRef.current = opts.focus ? \"key\" : \"tap\";"),
  "one line above the levels: back, the dimension in view, on": ({ page }) => {
    const f = line(page), order = ["place.before && choose(place.before)", "{dim.id}", "<Marks text={dim.name} />", "{place.at} of {place.of}", "place.after && choose(place.after)"].map((s) => f.indexOf(s));
    return (f.match(/<button type="button"/g) || []).length === 3 && order.every((n, i) => n > 0 && (i === 0 || n > order[i - 1]));
  },
  "each arrow says where it leads, and the line says whether the list is open": ({ page }) => {
    const f = line(page);
    return /aria-label=\{place\.before \? `Back to \$\{nameOf\(place\.before\)\}`/.test(f) && /aria-label=\{place\.after \? `On to \$\{nameOf\(place\.after\)\}`/.test(f)
      && f.includes('aria-expanded={listOpen} aria-controls="wmv-list"') && stack(page).includes('<div id="wmv-list"') && stack(page).includes("stripMarks(");
  },
  "a new dimension opens at the level you were reading, and Back undoes it": ({ page }) =>
    /function choose\(id\) \{\n    setListOpen\(false\);\n    select\(id, sel\.level\);\n  \}/.test(stack(page)) && page.includes("commit({ dimId, level }, { step: !opts.focus });")
      && stack(page).includes("onClick={() => pickFromList(d.id)}") && levels(page).includes("onClick={() => select(dim.id, l)}"),
  "choosing from the open list folds it away and keeps the keyboard's place": ({ page }) => {
    const s = stack(page);
    return /function pickFromList\(id\) \{\n    choose\(id\);\n    lineRef\.current\?\.focus\(\{ preventScroll: true \}\);\n  \}/.test(s) && /if \(e\.key !== "Escape" \|\| !listOpen\) return;\n    setListOpen\(false\);\n    lineRef\.current\?\.focus/.test(s);
  },
  "all five levels, each with its letter, its name and the table's own words": ({ page }) => {
    const l = levels(page), order = ["{LEVELS.map((l) => {", "{l}</span>", "{levelNames[l]}</span>", "<Marks text={dim.digest[l]} />", "{open && ", "<CellDetail"].map((s) => l.indexOf(s));
    return order.every((n, i) => n >= 0 && (i === 0 || n > order[i - 1])) && l.includes("const open = l === sel.level;") && l.includes("aria-expanded={open}");
  },
  "the levels are one stop for the Tab key": ({ page }) => levels(page).includes("tabIndex={open ? 0 : -1}") && (levels(page).match(/tabIndex/g) || []).length === 1 && levels(page).includes("onKeyDown={onKeyDown}"),
  "every model has it, whichever place its detail has on a computer": ({ page, pages }) =>
    /\n      <LevelStack\n/.test(page) && !/geometry[^\n]*&&[^\n]*LevelStack|LevelStack[^>]*geometry=/.test(page) && (page.match(/<LevelStack/g) || []).length === 1
      && MODELS.every((m) => pages[m].includes("<WholeModelView")),
  "at 1119px and under the levels show and the table does not": ({ rules }) => at(rules, ".wmv-narrow", "display", NARROW, "block") && [[".wmv-layout"], [".wmv-layout", ".wmv-layout--below"]].every((s) => at(rules, s, "display", NARROW, "none")),
  "above 1119px the table shows and the levels do not": ({ rules }) => at(rules, ".wmv-narrow", "display", WIDE, "none") && [[".wmv-layout"], [".wmv-layout", ".wmv-layout--below"]].every((s) => at(rules, s, "display", WIDE, "grid")),
  "above 1119px the sizes are what they were": ({ rules, page }) => Object.entries({
    "table.wmv min-width": "760px", "table.wmv width": "100%", ".grid-wrap overflow-x": "auto", ".wmv-rail min-width": "0", ".wmv-detail padding": "14px 14px 16px", ".wmv-detail--below padding": "16px 20px 18px",
    ".wmv-detail-head display": "flex", ".wmv-detail-section p font-size": "13.5px", ".wmv-detail-link font-size": "13px", ".cell-hit font-size": "12px", ".cell-hit min-height": "60px",
  }).every(([k, v]) => { const i = k.lastIndexOf(" "); return at(rules, k.slice(0, i), k.slice(i + 1), WIDE, v); })
    && page.includes("const RAIL_WIDTH = 352;") && page.includes("const RAIL_GAP = 16;") && page.includes('"/models/prioritization/whole-model-view": "below",'),
  "the line stays at the top of the screen, and the open list scrolls inside it": ({ rules }) => at(rules, ".wmv-top", "position", NARROW, "sticky") && at(rules, ".wmv-top", "top", NARROW, "0")
    && at(rules, ".wmv-list", "position", NARROW, "absolute") && at(rules, ".wmv-list", "overflow-y", NARROW, "auto") && at(rules, ".wmv-list", "max-height", NARROW, (v) => /^calc\(100d?vh - \d+px\)$/.test(v))
    && at(rules, ".wmv-narrow", "overflow", NARROW, null),
  "the detail has the whole width, and is not headed twice": ({ rules }) => at(rules, [".wmv-detail", ".wmv-detail--stack"], "padding", NARROW, "0") && at(rules, [".wmv-detail", ".wmv-detail--stack"], "border", NARROW, "0")
    && at(rules, [".wmv-detail-head", ".wmv-detail--stack .wmv-detail-head"], "display", NARROW, "none") && at(rules, [".wmv-detail-section p", ".wmv-detail--stack .wmv-detail-section p"], "font-size", NARROW, "15px"),
  "everything to tap is tall enough for a thumb, and shows the keyboard": ({ rules }) => [".wmv-line button", ".wmv-pick", ".wmv-level-btn", ".wmv-detail--stack .wmv-detail-link a"].every((s) => at(rules, s, "min-height", NARROW, px(44)))
    && [".wmv-line button:focus-visible", ".wmv-pick:focus-visible", ".wmv-level-btn:focus-visible"].every((s) => at(rules, s, "outline", NARROW, (o) => /^2px solid/.test(o))),
  "the line of help is true at both widths": ({ page, rules }) => page.includes('<span className="wmv-say-wide">Select a cell to read') && page.includes('<span className="wmv-say-narrow">Choose a dimension, then a level')
    && at(rules, ".wmv-say-wide", "display", NARROW, "none") && at(rules, ".wmv-say-narrow", "display", NARROW, "inline") && at(rules, ".wmv-say-wide", "display", WIDE, null) && at(rules, ".wmv-say-narrow", "display", WIDE, "none"),
  "this test runs in every build, and on the pages it made": ({ pkg }) => pkg.prebuild.includes("node scripts/model-view-phone-self-test.js") && pkg.postbuild.includes("node scripts/model-view-phone-self-test.js --built"),
};

let lib = {};
try { lib = require("../lib/level-stack"); } catch { /* the cases below fail */ }
const { prebuild = "", postbuild = "" } = JSON.parse(read("package.json")).scripts;
const real = { page: read("components/WholeModelView.js"), css: read("styles/globals.css"), pkg: { prebuild, postbuild }, lib, pages: Object.fromEntries(MODELS.map((m) => [m, read(`pages/models/${m}/whole-model-view.js`)])) };
const run = (name, f) => { try { return !!CHECKS[name]({ ...f, rules: rulesOf(f.css) }); } catch { return false; } };
const names = Object.keys(CHECKS);

console.log("--- the site as it is ---");
for (const n of names) say(run(n, real), n);

console.log("--- each check, on a copy with that one thing broken ---");
const page = (a, b) => (f) => ({ ...f, page: f.page.replace(a, () => b) });
const css = (a, b) => (f) => ({ ...f, css: f.css.replace(a, () => b) });
const more = (rule) => (f) => ({ ...f, css: f.css + "\n" + rule + "\n" });
const narrow = (rule) => more("@media (max-width: 1119px) { " + rule + " }");
const other = (over) => (f) => ({ ...f, lib: { ...f.lib, ...over(f.lib) } });
const BREAKS = [
  [0, "keys that go sideways through the levels", other((l) => ({ keyStep: (i, s, k) => l.keyStep(i, s, { ArrowRight: "ArrowDown", ArrowLeft: "ArrowUp", ArrowDown: "ArrowRight", ArrowUp: "ArrowLeft" }[k] || k) }))],
  [0, "a key that swallows Tab", other((l) => ({ keyStep: (i, s, k) => l.keyStep(i, s, k) || s }))],
  [1, "a level left hidden behind the line", other((l) => ({ scrollBy: (o) => l.scrollBy({ ...o, lineHeight: 0 }) }))],
  [1, "a level left off the foot of the screen", other((l) => ({ scrollBy: (o) => l.scrollBy({ ...o, screen: 1e6 }) }))],
  [1, "a page that jumps when nothing was hidden", other(() => ({ scrollBy: (o) => o.top - o.lineHeight - 8 }))],
  [2, "a tap that leaves the page where it was", page('movedRef.current = opts.focus ? "key" : "tap";', 'movedRef.current = opts.focus ? "key" : null;')],
  [2, "a key that also scrolls the page", page(/(const next = keyStep[^\n]*\n[^\n]*\n)    e\.preventDefault\(\);\n/, "")],
  [3, "an arrow that goes the wrong way", page("place.after && choose(place.after)", "place.before && choose(place.before)")],
  [3, "a line that leaves out how many there are", page("{place.at} of {place.of}", "{place.at}")],
  [4, "an arrow with no name", page("aria-label={place.after ?", "title={place.after ?")],
  [4, "a line that does not say the list is open", page(' aria-controls="wmv-list"', "")],
  [5, "a new dimension that starts at the first level again", page("select(id, sel.level);", 'select(id, "A");')],
  [5, "a step the Back button skips", page("{ step: !opts.focus }", "{ step: false }")],
  [6, "the keyboard's place lost when the list folds", page("    choose(id);\n    lineRef.current?.focus({ preventScroll: true });\n", "    choose(id);\n")],
  [6, "a list the Escape key does not close", page('if (e.key !== "Escape" || !listOpen) return;', "return;")],
  [7, "levels without their words", page('<span className="wmv-level-text"><Marks text={dim.digest[l]} /></span>', "")],
  [7, "a level that does not say it is open", page("aria-expanded={open}", "")],
  [8, "five stops for the Tab key", page("tabIndex={open ? 0 : -1}", "tabIndex={0}")],
  [9, "Prioritization left out", page("\n      <LevelStack\n", '\n      {geometry === "rail" && <LevelStack\n')],
  [9, "a model's page with a table of its own", (f) => ({ ...f, pages: { ...f.pages, ea: f.pages.ea.replace("<WholeModelView", "<Other") } })],
  [10, "no levels on a phone", narrow(".wmv-narrow { display: none; }")],
  [10, "the table beside the levels", narrow(".wmv-layout { display: grid; }")],
  [10, "a tablet on its side left with the old table", css("@media (max-width: 1119px) {\n  .wmv-layout", "@media (max-width: 950px) {\n  .wmv-layout")],
  [11, "the levels showing on a computer", more(".wmv-narrow { display: block; }")],
  [11, "no table on a computer", more(".wmv-layout { display: none; }")],
  [12, "the phone's type carried over to a computer", more(".wmv-detail-section p { font-size: 15px; }")],
  [12, "a narrower table on a computer", more("table.wmv { min-width: 0; }")],
  [13, "a line that scrolls away", narrow(".wmv-top { position: static; }")],
  [13, "a list longer than the screen", narrow(".wmv-list { max-height: none; }")],
  [13, "a frame that stops the line from staying", narrow(".wmv-narrow { overflow: hidden; }")],
  [14, "a box inside a box", narrow(".wmv-detail--stack { padding: 14px; }")],
  [14, "small type on a phone", narrow(".wmv-detail--stack .wmv-detail-section p { font-size: 13px; }")],
  [15, "arrows too small for a thumb", narrow(".wmv-line button { min-height: 24px; }")],
  [15, "a keyboard that cannot see where it is", narrow(".wmv-level-btn:focus-visible { outline: none; }")],
  [16, "help that speaks of cells on a phone", narrow(".wmv-say-wide { display: inline; }")],
  [16, "help that says both on a computer", more(".wmv-say-narrow { display: inline; }")],
  [17, "a build that skips this test", (f) => ({ ...f, pkg: { ...f.pkg, prebuild: f.pkg.prebuild.replace(" && node scripts/model-view-phone-self-test.js", "") } })],
  [17, "a build that does not look at its pages", (f) => ({ ...f, pkg: { ...f.pkg, postbuild: f.pkg.postbuild.replace("node scripts/model-view-phone-self-test.js --built", "") } })],
];
for (const [i, what, f] of BREAKS) {
  const broken = f(real);
  const changed = ["page", "css", "lib", "pkg", "pages"].some((k) => (typeof real[k] === "string" ? broken[k] !== real[k] : JSON.stringify(broken[k]) !== JSON.stringify(real[k]) || Object.keys(real[k]).some((n) => broken[k][n] !== real[k][n])));
  const was = run(names[i], real), now = run(names[i], broken);
  say(changed && was && !now, "caught: " + what, !changed ? "the break changed nothing" : !was ? "the site has this fault already" : now ? "not caught" : "");
}
say(names.every((_, i) => BREAKS.some((b) => b[0] === i)), "every check above has a break of its own");

if (process.argv.includes("--built")) {
  console.log("--- the five built pages ---");
  for (const m of MODELS) {
    const h = (["/whole-model-view.html", "/whole-model-view/index.html"].map((f) => read(".next/server/pages/models/" + m + f)).find(Boolean) || "").replace(/<!-- -->/g, "");
    const dims = (h.match(/<td class="dim">/g) || []).length, picks = (h.match(/class="wmv-pick(?: [^"]*)?"/g) || []).length, five = (h.match(/class="wmv-level(?: [^"]*)?"/g) || []).length;
    say(dims > 1 && picks === dims && five === 5 && h.split('class="wmv-line"').length === 2 && h.includes(">1 of " + dims + " ") && (h.match(/wmv-detail--stack/g) || []).length === 1,
      m + ": the first dimension's five levels, and every dimension in the list", dims + " dimensions");
  }
}

console.log(bad ? "MODEL VIEW PHONE SELF-TEST FAIL" : "MODEL VIEW PHONE SELF-TEST PASS");
process.exit(bad);
