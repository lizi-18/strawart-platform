import { writeFileSync } from 'node:fs';
const PORT=9311, URL=process.argv[2];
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
for(const L of ['ja','es']){
  await ev(`(()=>{const s=document.getElementById('langSel');s.value='${L}';s.dispatchEvent(new Event('change'));return true;})()`);
  await sleep(700);
  const r=await ev(`(()=>{
    const leaves=[...document.querySelectorAll('h1,h2,h3,p,li,summary,small,span,b')].filter(e=>e.children.length===0&&e.textContent.trim().length>12);
    let en=0, loc=0; const samples=[];
    leaves.forEach(e=>{
      const t=e.textContent.trim();
      const ascii=/^[\\x00-\\x7F\\s]+$/.test(t);
      if(ascii){ en++; if(samples.length<6) samples.push(t.slice(0,42)); } else loc++;
    });
    return {lang:document.documentElement.lang, total:leaves.length, english:en, localized:loc, samples};
  })()`);
  console.log(JSON.stringify(r,null,1));
}
process.exit(0);
