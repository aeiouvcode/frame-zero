// FRAME ZERO title-hold promise audit. The port's second step answers a release under the hold. Before the answer
// was written the promise was written down, and this harness tests THE PROMISE rather than the mechanism:
//   - a short press must produce the rustle AND the answer, and must NOT produce the light;
//   - a long press must produce the light and must NOT produce the answer.
// The answer is one function of one constant, so the threshold is tested at both edges - 899 speaks, 900 does not -
// and the inversion case (a verdict that fires AT or ABOVE the threshold instead of below it) must make the same
// assertions fail, or the harness is not measuring which side of the edge it is on.
const fs = require('fs');
const src = fs.readFileSync('/tmp/fz.js', 'utf8');
let pass = 0, fail = 0;
const T = (n, c, x) => { if (c) { pass++; } else { fail++; console.log('FAIL', n, x || ''); } };

/* the constant and the verdict, lifted from the page's own source rather than restated here */
const cm = src.match(/const TITLE_HOLD_MS = (\d+);/);
const wm = src.match(/const TITLE_HOLD_WORDS = '([^']+)';/);
const am = src.match(/function titleHoldAnswer\(heldMs, say\) \{([\s\S]*?)\n  \}/);
if (!cm || !wm || !am) { console.error('HARNESS ERROR: TITLE_HOLD_MS / TITLE_HOLD_WORDS / titleHoldAnswer not found'); process.exit(2); }
const HOLD = +cm[1], WORDS = wm[1];
/* the answer function is lifted verbatim and driven with a spy in place of FZ.ui.caption, so what is asserted is
   the text that actually reaches the caption system, not a restatement of it */
const answerSrc = 'function titleHoldAnswer(heldMs, say) {' + am[1] + '\n}';
const buildAnswer = (srcText, words) => new Function('TITLE_HOLD_MS', 'TITLE_HOLD_WORDS', srcText + '\nreturn titleHoldAnswer;')(HOLD, words);
const answer = buildAnswer(answerSrc, WORDS);
const rendered = (ms) => { const said = []; const r = answer(ms, t => said.push(t)); return { ret: r, said }; };
const V = (ms) => rendered(ms).ret;

T('P0 the zone reads the constant, not a literal', /id:'title-hold'[^}]*holdMs:TITLE_HOLD_MS/.test(src),
  'the zone config does not bind holdMs to TITLE_HOLD_MS');
T('P0 the zone has a release handler', /id:'title-hold'[\s\S]{0,2000}?onRelease:/.test(src),
  'title-hold has no onRelease, so the promise is not wired');
T('P0 the zone hands the answer to the caption system', /onRelease:\(ev,heldMs\)=>\{titleHoldAnswer\(heldMs,FZ\.ui\.caption\);\}/.test(src),
  'the zone does not route through titleHoldAnswer + FZ.ui.caption');
/* the three layers: the threshold constant, the words constant, and the text that reaches the caption system */
T('P4 what is RENDERED equals the words constant', rendered(0).said.length === 1 && rendered(0).said[0] === WORDS,
  JSON.stringify(rendered(0).said) + ' vs ' + JSON.stringify(WORDS));
T('P4 a long hold renders nothing', rendered(HOLD).said.length === 0 && rendered(1500).said.length === 0,
  JSON.stringify(rendered(1500).said));
T('P4 the failure case: a words constant that drifts is caught', (() => {
  const drifted = buildAnswer(answerSrc, 'HOLD LONGER.');   /* a full stop is enough */
  const said = []; drifted(0, t => said.push(t));
  return !(said.length === 1 && said[0] === WORDS);
})(), 'a drifted string passed the rendered check');
T('P0 the zone still has its tap', /id:'title-hold'[\s\S]{0,900}?onTap:\(\)=>FZ\.audio\.sfx\.paperRustle\(\)/.test(src),
  'the rustle was taken away from the tap');

/* the two edges of the threshold, and both sides of each */
T('P1 a 0 ms press is answered', V(0) === 'HOLD LONGER', JSON.stringify(V(0)));
T('P1 a 320 ms press is answered', V(320) === 'HOLD LONGER', JSON.stringify(V(320)));
T('P1 one millisecond under the hold is answered', V(HOLD - 1) === 'HOLD LONGER', JSON.stringify(V(HOLD - 1)));
T('P1 AT the hold the page does not scold', V(HOLD) === null, JSON.stringify(V(HOLD)));
T('P1 past the hold the page does not scold', V(HOLD + 1) === null, JSON.stringify(V(HOLD + 1)));
T('P1 a long hold is silent', V(1500) === null, JSON.stringify(V(1500)));

/* the inversion: the same assertions, applied to an answer that fires at or above the threshold */
/* the source tests >= ; the inversion flips it to < , so the answer fires AT and ABOVE the threshold instead of below.
   THE MUTANT MUST DIFFER FROM THE ORIGINAL BEFORE ITS RESULT IS TRUSTED. The first version of this line replaced '<'
   with '>=' inside a function that already used '>=', so the "inverted" build was byte-identical to the real one and
   the assertion passed for the wrong reason - a silent no-op mutation, the same failure as an override that is
   accepted and ignored. The guard is two lines and catches every future no-op rather than this one. */
const invertedSrc = answerSrc.replace('>=', '<');
T('P2 mutation guard: the inverted source differs from the original', invertedSrc !== answerSrc,
  'the mutation produced an identical string, so the check below would pass without running');
const inverted = buildAnswer(invertedSrc, WORDS);
const VI = (ms) => { const said = []; inverted(ms, t => said.push(t)); return said.length ? said[0] : null; };
const invSaysShort = VI(HOLD - 1) === 'HOLD LONGER';
const invSaysLong = VI(1500) === 'HOLD LONGER';
T('P2 failure case: an inverted threshold IS caught by the edge assertions',
  invSaysShort === false && invSaysLong === true,
  'inverted verdict: short ' + invSaysShort + ', long ' + invSaysLong);

/* and the source's own words, because the sentence is the thing the reader sees */
T('P3 the answer is the register\'s sentence', V(0) === 'HOLD LONGER', 'verdict text changed');
T('P3 the answer is the words constant, not an inline literal', /const TITLE_HOLD_WORDS = '[^']+';/.test(src) &&
  !/say\('[^']+'\)/.test(src), 'the sentence is inlined somewhere instead of read from the constant');

console.log(`title-hold-promise: ${pass} passed, ${fail} failed (hold ${HOLD} ms)`);
process.exit(fail ? 1 : 0);
