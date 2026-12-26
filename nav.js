/* Fabric Planning Tools: the menu and your profile, on every page.
   Home: the left side bar (folded to icons until you click the logo).
   Dashboards: click the page's Q logo to open the same list.
   ===== EDIT HERE to add, rename or remove a page: the MENU list below. =====
   icon = one of the names in ICONS; status "soon" shows "will be live soon". */
(function () {
  if (window.top !== window || window.SQNav) return;
  var U = window.SQ_USER;
  if (!U) return;

  var MENU = [
    { sec: 'REPORT', items: [
      { group: 'Line Plan', link: 'ott-updater.html?view=pp', icon: 'lp', items: [
        { name: 'Insight', link: 'ott-updater.html?view=lps' },
        { name: 'Mill Queue', link: 'ott-updater.html?view=mq' },
        { name: 'Yarn Shortage', link: 'ott-updater.html?view=ys' },
        { name: 'Hanger', link: 'ott-updater.html?view=hg' },
        { name: 'Capacity', link: 'ott-updater.html?view=cap' },
        { name: 'Plan vs Performance', link: 'ott-updater.html?view=pp' }
      ]},
      { name: 'T33', link: 'ott-updater.html?view=t33', icon: 't33' },
      { name: 'FOC', link: 'foc.html', icon: 'foc' },
      { group: 'AOP / PFP', link: 'aop-wip.html', icon: 'aop', items: [
        { name: 'PFP Plan to Performance', link: 'ott-updater.html?view=pfp' },
        { name: 'AOP WIP Status', link: 'aop-wip.html' }
      ]},
      { group: 'Dye Q / Knit Q', link: 'doc-master.html?view=dyeq', icon: 'dye', items: [
        { name: 'Dye Q', link: 'doc-master.html?view=dyeq' },
        { name: 'Knit Q', link: 'knit-queue.html' }
      ]},
      { name: 'Single Raw Yarn Shortage', link: 'single-raw-yarn-shortage.html', icon: 'yarn' },
      { group: 'Sales Sign-off', link: 'sales-signoff.html', icon: 'sales', items: [
        { name: 'Dynamic Dashboard', link: 'sales-signoff.html' },
        { name: 'Original Report', link: 'sales-signoff-report.html' }
      ]}
    ]},
    { sec: 'DAILY UPDATE', items: [
      { name: '280+217 Update', link: 'doc-master.html', icon: 'doc' },
      { name: 'OTT Updater', link: 'ott-updater.html?view=pp', icon: 'ott' },
      { name: 'Daily Loading Plan', link: 'loading-plan.html', icon: 'load' }
    ]},
    { sec: 'WEEKLY PLAN', items: [
      { name: 'Weekly planning meeting', link: 'planning-meeting.html', icon: 'meet' }
    ]}
  ];
  /* ===================================================================== */

  var ICONS = {
    home: '<path d="M3 11l9-7 9 7v9H3z"/><path d="M9 20v-6h6v6"/>',
    lp: '<path d="M4 20V10M10 20V5M16 20v-7M22 20H2"/><path d="M4 7l6-3 6 5 5-4"/>',
    t33: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3.5 2.5"/>',
    foc: '<path d="M20 12v8H4v-8M2 7h20v5H2zM12 20V7"/><path d="M12 7H8a2.5 2.5 0 0 1 0-5c3 0 4 5 4 5zM12 7h4a2.5 2.5 0 0 0 0-5c-3 0-4 5-4 5z"/>',
    aop: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    dye: '<path d="M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z"/>',
    yarn: '<circle cx="12" cy="12" r="8.5"/><path d="M5.5 7.5c4 1.5 9 6 11 11.5M9 3.8c1 4 5.5 10 11.2 11"/>',
    sales: '<path d="M4 19V5M4 19h16"/><path d="M8 15l3-4 3 2 5-6"/><path d="M15 7h4v4"/>',
    doc: '<rect x="8" y="3" width="13" height="13" rx="2"/><path d="M16 16v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2h3"/>',
    ott: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 9v11"/>',
    load: '<rect x="3" y="5" width="18" height="15" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M7 14h4M7 17h7"/>',
    meet: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 16v4M8 20h8M7 12l3-3 2 2 4-4"/>',
    chev: '<path d="M9 6l6 6-6 6"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    out: '<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4"/><path d="M10 8l-4 4 4 4M6 12h10"/>'
  };
  var LOGO = '/q-collection.png';
  /* the page's own Q logo: clicking it opens this menu */
  var TRIG = window.SQ_NAVTRIG = 'a.qlg, a.qlgh, a.qhome, .qlogo, .barlogo, a[href="index.html"][title="Home"]';

  var ic = function (k, c) { return '<svg' + (c ? ' class="' + c + '"' : '') + ' viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[k] || ICONS.lp) + '</svg>'; };
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var ls = function (k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; };
  var ROLE = { viewer: 'Viewer', editor: 'Editor', admin: 'Admin' }[U.role] || U.role;
  var CAN = U.role === 'editor' || U.role === 'admin';
  var dispName = function () { return U.name || U.email.split('@')[0]; };
  var initials = function () { return dispName().split(/[\s._-]+/).filter(Boolean).slice(0, 2).map(function (x) { return x[0].toUpperCase(); }).join('') || 'U'; };

  var CSS = '' +
    '.sqn{--q:#664356;--q60:#957B87;--q40:#B29EA6;--q20:#D2C7CB;--q10:#E6DFE1;--q5:#EFECED;--ln:#E6E0E2;font-family:"Segoe UI",system-ui,-apple-system,Arial,sans-serif;color:#2B2027;box-sizing:border-box;background:#FAF8F9;display:flex;flex-direction:column;gap:4px}' +
    '.sqn *{box-sizing:border-box}' +
    '.sqn svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}' +
    '.sqn-hd{display:flex;align-items:center;gap:11px;padding:2px 2px 12px}' +
    '.sqn-logo{width:50px;height:50px;border-radius:13px;background:var(--q);border:0;padding:0;display:grid;place-items:center;cursor:pointer;flex:none;box-shadow:0 4px 12px rgba(102,67,86,.28);transition:transform .15s}' +
    '.sqn-logo:hover{transform:scale(1.05)}.sqn-logo img{width:40px;height:auto;display:block}' +
    '.sqn-br{min-width:0;flex:1}.sqn-br b{display:block;font-size:14.5px;line-height:1.15;color:var(--q);white-space:nowrap}.sqn-br span{display:block;font-size:10.5px;color:#7A6F75;margin-top:2px}' +
    '.sqn-x{border:0;background:none;color:var(--q60);width:32px;height:32px;border-radius:9px;cursor:pointer;display:grid;place-items:center}.sqn-x:hover{background:var(--q5);color:var(--q)}' +
    '.sqn-home{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:11px;background:var(--q);color:#fff!important;text-decoration:none;font-weight:600;font-size:13.5px;margin-bottom:2px}' +
    '.sqn-home:hover{background:#7C5D6D}' +
    '.sqn-list{flex:1;overflow-y:auto;overflow-x:hidden;margin:0 -4px;padding:0 4px}' +
    '.sqn-sec{font:700 10.5px "Segoe UI",system-ui,sans-serif;letter-spacing:.08em;color:var(--q60);margin:14px 6px 6px;white-space:nowrap}' +
    '.sqn-box{background:#fff;border:1px solid var(--ln);border-radius:11px;margin:0 0 7px;box-shadow:0 1px 2px rgba(102,67,86,.04)}' +
    '.sqn-it{display:flex;align-items:center;gap:10px;padding:9px 6px 9px 12px;border-radius:10px;cursor:pointer;font-size:13.5px;font-weight:600;color:var(--q);min-height:42px;text-decoration:none}' +
    '.sqn-it:hover{background:var(--q5)}' +
    '.sqn-it.on{background:var(--q10)}' +
    '.sqn-nm{flex:1;min-width:0;line-height:1.25}' +
    '.sqn-tg{border:0;background:none;color:var(--q60);width:30px;height:30px;border-radius:8px;display:grid;place-items:center;cursor:pointer;flex:none}' +
    '.sqn-tg:hover{background:#fff;color:var(--q)}.sqn-tg svg{width:14px;height:14px;transition:transform .2s}' +
    '.sqn-box.open .sqn-tg svg{transform:rotate(90deg)}' +
    '.sqn-sub{display:none;margin:0 8px 8px 22px;border-left:1.5px solid var(--q20);padding-left:8px}' +
    '.sqn-box.open .sqn-sub{display:block}' +
    '.sqn-s{display:block;padding:7px 8px;border-radius:8px;font-size:12.8px;color:#4a3f45;text-decoration:none}' +
    '.sqn-s:hover{background:var(--q5);color:var(--q)}.sqn-s.on{background:var(--q10);color:var(--q);font-weight:600}' +
    '.sqn-me{display:flex;align-items:center;gap:10px;width:100%;margin-top:8px;padding:9px 10px;border:1px solid var(--ln);border-radius:13px;background:#fff;cursor:pointer;font:inherit;text-align:left;color:inherit}' +
    '.sqn-me:hover{border-color:var(--q20);background:var(--q5)}' +
    '.sqn-av{width:34px;height:34px;border-radius:50%;background:var(--q);color:#fff;display:grid;place-items:center;font:700 13px "Segoe UI",sans-serif;flex:none}' +
    '.sqn-mt{min-width:0;flex:1}.sqn-mt b{display:block;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sqn-mt span{display:block;font-size:11px;color:#7A6F75}' +
    '.sqn-me>svg{width:14px;height:14px;color:var(--q60);transform:rotate(-90deg)}' +
    /* home: docked side bar, folded to icons until the logo is clicked */
    '.sqn-dock{position:sticky;top:0;height:100vh;padding:16px 12px 14px;border-right:1px solid var(--ln);width:76px;transition:width .2s ease;overflow:hidden;z-index:30}' +
    'html.sqnav-wide .sqn-dock{width:268px}' +
    'html:not(.sqnav-wide) .sqn-dock .sqn-hd{justify-content:center}' +
    'html:not(.sqnav-wide) .sqn-dock :is(.sqn-br,.sqn-nm,.sqn-tg,.sqn-sub,.sqn-mt,.sqn-me>svg,.sqn-home span){display:none}' +
    'html:not(.sqnav-wide) .sqn-dock .sqn-sec{font-size:0;height:1px;background:var(--ln);margin:12px 8px}' +
    'html:not(.sqnav-wide) .sqn-dock :is(.sqn-it,.sqn-home){justify-content:center;padding:11px 0}' +
    'html:not(.sqnav-wide) .sqn-dock .sqn-me{justify-content:center;padding:7px 0;border-color:transparent;background:none}' +
    'html:not(.sqnav-wide) .sqn-dock .sqn-list{scrollbar-width:none}' +
    /* other pages: opens over the page */
    '.sqn-dr{position:fixed;left:0;top:0;bottom:0;width:min(290px,86vw);padding:16px 14px 14px;z-index:2147482600;transform:translateX(-105%);transition:transform .22s ease;box-shadow:0 0 40px rgba(43,32,39,.25);visibility:hidden}' +
    '.sqn-dr.open{transform:none;visibility:visible}' +
    '.sqn-scr{position:fixed;inset:0;background:rgba(43,32,39,.35);z-index:2147482500;opacity:0;pointer-events:none;transition:opacity .2s}' +
    '.sqn-scr.open{opacity:1;pointer-events:auto}' +
    '@media (max-width:760px){.sqn-dock{position:fixed;left:0;top:0;bottom:0;height:auto;width:min(290px,86vw)!important;transform:translateX(-105%);transition:transform .22s ease;box-shadow:0 0 40px rgba(43,32,39,.25);z-index:2147482600}' +
    '.sqn-dock.open{transform:none}.sqn-dock :is(.sqn-br,.sqn-nm,.sqn-tg,.sqn-mt,.sqn-home span){display:revert!important}.sqn-dock .sqn-box.open .sqn-sub{display:block!important}' +
    '.sqn-dock .sqn-sec{font-size:10.5px!important;height:auto!important;background:none!important;margin:14px 6px 6px!important}.sqn-dock :is(.sqn-it,.sqn-home){justify-content:flex-start!important;padding:9px 6px 9px 12px!important}' +
    '.sqn-dock .sqn-me{justify-content:flex-start!important;padding:9px 10px!important;border-color:var(--ln)!important;background:#fff!important}.sqn-dock .sqn-hd{justify-content:flex-start!important}}' +
    /* profile menu and dialogs */
    '.sqn-pop{position:fixed;z-index:2147482700;width:260px;background:#fff;border-radius:14px;border-top:4px solid #664356;box-shadow:0 14px 36px rgba(43,32,39,.28);padding:12px;font:13px "Segoe UI",system-ui,sans-serif;color:#2B2027}' +
    '.sqn-pop .who{display:flex;gap:10px;align-items:center;padding:2px 2px 12px;border-bottom:1px solid #E6DFE1;margin-bottom:6px}' +
    '.sqn-pop .who .sqn-av{width:44px;height:44px;font-size:16px}' +
    '.sqn-pop .who b{display:block;font-size:14.5px;color:#664356}.sqn-pop .who div>span{display:block;font-size:11.5px;color:#7A6F75;word-break:break-all}' +
    '.sqn-pop .who div>span.tag{display:inline-block;margin-top:5px;padding:2px 8px;border-radius:999px;background:#EFECED;color:#664356;font-size:10.5px;font-weight:700}' +
    '.sqn-pop a,.sqn-pop button{display:flex;align-items:center;gap:10px;width:100%;text-align:left;background:none;border:0;padding:9px 8px;border-radius:8px;color:#664356;font:inherit;cursor:pointer;text-decoration:none}' +
    '.sqn-pop a:hover,.sqn-pop button:hover{background:#EFECED}.sqn-pop svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}' +
    '.sqn-pop .lo{color:#AF4F5A}' +
    '.sqn-rq{margin-left:auto;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#AF4F5A;color:#fff;font:700 10.5px/18px "Segoe UI",sans-serif;font-style:normal;text-align:center}.sqn-rq[hidden]{display:none}' +
    '.sqn-has{position:relative}.sqn-has::after{content:"";position:absolute;top:-1px;right:-1px;width:10px;height:10px;border-radius:50%;background:#AF4F5A;border:2px solid #fff}' +
    '#sqDlg{position:fixed;inset:0;background:rgba(61,41,51,.45);z-index:2147482800;display:flex;align-items:center;justify-content:center;font:13px "Segoe UI",Roboto,Arial,sans-serif}' +
    '#sqDlg .c{background:#fff;border-radius:14px;border-top:5px solid #664356;width:min(360px,92vw);padding:18px;color:#664356}' +
    '#sqDlg h3{margin:0 0 12px;font-size:16px}#sqDlg label{display:block;font-size:12px;margin:8px 0 4px;color:#7C5D6D}' +
    '#sqDlg input{width:100%;box-sizing:border-box;padding:9px 10px;border:1px solid #D2C7CB;border-radius:8px;font:inherit;color:#2B2027}#sqDlg input:focus{outline:2px solid #B29EA6;border-color:#957B87}' +
    '#sqDlg input[readonly]{background:#F3F0F2;color:#7A6F75}' +
    '#sqDlg .r{display:flex;gap:8px;justify-content:flex-end;margin-top:14px}#sqDlg .r button{border:0;border-radius:8px;padding:8px 14px;font:600 12.5px "Segoe UI",sans-serif;cursor:pointer}' +
    '#sqDlg .ok{background:#664356;color:#fff}#sqDlg .ok:disabled{background:#B29EA6}#sqDlg .no{background:#EFECED;color:#664356}#sqDlg .e{color:#AF4F5A;font-size:12px;min-height:16px;margin-top:8px}' +
    '#sqnFab{position:fixed;left:0;top:50%;transform:translateY(-50%);z-index:2147482400;width:30px;height:58px;border-radius:0 12px 12px 0;border:0;background:#664356;display:grid;place-items:center;cursor:pointer;box-shadow:0 6px 16px rgba(102,67,86,.35);padding:0;transition:width .15s}#sqnFab:hover{width:40px}#sqnFab img{width:24px}' +
    /* the page logos open the menu; the OTT page\'s own small menu button is no longer needed */
    '.qpg{display:none!important}' +
    ':is(a.qlg,a.qlgh,a.qhome,.qlogo,.barlogo){cursor:pointer}';

  /* ---------- where am I ---------- */
  var here = (location.pathname.replace(/^\//, '').replace(/\.html$/, '') || 'index').toLowerCase();
  var qs = new URLSearchParams(location.search);
  var curView = qs.get('view') || (here === 'ott-updater' ? ls('sqhues.view') : null);
  function isOn(link) {
    if (!link) return false;
    var m = /^\/?([^?#]+?)(?:\.html)?(?:\?(.*))?$/.exec(link);
    if (!m || m[1].toLowerCase() !== here) return false;
    var v = new URLSearchParams(m[2] || '').get('view');
    return v ? v === curView : !qs.get('view');
  }
  function go(it) {
    if (it.status === 'soon') return;
    var v = /ott-updater\.html\?view=([a-z0-9]+)/.exec(it.link);
    if (v) ls('sqhues.view', v[1]);
    location.href = /^https?:/.test(it.link) ? it.link : '/' + it.link.replace(/^\//, '');
  }
  var OPEN = (function () { try { return JSON.parse(ls('sqhues.navOpen') || '[]') || []; } catch (e) { return []; } })();

  function listHtml() {
    return MENU.map(function (sec, si) {
      return '<div class="sqn-sec">' + esc(sec.sec) + '</div>' + sec.items.map(function (it, ii) {
        var k = si + '.' + ii;
        if (it.group) {
          var on = it.items.some(function (c) { return isOn(c.link); });
          var open = on || OPEN.indexOf(it.group) >= 0;
          return '<div class="sqn-box grp' + (open ? ' open' : '') + '" data-g="' + esc(it.group) + '">' +
            '<div class="sqn-it' + (on ? ' on' : '') + '" role="link" tabindex="0" data-k="' + k + '" title="' + esc(it.group) + '">' + ic(it.icon) +
            '<span class="sqn-nm">' + esc(it.group) + '</span><button class="sqn-tg" type="button" aria-label="Show the list">' + ic('chev') + '</button></div>' +
            '<div class="sqn-sub">' + it.items.map(function (c, ci) {
              return '<a class="sqn-s' + (isOn(c.link) ? ' on' : '') + '" href="/' + esc(c.link) + '" data-k="' + k + '.' + ci + '">' + esc(c.name) + '</a>';
            }).join('') + '</div></div>';
        }
        return '<div class="sqn-box"><div class="sqn-it' + (isOn(it.link) ? ' on' : '') + '" role="link" tabindex="0" data-k="' + k + '" title="' + esc(it.name) + '">' +
          ic(it.icon) + '<span class="sqn-nm">' + esc(it.name) + '</span></div></div>';
      }).join('');
    }).join('');
  }
  function meHtml() {
    return '<span class="sqn-av">' + esc(initials()) + '</span><span class="sqn-mt"><b>' + esc(dispName()) +
      '</b><span>' + esc(ROLE) + (CAN ? ' · can save' : ' · view only') + '</span></span>' + ic('chev');
  }
  function panelHtml(drawer) {
    return '<div class="sqn-hd"><button class="sqn-logo" type="button" title="' + (drawer ? 'Close the menu' : 'Show / hide the menu') + '"><img src="' + LOGO + '" alt="Q Collection"></button>' +
      '<div class="sqn-br"><b>Fabric Planning Tools</b><span>Quality Seeks Quality</span></div>' +
      (drawer ? '<button class="sqn-x" type="button" aria-label="Close">' + ic('x') + '</button>' : '') + '</div>' +
      '<a class="sqn-home" href="/" title="Home">' + ic('home') + '<span>Home</span></a>' +
      '<div class="sqn-list">' + listHtml() + '</div>' +
      '<button class="sqn-me" type="button" title="Your profile">' + meHtml() + '</button>';
  }

  var root, scrim, dock = false;
  function wire(el) {
    el.addEventListener('click', function (e) {
      var t = e.target;
      if (t.closest('.sqn-logo')) { e.preventDefault(); if (dock && innerWidth > 760) setWide(!document.documentElement.classList.contains('sqnav-wide')); else close(); return; }
      if (t.closest('.sqn-x')) { close(); return; }
      if (t.closest('.sqn-me')) { e.stopPropagation(); profile(t.closest('.sqn-me')); return; }
      var tg = t.closest('.sqn-tg');
      var box = t.closest('.sqn-box.grp');
      var folded = dock && innerWidth > 760 && !document.documentElement.classList.contains('sqnav-wide');
      if (tg || (box && folded && t.closest('.sqn-it'))) {
        e.preventDefault(); e.stopPropagation();
        var open = folded ? true : !box.classList.contains('open');
        box.classList.toggle('open', open);
        var g = box.dataset.g, x = OPEN.indexOf(g);
        if (open && x < 0) OPEN.push(g); if (!open && x >= 0) OPEN.splice(x, 1);
        ls('sqhues.navOpen', JSON.stringify(OPEN));
        if (folded) setWide(true);
        return;
      }
      var a = t.closest('[data-k]');
      if (a) {
        e.preventDefault();
        var p = a.dataset.k.split('.').map(Number), it = MENU[p[0]].items[p[1]];
        go(p.length > 2 ? it.items[p[2]] : (it.group ? { link: it.link } : it));
      }
    });
    el.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.matches('.sqn-it')) e.target.click(); });
  }
  function setWide(on) {
    document.documentElement.classList.toggle('sqnav-wide', on);
    ls('sqhues.navWide', on ? '1' : '0');
  }
  function open() {
    if (!root) return;
    root.classList.add('open'); if (scrim) scrim.classList.add('open');
  }
  function close() {
    if (!root) return;
    root.classList.remove('open'); if (scrim) scrim.classList.remove('open'); closePop();
  }

  /* ---------- profile ---------- */
  var pop = null;
  /* admins: red dot when people have asked for access on the login page (checked at most once a minute) */
  var RQN = 0;
  function rqDots() { document.querySelectorAll('.sqn-av').forEach(function (a) { if (!a.closest('.sqn-pop')) a.classList.toggle('sqn-has', RQN > 0); }); }
  if (U.role === 'admin') {
    var rqc = null; try { rqc = JSON.parse(sessionStorage.getItem('sqhues.rq') || 'null'); } catch (e) {}
    if (rqc && Date.now() - rqc.t < 60000 && !/\/admin/.test(location.pathname)) { RQN = rqc.n; setTimeout(rqDots, 0); setTimeout(rqDots, 1500); }
    else fetch('/api/admin/requests', { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j) return; RQN = (j.requests || []).length; try { sessionStorage.setItem('sqhues.rq', JSON.stringify({ t: Date.now(), n: RQN })); } catch (e) {} rqDots();
    }).catch(function () {});
  }
  function closePop() { if (pop) { pop.remove(); pop = null; } }
  function profile(btn) {
    if (pop) { closePop(); return; }
    pop = document.createElement('div'); pop.className = 'sqn-pop';
    pop.innerHTML = '<div class="who"><span class="sqn-av">' + esc(initials()) + '</span><div><b>' + esc(dispName()) + '</b><span>' + esc(U.email) +
      '</span><span class="tag">' + esc(ROLE) + (CAN ? ' · can upload and save' : ' · view only') + '</span></div></div>' +
      '<button type="button" data-a="name">' + ic('edit') + 'Edit name</button>' +
      '<button type="button" data-a="pw">' + ic('key') + 'Change password</button>' +
      (U.role === 'admin' ? '<a href="/admin" id="sqnAdm">' + ic('shield') + 'Admin: users and activity<i class="sqn-rq" hidden></i></a>' : '') +
      '<button type="button" data-a="out" class="lo">' + ic('out') + 'Log out</button>';
    pop.querySelectorAll('svg').forEach(function (s) { s.removeAttribute('class'); });
    var rq = pop.querySelector('.sqn-rq'); if (rq && RQN) { rq.hidden = false; rq.textContent = RQN; }
    document.body.appendChild(pop);
    var r = btn.getBoundingClientRect();
    pop.style.left = Math.max(8, Math.min(r.left, innerWidth - 268)) + 'px';
    pop.style.bottom = (innerHeight - r.top + 8) + 'px';
    pop.addEventListener('click', function (e) {
      var b = e.target.closest('[data-a]'); if (!b) return;
      var a = b.dataset.a; closePop();
      if (a === 'name') nameDialog();
      if (a === 'pw') pwDialog();
      if (a === 'out') fetch('/api/logout', { method: 'POST', credentials: 'same-origin' }).finally(function () { location.href = '/login'; });
    });
  }
  document.addEventListener('click', function (e) { if (pop && !pop.contains(e.target)) closePop(); });

  function dialog(html) {
    var d = document.createElement('div'); d.id = 'sqDlg'; d.innerHTML = '<div class="c">' + html + '</div>';
    document.body.appendChild(d);
    d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('.no')) d.remove(); });
    return d;
  }
  function nameDialog() {
    var d = dialog('<h3>Your profile</h3><label>Name shown on the site</label><input id="sqNm" maxlength="60" autocomplete="name">' +
      '<label>Email (used to log in)</label><input readonly value="' + esc(U.email) + '"><label>Access</label><input readonly value="' + esc(ROLE) + (CAN ? ' · can upload and save' : ' · view only') + '">' +
      '<div class="e" id="sqE"></div><div class="r"><button class="no" type="button">Cancel</button><button class="ok" type="button">Save</button></div>');
    var inp = d.querySelector('#sqNm'); inp.value = U.name || ''; inp.focus(); inp.select();
    var save = function () {
      var v = inp.value.trim().replace(/\s+/g, ' '), ok = d.querySelector('.ok'), er = d.querySelector('#sqE');
      if (!v) { er.textContent = 'Type your name.'; return; }
      ok.disabled = true; ok.textContent = 'Saving…';
      fetch('/api/me', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: v }) })
        .then(function (r) { return r.json(); }).then(function (j) {
          if (!j.ok) throw new Error(j.error || 'Could not save.');
          U.name = j.name; d.remove(); refreshMe();
        }).catch(function (e) { er.textContent = e.message || 'Could not save. Check your connection.'; ok.disabled = false; ok.textContent = 'Save'; });
    };
    d.querySelector('.ok').onclick = save;
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') save(); });
  }
  function pwDialog() {
    var d = dialog('<h3>Change password</h3><label>Current password</label><input type="password" id="sqO" autocomplete="current-password">' +
      '<label>New password (at least 8 characters)</label><input type="password" id="sqN" autocomplete="new-password">' +
      '<label>New password again</label><input type="password" id="sqN2" autocomplete="new-password"><div class="e" id="sqE"></div>' +
      '<div class="r"><button class="no" type="button">Cancel</button><button class="ok" type="button">Save</button></div>');
    d.querySelector('#sqO').focus();
    d.querySelector('.ok').onclick = function () {
      var o = d.querySelector('#sqO').value, n = d.querySelector('#sqN').value, n2 = d.querySelector('#sqN2').value, e = d.querySelector('#sqE');
      if (n !== n2) { e.textContent = 'The two new passwords are not the same.'; return; }
      fetch('/api/password', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ old: o, new: n }) })
        .then(function (r) { return r.json(); }).then(function (j) {
          if (j.ok) { d.querySelector('.c').innerHTML = '<h3>Password changed</h3><p>Your other devices have been logged out.</p><div class="r"><button class="ok no" type="button">OK</button></div>'; }
          else e.textContent = j.error || 'Could not change the password.';
        });
    };
  }
  function refreshMe() { document.querySelectorAll('.sqn-me').forEach(function (b) { b.innerHTML = meHtml(); }); }

  /* ---------- build ---------- */
  function build() {
    if (!document.body) return; /* a page that is only passing you on to another page */
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    var side = document.querySelector('[data-sqnav="dock"]');
    if (side) {
      dock = true; root = side;
      side.classList.add('sqn', 'sqn-dock');
      side.innerHTML = panelHtml(false);
      scrim = document.createElement('div'); scrim.className = 'sqn-scr'; document.body.appendChild(scrim);
    } else {
      root = document.createElement('nav'); root.className = 'sqn sqn-dr'; root.setAttribute('aria-label', 'Menu');
      root.innerHTML = panelHtml(true);
      scrim = document.createElement('div'); scrim.className = 'sqn-scr';
      document.body.appendChild(scrim); document.body.appendChild(root);
      /* a page with no Q logo gets a small logo tab on the left edge */
      setTimeout(function () {
        if (document.querySelector(TRIG)) return;
        var f = document.createElement('button'); f.id = 'sqnFab'; f.type = 'button'; f.title = 'Menu';
        f.innerHTML = '<img src="' + LOGO + '" alt="Menu">'; f.onclick = function (e) { e.stopPropagation(); open(); };
        document.body.appendChild(f);
      }, 1200);
    }
    scrim.addEventListener('click', close);
    wire(root);
    /* the page's own Q logo opens the menu (checked before the page's own click handlers) */
    document.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest(TRIG);
      if (!t || root.contains(t)) return;
      e.preventDefault(); e.stopPropagation(); open();
    }, true);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }
  window.SQNav = { open: open, close: close, menu: MENU };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
  /* keeps every report ready in the background (see warm.js) */
  setTimeout(function () { var s = document.createElement('script'); s.src = '/warm.js'; s.async = true; document.head.appendChild(s); }, 1200);
  /* the Ask box (see ask.js) */
  setTimeout(function () { var s = document.createElement('script'); s.src = '/ask.js'; s.async = true; document.head.appendChild(s); }, 600);
  /* the alarm and message centre (see alerts.js) */
  setTimeout(function () { var s = document.createElement('script'); s.src = '/alerts.js'; s.async = true; document.head.appendChild(s); }, 900);
})();
