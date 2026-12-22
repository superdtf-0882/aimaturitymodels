#!/usr/bin/env node
// Self-test for link previews (OKF-TOGAF#294, de minimis on the owner's word of 2026-12-22): a link to this site
// shared on LinkedIn, in Slack or in a message shows a title, a line and a picture.
//
// The title and the line are each page's own search copy, taken from lib/seo.js by the shared layout, so they
// are not written twice. The built check fails if a page's preview and its search copy differ.
//
// The picture is one for the whole site: the owner's logo in cream on the site's dark background, with its
// address and an orange rule. The owner picked it from three. It is drawn by a script kept in the OKF TOGAF
// corpus (briefs/2026-10-01-svm-tranche-3/k1571/draw.py), in the palette of C-007; if a colour there or the
// logo changes, draw it again. This test reads its size and not its colours.
//
// Offline. With --built, every built page as well. Exit 1 on a failing case.
//
// HOW IT CAN BE CROSSED (RULE-10): it runs in `prebuild`; `npm run build:local` skips it. What a service shows
// is the service's choice, and one may keep an old preview; neither is read here.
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
const seo = require("../lib/seo");
const PICTURE = seo.PREVIEW || {};

console.log("--- the picture ---");
const file = String(PICTURE.path || "");
const png = file ? (() => { try { return fs.readFileSync(path.join(root, "public", file)); } catch { return Buffer.alloc(0); } })() : Buffer.alloc(0);
const size = png.length > 24 && png.slice(1, 4).toString() === "PNG" ? [png.readUInt32BE(16), png.readUInt32BE(20)] : [0, 0];
say(size[0] === 1200 && size[1] === 630, "it is 1200 by 630, the shape a large preview shows", size.join(" x "));
say(size[0] > 0 && size[0] === PICTURE.width && size[1] === PICTURE.height, "the size the tags give is its own");
say(png.length > 0 && png.length < 300000, "it is small enough to load quickly", png.length + " bytes");
say(String(PICTURE.alt || "").length > 10, "it has words for someone who can't see it", PICTURE.alt);

console.log("--- the shared layout ---");
const head = (read("components/Layout.js").match(/<Head>[\s\S]*?<\/Head>/) || [""])[0];
say(/<title>\{pageTitle\}<\/title>/.test(head) && /property="og:title" content=\{pageTitle\}/.test(head), "the preview's title is the page's own title");
say(["name=\"description\"", "property=\"og:description\""].every((k) => head.includes("<meta " + k + " content={seo ? seo.description : PRACTICE_LEAD} />")), "the preview's line is the page's own description");

if (process.argv.includes("--built")) {
  console.log("--- the built pages ---");
  const dir = path.join(root, ".next/server/pages");
  const pages = [];
  const walk = (d) => { for (const e of fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }) : []) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (e.name.endsWith(".html") && e.name !== "500.html") pages.push(p); } };
  walk(dir);
  const all = (h, re) => [...h.matchAll(re)].map((m) => m[1]);
  const wrong = [];
  for (const p of pages) {
    // Next marks each tag it puts in the head; the mark is not part of the tag.
    const h = fs.readFileSync(p, "utf8").replace(/ data-next-head=""/g, ""), rel = path.relative(dir, p);
    const og = (k) => all(h, new RegExp('<meta property="og:' + k + '" content="([^"]*)"', "g"));
    const one = (got, want) => got.length === 1 && got[0] === want;
    const canonical = all(h, /<link rel="canonical" href="([^"]*)"/g);
    // A title is escaped as text and a tag's content as an attribute; read both back to the same words.
    const words = (s) => String(s).replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
    const ok = one(og("title").map(words), words(all(h, /<title>([^<]*)<\/title>/g)[0])) && one(og("description"), all(h, /<meta name="description" content="([^"]*)"/g)[0])
      && one(og("image"), seo.ORIGIN + file) && one(og("image:width"), "1200") && one(og("image:height"), "630") && one(og("image:alt"), PICTURE.alt)
      && one(og("type"), "website") && one(og("site_name"), "AI-Native Maturity Models")
      && one(all(h, /<meta name="twitter:card" content="([^"]*)"/g), "summary_large_image")
      && (canonical.length ? one(og("url"), canonical[0]) : rel === "404.html" && og("url").length === 0);
    if (!ok) wrong.push(rel);
  }
  say(pages.length >= 50 && wrong.length === 0, "every built page has the tags, once, matching its own search copy", pages.length + " pages" + (wrong.length ? "; not: " + wrong.slice(0, 3).join(", ") : ""));
}

console.log(bad ? "LINK PREVIEW SELF-TEST FAIL" : "LINK PREVIEW SELF-TEST PASS");
process.exit(bad);
