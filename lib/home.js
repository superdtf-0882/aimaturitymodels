// The home page's words (OKF-TOGAF#288), once, so the page (pages/index.js) and the
// AI-reader files (lib/aiMap.js, lib/aiDigestCore.js) read the same text.
//
// WHOSE WORDS. The question, the line beneath it to its colon, the first card's
// sentence, "Strata governance plane" and "Why this approach" are the owner's, from
// DTOG's work package (OKF TOGAF briefs/2026-12-22-aimm-homepage/, section 3); the rest
// is Codex's and DTOG's, agreed by the owner there. The question and its line are read
// from the practice introduction (lib/intros.js), which opens with them on the owner's
// word of 12/22/2026, and the definition is lib/seo.js's HOME_DEFINITION: neither is
// typed a second time here. scripts/home-page-self-test.js holds the owner's words.
//
// THE EXAMPLE'S VERSION is typed, not taken from the pin, on purpose: it says which
// version of the SDLC model the example was read at. When the site's pin moves, the
// self-test fails until someone reads the example against the new version's D8.
// Read last on 2026-12-29 against v1.6.1 (OKF-TOGAF#305): the example's opening and steps, and the answer on
// AI-generated code, are DT2's words, approved by the owner that day.
//
// Plain CommonJS, no Next imports, for the same reason as intros.js.
"use strict";

const { PRACTICE_QUESTION, PRACTICE_ANSWER } = require("./intros");
const { HOME_DEFINITION } = require("./seo");

const DEFINITION_ID = "what-is-ai-native-enterprise-operating-architecture";
const TERM = "a single operating architecture";
const at = PRACTICE_ANSWER.indexOf(TERM);
if (at < 0) throw new Error(`lib/home.js: the practice introduction's second line no longer holds "${TERM}"`);

const HOME_QUESTION = PRACTICE_QUESTION;
const HOME_LINE = { before: PRACTICE_ANSWER.slice(0, at), term: TERM, after: PRACTICE_ANSWER.slice(at + TERM.length), href: "#" + DEFINITION_ID };

const HOME_CARDS = [
  {
    id: "models-card",
    label: "Maturity models",
    title: "Decide what to improve next",
    text: "Assess your current capabilities, see what comes next, and know what evidence proves you’ve reached it.",
    href: "#maturity-models",
    cta: "Explore the maturity models",
  },
  {
    id: "strata-card",
    label: "Strata governance plane",
    title: "Decide who may act, and how",
    text: "Specify who can act, person or AI agent, within what limits, for which purpose, and what record the action must leave.",
    href: "#strata",
    cta: "Explore Strata",
  },
];

const EXAMPLE_VERSION = { version: "v1.6.1" };
const HOME_EXAMPLE = {
  ...EXAMPLE_VERSION,
  label: "Worked example · software delivery",
  title: "AI writes code faster. Every change still waits for review.",
  intro: `Imagine a team that already runs automated checks on every change. Each change then gets the same review, by a person or an AI agent, whatever its risk. The AI-Native SDLC Maturity Model ${EXAMPLE_VERSION.version} names the team’s next step, in its code review dimension.`,
  steps: [
    { term: "Today · Level B, Modeled", text: "Automated checks run first, and any failure on the team’s agreed list stops the change. Every change that gets through then has the same review." },
    { term: "Next · Level C, Continuous", text: "Define risk tiers, using factors such as blast radius, data sensitivity, novelty and reversibility. Routine low-risk changes go through on the automated checks alone; higher-risk or novel changes go to people. If the team keeps a middle tier, a person who didn’t write the change reviews it, or an agent in a session that didn’t. Record what checks and reviews find, by kind, and read it. Have each change state how it was verified: what was run, what was only read and what was inferred." },
    { term: "How you’d know", text: "Review effort is visibly concentrated where the defined risk is. What checks and reviews find can be counted by kind over a stated period. Each change says how it was verified. At least one check that fires often has been traced to its cause in how changes are made. And a middle tier, where there is one, is reviewed by a person who didn’t write the change, or by an agent in a session that didn’t." },
  ],
  href: "/models/sdlc/deep-dive/d8/",
  cta: "Read the code review dimension",
  decision: {
    label: "The same example in Strata",
    title: "May the agent deploy this change?",
    intro: "Suppose the team separately authorizes an agent to deploy low-risk changes that pass the required checks, to one named production service. The agent proposes a deployment, in service of releasing routine fixes safely.",
    legend: "Change the request",
    after: "The same checks apply when a person deploys. And an authorized deployment can still go badly: that is evidence, which goes back to the part of the practice it bears on, such as the release procedure or the risk criteria.",
    href: "/strata/",
    cta: "Read how Strata governs action",
  },
  outcomes: [
    { id: "allowed", choice: "Within scope", refused: false, title: "Admitted · the named service", text: "At execution, the release system confirms who is acting, the authorization in force and its scope, and the intent this work resolves to. It carries out the deployment and records the actor, the authorization, the scope and the result." },
    { id: "scope", choice: "Outside scope", refused: true, title: "Refused · the requested service is outside scope", text: "The release system finds valid authority for the named service. The request targets a different one, so the system refuses it and says what scope was granted." },
    { id: "revoked", choice: "Authority revoked", refused: true, title: "Refused · the authority is no longer in force", text: "The agent could deploy when it prepared the change. Its authority was revoked before execution. The release system checks the record as it stands now, and refuses." },
  ],
};

