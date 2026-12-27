#!/usr/bin/env node
// Self-test for the phone menu (OKF-TOGAF#295): on a phone, every page opens with its own heading, and the menu is
// one tap away behind one button. Above 760px the menu is as it was.
//
// HOW IT IS BUILT, since the checks below follow from it: one copy of the menu's links (OKF-TOGAF#129), which the
// browser's own popover opens and closes from the button. No script is needed for that, and the browser tells
// assistive technology whether the menu is open. A browser without popovers shows the menu open and no button.
// The one script closes the menu when a link in it is followed (lib/phone-menu.js).
//
// Each check is also run on a copy with that one thing broken, and must catch it there. A break that changes
// nothing, or that the real files already have, is a failure too. Offline; with --built, every built page as well.
// Exit 1 on a failing case.
//
// HOW IT CAN BE CROSSED (RULE-10): it runs in `prebuild`; `npm run build:local` skips it. It reads the layout and
// the styles and opens no browser, so where the heading lands on a phone is measured in one, not here. It weighs
// the rules written for the menu, its button and its list by name; a rule that reaches them another way gets by.
"use strict";

const fs = require("fs");
const path = require("path");

let bad = 0;
const say = (ok, name, shown) => {
  console.log("  " + (ok ? "PASS" : "FAIL") + "  " + name.padEnd(74) + (shown || ""));
  if (!ok) bad = 1;
};
const root = path.join(__dirname, "..");
const read = (p) => { try { return fs.readFileSync(path.join(root, p), "utf8").replace(/\r\n/g, "\n"); } catch { return ""; } };

const LINKS = ["/models AI-Native Maturity Models", "/assessments Maturity Model Assessments", "/functionmodels Function Models", "/strata Strata",
  "/eaokf Enterprise Architecture OKF", "/vellum Vellum &amp; Seminum", "/taxonomy AI Architecture Taxonomy"];
const POPOVERS = "@supports selector(:popover-open)";
const TAPS = "body:has(.rail nav:popover-open) :is(main, .rail-title, .ai-feed-badge) { pointer-events: none; }";

// The styles as a list of { sel, body, when }, `when` being the @media and @supports conditions around the rule.
function rulesOf(css) {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const out = [], when = [];
  let from = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === ";" && !when.some((w) => w === null)) from = i + 1;
    if (text[i] === "{") {
      const head = text.slice(from, i).trim();
      if (/^@(media|supports)/.test(head)) { when.push(head); from = i + 1; continue; }
      const end = text.indexOf("}", i);
      if (!head.startsWith("@")) for (const sel of head.split(/,(?![^(]*\))/)) out.push({ sel: sel.trim(), body: text.slice(i + 1, end), when: [...when] });
      if (head.startsWith("@")) { let depth = 1, j = i + 1; while (depth && j < text.length) { if (text[j] === "{") depth++; if (text[j] === "}") depth--; j++; } i = j - 1; } else i = end;
      from = i + 1;
    } else if (text[i] === "}") { when.pop(); from = i + 1; }
  }
  return out;
}
// Does a rule apply at this width, in a browser with or without popovers? A condition this does not know: no.
const applies = (r, width, popovers) => r.when.every((w) => {
  if (w === POPOVERS) return popovers;
  const m = w.match(/^@media \((max|min)-width: (\d+)px\)$/);
  return m ? (m[1] === "max" ? width <= +m[2] : width >= +m[2]) : false;
});
// What a property ends up as for a set of selectors, the last named being the strongest.
const value = (rules, sels, prop, width, popovers) => {
  let got = null, rank = -1;
  for (const r of rules) {
    const at = sels.indexOf(r.sel);
    if (at < 0 || !applies(r, width, popovers)) continue;
    const m = r.body.match(new RegExp("(?:^|[;\\s])" + prop + ":\\s*([^;]+)"));
    if (!m) continue;
    const mine = at + (/!important/.test(m[1]) ? 100 : 0);
    if (mine >= rank) { got = m[1].replace("!important", "").trim(); rank = mine; }
  }
  return got;
};

