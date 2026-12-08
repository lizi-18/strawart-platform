param([string]$File)
$p = $File
$s = [System.IO.File]::ReadAllText($p, [System.Text.Encoding]::UTF8)
$fail = @()
function Rep($old, $new) {
  if ($script:s.Contains($old)) { $script:s = $script:s.Replace($old, $new) }
  else { $script:fail += $old.Substring(0, [Math]::Min(50, $old.Length)) }
}

# applyLeaves：任意语言之间切换都能命中（先取回原文再翻译）
Rep @'
      var raw = el.textContent;
      if (!raw || !raw.trim()) continue;
      if (lang === 'zh') {
        if (origText.has(el)) el.textContent = origText.get(el);
        continue;
      }
      var target = KEYS[norm(raw)];
      if (!target) continue;
      if (!origText.has(el)) origText.set(el, raw);
      el.textContent = target;
'@ @'
      var raw = el.textContent;
      if (!raw || !raw.trim()) continue;
      var src = origText.has(el) ? origText.get(el) : raw;
      if (lang === 'zh') {
        if (origText.has(el)) el.textContent = src;
        continue;
      }
      var target = KEYS[norm(src)];
      if (!target) {
        if (origText.has(el) && el.textContent !== src) el.textContent = src;
        continue;
      }
      if (!origText.has(el)) origText.set(el, raw);
      el.textContent = target;
'@

# applyFragments：同样先取原文
Rep @'
      var node = nodes[0];
      if (lang === 'zh') {
        if (origText.has(node)) node.nodeValue = origText.get(node);
        return;
      }
      var target = KEYS[norm(node.nodeValue)];
      if (!target) return;
      if (!origText.has(node)) origText.set(node, node.nodeValue);
      var lead = (node.nodeValue.match(/^\s*/) || [''])[0];
      var tail = (node.nodeValue.match(/\s*$/) || [''])[0];
      node.nodeValue = lead + target + tail;
'@ @'
      var node = nodes[0];
      var src = origText.has(node) ? origText.get(node) : node.nodeValue;
      if (lang === 'zh') {
        if (origText.has(node)) node.nodeValue = src;
        return;
      }
      var target = KEYS[norm(src)];
      if (!target) {
        if (origText.has(node) && node.nodeValue !== src) node.nodeValue = src;
        return;
      }
      if (!origText.has(node)) origText.set(node, node.nodeValue);
      var lead = (src.match(/^\s*/) || [''])[0];
      var tail = (src.match(/\s*$/) || [''])[0];
      node.nodeValue = lead + target + tail;
'@

# applyAttrs：非中文都用译文
Rep @'
        el.setAttribute(attr, lang === 'en' ? target : src);
'@ @'
        el.setAttribute(attr, lang === 'zh' ? src : target);
'@

# applyHtml：非中文优先语言包 HTML，其次英文
Rep @'
      el.innerHTML = (lang === 'en' && HTML[key]) ? HTML[key] : src;
'@ @'
      var pack = PACKS[lang];
      if (lang === 'zh') el.innerHTML = src;
      else if (pack && pack.__html && pack.__html[key]) el.innerHTML = pack.__html[key];
      else if (HTML[key]) el.innerHTML = HTML[key];
      else el.innerHTML = src;
'@

# 语言包 HTML 段（首屏标题/副标题等）挂到 __html
Rep @'
  var PACKS = window.LANG_PACKS || {};
'@ @'
  var PACKS = window.LANG_PACKS || {};
  if (window.LANG_HTML) {
    Object.keys(window.LANG_HTML).forEach(function(k){
      if (!PACKS[k]) PACKS[k] = {};
      PACKS[k].__html = window.LANG_HTML[k];
    });
  }
'@

[System.IO.File]::WriteAllText($p, $s, (New-Object System.Text.UTF8Encoding($true)))
if ($fail.Count) { "FAILED:"; $fail } else { "ok" }