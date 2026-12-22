// The two introductions -- OKF-TOGAF#157, on "Publish the two introductions as
// 96-DT2 carries them, and correct FR-LEX-25 to the eight strata -- David Facer
// 10/5/2026". The words are the owner's, exactly as 96-DT2 (OKF-TOGAF
// briefs/2026-10-01-svm-tranche-3/) carries them; scripts/intros-self-test.js
// holds the same texts and fails if either drifts.
//
// PRACTICE_INTRO opens the AI digest (lib/aiDigestCore.js), so it reaches both
// the "Feed This to Your AI" page and /llms.txt. Its first line is a "## "
// heading, the digest's own section style; no word differs.
//
// The guardrail rule's link pointed at the practice introduction until the
// rule's own file landed in the SDLC repository with D11's release
// (OKF-TOGAF#156). It now points at that file, guardrail_rule.md, on GitHub
// at the SDLC pin, built from SDLC_PINNED_COMMIT so it moves with the pin
// (OKF-TOGAF#276, on the owner's word of 11/21/2026; 1255-CC).
//
// Plain CommonJS, no Next imports, for the same reason as aiDigestCore.js.
"use strict";

const { SDLC_PINNED_COMMIT } = require("./pins");
const RULE_HREF = `https://github.com/superdtf-0882/ai-native-sdlc-maturity-model/blob/${SDLC_PINNED_COMMIT}/guardrail_rule.md`;

const PRACTICE_INTRO = "## AI-Native Enterprise Operating Architecture\n\nWhich should be the next AI investment, and how do we operate a reliable governance plane?\n\nThe AI-native enterprise answers both questions from a single operating architecture: five open maturity models to decide which capability to build next, and Strata, a governance plane that defines how people and AI agents act on its behalf.\n\nThe practice describes the ontology-first operating architecture for the AI-native enterprise: a shared corpus, continuously traversable as a real-time graph, by which humans and intelligent agents understand work, capability, meaning, authority, and observed reality.\n\nAcross leadership, finance, marketing, sales, operations, engineering, and product; people and agents work from the established ontology, the single source of truth, in compliance with the policies enforced by the overarching governance plane.\n\nThis is what is demanded by the modern AI-Native Enterprise.\n\n**Philosophy — Ideals over guardrails.**\n\nThe ideal practice is finite and can be stated. Its failure modes are not. This practice therefore discovers what is less than ideal through exercise and observation, rather than by trying to anticipate every way it might fail. Investment goes first to making the ideal explicit, instrumenting the practice against it, and reading the delta. The delta is telemetry: it accrues whether or not anyone is working the part that emits it.\n\nGuardrails still matter — linters, hooks, gates, and other controls. Too few and nothing can refuse; too many and every act pays a toll. Guardrails that are frequently contacted mean there is a broken process, and guardrails that are never contacted offer little value outside an obligation or an act that cannot be undone. The practice therefore biases toward explicit ideals, telemetry, and continuous improvement: Toyoda over Taylor.\n\nThere are several complementary architectural constructs:\n\n**Function Models — What does the enterprise do?**\nStatic maps of enterprise functions: their inputs, activities, capabilities, enabling substrates, outputs, and boundaries. They define the anatomy of a function, not a process for performing it.\n\n**Maturity Models — How capable is the enterprise?**\nCapability ladders for selected functions and practices. They describe meaningful operating states, the transitions between them, and the observable evidence that distinguishes one state from the next. They measure AI-native capability, not AI adoption, process sequence, or organizational rank.\n\n**Strata — How is enterprise action governed?**\nThe architectural governance plane for intent, foundations, standards, language, governed records, authority, operations, and observation. Intent is carried as a fiber through consequential action so each realization remains resolvable and checkable against the intent it serves. Observation closes the evidentiary relationship by returning what happened to the stratum whose claims or actions produced it.\n\n**EA OKF — How is the architecture made machine-navigable?**\nThe machine-readable representation contract for the architecture corpus. Structured YAML headers encode artifact identity, type, relationships, governance, and other architectural metadata, allowing agents to build an in-memory graph, traverse it to determine relevant context, and load Markdown bodies only when needed. Corpus artifacts are Markdown documents carrying EA OKF headers.\n\n**Corpus — What is the governed record?**\nThe Corpus is the enterprise architecture's single governed record: the authoritative collection of intent, principles, standards, language, decisions, contracts, architecture, evidence, and other governed artifacts. It is the record agents consult rather than relying on memory, embedded extracts, or inferred authority.\n\nThese constructs serve different purposes. Do not interpret a Function Model as a maturity ladder, a Maturity Model as a process, Strata as a document hierarchy, the Corpus as a file repository, or EA OKF as an architectural foundation. EA OKF represents and connects the architecture; it is not the architecture itself.";

const MODELS_LEAD = "Capability models for understanding how AI-nativity changes software delivery (SDLC), product management (PDLC), product marketing (Product Marketing), prioritization understood as asset allocation (Portfolio Prioritization), and the enterprise itself (Enterprise Architecture). These models do not ask how much AI an organization uses; they ask what AI-native capability the system actually has, and what realistically adjacent capability comes next.";

// The five-states paragraph is the owner's (OKF-TOGAF#157, #161); its five names are read
// from family_maturity_levels.md at SDLC's pin, and its last sentence states the rule rather
// than listing models (OKF-TOGAF#204, 400-CC section 4), so neither goes stale with the family.
const statesFor = (n) => `Every dimension progresses through the same five operating states: A — ${n.A}, where good practice is not yet deliberately defined; B — ${n.B}, where an explicit method exists; C — ${n.C}, where the capability operates on an ongoing cadence; D — ${n.D}, where it becomes load-bearing beyond its original owner or function; and E — ${n.E}, where operation and observation form a continuous feedback loop. A is the first lettered state, not the floor: a dimension practiced with no AI-assisted method at all is Pre-AI, and a dimension an organization has deliberately excluded under a cited obligation is Exempt. Each model says whether it scores those two states, and whose text defines them.`;

const MODELS_HOWTO = {
  statesFor,
  rule: { before: "Every control these models describe is read by ", link: "one rule", after: ": a guardrail contacted often is a broken process; one never contacted earns its place only by an obligation or an act that cannot be undone.", href: RULE_HREF },
};

// OKF-TOGAF#288: the introduction opens with the owner's question and the line that
// answers it, on his word of 12/22/2026 ("Yes, I approve this opening for the
// introduction"), above his three paragraphs of 12/12/2026, unchanged. The home page's
// heading and the line beneath it are read from here (lib/home.js), never typed a second
// time, so the home page and /llms.txt cannot drift (OKF-TOGAF#172, 126-DT2).
const PRACTICE_LINES = PRACTICE_INTRO.split("\n");
const PRACTICE_QUESTION = PRACTICE_LINES[2];
const PRACTICE_ANSWER = PRACTICE_LINES[4];
// The first of his three paragraphs: the search description of a page with none of its own.
const PRACTICE_LEAD = PRACTICE_LINES[6];

module.exports = { PRACTICE_INTRO, PRACTICE_QUESTION, PRACTICE_ANSWER, PRACTICE_LEAD, MODELS_LEAD, MODELS_HOWTO };
