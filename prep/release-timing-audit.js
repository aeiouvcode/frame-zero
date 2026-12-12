// FRAME ZERO release timing audit. The port's first step is release timing in the input model: the hold used to
// be a dwell timer that set a boolean, so a 320 ms press and an 880 ms press were the same event and a release
// before the timer carried no duration at all. This drives the real pointer listeners on a real zone and asserts
// three things, the third of which is the reason the other two mean anything:
//   1. onHold still fires DURING the hold, at holdMs, before the release - the registered falsifier is that adding
//      release timing must not move the hotzone onto the release;
//   2. onRelease receives the measured duration, for a long hold and for a short press;
//   3. the detector can SEE a hotzone that fires on release, proved by driving a deliberately broken zone whose
//      onRelease calls onHold. If that case reports clean, the instrument is not measuring order at all.
const fs = require('fs');
const src = fs.readFileSync('/tmp/fz.js', 'utf8');
let pass = 0, fail = 0;
const T = (n, c, x) => { if (c) { pass++; } else { fail++; console.log('FAIL', n, x || ''); } };

/* the Interact module, lifted verbatim from the page's own script */
const s0 = src.indexOf('  const Interact = {');
const s1 = src.indexOf('/* ============ STORY ENGINE ============ */');
if (s0 < 0 || s1 < 0) { console.error('HARNESS ERROR: Interact block not found'); process.exit(2); }
const block = src.slice(s0, s1);

/* a DOM just large enough for Interact.add: elements that record their listeners */
let bus = {};
const mkEl = () => ({
  style: {}, innerHTML: '', classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
  appendChild() {}, remove() {},
  addEventListener(t, f) { (bus[t] = bus[t] || []).push(f); },
  setAttribute() {}, focus() {}
});
global.document = { createElement: () => mkEl(), addEventListener() {} };
const U = { el: (tag, cls, parent) => { const e = mkEl(); if (parent && parent.appendChild) parent.appendChild(e); return e; }, wait: () => Promise.resolve() };
const FZ = { audio: { sfx: { paperRustle() {}, impact() {} } } };
let Interact;
eval(block.replace(/^\s*const Interact =/, 'Interact ='));

const sleep = (ms) => new Promise(r => setTimeout(r, ms));
function fresh() { bus = {}; Interact.init(mkEl()); }

/* drive one press: down, wait pressMs, up. Records when onHold fired relative to the release. */
async function press(o, pressMs) {
  fresh();
  const rec = { onHold: [], onTap: 0, onRelease: [], t0: 0, tUp: 0 };
  const zone = Object.assign({}, o, {
    onHold: (ev, heldMs) => { rec.onHold.push({ at: Date.now(), heldMs }); o.onHold && o.onHold(ev, heldMs); },
    onTap: (ev) => { rec.onTap++; o.onTap && o.onTap(ev); },
    onRelease: (ev, heldMs) => { rec.onRelease.push({ at: Date.now(), heldMs }); o.onRelease && o.onRelease(ev, heldMs); }
  });
  Interact.add(zone);
  rec.t0 = Date.now();
  bus.pointerdown.forEach(f => f({}));
  await sleep(pressMs);
  rec.tUp = Date.now();
  bus.pointerup.forEach(f => f({}));
  await sleep(60);   /* let any timer that was not cleared fire, so a late onHold cannot hide */
  return rec;
}

(async () => {
  const HOLD = 900;

  /* 1 + 2: a long hold. onHold during the hold, at holdMs, with the release still to come. */
  let r = await press({ id: 'long', holdMs: HOLD }, 1150);
  const holdAt = r.onHold.length ? r.onHold[0].at : null;
  T('R1 long hold fires onHold exactly once', r.onHold.length === 1, 'fired ' + r.onHold.length);
  T('R1 onHold fires DURING the hold, not on the release',
    holdAt !== null && holdAt < r.tUp - 50, 'holdAt ' + (holdAt - r.t0) + 'ms, release at ' + (r.tUp - r.t0) + 'ms');
  T('R1 onHold fires at holdMs, within 120 ms', holdAt !== null && Math.abs((holdAt - r.t0) - HOLD) <= 120,
    'at ' + (holdAt - r.t0) + 'ms for a ' + HOLD + 'ms dwell');
  T('R2 long release reports its own duration', r.onRelease.length === 1 && Math.abs(r.onRelease[0].heldMs - 1150) <= 90,
    JSON.stringify(r.onRelease.map(x => Math.round(x.heldMs))));
  T('R2 onHold carries the duration too', r.onHold.length === 1 && Math.abs(r.onHold[0].heldMs - HOLD) <= 120,
    JSON.stringify(r.onHold.map(x => Math.round(x.heldMs))));
  T('R2 a long hold is not a tap', r.onTap === 0, 'onTap ' + r.onTap);

  /* 1 + 2: a short press. No onHold, a tap, and the duration still measured. */
  r = await press({ id: 'short', holdMs: HOLD }, 400);
  T('R2 short press does not fire onHold', r.onHold.length === 0, 'fired ' + r.onHold.length);
  T('R2 short press still taps once', r.onTap === 1, 'onTap ' + r.onTap);
  T('R2 short release reports its duration', r.onRelease.length === 1 && Math.abs(r.onRelease[0].heldMs - 400) <= 90,
    JSON.stringify(r.onRelease.map(x => Math.round(x.heldMs))));

  /* a zone with no holdMs at all must behave exactly as before: a tap and a measured duration */
  r = await press({ id: 'plain' }, 120);
  T('R2 plain zone taps and reports', r.onTap === 1 && r.onRelease.length === 1 && r.onHold.length === 0,
    JSON.stringify({ tap: r.onTap, rel: r.onRelease.length, hold: r.onHold.length }));

  /* 3: the deliberate failure case, and it has to be able to fail. The predicate the R1 assertions use is
     extracted, then applied to a zone driven the way a broken port would drive it: no dwell timer, the hold
     handler called from the release. The predicate must return false there and true on the real zone. If both
     directions agreed, the predicate would be measuring nothing and R1 would be decoration. */
  const firesDuringHold = (rec) => rec.onHold.length > 0 && rec.onHold[0].at < rec.tUp - 50;
  r = await press({ id: 'real', holdMs: HOLD }, 1150);
  const goodVerdict = firesDuringHold(r);
  /* the broken build: holdMs 0 means no timer exists, so a hold can only come from the release path */
  let brokenHold = [];
  fresh();
  Interact.add({ id: 'broken', holdMs: 0, onTap: () => {}, onRelease: () => { brokenHold.push(Date.now()); } });
  const tb = Date.now();
  bus.pointerdown.forEach(f => f({}));
  await sleep(400);
  const tUpB = Date.now();
  bus.pointerup.forEach(f => { f({}); });
  const brokenRec = { onHold: brokenHold.map(at => ({ at })), tUp: tUpB, t0: tb };
  const brokenVerdict = firesDuringHold(brokenRec);
  T('R3 failure case: the predicate fires on the real zone', goodVerdict === true, 'verdict ' + goodVerdict);
  T('R3 failure case: the predicate does NOT fire on a hold delivered by the release', brokenVerdict === false,
    'verdict ' + brokenVerdict + ', holds ' + brokenHold.length);

  console.log(`release-timing: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('HARNESS ERROR', e); process.exit(2); });