const CHECKS = {
  "one menu, with the seven links it had, in their order": ({ layout }) => {
    const nav = (layout.match(/<nav[\s>][\s\S]*?<\/nav>/g) || []);
    const links = [...(nav[0] || "").matchAll(/<Link href="([^"]+)"[^>]*>([^<]+)<\/Link>/g)].map((m) => m[1] + " " + m[2]);
    return nav.length === 1 && links.join("|") === LINKS.join("|");
  },
  "one button, named Menu, that opens that menu with no script": ({ layout }) => {
    const b = layout.match(/<button\b[^>]*>[^<]*<\/button>/g) || [];
    const nav = (layout.match(/<nav\b[^>]*>/) || [""])[0];
    return b.length === 1 && b[0] === '<button type="button" className="menu-button" popovertarget="site-menu">Menu</button>'
      && / id="site-menu"/.test(nav) && / popover="auto"/.test(nav);
  },
  "the button comes before the menu, and Skip to content before both": ({ layout }) => {
    const at = ['className="skip-link"', 'className="menu-button"', "<nav"].map((s) => layout.indexOf(s));
    return at.every((n) => n >= 0) && at[0] < at[1] && at[1] < at[2];
  },
  "on a phone the menu is closed on arrival, and out of the keyboard's order": ({ rules }) =>
    [320, 375, 760].every((w) => value(rules, [".rail nav", ".rail nav:not(:popover-open)"], "display", w, true) === "none"),
  "on a phone the button shows": ({ rules }) => [320, 375, 760].every((w) => value(rules, [".menu-button"], "display", w, true) === "block"),
  "above 760px the menu shows, in the page's flow, and the button does not": ({ rules }) =>
    [761, 1280].every((w) => value(rules, [".rail nav", ".rail nav:not(:popover-open)"], "display", w, true) === "flex"
      && value(rules, [".rail nav"], "position", w, true) === "static" && value(rules, [".menu-button"], "display", w, true) === "none"),
  "above 760px none of the browser's popover look is left on it": ({ rules }) =>
    Object.entries({ inset: "auto", width: "auto", height: "auto", margin: "0", padding: "0", border: "0", overflow: "visible", color: "inherit", background: "none" })
      .every(([p, v]) => value(rules, [".rail nav"], p, 1280, true) === v),
  "a browser without popovers shows the menu open, with no dead button": ({ rules }) =>
    [375, 1280].every((w) => value(rules, [".rail nav", ".rail nav:not(:popover-open)"], "display", w, false) === "flex"
      && value(rules, [".menu-button"], "display", w, false) === "none"),
  "open, the menu lies over the page and does not push it down": ({ rules }) => value(rules, [".rail nav", ".rail nav:popover-open"], "position", 375, true) === "absolute",
  "a tap beside the open menu closes it and presses nothing under it": ({ rules }) =>
    [375, 844].every((width) => value(rules, ["body:has(.rail nav:popover-open) :is(main, .rail-title, .ai-feed-badge)"], "pointer-events", width, true) === "none"
      && value(rules, ["main", ".stage"], "pointer-events", width, true) === null),
  "a menu still open when the phone is turned is where the menu always is": ({ rules }) => {
    const at = (width, prop) => value(rules, [".rail nav", ".rail nav:popover-open"], prop, width, true);
    return at(844, "position") === "fixed" && at(844, "top") === "105px" && at(844, "left") === "18px" && at(844, "width") === "203px"
      && at(375, "position") === "absolute" && at(375, "width") === "auto";
  },
  "the site's name still keeps the Feed AI button's room": ({ rules }) => parseInt(value(rules, [".rail-title"], "padding-right", 375, true) || "0", 10) >= 80,
  "following a link closes the menu; a tap beside the links does not": ({ close, layout }) => {
    if (typeof close !== "function" || !/<nav\b[^>]* onClick=\{closeMenu\}/.test(layout)) return false;
    let n = 0;
    const event = (link, able) => ({ target: { closest: (s) => (link && s === "a" ? {} : null) }, currentTarget: able ? { hidePopover: () => { n++; } } : {} });
    try { close(event(true, true)); const one = n; close(event(false, true)); close(event(true, false)); return one === 1 && n === 1; } catch { return false; }
  },
  "closing it never writes the address, where an assessment keeps its grades": ({ close }) => typeof close === "function" && !/history|location|hash|preventDefault/.test(close.toString()),
  "this test runs in every build": ({ pkg }) => pkg.includes("node scripts/phone-menu-self-test.js"),
};

let closeMenu = null;
try { closeMenu = require("../lib/phone-menu").closeMenu; } catch { /* the cases below fail */ }
const real = { layout: read("components/Layout.js"), css: read("styles/globals.css"), pkg: read("package.json"), close: closeMenu };
const run = (name, f) => { try { return !!CHECKS[name]({ ...f, rules: rulesOf(f.css) }); } catch { return false; } };
const names = Object.keys(CHECKS);

console.log("--- the site as it is ---");
for (const n of names) say(run(n, real), n);

