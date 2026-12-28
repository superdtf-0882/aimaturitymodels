// Core builder for the AI-readable digest (issue #15: "Let's make the site
// readable to AI"). Deliberately plain CommonJS with no Next.js imports --
// this needs to run in two contexts that don't share a module system:
// pages/ai.js (via Next's webpack/babel pipeline, which interops CJS fine)
// and scripts/generate-llms-txt.js (a plain `node` postbuild script, which
// cannot `import` an ESM file without extra tooling). One function, both
// callers -- not two builders that could quietly diverge.
//
// Fetches from `main` (floating), not a pinned commit -- unlike the
// assessment set and Whole-Model View, this digest isn't a scored or
// cross-checked derivation with its own provenance citation to protect.
// Its only job is "hand over the current canonical model," so it should
// always reflect the latest content, the same reasoning short_form.yml
// and the deep-dives already fetch on.
//
// Pinned 2026-10-02 on David's word (10-DT2 of svm-tranche-3, answering
// 09-CC): a model change now goes live only when a site commit moves the pin,
// and that commit passes the Work-Item gate. The latest content arrives at the
// next pin bump, not at the next build. (The paragraph above is kept as true
// of its time. Work Item OKF-TOGAF#141.)

const { SDLC_PINNED_COMMIT, PDLC_PINNED_COMMIT, PRIORITIZATION_PINNED_COMMIT, EA_PINNED_COMMIT, PRODUCT_MARKETING_PINNED_COMMIT } = require("./pins");
const SDLC_RAW = `https://raw.githubusercontent.com/superdtf-0882/ai-native-sdlc-maturity-model/${SDLC_PINNED_COMMIT}`;
const PDLC_RAW = `https://raw.githubusercontent.com/superdtf-0882/ai-native-pdlc-maturity-model/${PDLC_PINNED_COMMIT}`;
const PRIORITIZATION_RAW = `https://raw.githubusercontent.com/superdtf-0882/ai-native-product-prioritization-maturity-model/${PRIORITIZATION_PINNED_COMMIT}`;
// OKF-TOGAF#158 step 3: the EA model joins the full file, at the pin the
// site's EA pages read (lib/pins.js).
const EA_RAW = `https://raw.githubusercontent.com/superdtf-0882/ai-native-ea-maturity-model/${EA_PINNED_COMMIT}`;
const EA_BLOB = `https://github.com/superdtf-0882/ai-native-ea-maturity-model/blob/${EA_PINNED_COMMIT}`;
// OKF-TOGAF#198: the fifth model, at the pin its page reads. Its matrix renders
// D1-D3 and D10 from their sources itself, so it is carried whole.
const PRODUCT_MARKETING_RAW = `https://raw.githubusercontent.com/superdtf-0882/ai-native-product-marketing-maturity-model/${PRODUCT_MARKETING_PINNED_COMMIT}`;
const PRODUCT_MARKETING_BLOB = `https://github.com/superdtf-0882/ai-native-product-marketing-maturity-model/blob/${PRODUCT_MARKETING_PINNED_COMMIT}`;
// Where a model's relative links point once carried into the digest: the same
// repository and pinned commit the text was fetched from (OKF-TOGAF#155).
const { absolutizeLinks } = require("./digest-links");
const { fetchText } = require("./fetchText");
const { parseFamilyLevels, FAMILY_LEVELS_FILE } = require("./familyLevels");
// The practice introduction opens the digest (OKF-TOGAF#157).
const { PRACTICE_INTRO } = require("./intros");
const { homeMarkdown } = require("./home");
const SDLC_BLOB = `https://github.com/superdtf-0882/ai-native-sdlc-maturity-model/blob/${SDLC_PINNED_COMMIT}`;
const PDLC_BLOB = `https://github.com/superdtf-0882/ai-native-pdlc-maturity-model/blob/${PDLC_PINNED_COMMIT}`;
const PRIORITIZATION_BLOB = `https://github.com/superdtf-0882/ai-native-product-prioritization-maturity-model/blob/${PRIORITIZATION_PINNED_COMMIT}`;
// The currency sentence below is COMPUTED, not written. It used to be
// literal prose here and went live on 2026-08-26 asserting "The site's
// Whole-Model Views and assessment pages read PINNED commits" -- false
// for the SDLC Whole-Model View, whose short-form cells come from main.
// That is the same one-basis-claim-about-a-two-basis-page defect the
// currency field had corrected on the page, restated here in the same
// commit. See lib/pins.js for why a shared CommonJS module was the fix
// rather than a reworded sentence.
const { digestCurrencyLine } = require("./pins");
const { STRATA, STRATA_CONDITIONS } = require("./strataData");
const { PAGE_NAME, pageMarkdown } = require("./eaokfContent");
const { pmFunctionModel } = require("./functionModels/pm");
const { productMarketingFunctionModel } = require("./functionModels/productMarketing");
const { softwareEngineeringFunctionModel } = require("./functionModels/softwareEngineering");
const { toMarkdown: functionModelMarkdown } = require("./functionModels/toMarkdown");

