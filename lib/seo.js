// Search copy, phase one: each page's own title and search description, its
// canonical address, and its structured data. The copy is the owner's search-copy
// doc of 2026-12-14 ("aimaturitymodels.com search copy: titles, descriptions and
// differentiator pages"), its two tables word for word, with two changes he agreed
// on 2026-12-15: the home page's definition and the assessments description say
// what the practice is for in his framing -- where an enterprise stands and the
// next most profitable investment -- with AI as the setting, not the lead.
//
// The doc's four asterisked rows and its dimension counts were written from stored
// copies; they were checked against the built pages before use (Ten, Thirteen,
// Twelve, Three and Eleven dimensions, as each Whole-Model View says).
//
// One rule from the doc holds every entry here: titles 60 characters or fewer,
// descriptions 158 or fewer, and no two pages share a description.
// scripts/seo-self-test.js checks all three, on the source and on the built pages.
//
// Plain CommonJS with no Node-only imports, so the browser bundle can carry it.
"use strict";

const ORIGIN = "https://aimaturitymodels.com";

// The definition, the owner's copy of 2026-12-22: the answer to the home page's first question
// (lib/home.js, OKF-TOGAF#288), so a search engine or an assistant can lift it whole.
const HOME_DEFINITION = "The AI-native enterprise operating architecture is an ontology-first way to run an enterprise from a machine-readable, governed record. People and AI agents work from this single source of truth. Agents parse it into an in-memory graph and traverse it in milliseconds to find and read the architecture guidance relevant to their work. Strata defines who may take consequential action, within what limits, which intent the action serves, and what evidence the system admitting the action must record. The maturity models help you assess how work operates today and identify what it would take to reach the next level of maturity. The Strategic Value Matrix helps you decide which improvements to fund by comparing their value, effort, risk, and dependencies.";

// The doc's table of existing pages. The route is as the site serves it.
const PAGES = {
  "/": {
    title: "AI-Native Enterprise Operating Architecture: Maturity Models",
    description: "An ontology-first operating architecture for the AI-native enterprise: one continuous graph that people and agents traverse, under a governance plane.",
  },
  // OKF-TOGAF#288: the argument's own page.
  "/why-this-approach/": {
    title: "Why This Approach: The Case for an AI-Native Enterprise",
    description: "Most AI advice sprinkles AI across the organization. The argument here: the benefits come only where an enterprise refactors critical work around AI.",
  },
  "/models/": {
    title: "Five AI-Native Maturity Models, One Evidence-Based Scale",
    description: "Five open maturity models for enterprise architecture, SDLC, PDLC, portfolio prioritization and product marketing, on one scale from Nascent to Telemetric.",
  },
  "/assessments/": {
    title: "AI-Native Maturity Assessments: Self-Score Five Models",
    description: "Self-score enterprise architecture, SDLC, PDLC, portfolio prioritization or product marketing: see where you stand and the most profitable next investment.",
  },
  "/strata/": {
    title: "Strata: A Graph-Enabled Governance Plane for AI Agents",
    description: "Strata is eight layers, S0 to S7, that decide what counts as governed work: a legal type, a legal location, a resolved intent and the authority to act.",
  },
  "/eaokf/": {
    title: "AI-Native Enterprise Operating Architecture, Explained",
    description: "What an AI-native enterprise operating architecture is made of, and how it works: the governed record, Strata, the models and the Strategic Value Matrix.",
  },
  "/vellum/": {
    title: "Vellum & Seminum: See and Seed a Governed Corpus",
    description: "Vellum renders a governed corpus so people can walk its records and typed edges. Seminum is a starter package of the pattern layer, in closed beta.",
  },
  "/taxonomy/": {
    title: "AI Architecture Taxonomy: Classify Any AI System",
    description: "Classify an AI system by what decides the next piece of work. Five families, a decision guide and 29 worked examples, from Amazon Rufus to Claude Code.",
  },
  "/functionmodels/": {
    title: "Function Models: PM, Product Marketing, Software Engineering",
    description: "A function model maps a business function's inputs, activities, capabilities, tools and outputs. It describes what the function is, not how mature it is.",
  },
  "/functionmodels/pm/": {
    title: "Product Management Function Model for AI-Native Teams",
    description: "What AI-native product management takes in, repeatedly does, must be good at and hands off. Product defines what and why; engineering owns how.",
  },
  "/functionmodels/productmarketing/": {
    title: "Product Marketing Function Model for AI-Native Teams",
    description: "The inputs, activities, capabilities, tools and outputs of product marketing, mapped as a governed function model.",
  },
  "/functionmodels/softwareengineering/": {
    title: "Software Engineering Function Model for AI-Native Teams",
    description: "The inputs, activities, capabilities, tools and outputs of software engineering, mapped as a governed function model. Engineering owns how.",
  },
  "/models/ea/whole-model-view/": {
    title: "AI-Native Enterprise Architecture Maturity Model",
    description: "Ten dimensions, five levels: how enterprise architecture changes when agents share the work, from architecture process to governance plane to shared language.",
  },
  "/models/sdlc/whole-model-view/": {
    title: "AI-Native SDLC Maturity Model: 13 Dimensions, 5 Levels",
    description: "Thirteen dimensions, from market discovery to feedback loop velocity, that rate how AI-native your software delivery is and the evidence each level requires.",
  },
  "/models/pdlc/whole-model-view/": {
    title: "AI-Native Product Management Maturity Model (PDLC)",
    description: "Twelve dimensions that rate AI-native product management, from market intelligence to product definition, prioritized investment and closed-loop calibration.",
  },
  "/models/prioritization/whole-model-view/": {
    title: "Portfolio Prioritization Maturity Model: 3 Dimensions",
    description: "Three dimensions that move portfolio decisions from personal advocacy to governed choices: value model coherence, decision governance, outcome calibration.",
  },
  "/models/prioritization/strategic-value-matrix/": {
    title: "Strategic Value Matrix: Rank a Portfolio by Governed Value",
    description: "The Level E reference pattern for portfolio prioritization: a ranked sample portfolio you can edit.",
  },
  "/models/productmarketing/whole-model-view/": {
    title: "AI-Native Product Marketing Maturity Model",
    description: "How messaging, proof, enablement, launch and adoption communication mature on shared market intelligence, across five levels from Nascent to Telemetric.",
  },
  "/scored/": {
    title: "This Practice, Scored: Our Own EA Maturity Results",
    description: "The practice scored itself against its own AI-Native EA Maturity Model: ten dimension scores, the evidence behind each, and the Executive Readout.",
  },
  "/ai/": {
    title: "Feed This to Your AI: The Whole Practice in One File",
    description: "One markdown digest of the maturity models, Strata, EA OKF and the function models, with instructions for how an AI assistant should apply each.",
  },
};

