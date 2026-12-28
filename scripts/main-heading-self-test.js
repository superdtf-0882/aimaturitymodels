#!/usr/bin/env node
// Self-test for the main heading (OKF-TOGAF#308): every page has exactly one, and it says what the page is about.
// Search engines, AI readers and screen readers go by it.
//
// HOW IT IS BUILT, since the checks below follow from it: the models' own text gives each deep-dive title as a
// second-level heading and is not changed; the site makes that title the main heading when it shows the page
// (lib/headings.js). On /scored/ the readout is printed whole, and its own title goes under the page's.
//
// Each check is also run on a copy with that one thing broken, and must catch it there. A break that changes
// nothing, or that the real files already have, is a failure too. Offline. Exit 1 on a failing case.
//
// It runs twice in every build: in `prebuild` it reads the code, and in `postbuild`, with --built, it counts the
// main headings on every page the build made. The five Executive Readout pages are made when they are asked for and
// are not among those, so they are read from the code.
//
// HOW IT CAN BE CROSSED (RULE-10): `npm run build:local` skips both. It holds that each page has one main heading and,
// on the deep-dive pages, that it is the dimension's title; on other pages the words are not checked.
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
const mains = (h) => (h.match(/<h1[\s>]/g) || []).length;

if (process.argv.includes("--built")) {
  const dir = path.join(root, ".next", "server", "pages");
  const walk = (d) => (fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }) : []).flatMap((e) =>
    e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith(".html") && e.name !== "500.html" ? [path.join(d, e.name)] : []);
  const pages = walk(dir), off = pages.filter((p) => mains(fs.readFileSync(p, "utf8")) !== 1), name = (p) => path.relative(dir, p).replace(/\\/g, "/");
  say(pages.length >= 50 && !off.length, "every built page has one main heading", pages.length + " pages" + (off.length ? "; not on " + off.length + ": " + off.slice(0, 3).map(name).join(", ") : ""));
  const dives = pages.filter((p) => name(p).includes("/deep-dive/"));
  const wrong = dives.filter((p) => !/<div class="dd-body"><h1>[^<]+<\/h1>\n<p>/.test(fs.readFileSync(p, "utf8")));
  say(dives.length === 28 && !wrong.length, "each deep-dive page opens with its title as that heading", dives.length + " pages" + (wrong.length ? "; not on: " + wrong.slice(0, 3).map(name).join(", ") : ""));
  console.log(bad ? "MAIN HEADING SELF-TEST FAIL (built pages)" : "MAIN HEADING SELF-TEST PASS (built pages)");
  process.exit(bad);
}

const MODELS = ["ea", "pdlc", "prioritization", "productmarketing", "sdlc"];
const DIVE = "<h2>Release discipline</h2>\n<p>Text.</p>\n<h2>A second</h2>", OWN = "<h1>Executive Readout</h1>\n<h2>Executive Summary</h2>";
const same = (rules, sels, sel, props) => [320, 375, 760, 1280].every((w) => props.every((p) => { const got = value(rules, sels, p, w, true); return got !== null && got === value(rules, sel, p, w, true); }));

const CHECKS = {
  "a deep-dive page's title becomes its main heading, and only the title": ({ titleAsMain }) =>
    typeof titleAsMain === "function" && titleAsMain(DIVE) === "<h1>Release discipline</h1>\n<p>Text.</p>\n<h2>A second</h2>",
  "a text that does not open with its title stops the build": ({ titleAsMain }) => {
    if (typeof titleAsMain !== "function") return false;
    return ["<p>Text.</p>\n<h2>Release discipline</h2>", "<h1>Release discipline</h1>", ""].every((h) => { try { titleAsMain(h); return false; } catch { return true; } });
  },
  "the deep-dive pages show it that way": ({ dive }) => dive.includes('<div className="dd-body" dangerouslySetInnerHTML={{ __html: titleAsMain(html) }} />') && mains(dive) === 0,
  "that heading looks as the title did": ({ rules }) => same(rules, ["h1", ".dd-body h1"], ["h2", ".dd-body h2"], ["font-family", "font-size", "margin"]),
  "the readout on /scored/ has its title under the page's": ({ titleUnder }) =>
    typeof titleUnder === "function" && titleUnder(OWN) === '<h2 class="readout-title">Executive Readout</h2>\n<h2>Executive Summary</h2>',
  "the /scored/ page shows it that way, with one main heading of its own": ({ scored }) => scored.includes("readoutHtml: titleUnder(marked.parse(EA.readout))") && mains(scored) === 1,
  "that title looks as it did": ({ rules }) => same(rules, ["h2", ".dd-body h2", ".dd-body h2.readout-title"], ["h1"], ["font-family", "font-size", "margin"]),
  "an Executive Readout page has one main heading, with a readout or without": ({ readout }) => {
    const views = readout.split("if (!readout) {");
    if (views.length !== 2) return false;
    const [without, withOne] = [views[1].slice(0, views[1].indexOf("\n  }\n")), views[1].slice(views[1].indexOf("\n  }\n"))];
    return mains(views[0]) === 0 && mains(without) === 1 && mains(withOne) === 1;
  },
  "a readout's own headings never make a second one": ({ readout }) => readout.includes('<ReactMarkdown components={{ h1: "h2" }}>{readoutBody(readout)}</ReactMarkdown>'),
  "the five Executive Readout pages are that one page": ({ five }) => five.length === MODELS.length
    && five.every((p) => p.includes('import ExecutiveReadout from "../../../components/ExecutiveReadout"') && p.includes("<ExecutiveReadout") && mains(p) === 0),
  "this test runs in every build, on the code and on the pages it made": ({ pkg }) => {
    const s = (() => { try { return JSON.parse(pkg).scripts; } catch { return {}; } })();
    return (s.prebuild || "").split(" && ").includes("node scripts/main-heading-self-test.js") && (s.postbuild || "").split(" && ").includes("node scripts/main-heading-self-test.js --built");
  },
};

