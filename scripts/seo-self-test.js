#!/usr/bin/env node
// Self-test for search copy, phase one (lib/seo.js): the owner's search-copy doc of
// 12/14/2026, its phase one agreed 12/15/2026.
//
// Holds: titles 60 characters or fewer, descriptions 158 or fewer, no two pages
// sharing a description or a title; a canonical tag on every page naming its own
// address; WebSite and Person on the home page and Article with its dates on the
// long pages; the home page's definition directly under its first question; and a
// Markdown copy's Link header naming its HTML page.
//
// Offline. With --built, the built pages as well (run after `next build`).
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
const seo = require("../lib/seo");

// Templated titles that the doc's own pattern puts past 60 characters, named so a
// new one is seen: the pattern is the owner's, and Product Marketing's name is long.
const LONG_TITLE_OK = new Set(["Product Marketing Maturity Assessment: Self-Score 11 Dimensions"]);

console.log("--- the copy ---");
{
  const entries = Object.entries(seo.PAGES);
  const longT = entries.filter(([, v]) => v.title.length > 60);
  const longD = entries.filter(([, v]) => v.description.length > 158);
  say(longT.length === 0, "every table title is 60 characters or fewer", longT.map(([r]) => r).join(" "));
  say(longD.length === 0, "every table description is 158 characters or fewer", longD.map(([r]) => r).join(" "));
  const d = entries.map(([, v]) => v.description);
  say(new Set(d).size === d.length, "no two table pages share a description", d.length + " pages");
  // The owner's copy of 2026-12-22 (OKF-TOGAF#288), typed here so a change to it is a choice.
  const DEFINITION = "The AI-native enterprise operating architecture is an ontology-first way to run an enterprise from a machine-readable, governed record. People and AI agents work from this single source of truth. Agents parse it into an in-memory graph and traverse it in milliseconds to find and read the architecture guidance relevant to their work. Strata defines who may take consequential action, within what limits, which intent the action serves, and what evidence the system admitting the action must record. The maturity models help you assess how work operates today and identify what it would take to reach the next level of maturity. The Strategic Value Matrix helps you decide which improvements to fund by comparing their value, effort, risk, and dependencies.";
  say(seo.HOME_DEFINITION === DEFINITION, "the home definition is the owner's copy, word for word");
  say(/where you stand and the most profitable next investment/.test(seo.PAGES["/assessments/"].description), "the assessments description says the same");
  const a = seo.seoFor("/models/sdlc/assessment/", { n: 13 });
  say(!!a && a.title === "AI-Native SDLC Maturity Assessment: Self-Score 13 Dimensions", "an assessment's title follows the pattern", a && a.title);
  const r = seo.seoFor("/models/pdlc/executivereadout/");
  say(!!r && r.title === "AI-Native PDLC Executive Readout: What Your Scores Mean", "a readout's title follows the pattern", r && r.title);
  const readouts = Object.keys(seo.MODELS).map((m) => seo.seoFor(`/models/${m}/executivereadout/`));
  say(readouts.every((x) => x && x.title.length <= 60 && x.description.length <= 158), "every readout's title and description fit");
  say(new Set(readouts.map((x) => x.description)).size === readouts.length, "no two readouts share a description");
  say(seo.seoFor("/404/") === null, "a page outside the table and the patterns has no search copy");
}

console.log("--- the Markdown copies' canonical header ---");
{
  const cfg = require("../next.config.js");
  const rules = [];
  try { cfg.headers().then((h) => rules.push(...h)); } catch { /* fails below */ }
  setImmediate(() => {
    const link = rules.filter((h) => h.source.endsWith(".md"));
    const want = [
      ["/strata.md", "https://aimaturitymodels.com/strata/"],
      ["/models/:model/whole-model-view.md", "https://aimaturitymodels.com/models/:model/whole-model-view/"],
      ["/functionmodels/:fm.md", "https://aimaturitymodels.com/functionmodels/:fm/"],
    ];
    say(want.every(([s, u]) => link.some((h) => h.source === s && h.headers.some((x) => x.key === "Link" && x.value === `<${u}>; rel="canonical"`))),
      "a page's Markdown copy names its HTML page as canonical", link.length + " rules");
    say(!link.some((h) => h.source.startsWith("/ai")), "the digest, no page's copy, names none");
    built();
  });
}