// The doc's templated families. `short` is the model's name where a title must fit
// in 60 characters; `name` is its name in a description.
const MODELS = {
  ea: { short: "AI-Native EA", name: "AI-native enterprise architecture" },
  sdlc: { short: "AI-Native SDLC", name: "AI-native SDLC" },
  pdlc: { short: "AI-Native PDLC", name: "AI-native product management (PDLC)" },
  prioritization: { short: "Prioritization", name: "portfolio prioritization" },
  productmarketing: { short: "Product Marketing", name: "AI-native product marketing" },
};
// The deep dives' "{SDLC or Product Management}". A dimension's name can be long,
// so its title takes the first of these that keeps it to 60 characters. The
// description names the model too: SDLC and PDLC share five dimension names (the
// first three, requirements management and feedback loop velocity), and no two
// pages may share a description. Prioritization's model is
// not named AI-native on the site, so its deep dives say only its own name.
const DEEP_DIVE = {
  sdlc: { suffixes: ["AI-Native SDLC Maturity", "AI-Native SDLC", "SDLC"], name: "AI-native SDLC" },
  pdlc: { suffixes: ["AI-Native Product Management Maturity", "AI-Native PDLC Maturity", "AI-Native PDLC", "PDLC"], name: "AI-native product management" },
  prioritization: { suffixes: ["Portfolio Prioritization Maturity", "Prioritization Maturity", "Prioritization"], name: "portfolio prioritization" },
};

const numberWord = (n) => ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen"][n] || String(n);

