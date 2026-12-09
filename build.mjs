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
    <a class="pill-btn dark" href="custom.html">随心定制</a>
    <button class="burger" type="button" aria-label="菜单"><i></i><i></i><i></i></button>
  </div>
</div></header>`;
}

function hero(p) {
  return `<section class="page-hero">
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
    <div><h4>服务</h4><a href="custom.html">随心定制</a><a href="value.html">价值拆解</a><a href="support.html">物流与售后</a><a href="support.html#faq">常见问题</a></div>
    <div><h4>交付</h4><span>DHL / UPS 国际快递</span><span>DDP 双清包税</span><span>FOB 上海 / 宁波</span><span>30% 定金 + 70% 见提单</span></div>
  </div>
  <div class="ftr-btm"><span>© 2025 STRAW ART ATELIER · 非遗麦秆画跨境定制（演示站点）</span><span><a href="api.html" style="color:inherit">开放接口 / API</a> · 素材仅作演示 · 商用请替换实拍</span></div>
</div></footer>`;
}

function scripts(extra) {
  return `<button class="chat-btn" type="button" aria-label="在线客服">
  <svg viewBox="0 0 24 24"><path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9 9 0 0 1-3.6-.7L3 21l1.9-4.6A8.4 8.4 0 1 1 21 11.5z"/></svg>
</button>
<div class="chat-panel">
  <div class="chat-hd"><div><b>麦秆画 · 工艺顾问 阿禾</b><small>在线 · 平均 42 秒回复</small></div>
    <button class="chat-x" type="button" aria-label="关闭" style="margin-left:auto;background:none;border:0;color:#c9b48c;font-size:20px;cursor:pointer">×</button></div>
  <div class="chat-bd"></div>
  <div class="chat-quick"><a href="custom.html#bespoke">我要定制一幅画</a><a href="custom.html#bespoke">网页没有的题材能做吗</a></div>
  <form class="chat-in"><input placeholder="输入问题，如：起订量 / 交期 / 运费" aria-label="输入消息">
    <button type="submit" aria-label="发送"><svg viewBox="0 0 24 24" style="width:16px;height:16px;stroke:#1b1308;fill:none;stroke-width:2"><path d="M4 12l16-8-6 16-2.4-6.2z"/></svg></button></form>
