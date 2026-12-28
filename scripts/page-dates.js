#!/usr/bin/env node
// The pages' "last modified" dates (search copy, phase one; the owner's choice of
// 12/15/2026: date only the site's own pages).
//
// A long page whose content lives in this repository carries, as its Article
// dateModified and its sitemap lastmod, the day its content last changed. That day
// is kept in lib/page-dates.json beside a fingerprint of the content: the page's
// own file, the content files only it renders (for the function models, the
// model it draws from the shared rows, not the rows themselves), and its search
// copy from lib/seo.js. Shared components and the layout are not counted.
//
// A page that takes its content from a model repository at build time carries no
// modified day: this repository can't say when that content changed.
//
//   node scripts/page-dates.js --check    exit 1 when a page's content no longer
//                                         matches its fingerprint (run in prebuild)
//   node scripts/page-dates.js --write    give each changed page today's date,
//                                         on this machine's clock; others keep theirs
//
// HOW IT CAN BE CROSSED (RULE-10, declared): it proves that a page's content has
// not changed since its day was set, not that the day is right, so a day set by
// hand in lib/page-dates.json passes; a change in a shared component or the
// layout is not counted; a build run without the prebuild step skips it
// (build:local does); a page left out of SOURCES is not read; and the owner can
// edit this file. At the host it runs after the push, so run --check before one.
//
// Plain CommonJS, no git and no network, so a shallow build checkout reads it the same.
"use strict";

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const TABLE = path.join("lib", "page-dates.json");
const text = (root, rel) => fs.readFileSync(path.join(root, rel), "utf8");
const model = (rel, name) => (root) => JSON.stringify(require(path.join(root, rel))[name]);

// Each dated page: what its content is made of. A file is read as text; a function
// gives a value read through the module that renders it.
const SOURCES = {
  "/strata/": ["pages/strata.js", "lib/strataData.js"],
  "/why-this-approach/": ["pages/why-this-approach.js", "lib/longview.js"],
  "/eaokf/": ["pages/eaokf.js", "lib/eaokfContent.js", model("lib/seo.js", "HOME_DEFINITION")],
  "/taxonomy/": ["pages/taxonomy.js", "lib/taxonomy.js", "lib/taxonomy-examples.json"],
  "/scored/": ["pages/scored.js", "lib/scored.js"],
  "/functionmodels/pm/": ["pages/functionmodels/pm.js", model("lib/functionModels/pm.js", "pmFunctionModel")],
  "/functionmodels/productmarketing/": ["pages/functionmodels/productmarketing.js", model("lib/functionModels/productMarketing.js", "productMarketingFunctionModel")],
  "/functionmodels/softwareengineering/": ["pages/functionmodels/softwareengineering.js", model("lib/functionModels/softwareEngineering.js", "softwareEngineeringFunctionModel")],
};

function inputsFor(route, root) {
  const seo = require(path.join(root, "lib", "seo.js"));
  return [
    ...SOURCES[route].map((s) => (typeof s === "function" ? s(root) : text(root, s))),
    JSON.stringify(seo.PAGES[route] || null),
  ];
}

// sha256 over the inputs, each with its line endings made LF and its length in
// front, so text can't move from one input to the next unseen.
function fingerprintOf(inputs) {
  const h = crypto.createHash("sha256");
  for (const t of inputs) {
    const s = String(t).replace(/\r\n/g, "\n");
    h.update(Buffer.byteLength(s) + ":" + s + "\n");
  }
  return h.digest("hex");
}

const readTable = (root) => { try { return JSON.parse(text(root, TABLE)); } catch { return {}; } };

// The pages whose entry is missing, stale or not wanted.
function check(root) {
  const t = readTable(root);
  const out = [];
  for (const r of Object.keys(SOURCES)) if (!t[r] || t[r].hash !== fingerprintOf(inputsFor(r, root))) out.push(r);
  for (const r of Object.keys(t)) if (!(r in SOURCES)) out.push(r);
  return out;
}

function nextTable(t, root, day) {
  const out = {};
  for (const r of Object.keys(SOURCES).sort()) {
    const hash = fingerprintOf(inputsFor(r, root));
    out[r] = t[r] && t[r].hash === hash ? { date: t[r].date, hash } : { date: day, hash };
  }
  return out;
}

function localDay(d) {
  const p = (n) => String(n).padStart(2, "0");
  return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
}

function main() {
  const root = path.join(__dirname, "..");
  if (process.argv.includes("--write")) {
    const before = readTable(root);
    const t = nextTable(before, root, localDay(new Date()));
    fs.writeFileSync(path.join(root, TABLE), JSON.stringify(t, null, 2) + "\n");
    const moved = Object.keys(t).filter((r) => !before[r] || before[r].date !== t[r].date);
    console.log("PAGE DATES: " + Object.keys(t).length + " page(s); " + (moved.length ? "dated " + t[moved[0]].date + ": " + moved.join(" ") : "none changed"));
    return;
  }
  const stale = check(root);
  if (stale.length) {
    console.error("REFUSED: a page's content changed and its modified day did not: " + stale.join(" ") + ". Run node scripts/page-dates.js --write and commit lib/page-dates.json.");
    process.exit(1);
  }
  console.log("PAGE DATES: " + Object.keys(SOURCES).length + " page(s), each day matching its content.");
}

if (require.main === module) main();

module.exports = { SOURCES, inputsFor, fingerprintOf, check, nextTable, localDay };
