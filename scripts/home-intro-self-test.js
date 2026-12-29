#!/usr/bin/env node
// Self-test for OKF-TOGAF#172, on "Home page heading and opening line from the
// practice introduction as 126-DT2 sets out, as its own Work Item; also align
// the search description -- David Facer 10/8/2026" (OKF TOGAF
// briefs/2026-10-01-svm-tranche-3/126-DT2, built in 173-CC).
//
// The home page's heading and the line beneath it are the practice introduction's
// own opening question and answer, read from lib/intros.js PRACTICE_INTRO -- the
// text that opens /llms.txt -- so the two cannot drift. Until OKF-TOGAF#288
// (12/22/2026) they were its first heading and paragraphs, which now open /llms.txt
// and /ai alone, below the question. The search description of a page with none of
// its own is the first of those paragraphs. At the
// top left the site's name is "AI-Native Operating Architecture", in the owner's
// words of 12/28/2026 (OKF-TOGAF#316); until then it was "AI-Native Maturity Models", which the
// menu's first link below it keeps.
//
// Offline. With --built, the built pages as well.
// Exit 1 on a failing case.
"use strict";

const fs = require("fs");
const path = require("path");

let bad = 0;
const say = (ok, name, shown) => {
  console.log("  " + (ok ? "PASS" : "FAIL") + "  " + name.padEnd(64) + (shown || ""));
  if (!ok) bad = 1;
};
const root = path.join(__dirname, "..");
const read = (p) => { try { return fs.readFileSync(path.join(root, p), "utf8").replace(/\r\n/g, "\n"); } catch { return null; } };
const intros = require("../lib/intros");

// The owner's two lines to DT2, carried in 126-DT2 section 1. A quotation is
// not edited: if the introduction changes, this test says so, and the owner
// decides whether the home page follows.
// The opening paragraph was replaced by the owner's three, on his word of 12/12/2026
// (OKF TOGAF 1476-CC), and he chose that the home page shows all three; the search
// description keeps the first alone.
const OWNER_HEADING = "AI-Native Enterprise Operating Architecture";
const OWNER_OPENING = [
  "The practice describes the ontology-first operating architecture for the AI-native enterprise: a shared corpus, continuously traversable as a real-time graph, by which humans and intelligent agents understand work, capability, meaning, authority, and observed reality.",
  "Across leadership, finance, marketing, sales, operations, engineering, and product; people and agents work from the established ontology, the single source of truth, in compliance with the policies enforced by the overarching governance plane.",
  "This is what is demanded by the modern AI-Native Enterprise.",
];
const OWNER_LEAD = OWNER_OPENING[0];
// OKF-TOGAF#288: "Yes, I approve this opening for the introduction" (the owner, 12/22/2026).
const OWNER_QUESTION = "Which should be the next AI investment, and how do we operate a reliable governance plane?";
const OWNER_ANSWER = "The AI-native enterprise answers both questions from a single operating architecture: five open maturity models to decide which capability to build next, and Strata, a governance plane that defines how people and AI agents act on its behalf.";

console.log("--- the source ---");
const lines = intros.PRACTICE_INTRO.split("\n");
say(lines[0] === "## " + OWNER_HEADING && lines[2] === OWNER_QUESTION && lines[4] === OWNER_ANSWER, "the introduction opens with the owner's heading, question and answer");
say(intros.PRACTICE_QUESTION === OWNER_QUESTION && intros.PRACTICE_ANSWER === OWNER_ANSWER, "PRACTICE_QUESTION and PRACTICE_ANSWER are those two lines");
say(intros.PRACTICE_LEAD === OWNER_LEAD, "PRACTICE_LEAD is the first of the owner's three paragraphs", String((intros.PRACTICE_LEAD || "").length) + " chars");
say(lines.slice(6, 11).join("\n") === OWNER_OPENING.join("\n\n") && /^\*\*/.test(lines[12] || ""), "the three follow, unchanged, before its first bold heading");
const src = read("lib/intros.js") || "";
say(!/PRACTICE_(QUESTION|ANSWER|LEAD) = "/.test(src), "all are read from PRACTICE_INTRO, not typed a second time");

console.log("--- the home page ---");
const home = read("pages/index.js") || "";
const words = read("lib/home.js") || "";
say(/const \{ PRACTICE_QUESTION, PRACTICE_ANSWER \} = require\("\.\/intros"\)/.test(words) && !words.includes(OWNER_QUESTION), "lib/home.js reads the question and its answer from the introduction");
say(/<h1[^>]*>\{HOME_QUESTION\}<\/h1>/.test(home), "the home page's heading is that question");
say(!home.includes("A family of models, assessments, and governance artifacts"), "the old opening line is gone");

console.log("--- the shared layout ---");
const layout = read("components/Layout.js") || "";
// Search copy, phase one (lib/seo.js, the owner's search-copy doc of 12/14/2026, agreed
// 12/15): every page now has its own search description, the home page's included; the
// practice introduction's first paragraph stays the description of a page with none.
say(layout.includes('<meta name="description" content={seo ? seo.description : PRACTICE_LEAD} />'), "a page's own search description, else PRACTICE_LEAD");
say(!layout.includes("Capability models for understanding how AI-nativity changes software delivery, product management, and the enterprise itself."), "the old search description is gone");
say(/aria-label="AI-Native Operating Architecture — home">\s*AI-Native Operating Architecture\s*</.test(layout), "the name at the top left reads AI-Native Operating Architecture, to the eye and to a screen reader");
say(layout.includes('<Link href="/models">AI-Native Maturity Models</Link>'), "and the menu's models link keeps its own words");
say(layout.includes('`${title} — AI-Native Maturity Models`'), "a page with no search copy keeps its browser tab title");

if (process.argv.includes("--built")) {
  console.log("--- the built pages ---");
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const idx = read(".next/server/pages/index.html") || "";
  say(new RegExp("<h1[^>]*>" + esc(OWNER_QUESTION).replace(/[?.]/g, "\\$&") + "</h1>").test(idx), "the built home page's heading");
  const map = read("public/llms.txt") || "";
  say(map.includes(["## " + OWNER_HEADING, OWNER_QUESTION, OWNER_ANSWER, ...OWNER_OPENING].join("\n\n")), "/llms.txt opens with the heading, the question, the answer and the three paragraphs");
  const dir = path.join(root, ".next", "server", "pages");
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith(".html") ? [path.join(d, e.name)] : []);
  let files = [];
  try { files = walk(dir).filter((f) => path.relative(dir, f) !== "500.html"); } catch { /* fails below */ }
  // Since Next 15 (OKF-TOGAF#245, 11/16) the tag carries data-next-head after its content, so the
  // match takes the tag's opening and content and lets attributes follow (OKF TOGAF 1476-CC).
  // Search copy, phase one: each page's own description is checked by scripts/seo-self-test.js;
  // here, the one page with none still carries the practice introduction's first paragraph.
  const want = '<meta name="description" content="' + esc(OWNER_LEAD) + '"';
  const has = (f) => fs.readFileSync(f, "utf8").split(want).slice(1).some((rest) => /^[^<>]*\/?>/.test(rest));
  const notFound = files.filter((f) => path.relative(dir, f) === "404.html");
  say(notFound.length === 1 && has(notFound[0]), "the 404 page, with no search copy, carries PRACTICE_LEAD", files.length + " page(s) built");
}

console.log(bad ? "HOME INTRO SELF-TEST FAIL" : "HOME INTRO SELF-TEST PASS");
process.exit(bad);
