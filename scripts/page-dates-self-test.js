#!/usr/bin/env node
// Self-test for the pages' "last modified" dates (search copy, phase one; the
// owner's choice of 12/15/2026: date only the site's own pages).
//
// A page whose content lives in this repository carries the day that content
// last changed, kept in lib/page-dates.json with a fingerprint of the content;
// scripts/page-dates.js --check refuses the build when a fingerprint no longer
// matches, so a content
// change can't ship under its old day unseen. A page that takes its content from a
// model repository at build time carries no modified date, since this
// repository can't say when that content changed.
//
// Offline. Exit 1 on a failing case.
"use strict";

const path = require("path");

let bad = 0;
const say = (ok, name, shown) => {
  console.log("  " + (ok ? "PASS" : "FAIL") + "  " + name.padEnd(66) + (shown || ""));
  if (!ok) bad = 1;
};
const root = path.join(__dirname, "..");
let pd = null;
try { pd = require("./page-dates"); } catch (e) { say(false, "scripts/page-dates.js loads", e.message); }
let table = null;
try { table = require("../lib/page-dates.json"); } catch (e) { say(false, "lib/page-dates.json loads", e.message); }
const seo = require("../lib/seo");
const DAY = /^\d{4}-\d{2}-\d{2}$/;

const SITE_OWN = ["/eaokf/", "/functionmodels/pm/", "/functionmodels/productmarketing/", "/functionmodels/softwareengineering/", "/scored/", "/strata/", "/taxonomy/", "/why-this-approach/"];
const MODEL_FED = ["/ai/", "/models/sdlc/whole-model-view/", "/models/pdlc/deep-dive/d4/", "/models/ea/whole-model-view/", "/models/prioritization/strategic-value-matrix/", "/models/productmarketing/whole-model-view/"];

console.log("--- which pages carry a date ---");
if (pd && table) {
  say(JSON.stringify(Object.keys(pd.SOURCES).sort()) === JSON.stringify(SITE_OWN), "the site's own long pages, and only those, have sources", Object.keys(pd.SOURCES).length + " pages");
  say(JSON.stringify(Object.keys(table).sort()) === JSON.stringify(SITE_OWN), "the table holds exactly those pages", Object.keys(table).length + " entries");
  say(Object.values(table).every((e) => DAY.test(e.date) && /^[0-9a-f]{64}$/.test(e.hash)), "each entry has a day and a fingerprint");
  say(MODEL_FED.every((r) => !(r in table)), "no page fed from a model repository is in it");
  say(SITE_OWN.every((r) => seo.PUBLISHED.some(([re]) => re.test(r))) && MODEL_FED.every((r) => seo.PUBLISHED.some(([re]) => re.test(r))), "every page named here is a long page with a published day");
}

console.log("--- the fingerprint ---");
if (pd && table) {
  const now = pd.check(root);
  say(now.length === 0, "the table is current: no page's content differs from its fingerprint", now.join(" "));
  const a = pd.fingerprintOf(["one\ntwo\n", "{\"x\":1}"]);
  say(a === pd.fingerprintOf(["one\r\ntwo\r\n", "{\"x\":1}"]), "line endings don't change it");
  say(a !== pd.fingerprintOf(["one\ntwo!\n", "{\"x\":1}"]), "a changed word does");
  say(a !== pd.fingerprintOf(["one\ntwo\n{\"x\":1}"]), "and so does moving text between inputs");
  const pre = require("../package.json").scripts.prebuild || "";
  say(pre.includes("node scripts/page-dates.js --check"), "the build runs the check before it builds, so a stale day refuses it");
  const inputs = pd.inputsFor("/strata/", root);
  say(inputs.length >= 3 && inputs.some((t) => t.includes("STRATA")), "a page's inputs are its page file, its content and its search copy", inputs.length + " inputs");
}

console.log("--- writing the table ---");
if (pd && table) {
  const t = JSON.parse(JSON.stringify(table));
  t["/strata/"].hash = "0".repeat(64);
  delete t["/scored/"];
  t["/gone/"] = { date: "2026-01-01", hash: "1".repeat(64) };
  const next = pd.nextTable(t, root, "2030-01-02");
  say(next["/strata/"].date === "2030-01-02" && next["/strata/"].hash === table["/strata/"].hash, "a page whose content changed takes the day given");
  say(next["/scored/"].date === "2030-01-02", "a page missing from the table takes it too");
  say(next["/taxonomy/"].date === table["/taxonomy/"].date, "a page whose content didn't change keeps its day");
  say(!("/gone/" in next), "a page no longer dated leaves the table");
}

console.log("--- what the pages and the sitemap say ---");
if (table) {
  const strata = seo.structuredData("/strata/", { title: "t", description: "d" });
  const art = strata.find((x) => x["@type"] === "Article");
  say(!!art && art.dateModified === table["/strata/"].date && DAY.test(art.datePublished), "a site page's Article carries the table's day as modified", art && art.dateModified);
  const sdlc = seo.structuredData("/models/sdlc/whole-model-view/", { title: "t", description: "d" });
  const art2 = sdlc.find((x) => x["@type"] === "Article");
  say(!!art2 && !("dateModified" in art2) && DAY.test(art2.datePublished), "a model-fed page's Article carries its published day and no modified day");
  let gen = null;
  try { gen = require("./generate-sitemap"); } catch { /* fails below */ }
  const xml = gen ? gen.sitemapXml(["/strata/", "/models/sdlc/whole-model-view/"], { "/strata/": "2026-12-15" }) : "";
  const e = xml.match(/<url>.*?<\/url>/g) || [];
  say(e.length === 2 && e[1].includes("/strata/</loc><lastmod>2026-12-15</lastmod>") && !/lastmod/.test(e[0]), "the sitemap dates only the pages the table dates");
}

console.log(bad ? "PAGE DATES SELF-TEST FAIL" : "PAGE DATES SELF-TEST PASS");
process.exit(bad);
