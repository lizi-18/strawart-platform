param([string]$File)
$p = $File
$s = [System.IO.File]::ReadAllText($p, [System.Text.Encoding]::UTF8)
$fail = @()
function Rep($old, $new) {
  if ($script:s.Contains($old)) { $script:s = $script:s.Replace($old, $new) }
  else { $script:fail += $old.Substring(0, [Math]::Min(50, $old.Length)) }
}

# 1) 引入语言包脚本
Rep @'
<script>
/* ============================================================
   国际化 · 中英切换
'@ @'
<script src="assets/i18n-extra.js"></script>
<script>
/* ============================================================
   国际化 · 多语言（中/英/日/韩/西/法）
'@

# 2) 切换控件：按钮 → 下拉
Rep @'
      <button class="lang-btn" type="button" id="langBtn" data-lang-btn data-lang="zh" aria-pressed="false" aria-label="切换语言 / Switch language">
        <b data-k="zh">中</b><b data-k="en">EN</b>
      </button>
'@ @'
      <select class="cur lang-sel" id="langSel" aria-label="Language / 语言">
        <option value="zh">中文</option>
        <option value="en">English</option>
        <option value="ja">日本語</option>
        <option value="ko">한국어</option>
        <option value="es">Español</option>
        <option value="fr">Français</option>
      </select>
'@

# 3) 引擎：词典合并与回退
Rep @'
  var KEYS = {};
  Object.keys(EN).forEach(function(k){ KEYS[norm(k)] = EN[k]; });
'@ @'
  var PACKS = window.LANG_PACKS || {};
  var ENKEYS = {};
  Object.keys(EN).forEach(function(k){ ENKEYS[norm(k)] = EN[k]; });
  var KEYS = {};
  var HTML_LANG = { zh:'zh-CN', en:'en', ja:'ja', ko:'ko', es:'es', fr:'fr' };
  function rebuildKeys(){
    KEYS = {};
    Object.keys(ENKEYS).forEach(function(k){ KEYS[k] = ENKEYS[k]; });
    var pack = (lang !== 'en' && PACKS[lang]) ? PACKS[lang] : null;
    if (pack) {
      Object.keys(pack).forEach(function(k){ KEYS[norm(k)] = pack[k]; });
    }
  }
'@

# 4) t() 支持任意语言 + 回退英文
Rep @'
  function t(zh){
    if (lang !== 'en') return zh;
    return KEYS[norm(zh)] || zh;
  }
'@ @'
  function t(zh){
    if (lang === 'zh') return zh;
    return KEYS[norm(zh)] || zh;
  }
'@

# 5) apply()：切换时重建词典 + 同步下拉 + html lang
Rep @'
    if (next) lang = next;
    document.documentElement.setAttribute('lang', lang === 'en' ? 'en' : 'zh-CN');
'@ @'
    if (next) lang = next;
    rebuildKeys();
    document.documentElement.setAttribute('lang', HTML_LANG[lang] || 'en');
'@
Rep @'
    document.querySelectorAll('[data-lang-btn]').forEach(function(b){
      b.setAttribute('data-lang', lang);
      b.setAttribute('aria-pressed', lang === 'en' ? 'true' : 'false');
    });
'@ @'
    var sel = document.getElementById('langSel');
    if (sel && sel.value !== lang) sel.value = lang;
'@
Rep @'
    document.title = lang === 'en'
      ? 'Straw Art Atelier — heritage straw art, made to order'
      : '麦秆画 · 跨境定制平台 | STRAW ART ATELIER';
'@ @'
    var TITLES = {
      zh: '麦秆画 · 跨境定制平台 | STRAW ART ATELIER',
      en: 'Straw Art Atelier — heritage straw art, made to order',
      ja: '麦わら画アトリエ — 中国の無形文化遺産を、オーダーメイドで',
      ko: '밀짚 그림 아틀리에 — 중국 무형문화유산 맞춤 제작',
      es: 'Straw Art Atelier — arte en paja a medida',
      fr: 'Straw Art Atelier — art de la paille sur mesure'
    };
    document.title = TITLES[lang] || TITLES.en;
'@

# 6) 切换事件：按钮 → 下拉
Rep @'
  const langBtn = document.getElementById('langBtn');
  if(langBtn){
    langBtn.addEventListener('click', function(){
      window.I18N.apply(EN() ? 'zh' : 'en');
    });
  }
'@ @'
  const langSel = document.getElementById('langSel');
  if(langSel){
    langSel.addEventListener('change', function(){
      window.I18N.apply(this.value);
    });
  }
'@

# 7) 客服：多语言意图 + 本地化回复
Rep @'
    const hit = RULES.find(function(r){
      return r.k.some(function(k){ return text.toLowerCase().indexOf(k.toLowerCase()) > -1; });
    });
    botReply(tr(hit ? hit.a : '收到～这个我先记下来。你可以把「用途 + 数量 + 目的国」发我，我能直接给你一版方案；也可以点下方「转人工」把邮箱留下，跟单顾问 2 小时内（工作日）回复。'));
'@ @'
    var low = text.toLowerCase();
    var KW = window.LANG_KEYWORDS || {};
    var pack = (window.LANG_CHAT || {})[window.I18N.lang] || null;
    var intent = null;
    Object.keys(KW).forEach(function(id){
      if(intent) return;
      if(KW[id].some(function(k){ return low.indexOf(String(k).toLowerCase()) > -1; })) intent = id;
    });
    if(intent && pack && pack[intent]){ botReply(pack[intent]); return; }
    if(intent){
      var zhId = { price:['价格','报价','多少钱','费用','折扣','便宜'], time:['交期','多久','几天','时间','加急'],
                   moq:['起订','MOQ','最低','一件','少量'], ship:['物流','快递','到哪','追踪','运单','发货','签收'],
                   custom:['定制','来图','logo','联名','OEM','ODM','改稿'], sample:['样品','打样','样稿'] }[intent] || [];
      var rule = RULES.find(function(r){ return zhId.some(function(k){ return r.k.indexOf(k) > -1; }); });
      botReply(tr(rule ? rule.a : '收到～这个我先记下来。你可以把「用途 + 数量 + 目的国」发我，我能直接给你一版方案；也可以点下方「转人工」把邮箱留下，跟单顾问 2 小时内（工作日）回复。'));
      return;
    }
    if(pack){ botReply(pack.fallback); return; }
    botReply(tr('收到～这个我先记下来。你可以把「用途 + 数量 + 目的国」发我，我能直接给你一版方案；也可以点下方「转人工」把邮箱留下，跟单顾问 2 小时内（工作日）回复。'));
'@

# 8) 快捷提问与问候语本地化
Rep @'
  function renderQuick(){
    quick.innerHTML = '';
    QUICK.forEach(function(q){
'@ @'
  function renderQuick(){
    quick.innerHTML = '';
    var lp = (window.LANG_CHAT || {})[window.I18N.lang];
    var list = (lp && lp.quick) ? lp.quick : QUICK;
    list.forEach(function(q){
'@
Rep @'
      b.textContent = tr(q);
      b.addEventListener('click', function(){ pushUser(q); });
'@ @'
      b.textContent = q;
      b.addEventListener('click', function(){ pushUser(q); });
'@
Rep @'
      botReply(tr('你好，我是麦秆画工坊的跟单顾问阿禾 🌾 价格、交期、起订量、清关、定制打样都可以问我，也能帮你查订单走到哪了。'));
'@ @'
      var gp = (window.LANG_CHAT || {})[window.I18N.lang];
      botReply(gp ? gp.greeting : tr('你好，我是麦秆画工坊的跟单顾问阿禾 🌾 价格、交期、起订量、清关、定制打样都可以问我，也能帮你查订单走到哪了。'));
'@

# 9) 语言下拉样式
Rep @'
html[data-theme="gold"] .mnav{background:rgba(12,9,4,.9);border-bottom-color:rgba(228,181,95,.18)}
'@ @'
html[data-theme="gold"] .mnav{background:rgba(12,9,4,.9);border-bottom-color:rgba(228,181,95,.18)}
.lang-sel{max-width:118px;padding:7px 26px 7px 12px;font-weight:600}
html[data-theme="gold"] .lang-sel{color:#f0d6a4;border-color:rgba(228,181,95,.34)}
@media(max-width:760px){ .nav-acts #curSel{display:none} .lang-sel{max-width:104px;padding:6px 20px 6px 9px;font-size:12px} }
'@

[System.IO.File]::WriteAllText($p, $s, (New-Object System.Text.UTF8Encoding($true)))
if ($fail.Count) { "FAILED:"; $fail } else { "ok" }