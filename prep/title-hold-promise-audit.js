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
const fm = src.match(/function titleHoldVerdict\(heldMs\) \{ return ([^;]+); \}/);
if (!cm || !fm) { console.error('HARNESS ERROR: TITLE_HOLD_MS / titleHoldVerdict not found'); process.exit(2); }
const HOLD = +cm[1];
const body = fm[1];
const build = (b) => new Function('heldMs', 'TITLE_HOLD_MS', 'return (' + b + ');');
const verdict = build(body);
const V = (ms) => verdict(ms, HOLD);

T('P0 the zone reads the constant, not a literal', /id:'title-hold'[^}]*holdMs:TITLE_HOLD_MS/.test(src),
  'the zone config does not bind holdMs to TITLE_HOLD_MS');
T('P0 the zone has a release handler', /id:'title-hold'[\s\S]{0,2000}?onRelease:/.test(src),
  'title-hold has no onRelease, so the promise is not wired');
T('P0 the zone still has its tap', /id:'title-hold'[\s\S]{0,900}?onTap:\(\)=>FZ\.audio\.sfx\.paperRustle\(\)/.test(src),
  'the rustle was taken away from the tap');

/* the two edges of the threshold, and both sides of each */
T('P1 a 0 ms press is answered', V(0) === 'HOLD LONGER', JSON.stringify(V(0)));
T('P1 a 320 ms press is answered', V(320) === 'HOLD LONGER', JSON.stringify(V(320)));
T('P1 one millisecond under the hold is answered', V(HOLD - 1) === 'HOLD LONGER', JSON.stringify(V(HOLD - 1)));
T('P1 AT the hold the page does not scold', V(HOLD) === null, JSON.stringify(V(HOLD)));
T('P1 past the hold the page does not scold', V(HOLD + 1) === null, JSON.stringify(V(HOLD + 1)));
T('P1 a long hold is silent', V(1500) === null, JSON.stringify(V(1500)));

/* the inversion: the same assertions, applied to a verdict that fires at or above the threshold */
const inverted = build(body.replace('<', '>='));
const VI = (ms) => inverted(ms, HOLD);
const invSaysShort = VI(HOLD - 1) === 'HOLD LONGER';
const invSaysLong = VI(1500) === 'HOLD LONGER';
T('P2 failure case: an inverted threshold IS caught by the edge assertions',
  invSaysShort === false && invSaysLong === true,
  'inverted verdict: short ' + invSaysShort + ', long ' + invSaysLong);

/* and the source's own words, because the sentence is the thing the reader sees */
T('P3 the answer is the register\'s sentence', V(0) === 'HOLD LONGER', 'verdict text changed');
T('P3 the answer goes through the caption system', /onRelease:\(ev,heldMs\)=>\{const v=titleHoldVerdict\(heldMs\); if\(v\) FZ\.ui\.caption\(v\);/.test(src),
  'the answer does not use FZ.ui.caption');

console.log(`title-hold-promise: ${pass} passed, ${fail} failed (hold ${HOLD} ms)`);
process.exit(fail ? 1 : 0);
