// Pinned commits and the currency basis computed from them. COMMONJS
// DELIBERATELY, and that is the whole point of this file existing.
//
// WHY IT EXISTS. lib/models.js is ESM; lib/aiDigestCore.js is CommonJS
// and must stay so (its own header: it runs both through Next's pipeline
// and as a plain `node` postbuild script, which cannot `import` ESM).
// Because the digest could not import the pages' constants, its currency
// sentence was written BY HAND -- and on 2026-08-26 it went live saying
// "The site's Whole-Model Views and assessment pages read PINNED
// commits", which is false for the SDLC Whole-Model View, whose
// short-form cells come from `main`.
//
// That is the same one-basis-claim-about-a-two-basis-page defect the
// currency field had just corrected ON THE PAGE, restated on /llms.txt
// IN THE SAME COMMIT. DTOG found it
// (briefs/dtog/2026-08-26-10-DTOG-review-of-the-currency-basis-field.md
// §3.1-3.2) and named the right fix: "the sentence is wrong because it
// was written by hand; correcting the words leaves the mechanism that
// produced them."
//
// So the constants and the derivation live here, in the module system
// BOTH consumers can reach, and neither consumer states a currency fact
// it did not compute.

// ---------------------------------------------------------------------
// SDLC pin history. Moved here from lib/models.js 2026-08-26 unchanged.
//
// Pinned to a specific commit, not `main` -- the assessment set needs a
// checkable citation the same way short_form.yml already carries one
// (source_matrix_version/source_matrix_commit). Bump both together when
// the model's content next changes meaningfully -- don't let this drift
// to a newer commit while short_form.yml cites the old one, or the two
// derived views would disagree about their source.
// This drifted anyway, from 2026-07-26 to 2026-08-26: five bumps moved
// this pin and none moved short_form.yml's citation, which stayed at
// 4730189. Re-verified and realigned to cb6ffd1 on 2026-08-26 (that
// repo's own commit 0c9b887) -- all 65 cells compared at both commits,
// 0 definitions rewritten, so the compression had stayed faithful the
// whole time and only the citation was wrong. The instruction above was
// correct and was simply not executed; the check meant to catch that was
// keyed to a git TAG and so reported stale continuously, which is why a
// month of drift produced no usable signal.
// 2026-08-25: bumped to cb6ffd1 for the stale family-scope line, which
// read "(SDLC, and PDLC/Prioritization once their own repos exist)"
// after both repos existed -- the site had been rendering a superseded
// claim for 24 days. PINNED TO cb6ffd1 AND NOT TO origin/main
// DELIBERATELY: HEAD adds only BETA/, which nothing here fetches, and
// BETA/ is slated for removal -- a history rewrite would 404 every
// pinned fetch on a live public site. cb6ffd1 is its parent and survives
// the removal of a later commit.
// The full bump-by-bump history stays in lib/models.js above the fetch
// helpers that use these URLs.
// 2026-10-06: moved to df8735b, tag v1.3.0 (OKF-TOGAF#143 and #156, on "I ratify
// #143's twelve clauses. Ship D11. David Facer 10/6/2026" and "Publish v1.3.0 as
// 103-CC shows it"): STD-SHARED-INTELLIGENCE v1.1 carries twelve D1-D3
// verification statements, and D11 is rewritten. scripts/sdlc-release-self-test.js
// checks the release at this pin.
// 2026-10-08, OKF-TOGAF#169: the SDLC pin moves to de2668a (v1.3.1), PDLC to
// c5967ef (v1.2.2), Portfolio Prioritization to 5edc31d (v1.4.1). Each patch
// corrects a line found by an outside reading of /llms-full.txt -- a shared-
// layer citation, two version lines, the level-names line -- and changes no
// level, transition or verification. SDLC_SHORT_FORM_PINNED_COMMIT stays:
// v1.3.1 does not touch short_form.yml or the shared layer.
// 2026-10-16, OKF-TOGAF#200: both SDLC pins move to 53c3295, tag v1.4.0, on "I
// ratify STD-SHARED-INTELLIGENCE v1.2 as DTOG-200-fixes settles it ... -- David
// Facer 10/15/2026": the shared layer at v1.2 reads the same from every
// function's chair, and D1 and D3 at D require that no function keeps its own
// version. The short form at 53c3295 cites source_matrix_commit 58e352d, the
// release's text commit, and its cells were re-verified there, unchanged.
// Later the same day, both SDLC pins move to 7e0e073, tag v1.4.1, on "Release
// SDLC v1.4.1 for the status line's v1.1 citation as 361-CC describes, and push
// it with the site's pin -- David Facer 10/15/2026": the matrix's closing status
// line now cites the layer at v1.2; no level, transition or cell changed.
// 2026-10-17, OKF-TOGAF#204: both SDLC pins move to bedce3d, tag v1.4.2, on the
// owner's #204 plan line and "Approve the family file's text as
// DTOG-family-levels-text gives it; CC lands it in SDLC's #204 release -- David
// Facer 10/17/2026": family_maturity_levels.md (STD-FAMILY-LEVELS v1.0) lands
// beside the layer, and the pages read the level names from it here
// (lib/familyLevels.js). No level, transition or cell changed; the short form
// cites f87a1ff, the release's text commit, its cells re-verified unchanged.
// Later the same day, OKF-TOGAF#205: both SDLC pins move to 475bdcb, tag v1.4.3, on "Build
// SDLC's layout release as 419-CC plans it, with 420-CC's amendments -- David Facer
// 10/17/2026": the matrix and the layer in the family's common form, read here through the
// vendored family parser (lib/sdlc-reader.js), and sdlc_transition_states_d4_d13.md retired, the
// matrix being the one home of D4-D13's transitions. No word of the model changed. The
// Whole-Model View's D4-D13 transitions now come from the matrix, so seven passages where the
// retired file had drifted from it read as the matrix does: six by punctuation, and D12's
// sustainment by words ("delivery-runtime", the matrix's since 2026-07-27). The short form
// cites 5c59b11, the release's text commit, its cells re-verified unchanged.
// 2026-11-18, OKF-TOGAF#213 step 1 (1112-CC, 598-DT2): both SDLC pins move to 88159c8, tag v1.5.0,
// which carries STD-SHARED-INTELLIGENCE v1.3 (ratified 2026-10-18). PDLC's and Product Marketing's
// D1-D3 pins stay at what their own tags cite until their releases.
// 2026-12-29, OKF-TOGAF#305: both SDLC pins move to 24a273a, tag v1.6.1: code review (D8) rewritten, a no-guessing
// rule beside the guardrail rule, and STD-SHARED-INTELLIGENCE v1.5. PDLC and Product Marketing cite that tag at
// their own releases, so their pins and D1-D3 sources move with it (OKF-TOGAF#306).
const SDLC_PINNED_COMMIT = "24a273a9ae3892931ede98466f09b3fe56d19778";
// The tag at this pin, shown on every readout written from it (OKF-TOGAF#217). Moves with the pin.
const SDLC_VERSION = "v1.6.1";
// THE SDLC SHORT FORM HAS ITS OWN PIN, 2026-10-02 (Ring 3, OKF-TOGAF#141; on
// David's word, "SDLC short form pinned at 0c9b887 (11-CC §3)"). It read `main`
// until today. At SDLC_PINNED_COMMIT above, short_form.yml still cites
// source_matrix_commit 4730189 -- the very drift the paragraph above records
// and 0c9b887 fixed. At 0c9b887 it cites cb6ffd1, which IS the model-text pin,
// so the two derived views agree about their source, as that paragraph asks.
// The cells are identical at both commits; only the citation differs.
// THE ONE CONDITION: 0c9b887 comes after BETA/ was added, so a history rewrite
// removing BETA/ would 404 this fetch. Remove BETA/ by an ordinary commit.
// 2026-10-06: moved to df8735b with the model pin. At df8735b short_form.yml
// cites source_matrix_commit a60f48d, one commit earlier; the matrix and the
// shared layer are byte-identical between a60f48d and df8735b (git diff empty),
// which is the check that file's own header names. D11's five cells are
// re-compressed there and its flag is gone.
// 2026-10-16: moved to 53c3295 with the model pin (v1.4.0, OKF-TOGAF#200), so
// both SDLC views read one release again.
// 2026-10-17: moved to bedce3d with the model pin (v1.4.2, OKF-TOGAF#204), then to 475bdcb
// with it (v1.4.3, OKF-TOGAF#205).
const SDLC_SHORT_FORM_PINNED_COMMIT = "24a273a9ae3892931ede98466f09b3fe56d19778";
// 2026-10-08, later the same day: PDLC to 418a0df (v1.2.3), its level-names line naming all four models.
// 2026-10-17, OKF-TOGAF#207 with a #205 commit: PDLC to c6b5d6b, tag v1.2.4, on "Build PDLC's two releases as 442-CC plans them, with 225-DT2's answers and additions -- David
// Facer 10/17/2026": the names
// section points to the family file, D1-D3 stand under their range heading, the model stops describing
// the other models, and Pre-AI and Exempt are named by their source. Every field the pages read is the
// same as at v1.2.3, 192 of 192.
// The same day, OKF-TOGAF#205: moved to 21a6d87, tag v1.2.5, the model's layout release under the same
// line: D4-D12's tables in the family's common form, every cell word for word. The whole model is read
// through the family parser from here (lib/model-reader.js).
// 2026-11-14, OKF-TOGAF#221: moved to f694e6d, tag v1.3.0 (OKF-TOGAF 997-CC): D4 and D11 gain the
// owner's clauses for a product that contains AI. Of the 276 fields PDLC's pages read, six change,
// each by one added sentence: Level C, the B-C transition and its verification, in D4 and in D11.
// The other 270 are the same as at v1.2.5. The notes that carry each clause to D and E are not a
// page field; the full-text digest, which reads the whole matrix, carries them.
// 2026-11-18, OKF-TOGAF#213 step 2 (1114-CC): PDLC to fa8afe8, tag v1.4.0, which cites STD-SHARED-INTELLIGENCE
// v1.3 at SDLC v1.5.0; its D1-D3 source moves with it to 88159c8.
// 2026-12-29, OKF-TOGAF#306: PDLC to af1b587, tag v1.5.1, which cites STD-SHARED-INTELLIGENCE v1.5 at SDLC v1.6.1;
// its D1-D3 source moves with it to 24a273a.
const PDLC_PINNED_COMMIT = "af1b58753ee6295083395ab4f4dcc047f0ba2245";
// The tag at this pin, shown on every readout written from it (OKF-TOGAF#217). Moves with the pin.
const PDLC_VERSION = "v1.5.1";
// PDLC's D1-D3 -- the shared layer and its short-form cells -- at the SDLC tag PDLC cites,
// v1.4.0, as Product Marketing's are at the tag it cites (OKF-TOGAF#205). Until 2026-10-17 they
// came through SDLC_PINNED_COMMIT. SDLC v1.4.3 writes the layer in the family's common form,
// which the PDLC page's reader does not take, and PDLC's own layout release moves its citation
// (STD-MODEL-PARTS v1.1 section 8). The layer is byte-identical at v1.4.0 and v1.4.2, and the
// D1-D3 cells the same at v1.4.0, v1.4.2 and v1.4.3, so the page reads as it did.
// 2026-10-17, with PDLC's v1.2.4: moved to 475bdcb, tag v1.4.3, the layer's common-form tag, which
// PDLC's basis line now names. The layer is read there through the family parser; its fields read the
// same as at v1.4.0.
const PDLC_D1_D3_SOURCE_COMMIT = "24a273a9ae3892931ede98466f09b3fe56d19778";
// 2026-10-17, OKF-TOGAF#207 with a #205 commit: Portfolio Prioritization moves to 2d425c2, tag
// v1.4.2, on "Build Prioritization's two releases and the parser's table reading as 433-CC plans them,
// with 223-DT2's answers -- David Facer 10/17/2026": the names section points to the family
// file, the model and its README stop describing the other models, and it says it scores A to E only.
// Every dimension field the pages read is the same as at v1.4.1, 48 of 48; the Strategic Value
// Matrix files and the deep dives are unchanged.
// The same day, OKF-TOGAF#205: moved to 893feeb, tag v1.4.3, the model's layout release under the
// same line: its three tables in the family's common form, every cell word for word. The whole model
// is read through the family parser from here (lib/model-reader.js).
const PRIORITIZATION_PINNED_COMMIT = "893feeb8588584ae940aa802e31a3a322199343c";
// The tag at this pin, shown on every readout written from it (OKF-TOGAF#217). Moves with the pin.
const PRIORITIZATION_VERSION = "v1.4.3";
// EA, added 2026-09-12 with the model's first appearance on the site.
// Pinned at the v1.0.1 commit, and BOTH sources read that one basis --
// short-form cells and full model text alike -- so this page is
// single-basis from the start rather than inheriting SDLC's mixed shape.
//
// v1.0.1 and not v1.0.0 deliberately. The matrix published at v1.0.0
// declared itself "Version 0.1.0-draft ... Not locked, not released, not
// registered" INSIDE THE TAG THAT RELEASED IT, and short_form.yml carried
// no source_matrix_version/source_matrix_commit at all. v1.0.1 corrects
// both and changes no cell content: sha256 over the sorted 45-cell set is
// identical at the two versions. v1.0.0 is deliberately not re-tagged, so
// this pin must stay at v1.0.1 or later -- pinning back to v1.0.0 would
// serve the draft header to readers.
// MOVED TO v1.1.0 2026-09-15, on David's instruction. v1.1.0 adds D10
// Shared language (Vocabula) -- ten dimensions, 50 short-form cells,
// no existing cell changed. Until this pin moved, the released model
// carried ten dimensions and this site served nine, correctly and
// silently, because the pin is the site's statement of what it shows.
// THE SITE PIN IS A RELEASE SURFACE AND WAS NOT ON THE RELEASE ACT'S
// OWN LIST (briefs/2026-09-15-vocabula/09-CC section 4): matrix, short
// form, source_matrix_* fields, changelog, STD-EA-MM, the rehomed note
// -- and not this constant, which lives in another repo. Found by DTOG
// observing the live page render nine, and traced here.
// Moved to v1.1.1 2026-09-15: two corrections inside D10, no dimension
// added and no short-form cell changed, so the page count and the digest
// sentence do not move with this one.
// Moved to v1.1.3 2026-10-17 (OKF-TOGAF#207), the wording release under
// STD-MODEL-PARTS v1.1 section 8 row 4. Compared field by field against the
// old pin, both read over HTTPS through this site's own parser: ten
// dimensions, the same ids, and NO page field differs on any of them; the
// fifty short-form level cells are identical. One cell changes on purpose --
// D6's flag said collapsing the dimension would take the model to EIGHT,
// right at v1.0.0 and wrong from v1.1.0 when D10 arrived. It reads nine.
// Moved to v1.1.4 2026-10-17 (OKF-TOGAF#205), the layout release: the matrix in
// the family's common form, and EA read through the family parser from here.
// Two things moved at once, so both were compared before this pin: the old
// reader at v1.1.3 against the family parser at v1.1.4, ten dimensions each,
// the same ids, and ZERO fields differ.
const EA_PINNED_COMMIT = "22a7b2b9fe4892f4ee1373312f2c3aa297354be4";
// The tag at this pin, shown on every readout written from it (OKF-TOGAF#217). Moves with the pin.
const EA_VERSION = "v1.1.4";

