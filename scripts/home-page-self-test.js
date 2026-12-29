#!/usr/bin/env node
// Self-test for OKF-TOGAF#288, the new home page, on the owner's line of 12/22/2026
// (OKF TOGAF briefs/2026-10-01-svm-tranche-3/1557-CC and 1558-CC), built from DTOG's
// work package (briefs/2026-12-22-aimm-homepage/).
//
// Reach: a first-time visitor to aimaturitymodels.com, or an AI assistant asked about
// it, meets the owner's question first, sees both halves of the practice work on one
// example, and finds a direct answer to nine common questions.
//
// The page's words live in lib/home.js, once, so the page and the AI-reader files read
// the same text. The definition is lib/seo.js's HOME_DEFINITION, read and never typed
// again (935-DT2). The thesis, the claims and the six role entries stay in
// lib/longview.js and are rendered whole on /why-this-approach/. The worked example
// names the SDLC model version it was read at, and fails here when the site's pin moves.
//
// Run in prebuild. HOW IT CAN BE CROSSED (RULE-10, declared): build:local skips it; it
// reads the version number, not whether the example still says what D8 says; and the
// owner can edit it.
//
// Offline. With --built, the built pages and the AI-reader files as well.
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
const load = (p) => { try { return require(p); } catch { return {}; } };
const H = load("../lib/home");
const lv = load("../lib/longview");
const { HOME_DEFINITION, PAGES } = require("../lib/seo");
const SDLC_VERSION = (require("../lib/pins").MODEL_VERSIONS || {}).sdlc;

// The owner's words, as the work package's section 3 carries them. A quotation is not edited.
const QUESTION = "Which should be the next AI investment, and how do we operate a reliable governance plane?";
const LINE = "The AI-native enterprise answers both questions from a single operating architecture: five open maturity models to decide which capability to build next, and Strata, a governance plane that defines how people and AI agents act on its behalf.";
const MODELS_CARD = "Assess your current capabilities, see what comes next, and know what evidence proves you’ve reached it.";
const STRATA_LABEL = "Strata governance plane";
const WHY = "Why this approach";

// The nine questions, by their stable anchors, in the page's order.
const NINE = [
  ["what-is-ai-native-enterprise-operating-architecture", "What is an AI-native enterprise operating architecture?"],
  ["what-an-ai-native-maturity-model-measures", "What does an AI-native maturity model measure?"],
  ["run-an-assessment", "How do I assess my organization’s AI maturity?"],
  ["prioritize-ai-investment", "How do I choose which AI improvement to fund first?"],
  ["review-ai-generated-code", "How should we review AI-generated code without reviewing every change the same way?"],
  ["govern-ai-agents", "What should be in place before an AI agent acts for my organization?"],
  ["what-is-fibered-intent", "How does Strata connect day-to-day decisions to business intent?"],
  ["what-is-a-function-model", "What is a function model, and how is it different from a maturity model?"],
  ["architecture-records", "How can people and AI agents use the same architecture records?"],
];
const OUTCOMES = ["allowed", "scope", "revoked"];

