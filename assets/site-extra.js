/* ============================================================
   增强交互：视差 / 灯箱 / 表单校验 / 智能客服提示 / 全球地图 / 文生图
   ============================================================ */
(function(){
  'use strict';
  var $ = function(s, r){ return (r || document).querySelector(s); };
  var $$ = function(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- 滚动视差（轻量，rAF 节流） ---------------- */
  var heroBg = $('.page-hero .bg');
  var paras = $$('[data-parallax]');
  var ticking = false;
  function parallax(){
    var y = scrollY;
    if (heroBg && !reduce) heroBg.style.transform = 'translate3d(0,' + Math.min(y * 0.12, 90) + 'px,0) scale(1.06)';
    paras.forEach(function(el){
      var sp = parseFloat(el.dataset.parallax) || 0.06;
      var r = el.getBoundingClientRect();
      if (r.bottom > -200 && r.top < innerHeight + 200) {
        el.style.transform = 'translate3d(0,' + ((r.top + r.height / 2 - innerHeight / 2) * -sp).toFixed(1) + 'px,0)';
      }
    });
    ticking = false;
  }
  addEventListener('scroll', function(){
    if (!ticking) { ticking = true; requestAnimationFrame(parallax); }
  }, { passive: true });
  parallax();

  /* ---------------- 灯箱（作品详情） ---------------- */
  var items = $$('[data-lb]');
  if (items.length) {
    var lb = document.createElement('div');
    lb.className = 'lb';
    lb.innerHTML = '<button class="x" type="button" aria-label="关闭">×</button>'
      + '<button class="nav-lb prev" type="button" aria-label="上一幅">‹</button>'
      + '<button class="nav-lb next" type="button" aria-label="下一幅">›</button>'
      + '<div class="frame"><div class="imgbox"><img alt="" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"></div><div class="side">'
      + '<div class="k">WORKS / 作品详情</div><h3></h3><div class="en"></div>'
      + '<div class="desc"></div>'
      + '<div class="story"></div>'
      + '<div class="rows"></div>'
      + '<a class="btn btn-gold" style="margin-top:16px;justify-content:center" href="custom.html">定制这幅</a>'
      + '</div></div>';
    document.body.appendChild(lb);
    var img = lb.querySelector('img'), idx = 0;
    var story = lb.querySelector('.story');
    function storyBlock(label, text){
      if (!text) return null;
      var box = document.createElement('div');
      box.className = 'ws';
      var k = document.createElement('span');
      k.textContent = label;
      var p = document.createElement('p');
      p.textContent = text;
      box.appendChild(k); box.appendChild(p);
      story.appendChild(box);
      return box;
    }
    function show(i){
      idx = (i + items.length) % items.length;
      var el = items[idx];
      var d = el.dataset;
      img.src = d.lb; img.alt = d.title || '';
      lb.querySelector('h3').textContent = d.title || '';
      lb.querySelector('.en').textContent = d.sub || '';
      lb.querySelector('.desc').textContent = d.desc || '';
      story.innerHTML = '';
      storyBlock('渊源 / ORIGIN', d.origin);
      storyBlock('寓意 / MEANING', d.meaning);
      if (d.tags) {
        var tagWrap = document.createElement('div');
        tagWrap.className = 'ws-tags';
        d.tags.split('|').forEach(function(t){
          if (!t) return;
          var tag = document.createElement('i');
          tag.textContent = t;
          tagWrap.appendChild(tag);
        });
        story.appendChild(tagWrap);
      }
      lb.querySelector('.rows').innerHTML =
        '<div><span>制作传承人</span><b>' + (d.artist || '工坊工匠') + '</b></div>'
        + '<div><span>尺寸</span><b>' + (d.size || '可定制') + '</b></div>'
        + '<div><span>材料</span><b>天然麦秆拼贴 · 无酸装裱</b></div>'
        + '<div><span>工期</span><b>7–15 天（含国际运输）</b></div>'
        + '<div><span>参考价</span><b>' + (d.price || '询价') + '</b></div>';
      lb.querySelector('.btn-gold').href = 'custom.html?theme=' + (d.theme || 'peony');
      if (window.SA_LANG && window.SA_LANG.refresh) setTimeout(window.SA_LANG.refresh, 0);
    }
    function open(i){ show(i); lb.classList.add('open'); document.documentElement.style.overflow = 'hidden'; }
    function close(){ lb.classList.remove('open'); document.documentElement.style.overflow = ''; }
    items.forEach(function(el, i){
      el.style.cursor = 'zoom-in';
      el.addEventListener('click', function(e){ e.preventDefault(); e.stopPropagation(); open(i); });
    });
    lb.querySelector('.x').addEventListener('click', close);
    lb.querySelector('.prev').addEventListener('click', function(e){ e.stopPropagation(); show(idx - 1); });
    lb.querySelector('.next').addEventListener('click', function(e){ e.stopPropagation(); show(idx + 1); });
    lb.addEventListener('click', function(e){ if (e.target === lb || e.target.classList.contains('imgbox')) close(); });
    addEventListener('keydown', function(e){
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
    });
  }

  /* ---------------- 工艺短片（VCR） ---------------- */
  var stage = document.getElementById('vcrStage');
  if (stage) {
    var FRAMES = [
      ['assets/web/n4.jpg', '选材 · 只取中段笔直的部分', '01 选秆'],
      ['assets/craft/straw-hands.jpg', '剖切 · 一根剖成 4–6 条，厚约 0.2mm', '02 剖秆'],
      ['assets/web/g5.jpg', '分色 · 按 12 级色阶人工分拣', '03 分色'],
      ['assets/web2/zoushou-1.jpg', '烫色 · 烙铁控温，烫出明暗', '04 烫色'],
      ['assets/works/mudan.jpg', '拼贴 · 暗部先贴、亮部后压', '05 拼贴'],
      ['assets/works/shuanghe.jpg', '装裱 · 无酸卡纸 + 实木框', '06 装裱']
    ];
    var PER = 4; // 每帧 4 秒
    var TOTAL = FRAMES.length * PER;
    var cur = 0, t = 0, playing = true, timer = null;

    stage.innerHTML = '<span class="corner tl"></span><span class="corner tr"></span><span class="corner bl"></span><span class="corner br"></span>'
      + FRAMES.map(function(f, i){
      return '<img src="' + f[0] + '" alt="' + f[2] + '" data-i="' + i + '"' + (i === 0 ? ' class="on"' : '') + '>';
    }).join('') + '<div class="cap" id="vcrCap"></div>';

    var imgs = $$('img', stage);
    var cap = document.getElementById('vcrCap');
    var bar = document.getElementById('vcrBar');
    var timeEl = document.getElementById('vcrTime');
    var chapBox = document.getElementById('vcrChapters');

    FRAMES.forEach(function(f, i){
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = f[2];
      b.addEventListener('click', function(){ seek(i * PER); });
      chapBox.appendChild(b);
    });
    var chips = $$('button', chapBox);

    function paint(){
      imgs.forEach(function(im, i){ im.classList.toggle('on', i === cur); });
      cap.innerHTML = '<b>' + FRAMES[cur][1] + '</b><span>' + FRAMES[cur][2] + ' · ' + (cur + 1) + ' / ' + FRAMES.length + '</span>';
      chips.forEach(function(c, i){ c.classList.toggle('on', i === cur); });
      var p = ((cur * PER + t) / TOTAL) * 100;
      bar.style.width = p + '%';
      var sec = Math.floor(cur * PER + t);
      timeEl.textContent = '00:' + String(sec).padStart(2, '0') + ' / 00:' + TOTAL;
    }
    function tick(){
      if (!playing) return;
      t += 1;
      if (t >= PER) { t = 0; cur = (cur + 1) % FRAMES.length; }
      paint();
    }
    function start(){ if (!timer) timer = setInterval(tick, 1000); playing = true; paint(); }
    function stop(){ clearInterval(timer); timer = null; playing = false; }
    function seek(sec){
      cur = Math.min(FRAMES.length - 1, Math.floor(sec / PER));
      t = sec % PER;
      paint();
    }
    document.getElementById('vcrPlay').addEventListener('click', function(){
      playing ? stop() : start();
      this.innerHTML = playing
        ? '<svg viewBox="0 0 24 24" style="width:14px;height:14px;stroke:currentColor;fill:none;stroke-width:2"><path d="M9 5v14M15 5v14"/></svg>'
        : '<svg viewBox="0 0 24 24" style="width:15px;height:15px;stroke:currentColor;fill:none;stroke-width:2"><path d="M8 5l11 7-11 7z" fill="currentColor" stroke="none"/></svg>';
    });
    document.getElementById('vcrTrack').addEventListener('click', function(e){
      var r = this.getBoundingClientRect();
      seek(Math.floor(((e.clientX - r.left) / r.width) * TOTAL));
    });
    if (reduce) { playing = false; paint(); }
    else { paint(); start(); }
    document.addEventListener('visibilitychange', function(){ if (document.hidden) stop(); });
  }

  /* ---------------- 表单校验 ---------------- */
  function validEmail(v){ return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }
  $$('form[data-validate]').forEach(function(f){
    f.addEventListener('submit', function(e){
      e.preventDefault();
      var ok = true;
      $$('.field2', f).forEach(function(w){
        var input = w.querySelector('input,textarea,select');
        if (!input) return;
        var v = (input.value || '').trim();
        var rule = input.dataset.rule || '';
        var bad = false;
        if (input.required && !v) bad = true;
        if (!bad && v && rule === 'email' && !validEmail(v)) bad = true;
        if (!bad && v && rule === 'num' && !/^\d{1,6}$/.test(v)) bad = true;
        w.classList.toggle('bad', bad);
        if (bad && ok) { input.focus(); ok = false; }
      });
      if (!ok) return;
      var okEl = $('.ok-banner', f.parentNode) || $('.ok-banner', f);
      if (okEl) { okEl.classList.add('show'); }
      f.reset();
    });
    $$('input,textarea', f).forEach(function(i){
      i.addEventListener('input', function(){ i.closest('.field2').classList.remove('bad'); });
    });
  });

  /* ---------------- 智能客服提示 ---------------- */
  var chatBtn = $('.chat-btn'), chatPanel = $('.chat-panel');
  if (chatBtn && chatPanel && !$('.chat-tip')) {
    var tip = document.createElement('div');
    tip.className = 'chat-tip';
    tip.innerHTML = '<b>需要报价吗？</b>告诉我用途 + 数量 + 目的国，30 秒给方案 <span style="color:#e6bd72">→</span>';
    document.body.appendChild(tip);
    var shown = false;
    function maybeTip(){
      if (shown || chatPanel.classList.contains('open')) return;
      if (scrollY > innerHeight * 0.55) { shown = true; tip.classList.add('show'); setTimeout(function(){ tip.classList.remove('show'); }, 9000); }
    }
    addEventListener('scroll', maybeTip, { passive: true });
    setTimeout(function(){ if (!shown && !chatPanel.classList.contains('open')) { shown = true; tip.classList.add('show'); } }, 18000);
    tip.addEventListener('click', function(){ tip.classList.remove('show'); chatBtn.click(); });
    var bd = chatPanel.querySelector('.chat-bd');

    /* 聊天内直接生成麦秆画草案 */
    function pushMsg(text, who){
      var d = document.createElement('div');
      d.className = 'msg ' + who;
      d.textContent = text;
      bd.appendChild(d);
      bd.scrollTop = bd.scrollHeight;
      return d;
    }
    var genBar = document.createElement('div');
    genBar.className = 'chat-gen';
    genBar.innerHTML = '<input id="genPrompt" placeholder="说说你想做的画，如：两只鹤，浅金底，横构图">'
      + '<button type="button" id="genBtn">生成</button>';
    chatPanel.insertBefore(genBar, chatPanel.querySelector('.chat-in'));
    genBar.querySelector('#genBtn').addEventListener('click', function(){
      var inp = genBar.querySelector('#genPrompt');
      var txt = (inp.value || '').trim();
      if (!txt) { inp.focus(); return; }
      pushMsg(txt, 'user');
      inp.value = '';
      var gen = window.StrawGen;
      if (!gen) { pushMsg('生成器没加载成功，刷新一下页面试试。', 'bot'); return; }
      var ver = 0;
      function draw(extra){
        var svg = gen.render(txt + (extra || ''));
        var url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
        var wrap = document.createElement('div');
        wrap.className = 'msg bot msg-art';
        wrap.innerHTML = '<b>构图草案</b><img src="' + url + '" alt="麦秆画构图草案">'
          + '<em>按「' + txt.slice(0, 18) + (txt.length > 18 ? '…' : '') + '」生成 · 第 ' + (++ver) + ' 版</em>'
          + '<div class="art-acts"><button type="button" data-a="again">换一版</button>'
          + '<button type="button" data-a="master">找传承人改</button></div>';
        bd.appendChild(wrap);
        bd.scrollTop = bd.scrollHeight;
        wrap.querySelector('[data-a="again"]').addEventListener('click', function(){ draw(' 第' + (ver + 1) + '版'); });
        wrap.querySelector('[data-a="master"]').addEventListener('click', function(){
          var f = chatPanel.querySelector('form');
          f.querySelector('input').value = '我觉得这版草案不太对：' + txt + '，想请传承人再设计一版';
          f.dispatchEvent(new Event('submit', { cancelable: true }));
        });
      }
      setTimeout(function(){ draw(); }, 500);
    });

    var qr = document.createElement('div');
    qr.className = 'quick-row';
    ['起订量', '交期多久', '运费怎么算', '能做联名吗'].forEach(function(q){
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = q;
      b.addEventListener('click', function(){
        var f = chatPanel.querySelector('form');
        f.querySelector('input').value = q;
        f.dispatchEvent(new Event('submit', { cancelable: true }));
      });
      qr.appendChild(b);
    });
    chatPanel.insertBefore(qr, chatPanel.querySelector('.chat-in'));
  }

  /* ---------------- 全球地图 v3：世界地图模板 · 麦秆暖色 ---------------- */
  var map = $('#worldMap');
  if (map) {
    var REGIONS = [
      { id: 'na', t: '北美', cx: 264, cy: 150, lx: 264, ly: 136, rx: 54, ry: 38,
        info: '美国 / 加拿大：DHL 3–5 天，DDP 可选' },
      { id: 'eu', t: '欧洲', cx: 535, cy: 124, lx: 535, ly: 110, rx: 38, ry: 24,
        info: '欧盟：DHL 4–7 天，含 VAT 递延方案' },
      { id: 'af', t: '非洲', cx: 547, cy: 292, lx: 547, ly: 278, rx: 50, ry: 50,
        info: '南非 / 尼日利亚：7–12 天' },
      { id: 'me', t: '中东', cx: 606, cy: 193, lx: 606, ly: 179, rx: 34, ry: 24,
        info: '阿联酋 / 沙特：5–8 天，可做门到门' },
      { id: 'in', t: '南亚', cx: 684, cy: 213, lx: 684, ly: 199, rx: 32, ry: 24,
        info: '印度 / 巴基斯坦：5–8 天' },
      { id: 'sea', t: '东南亚', cx: 759, cy: 264, lx: 759, ly: 250, rx: 38, ry: 24,
        info: '新马泰越：3–5 天，专线小包' },
      { id: 'au', t: '大洋洲', cx: 830, cy: 358, lx: 830, ly: 344, rx: 48, ry: 28,
        info: '澳洲 / 新西兰：5–8 天' }
    ];
    var ROUTES = [
      { to: 'na', d: 'M759 187 C650 130 430 100 264 150' },
      { to: 'eu', d: 'M759 187 C690 140 600 120 535 124' },
      { to: 'af', d: 'M759 187 C690 230 610 270 547 292' },
      { to: 'me', d: 'M759 187 C700 195 650 194 606 193' },
      { to: 'in', d: 'M759 187 C730 200 705 208 684 213' },
      { to: 'sea', d: 'M759 187 C760 220 758 245 759 264' },
      { to: 'au', d: 'M759 187 C810 260 825 320 830 358' }
    ];

    map.innerHTML = '<svg class="map-svg" viewBox="0 0 1000 560" role="img" aria-label="全球区域关联地图">'
      + '<defs>'
      + '<linearGradient id="mapPaper" x1="0" y1="0" x2="0" y2="1">'
      + '<stop offset="0" stop-color="#fbf6ea"/><stop offset="1" stop-color="#eee1c8"/></linearGradient>'
      + '<pattern id="mapDots" width="26" height="26" patternUnits="userSpaceOnUse">'
      + '<circle cx="1.4" cy="1.4" r="1" fill="#8a6a3a" opacity=".16"/></pattern>'
      + '<pattern id="strawTex" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(16)">'
      + '<line x1="0" y1="0" x2="0" y2="7" stroke="#8a6a3a" stroke-width=".7" opacity=".2"/>'
      + '<line x1="3.5" y1="0" x2="3.5" y2="7" stroke="#b08a4a" stroke-width=".45" opacity=".12"/></pattern>'
      + '</defs>'
      + '<rect class="ocean" width="1000" height="560" fill="url(#mapPaper)"/>'
      + '<image class="map-world" href="assets/world-map.svg" x="0" y="0" width="1000" height="560" preserveAspectRatio="xMidYMid meet"/>'
      + '<rect class="dots" width="1000" height="560" fill="url(#mapDots)"/>'
      + '<rect class="straw-wash" width="1000" height="560" fill="url(#strawTex)" pointer-events="none"/>'
      + '<g class="zones">' + REGIONS.map(function (r) {
          return '<ellipse class="zone" cx="' + r.cx + '" cy="' + r.cy + '" rx="' + r.rx + '" ry="' + r.ry + '"/>';
        }).join('') + '</g>'
      + '<g class="routes">' + ROUTES.map(function (r) {
          return '<path id="route-' + r.to + '" class="route" d="' + r.d + '"/>';
        }).join('') + '</g>'
      + '<g class="flows" aria-hidden="true">' + ROUTES.map(function (r, i) {
          return '<circle class="flow" r="2.6">'
            + '<animateMotion dur="' + (6 + (i % 3)) + 's" begin="' + (i * 0.65).toFixed(2) + 's" repeatCount="indefinite">'
            + '<mpath href="#route-' + r.to + '"/></animateMotion></circle>';
        }).join('') + '</g>'
      + REGIONS.map(function (r) {
          return '<g class="pin region" data-t="' + r.t + '" data-info="' + r.info + '">'
            + '<circle class="halo" cx="' + r.cx + '" cy="' + r.cy + '" r="10"/>'
            + '<circle class="dot" cx="' + r.cx + '" cy="' + r.cy + '" r="4.6"/>'
            + '<text x="' + r.lx + '" y="' + r.ly + '" text-anchor="middle">' + r.t + '</text>'
            + '<circle class="hit" cx="' + r.cx + '" cy="' + r.cy + '" r="24" fill="transparent"/>'
            + '</g>';
        }).join('')
      + '<g class="pin hub" data-t="中国" data-info="中国工坊：上海 / 宁波出港">'
      + '<circle class="halo" cx="759" cy="187" r="14"/><circle class="dot" cx="759" cy="187" r="5.4"/>'
      + '<text x="724" y="191" text-anchor="end" class="hub-label">中国</text>'
      + '<circle class="hit" cx="759" cy="187" r="26" fill="transparent"/></g>'
      + '</svg>';

    var info = document.createElement('div');
    info.className = 'map-legend';
    info.innerHTML = '<span><i></i>点击任一板块查看该地区时效</span>'
      + '<span id="mapInfo" style="color:#8a6524"></span>'
      + '<small>世界地图模板 · 区域示意</small>';
    map.parentNode.appendChild(info);
    $$('.pin', map).forEach(function (g) {
      g.addEventListener('click', function () {
        var el = document.getElementById('mapInfo');
        el.textContent = g.dataset.t + ' · ' + g.dataset.info;
      });
    });
  }

  /* ---------------- 文生图（本地构图草案） ---------------- */
  var tb = $('#t2iBtn');
  if (tb) {
    var modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = '<div class="box">'
      + '<h3>文生图 · 构图草案</h3>'
      + '<p class="hint">输入一句描述，生成一张麦秆画风格的构图草案（本地生成，不走大模型；用于和客户对齐构图，不是成品）。</p>'
      + '<div class="prompt-row"><input id="t2iPrompt" placeholder="例如：两只白鹤立在芦苇边，浅金背景，横向构图">'
      + '<button class="btn btn-gold" id="t2iGo" type="button">生成</button></div>'
      + '<div class="chips2">' + ['花鸟小品', '双鹤朝阳', '金鲤莲池', '书法条幅', '山水长卷', '人物肖像']
          .map(function(t){ return '<button type="button" data-t="' + t + '">' + t + '</button>'; }).join('') + '</div>'
      + '<div class="draft"><div class="canvas" id="t2iCanvas"></div>'
      + '<div class="meta2" id="t2iMeta"><b>草案说明</b><span>输入描述后生成</span></div></div>'
      + '<div style="margin-top:16px;display:flex;gap:10px;flex-wrap:wrap">'
      + '<a class="btn btn-ghost" href="gallery.html">看成品画廊</a>'
      + '<button class="btn btn-ghost" type="button" id="t2iClose">关闭</button></div>'
      + '</div>';
    document.body.appendChild(modal);
    var promptEl = modal.querySelector('#t2iPrompt');
    var canvas = modal.querySelector('#t2iCanvas');
    var meta = modal.querySelector('#t2iMeta');

    function compose(text){
      var t = (text || '').toLowerCase();
      var theme = /鹤|crane/.test(t) ? 'crane' : /鱼|锦鲤|koi|fish/.test(t) ? 'koi'
        : /书法|字|callig/.test(t) ? 'calli' : /山|水|landscape/.test(t) ? 'land'
        : /人|肖像|portrait/.test(t) ? 'figure' : 'flower';
      var horiz = /横|长卷|横向|wide/.test(t);
      var pale = /浅|淡|白底|light/.test(t);
      var w = horiz ? 900 : 640, h = horiz ? 520 : 800;
      var bg = pale ? '#f6ead0' : '#1a1209';
      var ink = pale ? '#7a4a12' : '#e6bd72';
      var seed = 0; for (var i = 0; i < text.length; i++) seed += text.charCodeAt(i);
      var rnd = function(n){ return (seed * 9301 + 49297) % 233280 / 233280 * n; };
      var shapes = '';
      if (theme === 'crane') {
        shapes = '<path d="M' + (w * .2) + ' ' + (h * .62) + 'q' + (w * .22) + ' -' + (h * .2) + ' ' + (w * .42) + ' -' + (h * .1)
          + 'q' + (w * .16) + ' ' + (h * .06) + ' ' + (w * .28) + ' ' + (h * .22) + 'q-' + (w * .2) + ' -' + (h * .1) + ' -' + (w * .42) + ' ' + (h * .02) + 'z" fill="' + ink + '" opacity=".85"/>'
          + '<path d="M' + (w * .64) + ' ' + (h * .3) + 'q' + (w * .12) + ' -' + (h * .12) + ' ' + (w * .22) + ' -' + (h * .06) + '" stroke="' + ink + '" stroke-width="3" fill="none"/>'
          + '<circle cx="' + (w * .87) + '" cy="' + (h * .16) + '" r="' + (w * .07) + '" fill="' + ink + '" opacity=".3"/>';
      } else if (theme === 'koi') {
        shapes = '<ellipse cx="' + (w * .5) + '" cy="' + (h * .5) + '" rx="' + (w * .26) + '" ry="' + (h * .1) + '" fill="' + ink + '" opacity=".8" transform="rotate(-12 ' + w / 2 + ' ' + h / 2 + ')"/>'
          + '<path d="M' + (w * .24) + ' ' + (h * .5) + 'l-' + (w * .1) + ' -' + (h * .08) + 'l0 ' + (h * .16) + 'z" fill="' + ink + '" opacity=".55"/>';
      } else if (theme === 'calli') {
        for (var k = 0; k < 4; k++) {
          shapes += '<rect x="' + (w * .18 + k * w * .16) + '" y="' + (h * .22) + '" width="' + (w * .035) + '" height="' + (h * (.3 + rnd(.25))) + '" rx="2" fill="' + ink + '" opacity="' + (.45 + k * .12) + '"/>';
        }
        shapes += '<rect x="' + (w * .16) + '" y="' + (h * .76) + '" width="' + (w * .1) + '" height="' + (h * .1) + '" fill="#a63a2c" opacity=".8"/>';
      } else if (theme === 'land') {
        shapes = '<path d="M0 ' + (h * .78) + 'l' + (w * .3) + ' -' + (h * .3) + 'l' + (w * .22) + ' ' + (h * .16) + 'l' + (w * .2) + ' -' + (h * .24)
          + 'l' + (w * .28) + ' ' + (h * .38) + 'l0 ' + (h * .2) + 'l-' + w + ' 0z" fill="' + ink + '" opacity=".55"/>'
          + '<circle cx="' + (w * .74) + '" cy="' + (h * .26) + '" r="' + (w * .08) + '" fill="' + ink + '" opacity=".35"/>';
      } else if (theme === 'figure') {
        shapes = '<circle cx="' + (w * .5) + '" cy="' + (h * .44) + '" r="' + (w * .11) + '" fill="' + ink + '" opacity=".7"/>'
          + '<path d="M' + (w * .3) + ' ' + (h * .82) + 'q' + (w * .2) + ' -' + (h * .26) + ' ' + (w * .4) + ' 0z" fill="' + ink + '" opacity=".55"/>';
      } else {
        for (var f = 0; f < 7; f++) {
          var cx = w * (.3 + rnd(.4)), cy = h * (.3 + rnd(.4));
          shapes += '<circle cx="' + cx.toFixed(0) + '" cy="' + cy.toFixed(0) + '" r="' + (w * .05).toFixed(0) + '" fill="' + ink + '" opacity="' + (.35 + rnd(.5)).toFixed(2) + '"/>';
        }
      }
      var label = { crane: '双鹤', koi: '锦鲤', calli: '书法', land: '山水', figure: '人物', flower: '花鸟' }[theme];
      canvas.innerHTML = '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%;display:block">'
        + '<rect width="' + w + '" height="' + h + '" fill="' + bg + '"/>'
        + shapes
        + '<rect x="10" y="10" width="' + (w - 20) + '" height="' + (h - 20) + '" fill="none" stroke="' + ink + '" stroke-opacity=".45"/>'
        + '<rect x="18" y="18" width="' + (w - 36) + '" height="' + (h - 36) + '" fill="none" stroke="' + ink + '" stroke-opacity=".18"/>'
        + '<text x="' + (w * .5) + '" y="' + (h - 34) + '" text-anchor="middle" font-size="14" fill="' + ink + '" opacity=".75" font-family="serif">' + label + ' · 草案</text>'
        + '</svg>';
      meta.innerHTML = '<b>草案说明</b><span>题材：' + label + '</span><span>画幅：' + (horiz ? '横向' : '竖向') + ' · ' + w + '×' + h + '</span>'
        + '<span>色调：' + (pale ? '浅金底' : '深色底') + '</span><span>生成方式：本地构图引擎</span>';
    }
    window.composeDraft = compose;
    tb.addEventListener('click', function(){ modal.classList.add('open'); setTimeout(function(){ promptEl.focus(); }, 80); });
    modal.querySelector('#t2iClose').addEventListener('click', function(){ modal.classList.remove('open'); });
    modal.addEventListener('click', function(e){ if (e.target === modal) modal.classList.remove('open'); });
    modal.querySelector('#t2iGo').addEventListener('click', function(){ compose(promptEl.value); });
    promptEl.addEventListener('keydown', function(e){ if (e.key === 'Enter') compose(promptEl.value); });
    $$('.chips2 button', modal).forEach(function(b){
      b.addEventListener('click', function(){ promptEl.value = b.dataset.t; compose(b.dataset.t); });
    });
  }

  /* 全站背景：5 张实拍全屏轮播（交叉淡入 + 缓慢推近）
     bg-01 搜狐《全省50个！濮阳王氏麦秆画成功入选》
     bg-02 新浪《中国一绝 麦田里长出的最美民俗画》
     bg-03 B站《在朴素中寻找繁华的民间瑰宝——麦秆画》
     bg-04 新浪《中国民间手工艺术巅峰之作——麦秆画 美妙绝伦》
     bg-05 用户提供图（多彩非遗·麦秆画） */
  if (!document.querySelector('.bg-rot')) {
    var SLIDES = [
      'assets/bg/bg-01-puyang-wangshi.jpg',
      'assets/bg/bg-02-meitian.jpg',
      'assets/bg/bg-03-pusu-fanhua.jpg',
      'assets/bg/bg-04-sina-miaojue.jpg',
      'assets/bg/bg-05-custom.jpg'
    ];
    var rot = document.createElement('div');
    rot.className = 'bg-rot';
    rot.setAttribute('aria-hidden', 'true');
    SLIDES.forEach(function(src, i){
      var d = document.createElement('div');
      d.className = 'slide';
      d.style.backgroundImage = 'url("' + src + '")';
      d.style.animationDelay = (i * 8) + 's';
      rot.appendChild(d);
    });
    document.body.insertBefore(rot, document.body.firstChild);
  }

  /* ---------------- 客户实景：挂墙预览 ---------------- */
  var roomStage = document.getElementById('roomStage');
  if (roomStage) {
    var roomImg = document.getElementById('roomImg');
    var artImg = document.getElementById('artImg');
    document.querySelectorAll('#roomPicker button').forEach(function(b){
      b.addEventListener('click', function(){
        document.querySelectorAll('#roomPicker button').forEach(function(x){ x.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true');
        roomImg.src = b.dataset.room;
        roomImg.style.opacity = '.35';
        setTimeout(function(){ roomImg.style.opacity = '1'; }, 180);
      });
    });
    var stageFile = document.getElementById('stageFile');
    var stageNote = document.getElementById('stageNote');
    var stageUpload = document.getElementById('stageUpload');
    var stageReset = document.getElementById('stageReset');
    function stageMsg(zh, en){
      if (!stageNote) return;
      stageNote.textContent = (window.__lang === 'en') ? en : zh;
    }
    function stageLoad(f){
      if (!f) return;
      if (window.SA_AUTH && !window.SA_AUTH.user()) {
        window.SA_AUTH.require('登录后可以上传自己的图做挂墙预览');
        return;
      }
      if (!/^image\//.test(f.type)) { stageMsg('请选择图片文件（JPG / PNG）', 'Please choose an image file (JPG / PNG)'); return; }
      if (f.size > 8 * 1024 * 1024) { stageMsg('图片请小于 8MB', 'Please keep the image under 8 MB'); return; }
      var fr = new FileReader();
      fr.onload = function(e){
        artImg.src = e.target.result;
        artImg.alt = f.name;
        stageMsg('已载入：' + f.name + ' · 仅本机预览，不会上传', 'Loaded: ' + f.name + ' · local preview only');
        if (stageUpload) stageUpload.classList.remove('drag');
      };
      fr.readAsDataURL(f);
    }
    if (stageFile) stageFile.addEventListener('change', function(){
      stageLoad(this.files && this.files[0]);
      this.value = '';
    });
    if (stageUpload) {
      ['dragenter', 'dragover'].forEach(function(ev){
        stageUpload.addEventListener(ev, function(e){ e.preventDefault(); this.classList.add('drag'); });
      });
      ['dragleave', 'drop'].forEach(function(ev){
        stageUpload.addEventListener(ev, function(e){ e.preventDefault(); this.classList.remove('drag'); });
      });
      stageUpload.addEventListener('drop', function(e){
        var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (f) stageLoad(f);
      });
    }
    if (stageReset) stageReset.addEventListener('click', function(){
      artImg.src = 'assets/works/mudan.jpg';
      artImg.alt = '挂墙预览';
      if (stageFile) stageFile.value = '';
      stageMsg('示例：金牡丹 · 上传后会按墙面比例合上去', 'Sample: Golden Peony — upload yours to preview it to scale');
    });
    var alt = document.getElementById('t2iBtn2');
    if (alt) alt.addEventListener('click', function(){
      var tb2 = document.getElementById('t2iBtn');
      if (tb2) tb2.click();
    });
  }

  /* ---------------- FAQ search filter ---------------- */
  var faqAccs = $$('.acc');
  if (faqAccs.length) {
    var faqStyle = document.createElement('style');
    faqStyle.textContent = '.faq-tools{display:flex;align-items:center;gap:10px;margin:0 0 12px;flex-wrap:wrap}'
      + '.faq-search{flex:1 1 180px;min-width:0;border:1px solid rgba(228,181,95,.28);background:rgba(0,0,0,.35);border-radius:10px;padding:10px 12px;color:#f8eeda;font-size:12.5px;outline:none;font-family:inherit}'
      + '.faq-search::placeholder{color:rgba(240,226,199,.35)}'
      + '.faq-search:focus{border-color:rgba(228,181,95,.7);box-shadow:0 0 0 3px rgba(228,181,95,.12)}'
      + '.faq-count{font-size:11px;color:rgba(240,226,199,.45);white-space:nowrap}'
      + '.faq-none{display:none;margin:10px 0 2px;padding:12px;border:1px dashed rgba(228,181,95,.22);border-radius:10px;color:rgba(240,226,199,.55);font-size:12.5px;line-height:1.6}'
      + '.faq-none.on{display:block}';
    document.head.appendChild(faqStyle);

    faqAccs.forEach(function(acc, idx){
      var details = $$('details', acc);
      if (!details.length) return;
      acc.id = acc.id || ('faqAcc' + idx);
      var tools = document.createElement('div');
      tools.className = 'faq-tools';
      tools.setAttribute('role', 'search');
      var input = document.createElement('input');
      input.type = 'search';
      input.className = 'faq-search';
      input.placeholder = '\u641c\u7d22\u95ee\u9898\uff0c\u5982\uff1a\u8fd0\u8d39 / \u8d77\u8ba2\u91cf';
      input.setAttribute('aria-label', '\u641c\u7d22\u5e38\u89c1\u95ee\u9898');
      input.setAttribute('aria-controls', acc.id);
      var count = document.createElement('span');
      count.className = 'faq-count';
      count.setAttribute('aria-live', 'polite');
      count.textContent = details.length + ' \u6761';
      var none = document.createElement('div');
      none.className = 'faq-none';
      none.setAttribute('role', 'status');
      none.textContent = '\u6ca1\u6709\u5339\u914d\u7684\u95ee\u9898\uff0c\u8bd5\u8bd5\u201c\u8fd0\u8d39\u201d\u6216\u201c\u8d77\u8ba2\u91cf\u201d\u3002';
      tools.appendChild(input);
      tools.appendChild(count);
      acc.parentNode.insertBefore(tools, acc);
      acc.parentNode.insertBefore(none, acc.nextSibling);

      function applyFaqFilter(){
        var q = input.value.trim().toLowerCase();
        var visible = 0;
        details.forEach(function(d){
          var text = (d.textContent || '').toLowerCase();
          var hit = !q || text.indexOf(q) !== -1;
          d.hidden = !hit;
          if (!hit) d.open = false;
          if (hit) visible++;
        });
        count.textContent = q ? visible + ' \u6761' : details.length + ' \u6761';
        none.classList.toggle('on', !!q && visible === 0);
      }
      input.addEventListener('input', applyFaqFilter);
      input.addEventListener('search', applyFaqFilter);
      input.addEventListener('keydown', function(e){
        if (e.key === 'Escape') { input.value = ''; applyFaqFilter(); input.blur(); }
      });
      applyFaqFilter();
    });
  }

  /* ---------------- 传承人书签：点按放大 ---------------- */
  var makerModal = $('#makerModal');
  if (makerModal) {
    var makerImg = $('#makerImg');
    var makerName = $('#makerName');
    var makerRole = $('#makerRole');
    var makerYears = $('#makerYears');
    var makerBio = $('#makerBio');
    var makerQuote = $('#makerQuote');
    var openMaker = function (card) {
      if (!card) return;
      makerImg.src = card.dataset.img || '';
      makerImg.alt = card.dataset.alt || '';
      makerName.textContent = card.dataset.name || '';
      makerRole.textContent = card.dataset.role || '';
      makerYears.textContent = card.dataset.years || '';
      makerBio.textContent = card.dataset.bio || '';
      makerQuote.textContent = card.dataset.quote || '';
      makerModal.classList.add('open');
      makerModal.setAttribute('aria-hidden', 'false');
      document.documentElement.style.overflow = 'hidden';
      var closeBtn = makerModal.querySelector('.maker-x');
      if (closeBtn) closeBtn.focus();
    };
    var closeMaker = function () {
      makerModal.classList.remove('open');
      makerModal.setAttribute('aria-hidden', 'true');
      document.documentElement.style.overflow = '';
    };
    $$('.maker-card').forEach(function (card) {
      card.addEventListener('click', function () { openMaker(card); });
    });
    var makerX = makerModal.querySelector('.maker-x');
    if (makerX) makerX.addEventListener('click', closeMaker);
    makerModal.addEventListener('click', function (e) {
      if (e.target === makerModal) closeMaker();
    });
    addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && makerModal.classList.contains('open')) closeMaker();
    });
  }

  /* ---------------- 首页长卷：暂停 / 播放 ---------------- */
  var hs = $('#handscroll');
  var hsBtn = $('#hsToggle');
  if (hs && hsBtn) {
    hsBtn.addEventListener('click', function () {
      var paused = hs.classList.toggle('paused');
      hsBtn.textContent = paused
        ? (window.__lang === 'en' ? 'Play' : '\u64ad\u653e')
        : (window.__lang === 'en' ? 'Pause' : '\u6682\u505c');
    });
  }
})();