let lib = {};
try { lib = require("../lib/headings"); } catch { /* the cases below fail */ }
const real = { titleAsMain: lib.titleAsMain, titleUnder: lib.titleUnder, css: read("styles/globals.css"), pkg: read("package.json"), dive: read("components/DeepDive.js"),
  scored: read("pages/scored.js"), readout: read("components/ExecutiveReadout.js"), five: MODELS.map((m) => read("pages/models/" + m + "/executivereadout.js")) };
const run = (name, f) => { try { return !!CHECKS[name]({ ...f, rules: rulesOf(f.css) }); } catch { return false; } };
const names = Object.keys(CHECKS);

console.log("--- the site as it is ---");
for (const n of names) say(run(n, real), n);

console.log("--- each check, on a copy with that one thing broken ---");
const swap = (key, a, b) => (f) => ({ ...f, [key]: f[key].replace(a, () => b) });
const more = (rule) => (f) => ({ ...f, css: f.css + "\n" + rule + "\n" });
const BREAKS = [
  [0, "every heading made a main one", (f) => ({ ...f, titleAsMain: (h) => h.replace(/<(\/?)h2>/g, "<$1h1>") })],
  [0, "the title left as it was", (f) => ({ ...f, titleAsMain: (h) => h })],
  [1, "a text with no title let through", (f) => ({ ...f, titleAsMain: (h) => { try { return f.titleAsMain(h); } catch { return h; } } })],
  [2, "a deep-dive page that shows the text as it comes", swap("dive", "titleAsMain(html)", "html")],
  [2, "a deep-dive page with a second main heading", swap("dive", '<div className="dd-body"', '<h1>{title}</h1>\n      <div className="dd-body"')],
  [3, "a deep-dive title at the main heading's size", more(".dd-body h1 { font-size: 38px; }")],
  [3, "a deep-dive title closer to what is above it", more(".dd-body h1 { margin: 0 0 6px; }")],
  [4, "a readout title left as a main heading", (f) => ({ ...f, titleUnder: (h) => h })],
  [5, "the /scored/ page printing the readout as it comes", swap("scored", "titleUnder(marked.parse(EA.readout))", "marked.parse(EA.readout)")],
  [5, "the /scored/ page with no main heading", swap("scored", "<h1>This practice, scored</h1>", "<h2>This practice, scored</h2>")],
  [6, "a readout title at the size of the headings under it", more(".dd-body h2.readout-title { font-size: 19px; }")],
  [7, "the page with no readout left without one", swap("readout", "<h1>Executive Readout</h1>", "<h2>Executive Readout</h2>")],
  [7, "a second one beside the scores", swap("readout", "<h2>Your scores</h2>", "<h1>Your scores</h1>")],
  [8, "a readout's own main heading let through", swap("readout", ' components={{ h1: "h2" }}', "")],
  [9, "one of the five with a heading of its own", (f) => ({ ...f, five: f.five.map((p, i) => (i ? p : p.replace("<ExecutiveReadout", "<h1>EA</h1><ExecutiveReadout"))) })],
  [10, "a build that does not read the code", swap("pkg", " && node scripts/main-heading-self-test.js", "")],
  [10, "a build that does not count the pages it made", swap("pkg", "node scripts/main-heading-self-test.js --built && ", "")],
];
for (const [i, what, f] of BREAKS) {
  const broken = f(real);
  const changed = Object.keys(real).some((k) => (k === "five" ? broken[k].join() !== real[k].join() : broken[k] !== real[k]));
  const was = run(names[i], real), now = run(names[i], broken);
  say(changed && was && !now, "caught: " + what, !changed ? "the break changed nothing" : !was ? "the site has this fault already" : now ? "not caught" : "");
}
say(names.every((_, i) => BREAKS.some((b) => b[0] === i)), "every check above has a break of its own");

console.log(bad ? "MAIN HEADING SELF-TEST FAIL" : "MAIN HEADING SELF-TEST PASS");
process.exit(bad);