const HOME_APPLIED = {
  title: "See it applied before you commit",
  intro: "Two pages show the method working on real material.",
  cards: [
    { title: "This practice, scored", text: "The practice behind this site scored itself against its own AI-Native Enterprise Architecture Maturity Model. Each of the ten scores says how it is known: measured, from outside, or in our own words.", href: "/scored/", cta: "See the scores and the evidence" },
    { title: "The Strategic Value Matrix", text: "A ranked sample portfolio you can edit. Change any score and the ranking recomputes, so you can see how value and cost to deliver trade off.", href: "/models/prioritization/strategic-value-matrix/", cta: "Try the matrix" },
  ],
};

const HOME_MODELS = {
  title: "Start with one area of work",
  intro: "Each AI-native maturity model describes a capability at five levels, from Nascent to Telemetric, with what it takes to reach the next level and how to verify you got there. Each stands alone. Choose the area you’re responsible for.",
  links: [
    { name: "Software delivery", short: "SDLC", href: "/models/sdlc/whole-model-view/" },
    { name: "Product management", short: "PDLC", href: "/models/pdlc/whole-model-view/" },
    { name: "Product marketing", href: "/models/productmarketing/whole-model-view/" },
    { name: "Portfolio prioritization", href: "/models/prioritization/whole-model-view/" },
    { name: "Enterprise architecture", short: "EA", href: "/models/ea/whole-model-view/" },
  ],
  more: [{ href: "/assessments/", cta: "Run a self-assessment" }],
  sub: {
    title: "Map the work first",
    text: "A function model maps what a business function takes in, does, must be good at and hands off. It names what the function is, not how mature it is.",
    more: [{ href: "/functionmodels/", cta: "See the function models" }],
  },
};

const HOME_STRATA = {
  title: "Govern work from intent to evidence",
  intro: "Strata gives intent, principles, standards, vocabulary, records, authority, operations and observations each a place in one architecture: eight strata. For consequential work, the system that admits an action checks who is acting, what they may do right now, and which stated intent the work serves. It also records what happened.",
  more: [{ href: "/strata/", cta: "See the eight strata" }],
  sub: {
    title: "One record for people and agents",
    text: "Enterprise Architecture OKF is the ontology-first, machine-readable format for the governed records both consult. Each record is typed and linked to the others, so together they form a graph architecture that agents traverse. Vellum renders it so people can walk it.",
    more: [{ href: "/eaokf/#the-record-format", cta: "Explore EA OKF" }, { href: "/vellum/", cta: "See Vellum & Seminum" }],
  },
};

const HOME_WHY = { title: "Why this approach", href: "/why-this-approach/", cta: "Read the argument" };

