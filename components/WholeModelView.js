import { Fragment, useState, useEffect, useRef, useCallback, useLayoutEffect, useMemo } from "react";
import Link from "next/link";
import Layout from "./Layout";
import useAddressState from "./useAddressState";

const { parseMarks, stripMarks } = require("../lib/inline-marks");

// OKF-TOGAF#203: a model's **bold** and *italic* marks, rendered as <strong>
// and <em> rather than printed as asterisks. React elements only -- model text
// never becomes HTML. An asterisk that does not pair stays a character.
function MarksNodes({ nodes }) {
  return nodes.map((n, i) => typeof n === "string" ? n
    : n.strong ? <strong key={i}><MarksNodes nodes={n.strong} /></strong>
    : <em key={i}><MarksNodes nodes={n.em} /></em>);
}
function Marks({ text }) {
  return <MarksNodes nodes={parseMarks(text)} />;
}

const { matrix } = require("../lib/address-codecs");
const { placeOf } = require("../lib/assessment-steps");
const { keyStep, scrollBy, underMove } = require("../lib/level-stack");

// Shared by all four models' Whole-Model Views (SDLC, PDLC,
// Prioritization, EA) -- originally built for SDLC alone
// (pages/models/sdlc/whole-model-view.js), extracted here once PDLC and
// Prioritization needed the identical interaction with different data.
// `deepDiveBasePath` started null/undefined for PDLC and Prioritization
// (no Deep-Dive pages existed yet, so dimension names and the popover's
// own link rendered as plain text instead of a Link); both now point at
// real routes. EA, added 2026-09-12, passes no path at all and exercises
// that original branch again -- its Deep-Dive pages are a tracked work
// item and a link to a 404 would be worse than no link. So the sentence
// that used to read "all three models have Deep-Dive pages" is now false
// of the family and the optional branch is load-bearing, not legacy.
//
// ===========================================================================
// MOVE 2, 2026-09-11 -- the navigation pass. OKF-TOGAF#118's successor,
// specified in briefs/2026-09-11-level-header/02-DTOG, geometry ruled in
// 05-DT2, and given the go by David: "Move 2 is a go. Rail on SDLC and PDLC,
// below-layout on Prioritization per 05-DT2. Design floor is 1920x1200; below
// that, horizontal scroll is accepted -- no responsive breakpoint, no cap
// change."
//
// WHAT IT REPLACED: hover revealed a definition, click revealed transitions,
// click again reached the rest. Three interactions to read one cell, two of
// them disclosures. THE RULE NOW: three scopes, three places, nothing hidden.
//   * the MATRIX is the model    -- every row, every column
//   * the RAIL   is the cell     -- one row, one column
//   * the BAND   is the dimension -- one row, all five columns
// Selection REPLACES content; it never uncovers it. No hover state carries
// meaning, and there is no <details> anywhere -- a disclosure inside the fix
// for disclosures is the page arguing against itself.
// ===========================================================================

const LEVELS = ["A", "B", "C", "D", "E"];

// Header rule lengths, A->E. Ordinality is a true property of A-E and
// deserves an encoding; LENGTH says "further along" where HUE says
// "better or worse". A bar has no scale, no units and no zero, so it
// cannot be totalled and carries no valence -- nothing about a short bar
// says failure, where #a32d2d does. If it ever reads as ornament it is
// the first thing to cut, and the header survives without it.
// (briefs/2026-09-11-level-header/01- section 2, OKF-TOGAF#118.)
// David reviewed it live 2026-09-11: "It reads as a progression."
const BAR_WIDTHS = [22, 34, 46, 58, 70];

// RAIL WIDTH AND GAP, retuned 2026-09-11 on David's report: "the width is a bit
// more than necessary and the padding to its right is more than necessary. This
// results in Column E getting clipped."
//
// MEASURED FIRST. At a 1440 viewport the matrix got 673px, the table held at its
// 760px min-width, and 89px were hidden -- column E is 118px wide and only 30px
// of it was visible. That is the clip, reproduced.
//
// WHERE THE WIDTH CAME BACK FROM, and why mostly NOT from the rail: 02-DTOG §3
// measured the rail's prose at ~337px, about 47 characters -- already sitting on
// the FLOOR of the comfortable 45-75 band. Narrowing the rail is the expensive
// lever, so it gives up only 8px here and .wmv-detail's own padding drops 18->14
// to hand that back to the prose. The other 88px come from space that was doing
// nothing: the gap, and .stage--wide's 64px side padding (see globals.css).
const RAIL_WIDTH = 352;   // was 360
const RAIL_GAP = 16;      // was 24
const RAIL_STICKY_TOP = 24;

