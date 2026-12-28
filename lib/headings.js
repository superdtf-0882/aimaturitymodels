// One main heading on every page (OKF-TOGAF#308). Two texts are shown whole, and each brings a title of its own at
// the wrong level. Here that one heading changes level as the page is made; the text it came from does not.
// scripts/main-heading-self-test.js holds both.
"use strict";

// A deep-dive text opens with its title as a second-level heading: that title is the page's main heading. A text
// that opens some other way would leave the page with none, so it stops the build.
function titleAsMain(html) {
  const m = String(html).match(/^<h2>([^\n]*?)<\/h2>/);
  if (!m) throw new Error("a deep-dive text does not open with its title: " + String(html).slice(0, 60));
  return "<h1>" + m[1] + "</h1>" + html.slice(m[0].length);
}

// A readout printed on a page that has its own main heading: the readout's title goes under it.
function titleUnder(html) {
  return String(html).replace(/^<h1>([^\n]*?)<\/h1>/, (_, t) => '<h2 class="readout-title">' + t + "</h2>");
}

module.exports = { titleAsMain, titleUnder };
