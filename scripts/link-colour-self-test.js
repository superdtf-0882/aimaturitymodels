#!/usr/bin/env node
// Self-test for links (OKF-TOGAF#312): the words of a link read at 4.5 to 1 or better against what is behind them,
// the WCAG AA standard for text. Before it, 344 of the site's links were dark blue or dark gold on near-black, at
// 2.2 to 3.4 to 1. The style is the one the owner chose for the home page on 2026-12-22: the text colour, with a
// gold underline. It also holds the height of the phone's list of dimensions, so that a browser's own bars do not
// cover its last rows.
//
// Each check is also run on a copy with that one thing broken, and must catch it there. A break that changes nothing
// is a failure too. Offline. Exit 1 on a failing case.
//
// HOW IT CAN BE CROSSED (RULE-10): it runs in `prebuild`; `npm run build:local` skips it. It reads the styles and
// opens no browser. It weighs a rule whose selector ends in a link, a class it finds on a link, or a part named in
// PARTS below; a colour that reaches a link another way gets by. It knows the tokens in :root and #hex colours, and
// refuses one it cannot read. Left out by name: the button that feeds the site to an AI, whose gold the owner chose.
"use strict";

const fs = require("fs");
const path = require("path");
const { rulesOf } = require("./css-rules");

let bad = 0;
const say = (ok, name, shown) => {
  console.log("  " + (ok ? "PASS" : "FAIL") + "  " + name + (shown ? "  " + shown : ""));
  if (!ok) bad = 1;
};
const root = path.join(__dirname, "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8").replace(/\r\n/g, "\n");
const jsIn = (dir) => fs.readdirSync(path.join(root, dir), { recursive: true, withFileTypes: true })
  .filter((e) => e.isFile() && e.name.endsWith(".js")).map((e) => path.relative(root, path.join(e.parentPath || e.path, e.name)).replace(/\\/g, "/"));

const LEAST = 4.5;
const LEFT_OUT = [".ai-feed-badge", ".ai-feed-badge:hover"];
// Buttons that look like links, and the words inside a link that take a colour of their own.
const PARTS = [".tx-link", ".fn-explainer-link", ".fn-explainer-link:hover", ".pill.live", ".longview-sort .role", ".longview-sort .objective"];

const prop = (body, name) => { const all = [...body.matchAll(new RegExp("(?:^|[;\\s])" + name + ":\\s*([^;]+)", "g"))]; return all.length ? all[all.length - 1][1].replace("!important", "").trim() : null; };
const lum = (hex) => { const f = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)]; return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

