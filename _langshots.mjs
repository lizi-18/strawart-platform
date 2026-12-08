import { writeFileSync } from 'node:fs';
const PORT=9331, URL=process.argv[2], OUT=process.argv[3];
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
await send('Page.navigate',{url:URL});await sleep(3000);
await ev(`document.querySelectorAll('.reveal').forEach(e=>e.classList.add('in')); true`);
// 打开面板并搜“ไทย”
await ev(`document.getElementById('langBtn').click(); true`); await sleep(600);
await ev(`(()=>{const s=document.getElementById('langSearch');s.value='ไทย';s.dispatchEvent(new Event('input'));return true;})()`);
await sleep(500);
let r=await send('Page.captureScreenshot',{format:'png',fromSurface:true});
writeFileSync(`${OUT}/picker.png`, Buffer.from(r.data,'base64'));
console.log('picker');
// 选泰语，等翻译
await ev(`(()=>{[...document.querySelectorAll('.lang-item')][0].click();return true;})()`);
await sleep(12000);
r=await send('Page.captureScreenshot',{format:'png',fromSurface:true});
writeFileSync(`${OUT}/thai.png`, Buffer.from(r.data,'base64'));
console.log('thai');
// 移动端面板
await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
await sleep(700);
await ev(`window.scrollTo(0,0); document.getElementById('langBtn').click(); true`); await sleep(700);
r=await send('Page.captureScreenshot',{format:'png',fromSurface:true});
writeFileSync(`${OUT}/picker-m.png`, Buffer.from(r.data,'base64'));
console.log('picker-m');
process.exit(0);
