/* PROOF RUN. Three claims, each measured on the patched build served locally at 411x914 dpr 2:
   H  the hint is hidden while a beat runs on its own clock and shown only while a beat waits for a press
   D  one press at the end of a scene advances it (the double gate is gone)
   R  press-to-beat ratio over the same walk, in the same units as before the change */
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const ver = await (await fetch('http://127.0.0.1:9334/json/version')).json();
const ws = new WebSocket(ver.webSocketDebuggerUrl); let id = 0; const waiters = new Map(); const logs = [];
ws.addEventListener('message', ev => { const m = JSON.parse(ev.data);
  if (m.method === 'Log.entryAdded') logs.push(m.params.entry.text);
  if (m.id && waiters.has(m.id)) { waiters.get(m.id)(m); waiters.delete(m.id); } });
await new Promise(r => ws.addEventListener('open', r));
function raw(method, params = {}, sid) { const i = ++id; ws.send(JSON.stringify({ id: i, method, params, ...(sid ? { sessionId: sid } : {}) })); return new Promise(r => waiters.set(i, r)); }
const send = (m, p = {}, s, ms = 30000) => Promise.race([raw(m, p, s), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout ' + m)), ms))]);
const { result: { targetInfos } } = await send('Target.getTargets');
const pages = targetInfos.filter(t => t.type === 'page');
for (const t of pages.slice(1)) await raw('Target.closeTarget', { targetId: t.targetId });
const { result: { sessionId: S } } = await send('Target.attachToTarget', { targetId: pages[0].targetId, flatten: true });
await send('Runtime.enable', {}, S); await send('Log.enable', {}, S); await send('Page.enable', {}, S);
await send('Emulation.setDeviceMetricsOverride', { width: 411, height: 914, deviceScaleFactor: 2, mobile: true }, S);
const ev = async (e) => (await send('Runtime.evaluate', { expression: e, returnByValue: true }, S)).result?.result?.value;
const hint = async () => ev("(function(){var h=document.getElementById('fz-next-hint');return h?parseFloat(getComputedStyle(h).opacity):null;})()");
const st = async () => JSON.parse(await ev("(function(){var E=FZ.engine.Engine;return JSON.stringify({s:E.currentScene&&E.currentScene.id,b:E.beatIdx,tap:!!E.tapResolve});})()"));
const click = async (x, y) => { await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', buttons: 1, clickCount: 1, pointerType: 'mouse' }, S); await sleep(16); await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', buttons: 0, clickCount: 1, pointerType: 'mouse' }, S); };
await send('Page.navigate', { url: 'http://127.0.0.1:8099/index.html' }, S); await sleep(4500);
console.log('booted', await ev('!!window.__FZ_BOOTED'), '| hint on the title screen:', await hint());
await ev("document.querySelector('#fz-begin').click()"); await sleep(1500);
const nb = JSON.parse(await ev("(function(){var b=document.querySelector('#fz-next'),r=b.getBoundingClientRect();return JSON.stringify({x:r.x+r.width/2,y:r.y+r.height/2})})()"));
const rows = []; let presses = 0, misses = 0, last = null; const t0 = Date.now();
while (rows.length < 40 && Date.now() - t0 < 48000) {
  const a = await st(); if (!a.s) { await sleep(150); continue; }
  const k = a.s + '#' + a.b; if (k === last) { await sleep(120); continue; }
  last = k;
  await sleep(1200); const b = await st();
  if (b.s !== a.s || b.b !== a.b) { rows.push([k, 'timed', '']); continue; }
  const hBefore = await hint();
  presses++; await click(nb.x, nb.y); await sleep(1500); const c = await st();
  const moved = c.s !== a.s || c.b !== a.b;
  if (!moved) misses++;
  rows.push([k, moved ? 'gated' : 'MISS', String(hBefore)]);
  last = c.s + '#' + c.b;
}
const timed = rows.filter(r => r[1] === 'timed').length, gated = rows.filter(r => r[1] === 'gated').length;
for (const r of rows) console.log(r[0].padEnd(14), r[1].padEnd(6), 'hint', r[2]);
console.log('--- beats', rows.length, '| timed', timed, '| gated', gated, '| presses', presses, '| misses', misses);
console.log('RATIO gated/beats', gated + '/' + rows.length, '=', (gated / Math.max(1, rows.length) * 100).toFixed(0) + '%');
console.log('hint opacity on timed beats:', [...new Set(rows.filter(r => r[1] === 'timed').map(r => r[2]))].join(','));
console.log('hint opacity on gated beats:', [...new Set(rows.filter(r => r[1] === 'gated').map(r => r[2]))].join(','));
const refused = logs.filter(l => /Applying inline style/.test(l));
console.log('CSP inline-style refusals:', refused.length);
const shot = await send('Page.captureScreenshot', { format: 'png' }, S);
(await import('fs')).writeFileSync('prep/advance-after-fix.png', Buffer.from(shot.result.data, 'base64'));
console.log('frame -> prep/advance-after-fix.png');
process.exit(0);
