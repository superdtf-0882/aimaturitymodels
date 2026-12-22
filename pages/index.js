import { useEffect, useState } from "react";
import Link from "next/link";
import Layout from "../components/Layout";
import {
  HOME_QUESTION, HOME_LINE, HOME_CARDS, HOME_EXAMPLE, HOME_APPLIED, HOME_MODELS, HOME_STRATA, HOME_WHY,
  HOME_ANSWERS_TITLE, HOME_ANSWERS,
} from "../lib/home";
import { LONGVIEW_THESIS_PARAGRAPHS } from "../lib/longview";

// OKF-TOGAF#288, on the owner's line of 12/22/2026: the home page opens with his question,
// offers two ways in, walks one worked example through both, and answers nine questions.
// Its words are in lib/home.js, which the AI-reader files read too. The design is DTOG's
// work package (OKF TOGAF briefs/2026-12-22-aimm-homepage/), from Codex's prototype.
//
// WHAT IT REPLACED. The practice introduction's heading and opening paragraphs
// (OKF-TOGAF#172, #282) still open /llms.txt and /ai; the long view (OKF-TOGAF#173)
// moved whole to /why-this-approach/, and one paragraph of it stays here. This file's
// git history holds the record of the wheel and the thesis block before those.
//
// THE THREE OUTCOMES all show until the script runs, so a reader with scripts off, or an
// AI reader, gets every one; then the choice shows one at a time.

function More({ href, children }) {
  return <Link className="more" href={href}>{children} <span aria-hidden="true">→</span></Link>;
}

function Decision({ decision, outcomes }) {
  const [ready, setReady] = useState(false);
  const [chosen, setChosen] = useState(outcomes[0].id);
  useEffect(() => setReady(true), []);
  return (
    <article className="decision" aria-labelledby="decision-heading">
      <p className="label">{decision.label}</p>
      <h3 id="decision-heading">{decision.title}</h3>
      <p>{decision.intro}</p>
      <fieldset hidden={!ready}>
        <legend>{decision.legend}</legend>
        <div className="choices">
          {outcomes.map((o) => (
            <label className="choice" key={o.id}>
              <input type="radio" name="scenario" value={o.id} checked={chosen === o.id} onChange={() => setChosen(o.id)} />
              {o.choice}
            </label>
          ))}
        </div>
      </fieldset>
      <div aria-live="polite" aria-atomic="true">
        {outcomes.map((o) => (
          <div className={"outcome" + (o.refused ? " refused" : "")} data-outcome={o.id} key={o.id} hidden={ready && chosen !== o.id}>
            <h4>{o.title}</h4>
            <p>{o.text}</p>
          </div>
        ))}
      </div>
      <p className="after">{decision.after}</p>
      <More href={decision.href}>{decision.cta}</More>
    </article>
  );
}

function Column({ id, column }) {
  return (
    <article id={id} aria-labelledby={id + "-heading"}>
      <h2 id={id + "-heading"}>{column.title}</h2>
      <p className="intro">{column.intro}</p>
      {column.links && (
        <ul className="links">
          {column.links.map((l) => (
            <li key={l.href}><Link href={l.href}>{l.name}{l.short && <small>{l.short}</small>}</Link></li>
          ))}
        </ul>
      )}
      <div className="row">{column.more.map((m) => <More href={m.href} key={m.href}>{m.cta}</More>)}</div>
      <div className="sub">
        <h3>{column.sub.title}</h3>
        <p>{column.sub.text}</p>
        <div className="row">{column.sub.more.map((m) => <More href={m.href} key={m.href}>{m.cta}</More>)}</div>
      </div>
    </article>
  );
}

export default function Home() {
  return (
    <Layout title="Home" bands>
      <div className="home">
        <section className="band hero" aria-labelledby="home-heading">
          <div className="wrap">
            <h1 id="home-heading">{HOME_QUESTION}</h1>
            <p className="intro">{HOME_LINE.before}<a href={HOME_LINE.href}>{HOME_LINE.term}</a>{HOME_LINE.after}</p>
            <div className="entries">
              {HOME_CARDS.map((c) => (
                <article className={"entry " + c.id} key={c.id}>
                  <span className="label">{c.label}</span>
                  <h2>{c.title}</h2>
                  <p>{c.text}</p>
                  <a className="btn" href={c.href}>{c.cta} <span aria-hidden="true">→</span></a>
                </article>
              ))}
            </div>
            <a className="jump" href="#worked-example">See both in one worked example <span aria-hidden="true">↓</span></a>
          </div>
        </section>

        <section className="band raised" id="worked-example" aria-labelledby="example-heading">
          <div className="wrap example">
            <div>
              <p className="label">{HOME_EXAMPLE.label}</p>
              <h2 id="example-heading">{HOME_EXAMPLE.title}</h2>
              <p className="intro">{HOME_EXAMPLE.intro}</p>
              <dl className="steps">
                {HOME_EXAMPLE.steps.map((s) => (
                  <div key={s.term}>
                    <dt>{s.term}</dt>
                    <dd>{s.text}</dd>
                  </div>
                ))}
              </dl>
              <More href={HOME_EXAMPLE.href}>{HOME_EXAMPLE.cta}</More>
            </div>
            <Decision decision={HOME_EXAMPLE.decision} outcomes={HOME_EXAMPLE.outcomes} />
          </div>
        </section>

        <section className="band" id="applied" aria-labelledby="applied-heading">
          <div className="wrap">
            <h2 id="applied-heading">{HOME_APPLIED.title}</h2>
            <p className="intro">{HOME_APPLIED.intro}</p>
            <div className="pair">
              {HOME_APPLIED.cards.map((c) => (
                <article className="card" key={c.href}>
                  <h3>{c.title}</h3>
                  <p>{c.text}</p>
                  <More href={c.href}>{c.cta}</More>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="band raised" aria-label="The maturity models and Strata">
          <div className="wrap columns">
            <Column id="maturity-models" column={HOME_MODELS} />
            <Column id="strata" column={HOME_STRATA} />
          </div>
        </section>

        <section className="band why" id="why" aria-labelledby="why-heading">
          <div className="wrap">
            <h2 id="why-heading">{HOME_WHY.title}</h2>
            <p>{LONGVIEW_THESIS_PARAGRAPHS[0].join(" ")}</p>
            <More href={HOME_WHY.href}>{HOME_WHY.cta}</More>
          </div>
        </section>

        <section className="band raised" id="questions" aria-labelledby="questions-heading">
          <div className="wrap">
            <h2 id="questions-heading">{HOME_ANSWERS_TITLE}</h2>
            <div className="answers">
              {HOME_ANSWERS.map((x) => (
                <article className="answer" id={x.id} key={x.id}>
                  <h3>{x.q}</h3>
                  <p>{x.a}</p>
                  <More href={x.href}>{x.cta}</More>
                </article>
              ))}
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}
