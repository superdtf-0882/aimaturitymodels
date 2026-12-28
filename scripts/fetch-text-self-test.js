#!/usr/bin/env node
// Self-test for the build's one way to fetch a model's text, lib/fetchText.js (OKF-TOGAF#310). On 2026-12-27 GitHub
// answered one request with 503 and the build stopped, so a change was not live until the site was built again. The
// shared fetch tries again on a passing fault, stops at once on any other, and never asks for anything but the address
// it was given.
//
// The faults are made up, so this needs no network. Each check is also run on a copy of the code with that one thing
// broken, and must catch it there. A break that changes nothing is a failure too. Exit 1 on a failing case.
//
// HOW IT CAN BE CROSSED (RULE-10): it runs in `prebuild`; `npm run build:local` skips it. It finds a fetch by its name
// in the site's own code, so one reached through a package, or under a name built as the code runs, gets by. The
// self-tests in BY_HAND read GitHub themselves; no npm script runs them, and that is checked.
"use strict";

const fs = require("fs");
const path = require("path");
const Module = require("module");

const root = path.join(__dirname, "..");
const read = (p) => { try { return fs.readFileSync(path.join(root, p), "utf8").replace(/\r\n/g, "\n"); } catch { return ""; } };
const SHARED = "lib/fetchText.js";
const URL_ASKED = "https://example.test/repo/commit/file.md";
let bad = 0;
const say = (ok, name, shown) => { console.log("  " + (ok ? "PASS" : "FAIL") + "  " + name + (shown ? "  " + shown : "")); if (!ok) bad = 1; };

const load = (text) => { const m = new Module(SHARED); m.paths = []; m._compile(text, SHARED); return m.exports; };
const answer = (status, text = "the text") => ({ ok: status >= 200 && status < 300, status, text: async () => text });
// A run of the shared fetch against a made-up host. `plan` is what each try meets; the last one repeats.
async function run(lib, plan, more = {}) {
  const asked = [], waits = [];
  const doFetch = async (url, opts) => { asked.push(url); const p = plan[Math.min(asked.length, plan.length) - 1]; return typeof p === "function" ? p(opts) : p; };
  const out = { asked, waits };
  try { out.text = await lib.fetchText(URL_ASKED, "file.md from the repo", { doFetch, sleep: async (ms) => { waits.push(ms); }, say: () => {}, ...more }); } catch (e) { out.error = String(e && e.message); }
  return out;
}
const dropped = () => { throw new TypeError("fetch failed"); };
const cut = () => ({ ok: true, status: 200, text: async () => { throw new TypeError("terminated"); } });
const silent = (opts) => new Promise((_, no) => { if (opts && opts.signal) opts.signal.addEventListener("abort", () => no(opts.signal.reason)); });
const total = (lib) => lib.TRIES * lib.PATIENCE + lib.WAITS.slice(0, lib.TRIES - 1).reduce((a, b) => a + b, 0);

// [what it holds, the check, the text to break and what to put there]
const HOW = [
  ["a good answer is given back, asked for once", async (l) => { const r = await run(l, [answer(200)]); return r.text === "the text" && r.asked.length === 1; }, ["if (got.text !== undefined) return got.text;", ""]],
  ["503, then a good answer, gives the text", async (l) => { const r = await run(l, [answer(503), answer(200)]); return r.text === "the text" && r.asked.length === 2; }, ["status >= 500", "status >= 504"]],
  ["500 is a passing fault too", async (l) => (await run(l, [answer(500), answer(200)])).text === "the text", ["status >= 500", "status > 500"]],
  ["too many requests is a passing fault", async (l) => (await run(l, [answer(429), answer(200)])).text === "the text", ["status === 429 || ", ""]],
  ["a dropped connection is a passing fault", async (l) => (await run(l, [dropped, answer(200)])).text === "the text", ["again: true", "again: false"]],
  ["a text cut off part of the way is asked for again", async (l) => (await run(l, [cut, answer(200)])).text === "the text", ["return { text: await res.text() }", "return { text: await res.text().catch(() => \"\") }"]],
  ["a host that never answers is given up on, and asked again", async (l) => (await Promise.race([run(l, [silent, answer(200)], { patience: 20 }), new Promise((y) => setTimeout(y, 1500, {}))])).text === "the text", ["{ signal: AbortSignal.timeout(patience) }", "{}"]],
  ["a missing file stops at once", async (l) => { const r = await run(l, [answer(404), answer(200)]); return !!r.error && r.asked.length === 1; }, ["status >= 500", "status >= 400"]],
  ["a refusal stops at once", async (l) => { for (const s of [400, 401, 403, 410]) { const r = await run(l, [answer(s), answer(200)]); if (!r.error || r.asked.length !== 1) return false; } return true; }, ["status >= 500", "status === 403 || status >= 500"]],
  ["a fault that does not pass stops the build after a few tries", async (l) => { const r = await run(l, [answer(503)]); return !!r.error && r.text === undefined && r.asked.length === l.TRIES && l.TRIES > 1 && l.TRIES <= 5; }, ["throw new Error(", "return String("]],
  ["the message names the file and the last answer", async (l) => /file\.md from the repo/.test((await run(l, [answer(503)])).error) && /503/.test((await run(l, [answer(503)])).error) && /404/.test((await run(l, [answer(404)])).error), ["Failed to fetch ${what}", "Failed to fetch it"]],
  ["it waits between tries, longer each time", async (l) => { const w = (await run(l, [answer(503)])).waits; return w.length === l.TRIES - 1 && w[0] > 0 && w.every((x, i) => !i || x > w[i - 1]); }, ["await sleep(WAITS[i])", "await sleep(0)"]],
  ["with each try and each wait at its longest, one text takes under 45 seconds", async (l) => total(l) > 0 && total(l) < 45000, ["const PATIENCE = 8000", "const PATIENCE = 30000"]],
  ["every try asks for the same address, the one it was given", async (l) => (await run(l, [answer(503)])).asked.every((u) => u === URL_ASKED), ["await ask(url,", "await ask(i ? url.replace(\"commit\", \"main\") : url,"]],
];

