/* Site map for the admin panel: which code file runs each dashboard, where its data is saved and what updates it.
   ===== EDIT HERE when you add, move or rename a dashboard =====
   code:   files on GitHub main to edit (the first one is the main file)
   find:   what to search for inside the code (Ctrl+F in the GitHub editor)
   data:   [branch, files] where the dashboard's data is saved on the site
   by:     what puts new data there
   note:   anything else worth knowing */
window.SITEMAP = [
  { sec: 'Home', items: [
    { name: 'Home page', open: '/', code: ['index.html', 'space-hero.js (moving backgrounds of the top band and the button to choose one)'],
      find: ['KCARDS (the At a glance cards)', 'calcHg / calcYarn (Hangers and Yarn cards)', 'loadDyeQ, loadSales, loadKnitQ', 'hero (top band with the update downloads)'],
      data: [['data', 'dashboard.json, fabric-plan.xlsx, line-plan-foc-aop-hanger.xlsx'], ['doc-master-data', 'latest.json, Dye Q Dashboard.html'], ['sales-data', 'sales.json'], ['tab-links', 'knit-queue-link.*']],
      by: 'Only reads: every card takes its figures from the dashboards below.',
      note: 'The menu on the left is in nav.js, not here.' }
  ]},
  { sec: 'REPORT', items: [
    { name: 'Line Plan · Insight', open: '/ott-updater.html?view=lps', code: ['ott-updater.html'],
      find: ['lpsRender', 'LPSD (Line Plan overview data)'], data: [['data', 'dashboard.json → lps']],
      by: 'OTT update (boxes 1 to 4 on the OTT Updater).' },
    { name: 'Line Plan · Mill Queue', open: '/ott-updater.html?view=mq', code: ['ott-updater.html'],
      find: ['mqRender'], data: [['data', 'dashboard.json → mq']], by: 'OTT update.' },
    { name: 'Line Plan · Yarn Shortage', open: '/ott-updater.html?view=ys', code: ['ott-updater.html'],
      find: ['ysRender', 'ysFile (its own file drop)'], data: [['data', 'dashboard.json → ys']], by: 'OTT update, or a file dropped on the Yarn Shortage view.' },
    { name: 'Line Plan · Hanger', open: '/ott-updater.html?view=hg', code: ['ott-updater.html'],
      find: ['TPLGZ.HG (the Hanger dashboard, packed inside the page)', 'hgShow, hgFromLP, lpHangerFix', 'defSel (filters it opens with)'],
      data: [['data', 'dashboard.json → hg']], by: 'OTT update (box 4: Line Plan-FOC-AOP-Hanger, Hanger sheet), or edits and uploads in the Hanger tracker.',
      note: 'TPLGZ.HG is gzipped base64: unpack it, edit, pack it again (ask Claude).' },
    { name: 'Line Plan · Capacity', open: '/ott-updater.html?view=cap', code: ['ott-updater.html'],
      find: ['capRender', 'capGrid (MC WISE CAPACITY sheet)'], data: [['data', 'dashboard.json → cap']], by: 'OTT update (box 4).' },
    { name: 'Line Plan · Plan vs Performance', open: '/ott-updater.html?view=pp', code: ['ott-updater.html'],
      find: ['TPLGZ.PP', 'pvRender, pvLines (batch-wise list)'], data: [['data', 'dashboard.json → pp']], by: 'OTT update (box 1 Fabric Plan + box 2 DOC 280).' },
    { name: 'T33', open: '/ott-updater.html?view=t33', code: ['ott-updater.html'],
      find: ['TPLGZ.T33 (the T33 dashboard, packed inside the page)', 't33Show, t33Ott, t33BDates', 'BXJS (column filters on batch lists)'],
      data: [['data', 'dashboard.json → t33 (ott + doc)']], by: 'OTT update (Fabric Plan T33 lines + DOC 280 T33 rows).' },
    { name: 'FOC', open: '/foc.html', code: ['foc.html'],
      find: ['extract (reads the FOC and 280 sheets)', 'render (figures, bars, table)', 'FILTERS', 'saveEdits, applyEdits (cell edits)', 'BXJS (column filters, same as Hanger)'],
      data: [['data', 'line-plan-foc-aop-hanger.xlsx → FOC sheet (+ 280 sheet for Type, Location, Qty)'], ['foc-data', 'foc-edits.json (cells changed on the page)']],
      by: 'OTT update (box 4 saves the Line Plan-FOC-AOP-Hanger file); cell edits on the page by editors and admins.',
      note: 'An edited cell keeps its new value until an OTT update brings a different value for it; then the file wins. Each device reads the file once after an update (sqhues.foc.v1).' },
    { name: 'AOP / PFP · PFP Plan to Performance', open: '/ott-updater.html?view=pfp', code: ['ott-updater.html'],
      find: ['TPLGZ.PFP', 'pfpShow, pfpHTML'], data: [['data', 'dashboard.json → pfp']], by: 'OTT update (box 4, PFP-PTP / PFP Plan sheets).' },
    { name: 'AOP / PFP · AOP WIP Status', open: '/aop-wip.html', code: ['aop-wip.html'],
      find: ['loadFile (reads the AOP WIP Excel)', 'render', 'qDownload, htmlSnap (Download menu)', 'buildPpt'],
      data: [['aop-data', 'aop-wip.json, aop-wip.xlsx']], by: 'Upload AOP WIP button on the page (editors and admins).' },
    { name: 'Dye Q', open: '/doc-master.html?view=dyeq', code: ['doc-master.html', 'dye-q.html'],
      find: ['DQ_TPL (the Dye Q dashboard template)', 'dqvBox'],
      data: [['doc-master-data', 'Dye Q Dashboard.html']], by: '280+217 Update (box 1 DOC 280 + box 2 TAPS exports).',
      note: 'dye-q.html only forwards to doc-master.html?view=dyeq.' },
    { name: 'Knit Q', open: '/knit-queue.html', code: ['knit-queue.html'],
      find: ['prep (hides the inner header, adds mobile.css)', 'lkBuiltin (built-in copy)', 'kqd_ (figures mirrored for the home card)'],
      data: [['tab-links', 'knit-queue-link.json, knit-queue-link.html']], by: 'Globe button on the page: upload the Knit Q dashboard HTML or paste a link.' },
    { name: 'Single Raw Yarn Shortage', open: '/single-raw-yarn-shortage.html', code: ['single-raw-yarn-shortage.html'],
      find: ['prep', 'lkBuiltin'], data: [['tab-links', 'single-raw-yarn-link.json, single-raw-yarn-link.html']], by: 'Globe button on the page: upload HTML or paste a link.' },
    { name: 'Sales Sign-off', open: '/sales-signoff.html', code: ['sales-signoff.html'],
      find: ['pbox (paste box)', 'binCanvas / OCR (reading a screenshot)', 'sales.json'],
      data: [['sales-data', 'sales.json, sales-shot.json']], by: 'Paste a screenshot or Excel cells on the page.',
      note: 'The menu also links "Original Report" (sales-signoff-report.html): that file is not on GitHub yet.' }
  ]},
  { sec: 'DAILY UPDATE', items: [
    { name: '280+217 Update', open: '/doc-master.html', code: ['doc-master.html'],
      find: ['Run update', 'DQ_TPL (Dye Q dashboard it builds)', 'latest.json'],
      data: [['doc-master-data', 'DOC -280+217.xlsx, DOC Additional Req.xlsx, latest.json, Dye Q Dashboard.html']],
      by: 'Run on this page: 1 DOC 280+217, 2 TAPS exports.' },
    { name: 'OTT Updater', open: '/ott-updater.html?update=1', code: ['ott-updater.html'],
      find: ['dropLP / fileLP (box 4)', 'siteSaveDash (what is saved to dashboard.json)', 'LASTHG, LAST33, LASTPFP (parts built by a run)'],
      data: [['data', 'dashboard.json, fabric-plan.xlsx, line-plan-foc-aop-hanger.xlsx']],
      by: 'Run on this page: 1 Fabric Plan / Hues Feedback, 2 DOC 280+217, 3 AOP release report (optional), 4 Line Plan-FOC-AOP-Hanger.',
      note: 'This one run feeds Insight, Mill Queue, Yarn Shortage, Hanger, Capacity, Plan vs Performance, T33, PFP and FOC.' },
    { name: 'Daily Loading Plan', open: '/loading-plan.html', code: ['loading-plan.html'],
      find: ['fileIn (drop the Loading plan .xlsx)', 'loadBuf (reads a file)', 'lpSiteQueue, lpSiteFile, pull (saving on the site)', 'mclp- (settings kept in the browser)'],
      data: [['loading-data', 'loading-plan.xlsx, plan.json (the plan made on it)']], by: 'Load, drop or Update the Loading plan file, then plan (editors and admins); saved a few seconds after each change.',
      note: 'Everyone opening the page gets the latest saved file and plan. Column filters and view settings stay on each device.' }
  ]},
  { sec: 'WEEKLY PLAN', items: [
    { name: 'Weekly planning meeting', open: '/planning-meeting.html', code: ['planning-meeting.html'],
      find: ["PATH='state.json'", 'qmeet_ (settings in the browser)'],
      data: [['meeting-data', 'state.json, files/']], by: 'Saves from the meeting page.' }
  ]},
  { sec: 'WHOLE SITE', items: [
    { name: 'Menu (side bar and logo menu)', code: ['nav.js'], find: ['MENU (the list of pages)', 'ICONS', 'TRIG (which logos open the menu)'], data: [], by: '–' },
    { name: 'Login, roles and saving through the site', code: ['functions/_middleware.js', 'functions/api/[[path]].js', 'functions/_core.js', 'auth.js', 'login.html'],
      find: ['PUBLIC (pages open without login)', 'ghProxy (which GitHub calls are allowed)', 'CACHE_MS (login cache)'],
      data: [], by: 'Cloudflare settings: DB (D1 fabric-planning), GH_TOKEN (Secret), ADMIN_EMAIL.',
      note: 'Upload the functions folder by dragging the folder itself.' },
    { name: 'Login page (event horizon, Drape animation) and Request access', code: ['login.html', 'functions/api/[[path]].js', 'functions/_core.js', 'admin.html', 'nav.js'],
      find: ['drape( (panel animation)', 'curtain( (phone animation)', 'requestAccess (saves a request)', "a === '/requests' (approve / reject)", 'loadReqs (admin list)', 'RQN (red dot for admins)'],
      data: [], by: 'Saved in the D1 table requests (not GitHub).', note: 'Approve makes the user and shows a first password to send them.' },
    { name: 'Alarm centre (line plan failed qty) and Message centre (daily WhatsApp message)', code: ['alerts.js', 'nav.js (loads alerts.js)'] },
    { name: 'Ask box (questions about Hanger, FOC, batches, POs, Line Plan, OTT, yarn, machine plan; batch reports from the 280 sheet with Excel download)', code: ['ask.js', 'nav.js (loads ask.js)', 'doc-master.html (Save to site also writes r280.json)'] },
    { name: 'Instant opening (background refresh of every report)', code: ['warm.js', 'sw.js', 'nav.js (loads warm.js)', 'login.html (clears saved pages on login)'],
      find: ['JOBS (one per data branch)', 'PAGES (pages kept ready)', 'refresh( in sw.js'],
      data: [], by: 'Runs by itself every minute on any open page.', note: 'Saved copies live in this browser only.' },
    { name: 'Admin panel and this site map', code: ['admin.html', 'sitemap.js'], find: ['SITEMAP (this list)'], data: [], by: '–' },
    { name: 'Phone layout', code: ['mobile.css'], find: ['@media (max-width:760px)'], data: [], by: '–', note: 'Added to every page by the middleware.' },
    { name: 'App install (Windows / Android / iPhone)', code: ['manifest.webmanifest', 'sw.js', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png'], find: [], data: [], by: '–' },
    { name: 'Not used by any menu item', code: ['daily-line-plan.html', 'shell.js'], find: [], data: [['data', 'dashboard.json, fabric-plan.xlsx (daily-line-plan.html reads these)']], by: '–',
      note: 'Old files. Safe to keep; nothing links to them.' }
  ]}
];

/* Link map (under the site map table): one row per flow — what you do → where it is saved → which dashboard shows it.
   [what you do, detail, branch ('' = not saved on GitHub), files, dashboard, code file, also feeds (optional dashboard row index)] */
window.LINKMAP = [
  ['OTT Updater run', '4 files · Hanger edits', 'data', 'dashboard.json · 2 xlsx', 'Line Plan · T33 · PFP', 'ott-updater.html'],
  ['Cell edits on FOC', 'editors, on the page', 'foc-data', 'foc-edits.json', 'FOC', 'foc.html', 0],
  ['280+217 Update run', 'DOC 280 · TAPS files', 'doc-master-data', 'DOC xlsx · Dye Q html', '280+217 · Dye Q', 'doc-master.html'],
  ['Upload AOP WIP', 'button on the page', 'aop-data', 'aop-wip.json · xlsx', 'AOP WIP Status', 'aop-wip.html'],
  ['Globe button', 'HTML file or link', 'tab-links', '*-link.json · html', 'Knit Q · Single Raw Yarn', 'knit-queue · single-raw…'],
  ['Paste screenshot', 'or Excel cells', 'sales-data', 'sales.json', 'Sales Sign-off', 'sales-signoff.html'],
  ['Save in the meeting', 'notes and files', 'meeting-data', 'state.json · files', 'Weekly meeting', 'planning-meeting.html'],
  ['Load file and plan', 'drop, Update, drag', 'loading-data', 'xlsx · plan.json', 'Daily Loading Plan', 'loading-plan.html']
];
window.LINKMAP_HOME = ['Home page · index.html', 'reads its cards from data, doc-master-data, sales-data and tab-links'];
