/* ============================================================
   买家账户（演示版）：注册 / 登录 / 退出 / 操作门禁
   - 账号与会话保存在本机 localStorage，不上传服务器
   - 密码以 SHA-256 + 随机盐保存（不支持 SubtleCrypto 时退化为 FNV）
   - 定制页、挂墙预览上传、询价提交需要登录
   ============================================================ */
(function () {
  'use strict';

  var USERS_KEY = 'sa-users-v1';
  var SESSION_KEY = 'sa-session-v1';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var listeners = [];

  function t(zh, en) {
    return window.__lang === 'en' ? en : zh;
  }
  function read(key, fb) {
    try { var raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fb; } catch (e) { return fb; }
  }
  function write(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); return true; } catch (e) { return false; }
  }
  function users() { return read(USERS_KEY, []); }
  function saveUsers(list) { return write(USERS_KEY, list); }
  function session() {
    var s = read(SESSION_KEY, null);
    return s && s.id ? s : null;
  }
  function setSession(user) {
    write(SESSION_KEY, { id: user.id, name: user.name, email: user.email, at: Date.now() });
  }
  function clearSession() { try { localStorage.removeItem(SESSION_KEY); } catch (e) {} }

  function hex(buf) {
    var b = new Uint8Array(buf), out = '';
    for (var i = 0; i < b.length; i++) out += b[i].toString(16).padStart(2, '0');
    return out;
  }
  function fnv(text) {
    var h = 2166136261;
    for (var i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0).toString(16);
  }
  function digest(text) {
    if (window.crypto && window.crypto.subtle && window.crypto.subtle.digest) {
      try {
        return window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)).then(hex);
      } catch (e) {}
    }
    return Promise.resolve(fnv(text));
  }
  function salt() {
    var a = new Uint8Array(8);
    if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(a);
    else for (var i = 0; i < a.length; i++) a[i] = Math.floor(Math.random() * 256);
    return hex(a.buffer);
  }
  function hash(pass, s) { return digest(s + ':' + pass); }
  function emailOk(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }

  function notify() {
    var u = session();
    listeners.forEach(function (fn) { try { fn(u); } catch (e) {} });
    document.dispatchEvent(new CustomEvent('sa-auth', { detail: u }));
  }

  /* ---------------- 弹层 ---------------- */
  var modal = null;
  var form = null;
  var errEl = null;
  var titleEl = null;
  var subEl = null;
  var submitEl = null;
  var mode = 'login';

  function buildModal() {
    if (modal) return;
    modal = document.createElement('div');
    modal.className = 'auth-modal';
    modal.id = 'saAuthModal';
    modal.setAttribute('aria-hidden', 'true');
    modal.innerHTML =
      '<div class="auth-box" role="dialog" aria-modal="true" aria-labelledby="saAuthTitle">' +
        '<button class="auth-x" type="button" aria-label="' + t('关闭', 'Close') + '">×</button>' +
        '<div class="auth-head"><div class="eyebrow">' + t('买家账户 / MEMBER', 'Buyer account') + '</div>' +
          '<h3 id="saAuthTitle">' + t('登录后开始定制', 'Sign in to start your commission') + '</h3>' +
          '<p class="auth-sub">' + t('登录后可保存需求单、上传参考图，并把定制交给客服。', 'Sign in to save your brief, upload references and send your commission to our team.') + '</p></div>' +
        '<div class="auth-tabs" role="tablist">' +
          '<button type="button" data-tab="login" class="on">' + t('登录', 'Sign in') + '</button>' +
          '<button type="button" data-tab="register">' + t('注册', 'Create account') + '</button></div>' +
        '<form class="auth-form" novalidate>' +
          '<div class="auth-field reg-only"><label>' + t('称呼', 'Name') + '</label><input name="name" autocomplete="name" placeholder="' + t('怎么称呼你', 'Your name') + '"></div>' +
          '<div class="auth-field"><label>' + t('邮箱', 'Email') + '</label><input name="email" type="email" autocomplete="email" placeholder="you@example.com"></div>' +
          '<div class="auth-field"><label>' + t('密码', 'Password') + '</label><input name="password" type="password" autocomplete="current-password" placeholder="' + t('至少 6 位', 'At least 6 characters') + '"></div>' +
          '<div class="auth-field reg-only"><label>' + t('确认密码', 'Confirm password') + '</label><input name="confirm" type="password" autocomplete="new-password" placeholder="' + t('再输入一次', 'Enter it again') + '"></div>' +
          '<p class="auth-err" role="alert"></p>' +
          '<button class="btn btn-gold auth-submit" type="submit">' + t('登录', 'Sign in') + '</button>' +
          '<p class="auth-note">' + t('演示站点：账号仅保存在本机浏览器，不会上传服务器；正式上线请接入会员系统。', 'Demo site: accounts are stored only in this browser. Connect a real membership system before launch.') + '</p>' +
        '</form>' +
      '</div>';
    document.body.appendChild(modal);
    form = modal.querySelector('.auth-form');
    errEl = modal.querySelector('.auth-err');
    titleEl = modal.querySelector('#saAuthTitle');
    subEl = modal.querySelector('.auth-sub');
    submitEl = modal.querySelector('.auth-submit');

    modal.querySelector('.auth-x').addEventListener('click', close);
    modal.addEventListener('click', function (e) { if (e.target === modal) close(); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && modal.classList.contains('open')) close(); });
    modal.querySelectorAll('[data-tab]').forEach(function (b) {
      b.addEventListener('click', function () { setMode(b.dataset.tab); });
    });
    form.addEventListener('submit', onSubmit);
  }

  function setMode(next) {
    mode = next === 'register' ? 'register' : 'login';
    form.classList.toggle('mode-register', mode === 'register');
    modal.querySelectorAll('[data-tab]').forEach(function (b) {
      b.classList.toggle('on', b.dataset.tab === mode);
    });
    titleEl.textContent = mode === 'register'
      ? t('注册买家账户', 'Create a buyer account')
      : t('登录后开始定制', 'Sign in to start your commission');
    submitEl.textContent = mode === 'register'
      ? t('注册并登录', 'Create account & sign in')
      : t('登录', 'Sign in');
    if (errEl) errEl.textContent = '';
    var pass = form.querySelector('[name=password]');
    if (pass) pass.setAttribute('autocomplete', mode === 'register' ? 'new-password' : 'current-password');
  }

  function open(nextMode, reason) {
    buildModal();
    setMode(nextMode || 'login');
    if (reason) subEl.textContent = reason;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.documentElement.style.overflow = 'hidden';
    setTimeout(function () {
      var first = form.querySelector(mode === 'register' ? '[name=name]' : '[name=email]');
      if (first) first.focus();
    }, 60);
  }
  function close() {
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.documentElement.style.overflow = '';
    if (errEl) errEl.textContent = '';
  }

  function fail(zh, en) {
    if (errEl) errEl.textContent = t(zh, en);
  }

  function onSubmit(e) {
    e.preventDefault();
    var data = new FormData(form);
    var name = String(data.get('name') || '').trim();
    var email = String(data.get('email') || '').trim().toLowerCase();
    var pass = String(data.get('password') || '');
    var confirm = String(data.get('confirm') || '');

    if (!emailOk(email)) { fail('请填写有效的邮箱', 'Please enter a valid email'); return; }
    if (pass.length < 6) { fail('密码至少 6 位', 'Password must be at least 6 characters'); return; }

    var list = users();
    if (mode === 'register') {
      if (!name) { fail('请填写称呼', 'Please enter your name'); return; }
      if (pass !== confirm) { fail('两次密码不一致', 'Passwords do not match'); return; }
      if (list.some(function (u) { return u.email === email; })) { fail('该邮箱已注册，请直接登录', 'This email is already registered — please sign in'); return; }
      var s = salt();
      submitEl.disabled = true;
      submitEl.textContent = t('处理中…', 'Working…');
      hash(pass, s).then(function (h) {
        var user = { id: 'u' + Date.now(), name: name, email: email, salt: s, hash: h, at: Date.now() };
        list.push(user);
        if (!saveUsers(list)) { fail('本机存储不可用，请检查浏览器设置', 'Local storage is unavailable'); return; }
        setSession(user);
        finish(user);
      });
      return;
    }

    var user = list.filter(function (u) { return u.email === email; })[0];
    if (!user) { fail('邮箱或密码不正确', 'Incorrect email or password'); return; }
    submitEl.disabled = true;
    submitEl.textContent = t('处理中…', 'Working…');
    hash(pass, user.salt).then(function (h) {
      if (h !== user.hash) {
        fail('邮箱或密码不正确', 'Incorrect email or password');
        submitEl.disabled = false;
        submitEl.textContent = t('登录', 'Sign in');
        return;
      }
      setSession(user);
      finish(user);
    });
  }

  function finish(user) {
    submitEl.disabled = false;
    close();
    notify();
    renderHeader();
    syncCustomGate();
    toast((window.__lang === 'en' ? 'Welcome, ' : '欢迎，') + user.name);
  }

  function logout() {
    clearSession();
    notify();
    renderHeader();
    syncCustomGate();
    toast(t('已退出登录', 'Signed out'));
  }

  /* ---------------- 轻提示 ---------------- */
  var toastEl = null;
  function toast(text) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'auth-toast';
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = text;
    toastEl.classList.add('on');
    clearTimeout(toastEl._t);
    toastEl._t = setTimeout(function () { toastEl.classList.remove('on'); }, 2600);
  }

  /* ---------------- 顶部账户入口 ---------------- */
  function renderHeader() {
    var acts = $('.hdr-acts');
    if (!acts) return;
    var old = $('#authWrap');
    if (old) old.remove();
    var u = session();
    var wrap = document.createElement('div');
    wrap.className = 'auth-wrap';
    wrap.id = 'authWrap';
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pill-btn auth-btn';
    btn.id = 'authBtn';
    btn.textContent = u ? (u.name || u.email) : t('登录 / 注册', 'Sign in');
    btn.setAttribute('aria-haspopup', u ? 'menu' : 'dialog');
    wrap.appendChild(btn);

    if (u) {
      var menu = document.createElement('div');
      menu.className = 'auth-menu';
      menu.setAttribute('role', 'menu');
      menu.innerHTML = '<a href="custom.html#bespoke" role="menuitem">' + t('我的定制单', 'My commissions') + '</a>' +
        '<button type="button" role="menuitem" data-logout>' + t('退出登录', 'Sign out') + '</button>';
      wrap.appendChild(menu);
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        wrap.classList.toggle('open');
      });
      menu.querySelector('[data-logout]').addEventListener('click', function () { wrap.classList.remove('open'); logout(); });
      document.addEventListener('click', function (e) {
        if (!wrap.contains(e.target)) wrap.classList.remove('open');
      });
    } else {
      btn.addEventListener('click', function (e) { e.preventDefault(); open('login'); });
    }
    acts.insertBefore(wrap, acts.querySelector('.lang-pick') || acts.firstChild);

    // 移动端抽屉入口
    var drawer = $('.drawer');
    if (drawer) {
      var oldD = drawer.querySelector('.drawer-auth');
      if (oldD) oldD.remove();
      var a = document.createElement('a');
      a.href = '#';
      a.className = 'drawer-auth';
      a.textContent = u ? t('账户：', 'Account: ') + (u.name || u.email) : t('登录 / 注册', 'Sign in');
      a.addEventListener('click', function (e) {
        e.preventDefault();
        drawer.classList.remove('open');
        if (u) {
          if (confirm(t('要退出登录吗？', 'Sign out?'))) logout();
        } else open('login');
      });
      drawer.appendChild(a);
    }
  }

  /* ---------------- 定制页门禁 ---------------- */
  function syncCustomGate() {
    if (document.body.dataset.page !== 'custom') return;
    var bespoke = $('#bespoke');
    if (!bespoke) return;
    var u = session();
    var lock = $('#authLock');
    if (u) {
      bespoke.classList.remove('auth-locked');
      if (lock) lock.remove();
      return;
    }
    bespoke.classList.add('auth-locked');
    if (lock) return;
    lock = document.createElement('div');
    lock.id = 'authLock';
    lock.className = 'auth-lock';
    lock.innerHTML = '<b>' + t('定制需要先登录', 'Sign in to start your commission') + '</b>' +
      '<p>' + t('登录后可保存需求单、上传参考图，并提交给客服。', 'Sign in to save your brief, upload references and send it to support.') + '</p>' +
      '<button class="btn btn-gold" type="button">' + t('登录 / 注册', 'Sign in / Register') + '</button>';
    var bzWrap = bespoke.querySelector('.bz-wrap');
    var contentWrap = bespoke.querySelector('.wrap');
    if (bzWrap && bzWrap.parentNode) bzWrap.parentNode.insertBefore(lock, bzWrap);
    else if (contentWrap) contentWrap.insertBefore(lock, contentWrap.firstChild);
    else bespoke.insertBefore(lock, bespoke.firstChild);
    lock.querySelector('button').addEventListener('click', function () { open('login', t('登录后开始定制', 'Sign in to start your commission')); });
  }

  /* ---------------- 其他操作门禁 ---------------- */
  var GATED = '#bzSubmit,#bzSubmit2,#bzToChat,#bzDraft,#bzRedraw,#bzCopy,#bzDownload,#bzWhats,#bzMail,#stageUpload';
  function reasonFor(el) {
    if (el && el.id === 'stageUpload') return t('登录后可以上传自己的图做挂墙预览', 'Sign in to preview your own image on a wall');
    if (el && el.id === 'bzToChat') return t('登录后可以把需求单发给客服', 'Sign in to send your brief to support');
    return t('登录后可以继续定制与提交需求', 'Sign in to continue your commission');
  }
  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest(GATED) : null;
    if (!el) return;
    if (session()) return;
    e.preventDefault();
    e.stopPropagation();
    open('login', reasonFor(el));
  }, true);
  document.addEventListener('submit', function (e) {
    if (e.target && e.target.id === 'inquiryForm' && !session()) {
      e.preventDefault();
      e.stopPropagation();
      open('login', t('登录后可以提交询价', 'Sign in to send an enquiry'));
    }
  }, true);

  /* ---------------- 启动 ---------------- */
  function boot() {
    renderHeader();
    syncCustomGate();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  document.addEventListener('sa-auth', function () { syncCustomGate(); });

  window.SA_AUTH = {
    user: session,
    open: open,
    close: close,
    logout: logout,
    onChange: function (fn) { if (typeof fn === 'function') listeners.push(fn); },
    require: function (reason) {
      if (session()) return true;
      open('login', reason || t('请先登录', 'Please sign in first'));
      return false;
    }
  };
})();