console.log("--- the words, in lib/home.js ---");
const line = H.HOME_LINE || {};
const answers = H.HOME_ANSWERS || [];
const example = H.HOME_EXAMPLE || {};
const outcomes = example.outcomes || [];
const cards = H.HOME_CARDS || [];
say(H.HOME_QUESTION === QUESTION, "the heading is the owner's question");
say([line.before, line.term, line.after].join("") === LINE, "the line beneath it, word for word");
say(line.term === "a single operating architecture" && line.href === "#" + NINE[0][0], "its term links to the first question");
say(cards.length === 2 && cards[0].text === MODELS_CARD && cards[1].label === STRATA_LABEL, "two cards, with the owner's words on each", cards.length + " card(s)");
say(answers.map((a) => a.id + "|" + a.q).join("\n") === NINE.map((n) => n.join("|")).join("\n"), "nine questions, by anchor, in order", answers.length + " question(s)");
say(answers.length === 9 && answers.every((a) => a.a && a.a.length > 80 && a.href && a.cta), "each with a direct answer and a link");
say(!!answers[0] && answers[0].a === HOME_DEFINITION, "the first answer is HOME_DEFINITION");
const homeSrc = read("lib/home.js") || "";
say(homeSrc.length > 0 && !homeSrc.includes("ontology-first way to run an enterprise") && /HOME_DEFINITION/.test(homeSrc), "read from lib/seo.js, never typed a second time");
say(/^\.home \.answer:first-child \{ grid-column: 1 \/ -1; \}$/m.test((read("styles/globals.css") || "").replace(/\r/g, "")), "the first answer runs the full width, so the other eight pair up (the owner, 2026-12-22)");
say(outcomes.map((o) => o.id).join(",") === OUTCOMES.join(","), "three outcomes: within scope, outside it, authority revoked", outcomes.map((o) => o.id).join(","));

console.log("--- the example's version ---");
say(!!SDLC_VERSION && example.version === SDLC_VERSION, "read at the SDLC version the site shows", JSON.stringify(example.version || null) + " against " + SDLC_VERSION);
say(/version:\s*"v\d+\.\d+\.\d+"/.test(homeSrc), "stated as read, not taken from the pin, so a moved pin fails here");
// OKF-TOGAF#305: the example and the answer on AI-generated code, read against D8 at v1.6.1 and approved by the owner on
// 12/29/2026 (OKF TOGAF briefs/2026-10-01-svm-tranche-3/1106-DT2). A changed word is the owner's to approve again.
const APPROVED = "ef1f46761dc78993a92fbb7f03d0dfe5436293e518f56040eb8e99085a72934b";
const review = answers.find((x) => x.id === "review-ai-generated-code") || {};
const words = [example.title, example.intro, ...(example.steps || []).flatMap((s) => [s.term, s.text]), review.q, review.a].join("\n");
say(require("crypto").createHash("sha256").update(words).digest("hex") === APPROVED, "the example and the answer on AI-generated code, in the approved words");

console.log("--- every link resolves ---");
const hrefs = JSON.stringify(H).match(/"href":"[^"]+"/g) || [];
const links = [...new Set(hrefs.map((h) => h.slice(8, -1)))];
const pageFile = (h) => {
  const p = h.split("#")[0].replace(/\/$/, "") || "/";
  if (p === "/") return true;
  if (/^\/models\/(sdlc|pdlc|prioritization)\/deep-dive\/d\d+$/.test(p)) return fs.existsSync(path.join(root, "pages/models", p.split("/")[2], "deep-dive"));
  return [p + ".js", p + "/index.js"].some((f) => fs.existsSync(path.join(root, "pages", f)));
};
const anchors = new Set([...NINE.map((n) => n[0]), "maturity-models", "strata", "worked-example", "applied", "why", "questions"]);
const lost = links.filter((h) => (h.startsWith("#") ? !anchors.has(h.slice(1)) : !pageFile(h)));
say(links.length >= 15 && lost.length === 0, "every link is a page or an anchor on this one", links.length + " link(s)" + (lost.length ? "; not found: " + lost.join(", ") : ""));

