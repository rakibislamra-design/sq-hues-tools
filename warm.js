/* SQ Hues: keeps every report ready in this browser, so each one opens at once with the latest figures.
   Runs quietly on any page after login (loaded by nav.js; never on the login page, never inside frames).
   - Every minute (and on coming back to the tab) it asks GitHub, with one small call per data branch, whether anything new was saved.
   - When something is new it downloads it now, in the background, into the same place the report reads from:
       Line Plan / T33 / Hanger / PFP (data → dashboard.json), FOC (data → foc.json), Knit Q and Yarn Shortage (tab-links),
       Dye Q (doc-master-data), AOP (aop-data), Sales sign-off (sales-data).
   - Every 10 minutes it asks the app helper (sw.js) to refresh its saved copy of each page, so a page you never opened also opens at once. */
(function () {
  'use strict';
  if (window.__sqWarm || window.top !== window || /^\/login/.test(location.pathname)) return;
  window.__sqWarm = 1;
  var O = 'rakibislamra-design', R = 'sq-hues-tools', A = 'https://api.github.com/repos/' + O + '/' + R;
  var PAGES = ['/', '/ott-updater', '/foc', '/knit-queue', '/single-raw-yarn-shortage', '/doc-master', '/aop-wip', '/sales-signoff', '/planning-meeting', '/loading-plan'];
  function raw(sha, p) { return 'https://raw.githubusercontent.com/' + O + '/' + R + '/' + sha + '/' + encodeURIComponent(p); }
  function txt(u) { return fetch(u).then(function (r) { return r.ok ? r.text() : null; }).catch(function () { return null; }); }
  function js(u) { return txt(u).then(function (t) { try { return t ? JSON.parse(t) : null; } catch (e) { return null; } }); }
  function shaOf(br) {
    return fetch(A + '/commits/' + br + '?t=' + Date.now(), { headers: { Accept: 'application/vnd.github.sha' }, cache: 'no-store' })
      .then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) { t = (t || '').trim(); return /^[0-9a-f]{40}$/.test(t) ? t : null; }).catch(function () { return null; });
  }
  /* the same small browser stores the reports use */
  function db(name) { return new Promise(function (ok, no) { var q = indexedDB.open(name, 1); q.onupgradeneeded = function () { q.result.createObjectStore('kv'); }; q.onsuccess = function () { ok(q.result); }; q.onerror = function () { no(q.error); }; }); }
  function get(name, k) { return db(name).then(function (d) { return new Promise(function (ok) { var g = d.transaction('kv').objectStore('kv').get(k); g.onsuccess = function () { ok(g.result || null); }; g.onerror = function () { ok(null); }; }); }).catch(function () { return null; }); }
  function put(name, k, v) { return db(name).then(function (d) { d.transaction('kv', 'readwrite').objectStore('kv').put(v, k); }).catch(function () {}); }
  function ls(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  var JOBS = {
    /* Line Plan, T33, Hanger, PFP, Capacity… and FOC */
    data: function (sha) {
      return get('sqhues-ott', 'dash').then(function (c) {
        if (c && c.sha === sha) return;
        return txt(raw(sha, 'dashboard.json')).then(function (t) { if (t) return put('sqhues-ott', 'dash', { sha: sha, txt: t, at: Date.now() }); });
      }).then(function () {
        return js(A + '/git/commits/' + sha).then(function (cm) {
          if (!cm || !cm.tree) return;
          return js(A + '/git/trees/' + cm.tree.sha).then(function (tr) {
            var T = (tr && tr.tree) || [], b = T.filter(function (x) { return x.path === 'line-plan-foc-aop-hanger.xlsx'; })[0], f = T.filter(function (x) { return x.path === 'foc.json'; })[0];
            if (!b || !f) return;
            var old = ls('sqhues.foc.v1'); if (old && old.blob === b.sha) return;
            return js(raw(sha, 'foc.json')).then(function (x) {
              if (!x || x.src !== b.sha || !x.rows) return;
              delete x.src; x.blob = b.sha; x.at = cm.committer && cm.committer.date; if (old && old.edits) x.edits = old.edits;
              lsSet('sqhues.foc.v1', x);
            });
          });
        });
      });
    },
    /* Knit Q and Single Raw Yarn Shortage */
    'tab-links': function (sha) {
      return ['knit-queue-link.json', 'single-raw-yarn-link.json'].reduce(function (p, F) {
        return p.then(function () {
          return get('sqhues-tabs', 'tab:' + F).then(function (c) {
            if (c && c.sha === sha) return;
            return js(raw(sha, F)).then(function (j) {
              if (!j || !(typeof j.url === 'string' || j.file)) return;
              return (j.file ? txt(raw(sha, j.file)) : Promise.resolve(null)).then(function (h) { if (j.file && !h) return; return put('sqhues-tabs', 'tab:' + F, { sha: sha, rec: j, h: h }); });
            });
          });
        });
      }, Promise.resolve());
    },
    /* Dye Q */
    'doc-master-data': function (sha) {
      return get('sqhues-dq', 'doc-master-data').then(function (c) {
        if (c && c.sha === sha) return;
        return js(raw(sha, 'latest.json')).then(function (L) {
          if (!L) return;
          return (L.dyeq ? txt(raw(sha, 'Dye Q Dashboard.html')) : Promise.resolve(null)).then(function (h) { return put('sqhues-dq', 'doc-master-data', { sha: sha, latest: L, html: h }); });
        });
      });
    },
    /* AOP WIP */
    'aop-data': function (sha) { return js(raw(sha, 'aop-wip.json')).then(function (j) { if (j) lsSet('sqhues.aop.snap', j); }); },
    /* Sales sign-off: only when the site has newer figures than this browser */
    'sales-data': function (sha) {
      return js(raw(sha, 'sales.json')).then(function (j) {
        if (!j || !j.d) return;
        var mine = ls('sqhues.sales.v1'), lt = Date.parse((mine && mine.d && mine.d.savedAt) || 0) || 0, st = Date.parse(j.at || j.d.savedAt || 0) || 0;
        if (st <= lt) return;
        if (mine && mine.d && mine.d._scope) j.d._scope = mine.d._scope;
        lsSet('sqhues.sales.v1', { v: 1, d: j.d });
        return js(raw(sha, 'sales-shot.json')).then(function (s) { try { if (s && s.url) localStorage.setItem('sqhues.sales.shot.v1', JSON.stringify(s)); } catch (e) {} });
      });
    }
  };

  var busy = false;
  function run() {
    if (busy || document.hidden || !navigator.onLine) return;
    busy = true;
    var seen = ls('sqhues.warm') || {};
    Object.keys(JOBS).reduce(function (p, br) {
      return p.then(function () {
        return shaOf(br).then(function (sha) {
          if (!sha || seen[br] === sha) return;
          return Promise.resolve(JOBS[br](sha)).then(function () { seen[br] = sha; lsSet('sqhues.warm', seen); }).catch(function () {});
        });
      });
    }, Promise.resolve()).then(pages, pages).then(function () { busy = false; });
  }
  /* pages: the app helper refreshes its saved copy of each page (small "has it changed?" checks) */
  function pages() {
    var sw = navigator.serviceWorker && navigator.serviceWorker.controller; if (!sw) return;
    var t = +(localStorage.getItem('sqhues.warm.pages') || 0); if (Date.now() - t < 10 * 60 * 1000) return;
    try { localStorage.setItem('sqhues.warm.pages', String(Date.now())); } catch (e) {}
    sw.postMessage({ warm: PAGES });
  }
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('/sw.js').catch(function () {});
    /* the login ran out: go to the login page instead of showing an old copy */
    navigator.serviceWorker.addEventListener('message', function (e) { if (e.data && e.data.sq === 'relogin') location.href = '/login?next=' + encodeURIComponent(location.pathname + location.search); });
  }
  var start = function () { setTimeout(run, 2500); setInterval(run, 60000); document.addEventListener('visibilitychange', function () { if (!document.hidden) run(); }); };
  if (document.readyState === 'complete') start(); else addEventListener('load', start);
})();
