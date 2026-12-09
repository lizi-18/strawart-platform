import { writeFileSync } from 'node:fs';

const NAV = [
  ['index.html', '首页'], ['story.html', '品牌'], ['craft.html', '工艺'],
  ['gallery.html', '作品'], ['value.html', '价值'], ['experience.html', '体验'], ['custom.html', '定制'], ['support.html', '服务']
];

const BRAND_SVG = `<svg viewBox="0 0 44 44" aria-hidden="true">
<rect x="1" y="1" width="42" height="42" rx="11" fill="#1a1309" stroke="#c08a2c" stroke-opacity=".6"/>
<path d="M22 35V13" stroke="#e6bd72" stroke-width="1.8" stroke-linecap="round"/>
<path d="M22 20c-4.4-.6-7-3.2-7.6-7.2 4.4.4 7 3 7.6 7.2Z" fill="#e6bd72"/>
<path d="M22 20c4.4-.6 7-3.2 7.6-7.2-4.4.4-7 3-7.6 7.2Z" fill="#f2ce8b"/>
<path d="M22 27.5c-4-.5-6.4-2.9-7-6.5 4 .4 6.4 2.7 7 6.5Z" fill="#c08a2c"/>
<path d="M22 27.5c4-.5 6.4-2.9 7-6.5-4 .4-6.4 2.7-7 6.5Z" fill="#d9a94f"/>
<circle cx="22" cy="11.4" r="1.5" fill="#f7dfae"/></svg>`;

