import { writeFileSync, mkdirSync } from 'node:fs';
const PORT = 9330;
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
await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: URL });
await sleep(3200);

console.log('languages loaded:', await ev(`(window.LANGUAGES||[]).length`));
console.log('picker exists:', await ev(`!!document.getElementById('langPick')`));

// 打开面板并搜索
await ev(`document.getElementById('langBtn').click(); true`);
await sleep(500);
console.log('panel open:', await ev(`document.getElementById('langPanel').classList.contains('open')`));
console.log('items:', await ev(`document.querySelectorAll('.lang-item').length`));

// 搜「泰」
await ev(`(() => { const s=document.getElementById('langSearch'); s.value='泰'; s.dispatchEvent(new Event('input')); return true; })()`);
await sleep(400);
const filtered = await ev(`[...document.querySelectorAll('.lang-item')].map(b=>b.textContent).slice(0,4)`);
console.log('search 泰 →', JSON.stringify(filtered));

// 搜 English keyword
await ev(`(() => { const s=document.getElementById('langSearch'); s.value='thai'; s.dispatchEvent(new Event('input')); return true; })()`);
await sleep(300);
console.log('search thai →', JSON.stringify(await ev(`[...document.querySelectorAll('.lang-item')].map(b=>b.textContent).slice(0,2)`)));

// 选泰语 → 机器翻译
await ev(`(() => { const b=[...document.querySelectorAll('.lang-item')][0]; b.click(); return true; })()`);
await sleep(9000);
const th = await ev(`(() => ({
  lang: document.documentElement.lang,
  label: document.getElementById('langLabel').textContent,
  note: document.getElementById('langNote').textContent,
  nav: [...document.querySelectorAll('.nav-links a')].map(a=>a.textContent).join(' / '),
  cta: document.querySelector('.hero-cta .btn').textContent.trim(),
  h2: document.querySelector('#works h2').textContent
}))()`);
console.log('TH:', JSON.stringify(th, null, 1));

// 泰语提问
await ev(`document.getElementById('chatLauncher').click(); true`);
await sleep(1600);
await ev(`(() => { const t=document.getElementById('chatText'); t.value='ราคาเท่าไหร่'; document.getElementById('chatForm').dispatchEvent(new Event('submit',{cancelable:true})); return true; })()`);
await sleep(4000);
const reply = await ev(`(() => { const b=[...document.querySelectorAll('#chatBody .msg .tx')]; return b[b.length-1].textContent.slice(0,70); })()`);
console.log('TH chat:', reply);

const shot = await send('Page.captureScreenshot', { format: 'png', fromSurface: true });
writeFileSync(`${OUT}/lang-th.png`, Buffer.from(shot.data, 'base64'));

const errs = evs.filter(e => e.method === 'Log.entryAdded' && e.params.entry.level === 'error').map(e => e.params.entry.text);
console.log('errors:', errs.length ? errs.slice(0,3).join(' | ') : 'none');
process.exit(0);