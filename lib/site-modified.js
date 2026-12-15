// Search copy, phase one: the day the site's content last changed, as a sitemap
// lastmod and an Article dateModified read it -- the committer date of the commit
// the site is built from (YYYY-MM-DD), read by git from the build's own checkout,
// which the deploy gate already runs git on. A checkout git cannot read gives the
// build's own day instead. Build time only: next.config.js and the sitemap step.
"use strict";

const { execFileSync } = require("child_process");

function siteModified(cwd) {
  try {
    const d = execFileSync("git", ["log", "-1", "--format=%cs", "HEAD"], { cwd: cwd || __dirname, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(d)) return d;
  } catch { /* falls through */ }
  return new Date().toISOString().slice(0, 10);
}

module.exports = { siteModified };
