
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const ver=await (await fetch('http://127.0.0.1:9334/json/version')).json();
const ws=new WebSocket(ver.webSocketDebuggerUrl);let id=0;const waiters=new Map();
ws.addEventListener('message',ev=>{const m=JSON.parse(ev.data);if(m.id&&waiters.has(m.id)){waiters.get(m.id)(m);waiters.delete(m.id)}});
await new Promise(r=>ws.addEventListener('open',r));
function raw(method,params={},sessionId){const i=++id;ws.send(JSON.stringify({id:i,method,params,...(sessionId?{sessionId}:{})}));return new Promise(r=>waiters.set(i,r));}
function send(method,params={},sessionId,ms=20000){return Promise.race([raw(method,params,sessionId),new Promise((_,rej)=>setTimeout(()=>rej(new Error('timeout '+method)),ms))]);}
const {result:{targetInfos}}=await send('Target.getTargets');
const pages=targetInfos.filter(t=>t.type==='page');
for(const t of pages.slice(1)) await raw('Target.closeTarget',{targetId:t.targetId});
const {result:{sessionId:S}}=await send('Target.attachToTarget',{targetId:pages[0].targetId,flatten:true});
await send('Runtime.enable',{},S);await send('Page.enable',{},S);
await send('Emulation.setDeviceMetricsOverride',{width:411,height:914,deviceScaleFactor:2,mobile:true},S);
const ev=async(e)=>(await send('Runtime.evaluate',{expression:e,returnByValue:true},S)).result?.result?.value;
const tap=async(x,y)=>{await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',buttons:1,clickCount:1,pointerType:'mouse'},S);await sleep(50);await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',buttons:0,clickCount:1,pointerType:'mouse'},S);};
await send('Page.navigate',{url:'file:///downloads/gen29/index.html'},S);await sleep(2600);
await ev("document.querySelector('#fz-begin').click()");await sleep(1200);
await ev("FZ.engine.Engine.goto('ch1_s3')");
let ok=false;
for(let i=0;i<25;i++){await sleep(700);const n=await ev("document.querySelectorAll('.hotzone').length");if(n>0){ok=true;break;}await tap(205,880);}
console.log('zone present',ok);
/* ask the engine what it created, rather than guessing a class name */
console.log('panels container children:',await ev(`(function(){
  const p=document.querySelector('#fz-panels'); if(!p) return 'no #fz-panels';
  return JSON.stringify([...p.children].map(c=>{const r=c.getBoundingClientRect();
    return {tag:c.tagName,cls:c.className,id:c.id,rect:[r.x,r.y,r.width,r.height].map(v=>Math.round(v)),tf:getComputedStyle(c).transform}}).slice(0,8));
})()`));
const MEAS=`(function(){
  const p=document.querySelector('#fz-panels');
  const out=[...p.children].filter(c=>c.getBoundingClientRect().width>40).map(c=>{const r=c.getBoundingClientRect();
    return {cls:c.className,rect:[r.x,r.y,r.width,r.height].map(v=>+v.toFixed(2)),tf:getComputedStyle(c).transform}});
  const cam=document.querySelector('#fz-camera');
  return JSON.stringify({panels:out,cam:cam?getComputedStyle(cam).transform:null});
})()`;
const before=await ev(MEAS); console.log('before     ',before);
const zr=JSON.parse(await ev("(function(){const z=[...document.querySelectorAll('.hotzone')].find(e=>/title/i.test(e.getAttribute('aria-label')||''));const r=z.getBoundingClientRect();return JSON.stringify({x:r.x+r.width/2,y:r.y+r.height/2})})()"));
const hold=async(ms)=>{await send('Input.dispatchMouseEvent',{type:'mousePressed',x:zr.x,y:zr.y,button:'left',buttons:1,clickCount:1,pointerType:'mouse'},S);await sleep(ms);await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:zr.x,y:zr.y,button:'left',buttons:0,clickCount:1,pointerType:'mouse'},S);};
await hold(320); await sleep(150); const s1=await ev(MEAS);
await sleep(1400); const s2=await ev(MEAS);
console.log('short+150  ',s1);
console.log('short+1550 ',s2);
await hold(1400); await sleep(150); const s3=await ev(MEAS);
await sleep(1400); const s4=await ev(MEAS);
console.log('long+150   ',s3);
console.log('long+1550  ',s4);
console.log('identical(short vs long, at +150):', s1===s3);
console.log('identical(short vs long, at +1550):', s2===s4);
process.exit(0);
/* WHAT THIS MEASURES AND WHY. The port's third step was "measure gen29's own register floor". The prototype's register
   is an inherited displacement: mis2_0 = MIS*(1-min(1,held/INHERIT_MS))^1.5, which falls under SEE_PX .40 at about
   796 ms, so a rushed hold arrives knocked and a patient one arrives clean. This drives gen29's one hold zone at
   320 ms and at 1400 ms and compares the arriving panel's rect and computed transform, plus the camera matrix.
   Identical to sub-pixel at both, before and after the hold, means there is no displacement to measure and the floor
   is the whole range - which is what makes adding the register to this build an ADDITION rather than a port.
   The panel is found by asking #fz-panels for its children, not by guessing a class name: a guessed selector that
   matches nothing looks exactly like a panel that did not move. */
