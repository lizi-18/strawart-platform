param([string]$File)
$p = $File
$s = [System.IO.File]::ReadAllText($p, [System.Text.Encoding]::UTF8)
$fail = @()
function Rep($old, $new) {
  if ($script:s.Contains($old)) { $script:s = $script:s.Replace($old, $new) }
  else { $script:fail += $old.Substring(0, [Math]::Min(50, $old.Length)) }
}

# 1) 语言识别 + 按提问语言回复
Rep @'
    var low = text.toLowerCase();
    var KW = window.LANG_KEYWORDS || {};
    var pack = (window.LANG_CHAT || {})[window.I18N.lang] || null;
    var intent = null;
    Object.keys(KW).forEach(function(id){
      if(intent) return;
      if(KW[id].some(function(k){ return low.indexOf(String(k).toLowerCase()) > -1; })) intent = id;
    });
    if(intent && pack && pack[intent]){ botReply(pack[intent]); return; }
'@ @'
    var low = text.toLowerCase();
    var KW = window.LANG_KEYWORDS || {};
    var CHAT = window.LANG_CHAT || {};
    var uiLang = window.I18N.lang;
    // 识别提问语言：日/韩/中 看字符，西/法 看特征词，其余按英文
    function detectLang(v){
      if(/[\u3040-\u30ff]/.test(v)) return 'ja';
      if(/[\uac00-\ud7af]/.test(v)) return 'ko';
      if(/[\u4e00-\u9fff]/.test(v)) return 'zh';
      var q = v.toLowerCase();
      if(/[ñ¿¡]|precio|cu[aá]nto|m[ií]nimo|gracias|env[ií]o|plazo|muestra/.test(q)) return 'es';
      if(/[çœ]|[éèêà]|combien|prix|d[ée]lai|merci|sur mesure|[ée]chantillon/.test(q)) return 'fr';
      return 'en';
    }
    var askLang = detectLang(text);
    var pack = CHAT[askLang] || CHAT[uiLang] || null;
    var intent = null;
    Object.keys(KW).forEach(function(id){
      if(intent) return;
      if(KW[id].some(function(k){ return low.indexOf(String(k).toLowerCase()) > -1; })) intent = id;
    });
    if(intent && pack && pack[intent]){ botReply(pack[intent]); return; }
'@

# 2) 中文/英文提问时，用对应语言回答
Rep @'
      var rule = RULES.find(function(r){ return zhId.some(function(k){ return r.k.indexOf(k) > -1; }); });
      botReply(tr(rule ? rule.a : '收到～这个我先记下来。你可以把「用途 + 数量 + 目的国」发我，我能直接给你一版方案；也可以点下方「转人工」把邮箱留下，跟单顾问 2 小时内（工作日）回复。'));
      return;
    }
    if(pack){ botReply(pack.fallback); return; }
'@ @'
      var rule = RULES.find(function(r){ return zhId.some(function(k){ return r.k.indexOf(k) > -1; }); });
      var zhAns = rule ? rule.a : '收到～这个我先记下来。你可以把「用途 + 数量 + 目的国」发我，我能直接给你一版方案；也可以点下方「转人工」把邮箱留下，跟单顾问 2 小时内（工作日）回复。';
      if(askLang === 'zh'){ botReply(zhAns); }
      else { botReply(window.I18N.en(zhAns)); }
      return;
    }
    if(pack){ botReply(pack.fallback); return; }
'@

# 3) I18N 暴露按英文取值的辅助函数
Rep @'
    refresh: function(root){
'@ @'
    en: function(zh){ return ENKEYS[norm(zh)] || zh; },
    refresh: function(root){
'@

[System.IO.File]::WriteAllText($p, $s, (New-Object System.Text.UTF8Encoding($true)))
if ($fail.Count) { "FAILED:"; $fail } else { "ok" }