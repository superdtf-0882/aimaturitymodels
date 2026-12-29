#!/usr/bin/env node
// Self-test for the whole-model pages on a smaller laptop (OKF-TOGAF#317): all five levels are in view, and a cell's
// text opens right under its row. Before it, the panel beside the table cut off the fifth level below 1500px.
//
// HOW IT IS BUILT, since the checks below follow from it: from 1120 to 1499px wide the panel beside the table gives way
// to one row under the row that was picked, as wide as the table (the owner's choice from pictures, 2026-12-29). At
// 1119px and under the widest table has no room beside the menu, and the phone and tablet layout stands in
// (scripts/model-view-phone-self-test.js). At 1500px and wider the page is as it was. Prioritization keeps its text
// below its table, which never cut anything off.
//
// Each check is also run on a copy with that one thing broken, and must catch it there. A break that changes nothing,
// or that the real files already have, is a failure too. Offline; with --built, the five built pages as well. Exit 1
// on a failing case.
//
// HOW IT CAN BE CROSSED (RULE-10): it runs in `prebuild`; `npm run build:local` skips it. It reads the component and
// the styles and opens no browser, so that nothing is cut off is measured in one, not here: a longer word in a table
// can make it wider than 1120px allows.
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
const LAPTOP = [1120, 1280, 1366, 1440, 1499], DESK = [1500, 1536, 1920], TABLET = [1025, 1100, 1119];

const at = (rules, sel, prop, widths, want) => widths.every((w) => value(rules, [].concat(sel), prop, w, true) === want);
const UNDER = [".wmv-under"], RAIL = [".wmv-rail", ".wmv-layout--rail .wmv-rail"];
const grid = (page) => { const a = page.indexOf('<tbody ref={tbodyRef}'), z = page.indexOf("</tbody>", a); return a < 0 ? "" : page.slice(a, z); };

