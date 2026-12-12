/* SQ Hues Fabric Planning: added to every page by the site after login.
   1. Pages keep calling GitHub as before; those calls now go through the site, which checks
      the person's role and adds the hidden key. No key is kept in the browser any more.
   2. Loads the menu and profile (nav.js). */
(function () {
  var U = window.SQ_USER;
  if (!U) return;
  /* the home side bar remembers if it was open, before the page draws (no jump) */
  try { if (localStorage.getItem('sqhues.navWide') === '1') document.documentElement.classList.add('sqnav-wide'); } catch (e) {}
  if (window.top === window) { var ns = document.createElement('script'); ns.src = '/nav.js'; ns.async = false; document.head.appendChild(ns); }
  var EDIT = U.role === 'editor' || U.role === 'admin';
  var MARK = 'site-login';
  var OWNER = 'rakibislamra-design', REPO = 'sq-hues-tools';

  /* pages decide "can save" by looking for a key: give editors a placeholder, take it away from viewers */
  try {
    if (EDIT) localStorage.setItem('sqhues.sitekey', MARK);
    else localStorage.removeItem('sqhues.sitekey');
    var c = {};
    try { c = JSON.parse(localStorage.getItem('docmaster-gh-v1') || '{}') || {}; } catch (e) { c = {}; }
    if (EDIT) { c.token = MARK; c.owner = OWNER; c.repo = REPO; } else { delete c.token; }
    localStorage.setItem('docmaster-gh-v1', JSON.stringify(c));
  } catch (e) {}

  /* send GitHub calls through the site */
  var API = 'https://api.github.com/repos/' + OWNER + '/' + REPO;
  var RAW = 'https://raw.githubusercontent.com/' + OWNER + '/' + REPO + '/';
  function route(u) {
    if (typeof u !== 'string') return null;
    var l = u.toLowerCase();
    if (l.indexOf(API.toLowerCase() + '/') === 0) return '/api/gh' + u.slice(API.length);
    if (l.indexOf(RAW.toLowerCase()) === 0) return '/api/raw/' + u.slice(RAW.length);
    return null;
  }
  var origFetch = window.fetch.bind(window);
  window.fetch = function (input, init) {
    var isReq = typeof Request !== 'undefined' && input instanceof Request;
    var url = isReq ? input.url : String(input);
    var to = route(url);
    if (!to) return origFetch(input, init);
    var o = {};
    if (init) for (var k in init) o[k] = init[k];
    else if (isReq) { o.method = input.method; o.headers = input.headers; if (input.method !== 'GET' && input.method !== 'HEAD') o.body = input.body; }
    var h = new Headers(o.headers || {});
    h.delete('Authorization');
    o.headers = h;
    o.credentials = 'same-origin';
    delete o.mode;
    /* a file read by its commit id never changes: drop the no-cache bits so repeat visits load from the browser */
    var fixed = /^\/api\/raw\/[0-9a-f]{40}\//i.test(to) || /^\/api\/gh\/git\/(commits|trees|blobs)\/[0-9a-f]{40}/i.test(to);
    if (fixed && (!o.method || o.method === 'GET')) { to = to.replace(/\?.*$/, ''); delete o.cache; }
    return origFetch(to, o).then(function (r) {
      if (r.status === 401) lost();
      return r;
    });
  };

  /* viewers: pages that used to ask for a site key now say "view only" instead */
  if (!EDIT) {
    var OLD = [/(kept on this device|not shared yet)\s*·\s*(add|not saved)[^·]*?(key|site)[^·]*$/i, /add the (site )?key[^.]*\.?/i, /paste the key first\.?/i];
    var VIEW = 'view only · ask the admin for editor access to save';
    var fix = function (n) {
      var t = n.nodeValue;
      if (!t || !/key/i.test(t)) return;
      for (var i = 0; i < OLD.length; i++) if (OLD[i].test(t)) { n.nodeValue = t.replace(OLD[i], VIEW); return; }
    };
    var sweep = function (root) {
      var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
      while (w.nextNode()) fix(w.currentNode);
    };
    var start = function () {
      sweep(document.body);
      new MutationObserver(function (ms) {
        ms.forEach(function (m) {
          if (m.type === 'characterData') fix(m.target);
          else m.addedNodes.forEach(function (n) { if (n.nodeType === 3) fix(n); else if (n.nodeType === 1) sweep(n); });
        });
      }).observe(document.body, { childList: true, subtree: true, characterData: true });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  }

  /* dashboards drawn inside frames on the same page get the phone fixes too */
  function frameCss(f) {
    var go = function () {
      try {
        var d = f.contentDocument;
        if (!d || !d.head || d.querySelector('link[data-sq-mobile]')) return;
        var l = d.createElement('link');
        l.rel = 'stylesheet'; l.href = location.origin + '/mobile.css'; l.setAttribute('data-sq-mobile', '');
        d.head.appendChild(l);
        d.addEventListener('click', function (ev) {
          var t = ev.target.closest && window.top.SQ_NAVTRIG && ev.target.closest(window.top.SQ_NAVTRIG);
          if (t && window.top.SQNav) { ev.preventDefault(); ev.stopPropagation(); window.top.SQNav.open(); }
        }, true);
      } catch (e) {}
    };
    f.addEventListener('load', go); go();
  }
  var startFrames = function () {
    document.querySelectorAll('iframe').forEach(frameCss);
    new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        m.addedNodes.forEach(function (n) {
          if (n.nodeType !== 1) return;
          if (n.tagName === 'IFRAME') frameCss(n); else if (n.querySelectorAll) n.querySelectorAll('iframe').forEach(frameCss);
        });
      });
    }).observe(document.documentElement, { childList: true, subtree: true });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startFrames); else startFrames();

  var LOSTCSS = '#sqLost{position:fixed;left:50%;top:14px;transform:translateX(-50%);background:#AF4F5A;color:#fff;padding:10px 16px;border-radius:10px;z-index:2147483002;font:13px "Segoe UI",Roboto,Arial,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.25)}#sqLost a{color:#fff;font-weight:700;margin-left:8px}';

  var shown = false;
  function lost() {
    if (shown || window.top !== window) return; shown = true;
    var st = document.createElement('style'); st.textContent = LOSTCSS; document.head.appendChild(st);
    var t = document.createElement('div'); t.id = 'sqLost';
    t.innerHTML = 'You have been logged out. <a href="/login?next=' + encodeURIComponent(location.pathname + location.search) + '">Log in again</a>';
    (document.body || document.documentElement).appendChild(t);
  }

})();
