/* 多页站点共享脚本：导航、动效、语言、客服、报价 */
(function(){
  'use strict';
  var $ = function(s, r){ return (r || document).querySelector(s); };
  var $$ = function(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- 顶部进度条 ---------- */
  var bar = document.createElement('div');
  bar.className = 'progress';
  document.body.appendChild(bar);
  function onScroll(){
    var h = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (h > 0 ? (scrollY / h) * 100 : 0) + '%';
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 滚动揭示 ---------- */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){ if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    $$('.reveal').forEach(function(el){ io.observe(el); });
  } else {
    $$('.reveal').forEach(function(el){ el.classList.add('in'); });
  }

  /* ---------- 卡片光标高光 ---------- */
  $$('.card').forEach(function(c){
    c.addEventListener('mousemove', function(e){
      var r = c.getBoundingClientRect();
      c.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%');
      c.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%');
    });
  });

  /* ---------- 页面切换过渡 ---------- */
  $$('a[href]').forEach(function(a){
    var href = a.getAttribute('href');
    if (!href || href.charAt(0) === '#' || /^(https?:|mailto:)/.test(href)) return;
    a.addEventListener('click', function(e){
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      document.body.classList.add('page-out');
      setTimeout(function(){ location.href = href; }, 240);
    });
  });

  /* ---------- 移动端抽屉 ---------- */
  var burger = $('.burger');
  if (burger) {
    var drawer = document.createElement('div');
    drawer.className = 'drawer';
    drawer.innerHTML = '<button class="x" type="button" aria-label="close">×</button>'
      + $$('.nav a').map(function(a){ return '<a href="' + a.getAttribute('href') + '">' + a.textContent + '</a>'; }).join('');
    document.body.appendChild(drawer);
    burger.addEventListener('click', function(){ drawer.classList.add('open'); });
    drawer.addEventListener('click', function(e){
      if (e.target.classList.contains('x') || e.target.tagName === 'A') drawer.classList.remove('open');
    });
  }

/* ---------- 语言：整页翻译（全量覆盖 + 动态内容 + 本地缓存） ---------- */
  var LANGS = window.LANGUAGES || [{ c: 'zh', n: '中文', zh: '中文', en: 'Chinese' }];
  var PACKS = window.LANG_PACKS || {};
  if (window.EXTRA_EN) PACKS.en = Object.assign({}, PACKS.en || {}, window.EXTRA_EN);
  var SKIP_SEL = '.lang-panel,script,style,noscript,textarea';
  var ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];
  var PAGE_DICT = {};
  var REG = [];
  var DIRTY = [];
  var applying = false;
  var observer = null;
  var obsTimer = null;
  var TITLE_ZH = document.title;

  function label(){
    var cur = LANGS.filter(function(x){ return x.c === (window.__lang || 'zh'); })[0];
    return cur ? cur.n : (window.__lang || 'zh').toUpperCase();
  }
  function isZh(v){ return !!v && /[\u4e00-\u9fff]/.test(v); }
  function keyOf(v){ return String(v).replace(/\s+/g, ' ').trim(); }

  function dictOf(lang){
    if (!PAGE_DICT[lang]) {
      var base = (window.MT && window.MT.peek) ? window.MT.peek(lang) : {};
      var pack = PACKS[lang] || {};
      Object.keys(pack).forEach(function(k){ if (!base[k]) base[k] = pack[k]; });
      PAGE_DICT[lang] = base;
    }
    return PAGE_DICT[lang];
  }

  /* 收集页面上所有中文：文本节点 + placeholder/title/alt/aria-label + 标题 */
  function collect(root){
    root = root || document.body;
    if (!root) return [];
    var keys = [], seen = {};
    function push(k){ if (k && !seen[k]) { seen[k] = 1; keys.push(k); } }

    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false);
    var n;
    while ((n = walker.nextNode())) {
      if (n.__reg) continue;
      var p = n.parentElement;
      if (!p || p.closest(SKIP_SEL)) continue;
      var raw = n.nodeValue;
      if (!raw || !isZh(raw)) continue;
      n.__reg = true;
      n.__zh = raw;
      REG.push({ n: n });
      push(keyOf(raw));
    }

    var els = [];
    if (root.nodeType === 1) els.push(root);
    if (root.querySelectorAll) els = els.concat(Array.prototype.slice.call(root.querySelectorAll('*')));
    els.forEach(function(el){
      if (!el.getAttribute || el.closest(SKIP_SEL)) return;
      ATTRS.forEach(function(a){
        var v = el.getAttribute(a);
        if (!v || !isZh(v)) return;
        if (el.__zhAttr && el.__zhAttr[a] != null) return;
        el.__zhAttr = el.__zhAttr || {};
        el.__zhAttr[a] = v;
        REG.push({ e: el, a: a });
        push(keyOf(v));
      });
    });

    if (isZh(TITLE_ZH)) push(keyOf(TITLE_ZH));
    return keys;
  }

  /* 把词典铺到页面上（缓存命中时毫秒级） */
  function applyLang(lang){
    applying = true;
    var d = dictOf(lang), toZh = lang === 'zh';
    for (var i = 0; i < REG.length; i++) {
      var it = REG[i];
      if (it.n) {
        var raw = it.n.__zh;
        if (raw == null) continue;
        var lead = (/^\s*/.exec(raw) || [''])[0];
        var tail = (/\s*$/.exec(raw) || [''])[0];
        var k = keyOf(raw);
        var t = toZh ? k : (d[k] || k);
        var val = lead + t + tail;
        if (it.n.nodeValue !== val) it.n.nodeValue = val;
        it.n.__last = val;
        it.n.__i18n = lang;
      } else if (it.e) {
        var orig = it.e.__zhAttr && it.e.__zhAttr[it.a];
        if (orig == null) continue;
        var k2 = keyOf(orig);
        var t2 = toZh ? orig : (d[k2] || orig);
        if (it.e.getAttribute(it.a) !== t2) it.e.setAttribute(it.a, t2);
      }
    }
    var tk = keyOf(TITLE_ZH);
    document.title = toZh ? TITLE_ZH : (d[tk] || TITLE_ZH);
    applying = false;
  }

  function note(msg){
    var n = $('#langNote');
    if (n) n.textContent = msg || '';
  }

  /* 语言面板里的状态提示，也跟随当前语言 */
  var UI_TEXT = {
    working: '翻译中',
    cached: '已全部命中缓存 · 秒开',
    done: '翻译完成 · 下次切换秒开',
    fail: '翻译服务暂时不可用，已保留原文'
  };
  function uiText(lang, key){
    if (!lang || lang === 'zh') return UI_TEXT[key];
    var d = dictOf(lang);
    return d[UI_TEXT[key]] || UI_TEXT[key];
  }

  /* 已登记但还没翻的词条（collect 只返回新登记的，这里补齐老节点） */
  function missingKeys(lang){
    var d = dictOf(lang), out = [], seen = {};
    REG.forEach(function(it){
      var raw = it.n ? it.n.__zh : (it.e && it.e.__zhAttr && it.e.__zhAttr[it.a]);
      if (!raw) return;
      var k = keyOf(raw);
      if (k && !d[k] && !seen[k]) { seen[k] = 1; out.push(k); }
    });
    var tk = keyOf(TITLE_ZH);
    if (isZh(TITLE_ZH) && !d[tk] && !seen[tk]) out.push(tk);
    return out;
  }

  /* 批量补翻缺失词条，边翻边上屏 */
  function translatePage(keys, lang, silent){
    if (!window.MT) return Promise.resolve();
    var d = dictOf(lang);
    var missing = [];
    var seen = {};
    keys.forEach(function(k){ if (k && !d[k] && !seen[k]) { seen[k] = 1; missing.push(k); } });
    if (!missing.length) return Promise.resolve();
    return window.MT.translateBatch(missing, lang, function(done, total){
      if (window.__lang !== lang) return;
      applyLang(lang);
      if (!silent) note(uiText(lang, 'working') + ' ' + done + '/' + total);
    }).then(function(){
      if (window.__lang === lang) applyLang(lang);
    });
  }

  var PACK_LOADED = {};
  /* 预生成的语言包（assets/i18n/<lang>.json）：一次抓取，本地缓存，切换零等待 */
  function loadPack(lang){
    if (!lang || lang === 'zh' || PACK_LOADED[lang]) return Promise.resolve();
    var key = 'pack.v1.' + lang;
    function merge(o){
      var d = dictOf(lang);
      Object.keys(o).forEach(function(k){ if (!d[k]) d[k] = o[k]; });
      PACK_LOADED[lang] = true;
    }
    try {
      var raw = localStorage.getItem(key);
      if (raw) { merge(JSON.parse(raw)); return Promise.resolve(); }
    } catch(e) {}
    return fetch('assets/i18n/' + lang + '.json', { cache: 'force-cache' })
      .then(function(r){ return r.ok ? r.json() : {}; })
      .then(function(o){
        merge(o || {});
        try { localStorage.setItem(key, JSON.stringify(o || {})); } catch(e) {}
      })
      .catch(function(){ PACK_LOADED[lang] = true; });
  }

  function setLang(lang){
    window.__lang = lang;
    try { localStorage.setItem('sa-lang', lang); } catch(e) {}
    document.documentElement.setAttribute('lang', lang === 'zh' ? 'zh-CN' : lang);
    var lab = $('#langLabel');
    if (lab) lab.textContent = label();
    collect(document.body);
    if (lang === 'zh') { applyLang('zh'); note(''); return; }
    if (!window.MT) return;
    applyLang(lang);
    note(uiText(lang, 'working') + ' 0/' + Math.max(1, missingKeys(lang).length));
    loadPack(lang).then(function(){
      if (window.__lang !== lang) return;
      applyLang(lang);
      var missing = missingKeys(lang);
      Object.keys(UI_TEXT).forEach(function(k){
        var s = UI_TEXT[k];
        if (!dictOf(lang)[s] && missing.indexOf(s) === -1) missing.push(s);
      });
      if (!missing.length) { note(uiText(lang, 'cached')); setTimeout(ensureCurrent, 400); return; }
      note(uiText(lang, 'working') + ' 0/' + missing.length);
      translatePage(missing, lang).then(function(){
        if (window.__lang !== lang) return;
        applyLang(lang);
        note(uiText(lang, window.MT.failed(lang) ? 'fail' : 'done'));
        setTimeout(ensureCurrent, 500);
      });
    });
  }

  /* 兜底：页面稍后才渲染出来的内容（报价结果、地图标签、聊天气泡）也补齐 */
  function ensureCurrent(){
    if (!window.__lang || window.__lang === 'zh' || !window.MT) return;
    var lang = window.__lang;
    collect(document.body);
    var missing = missingKeys(lang);
    if (!missing.length) return;
    translatePage(missing, lang).then(function(){
      if (window.__lang !== lang) return;
      applyLang(lang);
      if (missingKeys(lang).length) return;
      note(uiText(lang, 'done'));
    });
  }

  /* 动态渲染的内容也要翻 */
  function flushDynamic(){
    if (window.__lang === 'zh' || !window.__lang) return;
    var keys = collect(document.body);
    DIRTY.forEach(function(t){
      if (!t || !isZh(t.nodeValue)) return;
      t.__zh = t.nodeValue;
      if (!t.__reg) { t.__reg = true; REG.push({ n: t }); }
      var k = keyOf(t.nodeValue);
      if (keys.indexOf(k) === -1) keys.push(k);
    });
    DIRTY = [];
    if (!keys.length) return;
    translatePage(keys, window.__lang).then(function(){
      if (window.__lang !== 'zh') applyLang(window.__lang);
    });
  }
  function startObserver(){
    if (observer || !window.MutationObserver) return;
    observer = new MutationObserver(function(muts){
      if (applying || window.__lang === 'zh') return;
      var dirty = false;
      for (var i = 0; i < muts.length; i++) {
        var m = muts[i];
        if (m.type === 'characterData') {
          var t = m.target;
          if (!t) continue;
          if (t.__last != null && t.nodeValue === t.__last) continue;
          if (isZh(t.nodeValue)) { DIRTY.push(t); dirty = true; }
        } else if (m.addedNodes && m.addedNodes.length) {
          dirty = true;
        }
      }
      if (!dirty) return;
      clearTimeout(obsTimer);
      obsTimer = setTimeout(flushDynamic, 150);
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  window.SA_LANG = {
    set: setLang,
    refresh: function(){
      var lang = window.__lang;
      if (!lang || lang === 'zh') return;
      collect(document.body);
      var missing = missingKeys(lang);
      if (missing.length) {
        translatePage(missing, lang).then(function(){ if (window.__lang === lang) applyLang(lang); });
      } else {
        applyLang(lang);
      }
    },
    missing: function(){ return missingKeys(window.__lang || 'zh'); },
    stats: function(){
      var lang = window.__lang || 'zh';
      var total = 0, left = 0;
      REG.forEach(function(it){
        if (!it.n) return;
        var k = keyOf(it.n.__zh || '');
        if (!k) return;
        total++;
        if (lang !== 'zh' && !dictOf(lang)[k]) left++;
      });
      return { lang: lang, total: total, untranslated: left };
    }
  };

  function buildPicker(){
    var host = $('.lang-pick');
    if (!host) return;
    host.innerHTML = '<button class="lang-cur" id="langBtn" type="button" aria-haspopup="listbox" aria-expanded="false">'
      + '<span id="langLabel">' + label() + '</span>'
      + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>'
      + '<div class="lang-panel" id="langPanel"><input id="langSearch" placeholder="搜索语言 / Search…" aria-label="搜索语言">'
      + '<div class="lang-list" id="langList"></div><div class="lang-note" id="langNote"></div></div>';
    var panel = $('#langPanel'), list = $('#langList'), search = $('#langSearch');
    function render(q){
      var s = (q || '').toLowerCase().trim();
      list.innerHTML = '';
      LANGS.filter(function(l){
        return !s || (l.n + ' ' + l.zh + ' ' + l.en + ' ' + l.c).toLowerCase().indexOf(s) > -1;
      }).forEach(function(l){
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'lang-item';
        b.setAttribute('aria-selected', window.__lang === l.c ? 'true' : 'false');
        b.innerHTML = '<span>' + l.n + '</span><small>' + l.zh + '</small>';
        b.addEventListener('click', function(){ setLang(l.c); panel.classList.remove('open'); });
        list.appendChild(b);
      });
    }
    $('#langBtn').addEventListener('click', function(e){
      e.stopPropagation();
      panel.classList.toggle('open');
      if (panel.classList.contains('open')) { search.value = ''; render(''); setTimeout(function(){ search.focus(); }, 60); }
    });
    search.addEventListener('input', function(){ render(this.value); });
    document.addEventListener('click', function(e){ if (!host.contains(e.target)) panel.classList.remove('open'); });
  }

  buildPicker();
  // 空闲时预热英文与上次用的语言，切换时命中缓存秒开
  (function prefetch(){
    if (!window.MT) return;
    var targets = ['en'];
    try { var last = localStorage.getItem('sa-lang'); if (last && last !== 'zh' && targets.indexOf(last) === -1) targets.push(last); } catch(e) {}
    var run = function(){
      targets.forEach(function(l){ if (l !== window.__lang) loadPack(l); });
      setTimeout(ensureCurrent, 600);
    };
    if ('requestIdleCallback' in window) requestIdleCallback(run, { timeout: 3500 });
    else setTimeout(run, 2200);
  })();
  startObserver();
  try {
    var saved = localStorage.getItem('sa-lang');
    if (saved && saved !== 'zh') { setLang(saved); setTimeout(ensureCurrent, 2200); }
    else window.__lang = 'zh';
  } catch(e) { window.__lang = 'zh'; }

  /* ---------- 客服 ---------- */
  var CHAT = window.LANG_CHAT || {};
  var KB = [
    { k: ['价格','报价','多少钱','费用','价','price','cost','precio','prix','値段','価格','가격','ราคา','giá','harga','preis'],
      zh: '标准品参考价：30×40cm $89、40×60cm $159、60×90cm $289、90×120cm $520（含简装）。实木框 +$35、亚克力悬浮 +$55；≥10 件 8% off，≥50 件 15% off。定制页可实时算总价。' },
    { k: ['交期','多久','几天','时间','lead','days','delai','délai','plazo','纳期','納期','납기','срок','กำหนด'],
      zh: '标准 7–15 天到门：打样 2 天 + 制作 3–6 天 + 装裱质检 1 天 + 国际运输 3–7 天；旺季建议多留 5 天，加急最快 4 天出货。' },
    { k: ['起订','最小','一件','moq','minimum','mínimo','최소','最小ロット','миним'],
      zh: '1 件起订，样品 1–3 件可走国际快递到付；批量建议 20 件以上，运输与关税成本会明显下降。' },
    { k: ['物流','快递','运单','发货','track','shipping','envío','envoi','配送','배송','доставка','จัดส่ง'],
      zh: '国际段走 DHL / UPS，发货后 24 小时内发运单号；本页「物流查询」可以按订单号看全流程。' },
    { k: ['定制','来图','联名','logo','oem','odm','custom','sur mesure','pedido','オーダー','맞춤'],
      zh: '支持来图定制与品牌联名：给参考图或 VI，我们出 2 版构图方案 + 色卡，含 1 次免费改稿；联名 50 件起。' },
    { k: ['样品','打样','sample','muestra','échantillon','サンプル','샘플','образец'],
      zh: '打样 $45/款，含 1 幅 20×30cm 实物样，批量下单后全额抵扣；数字稿免费，实物样 5–7 天出。' }
  ];

  function detectLang(t){
    if (/[\u3040-\u30ff]/.test(t)) return 'ja';
    if (/[\uac00-\ud7af]/.test(t)) return 'ko';
    if (/[\u4e00-\u9fff]/.test(t)) return 'zh';
    if (/[\u0E00-\u0E7F]/.test(t)) return 'th';
    if (/[\u0600-\u06FF]/.test(t)) return 'ar';
    if (/[\u0400-\u04FF]/.test(t)) return 'ru';
    if (/[ñ¿¡]|precio|cu[aá]nto|gracias|env[ií]o/i.test(t)) return 'es';
    if (/[çœ]|combien|prix|d[ée]lai|merci/i.test(t)) return 'fr';
    return 'en';
  }

  var chatBtn = document.querySelector('.chat-btn');
  var chatPanel = document.querySelector('.chat-panel');
  if (chatBtn && chatPanel) {
    var bd = chatPanel.querySelector('.chat-bd');
    var greeted = false;
    function bubble(text, who){
      var d = document.createElement('div');
      d.className = 'msg ' + who;
      d.textContent = text;
      bd.appendChild(d);
      bd.scrollTop = bd.scrollHeight;
    }
    function reply(text){
      setTimeout(function(){ bubble(text, 'bot'); }, 550);
    }
    function ask(text){
      bubble(text, 'user');
      var hit = KB.filter(function(r){ return r.k.some(function(k){ return text.toLowerCase().indexOf(String(k).toLowerCase()) > -1; }); })[0];
      var bespoke = /随心定制需求单|想画什么[：:]|定制需求单/.test(text);
      var ans = bespoke
        ? '收到你的定制需求单 🌾 题材、尺寸、预算我都记下了。客服会在 24 小时内回 1–2 版构图方案与正式报价；方便的话把参考图直接发在这里，或留个邮箱。'
        : (hit ? hit.zh : '收到～把「用途 + 数量 + 目的国」发我，我能直接给一版方案；也可以留邮箱，跟单顾问 2 小时内（工作日）回复。');
      var lg = detectLang(text);
      if (lg === 'zh' || lg === 'en' || !window.MT) { reply(ans); return; }
      window.MT.one(ans, lg).then(function(t){ reply(t || ans); });
    }
    chatBtn.addEventListener('click', function(){
      chatPanel.classList.toggle('open');
      if (!greeted && chatPanel.classList.contains('open')) {
        greeted = true;
        bubble('你好，我是工坊的跟单顾问阿禾 🌾 价格、交期、起订量、清关、定制打样都能问我。', 'bot');
      }
    });
    var f = chatPanel.querySelector('form');
    if (f) f.addEventListener('submit', function(e){
      e.preventDefault();
      var inp = f.querySelector('input');
      if (!inp.value.trim()) return;
      ask(inp.value.trim());
      inp.value = '';
    });
    var close = chatPanel.querySelector('.chat-x');
    if (close) close.addEventListener('click', function(){ chatPanel.classList.remove('open'); });
  }

  /* ---------- 首页报价器（存在才跑） ---------- */
  var cfg = document.getElementById('cfg');
  if (cfg) {
    var SIZES = { s: { p: 89, t: '30 × 40 cm' }, m: { p: 159, t: '40 × 60 cm' }, l: { p: 289, t: '60 × 90 cm' }, xl: { p: 520, t: '90 × 120 cm' } };
    var FRAMES = { none: { p: 0, t: '简装' }, wood: { p: 35, t: '实木框' }, float: { p: 55, t: '亚克力悬浮' } };
    var st = { size: 'm', frame: 'none', qty: 12, gift: false };
    var q = new URLSearchParams(location.search);
    if (q.get('theme')) {
      var opt = document.querySelector('[data-theme="' + q.get('theme') + '"]');
      if (opt) { $$('[data-theme]').forEach(function(o){ o.setAttribute('aria-pressed', 'false'); }); opt.setAttribute('aria-pressed', 'true'); }
      var h = document.getElementById('pageTitle');
      if (h && opt) h.textContent = '定制：' + opt.getAttribute('data-name');
    }
    function calc(){
      var unit = SIZES[st.size].p + FRAMES[st.frame].p + (st.gift ? 12 : 0);
      var gross = unit * st.qty;
      var rate = st.qty >= 50 ? .15 : (st.qty >= 10 ? .08 : 0);
      var disc = gross * rate;
      var sub = gross - disc;
      var ddp = Math.round(sub * .12 * 100) / 100;
      return { unit: unit, gross: gross, rate: rate, disc: disc, sub: sub, ddp: ddp, total: sub + ddp, per: (sub + ddp) / st.qty };
    }
    function money(v){ return '$' + v.toLocaleString('en-US', { maximumFractionDigits: 0 }); }
    function render(){
      var c = calc();
      var t = document.getElementById('cfgTotal');
      if (t) t.textContent = money(c.total);
      var alt = document.getElementById('cfgAlt');
      if (alt) alt.innerHTML = '≈ ¥' + (c.total * 7.2).toLocaleString('en-US', { maximumFractionDigits: 0 }) + '<br>单件 ' + money(c.per);
      var lines = document.getElementById('cfgLines');
      if (lines) {
        lines.innerHTML =
          '<div class="qline"><span>' + SIZES[st.size].t + ' · ' + FRAMES[st.frame].t + (st.gift ? ' · 礼盒' : '') + '</span><b>' + money(c.unit) + ' × ' + st.qty + '</b></div>'
          + '<div class="qline"><span>小计</span><b>' + money(c.gross) + '</b></div>'
          + (c.rate > 0 ? '<div class="qline disc"><span>批量折扣 ' + Math.round(c.rate * 100) + '%</span><b>−' + money(c.disc) + '</b></div>' : '')
          + '<div class="qline"><span>DDP 双清包税（估 12%）</span><b>' + money(c.ddp) + '</b></div>'
          + '<div class="qline total"><span>合计（到门）</span><b>' + money(c.total) + '</b></div>';
      }
      var qv = document.getElementById('cfgQty');
      if (qv) qv.textContent = st.qty + ' 件';
    }
    $$('[data-size]').forEach(function(b){ b.addEventListener('click', function(){ st.size = b.dataset.size; $$('[data-size]').forEach(function(x){ x.setAttribute('aria-pressed', 'false'); }); b.setAttribute('aria-pressed', 'true'); render(); }); });
    $$('[data-frame]').forEach(function(b){ b.addEventListener('click', function(){ st.frame = b.dataset.frame; $$('[data-frame]').forEach(function(x){ x.setAttribute('aria-pressed', 'false'); }); b.setAttribute('aria-pressed', 'true'); render(); }); });
    var rng = document.getElementById('cfgRange');
    if (rng) rng.addEventListener('input', function(){ st.qty = parseInt(this.value, 10); render(); });
    var gift = document.getElementById('cfgGift');
    if (gift) gift.addEventListener('click', function(){ st.gift = !st.gift; this.setAttribute('aria-pressed', st.gift ? 'true' : 'false'); render(); });
    render();
  }

  /* ---------- 物流查询（存在才跑） ---------- */
  var tf = document.getElementById('trackForm');
  if (tf) {
    var ORDERS = {
      MG240612: { s: '制作中', cls: '', n: [['订单确认', '2025-06-14', 'PI 已确认，定金 30% 到账'], ['备料选秆', '2025-06-15', '完成色阶分色，留样 S-0612'], ['手工制作', '2025-06-17', '第 3 批拼贴中'], ['质检装裱', '预计 06-21', ''], ['出口报关', '预计 06-22', ''], ['国际干线', '预计 06-23', ''], ['目的国清关', '预计 06-25', ''], ['派送签收', '预计 06-27', '']] },
      MG240588: { s: '运输中', cls: 'transit', n: [['订单确认', '2025-06-02', '批量单 60 件，含礼盒'], ['备料选秆', '2025-06-04', '色阶 S-0588 复刻'], ['手工制作', '2025-06-10', '60 件完成，抽检 6 件'], ['质检装裱', '2025-06-14', '48h 老化 + 跌落测试'], ['出口报关', '2025-06-17', '原产地证已出'], ['国际干线', '2025-06-18', '已离港 PVG → FRA'], ['目的国清关', '预计 06-21', ''], ['派送签收', '预计 06-24', '']] },
      MG240731: { s: '已签收', cls: 'ok', n: [['订单确认', '2025-05-26', '画廊订单，需证书'], ['备料选杆', '2025-05-27', '选秆 1,100 片'], ['手工制作', '2025-06-01', '3 幅完成，96 工时'], ['质检装裱', '2025-06-03', '3 份编号证书'], ['出口报关', '2025-06-04', 'HS 9703.00'], ['国际干线', '2025-06-05', 'PVG → SIN'], ['目的国清关', '2025-06-06', 'GST 已由 DDP 代缴'], ['派送签收', '2025-06-09', '已签收 LIM']] }
    };
    var STEPS = ['订单确认', '备料选秆', '手工制作', '质检装裱', '出口报关', '国际干线', '目的国清关', '派送签收'];
    function show(key){
      var box = document.getElementById('trackOut');
      box.innerHTML = '<div class="track-empty">查询中…</div>';
      fetch('api/order/' + encodeURIComponent(key) + '.json', { cache: 'no-store' })
        .then(function(r){ return r.ok ? r.json() : null; })
        .then(function(o){
          if (o && o.nodes) ORDERS[key] = { s: o.status || '', cls: '', n: o.nodes };
          paint(key);
        })
        .catch(function(){ paint(key); });
    }
    function paint(key){
      var o = ORDERS[key], box = document.getElementById('trackOut');
      if (!o) { box.innerHTML = '<div class="track-empty">没有查到「' + key + '」的记录，试试 MG240612 / MG240588 / MG240731。</div>'; return; }
      var idx = o.n.findIndex(function(x){ return x[2] === ''; });
      if (idx < 0) idx = 8;
      box.innerHTML = '<div class="track-head"><b>' + key + '</b><span class="st ' + o.cls + '">' + o.s + '</span></div>'
        + '<div class="track-tl">' + o.n.map(function(x, i){
            var state = i < idx ? 'done' : (i === idx ? 'now' : 'next');
            return '<div class="ti ' + state + '"><i></i><div><b>' + x[0] + '</b>' + (x[2] ? '<small>' + x[2] + '</small>' : '') + '<time>' + x[1] + '</time></div></div>';
          }).join('') + '</div>';
    }
    tf.addEventListener('submit', function(e){
      e.preventDefault();
      var v = (document.getElementById('trackNo').value || '').trim().toUpperCase();
      show(v);
    });
    $$('[data-demo]').forEach(function(b){
      b.addEventListener('click', function(){ document.getElementById('trackNo').value = b.dataset.demo; show(b.dataset.demo); });
    });
  }

  /* ---------- FAQ 手风琴 ---------- */
  $$('.acc > details').forEach(function(d){
    d.addEventListener('toggle', function(){
      if (d.open) $$('.acc > details').forEach(function(o){ if (o !== d) o.open = false; });
    });
  });
})();