// The fifth family member, live 2026-10-16 (OKF-TOGAF#198): the AI-Native
// Product Marketing Maturity Model at its v1.0.0 tag. Its matrix renders D1-D3
// and D10 from their sources and its short form holds only the seven
// dimensions it writes itself, so the page takes D1-D3's cells from SDLC's
// short form (SDLC_SHORT_FORM_PINNED_COMMIT, v1.4.1, the tag the model cites)
// and D10's from EA's.
// Moved to v1.0.1 the same day (202-DT2, on the owner's line): D10 carries EA
// D10's emphasis, as a text inherited by reference should. The short form did
// not change, so its cells read the same at both.
// 2026-10-17, OKF-TOGAF#207 with a #205 commit: moved to 8c7dc90, tag v1.0.2, on "Build Product
// Marketing's two releases as 429-CC plans them, with 222-DT2's answers and the flag wording in
// 430-CC -- David Facer 10/17/2026": the names section points to the family file, the review
// boundaries stop describing the other models, Pre-AI and Exempt are named by their source (EA's
// text at v1.1.2, which the assessment already reads), and the two flags are worded to follow their
// dimensions. Every dimension field the pages read is the same as at v1.0.1; the flags' words are
// what change on the page.
// The same day, OKF-TOGAF#205: moved to c475da9, tag v1.0.3, the model's layout release under the
// same line: a Flags section, the common title for the reading rules, the vantage marker; no word
// changed. The whole model is read through the family parser from here (lib/model-reader.js).
// 2026-11-18, OKF-TOGAF#213 step 3 (1116-CC): moved to b92fb6a, tag v1.1.0, which renders D1-D3 from
// STD-SHARED-INTELLIGENCE v1.3 at SDLC v1.5.0; its D1-D3 source moves with it to 88159c8.
// 2026-12-29, OKF-TOGAF#306: moved to 46d8294, tag v1.2.0, which renders D1-D3 from STD-SHARED-INTELLIGENCE v1.5 at
// SDLC v1.6.1; its D1-D3 source moves with it to 24a273a.
const PRODUCT_MARKETING_PINNED_COMMIT = "46d8294670dc85cf7d824d5d6a65cd1731affc60";
// The tag at this pin, shown on every readout written from it (OKF-TOGAF#217). Moves with the pin.
const PRODUCT_MARKETING_VERSION = "v1.2.0";
// D10's cells at the EA tag the model cites, v1.1.2. The EA page itself stays
// at EA_PINNED_COMMIT (v1.1.1); v1.1.2 changed only EA's README, so D10's cells
// are the same at both -- this pin is the commit the model names, not a newer
// reading of EA.
const PRODUCT_MARKETING_D10_SOURCE_COMMIT = "2688129234b59c0f9a864512fbe68eadad41aabe";
// PDLC's Pre-AI and Exempt (OKF-TOGAF#207): from its v1.2.4 the model names STD-EA-MM's text at
// v1.1.2 as their source, and its assessment page reads them there, as Product Marketing's does.
// Its own pin, though the same commit, so each model's source moves only with that model.
const PDLC_THRESHOLD_STATES_SOURCE_COMMIT = "2688129234b59c0f9a864512fbe68eadad41aabe";
// D1-D3's cells at the SDLC tag the model cites, v1.4.1, as D10's are at the EA
// tag it cites. Until 2026-10-17 they came through SDLC_SHORT_FORM_PINNED_COMMIT,
// which was v1.4.1 too; SDLC v1.4.2 (OKF-TOGAF#204) moved that pin and changed no
// cell, and the page keeps reading the commit the model names.
const PRODUCT_MARKETING_D1_D3_SOURCE_COMMIT = "24a273a9ae3892931ede98466f09b3fe56d19778";