function head(title, desc) {
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="icon" href="data:,">
<link rel="stylesheet" href="assets/site.css">
<link rel="stylesheet" href="assets/dark.css">
</head>
<body>`;
}

function header(active) {
  const links = NAV.map(([h, t]) =>
    `<a href="${h}"${h === active ? ' aria-current="page"' : ''}>${t}</a>`).join('');
  return `<header class="hdr"><div class="wrap hdr-in">
  <a class="brand" href="index.html">${BRAND_SVG}<span><b>麦秆画</b><span>STRAW ART ATELIER</span></span></a>
  <nav class="nav" aria-label="主导航">${links}</nav>
  <div class="hdr-acts">
    <div class="lang-pick"></div>
    <button class="pill-btn" type="button" onclick="document.querySelector('.chat-btn').click()">
      <svg viewBox="0 0 24 24" style="width:14px;height:14px;stroke:currentColor;fill:none;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round"><path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9 9 0 0 1-3.6-.7L3 21l1.9-4.6A8.4 8.4 0 1 1 21 11.5z"/></svg>
      客服</button>
    <a class="pill-btn dark" href="custom.html">在线定制</a>
    <button class="burger" type="button" aria-label="菜单"><i></i><i></i><i></i></button>
  </div>
</div></header>`;
}

function hero(p) {
  const slides = (p.slides && p.slides.length)
    ? `\n  <div class="hero-slides" aria-hidden="true">${p.slides.map((s, i) =>
        `<div class="hero-slide" style="background-image:url('${s}');animation-delay:${i * 8}s"></div>`).join('')}</div>`
    : '';
  return `<section class="page-hero${slides ? ' has-slides' : ''}">
  <div class="bg" style="background-image:url('${p.img}')"></div>${slides}
  <div class="veil"></div>
  <div class="wrap">
    <div style="display:flex;align-items:center;gap:12px;margin-bottom:14px">
      <span class="seal">麦</span><span class="vtext" style="font-size:11px">非 遗 手 作</span>
    </div>
    <div class="kicker">${p.kicker}</div>
    <h1>${p.title}</h1>
    <div class="rui" style="max-width:220px;margin:6px 0 16px"></div>
    <p>${p.sub}</p>
    ${p.meta ? `<div class="hero-meta">${p.meta.map(([b, s]) => `<div><b>${b}</b>${s}</div>`).join('')}</div>` : ''}
  </div>
</section>`;
}

function split(img, kicker, title, body, flip, alt) {
  return `<section class="sec"><div class="wrap grid g2" style="align-items:center;gap:44px">
  <figure class="pic reveal" style="aspect-ratio:4/3;${flip ? 'order:2' : ''}">
    <img src="${img}" alt="${alt || ''}" loading="lazy"><div class="shade"></div>
  </figure>
  <div class="reveal">
    <div class="eyebrow">${kicker}</div>
    <h2 style="font-family:var(--serif);font-size:clamp(24px,3vw,34px);line-height:1.3;margin:14px 0 16px;color:#fdf3dd">${title}</h2>
    <div style="color:rgba(240,226,199,.76);font-size:14.5px;line-height:1.85">${body}</div>
  </div>
</div></section>`;
}

function cards(items, cols = 3) {
  return `<div class="wrap"><div class="grid g${cols}">
  ${items.map((c, i) => `<article class="card reveal">
    <div class="pad">
      <div class="num">0${i + 1}</div>
      <h3>${c.t}</h3>
      <p>${c.p}</p>
      ${c.tag ? `<span class="tagline">${c.tag}</span>` : ''}
    </div>
  </article>`).join('')}
</div></div>`;
}

function stats(items) {
  return `<div class="wrap"><div class="stats reveal">
  ${items.map(([b, s]) => `<div><b>${b}</b><span>${s}</span></div>`).join('')}
</div></div>`;
}

function cta(title, text, href, label) {
  return `<section class="cta-band"><div class="wrap">
  <h2>${title}</h2><p>${text}</p>
  <a class="btn btn-gold" href="${href}">${label}
    <svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
</div></section>`;
}

function footer() {
  return `<footer class="ftr"><div class="wrap">
  <div class="ftr-grid">
    <div>
      <a class="brand" href="index.html">${BRAND_SVG}<span><b>麦秆画</b><span>STRAW ART ATELIER</span></span></a>
      <p>非遗麦秆画跨境定制：一件起订、全程可追踪、多语言跟单。连接中国工坊与全球买家。</p>
    </div>
    <div><h4>浏览</h4><a href="index.html">首页</a><a href="story.html">品牌故事</a><a href="craft.html">制作工艺</a><a href="gallery.html">作品墙</a></div>
    <div><h4>服务</h4><a href="custom.html">在线定制</a><a href="value.html">价值拆解</a><a href="support.html">物流与售后</a><a href="support.html#faq">常见问题</a></div>
    <div><h4>交付</h4><span>DHL / UPS 国际快递</span><span>DDP 双清包税</span><span>FOB 上海 / 宁波</span><span>30% 定金 + 70% 见提单</span></div>
  </div>
  <div class="ftr-btm"><span>© 2025 STRAW ART ATELIER · 非遗麦秆画跨境定制（演示站点）</span><span><a href="api.html" style="color:inherit">开放接口 / API</a> · 素材仅作演示 · 商用请替换实拍</span></div>
</div></footer>`;
}

function scripts() {
  return `<button class="chat-btn" type="button" aria-label="在线客服">
  <svg viewBox="0 0 24 24"><path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9 9 0 0 1-3.6-.7L3 21l1.9-4.6A8.4 8.4 0 1 1 21 11.5z"/></svg>
</button>
<div class="chat-panel">
  <div class="chat-hd"><div><b>麦秆画 · 工艺顾问 阿禾</b><small>在线 · 平均 42 秒回复</small></div>
    <button class="chat-x" type="button" aria-label="关闭" style="margin-left:auto;background:none;border:0;color:#c9b48c;font-size:20px;cursor:pointer">×</button></div>
  <div class="chat-bd"></div>
  <form class="chat-in"><input placeholder="输入问题，如：起订量 / 交期 / 运费" aria-label="输入消息">
    <button type="submit" aria-label="发送"><svg viewBox="0 0 24 24" style="width:16px;height:16px;stroke:#1b1308;fill:none;stroke-width:2"><path d="M4 12l16-8-6 16-2.4-6.2z"/></svg></button></form>
</div>
<script src="assets/languages.js"></script>
<script src="assets/i18n-extra.js"></script>
<script src="assets/mt.js"></script>
<script src="assets/genart.js"></script>
<script src="assets/site.js"></script>
<script src="assets/site-extra.js"></script>
</body></html>`;
}

/* ================= 页面 ================= */

/* 首页 */
const home = head('麦秆画 · 跨境定制 | STRAW ART ATELIER', '非遗麦秆画跨境定制平台：一件起订、7 天出样、28 国直发。')
  + header('index.html')
  + hero({
      img: 'assets/bg/bg-01-puyang-wangshi.jpg',
      // 背景素材：真实麦秆画报道配图（已下载至 assets/bg/）
      // 01 搜狐《全省50个！濮阳王氏麦秆画成功入选》
      // 02 新浪《中国一绝 麦田里长出的最美民俗画》（用户指定图）
      // 03 B站《在朴素中寻找繁华的民间瑰宝——麦秆画》
      // 04 新浪《中国民间手工艺术巅峰之作——麦秆画 美妙绝伦》
      // 05 用户提供图（多彩非遗·麦秆画）
      slides: [
        'assets/bg/bg-01-puyang-wangshi.jpg',
        'assets/bg/bg-02-meitian.jpg',
        'assets/bg/bg-03-pusu-fanhua.jpg',
        'assets/bg/bg-04-sina-miaojue.jpg',
        'assets/bg/bg-05-custom.jpg'
      ],
      kicker: '中国非遗 · 麦秆画 · 跨境定制',
      title: '把一根麦秆，做成世界收藏的艺术',
      sub: '从华北麦田到纽约客厅。选稿打样 → 手工制作 → 装裱质检 → 跨境直发，全链路可追踪；1 件起订，支持品牌联名与 OEM/ODM。',
      meta: [['28', '国家与地区直发'], ['3,400+', '跨境定制订单'], ['7 天', '出样 / 打样周期'], ['96%', '复购与转介绍']]
    })
  + split('assets/web/n1.jpg', '品牌背景 / OUR STORY', '麦秆画不是“便宜的装饰画”',
      '<p>它起源于隋唐，以小麦秸秆为唯一主材。剖开的麦秆自带蜡质光泽，经蒸煮、熨平、剖切、分色，再由匠人逐片拼贴成画——农业废弃物变成可保存数十年的收藏品。</p>'
      + '<p style="margin-top:14px">工坊在河南濮阳与广东潮州，40 余位工艺师，其中 12 位为省市级非遗传承人。十年间，我们把这门手艺从旅游纪念品，重新设计成可定制的艺术商品。</p>'
      + '<p style="margin-top:20px"><a class="btn btn-ghost" href="story.html">读完整故事 <svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></p>')
  + `<section class="sec-tight">${stats([['2 大', '非遗工坊基地'], ['12 位', '传承人驻场'], ['48h', '报价响应'], ['5 年', '作品质保']])}</section>`
  + `<section class="sec"><div class="wrap">
      <div class="sec-head reveal"><div class="eyebrow">精选系列 / FEATURED</div>
        <h2>小批量现货，即刻可发</h2>
        <p>工坊常备三款版式，7 天内出货；也可按你的尺寸、配色与包装重新制作。</p></div>
      <div style="height:34px"></div>
      <div class="grid g3">
        ${[['assets/works/mudan.jpg', '金牡丹', 'Golden Peony', '60 × 90 cm', '289', 'peony'],
           ['assets/works/shuanghe.jpg', '双鹤朝阳', 'Cranes at Sunrise', '40 × 60 cm', '189', 'crane'],
           ['assets/works/jinli.jpg', '锦鲤静水', 'Koi in Still Water', '40 × 60 cm', '169', 'koi']]
          .map(([img, zh, en, size, price, theme]) => `<a class="card reveal" href="custom.html?theme=${theme}" style="display:block">
            <figure class="pic" style="aspect-ratio:4/5;border:0;border-radius:0">
              <img src="${img}" alt="${zh} 麦秆画" loading="lazy">
              <div class="shade"></div>
              <figcaption><b>${zh}</b><span>${en}</span></figcaption>
            </figure>
            <div class="pad" style="display:flex;justify-content:space-between;align-items:center">
              <span style="font-size:12px;color:rgba(240,226,199,.6)">${size}</span>
              <span style="font-family:var(--serif);font-size:16px;color:#f2ce8b">$${price}</span>
            </div></a>`).join('')}
      </div>
      <div style="margin-top:22px"><a class="btn btn-ghost" href="gallery.html">查看全部作品
        <svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></div>
    </div></section>`
  + `<section class="sec">${cards([
        { t: '非遗手工 · 一物一版', p: '匠人手工剖秆拼贴，麦秆天然色差让两幅画永不重复，天然具备“限量”属性。', tag: '稀缺性' },
        { t: '轻小易运 · 破损率低', p: '单幅 1.2kg 起，可平装纸箱 + 蜂窝板，空运成本可控；标准化包装破损率 < 0.6%。', tag: '跨境友好' },
        { t: '全链路托管 · DDP', p: '报关资料、原产地证、干线、清关与末端派送一站式，可做双清包税到门。', tag: '省心交付' }
      ])}<div style="height:26px"></div>
      <div class="wrap reveal" style="text-align:center"><a class="btn btn-gold" href="value.html">看价值怎么算
        <svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></div></section>`
  + `<section class="sec"><div class="wrap">
      <div class="grid g2" style="align-items:center;gap:48px">
        <div class="reveal">
          <div class="eyebrow">工艺短片 / THE MAKING OF</div>
          <h2 style="font-family:var(--serif);font-size:clamp(24px,2.9vw,34px);line-height:1.36;margin:16px 0 16px;font-weight:500">
            从一根麦秆<br>到一幅能挂上墙的画</h2>
          <p style="color:var(--mute);font-size:14px;line-height:1.95">
            六段实拍：选秆、剖切、分色、烫色、拼贴、装裱。慢看一遍，就明白它为什么快不起来。</p>
          <div class="vcr chapters" id="vcrChapters" style="margin-top:20px"></div>
          <div style="margin-top:18px"><a class="btn btn-ink" href="experience.html">亲手做一幅
            <svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></div>
          <p style="margin-top:18px;font-size:11px;color:var(--mute-2)">由工坊实拍序列合成 · 无配音，可循环播放</p>
        </div>
        <div class="vcr reveal">
          <div class="stage" id="vcrStage"></div>
          <div class="bar">
            <button class="play" id="vcrPlay" type="button" aria-label="播放/暂停">
              <svg viewBox="0 0 24 24" style="width:15px;height:15px;stroke:currentColor;fill:none;stroke-width:2"><path d="M8 5l11 7-11 7z" fill="currentColor" stroke="none"/></svg>
            </button>
            <div class="track" id="vcrTrack"><i id="vcrBar"></i></div>
            <span class="time" id="vcrTime">00:00 / 00:24</span>
          </div>
        </div>
      </div>
    </div></section>`
  + `<section class="sec"><div class="wrap">
      <div class="sec-head reveal"><div class="eyebrow">全球交付 / GLOBAL MAP</div>
        <h2>一张地图，看我们能发到哪</h2>
        <p>从上海 / 宁波出港，10 个主要市场常走；点节点看时效。</p></div>
      <div style="height:26px"></div>
      <div class="map-wrap reveal" id="worldMap"></div>
    </div></section>`
  + cta('从一张参考图，到一件能上架的商品', '给我们参考图或品牌 VI，48 小时内出构图方案与报价，2 天出样、7 天出货。', 'custom.html', '开始定制')
  + footer() + scripts();

/* 品牌 */
const story = head('品牌故事 · 麦秆画 | STRAW ART ATELIER', '麦秆画的起源、工坊与匠人，以及我们如何把它做成跨境商品。')
  + header('story.html')
  + hero({
      img: 'assets/web/n2.jpg', kicker: '品牌背景 / OUR STORY',
      title: '让麦秆走出麦田，让手艺走进世界的客厅',
      sub: '一门从隋唐传下来的民间手艺，如何在十年里被重新设计成可定制的出口商品。'
    })
  + split('assets/web/n1.jpg', '起源 / ORIGIN', '从农作物的“边角料”开始',
      '<p>麦秆画又称麦秆剪贴画，源头可追到隋唐。麦收之后，农人把剩下的秸秆剖开、压平、拼成花鸟鱼虫，贴在窗棂与家什上，取“岁岁平安”的意思。</p>'
      + '<p style="margin-top:14px">它的技术难点只有一个：<b>让天然材料服从画面</b>。麦秆本身有蜡质光泽、有节、有色差，匠人要把它剖成半毫米的条，按深浅分级，再用烙铁烫出层次。</p>')
  + split('assets/web/g5.jpg', '工坊 / WORKSHOP', '两个基地，四十双手',
      '<p>工坊分别位于河南濮阳与广东潮州：前者擅长写实花鸟与人物，后者精于剪贴与细部。签约工艺师 40 余人，其中 12 位为省市级非遗代表性传承人。</p>'
      + '<p style="margin-top:14px">我们把工序拆成可交付的节点——色卡、底稿、留样、质检单——让“手艺”能被复述、被验证、被复购。</p>', true)
  + `<section class="sec-tight">${stats([['2015', '开始接海外订单'], ['40+', '签约工艺师'], ['1,200', '单幅最多片数'], ['28', '直发国家']])}</section>`
  + `<section class="sec"><div class="wrap">
      <div class="sec-head reveal"><div class="eyebrow">时间线 / TIMELINE</div><h2>十年，把这门手艺做成商品</h2></div>
      <div class="tl">
        ${[['2015', '第一笔海外订单', '一幅 30×40cm 的向日葵寄到墨尔本，客户问：能不能按我的画做？'],
           ['2018', '统一色卡与装裱标准', '把 12 级麦秆色阶固化成色卡，装裱统一为无酸卡纸 + 防潮背板。'],
           ['2021', '工坊数字化', '每幅作品建立底稿档案与留样编号，支持返单复刻。'],
           ['2023', '跨境全链路打通', '上线 DDP 与海外仓，交付周期从 25 天压到 7–15 天。'],
           ['2025', '多语言与多题材', '覆盖 69 种语言，题材扩展到书法、人物、走兽与建筑。']]
          .map(([y, t, p]) => `<div class="tl-item reveal"><span>${y}</span><b>${t}</b><p>${p}</p></div>`).join('')}
      </div>
    </div></section>`
  + `<section class="sec-tight"><div class="wrap"><div class="quote reveal">
      “海外客户买的不是一张画，是一段能被讲述的来源。所以我们把每幅作品的麦秆产地、匠人姓名、制作日期都写进证书。”
      <small>— 主理人 · 王砚秋</small></div></div></section>`
  + cta('想看看实物？', '可以寄样、可以视频验厂，也可以直接看作品墙。', 'gallery.html', '看作品墙')
  + footer() + scripts();

/* 工艺 */
const CRAFT_STEPS = [
  ['01', '选稿与打样', 'Art direction', '给参考图或品牌 VI，出 2 版构图方案与色卡；确认后进入实物打样。', ['2 版构图 + 3 套色卡', '含尺寸 / 边框建议', '可给 3D 挂墙预览'], '1–2 天'],
  ['02', '麦秆处理', 'Straw preparation', '取当年新麦秆中段，浸泡软化、蒸煮防蛀、熨烫展平，再按 12 级色阶剖切分类。', ['蒸煮防蛀 40 分钟', '12 级人工分色', '每批留样'], '2 天'],
  ['03', '描图与裁片', 'Tracing & cutting', '放大描图、分区编号，匠人按编号逐片剪裁，边缘精度 0.5–2mm。', ['分区编号避免错位', '0.5–2mm 精度', '1:1 底稿存档'], '1–2 天'],
  ['04', '烫色与拼贴', 'Shading & inlay', '控温烙铁烫出 12 级明暗，从暗部到亮部逐层叠加，每层压平定型。', ['烙铁控温', '暗部先贴', '天然蜡质缎面'], '2–4 天'],
  ['05', '装裱与保护', 'Framing', '无酸卡纸隔离、防潮背板、实木或亚克力悬浮框，可定制品牌铭牌。', ['无酸材料', '防潮背板', '品牌铭牌与证书'], '1 天'],
  ['06', '质检与跨境发货', 'QC & shipping', '48h 老化与跌落测试后，出具商业发票、装箱单、原产地证，DHL/UPS 直发。', ['48h 老化 + 跌落', '报关资料代办', 'DHL 3–7 天'], '1–3 天']
];
const craft = head('制作工艺 · 麦秆画 | STRAW ART ATELIER', '六道大工序、十二个细节：麦秆画从选稿到发货的完整流程。')
  + header('craft.html')
  + hero({
      img: 'assets/web/g5.jpg', kicker: '制作工艺 / CRAFT',
      title: '十二道工序，才有一幅画',
      sub: '从选秆到发货，每一步都有交付物和验收标准。点左侧阶段，看这一环到底在做什么。'
    })
  + `<section class="sec"><div class="wrap">
      <div class="steps">
        <div class="step-list reveal" id="stepList"></div>
        <div class="step-panel reveal" id="stepPanel"></div>
      </div>
    </div></section>`
  + `<section class="sec-tight"><div class="wrap"><div class="masonry" style="columns:3">
      ${[['assets/web2/changcheng-1.jpg', '裁片与拼贴'], ['assets/web/n4.jpg', '成品细节'], ['assets/web2/zoushou-2.jpg', '装裱前检查']]
        .map(([img, cap]) => `<figure class="pic reveal" style="aspect-ratio:4/5">
          <img src="${img}" alt="${cap}" loading="lazy"><div class="shade"></div>
          <figcaption><b>${cap}</b><span>WORKSHOP</span></figcaption></figure>`).join('')}
    </div></div></section>`
  + `<section class="sec-tight"><div class="wrap">
      <div class="sec-head reveal"><div class="eyebrow">材料对比 / MATERIAL</div><h2>为什么不用印刷替代</h2>
        <p>同样的构图，印刷一天能做一千张；麦秆画一个月只能做几十幅。差别在质感与唯一性。</p></div>
      <div style="height:28px"></div>
      <table class="tbl reveal">
        <thead><tr><th>对比项</th><th>麦秆画</th><th>印刷装饰画</th><th>油重复制品</th></tr></thead>
        <tbody>
          <tr><th>唯一性</th><td>每幅都不同</td><td>完全一致</td><td>完全一致</td></tr>
          <tr><th>材质</th><td>天然麦秆拼贴</td><td>纸 + 油墨</td><td>画布 + 化学颜料</td></tr>
          <tr><th>触感</th><td>可触摸的立体拼贴</td><td>平面</td><td>假笔触</td></tr>
          <tr><th>工艺时长</th><td>96 工时起</td><td>数分钟</td><td>1–2 小时</td></tr>
          <tr><th>环保</th><td>农业秸秆再利用</td><td>油墨与覆膜</td><td>化学颜料</td></tr>
        </tbody>
      </table>
    </div></section>`
  + `<section class="sec">${cards([
        { t: '48h 老化测试', p: '恒温恒湿 48 小时，检查开胶、起翘与色差，再进入包装。', tag: '质检' },
        { t: '跌落与振动', p: '整箱 1.2m 六面跌落与模拟运输振动，四角加护角。', tag: '包装' },
        { t: '编号与证书', p: '每幅作品编号入库，附产地、匠人、制作日期与保养说明。', tag: '溯源' }
      ])}</section>`
  + cta('想看匠人现场？', '预约视频验厂，看选秆、剖切与拼贴的完整过程。', 'support.html', '预约验厂')
  + footer() + scripts()
  + `<script>
const STEPS = ${JSON.stringify(CRAFT_STEPS)};
const list = document.getElementById('stepList'), panel = document.getElementById('stepPanel');
STEPS.forEach(function(s, i){
  var b = document.createElement('button');
  b.type = 'button'; b.className = 'step-btn';
  b.setAttribute('role','tab');
  b.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
  b.innerHTML = '<span class="n">' + s[0] + '</span><span><b>' + s[1] + '</b><small>' + s[2] + '</small></span>';
  b.addEventListener('click', function(){ render(i); });
  list.appendChild(b);
});
function render(i){
  Array.prototype.forEach.call(list.children, function(el, k){ el.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
  var s = STEPS[i];
  panel.innerHTML = '<div class="k">STEP ' + s[0] + ' · ' + s[2] + '</div><h3>' + s[1] + '</h3><p>' + s[3] + '</p>'
    + '<ul>' + s[4].map(function(x){ return '<li>' + x + '</li>'; }).join('') + '</ul>'
    + '<div style="margin-top:20px"><span class="tagline">工期 · ' + s[5] + '</span></div>';
}
render(0);
</script>`;

/* 作品 */
const WORKS = [
  ['assets/works/mudan.jpg', '金牡丹', '金牡丹', '60 × 90 cm', '289', 'peony', 'flower', '王砚秋', '以 1,100 片麦秆分 12 级色阶拼出牡丹花头，花瓣由深到浅逐层压叠，最长一片不过 2mm。'],
  ['assets/works/shuanghe.jpg', '双鹤朝阳', '双鹤朝阳', '40 × 60 cm', '189', 'crane', 'flower', '李守拙', '双鹤取“贺寿”意，芦苇只用三种色阶，靠排列疏密做出风动感。'],
  ['assets/works/jinli.jpg', '锦鲤静水', '锦鲤静水', '40 × 60 cm', '169', 'koi', 'water', '陈玉兰', '鱼身用烫色做出鳞片明暗，水面留白不贴秆，靠背板本身呼吸。'],
  ['assets/web/n1.jpg', '麦秆拼贴一', '来源：公开报道', '40 × 60 cm', '189', 'crane', 'flower', '周广德', '工坊常备构图，适合做礼赠与门店陈列，可按尺寸放大。'],
  ['assets/web/n3.jpg', '麦秆拼贴二', '来源：公开图库', '40 × 60 cm', '169', 'koi', 'water', '苏秀英', '深底浅鱼，对比强，适合深色墙面。'],
  ['assets/web2/shufa-1.jpg', '书法题材', '来源：公开报道', '40 × 60 cm', '199', 'crane', 'calli', '赵德海', '以麦秆拼出字口与飞白，笔画边缘要求 0.5mm 内；一幅字约 300 片。'],
  ['assets/web2/shufa-2.jpg', '书法题材二', '来源：公开报道', '40 × 60 cm', '199', 'crane', 'calli', '赵德海', '同一幅字可换底色与落款位置，适合企业题词。'],
  ['assets/web2/renwu-1.jpg', '人物题材', '来源：公开报道', '60 × 90 cm', '299', 'peony', 'figure', '王砚秋', '人物最难在眼神与颧骨过渡，需要把麦秆剖到 0.2mm 再叠三次。'],
  ['assets/web2/renwu-2.jpg', '人物题材二', '来源：公开报道', '60 × 90 cm', '299', 'peony', 'figure', '王砚秋', '服饰部分用深色秆压形，皮肤用浅色秆提亮，一幅约 96 工时。'],
  ['assets/web2/zoushou-1.jpg', '走兽题材', '来源：公开报道', '40 × 60 cm', '219', 'koi', 'beast', '李守拙', '虎纹靠烫色深浅做出毛流方向，局部用细条拼出胡须。'],
  ['assets/web2/zoushou-2.jpg', '走兽题材二', '来源：公开报道', '40 × 60 cm', '219', 'koi', 'beast', '周广德', '走兽题材适合做生肖年礼，可配木盒与证书。'],
  ['assets/web2/changcheng-1.jpg', '建筑题材', '来源：公开作品', '60 × 90 cm', '289', 'moon', 'land', '陈玉兰', '城墙砖缝用短条拼出透视，远近靠色阶拉开空气感。'],
  ['assets/web2/changcheng-2.jpg', '山水题材', '来源：公开报道', '60 × 90 cm', '289', 'moon', 'land', '苏秀英', '山体以大色块打底，再叠细条做皴法，云气留白。'],
  ['assets/web/n2.jpg', '山水题材二', '来源：公开图库', '40 × 60 cm', '189', 'moon', 'land', '赵德海', '横向构图适合沙发背景墙，可加铝挂片。']
];
const gallery = head('作品墙 · 麦秆画 | STRAW ART ATELIER', '花鸟、山水、书法、人物、走兽、建筑，14 幅麦秆画实拍与参考价。')
  + header('gallery.html')
  + hero({
      img: 'assets/web2/shufa-1.jpg', kicker: '作品墙 / GALLERY',
      title: '十四个题材，都是麦秆做的',
      sub: '花鸟、山水、书法、人物、走兽、建筑——点任意一幅进入定制，尺寸、配色与包装都能改。'
    })
  + `<section class="sec"><div class="wrap">
      <div class="works-top">
        <div class="sec-head reveal"><div class="eyebrow">筛选 / FILTER</div>
          <h2 style="margin:12px 0 0">按题材看</h2></div>
        <div class="chips" role="group" aria-label="题材筛选">
          ${[['all', '全部'], ['flower', '花鸟'], ['water', '水族'], ['calli', '书法'], ['figure', '人物'], ['beast', '走兽'], ['land', '山水']]
            .map(([k, t], i) => `<button class="chip" type="button" data-f="${k}" aria-pressed="${i === 0}">${t}</button>`).join('')}
        </div>
      </div>
      <div class="masonry" id="wall">
        ${WORKS.map(([img, zh, sub, size, price, theme, cat, artist, desc], i) => `<figure class="pic reveal" data-cat="${cat}"
            data-lb="${img}" data-title="${zh}" data-sub="${size}" data-artist="${artist}" data-theme="${theme}"
            data-size="${size}" data-price="$${price}" data-desc="${desc}">
          <img src="${img}" alt="${zh} · 由${artist}制作" loading="lazy"><div class="shade"></div>
          <figcaption><b>${zh}</b><span>${artist} 作 · $${price}</span></figcaption>
        </figure>`).join('')}
      </div>
      <p style="margin-top:20px;font-size:11.5px;color:rgba(240,226,199,.45)">
        标「来源：公开报道 / 图库」的是网络实拍，仅作材质与题材示意；带作品名的是工坊在制版式。点击任意一幅可进入定制并自动选中对应题材。</p>
    </div></section>`
  + `<section class="sec" id="scene"><div class="wrap grid g2" style="align-items:center;gap:48px">
      <div class="reveal">
        <div class="room-stage" id="roomStage">
          <img id="roomImg" src="assets/room/living-1.jpg" alt="客户实景：客厅">
          <div class="art-frame" id="artFrame"><img id="artImg" src="assets/works/mudan.jpg" alt="挂墙预览"></div>
          <span class="room-tag">合成预览 · 非实拍</span>
        </div>
        <div class="room-picker" id="roomPicker">
          ${['living-1:客厅', 'study-1:书房', 'study-2:茶室', 'hotel-1:酒店', 'hallway-1:玄关']
            .map((x, i) => { const [f, n] = x.split(':'); return `<button type="button" data-room="assets/room/${f}.jpg" aria-pressed="${i === 0}" title="${n}">
              <img src="assets/room/${f}.jpg" alt="${n}"><span>${n}</span></button>`; }).join('')}
        </div>
        <div class="art-picker" id="artPicker">
          ${[['assets/works/mudan.jpg', '金牡丹'], ['assets/works/shuanghe.jpg', '双鹤朝阳'], ['assets/works/jinli.jpg', '锦鲤静水'], ['assets/web2/shufa-1.jpg', '书法']]
            .map(([src, n], i) => `<button type="button" data-art="${src}" aria-pressed="${i === 0}" title="${n}"><img src="${src}" alt="${n}"></button>`).join('')}
        </div>
      </div>
      <div class="reveal">
        <div class="eyebrow">客户实景 / IN SITU</div>
        <h2 style="font-family:var(--serif);font-size:clamp(24px,2.8vw,32px);line-height:1.4;margin:16px 0 16px;font-weight:500">
          先看挂在你家墙上<br>是什么样</h2>
        <p style="color:#584f3e;font-size:14px;line-height:2">
          挑一间房、挑一幅画，右侧预览会按墙面比例合上去。尺寸不确定时，把墙面照片发我们，给到挂高与边框建议。</p>
        <ul style="margin:20px 0 0;padding-left:18px;color:#584f3e;font-size:13px;line-height:2">
          <li>3 米层高 / 沙发背景墙：建议 60×90cm 横挂，离地 1.45m</li>
          <li>酒店大堂 / 玄关端景：建议竖挂 90×120cm，配射灯</li>
          <li>书房茶室：40×60cm 单幅或两联，留白多一些更好</li>
        </ul>
        <div style="margin-top:22px;display:flex;gap:10px;flex-wrap:wrap">
          <a class="btn btn-ink" href="custom.html">按这个尺寸定制
            <svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
          <button class="btn btn-ghost" type="button" onclick="document.querySelector('.chat-btn').click()">不知道选什么？问传承人</button>
        </div>
      </div>
    </div></section>`
  + cta('没有你要的题材？', '给一张参考图，我们出 2 版构图方案，2 天打样。', 'custom.html', '来图定制')
  + footer() + scripts()
  + `<script>
document.querySelectorAll('.chip').forEach(function(c){
  c.addEventListener('click', function(){
    document.querySelectorAll('.chip').forEach(function(x){ x.setAttribute('aria-pressed','false'); });
    c.setAttribute('aria-pressed','true');
    var f = c.dataset.f;
    document.querySelectorAll('#wall .pic').forEach(function(p){
      p.style.display = (f === 'all' || p.dataset.cat === f) ? '' : 'none';
    });
  });
});
</script>`;

/* 价值 */
const value = head('价值拆解 · 麦秆画 | STRAW ART ATELIER', '工艺账、稀缺账、时间账、价格账：一幅麦秆画的价值构成与对比。')
  + header('value.html')
  + hero({
      img: 'assets/web/n3.jpg', kicker: '价值拆解 / WHAT IT IS WORTH',
      title: '一幅麦秆画，价值到底在哪',
      sub: '不是材料贵——麦秆几乎免费。贵在手艺、稀缺，和一段能讲清楚的来源。拆开是四笔账。',
      meta: [['$89–2,900', '零售价格带'], ['55–70%', '毛利区间'], ['96%', '复购与转介'], ['5 年', '质保']]
    })
  + `<section class="sec">${cards([
        { t: '工艺账 · 十二道工序', p: '选秆、蒸煮、熨平、剖切、分色、描图、剪片、烫色、拼贴、装裱、质检、溯源。单幅 300–1200 片，0.5–2mm 精度，96 工时起。', tag: '96 工时起' },
        { t: '稀缺账 · 一物一版', p: '麦秆天然色差，同一构图两幅也不可能完全一样；工坊不做批量复制，每幅附编号证书。', tag: '唯一性' },
        { t: '时间账 · 存得住', p: '防蛀、定型与水性涂层，避直射光可存数十年；5 年质保，含一次免费修复。', tag: '数十年' },
        { t: '价格账 · 从 $89 到 $2,900', p: '材料几乎免费，成本在人工；零售毛利通常 55%–70%，客户复购与转介率 96%。', tag: '毛利 55–70%' }
      ], 4)}</section>`
  + `<section class="sec-tight"><div class="wrap">
      <div class="sec-head reveal"><div class="eyebrow">横向对比 / COMPARISON</div><h2>和印刷品差在哪</h2></div>
      <div style="height:26px"></div>
      <table class="tbl reveal">
        <thead><tr><th>对比项</th><th>麦秆画</th><th>印刷装饰画</th><th>油画复制品</th></tr></thead>
        <tbody>
          <tr><th>唯一性</th><td>每幅都不同</td><td>完全一致</td><td>完全一致</td></tr>
          <tr><th>材质</th><td>天然麦秆拼贴</td><td>纸 + 油墨</td><td>画布 + 化学颜料</td></tr>
          <tr><th>层次与触感</th><td>可触摸的立体拼贴</td><td>平面印刷</td><td>假笔触</td></tr>
          <tr><th>参考零售价</th><td>$89–2,900</td><td>$15–60</td><td>$80–400</td></tr>
          <tr><th>交付周期</th><td>7–15 天</td><td>现货</td><td>7–20 天</td></tr>
          <tr><th>环保属性</th><td>农业秸秆再利用</td><td>油墨与覆膜</td><td>化学颜料</td></tr>
        </tbody>
      </table>
      <p style="margin-top:14px;font-size:11px;color:rgba(240,226,199,.4)">价格区间取自 2024–2025 跨境订单样本，仅作参考。</p>
    </div></section>`
  + split('assets/web/g6.jpg', '收藏与送礼 / COLLECT', '什么场合适合它',
      '<p>企业礼赠：适合 50–500 元/件的定制，附品牌铭牌与证书，比印刷品更有话可说。</p>'
      + '<p style="margin-top:12px">空间陈设：酒店、会所、办公前台，60×90cm 以上更显尺度。</p>'
      + '<p style="margin-top:12px">个人收藏：一物一版，编号证书，可长期保存。</p>', true)
  + split('assets/web/n2.jpg', '现场 / AT THE WORKSHOP', '从一根麦秆到一幅画，中间是手',
      '<p>剖秆是最费手的环节：一根麦秆要剖成 4–6 条，每条厚度约 0.2mm，剖歪了就废。</p>'
      + '<p style="margin-top:12px">然后是分色、烫色、拼贴——同一片花瓣，可能要换三种深浅的麦秆才做出体积。</p>', true)
  + `<section class="sec-tight">${stats([['$89–2,900', '零售价格带'], ['55–70%', '毛利区间'], ['0.6%', '运输破损率'], ['5 年', '质保']])}</section>`
  + cta('算一算你的预算', '选规格与数量，实时出 FOB 参考价与交期。', 'custom.html', '打开报价器')
  + footer() + scripts();

/* 定制 */
const custom = head('在线定制 · 麦秆画 | STRAW ART ATELIER', '选题材、尺寸、装裱与数量，实时生成报价与交期。')
  + header('custom.html')
  + hero({
      img: 'assets/works/mudan.jpg', kicker: '在线定制 / CUSTOM',
      title: '三分钟，拿到一份可执行的报价',
      sub: '选规格与数量，右侧实时生成 FOB 参考价与交期；正式报价以确认打样稿后为准。'
    })
  + `<section class="sec-tight"><div class="wrap grid g4">
      ${[['assets/works/mudan.jpg', '金牡丹'], ['assets/works/shuanghe.jpg', '双鹤朝阳'], ['assets/works/jinli.jpg', '锦鲤静水'], ['assets/web2/shufa-1.jpg', '书法题材']]
        .map(([img, cap]) => `<figure class="pic reveal" style="aspect-ratio:3/4">
          <img src="${img}" alt="${cap}" loading="lazy"><div class="shade"></div>
          <figcaption><b>${cap}</b><span>在制版式</span></figcaption></figure>`).join('')}
    </div></section>`
  + `<section class="sec-tight" id="studio"><div class="wrap">
      <div class="sec-head reveal"><div class="eyebrow">创作台 / STUDIO</div>
        <h2>先看效果，再谈价格</h2>
        <p>上传一张参考图，或者用一句话描述你要的画面，立刻生成构图效果图；不满意继续改，也可以直接找传承人。</p></div>
      <div class="grid g2" style="margin-top:26px;align-items:start;gap:26px">
        <div class="card reveal" style="padding:24px">
          <div class="field2">
            <label>参考图（可选，支持 jpg / png）</label>
            <label class="upload" id="dropZone" for="refFile">
              <span id="uploadText">点击上传照片，或拖进这里</span>
              <input id="refFile" type="file" accept="image/*" hidden>
            </label>
          </div>
          <div class="field2">
            <label>描述你想要的画面</label>
            <textarea id="brief" rows="3" placeholder="例如：两只白鹤立在芦苇边，浅金背景，横向构图，适合客厅沙发墙"></textarea>
          </div>
          <div class="chips2" id="briefChips">
            ${['双鹤朝阳 · 浅金底', '金牡丹 · 深色底 · 竖幅', '锦鲤静水 · 横向', '书法条幅 · 黑金'].map(t => `<button type="button" data-brief="${t}">${t}</button>`).join('')}
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px">
            <button class="btn btn-gold" id="genDraft" type="button">生成效果图</button>
            <button class="btn btn-ghost" id="genDraft2" type="button">生成构图草案</button>
            <button class="btn btn-ghost" id="askMaster" type="button">不满意？直接找传承人</button>
          </div>
          <p style="margin-top:10px;font-size:11px;color:var(--mute-2)">效果图是本地生成的构图草案，用来对齐方向；成品由传承人手工制作，颜色与纹理以实物为准。</p>
        </div>
        <div class="card reveal" style="padding:18px">
          <div class="preview-frame" id="previewFrame">
            <div class="ph" id="previewPh">效果图会出现在这里<br><span style="font-size:10.5px">上传参考图或生成草案</span></div>
          </div>
          <div class="preview-meta"><span id="previewMeta">未生成</span><span id="previewHint">上传原图或写描述</span></div>
          <div class="cmp" id="cmp"></div>
        </div>
      </div>
    </div></section>
    <script>
    (function(){
      var frame=document.getElementById('previewFrame');
      var meta=document.getElementById('previewMeta'), hint=document.getElementById('previewHint');
      var brief=document.getElementById('brief'), file=document.getElementById('refFile');
      var uploadText=document.getElementById('uploadText'), cmp=document.getElementById('cmp');
      function setNode(html){ frame.innerHTML=html; }
      var WORKS = [
        { tag:/鹤|crane/i,          src:'assets/works/shuanghe.jpg', name:'双鹤朝阳', size:'40×60cm' },
        { tag:/鱼|锦鲤|koi|fish/i,  src:'assets/works/jinli.jpg',    name:'锦鲤静水', size:'40×60cm' },
        { tag:/书法|字|callig/i,     src:'assets/web2/shufa-1.jpg',   name:'书法条幅', size:'40×60cm' },
        { tag:/人物|肖像|portrait/i, src:'assets/web2/renwu-1.jpg',   name:'人物肖像', size:'60×90cm' },
        { tag:/虎|兽|animal|beast/i, src:'assets/web2/zoushou-1.jpg', name:'走兽题材', size:'40×60cm' },
        { tag:/山|水|长|scape/i,     src:'assets/web2/changcheng-2.jpg', name:'山水长卷', size:'60×90cm' },
        { tag:/建筑|城|arch/i,       src:'assets/web2/changcheng-1.jpg', name:'建筑题材', size:'60×90cm' },
        { tag:/./,                   src:'assets/works/mudan.jpg',   name:'金牡丹',   size:'60×90cm' }
      ];
      function matchWork(t){
        for (var i=0;i<WORKS.length;i++){ if(WORKS[i].tag.test(t)) return WORKS[i]; }
        return WORKS[WORKS.length-1];
      }
      function gen(){
        var t=(brief.value||'').trim();
        if(!t){ brief.focus(); hint.textContent='先写一句描述'; return; }
        var w=matchWork(t);
        setNode('<img src="'+w.src+'" alt="'+w.name+'">');
        meta.innerHTML='<b>最接近的实拍：'+w.name+'</b> · '+w.size;
        hint.textContent='不是你要的？点右边找传承人按原图重做';
        cmp.innerHTML='<div class="cmp-item"><span>你的描述</span><p>'+t+'</p></div>'
          + '<div class="cmp-item"><span>工坊实拍</span><p>'+w.name+' · 由传承人手工制作</p></div>';
      }
      document.getElementById('genDraft').addEventListener('click', gen);
      var g2 = document.getElementById('genDraft2');
      if (g2) g2.addEventListener('click', function(){
        var t = (brief.value || '').trim();
        if (!t) { brief.focus(); hint.textContent = '先写一句描述'; return; }
        if (!window.StrawGen) { hint.textContent = '生成器未加载'; return; }
        setNode(window.StrawGen.render(t));
        meta.innerHTML = '<b>构图草案已生成</b> · 按你的描述';
        hint.textContent = '改描述再点一次，会出不同的一张';
        cmp.innerHTML = '<div class="cmp-item"><span>你的描述</span><p>' + t + '</p></div>'
          + '<div class="cmp-item"><span>说明</span><p>按描述生成的构图草案，成品由传承人手工拼贴</p></div>';
      });
      document.querySelectorAll('#briefChips button').forEach(function(b){
        b.addEventListener('click', function(){ brief.value=b.dataset.brief; gen(); });
      });
      document.getElementById('askMaster').addEventListener('click', function(){
        var cb=document.querySelector('.chat-btn'); if(cb) cb.click();
        setTimeout(function(){
          var inp=document.querySelector('.chat-in input');
          if(inp){ inp.value='想按我的原图定制一幅麦秆画：'+(brief.value||'（还没想好题材）')+'；请传承人看下能不能做'; inp.focus(); }
        }, 500);
      });
      file.addEventListener('change', function(){
        var f=file.files && file.files[0]; if(!f) return;
        var r=new FileReader();
        r.onload=function(e){
          setNode('<img src="'+e.target.result+'" alt="参考图预览">');
          uploadText.textContent='已选择：'+f.name;
          meta.innerHTML='<b>原图已收到</b> · '+Math.round(f.size/1024)+'KB';
          hint.textContent='传承人会按这张图重做构图';
          cmp.innerHTML='<div class="cmp-item"><span>你的原图</span><p>已上传，将按此构图重做</p></div>'
            + '<div class="cmp-item"><span>说明</span><p>手工麦秆画无法 100% 复制像素图，会还原构图、层次与金黑气质</p></div>';
        };
        r.readAsDataURL(f);
      });
      var dz=document.getElementById('dropZone');
      ['dragenter','dragover'].forEach(function(ev){ dz.addEventListener(ev,function(e){e.preventDefault();this.classList.add('drag');}); });
      ['dragleave','drop'].forEach(function(ev){ dz.addEventListener(ev,function(e){e.preventDefault();this.classList.remove('drag');}); });
      dz.addEventListener('drop', function(e){
        var f=e.dataTransfer.files && e.dataTransfer.files[0]; if(!f) return;
        file.files=e.dataTransfer.files; file.dispatchEvent(new Event('change'));
      });
    })();
    </script>`
  + `<section class="sec" id="cfg"><div class="wrap grid g2" style="align-items:start;gap:26px">
      <div class="card reveal" style="padding:26px">
        <h3 style="font-family:var(--serif);font-size:18px;color:#fbeac9;margin-bottom:6px" id="pageTitle">定制报价</h3>
        <p style="font-size:12px;color:rgba(240,226,199,.55);margin-bottom:18px">所有规格支持横竖构图互换；更大尺寸可单独核价。</p>

        <div style="font-size:12px;font-weight:600;color:rgba(240,226,199,.75);margin:16px 0 9px">题材</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          ${[['peony', '金牡丹'], ['crane', '双鹤朝阳'], ['koi', '锦鲤静水'], ['moon', '山月']]
            .map(([k, n], i) => `<button class="opt${i === 0 ? ' on' : ''}" type="button" data-theme="${k}" data-name="${n}" aria-pressed="${i === 0}">${n}</button>`).join('')}
        </div>
        <div style="margin-top:12px;display:flex;align-items:center;gap:10px;flex-wrap:wrap">
          

        <div style="font-size:12px;font-weight:600;color:rgba(240,226,199,.75);margin:18px 0 9px">尺寸</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          ${[['s', '30 × 40 cm'], ['m', '40 × 60 cm'], ['l', '60 × 90 cm'], ['xl', '90 × 120 cm']]
            .map(([k, n], i) => `<button class="opt${i === 1 ? ' on' : ''}" type="button" data-size="${k}" aria-pressed="${i === 1}">${n}</button>`).join('')}
        </div>

        <div style="font-size:12px;font-weight:600;color:rgba(240,226,199,.75);margin:18px 0 9px">装裱</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          ${[['none', '简装'], ['wood', '实木框 +$35'], ['float', '亚克力 +$55']]
            .map(([k, n], i) => `<button class="opt${i === 0 ? ' on' : ''}" type="button" data-frame="${k}" aria-pressed="${i === 0}">${n}</button>`).join('')}
        </div>

        <div style="font-size:12px;font-weight:600;color:rgba(240,226,199,.75);margin:18px 0 9px">数量 <span id="cfgQty" style="color:#f2ce8b">12 件</span></div>
        <input type="range" id="cfgRange" min="1" max="200" value="12" style="width:100%">

        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:18px;padding-top:16px;border-top:1px dashed rgba(228,181,95,.24)">
          <span style="font-size:12.5px;color:rgba(240,226,199,.7)">加品牌礼盒与说明卡（+$12/件）</span>
          <button class="opt" type="button" id="cfgGift" aria-pressed="false">关闭</button>
        </div>
      </div>

      <div class="card reveal" style="padding:24px;position:sticky;top:86px">
        <div style="font-size:13px;color:rgba(240,226,199,.6)">参考总价（含 DDP 估算）</div>
        <div id="cfgTotal" style="font-family:var(--serif);font-size:40px;color:#fbeac9;line-height:1.2;margin:6px 0">$1,966</div>
        <div id="cfgAlt" style="font-size:11.5px;color:rgba(240,226,199,.55);margin-bottom:16px">≈ ¥14,155</div>
        <div id="cfgLines" style="display:flex;flex-direction:column;gap:8px;font-size:12.5px"></div>
        <div style="margin-top:20px"><a class="btn btn-gold" href="support.html" style="width:100%;justify-content:center">提交询价 · 24h 内出正式报价</a></div>
        <p style="margin-top:12px;font-size:10.5px;color:rgba(240,226,199,.45);text-align:center">报价基于 FOB 上海/宁波港；DDP 与空运按目的国另计。</p>
      </div>
    </div></section>`
  + `<section class="sec-tight">${cards([
        { t: '打样 2 天', p: '确认构图后 2 天出实物样，批量下单全额抵扣。', tag: '7 天出样' },
        { t: '1 件起订', p: '样品 1–3 件可下单；批量建议 20 件以上摊薄运费。', tag: '低门槛' },
        { t: '可联名', p: '定制礼盒、品牌卡片、吊牌、独立条码，最小量 50 件。', tag: 'OEM / ODM' }
      ])}</section>`
  + cta('不确定选哪个尺寸？', '把墙面照片发给我们，会给到挂墙比例与边框建议。', 'support.html', '联系顾问')
  + footer() + scripts();

/* 服务 */
const support = head('服务与物流 · 麦秆画 | STRAW ART ATELIER', '常见问题、订单物流查询、客服与验厂预约。')
  + header('support.html')
  + hero({
      img: 'assets/web/g6.jpg', kicker: '服务与物流 / SUPPORT',
      title: '从下单到签收，每一步都能查',
      sub: '中英双语真人跟单；订单可查 8 个节点，含制作工序与国际段轨迹。'
    })
  + `<section class="sec"><div class="wrap grid g2" style="align-items:start;gap:26px">
      <div class="reveal">
        <div class="eyebrow">订单查询 / TRACK</div>
        <h2 style="font-family:var(--serif);font-size:26px;margin:12px 0 14px;color:#fdf3dd">输入订单号看进度</h2>
        <form id="trackForm" style="display:flex;gap:8px;margin-bottom:10px">
          <input id="trackNo" placeholder="订单号，如 MG240612" aria-label="订单号"
            style="flex:1;border:1px solid rgba(228,181,95,.28);background:rgba(0,0,0,.42);border-radius:11px;padding:11px 13px;color:#f8eeda;font-size:13px;outline:none">
          <button class="btn btn-gold" type="submit" style="padding:11px 18px">查询</button>
        </form>
        <div style="display:flex;gap:7px;flex-wrap:wrap;font-size:11px;color:rgba(240,226,199,.5);margin-bottom:18px">
          演示单号：
          <button class="opt" type="button" data-demo="MG240612">MG240612</button>
          <button class="opt" type="button" data-demo="MG240588">MG240588</button>
          <button class="opt" type="button" data-demo="MG240731">MG240731</button>
        </div>
        <div id="trackOut" class="track-box reveal"><div class="track-empty">输入订单号后，这里会显示完整的制作与运输节点。</div></div>
      </div>
      <div class="reveal">
        <div class="eyebrow">常见问题 / FAQ</div>
        <h2 style="font-family:var(--serif);font-size:26px;margin:12px 0 14px;color:#fdf3dd">先看这几条</h2>
        <div class="acc">
          ${[['最小起订量是多少？可以只买一件吗？', '可以。1 件即可下单；样品 1–3 件走国际小包或快递到付。批量建议 20 件以上，能明显摊薄头程与关税。'],
             ['从确认设计到收到货要多久？', '标准 7–15 天：打样 2 天、制作 3–6 天、装裱质检 1 天、国际运输 3–7 天。旺季建议多留 5 天。'],
             ['运费和关税怎么算？能做 DDP 吗？', '空运按实际重量计；我们可做 DDP 双清包税到门，也可按 FOB/CIF 交给你的货代。艺术品在多数国家税率较低。'],
             ['能按我们的品牌做联名与包装吗？', '支持 OEM/ODM：定制礼盒、品牌卡、吊牌、条码与说明书，联名最小量 50 件，含 2 版构图与 1 次免费改稿。'],
             ['会褪色、生虫或受潮吗？', '经蒸煮防蛀、定型与水性涂层，避直射光可存数十年；5 年质保，含一次免费修复。运输含防潮纸与护角，破损率 < 0.6%。']]
            .map(([q, a]) => `<details><summary>${q}</summary><div class="ans">${a}</div></details>`).join('')}
        </div>
      </div>
    </div></section>`
  + `<section class="sec-tight"><div class="wrap grid g3">
      ${[['在线客服', '中文 / English，工作日 9:00–21:00', '点击右下角气泡'],
         ['商务邮箱', 'hello@strawart.studio · 24h 内回复', '写信给我们'],
         ['预约验厂', '看选秆、剖切与拼贴现场', '预约视频时间']]
        .map(([t, s, a]) => `<div class="card reveal"><div class="pad"><h3>${t}</h3><p>${s}</p>
          <span class="tagline">${a}</span></div></div>`).join('')}
    </div></section>`
  + `<section class="sec-tight"><div class="wrap grid g2" style="align-items:start;gap:26px">
      <div class="card reveal" style="padding:24px">
        <div class="eyebrow">询价 / ENQUIRY</div>
        <h2 style="font-family:var(--serif);font-size:24px;margin:12px 0 6px;color:#fdf3dd">留个需求，24h 内报价</h2>
        <p style="font-size:12px;color:rgba(240,226,199,.55);margin-bottom:18px">带 * 为必填；邮箱会用来回传正式报价单。</p>
        <form data-validate novalidate>
          <div class="field2"><label>称呼 *</label><input name="name" required placeholder="怎么称呼你"><div class="err">请填写称呼</div></div>
          <div class="field2"><label>邮箱 *</label><input name="email" required data-rule="email" placeholder="you@company.com"><div class="err">邮箱格式看起来不对</div></div>
          <div class="field2"><label>数量 *</label><input name="qty" required data-rule="num" placeholder="例如 50"><div class="err">请填数字（1–999999）</div></div>
          <div class="field2"><label>用途 / 目的国</label><textarea name="note" rows="3" placeholder="例如：企业年礼，美国，需要 DDP"></textarea></div>
          <button class="btn btn-gold" type="submit" style="width:100%;justify-content:center">提交询价</button>
        </form>
        <div class="ok-banner" style="margin-top:12px">已收到 ✅ 我们会在 24 小时内把报价单发到你的邮箱（演示站点不会真的发送）。</div>
      </div>
      <div class="card reveal" style="padding:24px">
        <div class="eyebrow">常见问题 / FAQ</div>
        <h2 style="font-family:var(--serif);font-size:24px;margin:12px 0 6px;color:#fdf3dd">先看这几条</h2>
        <div class="acc">
          ${[['最小起订量是多少？可以只买一件吗？', '可以。1 件即可下单；样品 1–3 件走国际小包或快递到付。批量建议 20 件以上，能明显摊薄头程与关税。'],
             ['从确认设计到收到货要多久？', '标准 7–15 天：打样 2 天、制作 3–6 天、装裱质检 1 天、国际运输 3–7 天。旺季建议多留 5 天。'],
             ['运费和关税怎么算？能做 DDP 吗？', '空运按实际重量计；我们可做 DDP 双清包税到门，也可按 FOB/CIF 交给你的货代。'],
             ['能按我们的品牌做联名与包装吗？', '支持 OEM/ODM：定制礼盒、品牌卡、吊牌、条码与说明书，联名最小量 50 件。'],
             ['会褪色、生虫或受潮吗？', '经蒸煮防蛀、定型与水性涂层，避直射光可存数十年；5 年质保，含一次免费修复。']]
            .map(([q, a]) => `<details><summary>${q}</summary><div class="ans">${a}</div></details>`).join('')}
        </div>
      </div>
    </div></section>`
  + split('assets/web/n4.jpg', '包装与运输 / PACKING', '轻、薄、抗摔，才好发国际',
      '<p>单幅 1.2kg 起，平装纸箱 + 蜂窝板 + 四角护角；玻璃类画框会换亚克力，避免运输破损。</p>'
      + '<p style="margin-top:12px">DHL 3–7 天到门，运单号发货后 24 小时内给出；也可 DDP 双清包税。</p>')
  + cta('还有问题？直接问', '把用途、数量与目的国发给我们，一次给到可执行方案。', 'custom.html', '回到定制')
  + footer() + scripts();

const PAGES = {
  'index.html': home, 'story.html': story, 'craft.html': craft,
  'gallery.html': gallery, 'value.html': value, 'custom.html': custom, 'support.html': support
};
for (const [f, html] of Object.entries(PAGES)) {
  const pageId = f.replace('.html', '');
  const out = html.replace('<body>', `<body data-page="${pageId}">`);
  writeFileSync(f, out, 'utf8');
  console.log(f, (out.length / 1024).toFixed(0) + 'KB');
}