// Every script file of the site's own, for the second half.
const files = [];
const walk = (dir) => { for (const e of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) { const p = dir + "/" + e.name; if (e.isDirectory()) walk(p); else if (/\.(c|m)?js$/.test(e.name)) files.push(p); } };
for (const d of ["components", "gate", "lib", "pages", "scripts", "tools"]) if (fs.existsSync(path.join(root, d))) walk(d);
const ME = "scripts/fetch-text-self-test.js";
const BY_HAND = ["scripts/model-parser-vendored-self-test.js", "scripts/sdlc-release-self-test.js"];
const tree = Object.fromEntries([...files, "next.config.js"].filter((f) => f !== ME).map((f) => [f, read(f)]));
tree["package.json"] = read("package.json");

const code = (t) => t.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/^\s*\/\/.*$/gm, "");
// A call to fetch, fetch handed on under another name, or a package or part of Node that fetches.
const FETCHES = [/(?<![\w$])fetch\s*\((?!\s*["'`]\/api\/)/, /(?:[=(,?:]|\bglobalThis\.|\bwindow\.|\breturn\s)\s*fetch\s*(?:[;,)}\]]|$)/m, /["'](?:node:)?(?:https?|http2|undici|axios|got|node-fetch)["']/];
const others = (t) => Object.keys(t).filter((f) => f !== SHARED && f !== "package.json" && !BY_HAND.includes(f) && FETCHES.some((re) => re.test(code(t[f]))));
const uses = (text, n) => (code(text).match(/\bfetchText\(/g) || []).length === n;
const put = (f, from, to) => (t) => ({ ...t, [f]: t[f].replace(from, () => to) });
const add = (f, more) => (t) => ({ ...t, [f]: t[f] + more });
const runs = (t) => { try { return JSON.parse(t["package.json"]).scripts; } catch { return {}; } };

const WHERE = [
  ["no other code of the build fetches", (t) => others(t).length === 0, [
    ["a new fetch in lib/models.js", add("lib/models.js", "\nconst extra = () => fetch(`${SDLC_RAW_PINNED}/x.md`);\n")],
    ["a new fetch in a script", add("scripts/generate-sitemap.js", "\nfetch(\"https://example.test/x\");\n")],
    ["a page that fetches from elsewhere", add("pages/index.js", "\nasync function more() { return fetch(\"https://example.test/x\"); }\n")],
    ["fetch under another name", add("lib/models.js", "\nconst get = fetch;\n")],
    ["Node's own https", add("lib/aiDigestCore.js", "\nconst https = require(\"https\");\n")],
  ]],
  ["lib/models.js uses the shared fetch in its four places", (t) => uses(t["lib/models.js"], 4), [["one place taken off it", put("lib/models.js", "fetchText(", "other(")]]],
  ["lib/aiDigestCore.js uses it in its one place", (t) => uses(t["lib/aiDigestCore.js"], 1), [["taken off it", put("lib/aiDigestCore.js", "fetchText(", "other(")]]],
  ["scripts/svm-conformance.js uses it in its one place", (t) => uses(t["scripts/svm-conformance.js"], 1), [["taken off it", put("scripts/svm-conformance.js", "fetchText(", "other(")]]],
  ["the self-tests that read GitHub by themselves run in no npm script", (t) => BY_HAND.every((f) => t[f] && !Object.values(runs(t)).some((s) => s.includes(f))), [["one added to prebuild", put("package.json", "\"prebuild\": \"", "\"prebuild\": \"node scripts/sdlc-release-self-test.js && ")]]],
  ["this test runs in every build, before the first fetch", (t) => { const p = runs(t).prebuild || ""; const a = p.indexOf(ME), b = p.indexOf("scripts/svm-conformance.js"); return a >= 0 && b > a; }, [["taken out of prebuild", put("package.json", "node " + ME + " && ", "")]]],
];

(async () => {
  const keep = setInterval(() => {}, 1000); // a timeout alone does not keep Node running
  const text = read(SHARED);
  let lib = null;
  try { lib = text && load(text); } catch (e) { console.log("  " + SHARED + " does not load: " + e.message); }
  const holds = async (check, l) => { try { return !!(l && await check(l)); } catch { return false; } };
  for (const [name, check, [from, to]] of HOW) {
    say(await holds(check, lib), name);
    if (!lib) { say(false, "  and it catches the break"); continue; }
    if (text.split(from).length !== 2) { say(false, "  and it catches the break", "the text to break is found " + (text.split(from).length - 1) + " times"); continue; }
    let broken = null; try { broken = load(text.replace(from, () => to)); } catch { /* reported next */ }
    say(!!broken && !(await holds(check, broken)), "  and it catches the break");
  }
  for (const [name, check, breaks] of WHERE) {
    say(check(tree), name, name.startsWith("no other") && others(tree).length ? others(tree).join(", ") : "");
    for (const [what, how] of breaks) {
      const t = how(tree);
      const changed = Object.keys(t).some((f) => t[f] !== tree[f]);
      say(changed && !check(t), "  and it catches " + what, changed ? "" : "the break changed nothing");
    }
  }
  clearInterval(keep);
  console.log(bad ? "\nFETCH TEXT: FAILED" : "\nFETCH TEXT: every case passes");
  process.exitCode = bad;
})();