console.log("--- each check, on a copy with that one thing broken ---");
const swap = (key, a, b) => (f) => ({ ...f, [key]: f[key].replace(a, () => b) });
const css = (a, b) => swap("css", a, b);
const more = (rule) => (f) => ({ ...f, css: f.css + "\n" + rule + "\n" });
const BREAKS = [
  [0, "a link left out of the menu", swap("layout", '<Link href="/strata">Strata</Link>', "")],
  [0, "a second copy of the menu", swap("layout", "</aside>", '<nav><Link href="/models">AI-Native Maturity Models</Link></nav></aside>')],
  [1, "a button that names no menu", swap("layout", 'popovertarget="site-menu"', 'popovertarget="menu"')],
  [1, "a menu that is no popover", swap("layout", ' popover="auto"', "")],
  [2, "the button after the menu", (f) => { const b = (f.layout.match(/ *<button type="button" className="menu-button"[^\n]*\n/) || [""])[0]; return { ...f, layout: f.layout.replace(b, "").replace("</nav>\n", "</nav>\n" + b) }; }],
  [3, "a closed menu that still shows on a phone", css(".rail nav:not(:popover-open) { display: none; }", "")],
  [3, "a menu hidden only on the narrowest phones", (f) => ({ ...f, css: f.css.replace(/(@supports selector\(:popover-open\) \{[\s\S]*?@media \(max-width: )760px/, (m, a) => a + "360px") })],
  [4, "no button on a phone", more("@media (max-width: 760px) { .menu-button { display: none; } }")],
  [5, "a menu hidden on a computer", more(".rail nav:not(:popover-open) { display: none; }")],
  [5, "a button on a computer", more("@media (min-width: 761px) { .menu-button { display: block; } }")],
  [6, "the browser's frame left round the menu", css("border: 0; overflow: visible;", "overflow: visible;")],
  [7, "the menu hidden from a browser without popovers", more("@media (max-width: 760px) { .rail nav:not(:popover-open) { display: none; } }")],
  [7, "a dead button in a browser without popovers", more("@media (max-width: 760px) { .menu-button { display: block; } }")],
  [8, "an open menu that pushes the page down", css(".rail nav:popover-open { position: absolute;", ".rail nav:popover-open {")],
  [9, "a tap that reaches the page under the open menu", css("body:has(.rail nav:popover-open) :is(main, .rail-title, .ai-feed-badge) { pointer-events: none; }", "")],
  [9, "a tap that reaches the page once the phone is turned", (f) => ({ ...f, css: f.css.replace(TAPS, "@media (max-width: 760px) { " + TAPS + " }") })],
  [9, "a page that takes no taps at all", more("main { pointer-events: none; }")],
  [10, "a turned phone's menu over the site's name", css("position: fixed; top: 105px; left: 18px; width: 203px;", "")],
  [10, "that place carried over to the phone's menu", css("left: 0; right: 0; width: auto;", "left: 0; right: 0;")],
  [11, "a name that runs under Feed AI", css(".rail-title { padding-right: 84px; }", "")],
  [12, "a menu left open after a link", (f) => ({ ...f, close: () => {} })],
  [12, "a menu that closes on any tap", (f) => ({ ...f, close: (e) => { if (e.currentTarget.hidePopover) e.currentTarget.hidePopover(); } })],
  [12, "an error where there are no popovers", (f) => ({ ...f, close: (e) => { if (e.target.closest("a")) e.currentTarget.hidePopover(); } })],
  [13, "a close that writes the address", (f) => ({ ...f, close: (e) => { if (e.target.closest("a")) location.hash = ""; } })],
  [14, "a build that skips this test", swap("pkg", " && node scripts/phone-menu-self-test.js", "")],
];
for (const [i, what, f] of BREAKS) {
  const broken = f(real);
  const changed = ["layout", "css", "pkg", "close"].some((k) => broken[k] !== real[k]);
  const was = run(names[i], real), now = run(names[i], broken);
  say(changed && was && !now, "caught: " + what, !changed ? "the break changed nothing" : !was ? "the site has this fault already" : now ? "not caught" : "");
}
say(names.every((_, i) => BREAKS.some((b) => b[0] === i)), "every check above has a break of its own");

if (process.argv.includes("--built")) {
  console.log("--- the built pages ---");
  const dir = path.join(root, ".next", "server", "pages");
  const walk = (d) => (fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }) : []).flatMap((e) =>
    e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith(".html") && e.name !== "500.html" ? [path.join(d, e.name)] : []);
  const pages = walk(dir);
  const miss = pages.filter((p) => {
    const h = fs.readFileSync(p, "utf8");
    return h.split('<button type="button" class="menu-button" popovertarget="site-menu">Menu</button>').length !== 2
      || h.split('<nav id="site-menu" popover="auto">').length !== 2;
  });
  say(pages.length >= 50 && miss.length === 0, "every built page has the button once and the menu once", pages.length + " pages" + (miss.length ? "; not on: " + miss.slice(0, 3).map((p) => path.relative(dir, p)).join(", ") : ""));
}

console.log(bad ? "PHONE MENU SELF-TEST FAIL" : "PHONE MENU SELF-TEST PASS");
process.exit(bad);
