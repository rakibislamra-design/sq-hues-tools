/* Ask Fabric Planning — a question box that answers from the site's own report data (no outside AI service).
   Loaded by nav.js on every page after login (never on the login page, never inside frames).
   Data: the Line Plan / T33 / Hanger / PFP / Yarn / Overview snapshot (data → dashboard.json, kept in this browser by warm.js)
   and the FOC list (data → foc.json).
   How it understands a question:
     1. spelling is corrected against the words it knows (hangr → hanger, knitng → knitting), and some Banglish is understood (koto, aj, kal, baki…);
     2. it picks out buyers, stages, batch numbers, PO numbers, yarn counts, shades and dates;
     3. it chooses the report the question is about, and remembers the last question, so "and for LIDL?" or "list them" work. */
(function () {
  'use strict';
  if (window.__sqAsk || window.top !== window || /^\/login/.test(location.pathname)) return;
  window.__sqAsk = 1;
  var O = 'rakibislamra-design', R = 'sq-hues-tools', API = 'https://api.github.com/repos/' + O + '/' + R;
  function raw(sha, p) { return 'https://raw.githubusercontent.com/' + O + '/' + R + '/' + sha + '/' + encodeURIComponent(p); }

  /* ---------------- data ---------------- */
  function idbGet(name, k) {
    return new Promise(function (ok) {
      try {
        var q = indexedDB.open(name, 1);
        q.onupgradeneeded = function () { q.result.createObjectStore('kv'); };
        q.onsuccess = function () { try { var g = q.result.transaction('kv').objectStore('kv').get(k); g.onsuccess = function () { ok(g.result || null); }; g.onerror = function () { ok(null); }; } catch (e) { ok(null); } };
        q.onerror = function () { ok(null); };
      } catch (e) { ok(null); }
    });
  }
  function dataSha() {
    return fetch(API + '/commits/data?t=' + Date.now(), { headers: { Accept: 'application/vnd.github.sha' }, cache: 'no-store' })
      .then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) { t = (t || '').trim(); return /^[0-9a-f]{40}$/.test(t) ? t : null; }).catch(function () { return null; });
  }
  var DB = null, DBAT = 0;
  async function load() {
    if (DB && Date.now() - DBAT < 120000) return DB;
    var d = null, foc = null, sha = null;
    var c = await idbGet('sqhues-ott', 'dash');
    if (c && c.txt) { try { d = JSON.parse(c.txt); } catch (e) {} }
    if (!d) { sha = await dataSha(); if (sha) { try { d = await (await fetch(raw(sha, 'dashboard.json'))).json(); } catch (e) {} } }
    try { foc = JSON.parse(localStorage.getItem('sqhues.foc.v1') || 'null'); } catch (e) {}
    if (!foc || !foc.rows) { sha = sha || await dataSha(); if (sha) { try { var r = await fetch(raw(sha, 'foc.json')); if (r.ok) foc = await r.json(); } catch (e) {} } }
    if (!d) throw new Error('nodata');
    DB = prep(d, foc); DBAT = Date.now();
    return DB;
  }
  var clean = function (s) { return String(s == null ? '' : s).replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ').trim(); };
  function table(rows) {   /* first non-empty row with text = headings */
    var i = rows.findIndex(function (r) { return r && r.length && r.some(function (x) { return typeof x === 'string' && x.trim(); }); });
    if (i < 0) return [];
    var H = rows[i].map(clean);
    return rows.slice(i + 1).filter(function (r) { return r && r.some(function (x) { return x !== '' && x != null; }); })
      .map(function (r) { var o = {}; H.forEach(function (h, j) { if (h) o[h] = r[j]; }); return o; });
  }
  function pick(o, re) { for (var k in o) if (re.test(k)) return o[k]; return undefined; }
  function prep(d, foc) {
    var S = {};
    S.report = d.report || null; S.at = d.at || null;
    S.ott = (d.rows || []).map(function (e) {
      var L = +e[3] || 0, M = +e[4] || 0, Ov = +e[5] || 0;
      return { buyer: d.buyers[e[0]], date: e[1], L: L, M: M, O: Ov, bal: Math.max(0, L - M - Ov), po: String(e[6] || ''), col: String(e[7] || ''), art: (d.articles || [])[e[8]] || '' };
    });
    S.hg = (d.hg && d.hg.d) || [];
    S.foc = foc && foc.rows ? foc.rows.map(function (r) {
      var K = foc.K || {}, g = function (k, L) { return r[K[k] || L]; };
      return { age: +g('age', 'A') || 0, loc: clean(g('loc', 'D')), buyer: clean(r.E), batch: clean(g('bn', 'F')), shade: clean(r.G), fab: clean(r.H), qty: +g('qty', 'I') || 0, po: clean(r.U) + ' ' + clean(r.AA), foc: clean(r.X), remarks: clean(r.S || r.Z) };
    }) : [];
    S.t33 = d.t33 ? table(d.t33.doc || []) : [];
    S.t33ott = d.t33 ? table(d.t33.ott || []) : [];
    S.pfp = ((d.pfp && d.pfp.rows) || []).map(function (r) { return { date: r[0], buyer: r[1], plan: +r[2] || 0, status: clean(r[3]), done: +r[4] || 0, batch: clean(r[8]), shade: clean(r[9]), fab: clean(r[10]), mill: clean(r[11]) }; });
    S.cap = ((d.cap && d.cap.cells) || []).map(function (c) { return { date: c[0], size: c[1], lots: (c[3] || []).map(function (x) { return { batch: x[0], buyer: x[1], shade: x[2], stage: x[3], date: x[4], fab: x[5], qty: x[6] }; }) }; });
    S.capToday = d.cap && d.cap.today;
    S.ys = d.ys || null;
    S.lps = d.lps || null;
    /* buyer list and the short names people use for them */
    var B = {};
    S.ott.forEach(function (x) { B[x.buyer] = 1; }); S.hg.forEach(function (x) { B[clean(x.Customer)] = 1; }); S.foc.forEach(function (x) { B[x.buyer] = 1; });
    S.t33.forEach(function (x) { B[clean(x.Customer)] = 1; }); S.pfp.forEach(function (x) { B[clean(x.buyer)] = 1; });
    delete B['']; delete B.undefined;
    S.buyers = Object.keys(B);
    S.alias = buyerAliases(S.buyers);
    /* shades seen anywhere (for "how much Black 10005…") */
    var C = {}; S.ott.forEach(function (x) { if (x.col) C[x.col] = 1; }); S.hg.forEach(function (x) { if (x.Shade) C[clean(x.Shade)] = 1; }); S.foc.forEach(function (x) { if (x.shade) C[x.shade] = 1; });
    S.shades = Object.keys(C);
    S.shadeTok = {}; S.shades.forEach(function (sh) { sh.toLowerCase().split(/[^a-z0-9]+/).forEach(function (t) { if (t.length >= 3) S.shadeTok[t] = 1; }); });
    return S;
  }
  function buyerAliases(list) {
    var A = [];   /* [word, buyer] */
    var stop = { m: 1, s: 1, ms: 1, and: 1, limited: 1, ltd: 1, the: 1, plc: 1, uk: 1 };
    list.forEach(function (b) {
      var n = b.toLowerCase().replace(/&/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim();
      n.split(' ').forEach(function (w) { if (w.length >= 2 && !stop[w]) A.push([w, b]); });
      if (/^m\s*&?\s*s\b/i.test(b) || /^m&s/i.test(b)) { A.push(['m&s', b]); A.push(['marks', b]); A.push(['mns', b]); }
      if (/lane\s*bryant/i.test(b)) A.push(['lb', b]);
      if (/sainsbury/i.test(b)) { A.push(['sainsburys', b]); A.push(['sb', b]); }
    });
    return A;
  }

  /* ---------------- words ---------------- */
  var LEX = {
    hanger: ['hanger', 'hangers', 'hangar', 'hs'],
    foc: ['foc', 'focs'],
    batch: ['batch', 'batches', 'lot'],
    t33: ['t33'],
    ott: ['ott', 'rfd', 'requirement', 'req', 'demand', 'balance', 'due', 'lineplan', 'lp', 'delivery', 'shipment', 'hit', 'confirm'],
    yarn: ['yarn', 'shortage', 'count'],
    plan: ['machine', 'capacity', 'cap', 'loading', 'pfp', 'performance', 'schedule'],
    overview: ['overview', 'summary', 'status', 'situation', 'dashboard', 'snapshot', 'update'],
    help: ['help', 'example', 'examples']
  };
  var WORDS = {
    count: ['how many', 'number of', 'no of', 'count', 'koyta', 'kotogula', 'kototi', 'koto ta', 'lines'],
    qty: ['qty', 'quantity', 'kg', 'kgs', 'mtr', 'meter', 'meters', 'total', 'how much', 'volume', 'koto'],
    list: ['list', 'show', 'which', 'details', 'dekhao', 'dao', 'all', 'them', 'those', 'names'],
    when: ['when', 'date', 'kobe', 'kokhon'],
    top: ['top', 'most', 'highest', 'biggest', 'max', 'maximum', 'largest', 'worst'],
    least: ['least', 'lowest', 'smallest', 'min', 'minimum'],
    notsub: ['not submitted', 'not yet submitted', 'not submit', 'unsubmitted', 'submission pending', 'submit kora hoy nai'],
    approved: ['approved'],
    pending: ['pending', 'baki', 'open', 'remaining', 'outstanding', 'not approved', 'non approved'],
    overdue: ['overdue', 'late', 'delay', 'delayed', 'missed', 'behind'],
    hit: ['hit rate', 'hit %', 'ott %', 'ott rate', 'on time', 'ontime', 'otif']
  };
  var STAGE = { knitting: ['knitting', 'knit', 'kniting'], dyeing: ['dyeing', 'dye', 'dying', 'dyed'], finishing: ['finishing', 'finish', 'fin'], qad: ['qad', 'qa'], outside: ['outside', 'subcon'], inhouse: ['inhouse', 'in house', 'in-house'], aop: ['aop', 'print', 'printing'] };
  var STOP = ' a an the of for in on at to is are was be and or with by from me my our we you it this that what whats how much many show give tell list all any some please pls can could do does did i about status there their these those has have had get see which who when where why than then also only just per vs '.split(' ').filter(Boolean);
  var COMMON = 'rate rates date ready done stock order orders much many total line lines plan plans name names left right kg mtr qty data report reports day days week month year number lot lots time on off new old big small high low good bad joke'.split(' ');
  var FIXTO = (function () { var v = {}; Object.keys(LEX).forEach(function (k) { LEX[k].forEach(function (w) { v[w] = 1; }); }); Object.keys(STAGE).forEach(function (k) { STAGE[k].forEach(function (w) { if (w.indexOf(' ') < 0) v[w] = 1; }); });
    'shortage overdue pending submitted approved today tomorrow yesterday balance performance machine overview hanger hangers january february march april june july august september october november december'.split(' ').forEach(function (w) { v[w] = 1; }); return Object.keys(v); })();
  var VOCAB = (function () {
    var v = {};
    Object.keys(LEX).forEach(function (k) { LEX[k].forEach(function (w) { v[w] = 1; }); });
    Object.keys(WORDS).forEach(function (k) { WORDS[k].forEach(function (w) { if (w.indexOf(' ') < 0) v[w] = 1; }); });
    Object.keys(STAGE).forEach(function (k) { STAGE[k].forEach(function (w) { if (w.indexOf(' ') < 0) v[w] = 1; }); });
    ['today', 'tomorrow', 'yesterday', 'week', 'month', 'next', 'last', 'this', 'buyer', 'customer', 'shade', 'colour', 'color', 'ageing', 'aging', 'days', 'above', 'over', 'under', 'january', 'february', 'march', 'april', 'june', 'july', 'august', 'september', 'october', 'november', 'december', 'plan', 'position', 'finishing', 'dyeing', 'knitting'].forEach(function (w) { v[w] = 1; });
    STOP.concat(COMMON).forEach(function (w) { v[w] = 1; });
    return Object.keys(v);
  })();
  function lev(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    var p = [], c, i, j;
    for (j = 0; j <= b.length; j++) p[j] = j;
    for (i = 1; i <= a.length; i++) {
      c = [i]; var best = i;
      for (j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (c[j] < best) best = c[j]; }
      if (best > max) return max + 1;
      p = c;
    }
    return p[b.length];
  }
  function fix(word, list) {   /* closest known word, allowing small typos */
    if (word.length < 5 || /\d/.test(word)) return null;
    var max = word.length >= 7 ? 2 : 1, best = null, bd = max + 1;
    for (var i = 0; i < list.length; i++) { var d = lev(word, list[i], max); if (d < bd) { bd = d; best = list[i]; } }
    return bd <= max ? best : null;
  }
  function norm(q) {
    var s = ' ' + String(q).toLowerCase().replace(/[’']/g, '').replace(/&/g, '&').replace(/[?!,;:()]/g, ' ').replace(/\s+/g, ' ') + ' ';
    /* Banglish and short forms */
    [[/\baj(ke)?\b|\baaj(ke)?\b/g, 'today'], [/\bkal(ke)?\b/g, 'tomorrow'], [/\bgotokal\b/g, 'yesterday'], [/\bbaki\b/g, 'pending'], [/\bm\s*&\s*s\b|\bm and s\b/g, 'm&s'], [/\blp\b/g, 'lineplan'], [/\bline plan\b/g, 'lineplan'], [/\bfree of cost\b/g, 'foc']].forEach(function (r) { s = s.replace(r[0], r[1]); });
    var al = DB ? DB.alias.map(function (a) { return a[0]; }) : [], known = VOCAB.concat(al), to = FIXTO.concat(al);
    var shadeW = DB ? DB.shadeTok : {};
    return s.split(' ').map(function (w) { if (!w || known.indexOf(w) >= 0 || shadeW[w]) return w; var f = fix(w, to); return f || w; }).join(' ');
  }
  var has = function (s, list) { return list.some(function (w) { return s.indexOf(' ' + w + ' ') >= 0 || (w.indexOf(' ') > 0 && s.indexOf(w) >= 0); }); };

  /* ---------------- dates (Excel day numbers, Dhaka time) ---------------- */
  function serialOf(dt) { return Math.round((Date.UTC(dt.getFullYear(), dt.getMonth(), dt.getDate()) - Date.UTC(1899, 11, 30)) / 864e5); }
  function todayS() { var n = new Date(Date.now() + (6 * 60 + new Date().getTimezoneOffset()) * 60000); return serialOf(n); }
  function fmtS(s) { if (s == null || s === '' || isNaN(+s)) return String(s || ''); var t = new Date(Date.UTC(1899, 11, 30) + Math.floor(+s) * 864e5); return t.getUTCDate() + '-' + t.toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' }) + '-' + String(t.getUTCFullYear()).slice(2); }
  function toS(v) {   /* a date written any way → day number */
    if (v == null || v === '' || v === '-') return null;
    if (typeof v === 'number') return v > 20000 && v < 80000 ? Math.floor(v) : null;
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(v)); if (m) return serialOf(new Date(+m[1], +m[2] - 1, +m[3]));
    return null;
  }
  var MON = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  function dates(s) {   /* → {from, to, label} */
    var t = todayS();
    if (/\btoday\b/.test(s)) return { from: t, to: t, label: 'today' };
    if (/\btomorrow\b/.test(s)) return { from: t + 1, to: t + 1, label: 'tomorrow' };
    if (/\byesterday\b/.test(s)) return { from: t - 1, to: t - 1, label: 'yesterday' };
    var wd = (new Date((t - 25569) * 864e5).getUTCDay() + 6) % 7;   /* Monday = 0 */
    if (/\bnext week\b/.test(s)) return { from: t - wd + 7, to: t - wd + 13, label: 'next week' };
    if (/\b(this|current) week\b/.test(s)) return { from: t - wd, to: t - wd + 6, label: 'this week' };
    if (/\blast week\b/.test(s)) return { from: t - wd - 7, to: t - wd - 1, label: 'last week' };
    var y = new Date().getFullYear(), m;
    m = /\b(\d{1,2})(?:st|nd|rd|th)?\s*(?:of\s*)?(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b/.exec(s) || null;
    if (m) { var a = serialOf(new Date(y, MON.indexOf(m[2]), +m[1])); return { from: a, to: a, label: fmtS(a) }; }
    m = /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s*(\d{1,2})(?:st|nd|rd|th)?\b/.exec(s);
    if (m) { var b = serialOf(new Date(y, MON.indexOf(m[1]), +m[2])); return { from: b, to: b, label: fmtS(b) }; }
    m = /\b(\d{1,2})[\/.\-](\d{1,2})(?:[\/.\-](\d{2,4}))?\b/.exec(s);
    if (m && +m[2] >= 1 && +m[2] <= 12 && !/\byarn|count\b/.test(s)) { var c = serialOf(new Date(m[3] ? (+m[3] < 100 ? 2000 + +m[3] : +m[3]) : y, +m[2] - 1, +m[1])); return { from: c, to: c, label: fmtS(c) }; }
    return null;
  }

  /* ---------------- what the question names ---------------- */
  function entities(s, S) {
    var E = { buyers: [], stages: [], batches: [], pos: [], counts: [], shades: [], date: dates(s), age: null };
    /* buyers */
    var bs = {};
    S.alias.forEach(function (a) { if (s.indexOf(' ' + a[0] + ' ') >= 0) bs[a[1]] = (bs[a[1]] || 0) + (a[0].length > 3 ? 2 : 1); });
    var names = Object.keys(bs);
    /* "t61" alone fits two buyers: keep both; "m&s" alone: every M&S buyer; a more exact name wins */
    if (names.length) { var top = Math.max.apply(null, names.map(function (n) { return bs[n]; })); E.buyers = names.filter(function (n) { return bs[n] === top || names.length <= 3; }); }
    Object.keys(STAGE).forEach(function (k) { if (has(s, STAGE[k])) E.stages.push(k); });
    /* yarn counts like 30/1, 40s */
    (s.match(/\b\d{1,3}\s*\/\s*\d\b/g) || []).forEach(function (x) { E.counts.push(x.replace(/\s/g, '')); });
    /* numbers: batch (SQHUE… or 3-6 digits) and PO (6 digits) */
    (s.match(/sqhue-fy\d\d-\d\d-\d{6}/g) || []).forEach(function (x) { E.batches.push(x.slice(-6)); });
    (s.replace(/\b\d{1,3}\s*\/\s*\d\b/g, ' ').match(/\b\d{3,7}\b/g) || []).forEach(function (n) {
      if (E.date && /\b\d{1,2}[\/.\-]\d{1,2}/.test(s) && n.length <= 2) return;
      if (S.shadeTok[n] && !/\bbatch|\blot\b/.test(s)) return;   /* a shade code such as 10005 */
      if (n.length === 6 && /^[4-5]/.test(n)) E.pos.push(n); else if (n.length >= 3 && n.length <= 6) E.batches.push(n);
    });
    var ag = /\b(?:above|over|more than|>)\s*(\d{1,3})\s*days?\b/.exec(s) || /\b(\d{1,3})\+?\s*days?\s*(?:old|plus|above)\b/.exec(s);
    if (ag) E.age = +ag[1]; else if (/\bold\b|\baged\b/.test(s)) E.age = 15;
    /* shades: words in the question that match a shade name well */
    var aw = {}; S.alias.forEach(function (a) { aw[a[0]] = 1; });
    var qw = s.split(' ').filter(function (w) { return w.length >= 3 && VOCAB.indexOf(w) < 0 && !aw[w] && S.shadeTok[w]; });
    if (qw.length) {
      var sc = S.shades.map(function (sh) { var t = ' ' + sh.toLowerCase().replace(/[^a-z0-9]+/g, ' ') + ' '; var n = qw.filter(function (w) { return t.indexOf(' ' + w + ' ') >= 0; }).length; return [n, sh]; }).filter(function (x) { return x[0] > 0; });
      if (sc.length) { var mx = Math.max.apply(null, sc.map(function (x) { return x[0]; })); E.shades = sc.filter(function (x) { return x[0] === mx; }).map(function (x) { return x[1]; }).slice(0, 25); E.shadeWords = qw; }
    }
    return E;
  }
  function intent(s, E) {
    var sc = {};
    Object.keys(LEX).forEach(function (k) { sc[k] = LEX[k].filter(function (w) { return s.indexOf(' ' + w + ' ') >= 0; }).length * 2; });
    if (has(s, WORDS.hit)) sc.ott += 3;
    if (E.counts.length) sc.yarn += 3;
    if (E.batches.length) sc.batch += 3;
    if (E.pos.length) sc.po = 4;
    if (/\b(dyeing|finishing|knit|rfd) date\b|\bposition\b/.test(s) && E.batches.length) sc.batch += 2;
    if (/\bplan vs|plan to perf|\bpfp\b/.test(s)) sc.plan += 3;
    var best = null, bv = 0; Object.keys(sc).forEach(function (k) { if (sc[k] > bv) { bv = sc[k]; best = k; } });
    return bv > 0 ? best : null;
  }

  /* ---------------- answers ---------------- */
  var nf = function (v, d) { return (+v || 0).toLocaleString('en-US', { maximumFractionDigits: d == null ? 0 : d }); };
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var low = function (x) { return String(x || '').toLowerCase(); };
  function byBuyer(v, E) { return !E.buyers.length || E.buyers.some(function (b) { return low(b) === low(v); }); }
  function stageOk(loc, E) {
    if (!E.stages.length) return true; var l = low(loc);
    return E.stages.some(function (k) { return k === 'qad' ? /qad|qa\b/.test(l) : k === 'inhouse' ? /inhouse|in-house/.test(l) : k === 'aop' ? /aop|print/.test(l) : l.indexOf(k === 'dyeing' ? 'dye' : k === 'knitting' ? 'knit' : k === 'finishing' ? 'finish' : k) >= 0; });
  }
  function group(rows, key, val) { var g = {}; rows.forEach(function (r) { var k = key(r) || '(blank)'; g[k] = g[k] || { n: 0, q: 0 }; g[k].n++; g[k].q += val ? val(r) : 0; }); return Object.keys(g).map(function (k) { return { k: k, n: g[k].n, q: g[k].q }; }).sort(function (a, b) { return b.q - a.q || b.n - a.n; }); }
  function tbl(head, rows, max) {
    max = max || 12;
    var more = rows.length > max ? '<div class="sqa-more">+ ' + (rows.length - max) + ' more · open the report for all</div>' : '';
    return '<table class="sqa-t"><thead><tr>' + head.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.slice(0, max).map(function (r) { return '<tr>' + r.map(function (c, i) { return '<td' + (typeof c === 'number' ? ' class="n"' : '') + '>' + (typeof c === 'number' ? nf(c) : esc(c)) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>' + more;
  }
  var who = function (E) { return E.buyers.length ? ' for <b>' + esc(E.buyers.join(', ')) + '</b>' : ''; };
  var where = function (E) { return E.stages.length ? ' in <b>' + esc(E.stages.join(', ')) + '</b>' : ''; };

  var H = {};
  H.hanger = function (s, E, S) {
    var rows = S.hg.filter(function (r) { return byBuyer(clean(r.Customer), E) && stageOk(r.Location, E); });
    var label = 'pending';
    if (has(s, WORDS.notsub)) { rows = rows.filter(function (r) { return !toS(r['Hanger Submission Date']); }); label = 'not yet submitted'; }
    else if (/\bapproved\b/.test(s) && !/\bnot approved|non approved|unapproved\b/.test(s)) { rows = rows.filter(function (r) { return /^\s*approved\s*$/i.test(r['Approved/Non Approved'] || ''); }); label = 'approved'; }
    else rows = rows.filter(function (r) { return !/^\s*approved\s*$/i.test(r['Approved/Non Approved'] || ''); });
    if (E.age) { rows = rows.filter(function (r) { var o = toS(r['Order Date']); return o && todayS() - o > E.age; }); label += ', older than ' + E.age + ' days'; }
    var q = rows.reduce(function (a, r) { return a + (+r['Qty Kg'] || 0); }, 0);
    var out = '<p><b>' + nf(rows.length) + '</b> hanger line(s) ' + label + who(E) + where(E) + ' · <b>' + nf(q) + ' kg</b>.</p>';
    if (!rows.length) return { html: out, link: '/ott-updater.html?view=hg', title: 'Hanger' };
    if (has(s, WORDS.list) || rows.length <= 6) out += tbl(['Batch', 'Customer', 'Shade', 'Location', 'Kg', 'Status'], rows.map(function (r) { return [String(r['Batch No'] || '').replace(/^SQHUE-/, ''), clean(r.Customer), clean(r.Shade), clean(r.Location), +r['Qty Kg'] || 0, clean(r['Approved/Non Approved'] || (toS(r['Hanger Submission Date']) ? 'Submitted' : 'Not submitted'))]; }));
    else {
      if (!E.buyers.length) out += tbl(['Customer', 'Lines', 'Kg'], group(rows, function (r) { return clean(r.Customer); }, function (r) { return +r['Qty Kg'] || 0; }).map(function (g) { return [g.k, g.n, g.q]; }), 6);
      if (!E.stages.length) out += tbl(['Location', 'Lines', 'Kg'], group(rows, function (r) { return clean(r.Location); }, function (r) { return +r['Qty Kg'] || 0; }).map(function (g) { return [g.k, g.n, g.q]; }), 6);
    }
    return { html: out, link: '/ott-updater.html?view=hg', title: 'Hanger', more: rows.length > 6 ? 'List them' : null };
  };
  H.foc = function (s, E, S) {
    if (!S.foc.length) return { html: '<p>The FOC list has not been read in this browser yet. Open the FOC page once, then ask again.</p>', link: '/foc.html', title: 'FOC' };
    var rows = S.foc.filter(function (r) { return byBuyer(r.buyer, E) && stageOk(r.loc, E) && (!E.age || r.age > E.age); });
    var q = rows.reduce(function (a, r) { return a + r.qty; }, 0);
    var out = '<p><b>' + nf(rows.length) + '</b> FOC line(s)' + who(E) + where(E) + (E.age ? ' older than ' + E.age + ' days' : '') + ' · <b>' + nf(q) + ' kg</b>.</p>';
    if (!rows.length) return { html: out, link: '/foc.html', title: 'FOC' };
    if (has(s, WORDS.list) || rows.length <= 6) out += tbl(['Batch', 'Customer', 'Shade', 'Stage', 'Kg', 'Days'], rows.sort(function (a, b) { return b.age - a.age; }).map(function (r) { return [r.batch.replace(/^SQHUE-/, ''), r.buyer, r.shade, r.loc, r.qty, r.age]; }));
    else {
      if (!E.stages.length) out += tbl(['Stage', 'Lines', 'Kg'], group(rows, function (r) { return r.loc; }, function (r) { return r.qty; }).map(function (g) { return [g.k, g.n, g.q]; }), 6);
      if (!E.buyers.length) out += tbl(['Customer', 'Lines', 'Kg'], group(rows, function (r) { return r.buyer; }, function (r) { return r.qty; }).map(function (g) { return [g.k, g.n, g.q]; }), 6);
    }
    return { html: out, link: '/foc.html', title: 'FOC', more: rows.length > 6 ? 'List them' : null };
  };
  function batchHit(str, n) { var d = String(str || '').match(/\d{3,6}/g) || []; return d.some(function (x) { return x === n || (n.length >= 4 && x.replace(/^0+/, '') === n.replace(/^0+/, '')); }); }
  H.batch = function (s, E, S) {
    if (!E.batches.length) {   /* "batches in dyeing" etc. → the T33 / hanger / FOC view of the stage */
      if (E.stages.length || E.buyers.length) {
        var rows = S.t33.filter(function (r) { return byBuyer(clean(r.Customer), E) && stageOk(pick(r, /^Batch Position$/i) || pick(r, /Final Batch Position/i), E) && !/closed|rfd done/i.test(String(pick(r, /Final Batch Position/i) || '')); });
        var out = '<p><b>' + nf(rows.length) + '</b> T33 batch(es)' + who(E) + where(E) + ' still open.</p>';
        out += tbl(['Batch', 'Shade', 'Position', 'Dyeing', 'Finishing', 'Kg'], rows.map(function (r) { return [String(r['Batch No'] || '').replace(/^SQHUE-/, ''), clean(r.Shade), clean(pick(r, /^Batch Position$/i)), fmtS(toS(pick(r, /^Dyeing/i))), fmtS(toS(pick(r, /^Finishing/i))), +pick(r, /^Plan/i) || 0]; }));
        return { html: out, link: '/ott-updater.html?view=t33', title: 'T33' };
      }
      return null;
    }
    var html = '', found = 0;
    E.batches.forEach(function (n) {
      var bits = [];
      S.t33.filter(function (r) { return batchHit(r['Batch No'], n); }).slice(0, 3).forEach(function (r) {
        found++; bits.push('<div class="sqa-card"><b>' + esc(r['Batch No']) + '</b> · ' + esc(clean(r.Customer)) + '<br>' + esc(clean(r.Shade)) + ' · ' + esc(clean(r['Fabric/Yarn'])) +
          '<br>Position: <b>' + esc(clean(pick(r, /^Batch Position$/i) || pick(r, /Final Batch Position/i))) + '</b> · Plan ' + nf(pick(r, /^Plan/i)) + ' kg · RFD ' + nf(pick(r, /^RFD\s*Qty/i)) + ' kg' +
          '<br>Knit ' + esc(fmtS(toS(pick(r, /^Knit/i))) || '–') + ' · Dyeing ' + esc(fmtS(toS(pick(r, /^Dyeing/i))) || '–') + ' · Finishing ' + esc(fmtS(toS(pick(r, /^Finishing/i))) || '–') + ' · RFD ' + esc(fmtS(toS(pick(r, /^RFD Date/i))) || '–') + '<div class="sqa-src">T33</div></div>');
      });
      S.hg.filter(function (r) { return batchHit(r['Batch No'], n); }).slice(0, 3).forEach(function (r) {
        found++; bits.push('<div class="sqa-card"><b>' + esc(r['Batch No']) + '</b> · ' + esc(clean(r.Customer)) + '<br>' + esc(clean(r.Shade)) + ' · ' + nf(r['Qty Kg']) + ' kg · ' + esc(clean(r.Location)) +
          '<br>Hanger: <b>' + esc(clean(r['Approved/Non Approved']) || 'pending') + '</b> · submitted ' + esc(toS(r['Hanger Submission Date']) ? fmtS(toS(r['Hanger Submission Date'])) : 'not yet') + ' · ' + esc(clean(r['Hanger Category'])) + '<div class="sqa-src">Hanger</div></div>');
      });
      S.foc.filter(function (r) { return batchHit(r.batch, n); }).slice(0, 3).forEach(function (r) {
        found++; bits.push('<div class="sqa-card"><b>' + esc(r.batch) + '</b> · ' + esc(r.buyer) + '<br>' + esc(r.shade) + ' · ' + nf(r.qty) + ' kg · <b>' + esc(r.loc) + '</b> · ' + r.age + ' days' + (r.foc ? ' · ' + esc(r.foc) : '') + '<div class="sqa-src">FOC</div></div>');
      });
      S.pfp.filter(function (r) { return batchHit(r.batch, n); }).slice(0, 2).forEach(function (r) {
        found++; bits.push('<div class="sqa-card"><b>' + esc(r.batch) + '</b> · ' + esc(r.buyer) + '<br>' + esc(r.shade) + ' · plan ' + nf(r.plan) + ' kg on ' + esc(r.date) + ' · <b>' + esc(r.status) + '</b> · ' + esc(r.mill) + '<div class="sqa-src">Plan vs Performance</div></div>');
      });
      S.cap.forEach(function (c) { c.lots.forEach(function (l) { if (batchHit(l.batch, n)) { found++; bits.push('<div class="sqa-card"><b>' + esc(l.batch) + '</b> · ' + esc(l.buyer) + '<br>' + esc(l.shade) + ' · ' + nf(l.qty) + ' kg · machine ' + c.size + ' kg on <b>' + esc(fmtS(c.date)) + '</b> · ' + esc(l.stage) + '<div class="sqa-src">Machine plan</div></div>'); } }); });
      html += bits.length ? bits.slice(0, 8).join('') : '<p>No batch with <b>' + esc(n) + '</b> in T33, Hanger, FOC, Plan vs Performance or the machine plan.</p>';
    });
    return { html: html, link: found ? '/ott-updater.html?view=t33' : null, title: 'Batch' };
  };
  H.po = function (s, E, S) {
    var html = '';
    E.pos.forEach(function (p) {
      var rows = S.ott.filter(function (r) { return r.po.indexOf(p) >= 0; });
      if (rows.length) {
        var L = 0, M = 0, B = 0; rows.forEach(function (r) { L += r.L; M += r.M + r.O; B += r.bal; });
        html += '<p>PO <b>' + esc(p) + '</b> · ' + esc(rows[0].buyer) + ' · ' + rows.length + ' line(s): required <b>' + nf(L) + '</b> mtr, RFD <b>' + nf(M) + '</b>, balance <b>' + nf(B) + '</b>.</p>' +
          tbl(['Shade', 'Agreed RFD', 'Req', 'RFD', 'Balance'], rows.map(function (r) { return [r.col, fmtS(r.date), r.L, r.M + r.O, r.bal]; }), 8);
      }
      var f = S.foc.filter(function (r) { return r.po.indexOf(p) >= 0; });
      if (f.length) html += '<p>FOC: ' + f.length + ' line(s), ' + nf(f.reduce(function (a, r) { return a + r.qty; }, 0)) + ' kg (' + esc(f.map(function (r) { return r.loc; }).join(', ')) + ').</p>';
      if (!rows.length && !f.length) html += '<p>No PO <b>' + esc(p) + '</b> in the Line Plan or FOC list.</p>';
    });
    return { html: html, link: '/ott-updater.html', title: 'PO' };
  };
  H.ott = function (s, E, S) {
    var rows = S.ott.filter(function (r) { return byBuyer(r.buyer, E); }), lab = '';
    if (E.shades.length) { rows = rows.filter(function (r) { return E.shades.indexOf(r.col) >= 0; }); lab += ' · shade ' + (E.shades.length === 1 ? E.shades[0] : E.shadeWords.join(' ')); }
    var rep = toS(S.report) || todayS();
    if (has(s, WORDS.hit)) {
      var due = rows.filter(function (r) { return r.date && r.date <= rep; }), L = 0, D = 0;
      due.forEach(function (r) { L += r.L; D += Math.min(r.L, r.M + r.O); });
      var out = '<p>OTT hit rate' + who(E) + lab + ' up to ' + esc(fmtS(rep)) + ': <b>' + (L ? (D / L * 100).toFixed(1) : '–') + '%</b> (' + nf(D) + ' of ' + nf(L) + ' mtr ready on time).</p>';
      if (!E.buyers.length) {
        var g = {}; due.forEach(function (r) { g[r.buyer] = g[r.buyer] || [0, 0]; g[r.buyer][0] += r.L; g[r.buyer][1] += Math.min(r.L, r.M + r.O); });
        out += tbl(['Buyer', 'Due mtr', 'RFD', 'Hit %'], Object.keys(g).map(function (b) { return [b, g[b][0], g[b][1], g[b][0] ? (g[b][1] / g[b][0] * 100).toFixed(1) + '%' : '–']; }).sort(function (a, b) { return parseFloat(a[3]) - parseFloat(b[3]); }), 10);
      }
      return { html: out, link: '/ott-updater.html', title: 'Line Plan' };
    }
    if (has(s, WORDS.overdue)) { rows = rows.filter(function (r) { return r.date && r.date < todayS() && r.bal > 0.5; }); lab += ' · overdue (agreed RFD before today, not ready)'; }
    else if (E.date) { rows = rows.filter(function (r) { return r.date >= E.date.from && r.date <= E.date.to; }); lab += ' · agreed RFD ' + E.date.label; }
    var L = 0, M = 0, B = 0; rows.forEach(function (r) { L += r.L; M += r.M + r.O; B += r.bal; });
    var out = '<p>Line Plan' + who(E) + lab + ': <b>' + nf(rows.length) + '</b> line(s) · required <b>' + nf(L) + '</b> mtr · RFD <b>' + nf(M) + '</b> · balance <b>' + nf(B) + '</b> mtr' + (L ? ' (' + (M / L * 100).toFixed(1) + '% ready)' : '') + '.</p>';
    if (!rows.length) return { html: out, link: '/ott-updater.html', title: 'Line Plan' };
    var open = rows.filter(function (r) { return r.bal > 0.5; });
    if (has(s, WORDS.list) || (E.buyers.length && E.date)) out += tbl(['Buyer', 'Shade', 'PO', 'Agreed RFD', 'Balance'], open.sort(function (a, b) { return a.date - b.date || b.bal - a.bal; }).map(function (r) { return [r.buyer, r.col, r.po, fmtS(r.date), r.bal]; }), 12);
    else if (!E.buyers.length) out += tbl(['Buyer', 'Req mtr', 'RFD', 'Balance'], group(rows, function (r) { return r.buyer; }, function (r) { return r.bal; }).map(function (g) { var x = rows.filter(function (r) { return r.buyer === g.k; }); return [g.k, x.reduce(function (a, r) { return a + r.L; }, 0), x.reduce(function (a, r) { return a + r.M + r.O; }, 0), g.q]; }), 10);
    else out += tbl(['Agreed RFD', 'Lines', 'Balance mtr'], group(open, function (r) { return fmtS(r.date); }, function (r) { return r.bal; }).sort(function (a, b) { return 0; }).map(function (g) { return [g.k, g.n, g.q]; }), 10);
    return { html: out, link: '/ott-updater.html', title: 'Line Plan', more: open.length ? 'List them' : null };
  };
  H.yarn = function (s, E, S) {
    var Y = S.ys; if (!Y || !Y.rows) return { html: '<p>No yarn shortage table has been saved yet.</p>', link: '/ott-updater.html?view=ys', title: 'Yarn' };
    var C = Y.cols, ix = function (role) { var i = -1; C.forEach(function (c, j) { if (c.role === role && i < 0) i = j; }); return i; };
    var iC = ix('cnt'), iCat = ix('cat'), iR = ix('req'), iS = C.findIndex(function (c) { return /as of today/i.test(c.h); }), iSh = ix('sh'), iP = ix('plan'), iShade = C.findIndex(function (c) { return /shade/i.test(c.h); });
    if (iS < 0) iS = ix('td'); if (iS < 0 || !Y.rows.some(function (r) { return (+r[iS] || 0) > 0; })) iS = iSh >= 0 && Y.rows.some(function (r) { return (+r[iSh] || 0) > 0; }) ? iSh : iS;
    var rows = Y.rows.filter(function (r) {
      if (E.counts.length && !E.counts.some(function (c) { return String(r[iC]).replace(/\s/g, '').toLowerCase() === c; })) return false;
      if (E.shadeWords && E.shadeWords.length && iShade >= 0 && !E.counts.length) { var t = low(r[iShade]) + ' ' + low(r[iCat]); if (!E.shadeWords.some(function (w) { return t.indexOf(w) >= 0; })) return false; }
      return true;
    });
    var short = rows.filter(function (r) { return (+r[iS] || 0) > 0; });
    var tot = short.reduce(function (a, r) { return a + (+r[iS] || 0); }, 0);
    var out = '<p>' + (E.counts.length ? 'Yarn <b>' + esc(E.counts.join(', ')) + '</b>: ' : 'Yarn: ') + '<b>' + nf(short.length) + '</b> count(s) short today · <b>' + nf(tot) + ' kg</b> shortage' + (E.counts.length && rows.length ? ' (requirement ' + nf(rows.reduce(function (a, r) { return a + (+r[iR] || 0); }, 0)) + ' kg)' : '') + '.</p>';
    if (!short.length && !E.counts.length) out = '<p>No yarn is short in the saved Yarn Shortage table (' + esc(Y.title || '') + ').</p>';
    var show = E.counts.length ? rows : short.sort(function (a, b) { return (+b[iS] || 0) - (+a[iS] || 0); });
    if (show.length) out += tbl(['Count', 'Shade', 'Required', 'Short today', 'Plan'], show.map(function (r) { return [String(r[iC]), String(r[iShade] || r[iCat] || ''), +r[iR] || 0, +r[iS] || 0, String(r[iP] || '')]; }), 10);
    return { html: out, link: '/ott-updater.html?view=ys', title: 'Yarn shortage' };
  };
  H.plan = function (s, E, S) {
    var d = E.date || { from: todayS(), to: todayS(), label: 'today' };
    if (/\bpfp|performance|plan vs|plan to perf/.test(s)) {
      var rows = S.pfp.filter(function (r) { var x = toS(r.date); return x >= d.from && x <= d.to && byBuyer(r.buyer, E); });
      var out = '<p>Plan vs Performance ' + esc(d.label) + who(E) + ': <b>' + rows.length + '</b> batch(es), plan <b>' + nf(rows.reduce(function (a, r) { return a + r.plan; }, 0)) + ' kg</b>.</p>';
      out += tbl(['Status', 'Batches', 'Plan kg'], group(rows, function (r) { return r.status; }, function (r) { return r.plan; }).map(function (g) { return [g.k, g.n, g.q]; }), 8);
      return { html: out, link: '/ott-updater.html?view=pfp', title: 'Plan vs Performance' };
    }
    var lots = []; S.cap.forEach(function (c) { if (c.date >= d.from && c.date <= d.to) c.lots.forEach(function (l) { if (byBuyer(l.buyer, E)) lots.push([fmtS(c.date), c.size, String(l.batch).replace(/^SQHUE-/, ''), l.buyer, l.shade, +l.qty || 0]); }); });
    var out2 = '<p>Dyeing machine plan ' + esc(d.label) + who(E) + ': <b>' + lots.length + '</b> batch(es), <b>' + nf(lots.reduce(function (a, l) { return a + l[5]; }, 0)) + ' kg</b>.</p>';
    if (lots.length) out2 += tbl(['Date', 'Machine kg', 'Batch', 'Buyer', 'Shade', 'Kg'], lots, 12);
    return { html: out2, link: '/ott-updater.html?view=cap', title: 'Machine plan' };
  };
  var LBL = { dTot: 'Total demand (mtr)', cReq: 'Confirm as per required date', cRev: 'Confirm as per revised date', cNo: "Can't confirm", dyeIn: 'To be dye (inhouse, kg)', outside: 'To be collect (outside, kg)', print: 'To be print (kg)', yarn: 'Yarn shortage (kg)', knit: 'To be knit (kg)', hanger: 'Hanger approval pending', xRfd: 'Daily RFD plan', xKnit: 'Daily knitting plan', xDye: 'Daily dyeing plan', xCol: 'Daily collection plan', days: 'Days left' };
  H.overview = function (s, E, S) {
    var c = (S.lps && S.lps.cards) || {}, lb = (S.lps && S.lps.lbl) || {};
    var rows = Object.keys(LBL).filter(function (k) { return c[k] != null && c[k] !== ''; }).map(function (k) { return [lb[k] || LBL[k], +c[k] || 0]; });
    var hp = S.hg.filter(function (r) { return !/^\s*approved\s*$/i.test(r['Approved/Non Approved'] || ''); });
    var fq = S.foc.reduce(function (a, r) { return a + r.qty; }, 0);
    var L = 0, M = 0; S.ott.forEach(function (r) { L += r.L; M += r.M + r.O; });
    var out = '<p><b>' + esc((S.lps && S.lps.ovTitle) || 'Overview') + '</b> · data of ' + esc(S.report || '') + '</p>' +
      '<p>Line Plan ' + nf(L) + ' mtr, RFD ' + nf(M) + ' (' + (L ? (M / L * 100).toFixed(1) : '–') + '%) · Hanger pending ' + hp.length + ' lines · FOC ' + S.foc.length + ' lines, ' + nf(fq) + ' kg.</p>';
    if (rows.length) out += tbl(['Item', 'Value'], rows, 16);
    return { html: out, link: '/ott-updater.html?view=lps', title: 'Overview' };
  };
  H.t33 = function (s, E, S) { if (!E.buyers.length) E.buyers = S.buyers.filter(function (b) { return /t33/i.test(b) && !/block/i.test(b); }); return H.batch(s, E, S) || H.ott(s, E, S); };
  H.help = function () {
    return { html: '<p>Ask me about the reports in your own words. For example:</p>' + EX.map(function (e) { return '<button type="button" class="sqa-chip" data-q="' + esc(e) + '">' + esc(e) + '</button>'; }).join(''), title: 'Help' };
  };
  var EX = ['Report for LIDL with columns order, batch no, dye date, rfd date', 'Hanger pending for Sainsbury', 'Hangers not yet submitted', 'FOC qty in dyeing', 'FOC above 15 days', 'Batch 004008', 'PO 451550', 'LIDL RFD balance', 'What is due today?', 'Overdue line plan', 'OTT hit rate', 'Yarn shortage 30/1', 'Dyeing machine plan tomorrow', 'Plan vs performance today', 'Overview'];

  /* fallback: look for the words anywhere */
  function search(s, E, S) {
    var w = (E.shadeWords || []).filter(function (x) { return x.length >= 3; });
    if (E.shades.length) { var x = H.ott(s, E, S); x.html = '<p>Looked for the shade <b>' + esc(w.join(' ')) + '</b>.</p>' + x.html; return x; }
    if (E.buyers.length) return H.overviewBuyer(s, E, S);
    return null;
  }
  H.overviewBuyer = function (s, E, S) {
    var o = S.ott.filter(function (r) { return byBuyer(r.buyer, E); }), L = 0, M = 0, B = 0; o.forEach(function (r) { L += r.L; M += r.M + r.O; B += r.bal; });
    var hp = S.hg.filter(function (r) { return byBuyer(clean(r.Customer), E) && !/^\s*approved\s*$/i.test(r['Approved/Non Approved'] || ''); });
    var f = S.foc.filter(function (r) { return byBuyer(r.buyer, E); });
    var od = o.filter(function (r) { return r.date && r.date < todayS() && r.bal > 0.5; });
    return { html: '<p><b>' + esc(E.buyers.join(', ')) + '</b> at a glance:</p>' + tbl(['Item', 'Value'], [
      ['Line Plan required (mtr)', L], ['RFD (mtr)', M], ['Balance (mtr)', B], ['Overdue lines', od.length], ['Hanger pending (lines)', hp.length], ['Hanger pending (kg)', hp.reduce(function (a, r) { return a + (+r['Qty Kg'] || 0); }, 0)], ['FOC lines', f.length], ['FOC kg', f.reduce(function (a, r) { return a + r.qty; }, 0)]], 10), link: '/ott-updater.html', title: E.buyers.join(', ') };
  };


  /* ---------------- reports from sheet 280 (doc-master-data → r280.json, made when the DOC file is saved) ---------------- */
  function idbPut(name, k, v) {
    return new Promise(function (ok) {
      try {
        var q = indexedDB.open(name, 1);
        q.onupgradeneeded = function () { q.result.createObjectStore('kv'); };
        q.onsuccess = function () { try { var t = q.result.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = function () { ok(true); }; t.onerror = function () { ok(false); }; } catch (e) { ok(false); } };
        q.onerror = function () { ok(false); };
      } catch (e) { ok(false); }
    });
  }
  var R280 = null, R280AT = 0;
  async function load280() {
    if (R280 && Date.now() - R280AT < 120000) return R280;
    var sha = null;
    try { var r = await fetch(API + '/commits/doc-master-data?t=' + Date.now(), { headers: { Accept: 'application/vnd.github.sha' }, cache: 'no-store' }); if (r.ok) sha = (await r.text()).trim(); } catch (e) {}
    var c = await idbGet('sqhues-ask', 'r280');
    if (c && c.d && (!sha || c.sha === sha)) { R280 = c.d; R280AT = Date.now(); return R280; }
    if (!sha) { if (c && c.d) return (R280 = c.d); throw new Error('nodata'); }
    var res = await fetch(raw(sha, 'r280.json'));
    if (!res.ok) { if (res.status === 404) return null; throw new Error('nodata'); }
    var d = await res.json();
    if (!d.h) d.h = (d.cols || []).map(function (c) { return c.replace(/^[A-Z]{1,3} /, ''); });
    d.H = d.h.map(function (h) { return h.toLowerCase(); });
    d.D = {}; (d.d || []).forEach(function (j) { d.D[j] = 1; });
    var ep = Date.UTC(1899, 11, 30);
    d.rows.forEach(function (r) { (d.d || []).forEach(function (j) { var v = r[j]; if (typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v)) r[j] = Math.round((Date.parse(v) - ep) / 864e5); }); });
    d.cols = null;
    idbPut('sqhues-ask', 'r280', { sha: sha, d: d });
    R280 = d; R280AT = Date.now(); return d;
  }
  /* what people call each column → the 280 heading */
  var COLSYN = [
    [/^(order|orders|order ?no|order ?number|orderno|so|so ?no|work ?order|wo)$/, 'orderno'],
    [/^(batch|batch ?no|batch ?number|batches|lot|lot ?no)$/, 'batch no'],
    [/^(dye ?batch|dyebatch|dye ?batch ?no)$/, 'dyebatch no'],
    [/^(dye|dyeing|dyed|dying) ?(date|dt|day)?$/, 'dyeing date'],
    [/^(first ?dye(ing)?|1st ?dye(ing)?) ?(date)?$/, 'first dyeing date'],
    [/^rfd ?(date|dt|day)?$/, 'rfd date'],
    [/^(knit|knitting) ?(date|dt|day)?$/, 'knit date'],
    [/^(finish|finishing|fin) ?(date|dt)?$/, 'finishing date'],
    [/^(receive|received|rcv) ?(date)?$/, 'received date'],
    [/^(delivery|delivery ?date)$/, 'delivery date'],
    [/^(ott|ott ?date)$/, 'ott'],
    [/^(order ?date)$/, 'order date'],
    [/^(customer|buyer|buyer ?name)$/, 'customer'],
    [/^(po|customer ?po|po ?no|purchase ?order)$/, 'customer po'],
    [/^(shade|color|colour|colours|colors)$/, 'shade'],
    [/^(fabric|fabrics|fabrication|fab|yarn|fabric ?type|quality)$/, 'fabric/yarn'],
    [/^(gsm)$/, 'gsm'],
    [/^(qty|plan|plan ?qty|plan ?kg|batch ?qty|batch ?kg|quantity|kg)$/, 'plan qty kg'],
    [/^(knit ?qty|knitted ?qty|knit ?kg)$/, 'knit qty kg'],
    [/^(dyed ?qty|dye ?qty|dyeing ?qty|dyed ?kg)$/, 'dyed qty kg'],
    [/^(finish(ed)? ?qty|finish(ed)? ?kg)$/, 'finished qty kg'],
    [/^(rfd ?qty|rfd ?kg|rfd ?qty ?kg|ready ?qty)$/, 'rfd qty kg'],
    [/^(rfd ?mtr|rfd ?meter|rfd ?metre|rfd ?m|rfd ?qty ?mtr)$/, 'rfd qty mtr'],
    [/^(position|status|batch ?status|stage|final ?position|final ?batch ?position|batch ?position)$/, 'final batch position'],
    [/^(ott ?status|pass ?fail|result)$/, 'ott status'],
    [/^(mill|dye ?mill|dyeing ?mill|outside ?mill)$/, 'outside mill'],
    [/^(mc|m\/c|machine|mc ?no|machine ?no|dye ?mc)$/, 'mc no'],
    [/^(knit ?mc|knitting ?machine|knit ?machine)$/, 'knitting machine name'],
    [/^(lab ?dip|labdip|ld|lab ?dip ?no)$/, 'lab dip#'],
    [/^(type|batch ?type)$/, 'batch type'],
    [/^(category|wo ?category|workorder ?category|order ?category)$/, 'workorder category'],
    [/^(dye ?category|dye ?categ)$/, 'dye categ'],
    [/^(age|ageing|aging|days)$/, 'ageing'],
    [/^(wip ?age|wip ?ageing|wip ?aging)$/, 'wip ageing'],
    [/^(remark|remarks|comment|comments|note|notes)$/, 'comments'],
    [/^(line ?plan|lp)$/, 'line plan'],
    [/^(line ?plan ?date|req ?date|required ?date|lp ?date)$/, 'line plan req date'],
    [/^(pl|process ?loss|loss|pl ?%)$/, 'total pl %'],
    [/^(foc|foc ?qty)$/, 'foc qty'],
    [/^(lot ?info|yarn ?lot)$/, 'lot info'],
    [/^(body|body ?type)$/, 'body type'],
    [/^(hs|h\/s|heatset|heat ?set|h\/s ?pending)$/, 'h/s pending'],
    [/^(bal|balance|rfd ?bal|rfd ?balance)$/, '102% rfd bal mtr'],
    [/^(order ?info)$/, 'order info'],
    [/^(dye ?status)$/, 'dye status']
  ];
  var DEFCOLS = ['customer', 'orderno', 'batch no', 'shade', 'fabric/yarn', 'final batch position', 'plan qty kg', 'dyeing date', 'rfd date', 'rfd qty kg'];
  function colOf(piece, D) {
    var p = piece.toLowerCase().replace(/[._]/g, ' ').replace(/\s+/g, ' ').replace(/^(the|and|with)\s+/, '').trim();
    if (!p) return -1;
    var q = p.replace(/\b(col(?:u|o|ou)mns?|colums?|cols?)\b/g, '').trim();
    for (var i = 0; i < COLSYN.length; i++) if (COLSYN[i][0].test(q)) { var k = D.H.indexOf(COLSYN[i][1]); if (k >= 0) return k; }
    var ex = D.H.indexOf(q); if (ex >= 0) return ex;
    var w = q.split(' ').filter(Boolean), best = -1, bs = 0;
    D.H.forEach(function (h, j) {
      var hw = h.replace(/[^a-z0-9% ]+/g, ' ').split(' ').filter(Boolean), n = 0;
      w.forEach(function (x) { if (hw.some(function (y) { return y === x || (x.length >= 4 && lev(x, y, 1) <= 1); })) n++; });
      var sc = n / Math.max(w.length, 1) - hw.length * 0.01;
      if (n && sc > bs) { bs = sc; best = j; }
    });
    return bs >= 0.95 ? best : -1;   /* every word of the name must be in the heading */
  }
  var C = function (D, name) { return D.H.indexOf(name); };
  function monthRange(s) {
    var y = new Date().getFullYear(), m, t = todayS(), dt = new Date((t - 25569) * 864e5);
    if (/\bthis month\b|\bcurrent month\b/.test(s)) return { from: serialOf(new Date(dt.getUTCFullYear(), dt.getUTCMonth(), 1)), to: serialOf(new Date(dt.getUTCFullYear(), dt.getUTCMonth() + 1, 0)), label: 'this month' };
    if (/\blast month\b|\bprevious month\b/.test(s)) return { from: serialOf(new Date(dt.getUTCFullYear(), dt.getUTCMonth() - 1, 1)), to: serialOf(new Date(dt.getUTCFullYear(), dt.getUTCMonth(), 0)), label: 'last month' };
    m = /\b(?:in|of|for|during)\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b(?!\s*\d)/.exec(s);
    if (m) { var mi = MON.indexOf(m[1]); var yy = mi > dt.getUTCMonth() + 1 ? y - 1 : y; return { from: serialOf(new Date(yy, mi, 1)), to: serialOf(new Date(yy, mi + 1, 0)), label: m[1].replace(/^./, function (c) { return c.toUpperCase(); }) + ' ' + yy }; }
    var a = /\b(?:from|between)\s+(\d{1,2})\s*(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s*(?:to|and|-|till|until)\s*(\d{1,2})\s*(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)?/.exec(s);
    if (a) { var f = serialOf(new Date(y, MON.indexOf(a[2]), +a[1])), to = serialOf(new Date(y, MON.indexOf(a[4] || a[2]), +a[3])); return { from: f, to: to, label: fmtS(f) + ' to ' + fmtS(to) }; }
    return null;
  }
  function isReport(q) { return /\b(report|excel|xlsx|spreadsheet|sheet|table|download|export)\b/i.test(q) || /\b(col(?:u|o|ou)mns?|colums?|cols?)\b/i.test(q) || /\b(make|create|prepare|build|generate|give)\b.*\b(list|report)\b/i.test(q) || /\bfrom\s+280\b|\b280\b/.test(q); }
  async function report(q, s, E, S) {
    var D = await load280();
    if (!D) return { html: '<p>The batch report needs the 280 sheet in a lighter form, and it isn\'t there yet. Open <b>Doc master</b> and press <b>Save to site</b> once; after that, reports work on every device.</p>', link: '/doc-master.html', title: 'Doc master' };
    var ql = ' ' + q.toLowerCase().replace(/[“”"']/g, ' ').replace(/(^|[^a-z0-9])-|-(?=[^a-z0-9]|$)/g, '$1 , ').replace(/([a-z])-(?=[a-z])/g, '$1 ').replace(/\s+/g, ' ') + ' ';
    /* 1. the columns asked for: after "column(s)" / "with" / ":" */
    var cut = -1, mm, reCol = /\b(col(?:u|o|ou)mns?|colums?|cols?|fields?|headers?)\b\s*(?:of|as|like|:|-|=)?/g;
    while ((mm = reCol.exec(ql))) cut = mm.index + mm[0].length;
    var cols = [], miss = [];
    function parseCols(txt) {
      cols = []; miss = [];
      txt.split(/,|;|\||\/(?!s)|\band\b|\s-\s|\s&\s|\+|\n/).forEach(function (p) {
        p = p.replace(/\b(please|pls|plz|also|then|for|of|in|excel|report|sheet|file|only|give|me|it|wise)\b/g, ' ').replace(/\s+/g, ' ').trim();
        if (!p) return; var j = colOf(p, D);
        if (j >= 0) { if (cols.indexOf(j) < 0) cols.push(j); } else {
          /* "batch no dye date rfd date" without commas: try word pairs */
          var ws = p.split(' '), got = false;
          for (var a = 0; a < ws.length;) { var hit = -1, len = 0; for (var L = Math.min(3, ws.length - a); L >= 1; L--) { var jj = colOf(ws.slice(a, a + L).join(' '), D); if (jj >= 0) { hit = jj; len = L; break; } } if (hit >= 0) { got = true; if (cols.indexOf(hit) < 0) cols.push(hit); a += len; } else a++; }
          if (!got) miss.push(p);
        }
      });
    }
    if (cut >= 0) parseCols(ql.slice(cut));
    else {
      var wre = /\b(?:with|showing|include|including)\b\s*:?/g, wm, wbest = -1;
      while ((wm = wre.exec(ql))) { if (/^\s*(po|order|batch|shade)\s*\d/.test(ql.slice(wm.index + wm[0].length))) continue; wbest = wm.index + wm[0].length; }
      if (wbest >= 0) { parseCols(ql.slice(wbest)); if (cols.length >= 2 || (cols.length && !miss.length)) cut = wbest; else { cols = []; miss = []; } }
    }
    var filt = cut >= 0 ? ql.slice(0, cut) : ql;
    if (!cols.length) cols = DEFCOLS.map(function (n) { return C(D, n); }).filter(function (j) { return j >= 0; });
    /* 2. filters */
    var iCu = C(D, 'customer'), iOr = C(D, 'orderno'), iBa = C(D, 'batch no'), iPo = C(D, 'customer po'), iSh = C(D, 'shade'), iPos = C(D, 'final batch position'), iFa = C(D, 'fabric/yarn'), iTy = C(D, 'workorder category');
    var fs = norm(filt), FE = entities(fs, S), lab = [];
    var buyers = FE.buyers, block = /\bblock\b/.test(fs);
    var rows = D.rows;
    if (buyers.length) {
      var bl = buyers.map(function (b) { return low(b).replace(/\s+/g, ''); });
      rows = rows.filter(function (r) { var c = low(r[iCu]).replace(/\s+/g, ''); if (!block && /^block/.test(c)) return false; c = c.replace(/^block-?/, ''); return bl.some(function (b) { return c === b; }); });
      lab.push(buyers.join(', '));
    }
    var on = function (re) { var m = re.exec(filt); return m ? m[1] : null; };
    var ord = on(/\b(?:order|orders|order no|orderno|so|work order)\s*(?:no\.?|number|#)?\s*:?\s*((?:sqhue-)?(?:fy\d\d-\d\d-)?\d{3,6})\b/);
    if (ord) { var on6 = ord.replace(/\D/g, '').slice(-6); rows = rows.filter(function (r) { return String(r[iOr] || '').replace(/\D/g, ' ').split(' ').some(function (x) { return x && x.slice(-on6.length) === on6 && (x.length === 6 ? +x === +on6 : true); }) || String(r[iOr] || '').indexOf(on6.padStart(6, '0')) >= 0; }); lab.push('order ' + ord); }
    var bat = on(/\bbatch(?:es)?\s*(?:no\.?|number|#)?\s*:?\s*((?:sqhue-)?(?:fy\d\d-\d\d-)?\d{3,6})\b/);
    if (bat) { var b6 = bat.replace(/\D/g, '').slice(-6).padStart(6, '0'); rows = rows.filter(function (r) { return String(r[iBa] || '').indexOf(b6) >= 0; }); lab.push('batch ' + bat); }
    var po = on(/\b(?:po|customer po|po no)\s*(?:no\.?|number|#)?\s*:?\s*(\d{5,7})\b/) || (!ord && !bat ? FE.pos[0] : null);
    if (po) { rows = rows.filter(function (r) { return String(r[iPo] || '').indexOf(po) >= 0; }); lab.push('PO ' + po); }
    /* shade words: words that are part of a 280 shade name */
    var used = {}; S.alias.forEach(function (a) { used[a[0]] = 1; });
    var sw = fs.split(' ').filter(function (x) { return x.length >= 3 && !used[x] && STOP.indexOf(x) < 0 && VOCAB.indexOf(x) < 0 && !/^(report|make|create|prepare|build|generate|batch|batches|order|orders|buyer|customer|wise|excel|sheet|table|list|open|pending|closed|running|wip|all|done)$/.test(x) && !/^\d+$/.test(x); });
    if (sw.length) {
      var shTok = {}; D.rows.forEach(function (r) { String(r[iSh] || '').toLowerCase().split(/[^a-z0-9]+/).forEach(function (t) { if (t.length >= 3) shTok[t] = 1; }); });
      var shw = sw.filter(function (x) { return shTok[x]; });
      if (shw.length) { rows = rows.filter(function (r) { var t = ' ' + low(r[iSh]).replace(/[^a-z0-9]+/g, ' ') + ' '; return shw.every(function (x) { return t.indexOf(' ' + x + ' ') >= 0; }); }); lab.push('shade “' + shw.join(' ') + '”'); }
    }
    /* dates: "rfd today", "dyed this week", "dye date 15 dec", "in december" → which date column */
    var dr = FE.date || monthRange(fs), dcol = -1;
    if (dr) {
      var near = function (re) { return re.test(fs); };
      dcol = near(/\b(rfd|ready)\b/) ? C(D, 'rfd date') : near(/\b(dyeing|dyed|dye|dying)\b/) ? C(D, 'dyeing date') : near(/\b(knit|knitting|knitted)\b/) ? C(D, 'knit date') : near(/\b(finish|finishing|finished)\b/) ? C(D, 'finishing date') : near(/\bott\b/) ? C(D, 'ott') : near(/\b(order date|ordered)\b/) ? C(D, 'order date') : C(D, 'rfd date');
      rows = rows.filter(function (r) { var v = r[dcol]; return v != null && v >= dr.from && v <= dr.to; });
      lab.push(D.h[dcol] + ' ' + dr.label);
    }
    /* position / stage */
    var st = FE.stages.filter(function (k) { return !(dr && ((k === 'dyeing' && dcol === C(D, 'dyeing date')) || (k === 'knitting' && dcol === C(D, 'knit date')) || (k === 'finishing' && dcol === C(D, 'finishing date')))); });
    if (/\b(closed|rfd done|completed?|done)\b/.test(fs) && !dr) { rows = rows.filter(function (r) { return /closed|rfd done/i.test(r[iPos] || ''); }); lab.push('closed'); }
    else if (/\b(open|pending|running|wip|in process|not closed|baki|unfinished)\b/.test(fs)) { rows = rows.filter(function (r) { return r[iPos] && !/^(closed|final reject)$/i.test(r[iPos]); }); lab.push('open'); }
    if (st.length) { rows = rows.filter(function (r) { return stageOk(r[iPos], { stages: st }); }); lab.push(st.join(', ')); }
    if (/\bfoc\b/.test(fs) && iTy >= 0) { rows = rows.filter(function (r) { return /foc/i.test(r[iTy] || ''); }); lab.push('FOC'); }
    if (/\bhanger\b/.test(fs) && iTy >= 0) { rows = rows.filter(function (r) { return /hanger/i.test(r[iTy] || ''); }); lab.push('Hanger'); }
    if (/\baop\b|\bprint/.test(fs)) { rows = rows.filter(function (r) { return /aop/i.test((r[C(D, 'dye categ')] || '') + ' ' + (r[iFa] || '')); }); lab.push('AOP'); }
    if (!lab.length && rows.length === D.rows.length) return { html: '<p>Which batches should the report cover? Name a buyer, order, PO, batch, shade, stage or date. For example:</p>' + ['Report for LIDL with columns order, batch no, dye date, rfd date', 'Excel of open batches for Tesco', 'Report of batches RFD this week for M&S T61 KPK', 'Order 004151 report with batch, shade, position, plan qty'].map(function (e) { return '<button type="button" class="sqa-chip" data-q="' + esc(e) + '">' + esc(e) + '</button>'; }).join(''), title: '' };
    /* 3. sort: by order, batch */
    rows = rows.slice().sort(function (a, b) { return String(a[iOr] || '').localeCompare(String(b[iOr] || '')) || String(a[iBa] || '').localeCompare(String(b[iBa] || ''), undefined, { numeric: true }); });
    var id = 'r' + Date.now().toString(36);
    var rep = { id: id, title: (buyers.length ? buyers.join(', ') + ' – ' : '') + 'Batch report', sub: lab.join(' · '), cols: cols, head: cols.map(function (j) { return D.h[j]; }), dates: cols.map(function (j) { return !!D.D[j]; }), rows: rows.map(function (r) { return cols.map(function (j) { return r[j] == null ? '' : r[j]; }); }), at: D.at };
    REPS[id] = rep;
    var sums = cols.map(function (j, k) { return /qty|kg|mtr/i.test(D.h[j]) && !rep.dates[k] ? rep.rows.reduce(function (a, r) { return a + (+r[k] || 0); }, 0) : null; });
    var showRows = rep.rows.slice(0, 15).map(function (r) { return r.map(function (v, k) { return rep.dates[k] && v !== '' ? fmtS(v) : typeof v === 'string' ? v.replace(/^SQHUE-/, '') : v; }); });
    var tot = sums.some(function (x) { return x != null; }) ? ' · ' + cols.map(function (j, k) { return sums[k] != null ? nf(sums[k]) + ' ' + esc(D.h[j].replace(/ qty/i, '').toLowerCase()) : null; }).filter(Boolean).join(' · ') : '';
    var html = '<p><b>' + nf(rows.length) + '</b> batch line(s)' + (lab.length ? ' · ' + esc(lab.join(' · ')) : '') + tot + '.</p>' +
      (rows.length ? '<div class="sqa-x">' + tbl(rep.head, showRows, 15).replace('open the report for all', 'download the Excel or view the full table for all') + '</div>' : '') +
      (miss.length ? '<p class="sqa-more">Not found in the 280 sheet: ' + esc(miss.join(', ')) + '.</p>' : '') +
      (rows.length ? '<div class="sqa-acts"><button type="button" class="sqa-dl" data-xl="' + id + '">⤓ Download Excel</button><button type="button" class="sqa-full" data-full="' + id + '">View full table</button></div>' : '') +
      '<div class="sqa-more">From the 280 sheet saved ' + esc(fmtAt(D.at)) + '.</div>';
    return { html: html, title: 'Report', more: null };
  }
  var REPS = {};
  function fmtAt(iso) { try { var d = new Date(iso); return d.toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Dhaka' }); } catch (e) { return ''; } }
  function loadScript(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  /* a native .xlsx in the Q style: purple heading row, real dates and numbers, filter, frozen heading, no gridlines */
  async function toXlsx(rep) {
    if (!window.JSZip) await loadScript('https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js');
    var X = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, ''); };
    var L = function (i) { var s = ''; i++; while (i) { var m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
    var n = rep.head.length, H0 = 4, last = H0 + rep.rows.length;
    var isNum = rep.head.map(function (h, k) { return !rep.dates[k] && rep.rows.length && rep.rows.every(function (r) { return r[k] === '' || typeof r[k] === 'number'; }) && rep.rows.some(function (r) { return typeof r[k] === 'number'; }); });
    var isSum = rep.head.map(function (h, k) { return isNum[k] && /qty|kg|mtr/i.test(h); });
    var dec = rep.head.map(function (h, k) { return isNum[k] && /%/.test(h); });
    var wid = rep.head.map(function (h, k) { var w = h.length; rep.rows.slice(0, 400).forEach(function (r) { var v = rep.dates[k] ? 9 : String(r[k]).length; if (v > w) w = v; }); return Math.min(Math.max(w + 2, 9), 48); });
    var c = function (ref, v, s) {
      if (v === '' || v == null) return s ? '<c r="' + ref + '" s="' + s + '"/>' : '';
      if (typeof v === 'number') return '<c r="' + ref + '" s="' + s + '"><v>' + v + '</v></c>';
      return '<c r="' + ref + '" s="' + s + '" t="inlineStr"><is><t xml:space="preserve">' + X(v) + '</t></is></c>';
    };
    var out = [];
    out.push('<row r="1" ht="24" customHeight="1">' + c('A1', rep.title, 5) + '</row>');
    out.push('<row r="2">' + c('A2', (rep.sub ? rep.sub + '  ·  ' : '') + rep.rows.length + ' batch line(s)  ·  280 sheet saved ' + fmtAt(rep.at), 6) + '</row>');
    out.push('<row r="' + H0 + '" ht="32" customHeight="1">' + rep.head.map(function (h, k) { return c(L(k) + H0, h, 1); }).join('') + '</row>');
    rep.rows.forEach(function (r, i) {
      var rr = H0 + 1 + i;
      out.push('<row r="' + rr + '">' + r.map(function (v, k) { var s = rep.dates[k] ? 2 : isNum[k] ? (dec[k] ? 8 : 3) : 4; if (typeof v !== 'number' && (rep.dates[k] || isNum[k])) s = 4; return c(L(k) + rr, v, s); }).join('') + '</row>');
    });
    var T = last + 1;
    if (isSum.some(Boolean)) out.push('<row r="' + T + '">' + rep.head.map(function (h, k) { return k === 0 ? c('A' + T, 'Total', 6 + 1) : isSum[k] ? '<c r="' + L(k) + T + '" s="9"><f>SUBTOTAL(9,' + L(k) + (H0 + 1) + ':' + L(k) + last + ')</f></c>' : '<c r="' + L(k) + T + '" s="7"/>'; }).join('') + '</row>');
    var sheet = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
      '<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0" showGridLines="0" zoomScale="90"><pane ySplit="' + H0 + '" topLeftCell="A' + (H0 + 1) + '" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A' + (H0 + 1) + '" sqref="A' + (H0 + 1) + '"/></sheetView></sheetViews>' +
      '<sheetFormatPr defaultRowHeight="15"/><cols>' + wid.map(function (w, k) { return '<col min="' + (k + 1) + '" max="' + (k + 1) + '" width="' + w + '" customWidth="1"/>'; }).join('') + '</cols>' +
      '<sheetData>' + out.join('') + '</sheetData>' + (rep.rows.length ? '<autoFilter ref="A' + H0 + ':' + L(n - 1) + last + '"/>' : '') +
      '<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/><pageSetup orientation="landscape" fitToWidth="1" fitToHeight="0"/></worksheet>';
    var styles = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
      '<numFmts count="3"><numFmt numFmtId="164" formatCode="dd-mmm-yy"/><numFmt numFmtId="165" formatCode="#,##0;-#,##0;&quot;-&quot;"/><numFmt numFmtId="166" formatCode="0.0%"/></numFmts>' +
      '<fonts count="5"><font><sz val="10"/><color rgb="FF2B2027"/><name val="Segoe UI"/></font><font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Segoe UI"/></font><font><b/><sz val="15"/><color rgb="FF664356"/><name val="Segoe UI"/></font><font><sz val="9"/><color rgb="FF8A7480"/><name val="Segoe UI"/></font><font><b/><sz val="10"/><color rgb="FF664356"/><name val="Segoe UI"/></font></fonts>' +
      '<fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF664356"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF3EEF0"/><bgColor indexed="64"/></patternFill></fill></fills>' +
      '<borders count="3"><border><left/><right/><top/><bottom/><diagonal/></border><border><left/><right/><top/><bottom style="thin"><color rgb="FFE6DFE1"/></bottom><diagonal/></border><border><left/><right/><top style="medium"><color rgb="FF664356"/></top><bottom/><diagonal/></border></borders>' +
      '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="10">' +
      '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>' +
      '<xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>' +
      '<xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf>' +
      '<xf numFmtId="165" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>' +
      '<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="left" indent="1"/></xf>' +
      '<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/>' +
      '<xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1"/>' +
      '<xf numFmtId="0" fontId="4" fillId="3" borderId="2" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/>' +
      '<xf numFmtId="4" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>' +
      '<xf numFmtId="165" fontId="4" fillId="3" borderId="2" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"/>' +
      '</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
    var z = new JSZip();
    z.file('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>');
    z.file('_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>');
    z.file('xl/workbook.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Report" sheetId="1" r:id="rId1"/></sheets>' + (rep.rows.length ? '<definedNames><definedName name="_xlnm._FilterDatabase" localSheetId="0" hidden="1">Report!$A$' + H0 + ':$' + L(n - 1) + '$' + last + '</definedName></definedNames>' : '') + '</workbook>');
    z.file('xl/_rels/workbook.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>');
    z.file('xl/worksheets/sheet1.xml', sheet);
    z.file('xl/styles.xml', styles);
    return z.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', compression: 'DEFLATE' });
  }
  function fileName(rep) {
    var d = new Date(Date.now() + (6 * 60 + new Date().getTimezoneOffset()) * 60000);
    return ('Batch report' + (rep.sub ? ' ' + rep.sub : '')).replace(/[^A-Za-z0-9 ._-]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80) + ' ' + d.getDate() + '-' + MON[d.getMonth()].replace(/^./, function (c) { return c.toUpperCase(); }) + '-' + String(d.getFullYear()).slice(2) + '.xlsx';
  }
  async function download(id) {
    var rep = REPS[id]; if (!rep) return;
    var b = await toXlsx(rep), a = document.createElement('a');
    a.href = URL.createObjectURL(b); a.download = fileName(rep); document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  }
  function fullView(id) {
    var rep = REPS[id]; if (!rep) return;
    var ov = document.createElement('div'); ov.id = 'sqaFull';
    var rows = rep.rows.map(function (r) { return '<tr>' + r.map(function (v, k) { return '<td' + (typeof v === 'number' && !rep.dates[k] ? ' class="n"' : '') + '>' + (rep.dates[k] && v !== '' ? fmtS(v) : typeof v === 'number' ? nf(v, /%/.test(rep.head[k]) ? 2 : 0) : esc(v)) + '</td>'; }).join('') + '</tr>'; }).join('');
    ov.innerHTML = '<div class="sqf-h"><b>' + esc(rep.title) + '<small>' + esc(rep.sub) + ' · ' + rep.rows.length + ' line(s)</small></b><button type="button" class="sqa-dl" data-xl="' + id + '">⤓ Excel</button><button type="button" class="sqf-x" aria-label="Close">×</button></div><div class="sqf-b"><table class="sqa-t"><thead><tr>' + rep.head.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' + rows + '</tbody></table></div>';
    document.body.appendChild(ov);
    ov.addEventListener('click', function (e) { if (e.target.closest('.sqf-x')) ov.remove(); else if (e.target.closest('[data-xl]')) download(id); });
  }

  var LAST = null;
  function answer(q, S) {
    var s = norm(q), E = entities(s, S), it = intent(s, E);
    if (isReport(q)) { LAST = null; return report(q, s, E, S); }
    var rest = s.split(' ').filter(function (w) { return w && STOP.indexOf(w) < 0 && !S.alias.some(function (a) { return a[0] === w; }); });
    var isFollow = LAST && /^\s*(and|what about|how about|same for|for|in|now)\b/.test(s.trim());
    if (!it && E.buyers.length && !rest.length && !isFollow) { LAST = { it: 'overviewBuyer', E: E, s: s }; return H.overviewBuyer(s, E, S); }
    var follow = !it && LAST && (isFollow || E.buyers.length || E.stages.length || E.date || E.age || has(s, WORDS.list) || /^\s*(and|what about|how about|for|in)\b/.test(s.trim()));
    if (follow) {
      it = LAST.it;
      ['buyers', 'stages', 'shades'].forEach(function (k) { if (!E[k].length) E[k] = LAST.E[k]; });
      if (!E.date) E.date = LAST.E.date; if (!E.age) E.age = LAST.E.age;
      s = has(s, WORDS.list) ? LAST.s + ' list ' : LAST.s + ' ' + s;
    }
    var r = null;
    if (it === 'po' && E.pos.length) r = H.po(s, E, S);
    else if (it === 'batch' || (E.batches.length && !it)) r = H.batch(s, E, S);
    else if (it && H[it]) r = H[it](s, E, S);
    if (!r) r = search(s, E, S);
    if (!r) return { html: '<p>Sorry, I could not tell which report that is about. Try one of these:</p>' + EX.slice(0, 8).map(function (e) { return '<button type="button" class="sqa-chip" data-q="' + esc(e) + '">' + esc(e) + '</button>'; }).join(''), title: '' };
    LAST = { it: it || (E.buyers.length ? 'overviewBuyer' : null), E: E, s: s };
    return r;
  }
  window.SQAsk = { answer: function (q) { return load().then(function (S) { return answer(q, S); }); }, reps: REPS, xlsx: function (id) { return toXlsx(REPS[id]); } };   /* for testing */

  /* ---------------- the box ---------------- */
  var css = '#sqaBtn{position:fixed;right:18px;bottom:18px;z-index:2147483000;width:54px;height:54px;border-radius:50%;border:0;background:#664356;color:#fff;box-shadow:0 8px 22px rgba(60,30,45,.35);cursor:pointer;display:grid;place-items:center;transition:transform .15s}' +
    '#sqaBtn:hover{transform:scale(1.06)}#sqaBtn svg{width:26px;height:26px}' +
    '#sqaBox{position:fixed;right:18px;bottom:84px;z-index:2147483001;width:min(400px,calc(100vw - 24px));height:min(600px,calc(100vh - 110px));background:#fff;border-radius:18px;box-shadow:0 18px 50px rgba(40,20,30,.3);display:none;flex-direction:column;overflow:hidden;font:14px/1.45 "Segoe UI",system-ui,sans-serif;color:#2B2027}' +
    '#sqaBox.on{display:flex}#sqaBox header{background:#664356;color:#fff;padding:12px 14px;display:flex;align-items:center;gap:10px}#sqaBox header b{font-size:15px;flex:1}#sqaBox header small{display:block;font-weight:400;opacity:.8;font-size:11.5px}' +
    '#sqaBox header button{background:none;border:0;color:#fff;font-size:20px;cursor:pointer;line-height:1;padding:2px 6px}' +
    '#sqaLog{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:10px;background:#FAF7F8}' +
    '.sqa-m{max-width:92%;padding:9px 12px;border-radius:14px}.sqa-m p{margin:0 0 6px}.sqa-m p:last-child{margin:0}' +
    '.sqa-u{align-self:flex-end;background:#664356;color:#fff;border-bottom-right-radius:4px}.sqa-a{align-self:flex-start;background:#fff;border:1px solid #E6DFE1;border-bottom-left-radius:4px}' +
    '.sqa-t{border-collapse:collapse;width:100%;margin:6px 0 2px;font-size:12.5px}.sqa-t th{background:#F3EEF0;color:#4B3440;text-align:left;padding:4px 6px;font-weight:600}.sqa-t td{border-top:1px solid #EFE9EB;padding:4px 6px;vertical-align:top}.sqa-t td.n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}' +
    '.sqa-more{font-size:12px;color:#957B87}.sqa-card{border:1px solid #E6DFE1;border-radius:10px;padding:7px 9px;padding-top:22px;margin:6px 0;font-size:12.8px;position:relative}.sqa-src{position:absolute;top:6px;right:8px;font-size:10.5px;color:#957B87;background:#F3EEF0;border-radius:6px;padding:0 6px}' +
    '.sqa-chip{display:inline-block;margin:3px 4px 0 0;padding:5px 10px;border-radius:999px;border:1px solid #D2C7CB;background:#fff;color:#664356;font:600 12px "Segoe UI",sans-serif;cursor:pointer}.sqa-chip:hover{background:#664356;color:#fff}' +
    '.sqa-go{display:inline-block;margin-top:6px;font-size:12.5px;color:#366083;font-weight:600;text-decoration:none}' +
    '#sqaForm{display:flex;gap:8px;padding:10px;border-top:1px solid #EFE9EB;background:#fff}#sqaIn{flex:1;border:1.5px solid #D2C7CB;border-radius:12px;padding:10px 12px;font:14px "Segoe UI",sans-serif;outline:none}#sqaIn:focus{border-color:#664356}' +
    '#sqaForm button{border:0;border-radius:12px;background:#664356;color:#fff;padding:0 14px;font:700 13px "Segoe UI",sans-serif;cursor:pointer}' +
    '.sqa-dots span{display:inline-block;width:6px;height:6px;margin-right:3px;border-radius:50%;background:#B29EA6;animation:sqaB 1s infinite}.sqa-dots span:nth-child(2){animation-delay:.15s}.sqa-dots span:nth-child(3){animation-delay:.3s}@keyframes sqaB{50%{opacity:.3;transform:translateY(-3px)}}' +
    '.sqa-x{overflow-x:auto;margin:0 -4px;padding:0 4px}.sqa-x td,.sqa-x th{white-space:nowrap}' +
    '.sqa-acts{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0 4px}.sqa-dl,.sqa-full{border:0;border-radius:10px;padding:7px 12px;font:700 12.5px "Segoe UI",sans-serif;cursor:pointer}.sqa-dl{background:#664356;color:#fff}.sqa-full{background:#F3EEF0;color:#664356}' +
    '#sqaFull{position:fixed;inset:0;z-index:2147483002;background:#fff;display:flex;flex-direction:column;font:14px/1.45 "Segoe UI",system-ui,sans-serif;color:#2B2027}.sqf-h{display:flex;align-items:center;gap:10px;padding:12px 16px;background:#664356;color:#fff}.sqf-h b{flex:1;font-size:15px}.sqf-h small{display:block;font-weight:400;opacity:.85;font-size:12px}.sqf-h .sqa-dl{background:#fff;color:#664356}.sqf-x{background:none;border:0;color:#fff;font-size:24px;cursor:pointer;padding:0 6px}.sqf-b{flex:1;overflow:auto;padding:0 12px 16px}#sqaFull .sqa-t th{position:sticky;top:0;z-index:1}#sqaFull .sqa-t td{white-space:nowrap}' +
    '@media(max-width:560px){#sqaBox{right:0;bottom:0;width:100vw;height:88vh;border-radius:18px 18px 0 0}#sqaBtn{right:14px;bottom:14px}}@media print{#sqaBtn,#sqaBox{display:none!important}}';
  function build() {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var b = document.createElement('button'); b.id = 'sqaBtn'; b.type = 'button'; b.title = 'Ask about the reports'; b.setAttribute('aria-label', 'Ask about the reports');
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1.9-1.1 1.6V14"/><path d="M12 17h.01"/></svg>';
    var box = document.createElement('div'); box.id = 'sqaBox'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Ask Fabric Planning');
    box.innerHTML = '<header><b>Ask Fabric Planning<small>Answers from the latest saved reports</small></b><button type="button" id="sqaX" aria-label="Close">×</button></header><div id="sqaLog" aria-live="polite"></div><form id="sqaForm"><input id="sqaIn" autocomplete="off" placeholder="e.g. Hanger pending for Sainsbury" aria-label="Your question"><button type="submit">Ask</button></form>';
    document.body.appendChild(b); document.body.appendChild(box);
    var log = box.querySelector('#sqaLog'), inp = box.querySelector('#sqaIn'), first = true;
    function add(cls, html) { var m = document.createElement('div'); m.className = 'sqa-m ' + cls; m.innerHTML = html; log.appendChild(m); log.scrollTop = log.scrollHeight; return m; }
    function ask(q) {
      q = String(q || '').trim(); if (!q) return;
      add('sqa-u', esc(q)); inp.value = '';
      var w = add('sqa-a', '<span class="sqa-dots"><span></span><span></span><span></span></span>');
      load().then(function (S) { return answer(q, S); }).then(function (r) {
        w.innerHTML = r.html + (r.more ? ' <button type="button" class="sqa-chip" data-q="' + esc(r.more) + '">' + esc(r.more) + '</button>' : '') + (r.link ? '<br><a class="sqa-go" href="' + r.link + '">Open ' + esc(r.title || 'the report') + ' →</a>' : '');
        log.scrollTop = log.scrollHeight;
      }).catch(function (e) { console.warn(e); w.innerHTML = '<p>I could not read the saved reports just now. Check the internet connection and try again.</p>'; });
    }
    b.onclick = function () {
      box.classList.toggle('on');
      if (box.classList.contains('on')) {
        if (first) { first = false; add('sqa-a', H.help().html); load().catch(function () {}); }
        setTimeout(function () { inp.focus(); }, 50);
      }
    };
    box.querySelector('#sqaX').onclick = function () { box.classList.remove('on'); };
    box.querySelector('#sqaForm').onsubmit = function (e) { e.preventDefault(); ask(inp.value); };
    log.addEventListener('click', function (e) {
      var c = e.target.closest('[data-q]'); if (c) return ask(c.getAttribute('data-q'));
      var x = e.target.closest('[data-xl]'); if (x) { var t = x.textContent; x.textContent = 'Making Excel…'; download(x.getAttribute('data-xl')).then(function () { x.textContent = t; }, function () { x.textContent = 'Could not make the file'; }); return; }
      var f = e.target.closest('[data-full]'); if (f) fullView(f.getAttribute('data-full'));
    });
    document.addEventListener('keydown', function (e) { if (e.key !== 'Escape') return; var f = document.getElementById('sqaFull'); if (f) f.remove(); else if (box.classList.contains('on')) box.classList.remove('on'); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
