import Link from "next/link";
import Head from "next/head";
import { useRouter } from "next/router";
import { copyFor, mapFor, normalize } from "../lib/mapRoutes";
import { PRACTICE_LEAD } from "../lib/intros";
import { ORIGIN, PREVIEW, seoFor, structuredData } from "../lib/seo";
import { skipToContent } from "../lib/skip-to-content";
import { closeMenu } from "../lib/phone-menu";

// DS-004 (breadcrumb + back-link), DS-005 (no new tabs, all Link-based),
// C-007 attribution pattern (portfolio-wide variant, DS-008b) applied to
// this domain's own identity rather than aisdlc's.

// `bands` (OKF-TOGAF#288): full-width bands in place of the reading column, on the home page.
export default function Layout({ title, seoVars, crumb, wide, bands, children }) {
  // OKF-TOGAF#158: every page names the map that describes it, and a page
  // with a Markdown copy names that too (lib/mapRoutes.js holds the rules).
  const router = useRouter();
  const route = normalize(router.asPath);
  const copy = copyFor(route);
  // Search copy, phase one (lib/seo.js): each page its own title and search
  // description, its canonical address and its structured data. A page with no
  // search copy (the 404 page) keeps the tab title it had and the practice
  // introduction's opening line (OKF-TOGAF#172), and names no canonical address.
  const notFound = router.pathname === "/404";
  const seo = notFound ? null : seoFor(route, seoVars);
  const ld = seo ? structuredData(route, seo) : [];
  const pageTitle = seo ? seo.title : title ? `${title} — AI-Native Maturity Models` : "AI-Native Maturity Models";
  return (
    <>
      <Head>
        <title>{pageTitle}</title>
        <meta name="description" content={seo ? seo.description : PRACTICE_LEAD} />
        {!notFound && <link rel="canonical" href={ORIGIN + route} />}
        {/* OKF-TOGAF#294: what a shared link shows. The words are the two above, not written again. */}
        <meta property="og:site_name" content="AI-Native Maturity Models" />
        <meta property="og:type" content="website" />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={seo ? seo.description : PRACTICE_LEAD} />
        {!notFound && <meta property="og:url" content={ORIGIN + route} />}
        <meta property="og:image" content={ORIGIN + PREVIEW.path} />
        <meta property="og:image:width" content={String(PREVIEW.width)} />
        <meta property="og:image:height" content={String(PREVIEW.height)} />
        <meta property="og:image:alt" content={PREVIEW.alt} />
        <meta name="twitter:card" content="summary_large_image" />
        {ld.map((d, i) => (
          <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(d).replace(/</g, "\\u003c") }} />
        ))}
        {/* OKF-TOGAF#290: the browser tab icon, the "ai" in its bracket from the owner's logo. */}
        <link rel="icon" href="/favicon.ico" sizes="48x48" />
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="describedby" href={mapFor(route)} />
        {copy && <link rel="alternate" type="text/markdown" href={copy} />}
      </Head>
      {/* OKF-TOGAF#292: first in the keyboard's order, out of sight until it is reached. It leaves the address
          alone, because the part after the # holds in-page state (lib/address-state.js). */}
      <a className="skip-link" href="#main-content" onClick={skipToContent}>Skip to content</a>
      <div className="shell">
        <aside className="rail">
          {/* OKF-TOGAF#295: on a phone the page comes first and this button opens the menu, the one copy of it below.
              The browser's own popover does the opening and closing, so it needs no script, and the browser tells
              assistive technology whether the menu is open. Above 760px the button is not there and the menu is
              as it was (globals.css). */}
          <button type="button" className="menu-button" popovertarget="site-menu">Menu</button>
          {/* OKF-TOGAF#129: this link and the "AI-Native Maturity Models" nav
              item below carried the SAME accessible name and went to DIFFERENT
              places -- this one home, that one to /models. A reader navigating
              by name rather than by position could not tell them apart: a
              screen-reader user hears one name twice, and an agent selecting
              by name gets whichever it happens to find. The visible wording is
              deliberately unchanged -- it is the masthead and reads correctly
              to someone looking at the page; only the name exposed to anything
              that cannot see the layout is disambiguated. */}
          <p className="rail-title">
            <Link href="/" aria-label="AI-Native Maturity Models — home">
              AI-Native Maturity Models
            </Link>
          </p>
          <nav id="site-menu" popover="auto" onClick={closeMenu}>
            {/* Issue #36: dropped the "Explore"/"Function Models"/
                "Foundation" group labels and captions entirely -- David's
                own principle, applied consistently: "the content can
                state itself." Strata promoted to the same major tier as
                Models/Assessments/Function Models (no nav-secondary
                class); the architecture page (/eaokf) and Vellum & Seminum now sit as minor
                items directly beneath Strata specifically, not under a
                separate abstract "Foundation" heading. */}
            <Link href="/models">AI-Native Maturity Models</Link>
            <Link href="/assessments">Maturity Model Assessments</Link>
            <Link href="/functionmodels">Function Models</Link>
            <Link href="/strata">Strata</Link>
            <Link href="/eaokf" className="nav-secondary">AI-Native Enterprise Operating Architecture</Link>
            <Link href="/vellum" className="nav-secondary">Vellum &amp; Seminum</Link>
            {/* OKF-TOGAF#189: the taxonomy sits last, as a minor item beneath
                Vellum & Seminum, on the owner's word of 2026-11-13. */}
            <Link href="/taxonomy" className="nav-secondary">AI Architecture Taxonomy</Link>
          </nav>
        </aside>
        <main id="main-content" tabIndex={-1} className={`stage${wide ? " stage--wide" : ""}${bands ? " stage--bands" : ""}`}>
          {/* OKF-TOGAF#275: on the home page, room for the logo at the top, so the heading flows around it. */}
          {route === "/" && <span className="ai-logo-room" aria-hidden="true" />}
          {crumb && <p className="crumb">{crumb}</p>}
          {children}
          {/* OKF-TOGAF#158: the footer line 100-DT2 section 4 asks for.
              OKF-TOGAF#170 (a bug): the attribution joins it, on the right.
              It was fixed to the window's corner with a solid background and
              covered whatever text scrolled under it. In the page's flow it
              is still bottom-right on every page (DS-008b, C-007) and covers
              nothing. */}
          <footer className="page-foot">
            <p className="footnote">For AI readers: <a href="/llms.txt">/llms.txt</a>.</p>
            <a className="attribution" href="https://davidfacer.com">© 2026 David Facer</a>
          </footer>
        </main>
      </div>
      {/* Issue #15, corrected same day: this started as a left-rail
          "Foundation" link (David's own first call) but blended in --
          same small, muted style as its siblings, easy to miss scanning
          the rail. Moved to a fixed corner badge per his direct
          follow-up after live testing ("the placement needs to be
          upper-right ... it blends in"), matching his own original
          issue text. Removed from the rail entirely rather than kept
          in both places -- one discoverable entry point, not two.
          OKF-TOGAF#15 reopened, 2026-10-08: the corner is the page's, not
          the window's, so text no longer scrolls under it (globals.css). */}
      <Link href="/ai" className="ai-feed-badge" aria-label="Feed This to Your AI">
        <span className="ai-feed-badge-text">Feed This to Your AI</span>
      </Link>
      {/* OKF-TOGAF#275: the owner's logo, directly below the badge, half again its width and in its colour, on
          the home page only, hidden on narrow screens, announced by name (OKF TOGAF 706-DT2, 1252-CC). */}
      {route === "/" && <span className="ai-logo" role="img" aria-label="AI Enterprise Architect" />}
    </>
  );
}
