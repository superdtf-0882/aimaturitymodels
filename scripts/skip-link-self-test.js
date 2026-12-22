#!/usr/bin/env node
// Self-test for the "Skip to content" link (OKF-TOGAF#292, de minimis on the owner's word of 2026-12-22):
// someone who uses a keyboard or a screen reader reaches what a page says without going through the side
// menu's links each time.
//
// THE ADDRESS IS LEFT ALONE. This site keeps in-page state after the # (lib/address-state.js,
// OKF-TOGAF#130), an assessment's grades among it. A plain "#main-content" link would write over that. So
// the link moves the focus itself and stops the browser following the address; the address in the link is
// there for a page whose script has not loaded.
//
// Offline: the layout, the style and its contrast, and the click itself, run here on a stand-in page. With
// --built, every built page as well. Exit 1 on a failing case.
//
// HOW IT CAN BE CROSSED (RULE-10): it runs in `prebuild`; `npm run build:local` skips it. It reads what the
// link is and does. Whether it feels right by keyboard is tried in a browser, not here.
"use strict";

const fs = require("fs");
const path = require("path");

let bad = 0;
const say = (ok, name, shown) => {
  console.log("  " + (ok ? "PASS" : "FAIL") + "  " + name.padEnd(70) + (shown || ""));
  if (!ok) bad = 1;
};
const root = path.join(__dirname, "..");
const read = (p) => { try { return fs.readFileSync(path.join(root, p), "utf8").replace(/\r\n/g, "\n"); } catch { return ""; } };

console.log("--- the shared layout ---");
const layout = read("components/Layout.js");
const body = layout.slice(layout.indexOf("</Head>"));
const first = (body.match(/<(a|Link|button|input|select|textarea)\b/) || { index: -1 }).index;
const link = first < 0 ? "" : (body.slice(first).match(/^<a className="skip-link" href="#main-content" onClick=\{skipToContent\}>([^<]*)<\/a>/) || [])[1] || "";
say(link === "Skip to content", "the first link in the layout is \"Skip to content\"", link || "none");
say(/<main id="main-content" tabIndex=\{-1\} className=/.test(body), "the main content has the id it names, and can take the focus");

console.log("--- the click ---");
{
  let skip = null;
  try { skip = require("../lib/skip-to-content").skipToContent; } catch { /* reported below */ }
  const calls = [];
  const main = { focus: (o) => calls.push("focus " + JSON.stringify(o || {})), scrollIntoView: () => calls.push("scroll") };
  const event = (found) => ({ preventDefault: () => calls.push("stop"), currentTarget: { ownerDocument: { getElementById: (id) => (found && id === "main-content" ? main : null) } } });
  if (skip) skip(event(true));
  say(calls.join(", ") === 'stop, focus {"preventScroll":true}, scroll', "it stops the address changing, moves the focus, and scrolls there", calls.join(", ") || "no lib/skip-to-content.js");
  calls.length = 0;
  if (skip) skip(event(false));
  say(!!skip && calls.length === 0, "with no main content to go to, the browser follows the link as usual");
  say(!!skip && !/history|location|hash/.test(skip.toString()), "it never writes the address, where an assessment keeps its grades");
}

console.log("--- how it looks ---");
{
  const css = read("styles/globals.css");
  const colour = (name) => ((css.match(new RegExp("\\n\\s*" + name + ":\\s*(#[0-9a-fA-F]{6});")) || [])[1] || "#000000");
  const rule = (css.match(/\n\.skip-link \{([^}]*)\}/) || [])[1] || "";
  const focus = (css.match(/\n\.skip-link:focus \{([^}]*)\}/) || [])[1] || "";
  say(/transform: translateY\(-\d+%\)/.test(rule) && /transform: none/.test(focus), "out of sight until it is reached, then shown");
  say(!!rule && !/display: none|visibility: hidden/.test(rule), "never hidden from the keyboard or a screen reader");
  const bg = (rule.match(/background: var\((--[a-z0-9-]+)\)/) || [])[1], fg = (rule.match(/[^-]color: var\((--[a-z0-9-]+)\)/) || [])[1];
  const lum = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((s, c, i) => s + c * [0.2126, 0.7152, 0.0722][i], 0);
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const r = bg && fg ? ratio(colour(bg), colour(fg)) : 0;
  say(r >= 4.5, "its colours are the palette's, at 4.5 to 1 or better", bg && fg ? fg + " on " + bg + ", " + r.toFixed(2) + " to 1" : "none");
}

if (process.argv.includes("--built")) {
  console.log("--- the built pages ---");
  const dir = path.join(root, ".next/server/pages");
  const pages = [];
  const walk = (d) => { for (const e of fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }) : []) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (e.name.endsWith(".html") && e.name !== "500.html") pages.push(p); } };
  walk(dir);
  const wrong = pages.filter((p) => {
    const h = fs.readFileSync(p, "utf8"), b = h.slice(h.indexOf("<body"));
    const one = b.match(/<(a|button|input|select|textarea)\b[^>]*>[^<]*/);
    return !one || one[0] !== '<a class="skip-link" href="#main-content">Skip to content' || b.split('id="main-content"').length !== 2 || !/<main id="main-content" tabindex="-1"/i.test(b);
  });
  say(pages.length >= 50 && wrong.length === 0, "on every built page it comes first, and the content it names is there once", pages.length + " pages" + (wrong.length ? "; not on: " + wrong.slice(0, 3).map((p) => path.relative(dir, p)).join(", ") : ""));
}

console.log(bad ? "SKIP LINK SELF-TEST FAIL" : "SKIP LINK SELF-TEST PASS");
process.exit(bad);
