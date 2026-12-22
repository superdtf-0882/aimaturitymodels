#!/usr/bin/env node
// Self-test for OKF-TOGAF#291 (de minimis on the owner's word of 2026-12-22): a test that reads the maturity
// models from the folders beside this one says so when a folder, or the release it needs, is not there.
//
// Before this, digest-consistency and portfolio-name reported each check as failed, so a missing folder
// looked like a fault on the site, and was reported as one through OKF-TOGAF#288 and #290. inline-marks had
// the opposite fault: it left those checks out and passed.
//
// Now each says it in its first line, runs what it can, and exits 2: not a failure of the site, and not a
// pass. scripts/model-folders.js holds the check. This runs all three with no folders, then with folders
// that hold no release, then with the real ones where they are present.
//
// Exit 1 on a failing case; exit 2 where the real folders are not present.
"use strict";

const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync, spawnSync } = require("child_process");

let bad = 0;
const say = (ok, name, shown) => {
  console.log("  " + (ok ? "PASS" : "FAIL") + "  " + name.padEnd(74) + (shown || ""));
  if (!ok) bad = 1;
};
const TESTS = {
  "digest-consistency": ["ai-native-sdlc-maturity-model", "ai-native-pdlc-maturity-model", "ai-native-product-prioritization-maturity-model", "ai-native-ea-maturity-model", "ai-native-product-marketing-maturity-model"],
  "portfolio-name": ["ai-native-product-prioritization-maturity-model", "ai-native-pdlc-maturity-model", "ai-native-ea-maturity-model"],
  "inline-marks": ["ai-native-ea-maturity-model", "ai-native-product-marketing-maturity-model"],
};
const run = (name, folders) => {
  const env = { ...process.env };
  if (folders) env.MODEL_FOLDERS = folders; else delete env.MODEL_FOLDERS;
  const r = spawnSync(process.execPath, [path.join(__dirname, name + "-self-test.js")], { env, encoding: "utf8" });
  return { code: r.status, out: String(r.stdout), first: String(r.stdout).split(/\r?\n/)[0] };
};
const made = fs.mkdtempSync(path.join(os.tmpdir(), "model-folders-"));
const none = path.join(made, "none"), empty = path.join(made, "empty");
fs.mkdirSync(none);
for (const repo of new Set(Object.values(TESTS).flat())) {
  fs.mkdirSync(path.join(empty, repo), { recursive: true });
  execFileSync("git", ["init", "-q"], { cwd: path.join(empty, repo), stdio: "ignore" });
}

for (const [folders, label, word] of [[none, "no folders", "no folder"], [empty, "folders with no release in them", "without the release"]]) {
  console.log("--- " + label + " ---");
  for (const [name, repos] of Object.entries(TESTS)) {
    const r = run(name, folders);
    say(r.first.startsWith("NOT COMPLETE") && r.first.includes(word) && repos.every((x) => r.first.includes(x)), name + ": its first line says so and names each folder", r.first.slice(0, 60));
    say(r.code === 2 && !/^ {2}FAIL/m.test(r.out), name + ": exit 2, and no check reported as failed", "exit " + r.code);
  }
}

console.log("--- the real folders ---");
const base = process.env.MODEL_FOLDERS || path.join(__dirname, "..", "..");
const here = [...new Set(Object.values(TESTS).flat())].every((repo) => fs.existsSync(path.join(base, repo)));
if (here) for (const name of Object.keys(TESTS)) {
  const r = run(name, base);
  say(r.code === 0 && !/NOT COMPLETE|NOT RUN/.test(r.out), name + ": with the folders there, it runs whole and passes", "exit " + r.code);
}
else console.log("  NOT RUN  the five model folders are not all in " + base);

// What was made above, and nothing else.
fs.rmSync(made, { recursive: true, force: true });
console.log(bad ? "MODEL FOLDERS SELF-TEST FAIL" : here ? "MODEL FOLDERS SELF-TEST PASS" : "MODEL FOLDERS SELF-TEST NOT COMPLETE");
process.exit(bad || (here ? 0 : 2));
