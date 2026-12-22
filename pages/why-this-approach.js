import Link from "next/link";
import Layout from "../components/Layout";
import { HOME_WHY } from "../lib/home";
import { LONGVIEW_THESIS_PARAGRAPHS, LONGVIEW_CLAIMS, LONGVIEW_ENTRIES } from "../lib/longview";

// OKF-TOGAF#288: the argument, whole, on a page of its own, named by the owner. It was
// the home page's from OKF-TOGAF#173 (WP-LONGVIEW-01, 2026-10-10) until the home page
// came to open with his question. Every word is still lib/longview.js's, unchanged: the
// positioning thesis, the six role entries (kept under the argument, his choice of
// 12/22/2026) and the claims. Rendered as real text, so a reader with scripts off gets
// the whole of it.

export default function WhyThisApproach() {
  return (
    <Layout title={HOME_WHY.title}>
      <h1>{HOME_WHY.title}</h1>

      <section className="longview-spine" aria-labelledby="spine-heading">
        <h2 id="spine-heading">The argument</h2>
        {LONGVIEW_THESIS_PARAGRAPHS.map((p, i) => (
          <p key={i}>{p.join(" ")}</p>
        ))}
      </section>

      <nav className="longview-sort" aria-label="Find your way in">
        <p className="longview-sort-lead">Find your way in</p>
        <ul>
          {LONGVIEW_ENTRIES.map((e) => (
            <li key={e.id}>
              <a href={"#" + e.id}>
                <span className="role">{e.role}</span>
                <span className="objective">{e.objective}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <section className="longview-entries" aria-label="By role">
        {LONGVIEW_ENTRIES.map((e) => (
          <article className="longview-entry" id={e.id} key={e.id}>
            <h3><span className="role">{e.role}</span>: {e.objective}</h3>
            <p className="opening">{e.opening}</p>
            <p>{e.body}</p>
            <ul className="proof">
              {e.proof.map((p) => (
                <li key={p.href}>
                  {/\.(txt|md)$/.test(p.href) ? <a href={p.href}>{p.label} →</a> : <Link href={p.href}>{p.label} →</Link>}
                </li>
              ))}
            </ul>
            <p className="understood"><span>You have understood it when you can say:</span>{e.understood}</p>
          </article>
        ))}
      </section>

      <section className="longview-claims" aria-labelledby="claims-heading">
        <h2 id="claims-heading">What the practice holds to</h2>
        <ul>
          {LONGVIEW_CLAIMS.map((c) => (
            <li key={c.id}>{c.title} <Link href={c.href}>{c.proof} →</Link></li>
          ))}
        </ul>
      </section>
    </Layout>
  );
}