</div>
<script src="assets/languages.js"></script>
<script src="assets/i18n-extra.js"></script>
<script src="assets/mt.js"></script>
<script src="assets/genart.js"></script>
<script src="assets/site.js"></script>
<script src="assets/site-extra.js"></script>
<script src="assets/auth.js"></script>${(extra || []).map(s => `\n<script src="${s}"></script>`).join('')}
</body></html>`;
}

/* ================= 页面 ================= */

/* 首页 */
/* 首页：传承人 + 长卷素材 */
const MAKERS = [
  {
    name: '王砚秋', role: '花鸟 · 人物', years: '26 年', img: 'assets/works/mudan.jpg', alt: '王砚秋代表作 金牡丹',
    bio: '从牡丹花头到人物眼神，最擅长把麦秆剖到 0.2mm 再叠三次；一幅人物常要 96 工时以上。',
    quote: '一瓣花要换三种深浅的秆，急不得。'
  },
  {
    name: '李守拙', role: '双鹤 · 走兽', years: '31 年', img: 'assets/works/shuanghe.jpg', alt: '李守拙代表作 双鹤朝阳',
    bio: '专攻鹤与虎，靠排列疏密做出风动与毛流；芦苇只用三种色阶，却要看出风的方向。',
    quote: '先看它怎么动，再决定秆怎么贴。'
  },
  {
    name: '陈玉兰', role: '山水 · 城门', years: '22 年', img: 'assets/web/n2.jpg', alt: '陈玉兰代表作 永宁门',
    bio: '山水与城门，砖缝、斗拱与云气都用短条一点点拼出来；远近全靠色阶拉开。',
    quote: '留白不是空，是让画呼吸。'
  },
  {
    name: '赵德海', role: '书法 · 题跋', years: '28 年', img: 'assets/web2/shufa-1.jpg', alt: '赵德海代表作 书法题材',
    bio: '把字拆成细条，笔画边缘控制在 0.5mm 内，飞白处留出背板，像刻字一样立体。',
    quote: '字要有骨，麦秆也要有骨。'
  },
  {
    name: '苏秀英', role: '荷塘 · 云气', years: '19 年', img: 'assets/works/lotus-pond.jpg', alt: '苏秀英代表作 荷塘清趣',
    bio: '荷塘、云气与水面，靠色阶拉开远近；同一片叶子，深浅差一点，气就散了。',
    quote: '先把水留出来，再想叶子怎么长。'
  }
];

const HANDSCROLL = [
  ['assets/works/mudan.jpg', '金牡丹'],
  ['assets/works/shuanghe.jpg', '双鹤朝阳'],
  ['assets/works/koi-lotus.jpg', '金鲤莲池'],
  ['assets/works/banana-lady.jpg', '芭蕉仕女'],
  ['assets/works/jade-rabbit.jpg', '玉兔呈祥'],
  ['assets/works/butterfly-peony.jpg', '蝶恋花'],
  ['assets/works/lotus-pond.jpg', '荷塘清趣'],
  ['assets/works/national-peony.jpg', '国色天香'],
  ['assets/works/white-peacock.jpg', '前程似锦'],
  ['assets/works/mountain-dwelling.jpg', '松荫山居']
];

const home = head('麦秆画 · 跨境定制 | STRAW ART ATELIER', '非遗麦秆画跨境定制平台：一件起订、7 天出样、28 国直发。')
  + header('index.html')
  + hero({
      // 全站背景轮播统一由 assets/site-extra.js 的 SLIDES 注入（5 张实拍）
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
  + `<section class="sec makers" id="makers"><div class="wrap">
      <div class="sec-head reveal">
        <div class="eyebrow">传承人 / THE MAKERS</div>
        <h2>手上有功夫的人</h2>
        <p>十二位驻场传承人，各自守着一门题材。左右滑动看书签，点按任意一张，放大读他们的手艺与话。</p>
      </div>
      <div class="maker-strip" id="makerStrip">
        ${MAKERS.map((m, i) => `<button class="maker-card reveal" type="button" data-maker="${i}"
          data-name="${m.name}" data-role="${m.role}" data-years="${m.years}" data-img="${m.img}"
          data-alt="${m.alt}" data-bio="${m.bio}" data-quote="${m.quote}" aria-label="放大 ${m.name}">
          <span class="maker-no">0${i + 1}</span>
          <span class="maker-img"><img src="${m.img}" alt="${m.alt}" loading="lazy"></span>
          <span class="maker-body">
            <b>${m.name}</b>
            <i>${m.role}</i>
            <em>${m.years}</em>
            <q>${m.quote}</q>
          </span>
        </button>`).join('')}
      </div>
      <p class="maker-hint">左右滑动 · 点按放大</p>
    </div></section>`
  + `<div class="maker-modal" id="makerModal" aria-hidden="true">
      <div class="maker-dialog" role="dialog" aria-modal="true" aria-labelledby="makerName">
        <button class="maker-x" type="button" aria-label="关闭">×</button>
        <div class="maker-media"><img id="makerImg" src="" alt=""></div>
        <div class="maker-copy">
          <div class="eyebrow">传承人 / MAKER</div>
          <h3 id="makerName"></h3>
          <div class="maker-meta"><span id="makerRole"></span><span id="makerYears"></span></div>
          <p id="makerBio"></p>
          <blockquote id="makerQuote"></blockquote>
          <a class="btn btn-gold" href="custom.html#bespoke">找这位传承人定制</a>
        </div>
      </div>
    </div>`
  + `<section class="sec"><div class="wrap">
      <div class="sec-head reveal"><div class="eyebrow">精选系列 / FEATURED</div>
        <h2>小批量现货，即刻可发</h2>
        <p>工坊常备三款版式，7 天内出货；也可按你的尺寸、配色与包装重新制作。每幅作品都附渊源与寓意，见作品墙。</p></div>
      <div style="height:34px"></div>
      <div class="grid g3">
        ${[
          {
            img: 'assets/works/mudan.jpg', zh: '金牡丹', en: 'Golden Peony', size: '60 × 90 cm', price: '289', theme: 'peony',
            artist: '王砚秋',
            desc: '以 1,100 片麦秆分 12 级色阶拼出牡丹花头，花瓣由深到浅逐层压叠，最长一片不过 2mm。',
            origin: '牡丹自唐代起被称为「花王」，刘禹锡写「唯有牡丹真国色」；宋代欧阳修《洛阳牡丹记》记录了洛阳赏牡丹的风气。麦秆画以剖开的麦秆分色拼瓣，用秸秆本来的金黄代替颜料。',
            meaning: '花开富贵、圆满盛世。民间常题「花开富贵」，婚庆、乔迁、开业都适合挂牡丹。',
            tags: '花王|富贵|圆满'
          },
          {
            img: 'assets/works/shuanghe.jpg', zh: '双鹤朝阳', en: 'Cranes at Sunrise', size: '40 × 60 cm', price: '189', theme: 'crane',
            artist: '李守拙',
            desc: '双鹤取「贺寿」意，芦苇只用三种色阶，靠排列疏密做出风动感。',
            origin: '鹤在宋代院体画中已是独立题材，宋徽宗《瑞鹤图》描绘汴京宣德门上空的鹤群。鹤被视为仙禽，常与松、云、朝阳组合，寓意「松鹤延年」。',
            meaning: '长寿、高洁、夫妻和鸣。双鹤朝阳多作贺寿礼，朝阳也象征新的开始。',
            tags: '仙禽|长寿|和鸣'
          },
          {
            img: 'assets/works/koi-lotus.jpg', zh: '金鲤莲池', en: 'Golden Carp in a Lotus Pond', size: '60 × 42 cm', price: '189', theme: 'koi',
            artist: '非遗工坊',
            desc: '两条锦鲤游于荷花、荷叶间，黑底衬金鳞；鱼鳞用烫色分深浅，水波以细线勾出。',
            origin: '金鱼与莲花是最常见的吉祥组合：鱼谐音「余」，莲谐音「连」，合起来就是「连年有余」。宋代瓷器上已有鱼藻纹，民间年画把它画成「吉庆有余」。这幅作品以黑底衬金鳞，莲花用浅色麦秆层层叠瓣。',
            meaning: '吉庆有余、连年丰足。取「连年有余」之意，适合挂在餐厅、客厅，也适合作为开业或乔迁礼。',
            tags: '吉庆|有余|莲池'
          }
        ].map((w) => `<div class="card reveal" data-lb="${w.img}" data-title="${w.zh}" data-sub="${w.en}"
            data-artist="${w.artist}" data-theme="${w.theme}" data-size="${w.size}" data-price="$${w.price}"
            data-desc="${w.desc}" data-origin="${w.origin}" data-meaning="${w.meaning}" data-tags="${w.tags}"
            style="display:block;cursor:zoom-in">
            <figure class="pic" style="aspect-ratio:4/5;border:0;border-radius:0">
              <img src="${w.img}" alt="${w.zh} 麦秆画" loading="lazy">
              <div class="shade"></div>
              <figcaption><b>${w.zh}</b><span>${w.en}</span></figcaption>
            </figure>
            <div class="pad" style="display:flex;justify-content:space-between;align-items:center">
              <span style="font-size:12px;color:rgba(240,226,199,.6)">${w.size}</span>
              <span style="font-family:var(--serif);font-size:16px;color:#f2ce8b">$${w.price}</span>
            </div></div>`).join('')}
      </div>
      <p class="feature-hint">点击作品图，直接看作者、渊源与寓意；不跳转。</p>
      <div style="margin-top:22px;display:flex;gap:10px;flex-wrap:wrap;align-items:center">
        <a class="btn btn-ghost" href="gallery.html">看作品与寓意
          <svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
        <a class="read-jump" href="gallery.html#readings">先读三把读画钥匙</a>
      </div>
      <div class="bz-home reveal">
        <div>
          <b>没有你要的题材？</b>
          <span>宠物、婚纱照、全家福、公司 LOGO、城市天际线……网页上没有的，写一句描述或传张图，客服一对一给你出方案。</span>
        </div>
        <a class="btn btn-gold" href="custom.html#bespoke">随心定制 · 找客服
          <svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
      </div>
    </div></section>`
  + `<section class="sec">${cards([
        { t: '非遗手工 · 一物一版', p: '匠人手工剖秆拼贴，麦秆天然色差让两幅画永不重复，天然具备“限量”属性。', tag: '稀缺性' },
        { t: '轻小易运 · 破损率低', p: '单幅 1.2kg 起，可平装纸箱 + 蜂窝板，空运成本可控；标准化包装破损率 < 0.6%。', tag: '跨境友好' },
        { t: '全链路托管 · DDP', p: '报关资料、原产地证、干线、清关与末端派送一站式，可做双清包税到门。', tag: '省心交付' }
      ])}<div style="height:26px"></div>
      <div class="wrap reveal" style="text-align:center"><a class="btn btn-gold" href="value.html">看价值怎么算
        <svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></div></section>`
  + `<section class="sec handscroll" id="handscroll">
      <div class="wrap sec-head reveal">
        <div class="eyebrow">长卷 / HANDSCROLL</div>
        <h2>把作品墙，连成一条可以走的长卷</h2>
        <p>十幅麦秆画首尾相接，像展开一卷手卷；自动缓慢滚动，悬停即可停住细看。</p>
      </div>
      <div class="handscroll-vp">
        <div class="handscroll-track" id="hsTrack">
          ${[...HANDSCROLL, ...HANDSCROLL].map(([img, cap], i) => `<figure class="hs-item"${i >= HANDSCROLL.length ? ' aria-hidden="true"' : ''}>
            <img src="${img}" alt="${cap} 麦秆画" loading="lazy"><figcaption>${cap}</figcaption></figure>`).join('')}
        </div>
      </div>
      <div class="wrap handscroll-ctl">
        <button class="hs-btn" id="hsToggle" type="button">暂停</button>
        <span>自动滚动 · 悬停暂停</span>
      </div>
    </section>`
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
  + cta('网页上没有的题材，才更值得定制', '写一句描述或传一张参考图，客服 48 小时内给构图方案与报价；1 件起订。', 'custom.html#bespoke', '开始随心定制')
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
      ${[['assets/craft/straw-iron.jpg', '烫色与拼贴'], ['assets/web/n4.jpg', '成品细节'], ['assets/web2/zoushou-1.jpg', '装裱前检查']]
        .map(([img, cap], i) => `<figure class="pic reveal" style="aspect-ratio:${i === 0 ? '4/3' : '4/5'}">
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
/* 作品：图、题、材质、渊源、寓意 */
const escAttr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const WORKS = [
  {
    img: 'assets/works/mudan.jpg', zh: '金牡丹', en: 'Golden Peony', size: '60 × 90 cm', price: '289',
    theme: 'peony', cat: 'flower', artist: '王砚秋',
    desc: '以 1,100 片麦秆分 12 级色阶拼出牡丹花头，花瓣由深到浅逐层压叠，最长一片不过 2mm。',
    origin: '牡丹自唐代起被称为「花王」，刘禹锡写「唯有牡丹真国色」；宋代欧阳修《洛阳牡丹记》记录了洛阳赏牡丹的风气。麦秆画以剖开的麦秆分色拼瓣，用秸秆本来的金黄代替颜料。',
    meaning: '花开富贵、圆满盛世。民间常题「花开富贵」，婚庆、乔迁、开业都适合挂牡丹。',
    tags: ['花王', '富贵', '圆满']
  },
  {
    img: 'assets/works/shuanghe.jpg', zh: '双鹤朝阳', en: 'Cranes at Sunrise', size: '40 × 60 cm', price: '189',
    theme: 'crane', cat: 'flower', artist: '李守拙',
    desc: '双鹤取「贺寿」意，芦苇只用三种色阶，靠排列疏密做出风动感。',
    origin: '鹤在宋代院体画中已是独立题材，宋徽宗《瑞鹤图》描绘汴京宣德门上空的鹤群。鹤被视为仙禽，常与松、云、朝阳组合，寓意「松鹤延年」。',
    meaning: '长寿、高洁、夫妻和鸣。双鹤朝阳多作贺寿礼，朝阳也象征新的开始。',
    tags: ['仙禽', '长寿', '和鸣']
  },
  {
    img: 'assets/works/koi-lotus.jpg', zh: '金鲤莲池', en: 'Golden Carp in a Lotus Pond', size: '60 × 42 cm', price: '189',
    theme: 'koi', cat: 'water', artist: '非遗工坊',
    desc: '两条锦鲤游于荷花、荷叶间，黑底衬金鳞；鱼鳞用烫色分深浅，水波以细线勾出。',
    origin: '金鱼与莲花是最常见的吉祥组合：鱼谐音「余」，莲谐音「连」，合起来就是「连年有余」。宋代瓷器上已有鱼藻纹，民间年画把它画成「吉庆有余」。这幅作品以黑底衬金鳞，莲花用浅色麦秆层层叠瓣。',
    meaning: '吉庆有余、连年丰足。取「连年有余」之意，适合挂在餐厅、客厅，也适合作为开业或乔迁礼。',
    tags: ['吉庆', '有余', '莲池']
  },
  {
    img: 'assets/web2/shufa-1.jpg', zh: '书法题材', en: 'Calligraphy', size: '40 × 60 cm', price: '199',
    theme: 'crane', cat: 'calli', artist: '赵德海',
    desc: '以麦秆拼出字口与飞白，笔画边缘要求 0.5mm 内；一幅字约 300 片。',
    origin: '书法是汉字的书写艺术，楷、行、草、隶、篆各有法度。麦秆画把字拆成细条拼贴，笔画边缘要求 0.5mm 内，飞白处留出背板，接近刻字的立体感。',
    meaning: '「文以载道」「字如其人」。书法题材适合题写家训、企业理念或一句祝福，把想说的话变成可以挂起来的家风。',
    tags: ['法度', '飞白', '文心']
  },
  {
    img: 'assets/works/banana-lady.jpg', zh: '芭蕉仕女', en: 'Lady under Banana Leaves', size: '60 × 110 cm', price: '299',
    theme: 'portrait', cat: 'figure', artist: '非遗工坊',
    desc: '仕女立于芭蕉叶下，衣纹与叶脉以细条分层叠贴；右上题「芭蕉仕女」并落款。',
    origin: '仕女画在唐代成熟，周昉、张萱笔下的人物丰腴雍容；宋代以后更重神情与衣纹。芭蕉在庭院中常与仕女同框，雨打芭蕉也是诗词里的经典意象。麦秆画把发丝、衣褶剖成细条，层层叠贴。',
    meaning: '东方女性之美、清雅与家宅安宁。芭蕉取其「舒展、长青」，适合书房、茶室与卧室。',
    tags: ['仕女', '芭蕉', '清雅']
  },
  {
    img: 'assets/web2/zoushou-1.jpg', zh: '走兽题材', en: 'Animal', size: '40 × 60 cm', price: '219',
    theme: 'koi', cat: 'beast', artist: '李守拙',
    desc: '虎纹靠烫色深浅做出毛流方向，局部用细条拼出胡须。',
    origin: '虎在民间被视为「百兽之王」，虎符、虎头鞋、镇宅虎都承载护佑之意；十二生肖中的虎，又代表勇猛与行动力。麦秆画用烫色深浅做出毛流方向。',
    meaning: '镇宅、驱邪、纳吉。适合生肖礼、书房与门厅，也适合送给正在创业或远行的人。',
    tags: ['镇宅', '勇毅', '生肖']
  },
  {
    img: 'assets/works/jade-rabbit.jpg', zh: '玉兔呈祥', en: 'Jade Rabbits Bring Auspiciousness', size: '40 × 60 cm', price: '219',
    theme: 'moon', cat: 'beast', artist: '非遗工坊',
    desc: '两只玉兔栖于花树下，蕉叶与蝴蝶相映；毛流靠烫色深浅做出方向。',
    origin: '兔在十二生肖中排第四，民间视为温和、机敏的瑞兽；玉兔捣药的传说把它和月亮、中秋与长寿连在一起。麦秆画以短条拼出皮毛，局部细条做胡须。',
    meaning: '玉兔呈祥、家庭和睦、中秋团圆。适合生肖礼、中秋礼与乔迁。',
    tags: ['玉兔', '团圆', '中秋']
  },
  {
    img: 'assets/web2/changcheng-2.jpg', zh: '山水题材', en: 'Landscape', size: '60 × 90 cm', price: '289',
    theme: 'moon', cat: 'land', artist: '苏秀英',
    desc: '山体以大色块打底，再叠细条做皴法，云气留白。',
    origin: '山水画在五代、北宋走向成熟，荆浩、董源等以「皴法」表现山石质感；宋人讲「可游可居」，看画如在山中行走。麦秆画叠细条做皴，云气处留白。',
    meaning: '胸襟、卧游、宁静致远。适合客厅与茶室，让一面墙有了远近与呼吸。',
    tags: ['卧游', '皴法', '胸襟']
  },
  {
    img: 'assets/web/n2.jpg', zh: '永宁门', en: 'Yongning Gate', size: '40 × 53 cm', price: '239',
    theme: 'moon', cat: 'land', artist: '非遗工坊',
    desc: '西安永宁门城楼与城墙，砖缝、斗拱与灯笼用不同色阶的秆片拼出；夜色留黑。',
    origin: '永宁门是西安城墙南门，始建于隋，明代扩建；「永宁」取永远安宁之意。麦秆画用短条拼砖缝与斗拱，把一座城门压缩进画面。',
    meaning: '家国安宁、守望与归途。适合书房、企业空间，也适合送给远行的人。',
    tags: ['城门', '守望', '安宁']
  },
  {
    img: 'assets/works/butterfly-peony.jpg', zh: '蝶恋花', en: 'Butterflies and Peonies', size: '40 × 56 cm', price: '199',
    theme: 'peony', cat: 'flower', artist: '非遗工坊',
    desc: '紫白牡丹与蝴蝶，左侧题「花开富贵」；花瓣用卷曲秆片做出立体起伏。',
    origin: '牡丹与芍药并称「花中二绝」，唐代宫廷与民间都爱簪花、赏花；蝴蝶在花间，是「蝶恋花」的经典构图。麦秆画以染色秆片卷出花瓣的起伏，蝶翅用极细的条拼出纹理。',
    meaning: '花开富贵、蝶恋花；「蝶」与「耋」同音，也祝长寿。适合婚庆、长辈寿礼与客厅。',
    tags: ['牡丹', '蝴蝶', '长寿']
  },
  {
    img: 'assets/works/lotus-pond.jpg', zh: '荷塘清趣', en: 'Lotus Pond in Summer', size: '60 × 55 cm', price: '219',
    theme: 'crane', cat: 'flower', artist: '非遗工坊',
    desc: '荷叶、白莲与粉荷，蜻蜓停在荷梗，水面有游鱼；右侧题「夏荷」。',
    origin: '荷塘与蜻蜓是花鸟画的经典小景。荷花「出淤泥而不染」，在文人画里象征高洁；蜻蜓点水，让静景有了动静。麦秆画用深浅秆片叠出荷叶的翻卷与水光。',
    meaning: '清雅、高洁、和合。适合茶室、书房，也适合送给喜欢安静的人。',
    tags: ['清雅', '高洁', '和合']
  },
  {
    img: 'assets/works/national-peony.jpg', zh: '国色天香', en: 'National Beauty', size: '45 × 50 cm', price: '239',
    theme: 'peony', cat: 'flower', artist: '非遗工坊',
    desc: '盛开的牡丹与飞蝶，右上题「国色天香」；花瓣以深浅秆片压叠。',
    origin: '牡丹自唐代起被称为「花王」，刘禹锡写「唯有牡丹真国色」；宋代欧阳修《洛阳牡丹记》记录了洛阳赏牡丹的风气。麦秆画以剖开的麦秆分色拼瓣，用秸秆本来的金黄代替颜料。',
    meaning: '国色天香、富贵圆满。适合婚庆、乔迁、开业与长辈寿礼。',
    tags: ['国色', '牡丹', '富贵']
  },
  {
    img: 'assets/works/white-peacock.jpg', zh: '前程似锦', en: 'A Bright Future', size: '50 × 50 cm', price: '259',
    theme: 'crane', cat: 'beast', artist: '非遗工坊',
    desc: '两只白孔雀立于木桩，尾羽层叠；羽眼用深浅秆片拼出，背景留黑。',
    origin: '孔雀在民间被视为「文禽」，羽尾华美，象征文明与吉祥；「前程似锦」是常见的祝词。麦秆画把孔雀尾羽的「眼斑」用不同色阶的秆片一片片拼出。',
    meaning: '前程似锦、吉祥如意。适合送给考生、创业者，或作为企业礼。',
    tags: ['孔雀', '前程', '吉祥']
  },
  {
    img: 'assets/works/peacock-blue.jpg', zh: '清雅纳锦', en: 'Elegant Brocade', size: '40 × 40 cm', price: '239',
    theme: 'crane', cat: 'beast', artist: '非遗工坊',
    desc: '蓝绿羽孔雀立于山石，旁有蓝牡丹与金褐枝叶；左侧题「前程似锦」。',
    origin: '孔雀在民间被视为「文禽」，羽尾华美，象征文明与吉祥。蓝绿色羽毛在麦秆染色里最难稳定，要先分色、再逐片拼贴，才能让尾屏有层次。',
    meaning: '清雅纳锦、前程似锦。适合书房、客厅，也适合作为升迁与毕业礼。',
    tags: ['孔雀', '清雅', '前程']
  },
  {
    img: 'assets/works/peacock-gold.jpg', zh: '金羽呈祥', en: 'Golden Peacock', size: '40 × 48 cm', price: '239',
    theme: 'crane', cat: 'beast', artist: '非遗工坊',
    desc: '金黄孔雀立于梅枝竹影间，右侧题「锦绣前程」；羽片以烫色分出深浅。',
    origin: '孔雀在民间被视为「文禽」，羽尾华美，象征文明与吉祥；金色麦秆经烫色后会出现深浅不一的金属光泽，正好表现羽毛的层叠。',
    meaning: '金羽呈祥、锦绣前程。适合升迁、开业与毕业礼。',
    tags: ['孔雀', '金羽', '吉祥']
  },
  {
    img: 'assets/works/mountain-dwelling.jpg', zh: '松荫山居', en: 'Mountain Dwelling under Pines', size: '40 × 56 cm', price: '259',
    theme: 'moon', cat: 'land', artist: '非遗工坊',
    desc: '松枝掩映下，茅屋内一人伏案，屋外山石嶙峋；屋顶与松针用不同色阶的秆片拼出。',
    origin: '茅屋、松荫与山居是文人画常见的题材，陶渊明「采菊东篱下」、王维的辋川别业都把归隐写成一种理想。麦秆画以短条拼出屋顶与松针，用留白做云气。',
    meaning: '归隐、安宁、松鹤延年。适合书房、茶室与客厅，让一面墙安静下来。',
    tags: ['山居', '松荫', '归隐']
  }
];