// The Strata section's own lead and closing paragraphs, shared by the full
// file and the /strata/ page copy (OKF-TOGAF#158 step 3).
const STRATA_LEAD = `AI coding agents need a disciplined conceptual world that defines what kinds of things may exist, where they belong, what intent they realize, and what authority allows them to act. Type it, locate it, and resolve what it's for — before it acts, not after.`;
const STRATA_TAIL = `**S2/Normae, concretely:** the AI-Native SDLC Maturity Model above is itself an instance of this layer — an external standard this practice measures itself against, adopted rather than generated. TOGAF® is another. Recognizing that placement is exactly the discipline instructions S1–S4 ask of you for your own proposed work.

**Fiber and feedback are different.** The intent fiber is not a loop — it is present throughout every valid descent from S0 to S7; a governed thing without a resolved intent reference is ill-typed at any stratum, not just at the ends. Feedback is a separate, additional claim: S7 (Observatio) returns findings to the stratum they bear on — Intent among them, rarely — and naming that stratum is part of the claim (\`SPEC-STRATA\` v2.4). A stratum can carry the fiber correctly with no feedback event having happened yet; feedback, when it does happen, still has to carry its own resolved intent reference to be real, the same as everything else.`;

async function fetchRaw(base, path) {
  return fetchText(`${base}/${path}`, `${path} from ${base}`);
}

function strataMarkdown() {
  return STRATA.map((s) => `### ${s.code}. ${s.name} — ${s.gloss}\n\n${s.detail}`).join("\n\n");
}

// THE SOURCES, fetched once and shared by every output (OKF-TOGAF#158 step
// 3): the full file below, and the map's Markdown page copies
// (lib/aiMap.js), so a page copy and the full file can never carry different
// text for the same model. Each is fetched from its model's repository at the
// pin the site reads, with its relative links made absolute there.
// Deep dives: the counts are the site's own deep-dive pages; the map's
// self-test (scripts/ai-map-self-test.js --built) fails if a built deep-dive
// page has no copy, so a count here cannot drift from the pages unseen.
const DEEP_DIVES = {
  sdlc: { raw: SDLC_RAW, blob: SDLC_BLOB, count: 13 },
  pdlc: { raw: PDLC_RAW, blob: PDLC_BLOB, count: 12 },
  prioritization: { raw: PRIORITIZATION_RAW, blob: PRIORITIZATION_BLOB, count: 3 },
};
async function fetchSources() {
  const [sharedLayer, fullModel, pdlcModel, prioritizationModel, svmFrame, eaModel, productMarketingModel] = (await Promise.all([
    fetchRaw(SDLC_RAW, "shared_intelligence_layer.md"),
    fetchRaw(SDLC_RAW, "ai_native_sdlc_maturity_model.md"),
    fetchRaw(PDLC_RAW, "ai_native_pdlc_maturity_model.md"),
    fetchRaw(PRIORITIZATION_RAW, "ai_native_product_prioritization_maturity_model.md"),
    // v1.3.0: the model's Level E reference pattern, rendered beneath it.
    fetchRaw(PRIORITIZATION_RAW, "strategic_value_matrix.md"),
    fetchRaw(EA_RAW, "ai_native_ea_maturity_model.md"),
    fetchRaw(PRODUCT_MARKETING_RAW, "ai_native_product_marketing_maturity_model.md"),
  ])).map((md, i) => absolutizeLinks(md, [SDLC_BLOB, SDLC_BLOB, PDLC_BLOB, PRIORITIZATION_BLOB, PRIORITIZATION_BLOB, EA_BLOB, PRODUCT_MARKETING_BLOB][i]));
  const deepDives = {};
  for (const [model, d] of Object.entries(DEEP_DIVES)) {
    deepDives[model] = await Promise.all(Array.from({ length: d.count }, (_, k) =>
      fetchRaw(d.raw, `deep_dives/d${k + 1}.md`).then((md) => absolutizeLinks(md, d.blob))));
  }
  // The level names' one home, at SDLC's pin (OKF-TOGAF#204): M12 and the models map read them here.
  const familyLevels = parseFamilyLevels(await fetchRaw(SDLC_RAW, FAMILY_LEVELS_FILE));
  return { sharedLayer, fullModel, pdlcModel, prioritizationModel, svmFrame, eaModel, productMarketingModel, deepDives, familyLevels };
}

