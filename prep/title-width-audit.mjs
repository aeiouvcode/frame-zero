/* Does the chapter title truncate, and by how much, at each width? Measured on the LIVE url with scrollWidth against
   clientWidth, because "the label contains the full string" and "the label renders the full string" are two
   different facts and the critic's "truncates at every width" turned out to be true at 390 and false at 411.
   Integers only: a fractional viewport override is silently clamped (rule 17), so 411.43 cannot be measured here -
   it has to be the iframe route. */
const WIDTHS = [411, 390, 375];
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
const ev = async (e) => (await send('Runtime.evaluate', { expression: e, returnByValue: true }, S)).result?.result?.value;
for (const w of WIDTHS) {
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: 914, deviceScaleFactor: 2, mobile: true }, S);
  await send('Page.navigate', { url: 'https://aeiouvcode.github.io/frame-zero/' }, S); await sleep(4000);
  await ev("document.querySelector('#fz-begin').click()"); await sleep(2500);
  console.log(w, await ev(`(function(){const el=document.querySelector('#fz-chapter-label');if(!el)return 'absent';
    return JSON.stringify({text:el.textContent,chars:el.textContent.length,clientW:el.clientWidth,scrollW:el.scrollWidth,
      truncated:el.scrollWidth>el.clientWidth+1,cutPx:Math.max(0,el.scrollWidth-el.clientWidth)});})()`));
}
process.exit(0);