const READ_KEYS = [
  {
    k: '谐音 / PUNS', t: '谐音：画里的声音',
    p: '鱼与「余」同音，所以画鱼是「年年有余」；蝙蝠与「福」同音，瓶子与「平」同音。中国人把祝福藏进发音里，画是看得见的吉祥话。'
  },
  {
    k: '象征 / SYMBOLS', t: '象征：一物一品格',
    p: '牡丹是花王，象征富贵；鹤是仙禽，象征长寿；松四季常青，象征坚韧；虎镇宅，象征勇毅。读懂物，就读懂了人的愿望。'
  },
  {
    k: '留白 / NEGATIVE SPACE', t: '留白：空不是没有',
    p: '山水画里的空白可以是云、是水、是雾，也给看画的人留出呼吸与想象。麦秆画不贴满整块板，背板的颜色也在参与构图。'
  }
];

const REVIEWS = [
  {
    q: '挂在书房，客人总问画里是谁。客服把「芭蕉长青、家宅安宁」讲清楚，送礼时特别有话说。',
    name: '林女士', place: '上海', work: '芭蕉仕女', mean: '清雅 · 长青 · 家宅安宁', initial: 'L'
  },
  {
    q: '餐厅挂《金鲤莲池》，客服解释「鱼=余」的谐音后，客人都爱听这个故事。',
    name: 'Daniel R.', place: '纽约', work: '金鲤莲池', mean: '连年有余 · 吉庆', initial: 'D'
  },
  {
    q: '奶奶八十大寿，选了《玉兔呈祥》和《寿菊》，团圆长寿的寓意比保健品有心。',
    name: '王先生', place: '杭州', work: '玉兔呈祥', mean: '团圆 · 长寿', initial: 'W'
  },
  {
    q: '公司前台挂《永宁门》，「永宁」两个字客户一看就懂；麦秆的质感比印刷画高级。',
    name: '陈总', place: '深圳', work: '永宁门', mean: '家国安宁 · 守望', initial: 'C'
  },
  {
    q: '婚礼上用了《蝶恋花》，司仪讲「蝶」与「耋」同音、祝长寿，宾客都鼓掌。',
    name: 'Amy & Leo', place: '新加坡', work: '蝶恋花', mean: '花开富贵 · 长寿', initial: 'A'
  },
  {
    q: '女儿毕业，送《清雅纳锦》，「前程似锦」的题字正合适。',
    name: '周女士', place: '北京', work: '清雅纳锦', mean: '前程似锦 · 清雅', initial: 'Z'
  }
];