const CHECKS = {
  "on a laptop the text opens in the table and the panel beside it goes": ({ rules }) =>
    at(rules, UNDER, "display", LAPTOP, "table-row") && at(rules, RAIL, "display", LAPTOP, "none") && at(rules, ".wmv-layout", "display", LAPTOP, "grid"),
  "the table then has the whole width, over the width written in the page": ({ rules, css }) =>
    at(rules, ".wmv-layout--rail", "grid-template-columns", LAPTOP, "minmax(0, 1fr)") && /\.wmv-layout--rail \{ grid-template-columns: minmax\(0, 1fr\) !important; \}/.test(css),
  "at 1500px and wider the panel is beside the table, as it was": ({ rules, page }) =>
    at(rules, UNDER, "display", DESK, "none") && at(rules, RAIL, "display", DESK, null) && at(rules, ".wmv-layout--rail", "grid-template-columns", DESK, null)
      && page.includes("gridTemplateColumns: `minmax(0, 1fr) ${RAIL_WIDTH}px`"),
  "where the widest table has no room, the tablet layout stands in": ({ rules }) =>
    at(rules, ".wmv-narrow", "display", TABLET, "block") && at(rules, ".wmv-layout", "display", TABLET, "none") && at(rules, ".wmv-narrow", "display", LAPTOP, "none"),
  "the text stands right after the row it belongs to, across all six columns": ({ page }) =>
    /<\/tr>\n\s*\{rowSelected && geometry === "rail" && \(\n\s*<tr className="wmv-under">\n\s*<td colSpan=\{LEVELS\.length \+ 1\}>\n\s*<CellDetail dim=\{dim\} level=\{sel\.level\}[^\n]*geometry="under" \/>/.test(grid(page)),
  "it is in two columns, with its heading and notes across both": ({ rules }) =>
    at(rules, ".wmv-detail--under", "display", LAPTOP, "grid") && at(rules, ".wmv-detail--under", "grid-template-columns", LAPTOP, "repeat(2, minmax(0, 1fr))")
      && at(rules, ".wmv-detail--under > :not(.wmv-detail-section)", "grid-column", LAPTOP, "1 / -1"),
  "its words do not change the width of the table's columns": ({ rules }) =>
    at(rules, ".wmv-detail--under", "width", LAPTOP, "0") && at(rules, ".wmv-detail--under", "min-width", LAPTOP, "100%"),
  "a cell that was clicked stays under the pointer when the text above it folds": ({ lib }) =>
    lib.underMove({ before: 400, after: 100, top: 90, bottom: 390, screen: 700 }) === -300 && lib.underMove({ before: 100, after: 100, top: 90, bottom: 500, screen: 700 }) === 0
      && lib.underMove({ before: null, after: 100, top: 90, bottom: 500, screen: 700 }) === 0,
  "text that runs off the screen is brought up, and never past its own row": ({ lib }) => {
    const by = (top, bottom) => lib.underMove({ before: null, after: top, top, bottom, screen: 700 });
    return by(300, 800) === 108 && by(300, 1300) === 292 && by(8, 1300) === 0 && by(4, 1300) === 0 && by(-50, 400) === -58;
  },
  "the page does both, for a click and for a key": ({ page }) =>
    page.includes("heldRef.current = opts.focus ? null : tbodyRef.current?.querySelector(`[data-cell-id=\"${dimId}-${level}\"]`)?.getBoundingClientRect().top ?? null;")
      && page.includes("if (under?.offsetHeight) {") && page.includes("window.scrollBy({ top: underMove({ before: held, after: cell.top, top: row.top, bottom: under.getBoundingClientRect().bottom, screen: window.innerHeight }), behavior: \"instant\" });"),
  "the arrow keys inside the text are the reader's own": ({ page }) =>
    /function onGridKeyDown\(e\) \{\n    if \(e\.target\.closest\("\.wmv-under"\)\) return;/.test(page),
  "the panel is placed again whenever the table changes size, as when a window grows": ({ page }) =>
    page.includes("const seen = new ResizeObserver(() => setResized((n) => n + 1));\n    seen.observe(wrapRef.current);\n    return () => seen.disconnect();")
      && page.includes("}, [sel, geometry, dimensions, resized]);"),
  "this test runs in every build, and on the pages it made": ({ pkg }) =>
    pkg.prebuild.includes("node scripts/model-view-laptop-self-test.js") && pkg.postbuild.includes("node scripts/model-view-laptop-self-test.js --built"),
};

let lib = {};
try { lib = require("../lib/level-stack"); } catch { /* the cases below fail */ }
const { prebuild = "", postbuild = "" } = JSON.parse(read("package.json")).scripts;
const real = { page: read("components/WholeModelView.js"), css: read("styles/globals.css"), pkg: { prebuild, postbuild }, lib };
const run = (name, f) => { try { return !!CHECKS[name]({ ...f, rules: rulesOf(f.css) }); } catch { return false; } };
const names = Object.keys(CHECKS);

console.log("--- the site as it is ---");
for (const n of names) say(run(n, real), n);

console.log("--- each check, on a copy with that one thing broken ---");
const page = (a, b) => (f) => ({ ...f, page: f.page.replace(a, () => b) });
const css = (a, b) => (f) => ({ ...f, css: f.css.replace(a, () => b) });
const more = (rule) => (f) => ({ ...f, css: f.css + "\n" + rule + "\n" });
const other = (over) => (f) => ({ ...f, lib: { ...f.lib, ...over(f.lib) } });
const BREAKS = [
  [0, "no text under the row", more("@media (max-width: 1499px) { .wmv-under { display: none; } }")],
  [0, "the panel still beside the table", more("@media (max-width: 1499px) { .wmv-layout--rail .wmv-rail { display: block; } }")],
  [0, "a laptop of 1440px left with the old layout", css("@media (max-width: 1499px)", "@media (max-width: 1399px)")],
  [1, "an empty column where the panel was", css(".wmv-layout--rail { grid-template-columns: minmax(0, 1fr) !important; }", "")],
  [2, "a wide screen that lost its panel", css("@media (max-width: 1499px)", "@media (max-width: 1600px)")],
  [2, "the text shown twice on a wide screen", more(".wmv-under { display: table-row; }")],
  [3, "a small window left with a table that does not fit", css("@media (max-width: 1119px)", "@media (max-width: 1024px)")],
  [4, "the text under every row", page('{rowSelected && geometry === "rail" && (', '{geometry === "rail" && (')],
  [4, "the text squeezed into one column of the table", page("<td colSpan={LEVELS.length + 1}>", "<td>")],
  [5, "one long column of text", more(".wmv-detail--under { grid-template-columns: minmax(0, 1fr); }")],
  [6, "columns that change width with the text", more(".wmv-detail--under { width: auto; }")],
  [7, "a cell that runs away from the pointer", other((l) => ({ underMove: (o) => l.underMove({ ...o, before: null }) }))],
  [8, "text left off the foot of the screen", other((l) => ({ underMove: (o) => l.underMove({ ...o, screen: 1e6 }) }))],
  [8, "a row pushed off the top to show its text", other((l) => ({ underMove: (o) => l.underMove(o) + (o.bottom > o.screen ? o.bottom - o.screen : 0) }))],
  [9, "a click that forgets where the cell was", page(/heldRef\.current = opts\.focus[^\n]*\n/, "")],
  [10, "arrow keys taken from the link in the text", page('    if (e.target.closest(".wmv-under")) return;\n', "")],
  [11, "a panel left where it was when the window grew", page("[sel, geometry, dimensions, resized]", "[sel, geometry, dimensions]")],
  [12, "a build that skips this test", (f) => ({ ...f, pkg: { ...f.pkg, prebuild: f.pkg.prebuild.replace(" && node scripts/model-view-laptop-self-test.js", "") } })],
  [12, "a build that does not look at its pages", (f) => ({ ...f, pkg: { ...f.pkg, postbuild: f.pkg.postbuild.replace("node scripts/model-view-laptop-self-test.js --built", "") } })],
];
for (const [i, what, f] of BREAKS) {
  const broken = f(real);
  const changed = ["page", "css", "lib", "pkg"].some((k) => (typeof real[k] === "string" ? broken[k] !== real[k] : Object.keys({ ...real[k], ...broken[k] }).some((n) => broken[k][n] !== real[k][n])));
  const was = run(names[i], real), now = run(names[i], broken);
  say(changed && was && !now, "caught: " + what, !changed ? "the break changed nothing" : !was ? "the site has this fault already" : now ? "not caught" : "");
}
say(names.every((_, i) => BREAKS.some((b) => b[0] === i)), "every check above has a break of its own");

if (process.argv.includes("--built")) {
  console.log("--- the five built pages ---");
  for (const m of MODELS) {
    const h = ["/whole-model-view.html", "/whole-model-view/index.html"].map((f) => read(".next/server/pages/models/" + m + f)).find(Boolean) || "";
    const rows = h.split('<tr class="wmv-under">').length - 1, want = m === "prioritization" ? 0 : 1;
    const first = /<tr class="is-selected">(?:(?!<\/tr>)[\s\S])*<\/tr><tr class="wmv-under"><td colSpan="6">/i.test(h);
    say(h.includes('<table class="wmv">') && rows === want && (!want || first), m + (want ? ": the first cell's text, right under its row" : ": its text below the table, as it was"), rows + " under a row");
  }
}

console.log(bad ? "MODEL VIEW LAPTOP SELF-TEST FAIL" : "MODEL VIEW LAPTOP SELF-TEST PASS");
process.exit(bad);
