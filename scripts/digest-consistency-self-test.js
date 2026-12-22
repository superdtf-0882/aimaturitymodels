#!/usr/bin/env node
// Self-test for OKF-TOGAF#169 (spun off from #158): the full digest agrees
// with itself and with the models it carries. Five findings from an outside
// reading of /llms-full.txt (2026-10-08), each checked by CC before the item
// opened (OKF TOGAF briefs/2026-10-01-svm-tranche-3/164-CC):
//   1. each pinned model's matrix names, in its version line, the release that
//      last changed it -- PDLC read 1.2.0 at v1.2.1 and Portfolio Prioritization
//      1.2.0 at v1.4.0, CC's slips at those releases;
//   2. the SDLC matrix cites the shared D1-D3 layer at the version the layer
//      itself carries at the pin;
//   3. the Portfolio Prioritization matrix names all four models, by their
//      current names, where it says the level names are family-wide;
//   4. the digest's G2 and M12 count four models, EA included;
//   5. the digest's Strata section says feedback returns to the stratum it
//      bears on (SPEC-STRATA v2.4), not to S0 alone.
// Reads the models from their local clones at the site's pins; offline.
// Exit 1 on a failing case; exit 2 where a model's folder or release is not there (OKF-TOGAF#291).
"use strict";

const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");
const { folder, missing, notRun } = require("./model-folders");

let bad = 0;
const say = (ok, name, shown) => {
  console.log("  " + (ok ? "PASS" : "FAIL") + "  " + name.padEnd(64) + (shown || ""));
  if (!ok) bad = 1;
};
const root = path.join(__dirname, "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8").replace(/\r\n/g, "\n");
const git = (repo, args) => { try { return execSync("git " + args, { cwd: folder(repo), encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).replace(/\r\n/g, "\n"); } catch { return ""; } };
const pins = read("lib/pins.js");
const pin = (k) => (pins.match(new RegExp("const " + k + ' = "([0-9a-f]{40})"')) || [])[1];

const MODELS = [
  ["SDLC", "SDLC_PINNED_COMMIT", "ai-native-sdlc-maturity-model", "ai_native_sdlc_maturity_model.md"],
  ["PDLC", "PDLC_PINNED_COMMIT", "ai-native-pdlc-maturity-model", "ai_native_pdlc_maturity_model.md"],
  ["Portfolio Prioritization", "PRIORITIZATION_PINNED_COMMIT", "ai-native-product-prioritization-maturity-model", "ai_native_product_prioritization_maturity_model.md"],
  ["EA", "EA_PINNED_COMMIT", "ai-native-ea-maturity-model", "ai_native_ea_maturity_model.md"],
  // 2026-10-16, OKF-TOGAF#198: the fifth.
  ["Product Marketing", "PRODUCT_MARKETING_PINNED_COMMIT", "ai-native-product-marketing-maturity-model", "ai_native_product_marketing_maturity_model.md"],
];

const apart = missing(MODELS.map(([, key, repo]) => [repo, pin(key)]));

console.log("--- 1. each matrix names the release that last changed it ---");
const text = {};
if (apart) notRun("each model's version line, against its own releases");
else for (const [label, key, repo, file] of MODELS) {
  const p = pin(key);
  text[label] = git(repo, `show ${p}:${file}`);
  const line = (text[label].match(/^\*\*Version ([0-9.]+) —/m) || [])[1];
  const last = git(repo, `log -1 --format=%H ${p} -- ${file}`).trim();
  const rel = (git(repo, `tag --contains ${last} --sort=creatordate`).trim().split("\n")[0] || "").replace(/^v/, "");
  say(!!line && line === rel, label + ": the version line names " + (rel || "?"), "line " + line);
}

console.log("--- 2. the SDLC matrix cites the shared layer's own version ---");
if (apart) notRun("the SDLC matrix, against the layer at the pin");
else {
  const layer = git("ai-native-sdlc-maturity-model", `show ${pin("SDLC_PINNED_COMMIT")}:shared_intelligence_layer.md`);
  const own = (layer.match(/STD-SHARED-INTELLIGENCE · v([0-9.]+) ·/) || [])[1];
  const cited = (text.SDLC.match(/`STD-SHARED-INTELLIGENCE` v([0-9.]+)\)/) || [])[1];
  say(!!own && cited === own, "the matrix cites v" + own, "cited v" + cited);
}

