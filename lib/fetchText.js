// The build's one way to fetch a model's text from GitHub (OKF-TOGAF#310). CommonJS, as lib/pins.js is and for its
// reason: pages reach it through lib/models.js, and plain `node` scripts through lib/aiDigestCore.js.
//
// It asks again, after a short wait, on a fault that passes: no answer, an answer cut off, a 5xx, or 429, too many
// requests. Anything else, a missing file or a refusal, stops the build at once. A fault that does not pass stops it
// too, and the site stays on the version before. It only ever asks for the address it is given: never another commit,
// and never an older copy.
//
// With each try and each wait at its longest, one text takes 39 seconds. It does not read Retry-After, since a host
// may ask for a longer wait than a build should take.
//
// scripts/fetch-text-self-test.js holds all of this in every build, and refuses a fetch in the build that does not
// come through here.
"use strict";

const TRIES = 4;
const WAITS = [1000, 2000, 4000]; // milliseconds, after the first, second and third try
const PATIENCE = 8000; // milliseconds one try may take

const passes = (status) => status === 429 || status >= 500;

async function ask(url, doFetch, patience) {
  try {
    const res = await doFetch(url, { signal: AbortSignal.timeout(patience) });
    if (res.ok) return { text: await res.text() };
    return { fault: String(res.status), again: passes(res.status) };
  } catch (e) {
    const why = (e && e.cause && e.cause.code) || (e && e.message) || String(e);
    return { fault: `no full answer (${why})`, again: true };
  }
}

// `what` names the text in the build's log. The last argument is for the self-test.
async function fetchText(url, what, { doFetch = fetch, sleep = (ms) => new Promise((done) => setTimeout(done, ms)), say = console.warn, patience = PATIENCE } = {}) {
  for (let i = 0; ; i++) {
    const got = await ask(url, doFetch, patience);
    if (got.text !== undefined) return got.text;
    const last = !got.again || i === TRIES - 1;
    if (last) throw new Error(`Failed to fetch ${what}: ${got.fault}${i ? `, after ${i + 1} tries` : ""}`);
    say(`Fetching ${what}: ${got.fault}. Trying again in ${WAITS[i] / 1000} s.`);
    await sleep(WAITS[i]);
  }
}

module.exports = { fetchText, TRIES, WAITS, PATIENCE };
