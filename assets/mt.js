/* 机器翻译模块：MyMemory（无需密钥，浏览器直连）
   - 只在没有人工语言包的语言上使用
   - 结果按语言缓存在 localStorage，避免重复请求
   - 失败则回退英文，不影响页面可用性 */
window.MT = (function(){
  var MEM = {};
  var FAILED = {};
  var KEY = function(l){ return 'mt.v1.' + l; };
  var ENDPOINT = 'https://api.mymemory.translated.net/get';

  function load(l){
    if (MEM[l]) return MEM[l];
    try {
      var raw = localStorage.getItem(KEY(l));
      if (raw) { MEM[l] = JSON.parse(raw); return MEM[l]; }
    } catch(e) {}
    MEM[l] = {};
    return MEM[l];
  }
  function persist(l){
    try { localStorage.setItem(KEY(l), JSON.stringify(MEM[l])); } catch(e) {}
  }

  function request(text, lang){
    var u = ENDPOINT
      + '?q=' + encodeURIComponent(text)
      + '&langpair=' + encodeURIComponent('zh-CN|' + lang)
      + '&de=' + encodeURIComponent('hello@strawart.studio')
      + '&mt=1';
    return fetch(u, { cache: 'force-cache' })
      .then(function(r){ return r.ok ? r.json() : Promise.reject(new Error('http ' + r.status)); })
      .then(function(j){
        var t = j && j.responseData && j.responseData.translatedText;
        if (!t || /^MYMEMORY WARNING/i.test(t)) throw new Error('empty');
        return t;
      });
  }

  // 并发受控地翻译一组字符串
  function translate(list, lang, onProgress){
    var dict = load(lang);
    var todo = list.filter(function(k){ return !dict[k]; });
    if (!todo.length) return Promise.resolve(dict);
    if (FAILED[lang]) return Promise.resolve(dict);

    var idx = 0, done = 0, failed = 0;
    var LIMIT = 12;

    function worker(){
      if (idx >= todo.length) return Promise.resolve();
      var k = todo[idx++];
      return request(k, lang)
        .then(function(t){ dict[k] = t; })
        .catch(function(){ failed++; })
        .then(function(){
          done++;
          if (onProgress) onProgress(done, todo.length);
          return worker();
        });
    }

    var workers = [];
    for (var i = 0; i < LIMIT; i++) workers.push(worker());

    return Promise.all(workers).then(function(){
      if (failed === todo.length) FAILED[lang] = true;
      persist(lang);
      return dict;
    });
  }

  function one(text, lang){
    var dict = load(lang);
    if (dict[text]) return Promise.resolve(dict[text]);
    return request(text, lang).then(function(t){ dict[text] = t; persist(lang); return t; })
      .catch(function(){ return null; });
  }

  // 任意语言 → 中文（用于识别意图）
  function reverse(text, from){
    return fetch(ENDPOINT + '?q=' + encodeURIComponent(text)
      + '&langpair=' + encodeURIComponent(from + '|zh-CN')
      + '&de=' + encodeURIComponent('hello@strawart.studio') + '&mt=1', { cache: 'force-cache' })
      .then(function(r){ return r.ok ? r.json() : Promise.reject(new Error('http')); })
      .then(function(j){
        var t = j && j.responseData && j.responseData.translatedText;
        if (!t || /^MYMEMORY WARNING/i.test(t)) throw new Error('empty');
        return t;
      })
      .catch(function(){ return null; });
  }

  return {
    peek: function(l){ return load(l); },
    reverse: reverse,
    packed: function(lang){ return Object.keys(load(lang)).length > 0; },
    failed: function(lang){ return !!FAILED[lang]; },
    translate: translate,
    one: one,
    clear: function(lang){ try { localStorage.removeItem(KEY(lang)); } catch(e) {} MEM[lang] = {}; }
  };
})();