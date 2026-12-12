/* A HIDDEN TAB MUST NOT READ THE STORY TO AN EMPTY ROOM.
   The test selects the thing it is about: it waits until a dwell is actually in flight (Engine.waitResolve is set),
   overrides document.hidden to true, and holds for 3 s. The beat must not move and the dwell must still be pending.
   Failure case: if no dwell is ever caught, the run reports that it measured nothing rather than passing, and a
   control run with the page visible must move the same beat inside the same window.
   Note what this does NOT cover: beats that await a panel animation rather than a dwell are driven by
   requestAnimationFrame, which a faked-hidden tab keeps running. In a real background tab rAF stops, so those beats
   stall there instead of advancing. The dwell is the part that would otherwise run on wall-clock time. */
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const ver = await (await fetch('http://127.0.0.1:9334/json/version')).json();
const ws = new WebSocket(ver.webSocketDebuggerUrl); let id = 0; const waiters = new Map();
ws.addEventListener('message', ev => { const m = JSON.parse(ev.data); if (m.id && waiters.has(m.id)) { waiters.get(m.id)(m); waiters.delete(m.id); } });
await new Promise(r => ws.addEventListener('open', r));
function raw(method, params = {}, sid) { const i = ++id; ws.send(JSON.stringify({ id: i, method, params, ...(sid ? { sessionId: sid } : {}) })); return new Promise(r => waiters.set(i, r)); }
const send = (m, p = {}, s, ms = 30000) => Promise.race([raw(m, p, s), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout ' + m)), ms))]);
const { result: { targetInfos } } = await send('Target.getTargets');
const pages = targetInfos.filter(t => t.type === 'page');
for (const t of pages.slice(1)) await raw('Target.closeTarget', { targetId: t.targetId });
const { result: { sessionId: S } } = await send('Target.attachToTarget', { targetId: pages[0].targetId, flatten: true });
await send('Runtime.enable', {}, S); await send('Page.enable', {}, S);
await send('Emulation.setDeviceMetricsOverride', { width: 411, height: 914, deviceScaleFactor: 2, mobile: true }, S);
const ev = async (e) => (await send('Runtime.evaluate', { expression: e, returnByValue: true }, S)).result?.result?.value;
const at = async () => await ev("(function(){var E=FZ.engine.Engine;return (E.currentScene&&E.currentScene.id)+'#'+E.beatIdx;})()");
const waiting = async () => await ev("!!FZ.engine.Engine.waitResolve");
await send('Page.navigate', { url: 'http://127.0.0.1:8099/index.html' }, S); await sleep(4200);
await ev("document.querySelector('#fz-begin').click()"); await sleep(300);

let caught = null;
for (let i = 0; i < 40 && !caught; i++) {
  if (await waiting()) { caught = await at(); break; }
  await ev("FZ.engine.Engine.advance()"); await sleep(250);
}
if (!caught) { console.log('INCONCLUSIVE no dwell was caught in 40 tries - this run measured nothing'); process.exit(2); }

// control: visible, same dwell, must move
const c0 = await at(); await sleep(3000); const c1 = await at();
console.log('visible  ', c0, '->', c1, '| moved:', c0 !== c1);

// hidden: same dwell, must not move and must still be pending
let h0 = null, h1 = null, still = null;
for (let i = 0; i < 40; i++) {
  if (await waiting()) {
    await ev("Object.defineProperty(document,'hidden',{configurable:true,get:function(){return true;}})");
    h0 = await at(); await sleep(3000); h1 = await at(); still = await waiting();
    await ev("delete document.hidden");
    break;
  }
  await ev("FZ.engine.Engine.advance()"); await sleep(250);
}
console.log('hidden   ', h0, '->', h1, '| moved:', h0 !== h1, '| dwell still pending:', still);
const ok = (c0 !== c1) && h0 === h1 && still === true;
console.log(ok ? 'PASS hidden time does not consume a dwell' : 'FAIL');
process.exit(ok ? 0 : 1);