console.log("--- 3. the level names, family-wide, name all four models ---");
// From Portfolio Prioritization's v1.4.2 (OKF-TOGAF#207, STD-MODEL-PARTS v1.1 M3 and section 3.7),
// a model's names section is the names line and a pointer to the family file, with no list of
// the family's models; the list below is checked only where a model still carries one.
if (apart) notRun("the models' names sections");
else say(/^Names, descriptions and the general shape: family_maturity_levels\.md in github\.com\/superdtf-0882\/ai-native-sdlc-maturity-model at v\d+\.\d+\.\d+\.$/m.test(text["Portfolio Prioritization"])
  && !/every model in this family \(/.test(text["Portfolio Prioritization"]),
  "Portfolio Prioritization's names section points to the family file and lists no models");
// Added the same day: PDLC carried the same line, missing EA, and the outside
// reading did not name it; CC found it in the built full file. Every model
// that lists the family in this line must list all four.
for (const [label] of apart ? [] : MODELS) {
  const m = text[label].match(/every model in this family \(([^)]*)\)/);
  if (!m) continue;
  say(/Enterprise Architecture/.test(m[1]) && /Prioritization/.test(m[1]) && !/Product Prioritization/.test(m[1]),
    label + ": its family list names all four", "(" + m[1] + ")");
}

console.log("--- 4. the digest's instructions count five models ---");
const core = read("lib/aiDigestCore.js");
if (apart) notRun("G2: how many models have an Indicative evidence column");
else {
const withCol = MODELS.filter(([label]) => /Indicative evidence/.test(text[label])).length;
say(withCol === 1 && /one model with an Indicative evidence column and four without/.test(core), "G2: one with an Indicative evidence column, four without", withCol + " with");
}
say(/thirteen, twelve, three, ten, and eleven dimensions \(SDLC, PDLC, Portfolio Prioritization, Enterprise Architecture, Product Marketing\)/.test(core), "M12: thirteen, twelve, three, ten, and eleven dimensions");

console.log("--- 5. Strata: feedback returns to the stratum it bears on ---");
say(!/returns findings to S0 \(Intent\)/.test(core), "no \"returns findings to S0 (Intent)\"");
say(/returns findings to the stratum they bear on/.test(core), "the digest says the stratum they bear on");

console.log("--- 6. instruments and inheritance, for five models (OKF-TOGAF#198) ---");
// EA's instrument was ratified 2026-10-10 and its assessment is live; the digest
// still said it had none. The Product Marketing model had none until 2026-10-16
// (OKF-TOGAF#202, SPEC-D6-SCORE-PRODMAR).
say(/SPEC-D6-SCORE-EA/.test((core.match(/^G3\..*$/m) || [""])[0]), "G3 lists EA's instrument");
say(/SPEC-D6-SCORE-PRODMAR/.test((core.match(/^G3\..*$/m) || [""])[0]), "G3 lists Product Marketing's instrument");
const noInstr = (core.match(/\*\*The ([A-Za-z ]+) model has no scoring instrument yet\*\*/) || [])[1];
say(!noInstr, "no model is named as lacking an instrument", noInstr || "none named");
say(/Formal scoring instruments exist for all five models/.test(core), "all five models have instruments");
const m5 = (core.match(/^M5\..*$/m) || [""])[0];
say(/inherited by SDLC, PDLC and Product Marketing/.test(m5) && /Product Marketing's D10/.test(m5), "M5: D1-D3's three inheritors, and Product Marketing's D10");
console.log("DIGEST CONSISTENCY SELF-TEST " + (bad ? "FAIL" : apart ? "NOT COMPLETE" : "PASS"));
process.exit(bad || (apart ? 2 : 0));