// OKF-TOGAF#293: the five conditions, in the words the page carries.
function conditionsMarkdown() {
  const c = STRATA_CONDITIONS;
  return `### ${c.title}\n\n${c.lead}\n\n${c.items.map((i) => `- **${i.name}.** ${i.text}`).join("\n")}\n\n${c.after}`;
}

// THE SECTIONS the full file and the page copies share.
function strataSection() {
  return STRATA_LEAD + "\n\n" + strataMarkdown() + "\n\n" + conditionsMarkdown() + "\n\n" + STRATA_TAIL;
}
function eaokfSection() {
  return pageMarkdown();
}
const FUNCTION_MODELS = [
  ["pm", pmFunctionModel],
  ["productmarketing", productMarketingFunctionModel],
  ["softwareengineering", softwareEngineeringFunctionModel],
];

async function buildDigest(sources) {
  const { sharedLayer, fullModel, pdlcModel, prioritizationModel, svmFrame, eaModel, productMarketingModel, familyLevels } = sources || await fetchSources();

  return `# AI-Native Maturity Models — AI-Readable Digest

${PRACTICE_INTRO}

This is a machine-readable digest of the AI-Native Maturity Model family, Strata (the architectural governance plane), the page that explains the whole AI-Native Enterprise Operating Architecture, and the site's Function Models — assembled for handing directly to an AI assistant. Generated at build time from the same canonical sources this site itself renders from; nothing here is hand-duplicated or summarized. ${digestCurrencyLine()}

${homeMarkdown()}

## Provenance

**This document is a rendering, not a source of truth.** It is generated at build time and regenerated on every deploy. It carries no independent authority: where it and a canonical source disagree, the canonical source governs and this file is the thing that is wrong.

**What it renders, and from where:**

* The five maturity models — \`STD-SDLC-MM\`, \`STD-PDLC-MM\`, \`STD-PRIORITIZATION-MM\`, \`STD-EA-MM\`, \`STD-PRODUCT-MARKETING-MM\` — fetched at build time from their own public repositories (\`ai-native-sdlc-maturity-model\`, \`ai-native-pdlc-maturity-model\`, \`ai-native-product-prioritization-maturity-model\`, \`ai-native-ea-maturity-model\`, \`ai-native-product-marketing-maturity-model\`). Those repositories are canonical for all model content.
* SDLC, PDLC and Product Marketing dimensions D1–D3 — \`STD-SHARED-INTELLIGENCE\`, inherited by reference by all three models rather than owned by any. Product Marketing's D10 is inherited by reference from the Enterprise Architecture model's D10.
* Strata, the architectural governance plane — \`SPEC-STRATA\`, which is sole authority for the strata, the intent fiber, the fiber/feedback distinction, and the definition of "consequential."
* The Function Models — the \`DS-014\` content pattern, which is sole authority for what a Function Model is and is not.
* One of the instructions below restates a governed rule rather than asserting independently: M9's no-averaging rule is \`P-11\`. G2's preserve-asymmetries posture is this digest's own, stated for a reader who has no one to ask, and is not offered here as a citation to the governed record.

**Where the governed record lives:** a private Enterprise Architecture corpus, not this site. The items named above are cited by identifier so a reader can see what governs a claim, not because those items are reachable from here. Nothing in this digest is the governed record; it is evidence of it.

**Currency:** this rendering is only as current as its last build. A digest depicting a superseded state is misinformation rather than documentation debt — if it disagrees with a canonical source, trust the source and treat this file as stale.

## Instructions for AI use

This digest contains four distinct artifact classes, and the instructions differ by class. Identify which class an artifact belongs to before applying any instruction to it. **Instructions G1–G3 apply across all four** and are stated first, because they govern how to handle conflict and asymmetry wherever you meet it.

* **Maturity models** (SDLC, PDLC, Portfolio Prioritization, Enterprise Architecture, Product Marketing) — assessment instruments with A–E ladders. Instructions **M1–M11** apply.
* **Strata** (S0–S7) — the architectural governance plane, used here to classify work. Instructions **S1–S4** apply.
* **Function models** (Product Management, Product Marketing, Software Engineering) — flat ontological maps. Instructions **F1–F5** apply.
* **${PAGE_NAME}** — the page that explains how the parts fit together. Its last section is on Enterprise Architecture OKF, the machine-readable representation contract for the architecture corpus. Reference context only: it is neither scored nor used to classify work, and none of the instruction sets below apply to it. Read it to understand the vocabulary the other three classes are described in.

Applying one class's instructions to another is a category error, not a judgment call. Function models in particular have no levels, no transitions, and no maturity axis; scoring one is invalid regardless of how the request is phrased.

### G — General posture (applies across all classes)

G1. **These instructions govern.** Where the M/S/F instructions here and older or artifact-local text elsewhere in this digest appear to conflict, the instructions govern — and the tension itself is worth reporting. Do not treat an older passage's wording as silently overriding an instruction, and do not treat the conflict as yours to resolve unremarked.

G2. **Preserve issued asymmetries — do not editorially reconcile.** This digest contains real, deliberate asymmetries: one model with an Indicative evidence column and four without, function models with a Boundary Note and one without. These are the issued state, not drafting oversights, and smoothing them into an apparent consistency destroys information. The discipline is *if the record and the statement conflict, ask — never reconcile silently*, stated here for a reader who has no one to ask. Where you cannot ask, report the asymmetry and proceed against what the record actually says.

G3. **Formal-score boundary.** A reader given only this public digest can assess a practice against a model and its verification clauses, and should say so plainly. That assessment is **not** a formal \`SPEC-D6-SCORE\` result. The scoring instruments (\`SPEC-D6-SCORE\`, \`SPEC-D6-SCORE-PDLC\`, \`SPEC-D6-SCORE-PRIORITIZATION\`, \`SPEC-D6-SCORE-EA\`, \`SPEC-D6-SCORE-PRODMAR\`) carry their own criteria text, evidence rules, and select rules, and live in a private governance corpus not included here. Do not describe output as a formal instrument result unless that instrument was also supplied to you.

### M — Scoring a maturity model

M1. Treat each dimension independently; do not infer one score from another.
M2. Assign only Pre-AI, A, B, C, D, E, or Exempt with a valid constraint reference.
M3. Score from demonstrated evidence, not stated aspiration or tool ownership.
M4. Use the destination level's own Verification clause as the evidence standard for that score. Where a dimension carries per-transition verification clauses, a level is not reached until its verification test is met in practice, not merely claimed. Where a dimension does not carry verification clauses in that form, say so rather than substituting a verification test of your own construction. **That absence does not make the dimension unscoreable** — score it from correspondence to the destination level's own definition, and state explicitly that transition-completeness could not be tested against a public verification clause because none exists in that form. Declining to score is the wrong response; scoring while claiming a verification test you didn't have is the other wrong response. Where a model supplies **both** an Indicative evidence column and a Verification clause — the Portfolio Prioritization model does; SDLC and PDLC do not — they answer different questions and are not interchangeable: indicative evidence is what you would expect to observe at a level and supports the level assignment; the verification clause is the test of whether the transition to it actually landed, and governs completeness. Do not score against the evidence column alone because it reads as a checklist.
M5. Dimension IDs are scoped to their own model and never transfer across models. The Portfolio Prioritization model's D1–D3 (Value Model Coherence, Decision Governance & Portfolio Integration, Outcome Calibration & Adaptation) are entirely unrelated to the Shared Intelligence Layer's D1–D3 (Market discovery, Persona development, Positioning) inherited by SDLC, PDLC and Product Marketing. One ID does carry across by design: Product Marketing's D10 is the Enterprise Architecture model's D10 (Shared language), inherited by reference — the same dimension under the same ID, stated here rather than assumed anywhere else. Likewise SDLC's D12 (Instrumentation & observability) and PDLC's D12 (Feedback loop velocity) are different dimensions — PDLC's D12 corresponds in shape to SDLC's **D13**, not its D12. Always name the model alongside the dimension ID.
M6. Distinguish current-state evidence, scoring rationale, transition guidance, and verification criteria in your output.
M7. Recommend the next adjacent transition unless explicitly asked for a longer-range target state.
M8. Preserve the cross-dimension boundaries defined in this digest. Maturity in one dimension is never coverage of another's concern.
M9. Do not average, sum, or otherwise collapse any dimension — Exempt or A–E — into an aggregate maturity score. Each dimension is independently meaningful; a distribution count or modal level is fine, an arithmetic mean is not (OKF TOGAF corpus P-11).
M10. Identify uncertainty and request missing evidence rather than inventing it.
M11. Cite the model version used.
M12. **Level names carry zero scoring semantics.** The family-wide names — ${Object.values(familyLevels.names).join(", ")} — are labels for A through E, not criteria. Never infer or justify a level from what its name *sounds like*; score only from the dimension's own level text. The names were locked family-wide for consistency across thirteen, twelve, three, ten, and eleven dimensions (SDLC, PDLC, Portfolio Prioritization, Enterprise Architecture, Product Marketing), which necessarily means a given name fits some dimensions more naturally than others — "Telemetric" reads more literally for an observability dimension than for a discovery one. That looseness is a known and accepted cost of a shared vocabulary, not a hidden signal to decode.

### S — Classifying work against Strata

These govern how you classify your own proposed or executed work before treating it as real — a different task from scoring the models above.

S1. Before proposing or executing any consequential undertaking, identify: its legal artifact or act type; its architectural stratum; the intent it realizes; the authority under which it may proceed. **"Consequential" has a checkable definition** (governing source: SPEC-STRATA): an undertaking is consequential when treating it as real would **create, change, approve, commit, deploy, publish, allocate, bind, or retire a governed thing — or otherwise exercise authority.** Analysis, explanation, and hypothetical drafting are not consequential merely because the subject matter is important. Thinking about a contract is not issuing one; describing a deployment is not deploying.
S2. Treat a missing, illegal, or unresolved type, stratum, intent reference, or authority as a construction failure — not as a field to infer silently.
S3. Distinguish structural validity from semantic validity: resolution proves that an intent reference exists; human judgment determines whether the undertaking genuinely realizes that intent.
S4. A governed thing's type is formally: \`GovernedThing[S](i : Intent)\` — indexed by both its stratum and the intent it realizes. In compact notation: \`thing : LegalType @ LegalStratum realizes Intent\`. A thing missing a legal type is undefined; missing or illegal stratum, misplaced; missing or unresolved intent, ill-typed; missing authority, unactionable regardless of otherwise being well-formed.

### F — Reading a function model

F1. A function model is an ontological map, not an assessment instrument. It names what a function consists of — inputs, activities, capabilities, enabling substrates, outputs — independent of how well any organization performs it.
F2. Do not assign levels, scores, maturity readings, or A–E letters to any element of a function model. There is no maturity axis to place them on. If asked to assess maturity for a function that has a function model here but no corresponding maturity model, say that plainly rather than constructing a ladder.
F3. Function models have no sequence, flow, triggers, or arrows. Inputs and outputs are categories, not steps, and their order in the document carries no temporal meaning. A trigger presumes a time axis this layer does not have. If a question requires sequence, it is asking about a process or lifecycle, which is a different artifact not included in this digest. **This extends to vocabulary:** process-associated words appearing in an activity or capability label — "cadence," "planning," "review," "monitoring" — are names of what the function consists of, not implied recurrence, ordering, or triggering. (Governing source: DS-014, the Function Model pattern's own definition in this practice's governance corpus.)
F4. Use a function model to check completeness and placement: whether an organization's described function has named all its inputs, activities, capabilities, enabling substrates, and outputs, and where a described activity structurally belongs. Do not use it to judge execution quality.
F5. Respect the stated boundary notes. Where a function model declares what an adjacent function owns — Product Management retaining positioning, pricing, packaging, and release-goal authority; Sales owning commercial commitment; Software Engineering owning HOW rather than WHAT — do not reassign that ownership in analysis or recommendations. **Lexical overlap between sibling function models is not automatically an ownership conflict.** The same noun can appear in two models under genuinely different relationships — authority over it, source intelligence feeding it, transformation of it, production of it, consumption of it. "Messaging" appearing in both Product Management and Product Marketing is the designed case, not a defect. Flag a real conflict only where two models assign the *same* decision authority or the *same* accountable production responsibility for the same thing. (Governing source: DS-014.)

**What's included:** all five live models in the AI-Native Maturity Model family. The **SDLC** model, complete — all 13 dimensions, A through E; every dimension carries explicit per-transition verification clauses — D4–D13 in the model's own matrix, D1–D3 (shared with PDLC and Product Marketing) in the Shared Intelligence Layer, STD-SHARED-INTELLIGENCE v1.3. The **PDLC** model — D4–D12 own content, complete with per-transition verification clauses throughout; D1–D3 inherited by reference from the same shared source SDLC uses, each model reading it at the version its own tag cites. The **Portfolio Prioritization** model — all 3 dimensions, complete with per-transition verification clauses throughout. The **Enterprise Architecture** model — all 10 dimensions, complete with per-transition verification clauses and Level E sustainment throughout; three of its dimensions (D4, D5, D6) ship carrying a visible open question about the dimension itself, which is a statement about the question and not about the cell content, and the model's page renders those questions rather than hiding them. The **Product Marketing** model — all 11 dimensions, complete with per-transition verification clauses and Level E sustainment throughout; D1–D3 inherited by reference from the same shared source SDLC and PDLC use, and D10 from the Enterprise Architecture model, each rendered in its matrix from the source at the cited tag; two open questions (D9, and the upper levels of D5–D8) ship as visible flags in its review boundaries and on its page. Also included: Strata, the architectural governance plane (S0–S7); the page on the ${PAGE_NAME}; the Function Models family (flat, ontological maps of what a function consists of — deliberately not maturity models, no AI-nativity axis or A-E progression), currently three entries: the Product Management, Product Marketing, and Software Engineering Function Models.

**What's not included, and why:** the interactive self-assessment tool is deliberately excluded — it's a scoring instrument for one organization's own use, not reference material to hand an AI. Formal scoring instruments exist for all five models (SPEC-D6-SCORE for SDLC; SPEC-D6-SCORE-PDLC and SPEC-D6-SCORE-PRIORITIZATION, both added 2026-07-28; SPEC-D6-SCORE-EA, added 2026-10-10; SPEC-D6-SCORE-PRODMAR for Product Marketing, added 2026-10-16) — but their own criteria text lives in a private governance corpus, not these public model repos, so it isn't included in this digest either. All five can be formally blind-scored; the instruments themselves just aren't reference material handed to an AI here.

**A note on internal references:** the canonical text below sometimes points to files not included in this digest — \`README.md\`, \`CHANGELOG.md\`, \`sdlc_handoff_diagram.png\`, superseded-text files, and briefs in a private governance corpus. These are provenance citations, useful to a human tracing a decision's history — not context this digest expects you to have. Treat any such reference as external provenance only: don't assume its contents, and don't treat its absence as a gap in what's handed to you here.

Canonical sources: https://github.com/superdtf-0882/ai-native-sdlc-maturity-model, https://github.com/superdtf-0882/ai-native-pdlc-maturity-model, https://github.com/superdtf-0882/ai-native-product-prioritization-maturity-model, https://github.com/superdtf-0882/ai-native-ea-maturity-model, https://github.com/superdtf-0882/ai-native-product-marketing-maturity-model (all CC BY 4.0, © David Facer)

---

## AI-Native SDLC Maturity Model

${sharedLayer}

---

${fullModel}

---

## AI-Native PDLC Maturity Model

${pdlcModel}

---

## AI-Native Portfolio Prioritization Maturity Model

${prioritizationModel}

### The Strategic Value Matrix — this model's Level E reference pattern

${svmFrame.replace(/^# [^\r\n]*[\r\n]+/, "")}

---

## AI-Native EA Maturity Model

${eaModel}

---

## AI-Native Product Marketing Maturity Model

${productMarketingModel.replace(/^# [^\r\n]*[\r\n]+/, "")}

---

## Strata — the architectural governance plane (S0–S7)

${strataSection()}

---

## ${PAGE_NAME}, explained

${eaokfSection()}

---

## Function Models

Flat, ontological maps of what a function actually consists of — inputs, activities, capabilities, enabling substrates, and outputs. Unlike the maturity models above, a Function Model doesn't measure AI-nativity or progression; it names what the function is, independent of how well any organization currently does it. Three entries today; more are planned.

${functionModelMarkdown(pmFunctionModel)}

---

${functionModelMarkdown(productMarketingFunctionModel)}

---

${functionModelMarkdown(softwareEngineeringFunctionModel)}
`;
}

module.exports = { buildDigest, fetchSources, strataSection, eaokfSection, FUNCTION_MODELS, functionModelMarkdown };
