param([string]$File)
$p = $File
$s = [System.IO.File]::ReadAllText($p, [System.Text.Encoding]::UTF8)
$fail = @()
function Rep($old, $new) {
  if ($script:s.Contains($old)) { $script:s = $script:s.Replace($old, $new) }
  else { $script:fail += $old.Substring(0, [Math]::Min(50, $old.Length)) }
}

# 1) html lang 回退到语言代码本身
Rep "document.documentElement.setAttribute('lang', HTML_LANG[lang] || 'en');" "document.documentElement.setAttribute('lang', HTML_LANG[lang] || lang || 'en');"

# 2) 客服：按文字脚本识别语言（覆盖更多小语种）
Rep @'
      if(/[\u4e00-\u9fff]/.test(v)) return 'zh';
'@ @'
      if(/[\u4e00-\u9fff]/.test(v)) return 'zh';
      var SCRIPTS = [
        [/[\u0E00-\u0E7F]/, 'th'], [/[\u0600-\u06FF]/, 'ar'], [/[\u0400-\u04FF]/, 'ru'],
        [/[\u0370-\u03FF]/, 'el'], [/[\u0590-\u05FF]/, 'he'], [/[\u0900-\u097F]/, 'hi'],
        [/[\u0980-\u09FF]/, 'bn'], [/[\u0B80-\u0BFF]/, 'ta'], [/[\u0C00-\u0C7F]/, 'te'],
        [/[\u0C80-\u0CFF]/, 'kn'], [/[\u0D00-\u0D7F]/, 'ml'], [/[\u0D80-\u0DFF]/, 'si'],
        [/[\u1000-\u109F]/, 'my'], [/[\u1780-\u17FF]/, 'km'], [/[\u0E80-\u0EFF]/, 'lo'],
        [/[\u10A0-\u10FF]/, 'ka'], [/[\u0530-\u058F]/, 'hy'], [/[\u1200-\u137F]/, 'am']
      ];
      for (var si = 0; si < SCRIPTS.length; si++) {
        if (SCRIPTS[si][0].test(v)) return SCRIPTS[si][1];
      }
      if(/[^\x00-\x7F]/.test(v)) return uiLang !== 'zh' ? uiLang : 'en';
'@

# 3) 提高并发、精简 MT 词条（优先首屏与关键按钮）
Rep "var LIMIT = 3;" "var LIMIT = 5;"
Rep @'
window.MT_KEYS = [
  '品牌背景','工艺价值','作品','设计流程','在线定制','查物流','客服','开始定制',
  '中国非遗 · 麦秆画 · 跨境定制','在线定制报价','看制作流程',
  '国家与地区直发','跨境定制订单','出样 / 打样周期','复购与转介绍',
  '为什么麦秆画值得被卖到海外','精选系列 / FEATURED','小批量现货，即刻可发','查看全部作品','加入询价车',
  '从一张参考图，到一件能上架的商品','三分钟，拿到一份可执行的报价',
  '你的麦秆画，走到哪一步了','订单查询','查询','中英双语，真人跟单',
  '常见问题','制作流程','全部作品','选购','服务','交付',
  '提交询价 · 24h 内出正式报价','定制报价单','小计','合计（到门）','作品主题','成品尺寸','装裱方式','定制数量',
  '花卉','飞禽','水族','更多可定制题材'
];
'@ @'
window.MT_KEYS = [
  '品牌背景','工艺价值','作品','设计流程','在线定制','查物流','客服','开始定制',
  '在线定制报价','看制作流程','查看全部作品','加入询价车',
  '为什么麦秆画值得被卖到海外','小批量现货，即刻可发',
  '从一张参考图，到一件能上架的商品','三分钟，拿到一份可执行的报价',
  '你的麦秆画，走到哪一步了','订单查询','查询','中英双语，真人跟单',
  '常见问题','制作流程','全部作品','选购','服务','交付','提交询价 · 24h 内出正式报价'
];
'@

[System.IO.File]::WriteAllText($p, $s, (New-Object System.Text.UTF8Encoding($true)))
if ($fail.Count) { "FAILED:"; $fail } else { "ok" }