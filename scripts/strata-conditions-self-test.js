#!/usr/bin/env node
// Self-test for the five conditions on /strata/ (OKF-TOGAF#293, de minimis on the owner's word of 2026-12-22).
// The home page's sixth answer names five conditions an act must meet before it goes ahead and sends people to
// /strata/ for more. That page didn't state them.
//
// The words are drawn from SPEC-STRATA, "The governance plane, defined", in the OKF TOGAF corpus, and approved
// by the owner; WORDS below holds them, so a change to one goes back to the owner. They live once, in
// lib/strataData.js, and the page and the files AI assistants read both take them from there.
//
// Offline. With --built, the built pages and files as well. Exit 1 on a failing case.
//
// HOW IT CAN BE CROSSED (RULE-10): it runs in `prebuild`; `npm run build:local` skips it. It holds the wording,
// not whether the wording says what SPEC-STRATA means.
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
const ID = "when-an-act-may-go-ahead";
const WORDS = [
  "When an act may go ahead",
  "The eight layers, read as one, form a governance plane. A consequential act is let through only when five conditions hold:",
  "Authorized. The actor’s role permits this kind of act, on this system, at the moment of acting.",
  "Bounded. The act stays within what that authorization covers.",
  "Attributable. The act names who is acting, and the system has established that it’s them.",
  "Observable. The act leaves a record of who acted, under what authority, within what limits, and with what result.",
  "Resolved to intent. The act, or the work it belongs to, traces back to an Intent.",
  "The system that admits the act establishes these, not the actor. Permission is checked when the act happens, so one withdrawn after the plan was made is not used. The same five apply to a person and to an AI agent.",
];

console.log("--- the words, in their one place ---");
const C = require("../lib/strataData").STRATA_CONDITIONS || { items: [] };
const flat = [C.title, C.lead, ...C.items.map((i) => i.name + ". " + i.text), C.after];
say(flat.length === WORDS.length && flat.every((t, i) => t === WORDS[i]), "the section reads as the owner approved it", flat.length === WORDS.length ? "" : flat.length + " parts of " + WORDS.length);
say(C.id === ID, "it has its own anchor", C.id || "none");

console.log("--- the home page's sixth answer ---");
const { HOME_ANSWERS } = require("../lib/home");
const six = HOME_ANSWERS.find((a) => a.id === "govern-ai-agents") || {};
say(six.href === "/strata/#" + ID, "its link goes to the section", six.href);
// The answer's own words for the five, in its order; the section keeps the order.
const said = ["authorized", "within that authorization", "attributable", "observable", "resolve to the intent"].map((w) => String(six.a).indexOf(w));
say(said.every((at, i) => at > 0 && (i === 0 || at > said[i - 1])) && C.items.map((i) => i.name).join(", ") === "Authorized, Bounded, Attributable, Observable, Resolved to intent", "the section takes the five in the answer's order", C.items.map((i) => i.name).join(", ") || "none");

if (process.argv.includes("--built")) {
  console.log("--- the built pages and files ---");
  const plain = (h) => h.replace(/<!-- -->/g, "").replace(/<[^>]+>/g, " ").replace(/&#x27;|&rsquo;/g, "’").replace(/&amp;/g, "&").replace(/\s+/g, " ").replace(/ ([.,:])/g, "$1");
  const page = read(".next/server/pages/strata.html");
  const at = page.indexOf('<h2 id="' + ID + '"');
  const section = at < 0 ? "" : plain(page.slice(at, page.indexOf("<h2", at + 4))).trim();
  say(section === WORDS.join(" "), "the built Strata page carries the section, whole", section ? section.length + " characters" : "none");
  say(page.lastIndexOf("<h2", at - 1) === page.indexOf("<h2>Authority crosses the strata</h2>") && at > 0, "straight after \"Authority crosses the strata\"");
  say(read(".next/server/pages/index.html").split('href="/strata/#' + ID + '"').length === 2, "the built home page links to it, once");
  const md = (f) => read(f).replace(/\*\*/g, "").replace(/\s+/g, " ");
  for (const f of ["public/strata.md", "public/llms-full.txt", "public/ai/full-context.md"]) say(WORDS.every((w) => md(f).includes(w)), f + " carries it");
}

console.log(bad ? "STRATA CONDITIONS SELF-TEST FAIL" : "STRATA CONDITIONS SELF-TEST PASS");
process.exit(bad);
