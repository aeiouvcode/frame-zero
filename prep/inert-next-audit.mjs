/* IS NEXT INERT? The critic found that 28 presses of the visible NEXT button on a chapter card produced nothing,
   while one press in the page centre advanced immediately. This reproduces that on the live url and reports the
   engine's own state - currentScene and beatIdx - rather than pixels alone, because a beat that reveals nothing
   visible and a press that is not delivered look the same in a screenshot.
   Prints, for each of the two controls: state before, state after N presses, and whether it moved. */
const URL = process.argv[2] || 'https://aeiouvcode.github.io/frame-zero/';
const N = 28, GAP = 80;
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
const state = async () => JSON.parse(await ev(`(function(){const E=window.FZ&&FZ.engine&&FZ.engine.Engine;
  return JSON.stringify({scene:E&&E.currentScene?E.currentScene.id:null,beat:E?E.beatIdx:null,
    panels:(document.querySelector('#fz-panels')||{}).children?document.querySelector('#fz-panels').children.length:0});})()`));
const click = async (x, y) => { await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', buttons: 1, clickCount: 1, pointerType: 'mouse' }, S); await sleep(20); await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', buttons: 0, clickCount: 1, pointerType: 'mouse' }, S); };
await send('Page.navigate', { url: URL }, S); await sleep(4500);
await ev("document.querySelector('#fz-begin').click()"); await sleep(3000);
console.log('after begin', JSON.stringify(await state()));
const nextRect = JSON.parse(await ev("(function(){const b=document.querySelector('#fz-next');if(!b)return 'null';const r=b.getBoundingClientRect();const c=getComputedStyle(b);return JSON.stringify({x:r.x+r.width/2,y:r.y+r.height/2,vis:c.visibility,disp:c.display,op:c.opacity,pe:c.pointerEvents,w:r.width,h:r.height})})()") || 'null');
console.log('next button', JSON.stringify(nextRect));
const before1 = await state();
for (let i = 0; i < N; i++) { await click(nextRect.x, nextRect.y); await sleep(GAP); }
const after1 = await state();
console.log('NEXT x' + N + ': ' + JSON.stringify(before1) + ' -> ' + JSON.stringify(after1) + '  advanced=' + (before1.scene !== after1.scene || before1.beat !== after1.beat));
const before2 = await state();
await click(205, 400); await sleep(600);
const after2 = await state();
console.log('centre tap: ' + JSON.stringify(before2) + ' -> ' + JSON.stringify(after2) + '  advanced=' + (before2.scene !== after2.scene || before2.beat !== after2.beat));
const shot = async (n) => { const r = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: 411, height: 914, scale: 1 } }, S, 30000); require('fs'); };
const r2 = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: 411, height: 914, scale: 1 } }, S, 30000);
(await import('node:fs')).writeFileSync('/downloads/gen29/prep/inert-next.png', Buffer.from(r2.result.data, 'base64'));
console.log('wrote prep/inert-next.png');
process.exit(0);
