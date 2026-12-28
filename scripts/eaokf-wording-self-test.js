#!/usr/bin/env node
// Self-test for the page at /eaokf/, which explains the whole architecture (OKF-TOGAF#313, on
// the owner's line on 1670-CC of OKF TOGAF briefs/2026-10-01-svm-tranche-3/; before it,
// OKF-TOGAF#158 and 160-CC, when the page was about the record format alone).
//
// It holds the page to the words the owner approved, whole, by their fingerprint; the opening
// to the definition approved for the home page (lib/seo.js), read and never typed again; the
// format's paragraph to the owner's introduction (lib/intros.js), word for word; one name
// for the page in the menu, the path at the top, the search listing and the files for AI
// readers; and every link that means the format to its section of the page.
//
// Offline. --built also reads the built page and the AI-reader files. Exit 1 on a failing case.
//
// WHAT IT CAN'T SEE (RULE-10): whether a statement on the page is still true of the practice.
// A change of the approved words fails here until the owner approves the new ones and the
// fingerprint below is changed with them.
"use strict";

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const ROOT = path.join(__dirname, "..");
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8").replace(/\r\n/g, "\n");
let bad = 0;
const say = (ok, name, shown) => {
  console.log("  " + (ok ? "PASS" : "FAIL") + "  " + name + (shown ? "  " + shown : ""));
  if (!ok) bad = 1;
};

const NAME = "AI-Native Enterprise Operating Architecture";
const SECTION = "the-record-format";
const TO_SECTION = "/eaokf/#" + SECTION;
// The approved words: d1059/architecture-page-words-with-dt2-changes.md.txt, filed there.
const APPROVED = "e23eb06fc19abe86910dab2e4ef643a2";

const { PRACTICE_INTRO } = require("../lib/intros");
const { HOME_DEFINITION, PAGES } = require("../lib/seo");
const content = require("../lib/eaokfContent");
const whole = "# " + content.PAGE_NAME + "\n\n" + (content.pageMarkdown ? content.pageMarkdown() : "") + "\n";

console.log("--- the words ---");
say(crypto.createHash("md5").update(whole, "utf8").digest("hex") === APPROVED, "the page's words are the ones the owner approved, whole");
say(content.PAGE_NAME === NAME, "the page's name", String(content.PAGE_NAME));
say(whole.startsWith("# " + NAME + "\n\n" + HOME_DEFINITION + "\n"), "it opens with the home page's definition");
const src = read("lib/eaokfContent.js");
say(!src.includes(HOME_DEFINITION.slice(0, 60)) && /HOME_DEFINITION/.test(src), "the definition is read from lib/seo.js, not typed again");
const HEAD = "**EA OKF — How is the architecture made machine-navigable?**\n";
const at = PRACTICE_INTRO.indexOf(HEAD);
const para = at < 0 ? "" : PRACTICE_INTRO.slice(at + HEAD.length).split("\n")[0].trim();
say(para.startsWith("The machine-readable representation contract for the architecture corpus."), "the introduction carries its EA OKF paragraph");
say(content.EAOKF_INTRO === para && whole.includes("\n\n" + para + "\n\n"), "the format's section holds that paragraph, word for word");
say(!/^## (A corpus, not a wiki|What it actually holds)$/m.test(whole), "the two old headings are gone");
for (const phrase of ["the schema this family is written in", "governed schema every model", "the ground they all stand on", "using exactly this schema underneath", "an Ontology, Lexicon, and Taxonomy"]) {
  say(!whole.includes(phrase), "gone: \"" + phrase + "\"");
}

console.log("--- one name ---");
const layout = read("components/Layout.js");
say(layout.includes('<Link href="/eaokf" className="nav-secondary">' + NAME + "</Link>"), "the menu");
const page = read("pages/eaokf.js");
say(/title=\{PAGE_NAME\}/.test(page) && /aimaturitymodels\.com \/ \{PAGE_NAME\}/.test(page) && /<h1>\{PAGE_NAME\}<\/h1>/.test(page), "the page's title, the path at its top and its main heading");
say(PAGES["/eaokf/"].title === NAME + ", Explained", "the search title", PAGES["/eaokf/"].title);
say(PAGES["/eaokf/"].description === "What an AI-native enterprise operating architecture is made of, and how it works: the governed record, Strata, the models and the Strategic Value Matrix.", "the search description");
const map = read("lib/aiMap.js");
const digest = read("lib/aiDigestCore.js");
say(!/OKF\s+explainer|\[EA OKF map\]|# EA OKF — map/.test(map + digest + read("pages/ai.js")), "no AI-reader file or page calls the page by its old name");

console.log("--- the links ---");
const FORMAT_LINKS = { "lib/home.js": 2, "lib/longview.js": 2, "pages/vellum.js": 1 };
for (const [f, n] of Object.entries(FORMAT_LINKS)) {
  const got = read(f).split('"' + TO_SECTION + '"').length - 1;
  say(got === n, f + ": " + n + " link(s) that mean the format go to its section", "found " + got);
}
const { HOME_ANSWERS } = require("../lib/home");
const def = HOME_ANSWERS.find((a) => a.a === HOME_DEFINITION);
say(def && def.cta === "See how the parts fit" && def.href === "/eaokf/", "\"See how the parts fit\" opens this page", def && def.href);

console.log("--- the layout ---");
const css = read("styles/globals.css");
say(/@media \(min-width: 761px\) and \(max-width: 1100px\) \{ \.crumb \{ padding-right: 1[5-9]\dpx; \} \}/.test(css), "on a tablet the path at the top keeps clear of the button beside it");
say(/\.architecture-body > ul, \.architecture-body > ol \{ max-width: 66ch;/.test(css) && /className="dd-body architecture-body"/.test(page), "the lists keep to the width of the paragraphs");

if (process.argv.includes("--built")) {
  console.log("--- as built ---");
  const html = [".next/server/pages/eaokf.html", "out/eaokf/index.html"].map((p) => path.join(ROOT, p)).filter((p) => fs.existsSync(p))[0];
  const t = html ? fs.readFileSync(html, "utf8") : "";
  const plain = (s) => s.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<[^>]+>/g, "").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/\s+/g, " ");
  say(new RegExp("<title[^>]*>" + NAME + ", Explained</title>").test(t), "the built page's title");
  say((t.match(/<h1[ >]/g) || []).length === 1 && plain(t).includes(NAME + HOME_DEFINITION), "one main heading, with the definition under it");
  say((t.match(new RegExp('id="' + SECTION + '"', "g")) || []).length === 1, "the format's section can be linked to, once");
  say(plain(t).includes(para), "the owner's paragraph is on the built page");
}

console.log(bad ? "EAOKF WORDING SELF-TEST FAIL" : "EAOKF WORDING SELF-TEST PASS");
process.exit(bad);