// ---------------------------------------------------------------------------
// GEOMETRY BY MODEL -- 05-DT2's ruling, and the ONE place it is decided.
//
// "The family's uniformity lives in the pattern's invariants -- three scopes
// always visible, never empty, selection replaces, one click or one arrow,
// every cell addressable -- and every model carries all of them. GEOMETRY is
// per model, chosen by the measured ratio."
//
// Every model carries every invariant. Only the PLACE of the detail differs:
//   rail  -- detail beside the matrix. SDLC (13 rows), PDLC (12), EA (9).
//   below -- detail beneath at full width. Prioritization (3 rows), where the
//            rail would be TALLER than the matrix: measured, its matrix is
//            412px under the rail against a 560-750px rail, so the matrix
//            would float in a corner beside an empty column. That is not an
//            exception to the pattern; it is the pattern's second geometry.
//
// WHAT AN UNLISTED MODEL GETS: "rail", stated here rather than discovered --
// the standing-controls discipline DT2 required of kanban.js in
// briefs/2026-09-11-attestation-warrant/15-DT2 section 3, applied to this
// router for the same reason. EA is not listed because it has no page yet;
// when it lands it takes the default, which is the geometry DT2 ruled for it.
const GEOMETRY_BY_MODEL = {
  "/models/prioritization/whole-model-view": "below",
};
const DEFAULT_GEOMETRY = "rail";
function geometryFor(crumbHref) {
  return GEOMETRY_BY_MODEL[crumbHref] || DEFAULT_GEOMETRY;
}

function nextLevel(l) {
  const i = LEVELS.indexOf(l);
  return i < LEVELS.length - 1 ? LEVELS[i + 1] : null;
}

// ---------------------------------------------------------------------------
// THE RAIL -- one row, one column. Rule 5: it holds only what CHANGES when you
// move. The dimension's own prose is constant across all five levels, so it
// lives in the band and not here; that is also the only reason the longest
// cell fits without the rail growing its own scrollbar.
function CellDetail({ dim, level, levelNames, deepDiveBasePath, geometry }) {
  const next = nextLevel(level);
  const transition = next ? dim.transitions[`${level}-${next}`] : null;
  return (
    <div className={`wmv-detail wmv-detail--${geometry}`} aria-live="polite">
      <div className="wmv-detail-head">
        <span className="wmv-detail-level">{level}</span>
        <span className="wmv-detail-name">{levelNames[level]}</span>
        <span className="wmv-detail-id">{dim.id} &middot; <Marks text={dim.name} /></span>
      </div>

      {dim.transitionCaution && (
        <p className="wmv-detail-caution">&#9888; {dim.transitionCaution}</p>
      )}

      {/* A dimension-level open question, rendered wherever that dimension
          is inspected. Added 2026-09-12 with the EA model, whose D4, D5 and
          D6 ship flagged under the ratified flags-not-blockers disposition
          -- the cell content is accurate as drafted and the question behind
          the dimension is still open.

          Only models that PASS a flag get one. SDLC carries a flag on D11
          and deliberately does not pass it here, because its Deep-Dive page
          renders the same text under "Under review." and duplicating it at
          this layer costs scannability for nothing. EA has no Deep-Dive
          pages yet (its own work item), so for EA this is the only place
          the flags exist -- and WP-EA-01 requires them rendered visibly
          rather than dropped. Same field, two correct answers, decided per
          model by the route rather than here. */}
      {dim.flag && (
        <p className="wmv-detail-flag">&#9873; <strong>Open question.</strong> <Marks text={dim.flag} /></p>
      )}

      <div className="wmv-detail-section">
        <div className="wmv-detail-label">Definition</div>
        <p><Marks text={dim.levels[level]} /></p>
      </div>

      <div className="wmv-detail-section">
        <div className="wmv-detail-label">{next ? `Transition to ${next}` : "Sustainment"}</div>
        {next ? (
          transition ? (
            <>
              <p><Marks text={transition.text} /></p>
              {transition.verification && (
                <p className="wmv-detail-verification">
                  <strong>Verification:</strong> <Marks text={transition.verification} />
                </p>
              )}
            </>
          ) : (
            <p className="wmv-detail-pending">Transition notes not yet drafted for this dimension.</p>
          )
        ) : dim.sustainment ? (
          <p><Marks text={dim.sustainment} /></p>
        ) : (
          <p className="wmv-detail-pending">Sustainment notes not yet drafted for this dimension.</p>
        )}
      </div>

      {deepDiveBasePath && (
        <p className="wmv-detail-link">
          <Link href={`${deepDiveBasePath}/${dim.id.toLowerCase()}`}>Full Deep-Dive &rarr;</Link>
        </p>
      )}
    </div>
  );
}