const HOME_ANSWERS_TITLE = "Questions before you start";
const HOME_ANSWERS = [
  { id: DEFINITION_ID, q: "What is an AI-native enterprise operating architecture?", a: HOME_DEFINITION, href: "/eaokf/", cta: "See how the parts fit" },
  { id: "what-an-ai-native-maturity-model-measures", q: "What does an AI-native maturity model measure?", a: "How an organization performs one kind of work with AI: observable operating capabilities, level by level, and the change needed to reach the next level. Each model stands alone, so you can use one without the others.", href: "/models/", cta: "Compare the five models" },
  { id: "run-an-assessment", q: "How do I assess my organization’s AI maturity?", a: "Pick one area of work and compare what normally happens with the criteria for each dimension. The online assessment lets you score each dimension yourself, then download a summary or generate an AI-assisted Executive Readout of where you stand.", href: "/assessments/", cta: "See the five assessments" },
  { id: "prioritize-ai-investment", q: "How do I choose which AI improvement to fund first?", a: "Use a maturity model to find candidate improvements, then rank them on explicit criteria. The Strategic Value Matrix scores each candidate’s value (strategic fit, revenue, reach and differentiation) against its cost to deliver (size, debt paid and risk), and lifts work that unblocks higher-value work.", href: "/models/prioritization/strategic-value-matrix/", cta: "Try the Strategic Value Matrix" },
  { id: "review-ai-generated-code", q: "How should we review AI-generated code without reviewing every change the same way?", a: "Run automated checks on every change first, and block the failures you’ve agreed on. Then define risk tiers, using factors such as blast radius, data sensitivity, novelty and reversibility. Let routine low-risk changes go through on those checks alone, and send higher-risk or novel changes to people. If you keep a middle tier, have it reviewed by a person who didn’t write the change, or by an AI agent in a session that didn’t. Have each change state how it was verified. Count what checks and reviews find, by kind, and when a check fires often, trace it to its cause in how changes are made. One sign you’re there: review effort is visibly concentrated where the defined risk is.", href: "/models/sdlc/deep-dive/d8/", cta: "Read the code review dimension" },
  { id: "govern-ai-agents", q: "What should be in place before an AI agent acts for my organization?", a: "Strata sets five conditions for a consequential action. It must be authorized, stay within that authorization, be attributable to an established actor, leave an observable record, and resolve to the intent it serves. The system that admits the action establishes these, not the actor. The same five apply to a person.", href: "/strata/#when-an-act-may-go-ahead", cta: "See how Strata models authority" },
  { id: "what-is-fibered-intent", q: "How does Strata connect day-to-day decisions to business intent?", a: "Every governed artifact carries a chain of references that must resolve to a stated intent. Strata calls this the intent fiber. Work that resolves to no intent can’t be governed work at all. The chain makes the purpose inspectable; whether the work truly serves it remains a matter of judgment.", href: "/strata/", cta: "Read about the intent fiber" },
  { id: "what-is-a-function-model", q: "What is a function model, and how is it different from a maturity model?", a: "A function model is a flat map of what a business function consists of: its inputs, activities, capabilities, tools and outputs. It names what the function is. A maturity model measures how well a capability operates and what the next level looks like. Three function models are published: product management, product marketing and software engineering.", href: "/functionmodels/", cta: "See the function models" },
  { id: "architecture-records", q: "How can people and AI agents use the same architecture records?", a: "EA OKF keeps architecture records as Markdown documents with structured headers for identity, type, relationships and governance. People read the documents; agents build a graph from the headers and load a document’s body only when the work needs it. Strata says what puts a record in force, and which authority permits an action.", href: "/eaokf/#the-record-format", cta: "See how EA OKF works" },
];

// The two ways in and the nine answers, as Markdown, for the AI-reader files.
function homeMarkdown() {
  return `## Two ways in

${HOME_CARDS.map((c) => `- **${c.label}: ${c.title}.** ${c.text}`).join("\n")}

The argument behind both is on one page: [${HOME_WHY.title}](${HOME_WHY.href}).

## ${HOME_ANSWERS_TITLE}

${HOME_ANSWERS.map((x) => `### ${x.q}\n\n${x.a}\n\n[${x.cta}](${x.href})`).join("\n\n")}`;
}

module.exports = {
  HOME_QUESTION, HOME_LINE, HOME_CARDS, HOME_EXAMPLE, HOME_APPLIED, HOME_MODELS, HOME_STRATA, HOME_WHY,
  HOME_ANSWERS_TITLE, HOME_ANSWERS, homeMarkdown,
};