const gallery = head('作品墙与寓意 · 麦秆画 | STRAW ART ATELIER', '16 幅麦秆画实拍，逐幅讲解渊源与寓意：牡丹、双鹤、金鲤、仕女、瑞兔、荷花、孔雀、山居与山水。')
  + header('gallery.html')
  + hero({
      img: 'assets/web2/shufa-1.jpg', kicker: '作品墙 / GALLERY',
      title: '十六个题材，十六种中国祝愿',
      sub: '花鸟、山水、书法、人物、走兽、建筑——每一幅都附渊源与寓意。读懂它们，也就读懂了中国人表达祝福的方式。',
      meta: [['16', '幅在制实拍'], ['3', '把读画钥匙'], ['0.2mm', '最细麦秆'], ['96h', '单幅工时起']]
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
        ${WORKS.map((w) => `<figure class="pic reveal" data-cat="${w.cat}"
            data-lb="${w.img}" data-title="${escAttr(w.zh)}" data-sub="${escAttr(w.size)}" data-artist="${escAttr(w.artist)}" data-theme="${w.theme}"
            data-size="${escAttr(w.size)}" data-price="$${w.price}" data-desc="${escAttr(w.desc)}"
            data-origin="${escAttr(w.origin)}" data-meaning="${escAttr(w.meaning)}" data-tags="${escAttr(w.tags.join('|'))}">
          <img src="${w.img}" alt="${escAttr(w.zh + ' · 由' + w.artist + '制作')}" loading="lazy"><div class="shade"></div>
          <figcaption><b>${w.zh}</b><span>${w.artist} 作 · $${w.price}</span></figcaption>
        </figure>`).join('')}
      </div>
      <div class="works-foot">
        <p>标「来源：公开报道 / 图库」的是网络实拍，仅作材质与题材示意；带作品名的是工坊在制版式。点击任意一幅，可读它的渊源与寓意，再进入定制。</p>
        <a class="read-jump" href="#readings">先读三把钥匙
          <svg viewBox="0 0 24 24"><path d="M12 5v14M6 13l6 6 6-6"/></svg></a>
      </div>
    </div></section>`
  + `<section class="sec" id="readings"><div class="wrap">
      <div class="sec-head reveal">
        <div class="eyebrow">文化导读 / HOW TO READ</div>
        <h2>一根麦秆里的中国</h2>
        <p>中国画不靠透视讲故事，而靠谐音、象征与留白。看懂这三点，再读下面的每一幅，会容易得多。</p>
      </div>
      <div class="read-keys">
        ${READ_KEYS.map((x) => `<article class="read-key reveal">
          <div class="rk-k">${x.k}</div>
          <h3>${x.t}</h3>
          <p>${x.p}</p>
        </article>`).join('')}
      </div>
      <div class="read-history reveal">
        <div class="rh-k">麦秆画小史 / A SHORT HISTORY</div>
        <p>麦秆画以小麦秸秆为唯一主材，民间相传始于隋唐，明清时在河南濮阳、广东潮州等地形成工坊传统。蒸煮、剖切、分色、烫色、拼贴，十二道工序把农业废弃物变成可保存数十年的画。麦秆自带蜡质光泽，同一构图也做不出两幅完全一样的作品。</p>
      </div>
      <div class="read-head reveal">
        <div>
          <div class="eyebrow">逐幅细读 / THE COLLECTION</div>
          <h3>每一幅的渊源与寓意</h3>
          <p>点开看它从哪里来、祝愿什么；也可以直接进入定制，把这些寓意换成你的尺寸与配色。</p>
        </div>
        <a class="btn btn-ghost" href="custom.html#bespoke">按你的故事定制
          <svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
      </div>
      <div class="read-index">
        ${WORKS.map((w, i) => `<details class="read-item reveal">
          <summary>
            <span class="ri-num">${String(i + 1).padStart(2, '0')}</span>
            <span class="ri-name"><b>${w.zh}</b><i>${w.en}</i></span>
            <span class="ri-tags">${w.tags.map((t) => `<em>${t}</em>`).join('')}</span>
            <span class="ri-plus" aria-hidden="true"></span>
          </summary>
          <div class="ri-body">
            <p><span>渊源 / ORIGIN</span>${w.origin}</p>
            <p><span>寓意 / MEANING</span>${w.meaning}</p>
          </div>
        </details>`).join('')}
      </div>
    </div></section>`
  + `<section class="sec" id="reviews"><div class="wrap">
      <div class="sec-head reveal">
        <div class="eyebrow">买家评价 / BUYER STORIES</div>
        <h2>他们把画挂上墙之后</h2>
        <p>来自不同国家与城市的买家，讲述为什么选这一幅，以及画里的寓意如何被读懂。</p>
      </div>
      <div class="review-top reveal">
        <div class="review-score"><b>4.9</b><span>★★★★★</span><small>来自 216 条演示评价</small></div>
        <p>尺寸、装裱、跨境物流与「画里的意思」，是买家问得最多的四件事；这些评价按作品归类，方便你对照着读。</p>
      </div>
      <div class="review-grid">
        ${REVIEWS.map((r) => `<article class="review-card reveal">
          <div class="review-stars" aria-label="5 星">★★★★★</div>
          <p class="review-quote">${r.q}</p>
          <div class="review-foot">
            <span class="review-avatar" aria-hidden="true">${r.initial}</span>
            <div><b>${r.name}</b><span>${r.place} · 购《${r.work}》</span></div>
            <em>已购</em>
          </div>
          <div class="review-meaning"><b>${r.work}</b><em>${r.mean}</em></div>
        </article>`).join('')}
      </div>
      <p class="review-note">演示评价，仅用于展示版式；正式上线请替换为真实买家评价。</p>
    </div></section>`
  + `<section class="sec" id="scene"><div class="wrap">
      <div class="sec-head reveal" style="max-width:780px;margin-bottom:20px">
        <div class="eyebrow">上传预览 / YOUR IMAGE, ON YOUR WALL</div>
        <h2 style="margin-top:12px">把你的图，直接挂到墙上看看</h2>
        <p>不局限于站内几幅示例：上传照片、草图或设计稿，选一间房，立刻看比例与挂高。图片只在本机浏览器预览，不会上传服务器。</p>
      </div>
      <div class="stage-steps reveal">
        <span><b>01</b>选房间</span>
        <span><b>02</b>上传你的图</span>
        <span><b>03</b>看挂墙效果</span>
      </div>
      <div class="grid g2 stage-grid" style="align-items:center;gap:42px">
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
          <label class="stage-upload" id="stageUpload" for="stageFile">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/></svg>
            <span><b>上传你的图</b><small>照片 / 草图 / 设计稿，JPG / PNG，最大 8MB</small></span>
            <input id="stageFile" type="file" accept="image/*" hidden>
          </label>
          <div class="stage-actions">
            <button type="button" class="btn btn-ghost" id="stageReset">恢复示例</button>
            <a class="btn btn-ink" href="custom.html#bespoke">按这张图定制
              <svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
          </div>
          <p class="stage-note" id="stageNote">示例：金牡丹 · 上传后会按墙面比例合上去</p>
        </div>
        <div class="reveal">
          <div class="eyebrow">为什么先看效果 / WHY PREVIEW</div>
          <h3 class="stage-h3">尺寸不确定，先看墙上的比例</h3>
          <p class="stage-p">不用先决定买多大。上传你的图，换 5 种房间，看它和沙发、床、玄关的比例，再决定尺寸与边框。</p>
          <ul class="stage-list">
            <li>3 米层高 / 沙发背景墙：60×90cm 横挂，离地 1.45m</li>
            <li>酒店大堂 / 玄关端景：90×120cm 竖挂，配射灯</li>
            <li>书房茶室：40×60cm 单幅或两联，留白多一些</li>
            <li>只有墙面照片？发客服，我们帮你估挂高与边框</li>
          </ul>
          <div style="margin-top:20px">
            <button class="btn btn-ghost" type="button" onclick="document.querySelector('.chat-btn').click()">把墙面照片发客服</button>
          </div>
        </div>
      </div>
    </div></section>`
  + cta('没有你要的题材？', '任何画面都能先问一句「能不能做」；写描述或传图，客服 24 小时内回方案。', 'custom.html#bespoke', '随心定制')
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
</script>`
  + footer() + scripts();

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
  + split('assets/craft/workshop-scene.jpg', '现场 / AT THE WORKSHOP', '从一根麦秆到一幅画，中间是手',
      '<p>剖秆是最费手的环节：一根麦秆要剖成 4–6 条，每条厚度约 0.2mm，剖歪了就废。</p>'
      + '<p style="margin-top:12px">然后是分色、烫色、拼贴——同一片花瓣，可能要换三种深浅的麦秆才做出体积。</p>', true)
  + `<section class="sec-tight">${stats([['$89–2,900', '零售价格带'], ['55–70%', '毛利区间'], ['0.6%', '运输破损率'], ['5 年', '质保']])}</section>`
  + cta('算一算你的预算', '尺寸、装裱、数量自由填，实时出 FOB 参考价；要网页上没有的题材也能直接问客服。', 'custom.html#bespoke', '打开定制工作台')
  + footer() + scripts();

/* 随心定制 */
const INSPIRE = [
  ['宠物肖像', '把我家宠物画成麦秆肖像，浅色留白背景，突出毛发层次'],
  ['婚纱照', '按我们的婚纱照做一幅麦秆画，横向，金色调，作为婚礼纪念'],
  ['全家福', '把全家福做成麦秆拼贴，人物写实，背景简化成暖金色'],
  ['公司 LOGO', '把品牌 LOGO 做成麦秆画，黑金配色，用于前台形象墙'],
  ['城市天际线', '画我所在城市的天际线，横向长卷，夜景金色灯光'],
  ['家族图腾', '按家族图腾与姓氏做一幅麦秆画，适合挂在厅堂'],
  ['山水长卷', '山水长卷，横向，留白多一些，偏宋画气质'],
  ['书法题字', '书法条幅，黑金，题「宁静致远」四字，竖幅'],
  ['花鸟', '一枝牡丹与两只雀鸟，浅金底，竖幅'],
  ['宗教题材', '按寺院提供的佛像线稿做麦秆画，庄严金色，竖幅'],
  ['体育主题', '把球衣与球场做成麦秆画，送球迷朋友，横向'],
  ['抽象几何', '现代抽象几何构图，金与黑，适合极简客厅']
];

const THEME_PRESETS = {
  peony: '金牡丹，深色底，竖幅，适合玄关',
  crane: '双鹤朝阳，浅金底，横向，适合客厅沙发墙',
  koi: '金鲤莲池，黑底金色，横向，莲花与金鱼',
  moon: '山月，冷金色，竖幅，安静留白',
  portrait: '按这张照片画人物肖像，写实麦秆拼贴',
  calligraphy: '书法条幅，黑金，竖幅',
  city: '城市天际线，横向长卷，夜景金色灯光',
  pet: '把宠物画成麦秆肖像，浅色留白背景'
};

const custom = head('随心定制 · 麦秆画 | STRAW ART ATELIER', '不限于网页款式：任意题材、任意尺寸，上传参考图，客服一对一帮你把想法做成麦秆画。')
  + header('custom.html')
  + hero({
      img: 'assets/bg/bg-05-custom.jpg',
      kicker: '随心定制 / BESPOKE',
      title: '想画什么，就画什么',
      sub: '网页上的款式只是起点。宠物、婚纱照、全家福、公司 LOGO、城市天际线……写一句话或传一张图，客服陪你把想法落成一件手工麦秆画。',
      meta: [['不限', '题材与尺寸'], ['48h', '出构图方案'], ['2 天', '出实物样'], ['1 件', '起订']]
    })
  + `<section class="sec-tight"><div class="wrap">
      <div class="bz-strip-head reveal">
        <div>
          <div class="eyebrow">在制版式 / STARTING POINTS</div>
          <h2>这些只是起点，不是选项</h2>
        </div>
        <p>任何一张都能换题材、换尺寸、换配色、换装裱；也可以完全不用它们，直接说你要什么。</p>
      </div>
      <div class="bz-strip">
        ${[['assets/works/mudan.jpg', '金牡丹'], ['assets/works/shuanghe.jpg', '双鹤朝阳'], ['assets/works/koi-lotus.jpg', '金鲤莲池'],
           ['assets/works/banana-lady.jpg', '芭蕉仕女'], ['assets/web2/shufa-1.jpg', '书法题字'], ['assets/web2/changcheng-2.jpg', '山水长卷']]
          .map(([img, cap]) => `<figure class="bz-strip-item">
            <img src="${img}" alt="${cap}" loading="lazy">
            <figcaption><b>${cap}</b><span>可改题材 / 尺寸 / 配色</span></figcaption></figure>`).join('')}
      </div>
    </div></section>`
  + `<section class="sec" id="bespoke"><div class="wrap">
      <div class="sec-head reveal"><div class="eyebrow">定制工作台 / STUDIO</div>
        <h2>三步，把你的想法交给客服</h2>
        <p>不选套餐、不勾模板。写清楚想画什么，剩下的由客服和传承人一起给你方案。</p></div>

      <div class="bz-wrap">
        <div class="bz-form" id="bzForm">
          <div class="bz-step reveal">
            <div class="bz-step-h"><b>01</b><div><h3>想画什么</h3><p>不用在例子里挑，任何题材都能做。</p></div></div>
            <div class="field2">
              <label for="bzBrief">描述你要的画面 <em class="bz-req">*</em></label>
              <textarea id="bzBrief" rows="4" placeholder="例如：把我家金毛画成金色麦秆肖像，浅色留白背景，右上角题「阿福」，60×80cm，挂在客厅沙发墙。"></textarea>
              <div class="bz-help">写题材、用途、挂在哪里、想要的气氛都行；越具体，构图越准。</div>
              <div class="bz-note" id="bzThemeNote" hidden></div>
            </div>
            <div class="bz-label">没想好？点一个方向开始，再改成你自己的</div>
            <div class="chips2 bz-chips" id="bzInspire">
              ${INSPIRE.map(([label, text]) => `<button type="button" data-brief="${text}">${label}</button>`).join('')}
            </div>
            <div class="field2" style="margin-top:22px">
              <label>参考图（可选，最多 5 张）</label>
              <label class="upload bz-drop" id="bzDrop" for="bzFiles">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h2l1.2-1.8h4.6L15.5 6h2A2.5 2.5 0 0 1 20 8.5v8A2.5 2.5 0 0 1 17.5 19h-11A2.5 2.5 0 0 1 4 16.5z"/><circle cx="12" cy="12.5" r="3.2"/></svg>
                <span id="bzUploadText">点击上传照片，或把图片拖进来</span>
                <input id="bzFiles" type="file" accept="image/*" multiple hidden>
              </label>
              <div class="bz-thumbs" id="bzThumbs"></div>
              <div class="bz-help">没有图也能做；有图请一起发客服。手工麦秆画会还原构图与气质，不复制像素。</div>
            </div>
          </div>

          <div class="bz-step reveal">
            <div class="bz-step-h"><b>02</b><div><h3>做成什么样</h3><p>先给个大概，客服会按你的墙、预算和用途调整。</p></div></div>
            <div class="bz-grid2">
              <div class="field2">
                <label>尺寸（cm，可任意填）</label>
                <div class="bz-size">
                  <input id="bzW" type="number" min="10" max="300" step="1" value="40" inputmode="numeric" aria-label="宽（厘米）">
                  <span>×</span>
                  <input id="bzH" type="number" min="10" max="300" step="1" value="60" inputmode="numeric" aria-label="高（厘米）">
                  <span>cm</span>
                </div>
                <div class="bz-mini" id="bzSizePresets">
                  <button class="opt" type="button" data-size="30,40">30×40</button>
                  <button class="opt" type="button" data-size="40,60">40×60</button>
                  <button class="opt" type="button" data-size="60,90">60×90</button>
                  <button class="opt" type="button" data-size="90,120">90×120</button>
                  <button class="opt" type="button" data-size="120,180">120×180</button>
                </div>
                <div class="bz-help" id="bzOrient">竖幅 · 0.24 m²</div>
              </div>
              <div class="field2">
                <label for="bzQty">数量</label>
                <div class="bz-qty">
                  <button type="button" data-q="-1" aria-label="减少">−</button>
                  <input id="bzQty" type="number" min="1" max="9999" value="1" inputmode="numeric">
                  <button type="button" data-q="1" aria-label="增加">＋</button>
                </div>
                <div class="bz-mini">
                  <button class="opt" type="button" data-qty="1">1 件</button>
                  <button class="opt" type="button" data-qty="3">3 件</button>
                  <button class="opt" type="button" data-qty="10">10 件</button>
                  <button class="opt" type="button" data-qty="50">50 件</button>
                </div>
                <div class="bz-help">1 件起订；10 件 8% 折扣，50 件 15% 折扣。</div>
              </div>
              <div class="field2">
                <label>装裱</label>
                <div class="bz-chips" data-group="frame">
                  <button class="opt on" type="button" data-frame="none" aria-pressed="true">简装</button>
                  <button class="opt" type="button" data-frame="wood" aria-pressed="false">实木框 +$35</button>
                  <button class="opt" type="button" data-frame="float" aria-pressed="false">亚克力 +$55</button>
                  <button class="opt" type="button" data-frame="scroll" aria-pressed="false">卷轴 +$20</button>
                  <button class="opt" type="button" data-frame="advice" aria-pressed="false">听建议</button>
                </div>
                <div class="bz-help">异形框、双层卡纸、LED 灯箱等可另填在「其他要求」。</div>
              </div>
              <div class="field2">
                <label>风格 / 配色</label>
                <div class="bz-chips" data-group="style">
                  <button class="opt on" type="button" data-style="auto" aria-pressed="true">听建议</button>
                  <button class="opt" type="button" data-style="gold" aria-pressed="false">金底写意</button>
                  <button class="opt" type="button" data-style="black" aria-pressed="false">黑金</button>
                  <button class="opt" type="button" data-style="light" aria-pressed="false">浅色留白</button>
                  <button class="opt" type="button" data-style="real" aria-pressed="false">写实</button>
                  <button class="opt" type="button" data-style="ink" aria-pressed="false">水墨感</button>
                </div>
                <div class="bz-help">也可以直接写：想要更红、更暗、更接近照片。</div>
              </div>
              <div class="field2">
                <label for="bzPersonal">题字 / 落款 / 品牌 LOGO</label>
                <input id="bzPersonal" placeholder="例如：题「福」字，右下角落款；或附品牌名与字体">
              </div>
              <div class="field2">
                <label for="bzBudget">预算（USD）</label>
                <select id="bzBudget">
                  <option value="">不设限，先看方案</option>
                  <option value="200">$200 以内</option>
                  <option value="500">$200 – 500</option>
                  <option value="1500">$500 – 1,500</option>
                  <option value="3000">$1,500 – 3,000</option>
                  <option value="3001">$3,000 以上</option>
                </select>
              </div>
              <div class="field2">
                <label for="bzDue">期望到手时间</label>
                <input id="bzDue" type="date">
              </div>
              <div class="field2">
                <label for="bzUse">用途</label>
                <input id="bzUse" placeholder="自藏 / 送礼 / 酒店 / 企业礼品 / 画廊">
              </div>
              <div class="field2">
                <label for="bzDest">目的地（国家 / 城市）</label>
                <input id="bzDest" placeholder="例如：美国 纽约；影响运费与清关">
              </div>
              <div class="field2 bz-span2">
                <label for="bzNote">其他要求</label>
                <input id="bzNote" placeholder="异形、拼版、特殊包装、指定字体、需要挂墙配件…">
              </div>
            </div>
            <label class="bz-check"><input id="bzCert" type="checkbox" checked> 附编号收藏证书（免费）</label>
          </div>

          <div class="bz-step reveal">
            <div class="bz-step-h"><b>03</b><div><h3>留下联系方式，交给客服</h3><p>生成需求单后，客服会在 24 小时内回构图方案与正式报价。</p></div></div>
            <div class="bz-grid2">
              <div class="field2"><label for="bzName">怎么称呼</label><input id="bzName" placeholder="Amy / 王先生"></div>
              <div class="field2"><label for="bzContact">邮箱或微信 / WhatsApp</label><input id="bzContact" placeholder="you@company.com / 微信 ID"></div>
            </div>
            <div class="bz-submit-row">
              <button class="btn btn-gold" id="bzSubmit" type="button">生成需求单 · 发给客服</button>
              <button class="btn btn-ghost" id="bzReset" type="button">清空重填</button>
            </div>
            <p class="bz-help" style="margin-top:12px">演示站点：需求单只保存在本机浏览器，不会上传服务器；点「发送到在线客服」可直接把需求发进对话。</p>
          </div>
        </div>

        <aside class="bz-summary reveal" id="bzSummary">
          <div class="bz-sum-h">
            <div><div class="eyebrow">需求单 / BRIEF</div><h3>你的定制预览</h3></div>
            <span class="bz-save" id="bzSaveState">草稿自动保存</span>
          </div>
          <div class="bz-preview" id="bzPreview">
            <div class="ph">生成一张构图草案<br><span>会按你的描述改变构图与配色</span></div>
          </div>
          <div class="bz-preview-acts">
            <button class="btn btn-ghost" id="bzDraft" type="button">生成构图草案</button>
            <button class="btn btn-ghost" id="bzRedraw" type="button">换一版</button>
          </div>
          <div class="bz-quote">
            <div class="bz-quote-k">参考价（含 DDP 估算）</div>
            <div class="bz-quote-v" id="bzTotal">$0</div>
            <div class="bz-quote-s" id="bzQuoteSub">按 1 件计</div>
            <div class="bz-lines" id="bzLines"></div>
          </div>
          <div class="bz-acts">
            <button class="btn btn-gold bz-full" id="bzSubmit2" type="button">生成需求单 · 发给客服</button>
            <button class="btn btn-ghost" id="bzCopy" type="button">复制</button>
            <button class="btn btn-ghost" id="bzDownload" type="button">下载 .txt</button>
            <button class="btn btn-ghost" id="bzWhats" type="button">WhatsApp</button>
            <button class="btn btn-ghost" id="bzMail" type="button">邮件</button>
          </div>
          <div class="bz-rows" id="bzRows"></div>
          <div class="bz-mine">
            <div class="bz-mine-h"><b>我的定制单</b><span id="bzMineCount">0</span></div>
            <div class="bz-mine-list" id="bzMineList"><p class="bz-empty">提交后会存在这里，方便下次继续改。</p></div>
          </div>
          <p class="bz-fine">参考价按面积与装裱估算，异形、超大、特殊工艺以客服核价为准。报价基于 FOB 上海/宁波；DDP 按目的国另计。</p>
        </aside>
      </div>
    </div></section>`
  + `<section class="sec" id="concierge"><div class="wrap">
      <div class="sec-head reveal"><div class="eyebrow">客服定制 / CONCIERGE</div>
        <h2>不方便写？直接找客服说</h2>
        <p>把照片、参考链接、语音或手绘草图发过来，客服会替你整理成需求单，再交给传承人出方案。</p></div>
      <div class="bz-chan">
        <a class="bz-chan-card reveal" href="#" data-open-chat="1">
          <div class="bz-chan-ico"><svg viewBox="0 0 24 24"><path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9 9 0 0 1-3.6-.7L3 21l1.9-4.6A8.4 8.4 0 1 1 21 11.5z"/></svg></div>
          <b>在线客服</b><p>中文 / English，工作日 9:00–21:00，平均 42 秒回复。</p><span>点右下角气泡，或从这里打开 →</span>
        </a>
        <a class="bz-chan-card reveal" href="mailto:hello@strawart.studio?subject=%E9%BA%A6%E7%A7%86%E7%94%BB%E9%9A%8F%E5%BF%83%E5%AE%9A%E5%88%B6">
          <div class="bz-chan-ico"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/></svg></div>
          <b>商务邮箱</b><p>hello@strawart.studio · 24 小时内回复，可发大图与品牌资料。</p><span>写信给我们 →</span>
        </a>
        <a class="bz-chan-card reveal" href="#" data-whatsapp="1">
          <div class="bz-chan-ico"><svg viewBox="0 0 24 24"><path d="M20 11.7a8 8 0 0 1-11.8 7L4 20l1.4-4A8 8 0 1 1 20 11.7z"/><path d="M8.6 9.2c.4 2.2 2 3.8 4.2 4.2l1.1-1.1 1.9.8-.5 1.4c-2.9.6-5.9-2.4-6.5-5.3l1.4-.5.8 1.9z"/></svg></div>
          <b>WhatsApp</b><p>把需求单粘贴发给我们，适合海外客户与语音沟通。</p><span>打开 WhatsApp →</span>
        </a>
      </div>
      <div class="bz-promise reveal">
        <b>任何题材都可以先问一句「能不能做」。</b>
        <span>人物、宠物、建筑、宗教、品牌、抽象……不能做的我们会直接说，并给替代方案。首次沟通免费，不收设计费。</span>
      </div>
    </div></section>`
  + `<section class="sec-tight"><div class="wrap">
      <div class="sec-head reveal"><div class="eyebrow">定制流程 / PROCESS</div><h2>从一句话，到一件挂上墙的画</h2></div>
      <div class="bz-flow">
        ${[['01', '沟通', '把想法、照片、用途和预算发给客服，确认能不能做。', '当天'],
           ['02', '构图方案', '传承人出 1–2 版构图与配色，附正式报价。', '48 小时'],
           ['03', '打样', '实物样寄出，可改一版；批量订单打样费全额抵扣。', '2 天'],
           ['04', '制作交付', '手工拼贴、装裱质检、DDP 到门，全程可追踪。', '7–15 天']]
          .map(([n, t, p, tag]) => `<div class="bz-flow-item reveal"><b>${n}</b><h3>${t}</h3><p>${p}</p><span>${tag}</span></div>`).join('')}
      </div>
    </div></section>`
  + `<section class="sec-tight"><div class="wrap grid g2" style="align-items:start;gap:34px">
      <div class="reveal">
        <div class="eyebrow">常见问题 / BESPOKE FAQ</div>
        <h2 style="font-family:var(--serif);font-size:clamp(24px,2.6vw,32px);line-height:1.35;margin:14px 0 16px;color:#fdf3dd">定制前，大家最常问</h2>
        <p style="color:var(--mute);font-size:14px;line-height:1.9">没有找到你的问题？直接把需求发客服，我们会一条条回。</p>
        <button class="btn btn-ghost" type="button" data-open-chat="1" style="margin-top:18px">问客服</button>
      </div>
      <div class="acc reveal">
        ${[['网页上没有的题材，真的能做吗？', '能。麦秆画本质是「拼贴画」，人物、宠物、建筑、品牌 LOGO、抽象几何都可以先出线稿再拼贴；不能做的题材我们会直接说明，并给替代方案。'],
           ['照片能画到多像？', '会还原构图、比例、明暗与主要特征，但麦秆是天然材料，无法 100% 复制照片像素。人物与宠物建议提供正面、光线均匀的高清图。'],
           ['尺寸可以随便定吗？', '10–300cm 范围内可按厘米定制，异形、拼版、超大尺寸单独核价。挂墙比例不确定的话，把墙面照片发客服。'],
           ['需要提供什么？', '一句描述 + 参考图（可选）+ 用途/尺寸/预算/期望时间。没有图也能开始，客服会先和你确认方向。'],
           ['可以先看方案再决定吗？', '可以。首次沟通与构图方向免费；确认后 2 天出实物样，打样费在批量订单中全额抵扣。'],
           ['多人像、LOGO、文字会不会失真？', '文字与 LOGO 会先用矢量线稿校准，再按笔画拼贴；多人像建议放大尺寸，面部细节会更稳。']]
          .map(([q, a]) => `<details><summary>${q}</summary><div class="ans">${a}</div></details>`).join('')}
      </div>
    </div></section>`
  + cta('你的画，不该只有网页上这几种', '把想法、照片或参考链接发给我们，48 小时内给你构图方案与报价。', '#bespoke', '开始随心定制')
  + `<div class="modal bz-modal" id="bzModal" aria-hidden="true">
      <div class="box" role="dialog" aria-modal="true" aria-labelledby="bzModalT">
        <div class="bz-modal-h">
          <div><div class="eyebrow">需求单 / BRIEF</div><h3 id="bzModalT">需求单已生成</h3><p class="hint">复制或下载后发给客服；也可以直接发进右下角的在线对话。</p></div>
          <button class="bz-x" type="button" aria-label="关闭">×</button>
        </div>
        <textarea id="bzBriefText" readonly rows="14" aria-label="定制需求单"></textarea>
        <div class="bz-modal-acts">
          <button class="btn btn-gold" id="bzToChat" type="button">发送到在线客服</button>
          <button class="btn btn-ghost" id="bzModalCopy" type="button">复制</button>
          <button class="btn btn-ghost" id="bzModalDl" type="button">下载</button>
          <a class="btn btn-ghost" id="bzModalWa" href="#" target="_blank" rel="noopener">WhatsApp</a>
          <a class="btn btn-ghost" id="bzModalMail" href="#">邮件</a>
        </div>
      </div>
    </div>`
  + footer() + scripts(['assets/custom.js']);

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
        <form id="inquiryForm" data-validate novalidate>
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