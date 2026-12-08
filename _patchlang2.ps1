param([string]$File)
$p = $File
$s = [System.IO.File]::ReadAllText($p, [System.Text.Encoding]::UTF8)
$fail = @()
function Rep($old, $new) {
  if ($script:s.Contains($old)) { $script:s = $script:s.Replace($old, $new) }
  else { $script:fail += $old.Substring(0, [Math]::Min(50, $old.Length)) }
}

# 1) 引入语言清单与翻译模块
Rep '<script src="assets/i18n-extra.js"></script>' @'
<script src="assets/languages.js"></script>
<script src="assets/i18n-extra.js"></script>
<script src="assets/mt.js"></script>
'@

# 2) 语言选择器：下拉 → 可搜索面板
Rep @'
      <select class="cur lang-sel" id="langSel" aria-label="Language / 语言">
        <option value="zh">中文</option>
        <option value="en">English</option>
        <option value="ja">日本語</option>
        <option value="ko">한국어</option>
        <option value="es">Español</option>
        <option value="fr">Français</option>
      </select>
'@ @'
      <div class="lang-pick" id="langPick">
        <button class="cur lang-cur" id="langBtn" type="button" aria-haspopup="listbox" aria-expanded="false" aria-label="Language / 语言">
          <span id="langLabel">中文</span>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
        </button>
        <div class="lang-panel" id="langPanel" role="dialog" aria-label="选择语言 / Select language">
          <input class="lang-search" id="langSearch" type="search" autocomplete="off" placeholder="搜索语言 / Search / 日本語…" aria-label="搜索语言">
          <div class="lang-list" id="langList" role="listbox"></div>
          <div class="lang-note" id="langNote"></div>
        </div>
      </div>
'@

# 3) 样式
Rep @'
.lang-sel{max-width:118px;padding:7px 26px 7px 12px;font-weight:600}
'@ @'
.lang-pick{position:relative}
.lang-cur{display:inline-flex;align-items:center;gap:5px;max-width:128px;padding:7px 10px 7px 12px;font-weight:600;white-space:nowrap}
.lang-cur span{overflow:hidden;text-overflow:ellipsis;max-width:96px}
.lang-cur svg{width:13px;height:13px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;opacity:.7;flex:0 0 auto}
.lang-panel{
  position:absolute;right:0;top:calc(100% + 10px);width:min(340px,88vw);max-height:min(60vh,460px);
  display:none;flex-direction:column;z-index:120;
  background:rgba(16,11,5,.97);border:1px solid rgba(228,181,95,.32);border-radius:14px;
  box-shadow:0 24px 60px -22px rgba(0,0,0,.95);overflow:hidden;
  backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);
}
.lang-panel.open{display:flex}
.lang-search{
  border:0;border-bottom:1px solid rgba(228,181,95,.2);background:rgba(0,0,0,.35);
  color:#f8eeda;padding:12px 14px;font-size:13px;outline:none;
}
.lang-search::placeholder{color:rgba(240,226,199,.42)}
.lang-list{overflow-y:auto;padding:6px}
.lang-item{
  display:flex;align-items:baseline;gap:8px;width:100%;text-align:left;
  padding:8px 10px;border-radius:8px;border:0;background:transparent;
  color:#efdcb8;font-size:13px;cursor:pointer;
}
.lang-item small{margin-left:auto;font-size:10.5px;color:rgba(240,226,199,.45)}
.lang-item:hover,.lang-item:focus{background:rgba(228,181,95,.16);outline:none}
.lang-item[aria-selected="true"]{background:rgba(228,181,95,.26);color:#ffe9c2}
.lang-note{
  padding:8px 12px;font-size:10.5px;color:rgba(240,226,199,.5);
  border-top:1px solid rgba(228,181,95,.16);min-height:30px;line-height:1.5;
}
'@

# 4) 引擎：机器翻译字典合并
Rep @'
  var PACKS = window.LANG_PACKS || {};
'@ @'
  var PACKS = window.LANG_PACKS || {};
  var MT_PACK = {};
  var MT_BUSY = {};
'@
Rep @'
    var pack = (lang !== 'en' && PACKS[lang]) ? PACKS[lang] : null;
    if (pack) {
      Object.keys(pack).forEach(function(k){ KEYS[norm(k)] = pack[k]; });
    }
'@ @'
    var pack = (lang !== 'en' && PACKS[lang]) ? PACKS[lang] : null;
    if (pack) {
      Object.keys(pack).forEach(function(k){ KEYS[norm(k)] = pack[k]; });
    }
    var mt = MT_PACK[lang];
    if (mt) {
      Object.keys(mt).forEach(function(k){ if (mt[k]) KEYS[norm(k)] = mt[k]; });
    }
'@

# 5) apply()：无人工包时触发机器翻译
Rep @'
    applyHtml();
    hooks.forEach(function(fn){ try { fn(lang); } catch (e) {} });
'@ @'
    applyHtml();
    hooks.forEach(function(fn){ try { fn(lang); } catch (e) {} });
    if (lang !== 'zh' && lang !== 'en' && !PACKS[lang] && window.MT) {
      machineTranslate(lang);
    }
'@

# 6) 机器翻译函数 + 语言面板逻辑（挂到 I18N 返回对象之前）
Rep @'
  function apply(next){
'@ @'
  function machineTranslate(l){
    if (MT_BUSY[l] || MT_PACK[l]) return;
    MT_BUSY[l] = true;
    setNote('机器翻译中… · machine translation');
    window.MT.translate(window.MT_KEYS, l, function(done, total){
      setNote('机器翻译中 ' + done + '/' + total + ' …');
    }).then(function(dict){
      MT_PACK[l] = dict;
      if (lang === l) {
        rebuildKeys();
        applyHtml();
        hooks.forEach(function(fn){ try { fn(lang); } catch (e) {} });
        applyFragments(); applyLeaves(); applyAttrs();
      }
      setNote(window.MT.failed(l)
        ? '翻译服务暂不可用，当前以英文显示 · Machine translation unavailable'
        : '机器翻译 · 长段落仍为英文 · Machine translated');
    }).catch(function(){
      setNote('翻译服务暂不可用，当前以英文显示 · Machine translation unavailable');
    }).then(function(){ MT_BUSY[l] = false; });
  }
  function setNote(t){
    var n = document.getElementById('langNote');
    if (n) n.textContent = t;
  }

  function apply(next){
'@

# 7) 返回对象暴露语言面板辅助
Rep @'
    en: function(zh){ return ENKEYS[norm(zh)] || zh; },
'@ @'
    en: function(zh){ return ENKEYS[norm(zh)] || zh; },
    mt: function(text, l){ return (window.MT ? window.MT.one(text, l) : Promise.resolve(null)); },
    mtPacked: function(l){ return !!MT_PACK[l]; },
'@

[System.IO.File]::WriteAllText($p, $s, (New-Object System.Text.UTF8Encoding($true)))
if ($fail.Count) { "FAILED:"; $fail } else { "ok" }