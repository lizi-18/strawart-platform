import { writeFileSync } from 'node:fs';
const PORT=9312, URL=process.argv[2], OUT=process.argv[3];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const list=await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
const ws=new WebSocket(list.find(t=>t.type==='page').webSocketDebuggerUrl);
await new Promise((r,j)=>{ws.addEventListener('open',r,{once:true});ws.addEventListener('error',j,{once:true});});
let id=0;const pending=new Map();
ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){const p=pending.get(m.id);pending.delete(m.id);m.error?p.rej(new Error(JSON.stringify(m.error))):p.res(m.result);}});
const send=(method,params={})=>new Promise((res,rej)=>{const i=++id;pending.set(i,{res,rej});ws.send(JSON.stringify({id:i,method,params}));});
const ev=async x=>(await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true})).result.value;
await send('Page.enable');await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
await send('Page.navigate',{url:URL});await sleep(3200);
await ev(`document.querySelectorAll('.reveal').forEach(e=>e.classList.add('in')); true`);
const marks={ja:'麦わら画は',ko:'밀짚 그림은',es:'El arte en paja',fr:'L’art de la paille'};
for(const L of Object.keys(marks)){
  await ev(`(()=>{const s=document.getElementById('langSel');s.value='${L}';s.dispatchEvent(new Event('change'));return true;})()`);
  await sleep(600);
  const ok=await ev(`document.querySelector('#story .story-text p').textContent.includes(${JSON.stringify(marks[L])})`);
  const vp=await ev(`document.querySelector('.vcard p').textContent.slice(0,28)`);
  console.log(L, 'story translated:', ok, '| card:', vp);
}
// 截图：日语 + 西班牙语 首屏与故事
await ev(`(()=>{const s=document.getElementById('langSel');s.value='ja';s.dispatchEvent(new Event('change'));window.scrollTo(0,0);return true;})()`);
await sleep(900);
let r=await send('Page.captureScreenshot',{format:'png',fromSurface:true});
writeFileSync(`${OUT}/lang-ja-hero.png`, Buffer.from(r.data,'base64'));
await ev(`document.getElementById('story').scrollIntoView(); window.scrollBy(0,-70); true`);
await sleep(900);
r=await send('Page.captureScreenshot',{format:'png',fromSurface:true});
writeFileSync(`${OUT}/lang-ja-story.png`, Buffer.from(r.data,'base64'));
await ev(`(()=>{const s=document.getElementById('langSel');s.value='es';s.dispatchEvent(new Event('change'));window.scrollTo(0,0);return true;})()`);
await sleep(900);
r=await send('Page.captureScreenshot',{format:'png',fromSurface:true});
writeFileSync(`${OUT}/lang-es-hero.png`, Buffer.from(r.data,'base64'));
// 客服日英混问
await ev(`document.getElementById('chatLauncher').click(); true`);
await sleep(1500);
await ev(`(()=>{const t=document.getElementById('chatText');t.value='値段はいくら？';document.getElementById('chatForm').dispatchEvent(new Event('submit',{cancelable:true}));return true;})()`);
await sleep(1600);
r=await send('Page.captureScreenshot',{format:'png',fromSurface:true});
writeFileSync(`${OUT}/lang-chat.png`, Buffer.from(r.data,'base64'));
console.log('shots ok');
process.exit(0);