console.log("--- the two pages ---");
const home = read("pages/index.js") || "";
const why = read("pages/why-this-approach.js") || "";
say(/from "\.\.\/lib\/home"/.test(home), "the home page reads its words from lib/home.js");
say(home.length > 0 && !home.includes("LONGVIEW_ENTRIES") && !home.includes("LONGVIEW_CLAIMS"), "the role entries and the claims have left the home page");
say(/from "\.\.\/lib\/longview"/.test(why) && ["LONGVIEW_THESIS_PARAGRAPHS", "LONGVIEW_CLAIMS", "LONGVIEW_ENTRIES"].every((n) => why.includes(n)), "Why this approach reads all three from lib/longview.js");
say(!!why && why.indexOf("LONGVIEW_THESIS_PARAGRAPHS.map") > 0 && why.indexOf("LONGVIEW_THESIS_PARAGRAPHS.map") < why.indexOf("LONGVIEW_ENTRIES.map"), "the role entries come under the argument");
const w = PAGES["/why-this-approach/"] || {};
say(!!w.title && w.title.length <= 60 && !!w.description && w.description.length <= 158, "it has a title and a search description of its own");
say(PAGES["/"].description === "An ontology-first operating architecture for the AI-native enterprise: one continuous graph that people and agents traverse, under a governance plane.", "the home page keeps its search description (the owner, 12/22)");

if (process.argv.includes("--built")) {
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");
  const built = (p) => (read(".next/server/pages/" + p) || "").replace(/<!-- -->/g, "");
  // What a reader with scripts off gets: the body, without any script's own text.
  const body = (h) => h.replace(/<script[\s\S]*?<\/script>/g, "");
  const idx = body(built("index.html"));
  console.log("--- the built home page ---");
  say(new RegExp("<h1[^>]*>" + esc(QUESTION).replace(/[?.]/g, "\\$&") + "</h1>").test(idx), "one heading: the owner's question", (idx.match(/<h1/g) || []).length + " h1");
  say(idx.replace(/<\/?a\b[^>]*>/g, "").includes(esc(LINE)), "the line beneath it");
  say(answers.length === 9 && answers.every((a) => idx.includes('id="' + a.id + '"') && idx.includes(esc(a.a))), "nine anchors, each answer in the page's own text");
  say(idx.split(esc(HOME_DEFINITION)).length === 2, "the definition, once");
  say(outcomes.length === 3 && outcomes.every((o) => idx.includes(esc(o.title)) && idx.includes(esc(o.text))), "all three outcomes, with scripts off");
  say(outcomes.length === 3 && !/data-outcome="[a-z]+"[^>]*\shidden/.test(idx), "and none of them hidden before the script runs");
  say(idx.includes("SDLC Maturity Model " + SDLC_VERSION), "the example names the model's version");
  console.log("--- the built Why this approach page ---");
  const wh = body(built("why-this-approach.html"));
  const paras = (lv.LONGVIEW_THESIS_PARAGRAPHS || []).map((p) => p.join(" "));
  say(new RegExp("<h1[^>]*>" + WHY + "</h1>").test(wh), "its heading is the owner's name for it");
  say(paras.length > 0 && paras.every((p) => wh.includes(esc(p))), "the thesis, whole", paras.length + " paragraph(s)");
  say(paras.length > 0 && idx.includes(esc(paras[0])) && !paras.slice(1).some((p) => idx.includes(esc(p))), "and only its first paragraph on the home page");
  say((lv.LONGVIEW_CLAIMS || []).every((c) => wh.includes(esc(c.title))), "every claim");
  say((lv.LONGVIEW_ENTRIES || []).every((e) => wh.includes('id="' + e.id + '"') && wh.includes(esc(e.opening))), "every role entry, at its own anchor");
  console.log("--- the AI-reader files ---");
  for (const f of ["llms.txt", "llms-full.txt", "ai/full-context.md"]) {
    const t = read("public/" + f) || "";
    say(answers.length === 9 && answers.every((a) => t.includes(a.q) && t.includes(a.a)), f + ": the nine questions and their answers");
  }
  say((read("public/llms.txt") || "").includes("/why-this-approach/"), "llms.txt names the Why this approach page");
  say((read("public/sitemap.xml") || "").includes("https://aimaturitymodels.com/why-this-approach/"), "the sitemap lists it");
}

console.log(bad ? "HOME PAGE SELF-TEST FAIL" : "HOME PAGE SELF-TEST PASS");
process.exit(bad);
