/* ============================================================
   随心定制工作台
   自由题材 / 任意尺寸 / 参考图 / 构图草案 / 参考价 / 客服需求单
   ============================================================ */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = $('#bzForm');
  if (!root) return;

  var DRAFT_KEY = 'sa-bespoke-draft-v1';
  var LIST_KEY = 'sa-bespoke-list-v1';
  var MAX_IMGS = 5;

  var FRAMES = {
    none: { p: 0, t: '简装' },
    wood: { p: 35, t: '实木框' },
    float: { p: 55, t: '亚克力悬浮' },
    scroll: { p: 20, t: '卷轴' },
    advice: { p: 0, t: '听建议' }
  };
  var STYLES = { auto: '听建议', gold: '金底写意', black: '黑金', light: '浅色留白', real: '写实', ink: '水墨感' };
  var BUDGET = {
    '': '不设限', '200': '$200 以内', '500': '$200 – 500',
    '1500': '$500 – 1,500', '3000': '$1,500 – 3,000', '3001': '$3,000 以上'
  };
  var THEMES = {
    peony: '金牡丹，深色底，竖幅，适合玄关',
    crane: '双鹤朝阳，浅金底，横向，适合客厅沙发墙',
    koi: '金鲤莲池，黑底金色，横向，莲花与金鱼',
    moon: '山月，冷金色，竖幅，安静留白',
    portrait: '按这张照片画人物肖像，写实麦秆拼贴',
    calligraphy: '书法条幅，黑金，竖幅',
    city: '城市天际线，横向长卷，夜景金色灯光',
    pet: '把宠物画成麦秆肖像，浅色留白背景'
  };

  var el = {
    brief: $('#bzBrief'), note: $('#bzThemeNote'),
    w: $('#bzW'), h: $('#bzH'), qty: $('#bzQty'), orient: $('#bzOrient'),
    personal: $('#bzPersonal'), budget: $('#bzBudget'), due: $('#bzDue'),
    use: $('#bzUse'), dest: $('#bzDest'), note2: $('#bzNote'), cert: $('#bzCert'),
    name: $('#bzName'), contact: $('#bzContact'),
    files: $('#bzFiles'), drop: $('#bzDrop'), uploadText: $('#bzUploadText'), thumbs: $('#bzThumbs'),
    rows: $('#bzRows'), total: $('#bzTotal'), quoteSub: $('#bzQuoteSub'), lines: $('#bzLines'),
    preview: $('#bzPreview'), saveState: $('#bzSaveState'),
    modal: $('#bzModal'), briefText: $('#bzBriefText'),
    mineList: $('#bzMineList'), mineCount: $('#bzMineCount')
  };

  function defaults() {
    return {
      brief: '', w: 40, h: 60, qty: 1, frame: 'none', style: 'auto',
      personal: '', budget: '', due: '', use: '', dest: '', note: '',
      cert: true, name: '', contact: '', imgs: [], variant: 0
    };
  }
  var st = defaults();

  /* ---------- 小工具 ---------- */
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function money(v) { return '$' + Math.round(v).toLocaleString('en-US'); }
  function clamp(n, a, b) { return Math.min(b, Math.max(a, n)); }
  function intVal(v, fb) { var n = parseInt(v, 10); return isNaN(n) ? fb : n; }
  function orient() { return st.w > st.h ? '横幅' : (st.w < st.h ? '竖幅' : '方形'); }
  function frameName() { return (FRAMES[st.frame] || FRAMES.none).t; }
  function styleName() { return STYLES[st.style] || STYLES.auto; }
  function budgetName() { return BUDGET[st.budget] || BUDGET['']; }
  function area() { return st.w * st.h; }
  function validSize() { return st.w >= 10 && st.w <= 300 && st.h >= 10 && st.h <= 300; }

  var toastEl;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'bz-toast';
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    clearTimeout(toastEl._t);
    toastEl._t = setTimeout(function () { toastEl.classList.remove('on'); }, 2600);
  }

  function store(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }
  function load(key, fb) {
    try { var raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fb; } catch (e) { return fb; }
  }
  function drop(key) { try { localStorage.removeItem(key); } catch (e) {} }

  /* ---------- 读取 / 回填 ---------- */
  function read() {
    st.brief = el.brief.value;
    st.w = intVal(el.w.value, 0);
    st.h = intVal(el.h.value, 0);
    st.qty = Math.max(1, intVal(el.qty.value, 1));
    st.personal = el.personal.value;
    st.budget = el.budget.value;
    st.due = el.due.value;
    st.use = el.use.value;
    st.dest = el.dest.value;
    st.note = el.note2.value;
    st.cert = el.cert.checked;
    st.name = el.name.value;
    st.contact = el.contact.value;
  }

  function syncChips() {
    $$('[data-frame]', root).forEach(function (b) {
      var on = b.dataset.frame === st.frame;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    $$('[data-style]', root).forEach(function (b) {
      var on = b.dataset.style === st.style;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    $$('[data-qty]', root).forEach(function (b) {
      b.classList.toggle('on', Number(b.dataset.qty) === st.qty);
    });
  }

  function populate() {
    el.brief.value = st.brief || '';
    el.w.value = st.w || '';
    el.h.value = st.h || '';
    el.qty.value = st.qty || 1;
    el.personal.value = st.personal || '';
    el.budget.value = st.budget || '';
    el.due.value = st.due || '';
    el.use.value = st.use || '';
    el.dest.value = st.dest || '';
    el.note2.value = st.note || '';
    el.cert.checked = !!st.cert;
    el.name.value = st.name || '';
    el.contact.value = st.contact || '';
    syncChips();
  }

  /* ---------- 参考图 ---------- */
  function updateUploadText() {
    var n = st.imgs.length;
    el.uploadText.textContent = n
      ? '已选 ' + n + ' 张，还能加 ' + (MAX_IMGS - n) + ' 张'
      : '点击上传照片，或把图片拖进来';
  }

  function renderThumbs() {
    el.thumbs.innerHTML = st.imgs.map(function (f, i) {
      return '<div class="bz-thumb"><img src="' + f.src + '" alt="' + esc(f.name) + '">'
        + '<button type="button" data-rm="' + i + '" aria-label="移除这张参考图">×</button></div>';
    }).join('');
    $$('[data-rm]', el.thumbs).forEach(function (b) {
      b.addEventListener('click', function () {
        st.imgs.splice(Number(b.dataset.rm), 1);
        renderThumbs();
        updateUploadText();
        renderRows();
      });
    });
    updateUploadText();
  }

  function addFiles(list) {
    Array.prototype.slice.call(list || []).forEach(function (f) {
      if (!/^image\//.test(f.type)) { toast('只支持图片文件'); return; }
      if (st.imgs.length >= MAX_IMGS) { toast('最多 ' + MAX_IMGS + ' 张参考图'); return; }
      if (f.size > 8 * 1024 * 1024) { toast('单张请小于 8MB'); return; }
      var r = new FileReader();
      r.onload = function (e) {
        st.imgs.push({ name: f.name, src: e.target.result });
        renderThumbs();
        renderRows();
        toast('已添加参考图，记得随原图一起发客服');
      };
      r.readAsDataURL(f);
    });
    el.files.value = '';
  }

  /* ---------- 报价 ---------- */
  function calc() {
    if (!validSize()) return null;
    var a = area();
    var rate = a <= 1200 ? 0.074 : (a <= 2400 ? 0.0663 : (a <= 5400 ? 0.0535 : 0.0481));
    var unit = Math.round(a * rate) + (FRAMES[st.frame] || FRAMES.none).p + (st.personal.trim() ? 18 : 0);
    var qty = Math.max(1, st.qty);
    var gross = unit * qty;
    var discRate = qty >= 50 ? 0.15 : (qty >= 10 ? 0.08 : 0);
    var disc = gross * discRate;
    var sub = gross - disc;
    var ddp = sub * 0.12;
    return { unit: unit, qty: qty, gross: gross, discRate: discRate, disc: disc, sub: sub, ddp: ddp, total: sub + ddp, per: (sub + ddp) / qty };
  }

  function renderQuote() {
    var c = calc();
    if (!c) {
      el.total.textContent = '待核价';
      el.quoteSub.textContent = '尺寸请在 10–300cm 之间，或让客服核价';
      el.lines.innerHTML = '<div class="bz-line"><span>异形、超大、特殊工艺</span><b>客服单独核价</b></div>';
      return;
    }
    el.total.textContent = money(c.total);
    el.quoteSub.textContent = '按 ' + c.qty + ' 件计 · ' + st.w + '×' + st.h + 'cm · 单件 ' + money(c.per);
    el.lines.innerHTML =
      '<div class="bz-line"><span>' + st.w + '×' + st.h + 'cm · ' + frameName() + (st.personal.trim() ? ' · 题字' : '') + '</span><b>' + money(c.unit) + ' × ' + c.qty + '</b></div>'
      + '<div class="bz-line"><span>小计</span><b>' + money(c.gross) + '</b></div>'
      + (c.discRate > 0 ? '<div class="bz-line bz-disc"><span>批量折扣 ' + Math.round(c.discRate * 100) + '%</span><b>−' + money(c.disc) + '</b></div>' : '')
      + '<div class="bz-line"><span>DDP 双清包税（估 12%）</span><b>' + money(c.ddp) + '</b></div>'
      + '<div class="bz-line bz-total"><span>合计（到门）</span><b>' + money(c.total) + '</b></div>';
  }

  function renderRows() {
    syncChips();
    var rows = [
      ['想画什么', st.brief.trim() || '待填写'],
      ['尺寸', validSize() ? st.w + ' × ' + st.h + ' cm · ' + orient() : '待确认'],
      ['数量', st.qty + ' 件'],
      ['装裱', frameName()],
      ['风格', styleName()],
      ['题字 / LOGO', st.personal.trim() || '无'],
      ['收藏证书', st.cert ? '附编号证书' : '不需要'],
      ['预算', budgetName()],
      ['期望到手', st.due || '不限'],
      ['用途', st.use.trim() || '未填'],
      ['目的地', st.dest.trim() || '未填'],
      ['联系方式', (st.name.trim() || st.contact.trim()) ? (st.name.trim() + (st.contact.trim() ? ' · ' + st.contact.trim() : '')) : '待填写'],
      ['参考图', st.imgs.length ? st.imgs.length + ' 张' : '无（可文字沟通）']
    ];
    el.rows.innerHTML = rows.map(function (r) {
      return '<div class="bz-row"><span>' + r[0] + '</span><b>' + esc(r[1]) + '</b></div>';
    }).join('');
    el.orient.textContent = validSize() ? orient() + ' · ' + (area() / 10000).toFixed(2) + ' m²' : '请输入 10–300cm';
  }

  function renderAll() { renderRows(); renderQuote(); }

  /* ---------- 草稿 ---------- */
  var saveTimer;
  function snapshot() {
    var o = {};
    Object.keys(st).forEach(function (k) { if (k !== 'imgs') o[k] = st[k]; });
    return o;
  }
  function isEmptyDraft() {
    return !st.brief.trim() && !st.personal.trim() && !st.use.trim() && !st.dest.trim()
      && !st.note.trim() && !st.name.trim() && !st.contact.trim() && !st.budget && !st.due
      && st.w === 40 && st.h === 60 && st.qty === 1 && st.frame === 'none' && st.style === 'auto';
  }
  function saveDraftSoon() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      if (isEmptyDraft()) { drop(DRAFT_KEY); el.saveState.textContent = '草稿自动保存'; return; }
      store(DRAFT_KEY, snapshot());
      el.saveState.textContent = '草稿已保存 ' + new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
    }, 450);
  }

  function onChange() {
    read();
    renderAll();
    saveDraftSoon();
  }

  /* ---------- 构图草案 ---------- */
  function drawDraft(next) {
    var text = (st.brief || '').trim();
    if (!text) {
      toast('先写一句你想画什么');
      el.brief.focus();
      return;
    }
    if (!window.StrawGen) { toast('生成器未加载，请刷新后重试'); return; }
    if (next) st.variant = (st.variant || 0) + 1;
    var seed = text + ' ' + styleName() + ' ' + (orient() === '横幅' ? '横向 长卷' : orient() === '竖幅' ? '竖幅' : '方形');
    if (st.variant) seed += ' 版本' + st.variant;
    try {
      el.preview.innerHTML = window.StrawGen.render(seed) + '<div class="bz-pv-cap">构图草案 · 按你的描述生成</div>';
    } catch (e) {
      toast('这张没生成出来，换一版或改改描述');
    }
  }

  /* ---------- 需求单 ---------- */
  function composeBrief() {
    var c = calc();
    var ts = new Date().toLocaleString('zh-CN', { hour12: false });
    return [
      '【麦秆画 · 随心定制需求单】',
      '提交时间：' + ts,
      '',
      '想画什么：' + (st.brief.trim() || '（待沟通）'),
      '参考图：' + (st.imgs.length ? st.imgs.length + ' 张（原图另发客服）' : '暂无，可文字沟通'),
      '尺寸：' + (validSize() ? st.w + ' × ' + st.h + ' cm（' + orient() + '）' : '待确认'),
      '装裱：' + frameName(),
      '风格：' + styleName(),
      '题字 / 落款 / LOGO：' + (st.personal.trim() || '无'),
      '收藏证书：' + (st.cert ? '需要' : '不需要'),
      '数量：' + st.qty + ' 件',
      '预算：' + budgetName(),
      '期望到手：' + (st.due || '不限'),
      '用途：' + (st.use.trim() || '未填'),
      '目的地：' + (st.dest.trim() || '未填'),
      '其他要求：' + (st.note.trim() || '无'),
      '联系方式：' + ((st.name.trim() || st.contact.trim()) ? (st.name.trim() + (st.contact.trim() ? ' / ' + st.contact.trim() : '')) : '待填写'),
      '',
      '参考价：' + (c ? money(c.total) + '（约 ' + money(c.per) + '/件，含 DDP 估算，以客服核价为准）' : '待客服核价'),
      '',
      '请客服帮我确认：能否制作、构图方案、打样时间与正式报价。'
    ].join('\n');
  }

  function currentBrief() {
    read();
    if (!st.brief.trim()) {
      toast('先写一句你想画什么');
      el.brief.focus();
      return null;
    }
    return composeBrief();
  }

  /* ---------- 提交 ---------- */
  function openModal(text) {
    el.briefText.value = text;
    var wa = 'https://wa.me/?text=' + encodeURIComponent(trim(text, 1600));
    el.modal.querySelector('#bzModalWa').setAttribute('href', wa);
    el.modal.querySelector('#bzModalMail').setAttribute('href', mailto(text));
    el.modal.classList.add('open');
    el.modal.setAttribute('aria-hidden', 'false');
    document.documentElement.style.overflow = 'hidden';
    el.briefText.focus();
    el.briefText.setSelectionRange(0, 0);
  }
  function closeModal() {
    el.modal.classList.remove('open');
    el.modal.setAttribute('aria-hidden', 'true');
    document.documentElement.style.overflow = '';
  }

  function submit() {
    var text = currentBrief();
    if (!text) return;
    if (!validSize()) { toast('尺寸请在 10–300cm 之间，或直接交给客服核价'); return; }
    saveRecord(text);
    openModal(text);
  }

  function trim(t, n) { return t.length > n ? t.slice(0, n) + '…' : t; }
  function mailto(text) {
    return 'mailto:hello@strawart.studio?subject=' + encodeURIComponent('麦秆画 · 随心定制需求单')
      + '&body=' + encodeURIComponent(trim(text, 1800));
  }
  function whatsapp(text) {
    window.open('https://wa.me/?text=' + encodeURIComponent(trim(text, 1600)), '_blank', 'noopener');
  }

  function copyText(t, ok) {
    function done() { toast(ok || '已复制，粘贴给客服即可'); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(t).then(done).catch(fallback);
    } else { fallback(); }
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = t;
      ta.style.cssText = 'position:fixed;left:-9999px;top:0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { toast('复制失败，请手动选中复制'); }
      document.body.removeChild(ta);
    }
  }

  function download(text) {
    var d = new Date();
    var stamp = d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0')
      + '-' + String(d.getHours()).padStart(2, '0') + String(d.getMinutes()).padStart(2, '0');
    var blob = new Blob(['\ufeff' + text], { type: 'text/plain;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'strawart-bespoke-' + stamp + '.txt';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    toast('需求单已下载');
  }

  function toChat() {
    var text = currentBrief();
    if (!text) return;
    closeModal();
    var btn = $('.chat-btn');
    var panel = $('.chat-panel');
    if (btn && panel && !panel.classList.contains('open')) btn.click();
    setTimeout(function () {
      panel = $('.chat-panel');
      if (!panel) return;
      var form = panel.querySelector('form.chat-in');
      var inp = panel.querySelector('.chat-in input');
      if (form && inp) {
        inp.value = text.replace(/\s*\n+\s*/g, '；').replace(/；{2,}/g, '；');
        form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      }
    }, 280);
  }

  /* ---------- 我的定制单 ---------- */
  function saveRecord(text) {
    var list = load(LIST_KEY, []);
    list.unshift({
      id: Date.now(),
      ts: new Date().toISOString(),
      state: snapshot(),
      total: calc() ? calc().total : null
    });
    store(LIST_KEY, list.slice(0, 12));
    renderMine();
  }

  function renderMine() {
    var list = load(LIST_KEY, []);
    el.mineCount.textContent = list.length;
    if (!list.length) {
      el.mineList.innerHTML = '<p class="bz-empty">提交后会存在这里，方便下次继续改。</p>';
      return;
    }
    el.mineList.innerHTML = list.map(function (r) {
      var s = r.state || {};
      var when = new Date(r.ts);
      var label = when.toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
      var subj = (s.brief || '未命名需求').replace(/\s+/g, ' ').slice(0, 30);
      return '<div class="bz-mine-item"><div class="bz-mine-main"><b>' + esc(subj) + '</b>'
        + '<span>' + label + ' · ' + (s.w || '?') + '×' + (s.h || '?') + 'cm · ' + (s.qty || 1) + ' 件 · 待客服确认</span></div>'
        + '<div class="bz-mine-acts"><button type="button" data-load="' + r.id + '">载入</button>'
        + '<button type="button" data-del="' + r.id + '" aria-label="删除">删</button></div></div>';
    }).join('');
    $$('[data-load]', el.mineList).forEach(function (b) {
      b.addEventListener('click', function () {
        var list2 = load(LIST_KEY, []);
        var rec = list2.filter(function (x) { return String(x.id) === b.dataset.load; })[0];
        if (!rec) return;
        st = Object.assign(defaults(), rec.state);
        st.imgs = [];
        populate();
        renderAll();
        renderThumbs();
        saveDraftSoon();
        document.getElementById('bespoke').scrollIntoView({ behavior: 'smooth', block: 'start' });
        toast('已载入这张定制单，可以继续改');
      });
    });
    $$('[data-del]', el.mineList).forEach(function (b) {
      b.addEventListener('click', function () {
        store(LIST_KEY, load(LIST_KEY, []).filter(function (x) { return String(x.id) !== b.dataset.del; }));
        renderMine();
        toast('已删除这条记录');
      });
    });
  }

  /* ---------- 事件 ---------- */
  ['input', 'change'].forEach(function (ev) {
    root.addEventListener(ev, function (e) {
      if (e.target === el.files) return;
      onChange();
    });
  });

  el.brief.addEventListener('input', function () {
    st.variant = 0;
    el.note.hidden = true;
  });

  $$('#bzInspire button').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = b.dataset.brief;
      var cur = el.brief.value.trim();
      el.brief.value = cur ? cur.replace(/[；;，,。.\s]+$/, '') + '；' + t : t;
      st.variant = 0;
      onChange();
      el.brief.focus();
      if (el.brief.setSelectionRange) el.brief.setSelectionRange(el.brief.value.length, el.brief.value.length);
    });
  });

  $$('#bzSizePresets button').forEach(function (b) {
    b.addEventListener('click', function () {
      var p = b.dataset.size.split(',');
      el.w.value = p[0];
      el.h.value = p[1];
      onChange();
      toast('尺寸已设为 ' + p[0] + '×' + p[1] + 'cm');
    });
  });

  $$('[data-q]', root).forEach(function (b) {
    b.addEventListener('click', function () {
      el.qty.value = clamp(intVal(el.qty.value, 1) + Number(b.dataset.q), 1, 9999);
      onChange();
    });
  });
  $$('[data-qty]', root).forEach(function (b) {
    b.addEventListener('click', function () { el.qty.value = b.dataset.qty; onChange(); });
  });
  $$('[data-frame]', root).forEach(function (b) {
    b.addEventListener('click', function () { st.frame = b.dataset.frame; renderAll(); saveDraftSoon(); });
  });
  $$('[data-style]', root).forEach(function (b) {
    b.addEventListener('click', function () {
      st.style = b.dataset.style;
      st.variant = 0;
      renderAll();
      saveDraftSoon();
    });
  });

  el.w.addEventListener('blur', function () {
    var v = intVal(el.w.value, 0);
    if (v) { el.w.value = clamp(v, 10, 300); onChange(); }
  });
  el.h.addEventListener('blur', function () {
    var v = intVal(el.h.value, 0);
    if (v) { el.h.value = clamp(v, 10, 300); onChange(); }
  });
  el.qty.addEventListener('blur', function () {
    el.qty.value = clamp(intVal(el.qty.value, 1), 1, 9999);
    onChange();
  });

  el.files.addEventListener('change', function () { addFiles(this.files); });
  ['dragenter', 'dragover'].forEach(function (ev) {
    el.drop.addEventListener(ev, function (e) { e.preventDefault(); this.classList.add('drag'); });
  });
  ['dragleave', 'drop'].forEach(function (ev) {
    el.drop.addEventListener(ev, function (e) { e.preventDefault(); this.classList.remove('drag'); });
  });
  el.drop.addEventListener('drop', function (e) {
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
  });

  $('#bzDraft').addEventListener('click', function () { read(); drawDraft(false); });
  $('#bzRedraw').addEventListener('click', function () { read(); drawDraft(true); });

  $('#bzSubmit').addEventListener('click', submit);
  $('#bzSubmit2').addEventListener('click', submit);
  $('#bzCopy').addEventListener('click', function () { var t = currentBrief(); if (t) copyText(t); });
  $('#bzDownload').addEventListener('click', function () { var t = currentBrief(); if (t) download(t); });
  $('#bzWhats').addEventListener('click', function () { var t = currentBrief(); if (t) whatsapp(t); });
  $('#bzMail').addEventListener('click', function () { var t = currentBrief(); if (t) location.href = mailto(t); });

  $$('#bzModal [data-close], #bzModal .bz-x').forEach(function (b) {
    b.addEventListener('click', closeModal);
  });
  el.modal.addEventListener('click', function (e) { if (e.target === el.modal) closeModal(); });
  addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && el.modal.classList.contains('open')) closeModal();
  });
  $('#bzToChat').addEventListener('click', toChat);
  $('#bzModalCopy').addEventListener('click', function () { copyText(el.briefText.value); });
  $('#bzModalDl').addEventListener('click', function () { download(el.briefText.value); });

  $('#bzReset').addEventListener('click', function () {
    st = defaults();
    populate();
    renderAll();
    renderThumbs();
    drop(DRAFT_KEY);
    el.preview.innerHTML = '<div class="ph">生成一张构图草案<br><span>会按你的描述改变构图与配色</span></div>';
    el.saveState.textContent = '草稿自动保存';
    el.note.hidden = true;
    toast('已清空，可以重新写');
    el.brief.focus();
  });

  $$('[data-open-chat]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var btn = $('.chat-btn'), panel = $('.chat-panel');
      if (btn && panel && !panel.classList.contains('open')) btn.click();
      else if (btn && !panel) btn.click();
    });
  });
  $$('[data-whatsapp]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var t = el.brief.value.trim() ? composeBrief() : '你好，我想定制一幅麦秆画，题材是：';
      whatsapp(t);
    });
  });

  /* ---------- 初始化 ---------- */
  var params = new URLSearchParams(location.search);
  var theme = params.get('theme');
  var draft = load(DRAFT_KEY, null);
  if (theme && THEMES[theme]) {
    st = draft ? Object.assign(defaults(), draft) : defaults();
    st.brief = THEMES[theme];
    st.imgs = [];
    populate();
    renderAll();
    renderThumbs();
    el.note.hidden = false;
    el.note.textContent = '已带入「' + st.brief + '」：可以改题材、尺寸或配色，也可以整段删掉重写。';
    el.saveState.textContent = draft ? '已恢复上次草稿' : '草稿自动保存';
    if (draft) toast('已带入这幅作品，其他设置沿用上次草稿');
  } else if (draft) {
    st = Object.assign(defaults(), draft);
    st.imgs = [];
    populate();
    renderAll();
    renderThumbs();
    el.saveState.textContent = '已恢复上次草稿';
    toast('已恢复上次的草稿，可以直接接着改');
  } else {
    renderAll();
    renderThumbs();
  }
  renderMine();
})();