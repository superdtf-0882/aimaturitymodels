// The words of the page at /eaokf/, which explains the whole of an AI-native enterprise
// operating architecture (OKF-TOGAF#313). They are the owner's approved words, on the line
// on 1670-CC of OKF TOGAF briefs/2026-10-01-svm-tranche-3/, and
// scripts/eaokf-wording-self-test.js holds them whole in every build. Read by pages/eaokf.js,
// lib/aiDigestCore.js (the AI-readable digest) and lib/aiMap.js, so there is one source.
//
// Two passages are read and never typed a second time: the opening is lib/seo.js's
// HOME_DEFINITION, and the format's paragraph is the owner's introduction's, word for word
// (lib/intros.js; OKF-TOGAF#158, 160-CC). Plain CommonJS, for the same reason as intros.js.
"use strict";

const { HOME_DEFINITION } = require("./seo");

const PAGE_NAME = "AI-Native Enterprise Operating Architecture";

// The format's section keeps an address of its own, so a link that means Enterprise
// Architecture OKF itself still lands on it.
const FORMAT_SECTION = { id: "the-record-format", title: "The record format: Enterprise Architecture OKF" };

const EAOKF_INTRO =
  "The machine-readable representation contract for the architecture corpus. Structured YAML headers encode artifact identity, type, relationships, governance, and other architectural metadata, allowing agents to build an in-memory graph, traverse it to determine relevant context, and load Markdown bodies only when needed. Corpus artifacts are Markdown documents carrying EA OKF headers.";

const MODELS_PARAGRAPH =
  "EA OKF represents and connects the architecture; it is not the architecture itself, and not one of the models. Each model is the actual product: a named Standard, expressed as structured, machine-readable governance rather than a one-off document. [Strata](/strata/) is the structure explaining how they relate to each other once they're in place.";

const BODY_MARKDOWN = `This page says what the architecture is made of, and how its parts work together.

## What it is made of

**The governed record.** One official archive, kept as a corpus and not as a wiki. What is in it is part of the record. What is outside it (notes, drafts, working files) is evidence: useful, and not binding. Being in the record does not put a document in force. That takes an act of authority.

**Strata.** Eight layers, from the intent a practice exists to serve down to what its running systems teach it. Read as one, they form the governance plane, which decides whether an act may go ahead. [Read about Strata](/strata/).

**The maturity models.** Five open models. Each describes how one kind of work operates with AI, level by level, with the evidence that shows a level has been reached. Each stands alone, so you can use one without the others. They show what to improve next. [Compare the models](/models/).

**The function models.** Flat maps of what a business function consists of: its inputs, activities, capabilities, tools and outputs. A function model names what a function is, and a maturity model measures how well it operates. [See the function models](/functionmodels/).

**The Strategic Value Matrix.** A ranking of candidate work by its value against its cost to deliver, which lifts work that unblocks higher-value work. It orders what could be done next, and a person still decides. [Try the matrix](/models/prioritization/strategic-value-matrix/).

The models show what could be better. The matrix ranks it. Strata governs the doing. The record connects it all, so that people and agents read the same thing.

## Who does what

Work in the architecture is done by roles. A role is a defined function with its own authority and limits, and it exists apart from whoever holds it, person or agent.

The practice behind this site runs on four standing roles. One person owns it. The owner decides what the practice is for and what it builds, and authorizes every consequential act. Three AI roles work beside the owner:

- **One reasons ideas through with the owner,** and reads the record against what the practice believes about itself.
- **One rules on structure and order,** and traces finished work against what was ruled.
- **One builds,** verifies by running and not by reading, and records what it could not establish.

**No AI role can approve its own work.** The role that drafts does not approve. The role that rules does not land what it ruled. The role that reviews a change may not land it. Much of what the practice catches, it catches because a second role looked.

One day in December 2026 shows why. A page was built, and all 212 of its checks passed. A second role read the result and found two sentences in its output that contradicted each other. No test had looked for that. The owner chose the fix, and the page went live on the owner's signed approval.

A larger organization will have more people and more roles. What carries over is the separation.

## How an idea becomes approved work

1. **An idea is reasoned through** and written down as a brief.
2. **It is ruled on,** and shaped into a card: what it would achieve, and what it would cost.
3. **It is scored.** The owner scores its value. The role that will build it sizes its cost.
4. **The owner enters it.** It becomes a Work Item, names the intent it serves, and takes its place in the ranking.
5. **It is built,** tests first, and traced against what was ruled.
6. **The owner approves the landing,** in the owner's own words, given directly to the role that will act on them. A report that approval was given is not the approval.
7. **What was learned goes back** to the part of the architecture it bears on.

A small fix can skip the scoring. It still needs the owner's word to start, and again before it lands.

## When an act may go ahead

An act that would create, change, approve or publish something real goes ahead only when five things hold: it is authorized, it stays within that authorization, it names an established actor, it leaves a record, and it traces to an intent. The system that admits the act establishes these, not the actor. The same five apply to a person and to an AI agent. [Strata sets them out in full](/strata/#when-an-act-may-go-ahead).

These five state the ideal. Where no system yet checks one of them, the practice reports each such place it knows of, and does not assume the condition holds.

## ${FORMAT_SECTION.title}

The governed record is kept in a format called Enterprise Architecture OKF. People read its documents, and agents use the header on each one to find what bears on their work.

${EAOKF_INTRO}

${MODELS_PARAGRAPH}`;

// The page's words after its main heading, whole, as Markdown.
function pageMarkdown() {
  return HOME_DEFINITION + "\n\n" + BODY_MARKDOWN;
}

// The body as the page shows it: rendered by the caller's marked, with the format's section
// given its address. A heading that no longer matches stops the build.
function bodyHtml(parse) {
  const html = parse(BODY_MARKDOWN);
  const plain = "<h2>" + FORMAT_SECTION.title + "</h2>";
  if (html.split(plain).length !== 2) throw new Error("lib/eaokfContent.js: the format's section is not found once in the page");
  return html.replace(plain, '<h2 id="' + FORMAT_SECTION.id + '">' + FORMAT_SECTION.title + "</h2>");
}

module.exports = { PAGE_NAME, FORMAT_SECTION, EAOKF_INTRO, BODY_MARKDOWN, pageMarkdown, bodyHtml };
