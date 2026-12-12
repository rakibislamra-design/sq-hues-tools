/* SQ Hues Fabric Planning: added to every page by the site after login.
   1. Pages keep calling GitHub as before; those calls now go through the site, which checks
      the person's role and adds the hidden key. No key is kept in the browser any more.
   2. Adds a small account button (name, role, change password, admin, log out). */
(function () {
  var U = window.SQ_USER;
  if (!U) return;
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

  if (window.top !== window) return; /* the account button only on the main window */

  var css = '#sqAcc{position:fixed;right:14px;bottom:14px;z-index:2147483000;font:13px "Segoe UI",Roboto,Arial,sans-serif}' +
    '#sqAcc .b{display:flex;align-items:center;gap:8px;background:#664356;color:#fff;border:0;border-radius:999px;padding:5px 12px 5px 5px;cursor:pointer;box-shadow:0 4px 14px rgba(102,67,86,.35)}' +
    '#sqAcc .av{width:26px;height:26px;border-radius:50%;background:#B7A19B;color:#664356;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:12px}' +
    '#sqAcc .rl{font-size:11px;opacity:.85}' +
    '#sqAcc .m{position:absolute;right:0;bottom:44px;background:#fff;color:#664356;border-radius:12px;box-shadow:0 10px 28px rgba(102,67,86,.3);border-top:4px solid #664356;min-width:240px;padding:10px;display:none}' +
    '#sqAcc.open .m{display:block}' +
    '#sqAcc .m .who{padding:4px 6px 10px;border-bottom:1px solid #E6DFE1;margin-bottom:6px}' +
    '#sqAcc .m .who b{display:block;font-size:14px}#sqAcc .m .who span{color:#7C5D6D;font-size:12px;word-break:break-all}' +
    '#sqAcc .m .tag{display:inline-block;margin-top:6px;padding:2px 8px;border-radius:999px;background:#EFECED;font-size:11px;font-weight:600}' +
    '#sqAcc .m a,#sqAcc .m button.i{display:block;width:100%;text-align:left;background:none;border:0;padding:8px 6px;border-radius:6px;color:#664356;font:inherit;cursor:pointer;text-decoration:none}' +
    '#sqAcc .m a:hover,#sqAcc .m button.i:hover{background:#EFECED}' +
    '#sqDlg{position:fixed;inset:0;background:rgba(61,41,51,.45);z-index:2147483001;display:flex;align-items:center;justify-content:center;font:13px "Segoe UI",Roboto,Arial,sans-serif}' +
    '#sqDlg .c{background:#fff;border-radius:14px;border-top:5px solid #664356;width:min(360px,92vw);padding:18px;color:#664356}' +
    '#sqDlg h3{margin:0 0 12px;font-size:16px}#sqDlg label{display:block;font-size:12px;margin:8px 0 4px;color:#7C5D6D}' +
    '#sqDlg input{width:100%;box-sizing:border-box;padding:8px 10px;border:1px solid #D2C7CB;border-radius:8px;font:inherit}' +
    '#sqDlg .r{display:flex;gap:8px;justify-content:flex-end;margin-top:14px}#sqDlg .r button{border:0;border-radius:8px;padding:8px 14px;font:600 12px inherit;cursor:pointer}' +
    '#sqDlg .ok{background:#664356;color:#fff}#sqDlg .no{background:#EFECED;color:#664356}#sqDlg .e{color:#AF4F5A;font-size:12px;min-height:16px;margin-top:8px}' +
    '@media (max-width:760px){#sqAcc{right:10px;bottom:10px}#sqAcc .b{padding:4px}#sqAcc .b>span:last-child{display:none}#sqAcc .av{width:30px;height:30px}}' +
    '#sqLost{position:fixed;left:50%;top:14px;transform:translateX(-50%);background:#AF4F5A;color:#fff;padding:10px 16px;border-radius:10px;z-index:2147483002;font:13px "Segoe UI",Roboto,Arial,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.25)}#sqLost a{color:#fff;font-weight:700;margin-left:8px}';

  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var ROLE = { viewer: 'Viewer', editor: 'Editor', admin: 'Admin' }[U.role] || U.role;
  var label = U.name || U.email.split('@')[0];
  var ini = label.split(/[\s._-]+/).filter(Boolean).slice(0, 2).map(function (x) { return x[0].toUpperCase(); }).join('') || 'U';

  function build() {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var w = document.createElement('div'); w.id = 'sqAcc';
    w.innerHTML = '<button class="b" type="button" title="Your account"><span class="av">' + esc(ini) + '</span><span>' + esc(label) +
      ' <span class="rl">· ' + esc(ROLE) + '</span></span></button>' +
      '<div class="m"><div class="who"><b>' + esc(U.name || label) + '</b><span>' + esc(U.email) + '</span><br><span class="tag">' + esc(ROLE) +
      (EDIT ? ' · can upload and save' : ' · view only') + '</span></div>' +
      (U.role === 'admin' ? '<a href="/admin">Admin: users and activity</a>' : '') +
      '<button class="i" type="button" data-a="pw">Change password</button>' +
      '<button class="i" type="button" data-a="out">Log out</button></div>';
    document.body.appendChild(w);
    w.querySelector('.b').addEventListener('click', function (e) { e.stopPropagation(); w.classList.toggle('open'); });
    document.addEventListener('click', function (e) { if (!w.contains(e.target)) w.classList.remove('open'); });
    w.querySelector('[data-a=out]').addEventListener('click', function () {
      origFetch('/api/logout', { method: 'POST', credentials: 'same-origin' }).finally(function () { location.href = '/login'; });
    });
    w.querySelector('[data-a=pw]').addEventListener('click', function () { w.classList.remove('open'); pwDialog(); });
  }

  function pwDialog() {
    var d = document.createElement('div'); d.id = 'sqDlg';
    d.innerHTML = '<div class="c"><h3>Change password</h3><label>Current password</label><input type="password" id="sqO" autocomplete="current-password">' +
      '<label>New password (at least 8 characters)</label><input type="password" id="sqN" autocomplete="new-password">' +
      '<label>New password again</label><input type="password" id="sqN2" autocomplete="new-password"><div class="e" id="sqE"></div>' +
      '<div class="r"><button class="no" type="button">Cancel</button><button class="ok" type="button">Save</button></div></div>';
    document.body.appendChild(d);
    d.querySelector('.no').onclick = function () { d.remove(); };
    d.querySelector('.ok').onclick = function () {
      var o = d.querySelector('#sqO').value, n = d.querySelector('#sqN').value, n2 = d.querySelector('#sqN2').value, e = d.querySelector('#sqE');
      if (n !== n2) { e.textContent = 'The two new passwords are not the same.'; return; }
      origFetch('/api/password', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ old: o, new: n }) })
        .then(function (r) { return r.json(); }).then(function (j) {
          if (j.ok) { d.querySelector('.c').innerHTML = '<h3>Password changed</h3><p>Your other devices have been logged out.</p><div class="r"><button class="ok" type="button">OK</button></div>'; d.querySelector('.ok').onclick = function () { d.remove(); }; }
          else e.textContent = j.error || 'Could not change the password.';
        });
    };
  }

  var shown = false;
  function lost() {
    if (shown || window.top !== window) return; shown = true;
    var t = document.createElement('div'); t.id = 'sqLost';
    t.innerHTML = 'You have been logged out. <a href="/login?next=' + encodeURIComponent(location.pathname + location.search) + '">Log in again</a>';
    (document.body || document.documentElement).appendChild(t);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