// THE BAND -- one row, all five columns. Rule 6: always open, row-scoped, and
// constant as you move across the levels, which is precisely why it is NOT in
// the rail. `desc` is present on all 37 dimensions across the four models;
// `sustainment` is present on 31 of 37, so "Where it ends" carries the same
// not-yet-drafted line the detail uses rather than rendering an empty section.
// (28/22 before EA. Both figures recomputed by parsing all four models, not
// by adding nine to the old number -- EA's descriptions needed a parser fix
// to be captured at all, so the arithmetic would have been wrong.)
// [2026-10-03, OKF-TOGAF#142, recomputed the same way, from the built pages'
// data: 38 dimensions across the four models (EA now has ten), with `desc`
// on all 38 and `sustainment` on all 38 -- D1-D3 of SDLC and PDLC were the
// six without, because the parser dropped them. The not-yet-drafted line
// stays for any model that lacks one.]
function DimensionBand({ dim }) {
  return (
    <section className="wmv-band" aria-live="polite">
      <div className="wmv-band-col">
        <div className="wmv-band-label">What {dim.id} measures</div>
        <p><Marks text={dim.desc} /></p>
      </div>
      <div className="wmv-band-col">
        <div className="wmv-band-label">Where it ends</div>
        {dim.sustainment
          ? <p><Marks text={dim.sustainment} /></p>
          : <p className="wmv-detail-pending">Sustainment notes not yet drafted for this dimension.</p>}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// ON A PHONE OR TABLET, 1119px wide and under (OKF-TOGAF#309, the owner's choice of 2026-12-27; 1024px until #317): one dimension at a
// time, its five levels one under another, the open one with its detail beneath. Beside a 352px rail the matrix had
// two pixels on a phone. The line above the levels stays at the top of the screen: an arrow on each side, and in the
// middle the dimension in view, which opens the list. A new dimension opens at the level being read, so the arrows
// compare one level across the model. Every model has it, whichever geometry its matrix has above that width. The
// cell is the matrix's own, so the address, the Back button and a turned tablet all keep it.
function LevelStack({ dimensions, dim, sel, select, levelNames, deepDiveBasePath, stackRef }) {
  const [listOpen, setListOpen] = useState(false);
  const lineRef = useRef(null);
  const ids = dimensions.map((d) => d.id);
  const place = placeOf(ids, dim.id);
  const nameOf = (id) => `${id}, ${stripMarks(dimensions.find((d) => d.id === id).name)}`;
  function choose(id) {
    setListOpen(false);
    select(id, sel.level);
  }
  // The list folds away with the button that was pressed, so the line takes the keyboard's place.
  function pickFromList(id) {
    choose(id);
    lineRef.current?.focus({ preventScroll: true });
  }
  function onEscape(e) {
    if (e.key !== "Escape" || !listOpen) return;
    setListOpen(false);
    lineRef.current?.focus({ preventScroll: true });
  }
  function onKeyDown(e) {
    if (!e.target.closest(".wmv-level-btn")) return;
    const next = keyStep(ids, sel, e.key);
    if (!next) return;
    e.preventDefault();
    select(next.dimId, next.level, { focus: true });
  }
  return (
    <div className="wmv-narrow" ref={stackRef}>
      <div className="wmv-top" onKeyDown={onEscape}>
        <div className="wmv-line" role="group" aria-label="Choose a dimension">
          <button type="button" className="wmv-step" onClick={() => place.before && choose(place.before)}
            aria-disabled={!place.before} aria-label={place.before ? `Back to ${nameOf(place.before)}` : "Back: this is the first"}>&lsaquo;</button>
          <button type="button" className="wmv-line-name" ref={lineRef} onClick={() => setListOpen(!listOpen)}
            aria-expanded={listOpen} aria-controls="wmv-list">
            <span className="wmv-line-id">{dim.id}</span>
            <span className="wmv-line-text"><Marks text={dim.name} /></span>
            <span className="wmv-line-place">{place.at} of {place.of} <span aria-hidden="true">{listOpen ? "\u25B4" : "\u25BE"}</span></span>
          </button>
          <button type="button" className="wmv-step" onClick={() => place.after && choose(place.after)}
            aria-disabled={!place.after} aria-label={place.after ? `On to ${nameOf(place.after)}` : "On: this is the last"}>&rsaquo;</button>
        </div>
        <div id="wmv-list" className="wmv-list" hidden={!listOpen}>
          {dimensions.map((d) => (
            <button type="button" key={d.id} className={`wmv-pick${d.id === dim.id ? " is-selected" : ""}`}
              aria-current={d.id === dim.id || undefined} onClick={() => pickFromList(d.id)}>
              <span className="wmv-line-id">{d.id}</span>
              <span>
                <Marks text={d.name} />
                {d.flag && <span className="dim-flag" title="Open question — select this dimension to read it" aria-label="Open question">&#9873;</span>}
              </span>
            </button>
          ))}
        </div>
      </div>
      <div className="wmv-levels" onKeyDown={onKeyDown}>
        {LEVELS.map((l) => {
          const open = l === sel.level;
          return (
            <div key={l} className={`wmv-level${open ? " is-open" : ""}`}>
              <button type="button" className="wmv-level-btn" tabIndex={open ? 0 : -1} aria-expanded={open} onClick={() => select(dim.id, l)}>
                <span className="wmv-level-head">
                  <span className="wmv-detail-level">{l}</span>
                  <span className="wmv-detail-name">{levelNames[l]}</span>
                </span>
                <span className="wmv-level-text"><Marks text={dim.digest[l]} /></span>
              </button>
              {open && <CellDetail dim={dim} level={l} levelNames={levelNames} deepDiveBasePath={deepDiveBasePath} geometry="stack" />}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function WholeModelView({
  levelNames, // the five names, from family_maturity_levels.md at SDLC's pin (OKF-TOGAF#204)
  dimensions,
  sourceCommit,
  currencyBasis,
  modelLabel,
  dimensionCountLabel,
  deepDiveBasePath, // e.g. "/models/sdlc/deep-dive" -- null/undefined if this model has none yet
  crumbLabel, // e.g. "AI-Native SDLC"
  crumbHref, // e.g. "/models/sdlc/whole-model-view"
  note, // optional, one line under the dek -- e.g. a model's reference pattern
}) {
  const geometry = geometryFor(crumbHref);

  // Rule 2: NEVER EMPTY. The page opens on a real cell, so there is no null
  // state to render around and no "nothing selected" branch anywhere below.
  // (The opening cell is the codec's initial state.)
  //
  // OKF-TOGAF#130: the cell lives in the address as #cell=d3-c, and the old
  // form #d3-c still resolves. A CLICK on a cell is a view and adds a history
  // step, so Back returns to the cell before; an ARROW KEY only updates the
  // address -- move 2's own reason, kept: arrowing across a 65-cell grid must
  // not bury the Back button under 65 entries.
  const codec = useMemo(() => matrix(dimensions.map((d) => d.id)), [dimensions]);
  const [sel, commit] = useAddressState(codec);
  const [railOffset, setRailOffset] = useState(0);

  const wrapRef = useRef(null);
  const railRef = useRef(null);
  const tbodyRef = useRef(null);
  const shouldFocusRef = useRef(false);
  const stackRef = useRef(null);
  const movedRef = useRef(null);
  const heldRef = useRef(null);

  const activeDim = dimensions.find((d) => d.id === sel.dimId) || dimensions[0];

  // Rule 7: every cell addressable. A click adds a step; the keyboard
  // (opts.focus) only updates the address. Deep links in -- a shared link, a
  // reload, a return -- are read by useAddressState on arrival.
  const select = useCallback((dimId, level, opts = {}) => {
    if (opts.focus) shouldFocusRef.current = true;
    movedRef.current = opts.focus ? "key" : "tap";
    heldRef.current = opts.focus ? null : tbodyRef.current?.querySelector(`[data-cell-id="${dimId}-${level}"]`)?.getBoundingClientRect().top ?? null;
    commit({ dimId, level }, { step: !opts.focus });
  }, [commit]);

  // "...and the title follows" (02-DTOG rule 7).
  useEffect(() => {
    document.title = `${activeDim.id} ${sel.level} — ${modelLabel} — Whole-Model View`;
  }, [activeDim.id, sel.level, modelLabel]);

  // Rule 3: roving tabindex means the grid is ONE tab stop. When selection
  // moves by keyboard the new cell must take focus, or the next arrow key goes
  // to whatever the browser still thinks is focused.
  useEffect(() => {
    if (!shouldFocusRef.current) return;
    shouldFocusRef.current = false;
    const el = tbodyRef.current?.querySelector(`[data-cell-id="${sel.dimId}-${sel.level}"]`);
    if (el) el.focus({ preventScroll: false });
  }, [sel]);

  // On a phone or tablet the level that closes may stand above the one that was picked, so the page can move under
  // the reader's thumb. Whatever was picked is brought back into view, with the keyboard on it. On arrival, and on
  // Back, nothing was picked and the browser keeps the place.
  useLayoutEffect(() => {
    const moved = movedRef.current, held = heldRef.current;
    movedRef.current = heldRef.current = null;
    // On a smaller laptop the text is a row of the table instead, and that is what is brought into view (OKF-TOGAF#317).
    const under = tbodyRef.current?.querySelector(".wmv-under");
    if (under?.offsetHeight) {
      if (!moved) return;
      const row = under.previousElementSibling.getBoundingClientRect(), cell = tbodyRef.current.querySelector(".cell-hit.is-selected").getBoundingClientRect();
      window.scrollBy({ top: underMove({ before: held, after: cell.top, top: row.top, bottom: under.getBoundingClientRect().bottom, screen: window.innerHeight }), behavior: "instant" });
      return;
    }
    const open = stackRef.current?.querySelector(".wmv-level.is-open");
    if (!moved || !open || !open.offsetParent) return;
    if (moved === "key") open.querySelector(".wmv-level-btn").focus({ preventScroll: true });
    const box = open.getBoundingClientRect(), line = stackRef.current.querySelector(".wmv-line");
    window.scrollBy({ top: scrollBy({ top: box.top, bottom: box.bottom, lineHeight: line.offsetHeight, screen: window.innerHeight }), behavior: "instant" });
  }, [sel]);

  // The rail is placed by the matrix's height, so it is placed again when the matrix changes size: a window made
  // wider brings the rail back (OKF-TOGAF#309), and until #317 it could then hang below the matrix.
  const [resized, setResized] = useState(0);
  useEffect(() => {
    const seen = new ResizeObserver(() => setResized((n) => n + 1));
    seen.observe(wrapRef.current);
    return () => seen.disconnect();
  }, []);

  // ---------------------------------------------------------------------
  // Rule 4: the rail ARRIVES LEVEL WITH THE ROW IT SERVES, clamped so its
  // bottom never passes the bottom of the matrix. Sticky then pins it once
  // the page scrolls past.
  //
  // useLayoutEffect, not useEffect: the offset is read and written in the same
  // frame as the selection change, so the rail does not visibly jump.
  //
  // THE TRAP THIS LAYOUT IS BUILT AROUND (02-DTOG section 4): an ancestor with
  // `overflow` other than `visible` silently makes a sticky descendant
  // non-sticky. `.grid-wrap` is `overflow-x: auto` and always has been, so THE
  // RAIL IS A SIBLING OF .grid-wrap AND NEVER A DESCENDANT OF IT. Putting it
  // inside the scroller would kill the sticky with no error and no visual clue.
  useLayoutEffect(() => {
    if (geometry !== "rail") { setRailOffset(0); return; }
    const wrap = wrapRef.current, rail = railRef.current;
    if (!wrap || !rail) return;
    const row = wrap.querySelector(`[data-cell-id="${sel.dimId}-${sel.level}"]`)?.closest("tr");
    if (!row) return;
    const raw = row.getBoundingClientRect().top - wrap.getBoundingClientRect().top;
    const maxOffset = Math.max(0, wrap.offsetHeight - rail.offsetHeight);
    setRailOffset(Math.max(0, Math.min(raw, maxOffset)));
  }, [sel, geometry, dimensions, resized]);

  function onGridKeyDown(e) {
    if (e.target.closest(".wmv-under")) return;
    const di = dimensions.findIndex((d) => d.id === sel.dimId);
    const li = LEVELS.indexOf(sel.level);
    let next = null;
    if (e.key === "ArrowRight") next = [di, Math.min(LEVELS.length - 1, li + 1)];
    else if (e.key === "ArrowLeft") next = [di, Math.max(0, li - 1)];
    else if (e.key === "ArrowDown") next = [Math.min(dimensions.length - 1, di + 1), li];
    else if (e.key === "ArrowUp") next = [Math.max(0, di - 1), li];
    else if (e.key === "Home") next = [di, 0];
    else if (e.key === "End") next = [di, LEVELS.length - 1];
    if (!next) return;
    e.preventDefault();
    select(dimensions[next[0]].id, LEVELS[next[1]], { focus: true });
  }

  const railStyle = geometry === "rail"
    ? { marginTop: railOffset, position: "sticky", top: RAIL_STICKY_TOP }
    : undefined;

  return (
    <Layout
      title={`${modelLabel} — Whole-Model View`}
      wide
      crumb={
        <>
          <a href="https://davidfacer.com">davidfacer.com</a> / aimaturitymodels.com /{" "}
          <Link href="/models">AI-Native Maturity Models</Link> /{" "}
          <Link href={crumbHref}>{crumbLabel}</Link> / Whole-Model View
        </>
      }
    >
      <h1>{modelLabel} &mdash; Whole-Model View</h1>
      <p className="dek">
        {dimensionCountLabel}, five maturity levels each.{" "}
        <span className="wmv-say-wide">Select a cell to read
        it &mdash; click, or use the arrow keys. The detail is always open.</span>
        <span className="wmv-say-narrow">Choose a dimension, then a level
        to read it. One level is always open.</span>
      </p>
      {note && <p className="wmv-note">{note}</p>}

      <div
        className={`wmv-layout wmv-layout--${geometry}`}
        style={geometry === "rail" ? { gridTemplateColumns: `minmax(0, 1fr) ${RAIL_WIDTH}px`, gap: RAIL_GAP } : undefined}
      >
        <div className="grid-wrap" ref={wrapRef}>
          <table className="wmv">
            <thead>
              <tr>
                <th className="dim-th">Dimension</th>
                {/* The letter was never missing from this page -- it was filed
                    nine rows away, in the legend, and the ONLY thing joining
                    "A" to "Nascent" was the hue. That is what the colour ramp
                    was doing here: carrying an adjacency at a distance. Marrying
                    the two deletes the legend's level half outright.
                    `is-selected` is move 2's addition: 01-DTOG section 4b was
                    explicit that no header carried an active class and that
                    move 1 must not invent one, because column selection did not
                    exist. Move 2 creates it, so the header can now say so. */}
                {LEVELS.map((l, i) => (
                  <th key={l} className={`level-th${l === sel.level ? " is-selected" : ""}`}>
                    <span className="level-head">
                      <span className="ltr">{l}</span>
                      <span className="nm">{levelNames[l]}</span>
                      <span className="bar" style={{ width: BAR_WIDTHS[i] }} />
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody ref={tbodyRef} onKeyDown={onGridKeyDown}>
              {dimensions.map((dim) => {
                const rowSelected = dim.id === sel.dimId;
                return (
                  <Fragment key={dim.id}>
                  {/* From 1120 to 1499px wide, where the rail would cut off the fifth level: the same detail, in a row
                      of its own under this one (OKF-TOGAF#317, the owner's choice of 2026-12-29). The styles show one or the other. */}
                  <tr className={rowSelected ? "is-selected" : undefined}>
                    <td className="dim">
                      {deepDiveBasePath ? (
                        <Link href={`${deepDiveBasePath}/${dim.id.toLowerCase()}`}>{dim.id}</Link>
                      ) : (
                        // Carries `dim-id` so the no-deep-dive branch gets the
                        // same mono face and right margin as the Link branch.
                        // Without it the id butts straight against the title
                        // -- "D1Architecture process". Latent since this branch
                        // was written: PDLC and Prioritization both rendered it
                        // before they had Deep-Dive pages, and EA re-exposed it.
                        // A bare `td.dim span` selector would also catch the
                        // flag marker, hence the class.
                        <span className="dim-id">{dim.id}</span>
                      )}
                      <Marks text={dim.title} />
                      {/* Marks the row so a flagged dimension is findable
                          without clicking every cell; the text itself is in
                          the detail panel. */}
                      {dim.flag && (
                        <span className="dim-flag" title="Open question — select a cell in this row to read it">
                          &#9873;
                        </span>
                      )}
                    </td>
                    {LEVELS.map((l) => {
                      const isSel = rowSelected && sel.level === l;
                      return (
                        <td className="cell" key={l}>
                          <div
                            className={`cell-hit${isSel ? " is-selected" : ""}`}
                            data-cell-id={`${dim.id}-${l}`}
                            /* Roving tabindex -- exactly one cell is tabbable,
                               so the 65-cell grid is ONE tab stop. */
                            tabIndex={isSel ? 0 : -1}
                            role="gridcell"
                            aria-selected={isSel}
                            aria-label={`${dim.id} Level ${l}, ${levelNames[l]} — ${stripMarks(dim.name)}`}
                            onClick={() => select(dim.id, l)}
                            onFocus={() => { if (!isSel) select(dim.id, l); }}
                          >
                            <Marks text={dim.digest[l]} />
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                  {rowSelected && geometry === "rail" && (
                    <tr className="wmv-under">
                      <td colSpan={LEVELS.length + 1}>
                        <CellDetail dim={dim} level={sel.level} levelNames={levelNames} deepDiveBasePath={deepDiveBasePath} geometry="under" />
                      </td>
                    </tr>
                  )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>

        <aside className="wmv-rail" ref={railRef} style={railStyle}>
          <CellDetail
            levelNames={levelNames}
            dim={activeDim}
            level={sel.level}
            deepDiveBasePath={deepDiveBasePath}
            geometry={geometry}
          />
        </aside>
      </div>

      <LevelStack
        dimensions={dimensions}
        dim={activeDim}
        sel={sel}
        select={select}
        levelNames={levelNames}
        deepDiveBasePath={deepDiveBasePath}
        stackRef={stackRef}
      />

      <DimensionBand dim={activeDim} />

      {/* The five level keys were cut 2026-09-11: the header now carries the
          letter beside its own name, so a swatch-to-oval colour round-trip
          has nothing left to do. The div and the review-item key STAY -- the
          legend's level half went, the legend did not. */}
      <div className="legend">
        <span>⚠ = open review item</span>
      </div>
      {/*
        CURRENCY BASIS, added 2026-08-26. This replaced "Content pinned to
        commit <sha> of the canonical model repo", which was true of PDLC
        and Prioritization and NOT TRUE OF SDLC: that page's short-form
        cells are fetched from main while its full model text is pinned,
        so the old sentence claimed one basis for a page that renders two.
        The string is computed in lib/models.js from the same constants
        the fetchers use -- never hand-written, because a hand-maintained
        currency claim is the next stale one.
      */}
      <p className="footnote" style={{ marginTop: 10 }}>
        {currencyBasis || (
          <>Content pinned to commit <code>{sourceCommit.slice(0, 7)}</code> of the canonical model repo.</>
        )}
      </p>
    </Layout>
  );
}
