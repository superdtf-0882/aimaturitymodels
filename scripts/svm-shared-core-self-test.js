#!/usr/bin/env node
// Self-test -- OKF-TOGAF#318. Two sites rank with one core. lib/svmCore.js here and
// public/prioritization/svm-core.js on davidfacer.com (repository
// superdtf-0882.github.io) hold the same functions, word for word, so the matrix a
// visitor builds there ranks as the one shown here. Each site's test pins the
// fingerprint of that shared part and names the other; neither reads the other's
// files or the network. The matrix page here links to the tool there.
//
// WHEN THIS FAILS on the fingerprint, the core here has changed. Make the same change
// in the other site's file, and put the new fingerprint in both tests:
//   davidfacer.com:        scripts/prioritization-self-test.js
//   aimaturitymodels.com:  this file
// HOW IT CAN BE CROSSED (RULE-10): it cannot see the other site, so a change made
// there with its own test's fingerprint moved is not noticed here.
"use strict";
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const read = (f) => fs.readFileSync(path.join(__dirname, "..", f), "utf8").replace(/\r\n/g, "\n");
let bad = 0, n = 0;
const check = (cond, what) => { n++; if (!cond) { bad++; console.error("FAIL: " + what); } };

const SHARED = "efb4c835b86d362ae3fb10aec726ade474fe54690282645e624aeddadb70cb8b";
const from = "// The Strategic Value Matrix's ranking core -- rules", to = "\nmodule.exports = { round2";
const print = (core) => { const i = core.indexOf(from), j = core.indexOf(to); return i < 0 || j < i ? "" : crypto.createHash("sha256").update(core.slice(i, j)).digest("hex"); };
const core = read("lib/svmCore.js");
check(print(core) === SHARED, "lib/svmCore.js is no longer the core davidfacer.com/prioritization ranks with; see the top of this test. Its fingerprint is " + print(core));
check(print(core.replace("c.weight * s", "c.weight + s")) !== SHARED, "a control: a changed core has another fingerprint");

const page = read("pages/models/prioritization/strategic-value-matrix.js");
const link = '<a href="https://davidfacer.com/prioritization/">Prioritization for Product Managers</a>';
check(page.split(link).length === 2, "the matrix page links once to the tool on davidfacer.com, by its name");
check(page.indexOf("<StrategicValueMatrix ") < page.indexOf(link) && page.indexOf(link) < page.indexOf('className="svm-frame"'), "the link stands right under the sample, before the method's text");
const words = "Rank your own work this way. Prioritization for Product Managers builds a value matrix from your criteria and your weights, and gives it to you as an Excel model. Use that model as is, or build on it.";
check(page.replace(/\{" "\}/g, " ").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").includes(words), "the sentence beside the link is the owner's, word for word (12/31/2026)");

if (bad) { console.error(`${bad} of ${n} check(s) failed.`); process.exitCode = 1; } else console.log(`Self-test passed: ${n} checks.`);
