/* ============================================================
   麦秆画构图草案生成器
   依据一段描述生成一张"麦秆拼贴"风格的 SVG（非固定素材）
   每段描述 → 不同的构图 / 配色 / 画幅
   ============================================================ */
(function(){
  'use strict';

  var SUBJECTS = [
    { id: 'crane',   re: /鹤|crane|鹭|heron/i },
    { id: 'koi',     re: /鲤|鱼|koi|fish|锦/i },
    { id: 'peony',   re: /牡丹|花|peony|flower|茶花|荷|莲/i },
    { id: 'land',    re: /山|水|瀑|landscape|mountain|湖|江/i },
    { id: 'calli',   re: /书法|字|题字|callig|春联|对联/i },
    { id: 'portrait',re: /人|肖像|portrait|face|头像/i },
    { id: 'arch',    re: /建筑|塔|桥|arch|城|楼/i },
    { id: 'beast',   re: /虎|狮|马|兽|tiger|horse|dragon|龙/i }
  ];
  var LIGHT = /浅|淡|白|light|pale|米/i;
  var DARK  = /黑|深|暗|dark|deep/i;
  var LAND  = /横|长卷|wide|horizontal/i;

  function hash(s){
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return Math.abs(h);
  }
  function rng(seed){
    var s = seed % 2147483647; if (s <= 0) s += 2147483646;
    return function(){ s = s * 16807 % 2147483647; return (s - 1) / 2147483646; };
  }

  // 麦秆色阶
  var STRAW_LIGHT = ['#f6e2b4','#efd49a','#e6c483','#dcb46d','#d0a458'];
  var STRAW_DARK  = ['#c08a2c','#a9741f','#8a5a12','#6b4210','#4d2e08'];

  function strawStrips(x, y, w, h, rnd, dark, density){
    var out = '', n = Math.max(12, Math.round(h / (density || 7)));
    for (var i = 0; i < n; i++){
      var yy = y + (i / n) * h;
      var hh = (h / n) * (0.8 + rnd() * 0.5);
      var pad = rnd() * w * 0.03;
      var pal = dark ? STRAW_DARK : STRAW_LIGHT;
      var c = pal[Math.floor(rnd() * pal.length)];
      var op = (0.75 + rnd() * 0.25).toFixed(2);
      var skew = (rnd() - 0.5) * 1.2;
      out += '<rect x="' + (x + pad).toFixed(1) + '" y="' + yy.toFixed(1) + '" width="' + (w - pad * 2).toFixed(1)
        + '" height="' + hh.toFixed(1) + '" fill="' + c + '" opacity="' + op + '" transform="rotate('
        + skew.toFixed(2) + ' ' + (x + w / 2).toFixed(1) + ' ' + yy.toFixed(1) + ')"/>';
    }
    return out;
  }

  function shape(kind, W, H, rnd){
    var cx = W / 2, cy = H / 2, s = Math.min(W, H);
    switch (kind){
      case 'crane':
        return {
          body: 'M' + (cx - s * .26) + ' ' + (cy + s * .10)
            + ' q' + s * .10 + ' -' + s * .26 + ' ' + s * .30 + ' -' + s * .16
            + ' q' + s * .10 + ' ' + s * .05 + ' ' + s * .16 + ' ' + s * .16
            + ' q-' + s * .12 + ' -' + s * .10 + ' -' + s * .30 + ' ' + s * .02 + ' z',
          extra: 'M' + (cx + s * .04) + ' ' + (cy - s * .06)
            + ' q' + s * .10 + ' -' + s * .16 + ' ' + s * .18 + ' -' + s * .06
            + ' q-' + s * .06 + ' ' + s * .06 + ' -' + s * .18 + ' ' + s * .06 + ' z'
        };
      case 'koi':
        return {
          body: 'M' + (cx - s * .24) + ' ' + cy + ' a' + s * .24 + ' ' + s * .10 + ' 0 1 0 ' + s * .48 + ' 0'
            + ' a' + s * .24 + ' ' + s * .10 + ' 0 1 0 -' + s * .48 + ' 0 z',
          extra: 'M' + (cx - s * .24) + ' ' + cy + ' l-' + s * .10 + ' -' + s * .08
            + ' l0 ' + s * .16 + ' z'
        };
      case 'land':
        return {
          body: 'M0 ' + (H * .78) + ' L' + (W * .26) + ' ' + (H * .40) + ' L' + (W * .44) + ' ' + (H * .60)
            + ' L' + (W * .62) + ' ' + (H * .32) + ' L' + W + ' ' + (H * .70) + ' L' + W + ' ' + H + ' L0 ' + H + ' z',
          extra: 'M' + (W * .70) + ' ' + (H * .22) + ' m-' + s * .07 + ' 0 a' + s * .07 + ' ' + s * .07 + ' 0 1 0 ' + s * .14 + ' 0'
            + ' a' + s * .07 + ' ' + s * .07 + ' 0 1 0 -' + s * .14 + ' 0 z'
        };
      case 'calli':
        return {
          body: 'M' + (W * .30) + ' ' + (H * .18) + ' h' + (W * .06) + ' v' + (H * .52) + ' h-' + (W * .06) + ' z',
          extra: ''
        };
      case 'portrait':
        return {
          body: 'M' + cx + ' ' + (cy - s * .22) + ' m-' + s * .12 + ' 0 a' + s * .12 + ' ' + s * .14 + ' 0 1 0 ' + s * .24 + ' 0'
            + ' a' + s * .12 + ' ' + s * .14 + ' 0 1 0 -' + s * .24 + ' 0 z',
          extra: 'M' + (cx - s * .22) + ' ' + (cy + s * .30) + ' q' + s * .22 + ' -' + s * .26 + ' ' + s * .44 + ' 0 z'
        };
      case 'arch':
        return {
          body: 'M' + (W * .22) + ' ' + (H * .78) + ' L' + (W * .50) + ' ' + (H * .26) + ' L' + (W * .78) + ' ' + (H * .78) + ' z',
          extra: 'M' + (W * .18) + ' ' + (H * .78) + ' h' + (W * .64) + ' v' + (H * .06) + ' h-' + (W * .64) + ' z'
        };
      case 'beast':
        return {
          body: 'M' + (cx - s * .28) + ' ' + (cy + s * .12) + ' q' + s * .10 + ' -' + s * .24 + ' ' + s * .28 + ' -' + s * .20
            + ' q' + s * .18 + ' ' + s * .04 + ' ' + s * .22 + ' ' + s * .22 + ' q-' + s * .26 + ' ' + s * .12 + ' -' + s * .50 + ' -' + s * .02 + ' z',
          extra: ''
        };
      default: // peony
        return {
          body: 'M' + cx + ' ' + cy + ' m-' + s * .26 + ' 0 a' + s * .26 + ' ' + s * .22 + ' 0 1 0 ' + s * .52 + ' 0'
            + ' a' + s * .26 + ' ' + s * .22 + ' 0 1 0 -' + s * .52 + ' 0 z',
          extra: 'M' + cx + ' ' + cy + ' m-' + s * .14 + ' 0 a' + s * .14 + ' ' + s * .12 + ' 0 1 0 ' + s * .28 + ' 0'
            + ' a' + s * .14 + ' ' + s * .12 + ' 0 1 0 -' + s * .28 + ' 0 z'
        };
    }
  }

  function render(prompt, opt){
    opt = opt || {};
    var p = String(prompt || '').trim() || '金牡丹';
    var seed = hash(p);
    var rnd = rng(seed);

    var subj = 'peony';
    for (var i = 0; i < SUBJECTS.length; i++){ if (SUBJECTS[i].re.test(p)) { subj = SUBJECTS[i].id; break; } }

    var wide = LAND.test(p) || subj === 'land';
    var W = wide ? 900 : 720, H = wide ? 520 : 900;
    var dark = DARK.test(p) && !LIGHT.test(p);

    var bg1 = dark ? '#1b1409' : '#f7ecd5';
    var bg2 = dark ? '#0e0a05' : '#efe0c2';
    var ink = dark ? '#e8cf9a' : '#3a2a12';
    var edge = dark ? 'rgba(211,167,97,.55)' : 'rgba(120,86,36,.45)';

    var sh = shape(subj, W, H, rnd);
    var uid = 'g' + seed % 100000;

    // 背景 + 主体麦秆拼贴
    var stripsMain = '', stripsExtra = '';
    var bx = W * 0.16, by = H * 0.18, bw = W * 0.68, bh = H * 0.62;
    for (var k = 0; k < 3; k++){
      stripsMain += strawStrips(bx + k * 2, by + k * 1.5, bw, bh, rnd, dark, 8 + k);
    }
    stripsExtra = strawStrips(bx + bw * .18, by + bh * .3, bw * .5, bh * .34, rnd, dark, 6);

    // 书法：把描述里的关键词竖排写成字
    var calli = '';
    if (subj === 'calli' || /字|书法/.test(p)){
      var chars = (p.match(/[\u4e00-\u9fff]/g) || ['麦','秆','画']).slice(0, 4);
      for (var c = 0; c < chars.length; c++){
        calli += '<text x="' + (W * .34 + c * W * .10) + '" y="' + (H * .44) + '" font-size="' + (H * .13)
          + '" font-family="serif" fill="' + ink + '" opacity=".92" text-anchor="middle">' + chars[c] + '</text>';
      }
    }

    var title = (p.match(/[\u4e00-\u9fff]{2,6}/) || [p.slice(0, 6)])[0];

    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '">'
      + '<defs>'
      + '<linearGradient id="' + uid + 'bg" x1="0" y1="0" x2="1" y2="1">'
      + '<stop offset="0" stop-color="' + bg1 + '"/><stop offset="1" stop-color="' + bg2 + '"/></linearGradient>'
      + '<clipPath id="' + uid + 'c"><path d="' + sh.body + '"/></clipPath>'
      + '<clipPath id="' + uid + 'd"><path d="' + (sh.extra || sh.body) + '"/></clipPath>'
      + '<filter id="' + uid + 'n"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2"/>'
      + '<feColorMatrix type="saturate" values="0"/></filter>'
      + '</defs>'
      + '<rect width="' + W + '" height="' + H + '" fill="url(#' + uid + 'bg)"/>'
      + '<rect width="' + W + '" height="' + H + '" filter="url(#' + uid + 'n)" opacity=".05"/>'
      // 主体
      + '<g clip-path="url(#' + uid + 'c)">' + stripsMain + '</g>'
      + (sh.extra ? '<g clip-path="url(#' + uid + 'd)">' + stripsExtra + '</g>' : '')
      + '<path d="' + sh.body + '" fill="none" stroke="' + edge + '" stroke-width="1"/>'
      // 画面压深
      + '<rect width="' + W + '" height="' + H + '" fill="none"/>'
      + calli
      // 落款
      + '<text x="' + (W - 26) + '" y="' + (H - 28) + '" font-size="' + (H * .026) + '" font-family="serif" fill="' + ink
      + '" opacity=".7" text-anchor="end">' + title + ' · 草案</text>'
      + '<rect x="' + (W - 62) + '" y="' + (H - 96) + '" width="34" height="34" rx="4" fill="#a63a2c" opacity=".9"/>'
      + '<text x="' + (W - 45) + '" y="' + (H - 72) + '" font-size="15" font-family="serif" fill="#ffe9dc" text-anchor="middle">麦</text>'
      // 外框
      + '<rect x="8" y="8" width="' + (W - 16) + '" height="' + (H - 16) + '" fill="none" stroke="' + edge + '" stroke-width="1.2"/>'
      + '<rect x="18" y="18" width="' + (W - 36) + '" height="' + (H - 36) + '" fill="none" stroke="' + edge + '" stroke-width=".5" opacity=".5"/>'
      + '</svg>';
  }

  window.StrawGen = { render: render };
})();