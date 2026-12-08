import { writeFileSync, mkdirSync } from 'node:fs';
const PORT = 9310;
const URL = process.argv[2];
const OUT = process.argv[3];
mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
const ws = new WebSocket(list.find((t) => t.type === 'page').webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener('open', r, { once: true }); ws.addEventListener('error', j, { once: true }); });
let id = 0; const pending = new Map(); const evs = [];
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.rej(new Error(JSON.stringify(m.error))) : p.res(m.result); }
  else if (m.method) evs.push(m);
});
const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (x) => (await send('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true, userGesture: true })).result.value;
const vp = (w, h) => send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 600 });

await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable');
await vp(1440, 900);
await send('Page.navigate', { url: URL });
await sleep(3200);
await ev(`document.documentElement.style.scrollBehavior='auto'; document.querySelectorAll('.reveal').forEach(e=>e.classList.add('in')); true`);

const LANGS = ['zh', 'en', 'ja', 'ko', 'es', 'fr'];
for (const L of LANGS) {
  await ev(`(() => { const s=document.getElementById('langSel'); s.value='${L}'; s.dispatchEvent(new Event('change')); return true; })()`);
  await sleep(700);
  const r = await ev(`(() => ({
    lang: document.documentElement.lang,
    nav: [...document.querySelectorAll('.nav-links a')].map(a=>a.textContent).join(' / '),
    h2: document.querySelector('#works h2').textContent,
    cta: document.querySelector('.hero-cta .btn').textContent.trim().slice(0,24),
    stat: document.querySelector('.hero-stats span').textContent,
    quote: document.getElementById('qLines').textContent.replace(/\\s+/g,' ').slice(0,46)
  }))()`);
  console.log(L, '→', JSON.stringify(r));
}

// 客服多语言
await ev(`document.getElementById('chatLauncher').click(); true`);
await sleep(1600);
for (const msg of ['納期は？', '¿Cuánto cuesta?', 'Quel est le minimum ?', '배송 조회']) {
  await ev(`(() => { const t=document.getElementById('chatText'); t.value=${JSON.stringify(msg)}; document.getElementById('chatForm').dispatchEvent(new Event('submit',{cancelable:true})); return true; })()`);
  await sleep(1600);
  const reply = await ev(`(() => { const b=[...document.querySelectorAll('#chatBody .msg .tx')]; return b[b.length-1].textContent.slice(0,60); })()`);
  console.log('Q:', msg, '→', reply);
}

// 移动端下拉
await ev(`document.getElementById('chatClose').click(); true`);
await vp(390, 844); await sleep(700);
const mob = await ev(`(() => { const n=document.querySelector('.nav-in'); const s=document.getElementById('langSel'); const r=s.getBoundingClientRect(); return { navScroll: n.scrollWidth + '/' + n.clientWidth, selW: Math.round(r.width), overflowX: document.documentElement.scrollWidth > innerWidth + 2 }; })()`);
console.log('mobile:', JSON.stringify(mob));
const shot = await send('Page.captureScreenshot', { format: 'png', fromSurface: true });
writeFileSync(`${OUT}/lang-mobile.png`, Buffer.from(shot.data, 'base64'));

await vp(1440, 900); await sleep(500);
await ev(`(() => { const s=document.getElementById('langSel'); s.value='ja'; s.dispatchEvent(new Event('change')); window.scrollTo(0,0); return true; })()`);
await sleep(900);
const s2 = await send('Page.captureScreenshot', { format: 'png', fromSurface: true });
writeFileSync(`${OUT}/lang-ja.png`, Buffer.from(s2.data, 'base64'));

console.log('errors:', evs.filter(e => e.method === 'Log.entryAdded' && e.params.entry.level === 'error').map(e=>e.params.entry.text).join(' | ') || 'none');
process.exit(0);