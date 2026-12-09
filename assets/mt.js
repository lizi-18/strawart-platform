/* 机器翻译模块：MyMemory（无需密钥，浏览器直连）
   - 批量翻译：多条短句用换行拼成一次请求，请求数降到 1/10
   - 按 UTF-8 字节装箱（接口单次上限 500 字节），超长段落按句切分
   - 429 / 5xx 自动退避重试；失败的词条最后再扫一遍
   - 结果按语言缓存在 localStorage，换页 / 再次切换秒开 */
window.MT = (function(){
  var MEM = {};
  var FAILED = {};
  var INFLIGHT = {};
  var KEY = function(l){ return 'mt.v2.' + l; };
  var ENDPOINT = 'https://api.mymemory.translated.net/get';
  var MAX_BYTES = 450;    // 单次请求上限（接口限制 500 字节）
  var CONCURRENCY = 4;
  var enc = new TextEncoder();
  var ERR = [];

  function blen(s){ return enc.encode(s).length; }
  function sleep(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }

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

  function decode(s){
    if (!s || s.indexOf('&') === -1) return s;
    var d = document.createElement('textarea');
    d.innerHTML = s;
    return d.value;
  }

  function fetchOnce(text, lang){
    var u = ENDPOINT
      + '?q=' + encodeURIComponent(text)
      + '&langpair=' + encodeURIComponent('zh-CN|' + lang)
      + '&de=' + encodeURIComponent('hello@strawart.studio')
      + '&mt=1';
    return fetch(u, { cache: 'force-cache' })
      .then(function(r){
        if (r.status === 429) { var e = new Error('429'); e.retry = 1; throw e; }
        if (r.status >= 500) { var e2 = new Error('5xx'); e2.retry = 1; throw e2; }
        return r.ok ? r.json() : Promise.reject(new Error('http ' + r.status));
      })
      .then(function(j){
        var t = j && j.responseData && j.responseData.translatedText;
        if (!t || /^MYMEMORY WARNING/i.test(t)) throw new Error('empty');
        return decode(String(t)).trim();
      });
  }

  // 单条请求：并发去重 + 最多 3 次退避重试
  function request(text, lang){
    var k = lang + '\u0001' + text;
    if (INFLIGHT[k]) return INFLIGHT[k];
    function attempt(n){
      return fetchOnce(text, lang).catch(function(err){
        ERR.push((err && err.message) || 'err');
        if (ERR.length > 40) ERR.shift();
        if (n >= 2) throw err;
        return sleep((err && err.message === '429') ? 1600 : 650).then(function(){ return attempt(n + 1); });
      });
    }
    var p = attempt(0);
    INFLIGHT[k] = p;
    var clear = function(){ delete INFLIGHT[k]; };
    p.then(clear, clear);
    return p;
  }

  // 按 UTF-8 字节装箱
  function pack(list){
    var batches = [], cur = [], curLen = 0;
    list.forEach(function(s){
      var len = blen(s);
      if (curLen + len + 1 > MAX_BYTES && cur.length) { batches.push(cur); cur = []; curLen = 0; }
      cur.push(s); curLen += len + 1;
    });
    if (cur.length) batches.push(cur);
    return batches;
  }

  function runLimited(tasks, limit){
    var i = 0;
    function worker(){
      if (i >= tasks.length) return Promise.resolve();
      var t = tasks[i++];
      return Promise.resolve().then(t).then(worker, worker);
    }
    var ws = [];
    for (var n = 0; n < limit; n++) ws.push(worker());
    return Promise.all(ws);
  }

  // 超长段落：按句 / 逗号切成不超过上限的小段
  function splitLong(s){
    var pieces = s.split(/(?<=[。！？；!?;，,、])/);
    var out = [], cur = '';
    pieces.forEach(function(p){
      if (blen(cur + p) > MAX_BYTES && cur) { out.push(cur); cur = ''; }
      if (blen(p) > MAX_BYTES) {
        var buf = '';
        for (var i = 0; i < p.length; i++) {
          if (blen(buf + p[i]) > MAX_BYTES) { out.push(buf); buf = ''; }
          buf += p[i];
        }
        if (buf) cur += buf;
      } else {
        cur += p;
      }
    });
    if (cur) out.push(cur);
    return out;
  }

  function translateText(text, lang){
    if (blen(text) <= MAX_BYTES) return request(text, lang);
    var parts = splitLong(text);
    return parts.reduce(function(p, piece){
      return p.then(function(acc){
        return request(piece, lang).then(function(t){ return acc + (acc ? ' ' : '') + t; });
      });
    }, Promise.resolve(''));
  }

  function translateBatch(list, lang, onProgress){
    var dict = load(lang);
    var seen = {}, todo = [];
    list.forEach(function(k){
      if (k && !dict[k] && !seen[k]) { seen[k] = 1; todo.push(k); }
    });
    if (!todo.length) return Promise.resolve(dict);

    var batches = pack(todo);
    var doneCount = 0;
    var total = todo.length;

    function tick(n){
      doneCount += n;
      persist(lang);
      if (onProgress) onProgress(Math.min(doneCount, total), total);
    }

    function translateOne(k){
      if (dict[k]) return Promise.resolve();
      return translateText(k, lang).then(function(t){ if (t) dict[k] = t; }).catch(function(){});
    }

    function runBatch(batch){
      if (batch.length === 1) return translateOne(batch[0]).then(function(){ tick(1); });
      return request(batch.join('\n'), lang).then(function(txt){
        var parts = String(txt).split(/\n+/).map(function(s){ return s.trim(); });
        if (parts.length === batch.length && parts.every(Boolean)) {
          batch.forEach(function(k, i){ dict[k] = parts[i]; });
          tick(batch.length);
          return;
        }
        return Promise.all(batch.map(translateOne)).then(function(){ tick(batch.length); });
      }).catch(function(){
        return Promise.all(batch.map(translateOne)).then(function(){ tick(batch.length); });
      });
    }

    var jobs = batches.map(function(b){ return function(){ return runBatch(b); }; });

    return runLimited(jobs, CONCURRENCY).then(function(){
      // 补扫：失败的词条最后再试两轮
      var missing = todo.filter(function(k){ return !dict[k]; });
      var rounds = 0;
      function sweep(){
        if (!missing.length || rounds >= 2) return Promise.resolve();
        rounds++;
        return sleep(rounds * 1500).then(function(){
          var again = missing.filter(function(k){ return !dict[k]; });
          return runLimited(again.map(function(k){
            return function(){ return translateOne(k).then(function(){ tick(1); }); };
          }), 2).then(function(){
            missing = missing.filter(function(k){ return !dict[k]; });
            return sweep();
          });
        });
      }
      return sweep();
    }).then(function(){
      var got = todo.filter(function(k){ return dict[k]; }).length;
      FAILED[lang] = (got === 0);
      persist(lang);
      return dict;
    });
  }

  // 逐条翻译（兼容旧调用）
  function translate(list, lang, onProgress){
    return translateBatch(list, lang, onProgress);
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
        return decode(String(t));
      })
      .catch(function(){ return null; });
  }

  return {
    peek: function(l){ return load(l); },
    reverse: reverse,
    packed: function(lang){ return Object.keys(load(lang)).length > 0; },
    failed: function(lang){ return !!FAILED[lang]; },
    translate: translate,
    translateBatch: translateBatch,
    errors: function(){ return ERR.slice(); },
    one: one,
    clear: function(lang){ try { localStorage.removeItem(KEY(lang)); } catch(e) {} MEM[lang] = {}; }
  };
})();