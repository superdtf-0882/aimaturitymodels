#!/usr/bin/env node
// Self-test for the browser tab icon (OKF-TOGAF#290, de minimis on the owner's word of 2026-12-22): the "ai"
// inside the open bracket, from the owner's logo, in cream on an orange tile. The owner picked that version
// from three shown at tab size on light and dark tabs.
//
// Both colours are the site's own, read here from styles/globals.css (--orange and --vp004-fill), so a change
// to either fails here until the icon is drawn again. An icon file cannot read a style sheet itself.
//
// Three files: icon.svg for browsers that take one, favicon.ico for those that do not and for a page with no
// link of its own, and apple-touch-icon.png for a phone's home screen, square because the phone rounds it.
//
// Offline. With --built, every built page as well. Exit 1 on a failing case.
"use strict";

const fs = require("fs");
const path = require("path");

let bad = 0;
const say = (ok, name, shown) => {
  console.log("  " + (ok ? "PASS" : "FAIL") + "  " + name.padEnd(66) + (shown || ""));
  if (!ok) bad = 1;
};
const root = path.join(__dirname, "..");
const bytes = (p) => { try { return fs.readFileSync(path.join(root, p)); } catch { return Buffer.alloc(0); } };
const read = (p) => bytes(p).toString("utf8").replace(/\r\n/g, "\n");
const LINKS = [
  '<link rel="icon" href="/favicon.ico" sizes="48x48" />',
  '<link rel="icon" href="/icon.svg" type="image/svg+xml" />',
  '<link rel="apple-touch-icon" href="/apple-touch-icon.png" />',
];

console.log("--- the drawing ---");
const css = read("styles/globals.css");
const colour = (name) => ((css.match(new RegExp("\\n\\s*" + name + ":\\s*(#[0-9a-fA-F]{6});")) || [])[1] || "").toLowerCase();
const orange = colour("--orange"), cream = colour("--vp004-fill");
const svg = read("public/icon.svg");
const tile = ((svg.match(/<rect\b[^>]*\brx="[^"]*"[^>]*\bfill="([^"]+)"/) || [])[1] || "").toLowerCase();
const mark = ((svg.match(/<g fill="([^"]+)"/) || [])[1] || "").toLowerCase();
say(!!orange && tile === orange, "the tile is the site's own --orange", (tile || "none") + " against " + orange);
say(!!cream && mark === cream, "the mark is the site's own --vp004-fill, cream", (mark || "none") + " against " + cream);
say(new Set((svg.match(/#[0-9a-fA-F]{3,8}/g) || []).map((c) => c.toLowerCase())).size === 2, "and no other colour is used");
const box = ((svg.match(/viewBox="([^"]+)"/) || [])[1] || "").split(" ").map(Number);
say(box.length === 4 && box[2] > 0 && box[2] === box[3], "it is square", box.join(" "));
say(svg.length > 0 && !/<text|<image|<script|href=/.test(svg), "drawn as shapes: no font, picture, script or link inside");

console.log("--- the other two files ---");
const ico = bytes("public/favicon.ico");
const sizes = ico.length > 6 && ico.readUInt16LE(2) === 1 ? Array.from({ length: ico.readUInt16LE(4) }, (_, i) => ico[6 + 16 * i]) : [];
say([16, 32, 48].every((n) => sizes.includes(n)), "favicon.ico holds 16, 32 and 48 pixels", sizes.join(", ") || "none");
const png = bytes("public/apple-touch-icon.png");
const isPng = png.length > 24 && png.slice(1, 4).toString() === "PNG";
say(isPng && png.readUInt32BE(16) === 180 && png.readUInt32BE(20) === 180, "apple-touch-icon.png is 180 by 180", isPng ? png.readUInt32BE(16) + " x " + png.readUInt32BE(20) : "none");

console.log("--- the shared layout ---");
const head = (read("components/Layout.js").match(/<Head>[\s\S]*?<\/Head>/) || [""])[0];
for (const l of LINKS) say(head.includes(l), "its head carries " + (l.match(/href="([^"]+)"/) || [])[1]);

if (process.argv.includes("--built")) {
  console.log("--- the built pages ---");
  const dir = path.join(root, ".next/server/pages");
  const pages = [];
  const walk = (d) => { for (const e of fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }) : []) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (e.name.endsWith(".html") && e.name !== "500.html") pages.push(p); } };
  walk(dir);
  // Next marks each tag it puts in the head; the mark is not part of the link.
  const want = LINKS.map((l) => l.replace(" />", "/>"));
  const without = pages.filter((p) => { const h = fs.readFileSync(p, "utf8").replace(/ data-next-head=""/g, ""); return !want.every((l) => h.split(l).length === 2); });
  say(pages.length >= 50 && without.length === 0, "every built page carries all three, once each", pages.length + " pages" + (without.length ? "; without: " + without.slice(0, 3).map((p) => path.relative(dir, p)).join(", ") : ""));
}

console.log(bad ? "TAB ICON SELF-TEST FAIL" : "TAB ICON SELF-TEST PASS");
process.exit(bad);
