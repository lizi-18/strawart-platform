/**
 * 预生成多语言语言包
 * ------------------------------------------------------------------
 * 用法：node tools/gen-i18n.mjs
 *   - 源文案：tools/strings-zh.json（DOM 采集 + JS 字面量）
 *   - 输出：assets/i18n/<语言代码>.json（68 种语言）
 *   - 已存在的语言包只补缺失词条，不重复翻译
 *   - 需要访问 Google 翻译端点；如本机走代理，先设置 HTTPS_PROXY，
 *     并用 node --use-env-proxy tools/gen-i18n.mjs 运行
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'assets', 'i18n');
fs.mkdirSync(OUT, { recursive: true });

const set = new Set(JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'strings-zh.json'), 'utf8')));
[
  '翻译中', '已全部命中缓存 · 秒开', '翻译完成 · 下次切换秒开', '翻译服务暂时不可用，已保留原文'
].forEach(s => set.add(s));
const strings = [...set].filter(s => /[\u4e00-\u9fff]/.test(s) && !s.includes('\n'));
console.log('source strings:', strings.length);

const langSrc = fs.readFileSync(path.join(ROOT, 'assets', 'languages.js'), 'utf8');
const LANGS = JSON.parse(
  langSrc.match(/window\.LANGUAGES\s*=\s*(\[[\s\S]*?\]);/)[1]
    .replace(/'/g, '"').replace(/([{\s,])(\w+):/g, '$1"$2":')
);
const targets = LANGS.map(l => l.c).filter(c => c !== 'zh');
console.log('targets:', targets.length);

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function callGoogle(lines, lang, attempt = 0) {
  const q = lines.join('\n');
  const body = new URLSearchParams({ client: 'gtx', sl: 'zh-CN', tl: lang, dt: 't', q }).toString();
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15000);
  try {
    const res = await fetch('https://translate.googleapis.com/translate_a/single', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=utf-8', 'User-Agent': 'Mozilla/5.0' },
      body, signal: ctrl.signal
    });
    if (!res.ok) throw new Error('http ' + res.status);
    const j = await res.json();
    const joined = (j[0] || []).map(x => x[0]).join('');
    const parts = joined.split('\n');
    if (parts.length !== lines.length) throw new Error('mismatch ' + parts.length + '/' + lines.length);
    return parts.map(s => s.trim());
  } catch (err) {
    if (attempt >= 3) throw err;
    await sleep(1000 * (attempt + 1) + Math.random() * 500);
    return callGoogle(lines, lang, attempt + 1);
  } finally {
    clearTimeout(timer);
  }
}

function packItems(items, budget = 1200) {
  const batches = []; let cur = []; let len = 0;
  for (const s of items) {
    if (len + s.length + 1 > budget && cur.length) { batches.push(cur); cur = []; len = 0; }
    cur.push(s); len += s.length + 1;
  }
  if (cur.length) batches.push(cur);
  return batches;
}

async function translateLang(lang) {
  const file = path.join(OUT, lang + '.json');
  let dict = {};
  if (fs.existsSync(file)) {
    try { dict = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { dict = {}; }
  }
  const todo = strings.filter(s => !dict[s] || dict[s] === s);
  if (!todo.length) { console.log(lang, 'up to date', Object.keys(dict).length); return; }

  for (const batch of packItems(todo)) {
    let out;
    try {
      out = await callGoogle(batch, lang);
    } catch (e) {
      out = [];
      for (const s of batch) {
        try { const r = await callGoogle([s], lang); out.push(r[0]); }
        catch (e2) { out.push(dict[s] || s); }
      }
    }
    batch.forEach((s, i) => { if (out[i]) dict[s] = out[i]; });
    await sleep(120);
  }
  fs.writeFileSync(file, JSON.stringify(dict), 'utf8');
  const same = Object.keys(dict).filter(k => dict[k] === k).length;
  console.log(lang, 'ok', Object.keys(dict).length, 'same', same);
}

async function pool(items, limit, fn) {
  let i = 0;
  await Promise.all(Array.from({ length: limit }, async () => {
    while (i < items.length) { const item = items[i++]; try { await fn(item); } catch (e) { console.log(item, 'FAIL', e.message); } }
  }));
}

await pool(targets, 3, translateLang);
fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(targets), 'utf8');
console.log('done');