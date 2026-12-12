/* Same walk, but records the stamp at press and at +450 ms beside the pulse, so a press that did not pulse can be
   explained: either the stamp changed (the stamp sees something the pixels do not) or it did not (the pulse is not
   running). */
const fs = await import('fs');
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
await send('Page.addScriptToEvaluateOnNewDocument', { source: `
  window.__pulses = 0;
  (function(){ var orig = Element.prototype.animate;
    Element.prototype.animate = function (kf, opts) {
      if (this.id === 'fz-next' && opts && opts.duration === 240) window.__pulses++;
      return orig.apply(this, arguments);
    };
  })();` }, S);
const ev = async (e) => (await send('Runtime.evaluate', { expression: e, returnByValue: true }, S)).result?.result?.value;
const click = async (x, y) => { await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', buttons: 1, clickCount: 1, pointerType: 'mouse' }, S); await sleep(16); await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', buttons: 0, clickCount: 1, pointerType: 'mouse' }, S); };
const shot = async (f) => { const r = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: 411, height: 914, scale: 0.25 } }, S); fs.writeFileSync(f, Buffer.from(r.result.data, 'base64')); };
await send('Page.navigate', { url: 'http://127.0.0.1:8099/index.html' }, S); await sleep(4500);
await ev("document.querySelector('#fz-begin').click()"); await sleep(1400);
const rows = [];
for (let i = 1; i <= 40; i++) {
  const at = await ev("(function(){var E=FZ.engine.Engine;return E.currentScene.id+'#'+E.beatIdx;})()");
  const s0 = await ev("FZ.engine.Engine.frameStamp()");
  const p0 = await ev('window.__pulses');
  await shot('/tmp/shots/b' + i + '.png');
  await click(345, 879);
  await sleep(450);
  const s1 = await ev("FZ.engine.Engine.frameStamp()");
  await sleep(250);
  await shot('/tmp/shots/a' + i + '.png');
  const p1 = await ev('window.__pulses');
  rows.push({ i, at, s0, s1, sameStamp: s0 === s1, pulsed: p1 > p0 });
}
fs.writeFileSync('/tmp/shots/manifest2.json', JSON.stringify(rows));
console.log('presses', rows.length, '| pulses', rows.filter(r => r.pulsed).length, '| stamp unchanged', rows.filter(r => r.sameStamp).length);
process.exit(0);
