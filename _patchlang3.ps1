param([string]$File)
$p = $File
$s = [System.IO.File]::ReadAllText($p, [System.Text.Encoding]::UTF8)
$fail = @()
function Rep($old, $new) {
  if ($script:s.Contains($old)) { $script:s = $script:s.Replace($old, $new) }
  else { $script:fail += $old.Substring(0, [Math]::Min(50, $old.Length)) }
}

# 1) 旧的 select 事件 → 可搜索面板
Rep @'
  const langSel = document.getElementById('langSel');
  if(langSel){
    langSel.addEventListener('change', function(){
      window.I18N.apply(this.value);
    });
  }
'@ @'
  /* 语言选择：可搜索面板（支持 60+ 语言） */
  (function(){
    const LANGS = window.LANGUAGES || [];
    const pick = document.getElementById('langPick');
    if(!pick) return;
    const btn = document.getElementById('langBtn');
    const panel = document.getElementById('langPanel');
    const list = document.getElementById('langList');
    const search = document.getElementById('langSearch');
    const label = document.getElementById('langLabel');
    const CURATED = { zh:1, en:1, ja:1, ko:1, es:1, fr:1 };

    function render(q){
      const s = (q || '').toLowerCase().trim();
      list.innerHTML = '';
      const hits = LANGS.filter(function(l){
        if(!s) return true;
        return (l.n + ' ' + l.zh + ' ' + l.en + ' ' + l.c).toLowerCase().indexOf(s) > -1;
      });
      if(!hits.length){
        const d = document.createElement('div');
        d.className = 'lang-note';
        d.textContent = '没有匹配的语言 · No match';
        list.appendChild(d);
        return;
      }
      hits.forEach(function(l){
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'lang-item';
        b.setAttribute('role', 'option');
        b.setAttribute('aria-selected', window.I18N.lang === l.c ? 'true' : 'false');
        b.innerHTML = '<span>' + l.n + '</span><small>' + l.zh + (CURATED[l.c] ? '' : ' · MT') + '</small>';
        b.addEventListener('click', function(){
          window.I18N.apply(l.c);
          close();
        });
        list.appendChild(b);
      });
    }
    function open(){
      panel.classList.add('open');
      btn.setAttribute('aria-expanded', 'true');
      search.value = '';
      render('');
      setTimeout(function(){ search.focus(); }, 60);
    }
    function close(){
      panel.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
    }
    btn.addEventListener('click', function(e){
      e.stopPropagation();
      panel.classList.contains('open') ? close() : open();
    });
    search.addEventListener('input', function(){ render(this.value); });
    document.addEventListener('click', function(e){ if(!pick.contains(e.target)) close(); });
    document.addEventListener('keydown', function(e){ if(e.key === 'Escape') close(); });

    function syncLabel(){
      const cur = LANGS.filter(function(x){ return x.c === window.I18N.lang; })[0];
      if(label) label.textContent = cur ? cur.n : window.I18N.lang.toUpperCase();
    }
    window.I18N.on(syncLabel);
    syncLabel();
  })();
'@

# 2) 客服：非人工语言走机器翻译
Rep @'
      var zhAns = rule ? rule.a : '收到～这个我先记下来。你可以把「用途 + 数量 + 目的国」发我，我能直接给你一版方案；也可以点下方「转人工」把邮箱留下，跟单顾问 2 小时内（工作日）回复。';
      if(askLang === 'zh'){ botReply(zhAns); }
      else { botReply(window.I18N.en(zhAns)); }
      return;
'@ @'
      var zhAns = rule ? rule.a : '收到～这个我先记下来。你可以把「用途 + 数量 + 目的国」发我，我能直接给你一版方案；也可以点下方「转人工」把邮箱留下，跟单顾问 2 小时内（工作日）回复。';
      var enAns = window.I18N.en(zhAns);
      if(askLang === 'zh'){ botReply(zhAns); return; }
      if(askLang === 'en'){ botReply(enAns); return; }
      window.I18N.mt(zhAns, askLang).then(function(tr){ botReply(tr || enAns); });
      return;
'@

# 3) 兜底也走本地化 / 机器翻译
Rep @'
    if(pack){ botReply(pack.fallback); return; }
    botReply(tr('收到～这个我先记下来。你可以把「用途 + 数量 + 目的国」发我，我能直接给你一版方案；也可以点下方「转人工」把邮箱留下，跟单顾问 2 小时内（工作日）回复。'));
'@ @'
    if(pack){ botReply(pack.fallback); return; }
    var fbZh = '收到～这个我先记下来。你可以把「用途 + 数量 + 目的国」发我，我能直接给你一版方案；也可以点下方「转人工」把邮箱留下，跟单顾问 2 小时内（工作日）回复。';
    if(askLang !== 'zh' && askLang !== 'en'){
      window.I18N.mt(fbZh, askLang).then(function(t){ botReply(t || window.I18N.en(fbZh)); });
      return;
    }
    botReply(tr(fbZh));
'@

[System.IO.File]::WriteAllText($p, $s, (New-Object System.Text.UTF8Encoding($true)))
if ($fail.Count) { "FAILED:"; $fail } else { "ok" }