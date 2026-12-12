/* IS THE AFFORDANCE MODE-TRUE? Samples the hint's computed opacity every 250 ms through a real run from BEGIN and
   groups the samples by whether a tap was actually registered at that instant. A timed beat must read 0; a beat
   waiting for the reader must read above 0. */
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
await send('Page.navigate', { url: 'http://127.0.0.1:8099/index.html' }, S); await sleep(4200);
await ev("document.querySelector('#fz-begin').click()"); await sleep(800);
const out = [];
for (let i = 0; i < 100; i++) {
  const r = await ev("(function(){var E=FZ.engine.Engine,h=document.getElementById('fz-next-hint');return JSON.stringify({tap:!!E.tapResolve,h:Math.round(parseFloat(getComputedStyle(h).opacity)*100)/100,b:E.beatIdx,s:E.currentScene&&E.currentScene.id});})()");
  out.push(JSON.parse(r)); await sleep(250);
}
const waiting = out.filter(o => o.tap), running = out.filter(o => !o.tap);
const stat = (a) => a.length ? {n: a.length, min: Math.min(...a.map(o => o.h)), max: Math.max(...a.map(o => o.h)), zero: a.filter(o => o.h === 0).length} : null;
console.log('WAITING samples', JSON.stringify(stat(waiting)));
console.log('RUNNING samples', JSON.stringify(stat(running)));
console.log('scenes reached', [...new Set(out.map(o => o.s))].join(' '));
process.exit(0);