// Everything the checks read: the styles in globals.css and in each page's own <style jsx>, and the classes on links.
function gather(files) {
  const css = files["styles/globals.css"];
  const blocks = [css];
  const classes = new Set();
  for (const [p, text] of Object.entries(files)) {
    if (!p.endsWith(".js")) continue;
    for (const m of text.matchAll(/<style jsx(?: global)?>\{`([\s\S]*?)`\}<\/style>/g)) blocks.push(m[1]);
    for (const m of text.matchAll(/<(?:a|Link)\b[^>]*?className="([^"]+)"/g)) for (const c of m[1].split(/\s+/)) classes.add("." + c);
  }
  const rules = blocks.flatMap(rulesOf);
  const tokens = Object.fromEntries([...rulesOf(css).filter((r) => r.sel === ":root").map((r) => r.body).join(";").matchAll(/(--[\w-]+):\s*(#[0-9a-fA-F]{6})\b/g)].map((m) => [m[1], m[2]]));
  const colour = (v) => { const t = /^var\((--[\w-]+)\)$/.exec(v || ""); if (t) return tokens[t[1]] || null; if (/^#[0-9a-fA-F]{6}$/.test(v || "")) return v; if (/^#[0-9a-fA-F]{3}$/.test(v || "")) return "#" + [...v.slice(1)].map((c) => c + c).join(""); return v === "white" ? "#ffffff" : null; };
  return { css, rules, classes, colour, files };
}

const last = (sel) => sel.split(/[\s>+~]+/).pop();
const isLink = (sel, classes) => { const l = last(sel); return /^a(?![\w-])/.test(l) || [...classes].some((c) => l === c || l.startsWith(c + ":") || l.startsWith(c + ".")); };

const CHECKS = {
  "the site's one rule for links: the text colour, with a gold underline": ({ rules }) => {
    const r = rules.filter((x) => x.sel === "a" && !x.when.length).map((x) => x.body).join(";");
    return prop(r, "color") === "var(--ink)" && prop(r, "text-decoration-color") === "var(--orange)" ? "" : "the rule for a is not the owner's choice";
  },
  "each colour given to a link reads at 4.5 to 1 or better": ({ rules, classes, colour }) => {
    const faults = [];
    let n = 0;
    for (const r of rules) {
      if (LEFT_OUT.includes(r.sel) || !(isLink(r.sel, classes) || PARTS.includes(r.sel))) continue;
      const v = prop(r.body, "color");
      if (!v || v === "inherit") continue;
      n++;
      const own = prop(r.body, "background");
      const behind = own && own !== "none" ? [own] : ["var(--paper)", "var(--paper-raised)"];
      for (const b of behind) {
        const [c, d] = [colour(v), colour(b)];
        if (!c || !d) faults.push(r.sel + ": cannot read " + (c ? b : v));
        else if (contrast(c, d) < LEAST) faults.push(r.sel + " " + contrast(c, d).toFixed(2));
      }
    }
    if (n < 8) faults.push("only " + n + " rules were found to weigh");
    return faults.join("; ");
  },
  "each part named here is still in the styles": ({ rules }) => [...PARTS, ...LEFT_OUT].filter((p) => !rules.some((r) => r.sel === p)).join("; "),
  "no words take the dark blue, on a link or off one": ({ rules, files }) => [
    ...rules.filter((r) => prop(r.body, "color") === "var(--blue)" || /#185fa5/i.test(prop(r.body, "color") || "")).map((r) => r.sel),
    ...Object.entries(files).filter(([p, t]) => p.endsWith(".js") && /[{,]\s*color:\s*["'](?:var\(--blue\)|#185fa5)["']/i.test(t)).map(([p]) => p),
  ].join("; "),
  "the phone's list of dimensions is as tall as the screen that shows": ({ rules }) => {
    const all = rules.filter((r) => r.sel === ".wmv-list").flatMap((r) => [...r.body.matchAll(/max-height:\s*([^;]+)/g)].map((m) => m[1].trim()));
    return all.length === 2 && all[0] === "calc(100vh - 60px)" && all[1] === "calc(100dvh - 60px)" ? "" : "found " + (all.join(", then ") || "none");
  },
};

const files = Object.fromEntries(["styles/globals.css", ...jsIn("pages"), ...jsIn("components")].map((p) => [p, read(p)]));
for (const [name, check] of Object.entries(CHECKS)) { const why = check(gather(files)); say(!why, name, why); }

const G = "styles/globals.css", NAMES = Object.keys(CHECKS);
const add = (p, s) => (f) => ({ ...f, [p]: f[p] + s });
const swap = (p, a, b) => (f) => ({ ...f, [p]: f[p].replace(a, () => b) });
const BREAKS = [
  [0, "links go back to the blue", add(G, "\na { color: var(--blue); }\n")],
  [0, "the underline loses its gold", add(G, "\na { text-decoration-color: currentColor; }\n")],
  [1, "a link in one place takes the gold", add(G, "\n.longview-claims a { color: var(--orange); }\n")],
  [1, "a link is dim while the pointer is on it", add(G, "\n.crumb a:hover { color: var(--orange); }\n")],
  [1, "a class that sits on a link takes the gold", add(G, "\n.readout-rerun { color: var(--orange); }\n")],
  [1, "a link's own background is too close to its words", add(G, "\n.dd-nav a.current { background: var(--orange); color: var(--ink-soft); }\n")],
  [1, "the label inside a link takes the gold", add(G, "\n.longview-sort .role { color: var(--orange); }\n")],
  [1, "a page's own styles dim a link", swap("pages/taxonomy.js", /\.tx-link \{([^}]*?)color: var\(--[\w-]+\)/, ".tx-link { color: var(--orange)")],
  [1, "a colour it cannot read", add(G, "\n.crumb a { color: rebeccapurple; }\n")],
  [2, "a part it names is gone from the styles", swap(G, /\.pill\.live \{/, ".pill.alive {")],
  [3, "a word that is no link takes the blue", add(G, "\n.fn-function-label { color: var(--blue); }\n")],
  [3, "the blue comes in on an element's own style", add("components/Layout.js", "\nconst X = <p style={{ color: \"var(--blue)\" }} />;\n")],
  [4, "the list goes back to the taller measure", swap(G, " max-height: calc(100dvh - 60px);", "")],
  [4, "older browsers lose theirs", swap(G, " max-height: calc(100vh - 60px);", "")],
];
for (const [i, what, how] of BREAKS) {
  const broken = how(files);
  const changed = Object.keys(files).some((p) => broken[p] !== files[p]);
  say(changed && !!CHECKS[NAMES[i]](gather(broken)), "broken on purpose, and caught: " + what, changed ? "" : "the break changed nothing");
}
console.log(bad ? "LINKS SELF-TEST FAILED" : "LINKS SELF-TEST PASSED");
process.exit(bad);