const shortSha = (sha) => String(sha).slice(0, 7);

// Each entry describes what a Whole-Model View actually fetches, keyed to
// the same constants the fetchers build their URLs from. If a pin moves,
// these move with it, because there is no second copy.
//
// `basis: "floating"` is not a defect -- lib/aiDigestCore.js floats on
// purpose and says why. The field exists so a reader can tell WHICH,
// not so everything ends up pinned.
// EVERYTHING IS NOW PINNED, 2026-10-02, and the paragraph above is kept as
// true of its time. Ring 3 (OKF-TOGAF#141) made a model change reach this site
// only through a site commit that moves a pin, because that commit passes the
// Work Item deploy gate and a model's own `main` passes nothing. The `floating`
// basis stays a legal value of this field; no source carries it today.
const MODEL_CURRENCY = {
  sdlc: {
    label: "AI-Native SDLC Maturity Model",
    sources: [
      { what: "short-form cells", basis: "pinned", ref: shortSha(SDLC_SHORT_FORM_PINNED_COMMIT) },
      { what: "full model text", basis: "pinned", ref: shortSha(SDLC_PINNED_COMMIT) },
    ],
  },
  pdlc: {
    label: "AI-Native PDLC Maturity Model",
    sources: [
      { what: "short-form cells", basis: "pinned", ref: shortSha(PDLC_PINNED_COMMIT) },
      { what: "full model text", basis: "pinned", ref: shortSha(PDLC_PINNED_COMMIT) },
      { what: "shared D1-D3 layer and short-form cells", basis: "pinned", ref: shortSha(PDLC_D1_D3_SOURCE_COMMIT) },
      { what: "Pre-AI and Exempt text, from the EA model", basis: "pinned", ref: shortSha(PDLC_THRESHOLD_STATES_SOURCE_COMMIT) },
    ],
  },
  prioritization: {
    label: "AI-Native Portfolio Prioritization Maturity Model",
    sources: [
      { what: "short-form cells", basis: "pinned", ref: shortSha(PRIORITIZATION_PINNED_COMMIT) },
      { what: "full model text", basis: "pinned", ref: shortSha(PRIORITIZATION_PINNED_COMMIT) },
      // 2026-10-01, v1.3.0: the Strategic Value Matrix page's three sources,
      // read at the same pin -- one basis throughout.
      { what: "Strategic Value Matrix frame", basis: "pinned", ref: shortSha(PRIORITIZATION_PINNED_COMMIT) },
      { what: "Strategic Value Matrix sample", basis: "pinned", ref: shortSha(PRIORITIZATION_PINNED_COMMIT) },
      { what: "Strategic Value Matrix conformance cases", basis: "pinned", ref: shortSha(PRIORITIZATION_PINNED_COMMIT) },
    ],
  },
  ea: {
    label: "AI-Native EA Maturity Model",
    sources: [
      { what: "short-form cells", basis: "pinned", ref: shortSha(EA_PINNED_COMMIT) },
      { what: "full model text", basis: "pinned", ref: shortSha(EA_PINNED_COMMIT) },
    ],
  },
  productmarketing: {
    label: "AI-Native Product Marketing Maturity Model",
    sources: [
      { what: "short-form cells", basis: "pinned", ref: shortSha(PRODUCT_MARKETING_PINNED_COMMIT) },
      { what: "full model text", basis: "pinned", ref: shortSha(PRODUCT_MARKETING_PINNED_COMMIT) },
      { what: "shared D1-D3 short-form cells", basis: "pinned", ref: shortSha(PRODUCT_MARKETING_D1_D3_SOURCE_COMMIT) },
      { what: "D10 short-form cells, from the EA model", basis: "pinned", ref: shortSha(PRODUCT_MARKETING_D10_SOURCE_COMMIT) },
    ],
  },
};