// A route's title and description. `vars` carries what a templated page knows and
// the route does not: an assessment's dimension count, a deep dive's dimension name.
// Null for a page with no search copy (the 404 page).
function seoFor(route, vars) {
  const r = route || "/";
  if (PAGES[r]) return PAGES[r];
  const v = vars || {};
  let m = r.match(/^\/models\/([a-z]+)\/assessment\/$/);
  if (m && MODELS[m[1]] && v.n) {
    const { short, name } = MODELS[m[1]];
    return {
      title: `${short} Maturity Assessment: Self-Score ${v.n} Dimensions`,
      description: `Rate your organization on the ${numberWord(v.n)} dimensions of the ${name} maturity model and download a summary of where you stand.`,
    };
  }
  m = r.match(/^\/models\/([a-z]+)\/executivereadout\/$/);
  if (m && MODELS[m[1]]) {
    const { short, name } = MODELS[m[1]];
    return {
      title: `${short} Executive Readout: What Your Scores Mean`,
      description: `A plain-language reading of your ${name} maturity scores: strengths, constraints and the next investments to make.`,
    };
  }
  m = r.match(/^\/models\/([a-z]+)\/deep-dive\/d\d+\/$/);
  if (m && DEEP_DIVE[m[1]] && v.dimension) {
    const { suffixes, name } = DEEP_DIVE[m[1]];
    const titles = suffixes.map((x) => `${v.dimension}: ${x}`);
    return {
      title: titles.find((t) => t.length <= 60) || titles[titles.length - 1],
      description: `What ${v.dimension} looks like in ${name}, from Nascent to Telemetric, and the evidence that proves each level.`,
    };
  }
  return null;
}

// Structured data. The author, on every page that carries any.
const PERSON = { "@type": "Person", name: "David Facer", url: "https://davidfacer.com" };

// Long pages carry Article with its dates. datePublished is the day each page's
// source first landed in this repository (its git history). dateModified is on
// the site's own pages only, the day their content last changed, from
// lib/page-dates.json (scripts/page-dates.js keeps it and refuses a build whose content no longer matches).
// A page fed from a model repository at build time carries none: this repository
// can't say when that content changed (the owner's choice of 12/15/2026).
const PAGE_DATES = require("./page-dates.json");
const PUBLISHED = [
  [/^\/strata\/$/, "2026-07-24"],
  [/^\/why-this-approach\/$/, "2026-12-22"],
  [/^\/eaokf\/$/, "2026-07-24"],
  [/^\/taxonomy\/$/, "2026-10-15"],
  [/^\/scored\/$/, "2026-10-13"],
  [/^\/ai\/$/, "2026-07-27"],
  [/^\/functionmodels\/(pm|productmarketing|softwareengineering)\/$/, "2026-07-29"],
  [/^\/models\/sdlc\/(whole-model-view|deep-dive\/d\d+)\/$/, "2026-07-24"],
  [/^\/models\/pdlc\/(whole-model-view|deep-dive\/d\d+)\/$/, "2026-07-28"],
  [/^\/models\/prioritization\/(whole-model-view|deep-dive\/d\d+)\/$/, "2026-07-28"],
  [/^\/models\/ea\/whole-model-view\/$/, "2026-09-12"],
  [/^\/models\/productmarketing\/whole-model-view\/$/, "2026-10-16"],
  [/^\/models\/prioritization\/strategic-value-matrix\/$/, "2026-09-30"],
];

function structuredData(route, seo) {
  const modified = PAGE_DATES[route] && PAGE_DATES[route].date;
  const url = ORIGIN + route;
  if (route === "/") {
    return [
      { "@context": "https://schema.org", "@type": "WebSite", name: "AI-Native Maturity Models", url, description: seo.description, author: PERSON, publisher: PERSON, inLanguage: "en" },
      { "@context": "https://schema.org", ...PERSON },
    ];
  }
  const hit = PUBLISHED.find(([re]) => re.test(route));
  if (!hit || !seo) return [];
  const article = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: seo.title,
    description: seo.description,
    url,
    mainEntityOfPage: url,
    author: PERSON,
    publisher: PERSON,
    datePublished: hit[1],
    isPartOf: { "@type": "WebSite", name: "AI-Native Maturity Models", url: ORIGIN + "/" },
  };
  if (modified) article.dateModified = modified;
  return [article];
}

// The picture a shared link shows, one for the whole site (OKF-TOGAF#294). The title and the line beside it are
// each page's own search copy, above. scripts/link-preview-self-test.js holds its size.
const PREVIEW = {
  path: "/link-preview.png",
  width: 1200,
  height: 630,
  alt: "The AI Enterprise Architect logo, with the address aimaturitymodels.com",
};

module.exports = { ORIGIN, PREVIEW, HOME_DEFINITION, PAGES, MODELS, DEEP_DIVE, seoFor, structuredData, PERSON, PUBLISHED };
