// The maturity models' folders, read by the tests that check the site against a model's own release
// (OKF-TOGAF#291). They sit beside this repository's folder, or where MODEL_FOLDERS says.
//
// A test calls missing() first. When a folder or a release is not there, the test says so in its first line,
// marks the checks it could not run NOT RUN, and exits 2: the site has not failed, and the test has not passed.
"use strict";

const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const base = process.env.MODEL_FOLDERS || path.join(__dirname, "..", "..");
const folder = (repo) => path.join(base, repo);
const has = (repo, args) => { try { return execFileSync("git", args, { cwd: folder(repo), encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim() !== ""; } catch { return false; } };

// needs: [[repository, a commit or a tag], ...]. A release is there when its commit is, with a tag at or
// before it: a copy made without its tags cannot say which release a commit is.
function missing(needs) {
  const why = needs.map(([repo, ref]) => (!fs.existsSync(folder(repo)) ? [repo, "no folder"] : !ref || !has(repo, ["describe", "--tags", ref]) ? [repo, "without the release " + String(ref || "?").slice(0, 7)] : null)).filter(Boolean);
  if (why.length) console.log("NOT COMPLETE: the maturity models it reads are not all in " + base + ": " + why.map((w) => w.join(", ")).join("; ") + ".");
  return why.length > 0;
}
const notRun = (what) => console.log("  NOT RUN  " + what);

module.exports = { folder, missing, notRun };