const distinctBases = (m) => new Set(m.sources.map((s) => `${s.basis}:${s.ref}`));

// One sentence a reader can check, and a mixed page says so.
function currencyBasisLine(key) {
  const m = MODEL_CURRENCY[key];
  if (!m) return "";
  const parts = m.sources.map(
    (s) => `${s.what} ${s.basis === "floating" ? "current at main" : `pinned at ${s.ref}`}`
  );
  return `Currency basis: ${parts.join("; ")}.${
    distinctBases(m).size > 1
      // "its sources'" and not "the model's": PDLC's third basis is a
      // commit in the SDLC repo, for the D1-D3 layer PDLC inherits by
      // reference. Two repos, not two points in one model's history.
      ? " These are different bases, so this page can render content from more than one point in its sources' history."
      : " One basis throughout."
  }`;
}

// The digest's own line. COMPUTED, including its claim about the pages --
// which is the clause that was false when a human wrote it. It reads
// MODEL_CURRENCY rather than asserting a summary of it, so a page that
// becomes mixed (or stops being mixed) changes this sentence without
// anyone remembering to.
function digestCurrencyLine() {
  const mixed = Object.keys(MODEL_CURRENCY).filter((k) => distinctBases(MODEL_CURRENCY[k]).size > 1);
  const pagesClause = mixed.length
    ? `The site's Whole-Model Views do NOT share this basis, and they do not all share one basis with each other: ${mixed
        .map((k) => `the ${k.toUpperCase()} view reads ${MODEL_CURRENCY[k].sources
          .map((s) => `${s.what} ${s.basis === "floating" ? "at main" : `pinned at ${s.ref}`}`)
          .join(" and ")}`)
        .join("; ")}. Each of those pages states its own basis where it renders.`
    : "The site's Whole-Model Views each read a single pinned basis, stated on the page.";
  // PINNED 2026-10-02 (Ring 3, OKF-TOGAF#141). This sentence used to say the
  // digest read `main`, was always current and was NOT pinned -- true until
  // today. It is now computed from the same constants the digest's fetches use.
  return (
    `CURRENCY BASIS: this digest reads every model at the commit this site pins for it, not at \`main\` — SDLC at ${shortSha(SDLC_PINNED_COMMIT)}, PDLC at ${shortSha(PDLC_PINNED_COMMIT)}, Prioritization at ${shortSha(PRIORITIZATION_PINNED_COMMIT)}, EA at ${shortSha(EA_PINNED_COMMIT)}, Product Marketing at ${shortSha(PRODUCT_MARKETING_PINNED_COMMIT)} — so a model release reaches it when a site commit moves the pin. ` +
    pagesClause +
    " Same sources, different points in their history: when this digest and a model page disagree, that is temporal skew between two correct renderings, not an error in either, and this sentence is here so a reader can tell which is which rather than discovering it."
  );
}

// Each model's version, by the key its assessment and the readout service use (OKF-TOGAF#217).
const MODEL_VERSIONS = {
  sdlc: SDLC_VERSION,
  pdlc: PDLC_VERSION,
  prioritization: PRIORITIZATION_VERSION,
  ea: EA_VERSION,
  prodmar: PRODUCT_MARKETING_VERSION,
};

module.exports = {
  MODEL_VERSIONS,
  SDLC_PINNED_COMMIT,
  SDLC_SHORT_FORM_PINNED_COMMIT,
  PDLC_PINNED_COMMIT,
  PDLC_D1_D3_SOURCE_COMMIT,
  PDLC_THRESHOLD_STATES_SOURCE_COMMIT,
  PRIORITIZATION_PINNED_COMMIT,
  EA_PINNED_COMMIT,
  PRODUCT_MARKETING_PINNED_COMMIT,
  PRODUCT_MARKETING_D10_SOURCE_COMMIT,
  PRODUCT_MARKETING_D1_D3_SOURCE_COMMIT,
  MODEL_CURRENCY,
  currencyBasisLine,
  digestCurrencyLine,
};
