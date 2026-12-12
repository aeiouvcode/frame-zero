/* Stagger regression, routed around the new opening cut: a PASSIVE reader's opening still reaches the beats where the
   drifting and blinking art exists, so the phase spread can be read there without pressing at all. */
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
await send('Page.navigate', { url: 'http://127.0.0.1:8099/index.html', }, S); await sleep(4200);
await ev("document.querySelector('#fz-begin').click()");
let found = null;
for (let i = 0; i < 22 && !found; i++) {
  await sleep(1000);
  const p = JSON.parse(await ev("JSON.stringify((function(){var o=[];document.querySelectorAll('#fz-panels .eyes-blink, #fz-panels .fx-drift').forEach(function(el){var a=el.getAnimations()[0];o.push(a?Math.round(Number(a.currentTime)):-1);});return {n:o.length,phases:o,at:FZ.engine.Engine.currentScene.id+'#'+FZ.engine.Engine.beatIdx};})())"));
  if (p.n > 0) found = p;
}
if (!found) { console.log('no staggered art reached in the passive opening within 22 s'); process.exit(2); }
const distinct = new Set(found.phases).size;
console.log('passive opening reached', found.at, '| elements', found.n, '| phases', JSON.stringify(found.phases), '|', distinct > 1 ? 'STAGGERED' : 'IN LOCKSTEP');
process.exit(distinct > 1 ? 0 : 1);