function built() {
  if (process.argv.includes("--built")) {
    console.log("--- the built pages ---");
    const dir = path.join(root, ".next", "server", "pages");
    const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) =>
      e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith(".html") ? [path.join(d, e.name)] : []);
    let files = [];
    try { files = walk(dir).filter((f) => !["500.html", "404.html"].includes(path.relative(dir, f))); } catch { /* fails below */ }
    const un = (s) => s.replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
    const pages = files.map((f) => {
      const h = fs.readFileSync(f, "utf8");
      const rel = path.relative(dir, f).replace(/\\/g, "/").replace(/\.html$/, "");
      const route = rel === "index" ? "/" : "/" + rel + "/";
      const title = (h.match(/<title[^>]*>([^<]*)<\/title>/) || [])[1];
      const desc = (h.match(/<meta name="description" content="([^"]*)"/) || [])[1];
      const canon = (h.match(/<link rel="canonical" href="([^"]*)"/) || [])[1];
      const ld = [...h.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => { try { return JSON.parse(m[1]); } catch { return null; } });
      return { route, title: title && un(title), desc: desc && un(desc), canon, ld, h };
    });
    say(pages.length > 50, "the build's pages are read", pages.length + " pages");
    const longT = pages.filter((p) => !p.title || (p.title.length > 60 && !LONG_TITLE_OK.has(p.title)));
    say(longT.length === 0, "every page has a title of 60 characters or fewer", longT.map((p) => `${p.route} (${p.title && p.title.length})`).join(" "));
    const longD = pages.filter((p) => !p.desc || p.desc.length > 158);
    say(longD.length === 0, "every page has a description of 158 characters or fewer", longD.map((p) => `${p.route} (${p.desc && p.desc.length})`).join(" "));
    const seen = new Map();
    for (const p of pages) seen.set(p.desc, [...(seen.get(p.desc) || []), p.route]);
    const shared = [...seen.values()].filter((v) => v.length > 1);
    say(shared.length === 0, "no two pages share a description", shared.map((v) => v.join(" = ")).join("; "));
    const titles = new Map();
    for (const p of pages) titles.set(p.title, [...(titles.get(p.title) || []), p.route]);
    const sharedT = [...titles.values()].filter((v) => v.length > 1);
    say(sharedT.length === 0, "no two pages share a title", sharedT.map((v) => v.join(" = ")).join("; "));
    const wrongC = pages.filter((p) => p.canon !== seo.ORIGIN + p.route);
    say(wrongC.length === 0, "every page names its own address as canonical", wrongC.map((p) => p.route).join(" "));
    const home = pages.find((p) => p.route === "/");
    const types = home ? home.ld.map((x) => x && x["@type"]) : [];
    say(types.includes("WebSite") && types.includes("Person"), "the home page carries WebSite and Person", types.join(", "));
    // Read from HOME_DEFINITION, as the page writes it, so a rewrite of the answer cannot strand this check.
    const asHtml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");
    say(!!home && home.h.includes("<h3>What is an AI-native enterprise operating architecture?</h3><p>" + asHtml(seo.HOME_DEFINITION) + "</p>"), "the home definition, whole, sits directly under its question (OKF-TOGAF#288)");
    const longPages = pages.filter((p) => seo.PUBLISHED.some(([re]) => re.test(p.route)));
    const noArticle = longPages.filter((p) => !p.ld.some((x) => x && x["@type"] === "Article" && /^\d{4}-\d{2}-\d{2}$/.test(x.datePublished) && x.headline === p.title));
    say(longPages.length >= 30 && noArticle.length === 0, "every long page carries Article with its published day", longPages.length + " long pages" + (noArticle.length ? "; missing: " + noArticle.map((p) => p.route).join(" ") : ""));
    // The owner's choice of 12/15/2026: a modified day only where this repository
    // holds the page's content (lib/page-dates.json), and none on a model-fed page.
    const dates = require("../lib/page-dates.json");
    const art = (p) => p.ld.find((x) => x && x["@type"] === "Article") || {};
    const wrongD = longPages.filter((p) => (p.route in dates ? art(p).dateModified !== dates[p.route].date : "dateModified" in art(p)));
    say(Object.keys(dates).every((r) => longPages.some((p) => p.route === r)) && wrongD.length === 0, "a modified day on the site's own pages, from the table, and on no other", Object.keys(dates).length + " dated" + (wrongD.length ? "; wrong: " + wrongD.map((p) => p.route).join(" ") : ""));
  }
  console.log(bad ? "SEO SELF-TEST FAIL" : "SEO SELF-TEST PASS");
  process.exit(bad);
}
