/* SQ Hues: the Alarm centre and the Message centre, on every page (loaded by nav.js after login).
   Alarm centre   – Line Plan failed quantity (plan minus RFD, from the 1st of the plan month up to the day before the report date: the running day is not counted as failed), split Inhouse / Outside / AOP,
                    by buyer and by PO. Same figures as "Line Plan vs Performance". Nothing pops up: the bell carries a red mark.
   Message centre – for admins only (ADM): writes the daily WhatsApp message from the saved data; send with one tap or copy; at a fixed time the bell shows "Msg".
   Data: dashboard.json (data branch, "pp") and sales.json (sales-data), from the copies warm.js keeps in this browser.
   EDIT HERE: DATES = the dates the message lists, counted from the report date (running day = 0); message() = the wording. */
(function () {
  'use strict';
  if (window.SQAlerts || window.top !== window || !window.SQ_USER) return;
  var ADM = window.SQ_USER.role === 'admin';
  var DATES = [-2, -1, 0, 1], KEY = 'sqhues.msg.v1';
  var API = 'https://api.github.com/repos/rakibislamra-design/sq-hues-tools', RAW = 'https://raw.githubusercontent.com/rakibislamra-design/sq-hues-tools/';
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], MILL = { Inhouse: 'Inhouse', Outside: 'Outhouse', AOP: 'AOP' };
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var nf = function (n) { return Math.round(n || 0).toLocaleString('en-US'); };
  var day = function (s) { return new Date(Date.UTC(1899, 11, 30) + s * 864e5); };
  var ord = function (n) { return n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'); };
  var dOrd = function (s) { var d = day(s); return ord(d.getUTCDate()) + ' ' + MON[d.getUTCMonth()]; };
  var dTxt = function (s) { var d = day(s); return d.getUTCDate() + '-' + MON[d.getUTCMonth()]; };
  var ls = function (k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; };
  var dhaka = function () { var p = {}; new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dhaka', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; }); return { date: p.year + '-' + p.month + '-' + p.day, time: p.hour + ':' + p.minute }; };

  /* ---------- data ---------- */
  function idb() {
    return new Promise(function (ok) {
      try {
        var q = indexedDB.open('sqhues-ott', 1);
        q.onupgradeneeded = function () { q.result.createObjectStore('kv'); };
        q.onsuccess = function () { try { var g = q.result.transaction('kv').objectStore('kv').get('dash'); g.onsuccess = function () { ok(g.result || null); q.result.close(); }; g.onerror = function () { ok(null); }; } catch (e) { ok(null); } };
        q.onerror = function () { ok(null); };
      } catch (e) { ok(null); }
    });
  }
  async function sha(br) { try { var r = await fetch(API + '/commits/' + br + '?t=' + Date.now(), { headers: { Accept: 'application/vnd.github.sha' }, cache: 'no-store' }), t = r.ok ? (await r.text()).trim() : ''; return /^[0-9a-f]{40}$/.test(t) ? t : null; } catch (e) { return null; } }
  var A = null, AT = null, SALES = null;
  function sales(list) { list.forEach(function (d) { if (d && isFinite(+d.budget) && (!SALES || (Date.parse(d.savedAt || 0) || 0) >= SALES.t)) SALES = { bud: +d.budget, ach: +d.actual, t: Date.parse(d.savedAt || 0) || 0 }; }); }
  async function load(net) {
    try { var m = JSON.parse(ls('sqhues.sales.v1') || 'null'); sales([m && m.d]); } catch (e) {}
    var c = await idb();
    if (net || !c) {
      var s = await sha('data');
      if (s && (!c || c.sha !== s) && AT !== s) { var r = await fetch(RAW + s + '/dashboard.json').catch(function () { return null; }); if (r && r.ok) c = { sha: s, txt: await r.text() }; }
      var ss = await sha('sales-data');
      if (ss) { var q = await fetch(RAW + ss + '/sales.json').catch(function () { return null; }); if (q && q.ok) { try { sales([(await q.json()).d]); } catch (e) {} } }
    }
    if (c && c.txt && c.sha !== AT) { try { var d = JSON.parse(c.txt), a = calc(d); if (a) { A = a; AT = c.sha; } } catch (e) { console.warn('alerts', e); } }
    return A;
  }
  function calc(d) {
    var pp = d.pp; if (!pp || !pp.cells || !pp.dates || !pp.dates.length) return null;
    var rep = +pp.report, hi = rep - 1, lo = pp.dates[0], a = { rep: rep, hi: hi, lo: lo, at: d.at, plan: 0, done: 0, req: 0, rfd: 0, mill: {}, buyer: {}, date: {}, po: [] };
    pp.mills.forEach(function (m) { a.mill[m] = { p: 0, d: 0 }; });
    pp.cells.forEach(function (c) {                                   /* [date, buyer, mill, plan mtr, RFD + recovered mtr, …] */
      a.req += c[3]; a.rfd += c[4]; var k = a.date[c[0]] = a.date[c[0]] || { p: 0, d: 0 }; k.p += c[3]; k.d += c[4];
      if (c[0] < lo || c[0] > hi) return;
      a.plan += c[3]; a.done += c[4]; var m = a.mill[pp.mills[c[2]]], b = a.buyer[pp.buyers[c[1]]] = a.buyer[pp.buyers[c[1]]] || { p: 0, d: 0 };
      m.p += c[3]; m.d += c[4]; b.p += c[3]; b.d += c[4];
    });
    var P = {}, S = pp.strs || [];
    (pp.lines || []).forEach(function (l) { if (l[0] < lo || l[0] > hi) return; var q = l[4] - l[5]; if (Math.abs(q) < .05) return; var k = l[1] + '|' + l[6] + '|' + l[7]; (P[k] = P[k] || { b: pp.buyers[l[1]], po: S[l[6]], col: S[l[7]], q: 0, s: l[0] }).q += q; P[k].s = Math.min(P[k].s, l[0]); });
    a.po = Object.keys(P).map(function (k) { return P[k]; }).filter(function (x) { return x.q >= 1; }).sort(function (x, y) { return y.q - x.q; });
    a.fail = Math.max(0, a.plan - a.done); a.hit = a.plan ? a.done / a.plan * 100 : 100;
    return a;
  }
  var behind = function (x) { return Math.max(0, x.p - x.d); };

  /* ---------- the WhatsApp message ---------- */
  function message() {
    if (!A) return '';
    var L = ['Fabric Dyeing Line Plan hit percentage as of ' + dOrd(A.rep), ''];
    DATES.forEach(function (n) { var s = A.rep + n, k = A.date[s]; L.push(dOrd(s) + ' Fabric line plan upto now Hit percentages  ' + (k && k.p > .5 ? pc(k.d, k.p) + '%' : 'No plan')); });
    L.push('', 'Line Plan-', 'Demand Qty - ' + Math.round(A.req) + ' (Mtr)', 'Delivery Qty - ' + Math.round(A.rfd) + ' Mtr', 'RFD Percentages- ' + pc(A.rfd, A.req) + ' %', 'Line Plan behind Qty- ' + Math.round(A.fail) + ' Mtr');
    if (SALES && SALES.bud) L.push('', 'Sales Budgets(' + MON[day(A.rep).getUTCMonth()] + ')-', 'Plan Sales - ' + Math.round(SALES.bud) + ' (USD)', 'Achieved Sales- ' + Math.round(SALES.ach) + ' (USD)', 'Sales %-   ' + pc(SALES.ach, SALES.bud) + ' %');
    return L.join('\n');
  }
  /* never shows 100% while something is still short */
  function pc(d, p) { if (!p) return 0; var v = Math.round(d / p * 100); return v >= 100 && p - d >= 1 ? 99 : v; }

  /* ---------- the fixed time ---------- */
  /* your own changes to the text: kept in this browser until Rewrite, or until a new OTT update brings new figures */
  var EK = 'sqhues.msg.edit';
  function mine(t) { if (!ADM) return null; if (t === undefined) { try { var e = JSON.parse(ls(EK) || 'null'); return e && A && e.at === A.at ? e.t : null; } catch (x) { return null; } } ls(EK, JSON.stringify(t === null ? null : { at: A && A.at, t: t })); return t; }
  function cfg() { var c = {}; try { c = JSON.parse(ls(KEY) || '{}') || {}; } catch (e) {} return { on: !!c.on, time: /^\d\d:\d\d$/.test(c.time) ? c.time : '10:00', fri: c.fri !== false, sent: c.sent || '' }; }
  function save(p) { var c = cfg(); for (var k in p) c[k] = p[k]; ls(KEY, JSON.stringify(c)); return c; }
  /* true from the set time until the message is sent that day */
  function due() { if (!ADM) return false; var c = cfg(), n = dhaka(); return c.on && c.sent !== n.date && n.time >= c.time && (c.fri || new Date(n.date + 'T00:00:00Z').getUTCDay() !== 5); }
  function send(t) { save({ sent: dhaka().date }); mark(); window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank', 'noopener'); }

  /* ---------- look ---------- */
  var st = document.createElement('style');
  st.textContent = '#sqlBtn{position:fixed;right:18px;bottom:82px;z-index:2147483000;width:54px;height:54px;border-radius:50%;border:1px solid #D2C7CB;background:#fff;color:#664356;box-shadow:0 8px 22px rgba(60,30,45,.25);cursor:pointer;display:grid;place-items:center}' +
    '#sqlBtn svg{width:24px;height:24px}#sqlBtn i{position:absolute;top:-6px;right:-4px;min-width:20px;padding:2px 6px;border-radius:99px;background:#AF4F5A;color:#fff;font:700 11px/1.35 "Segoe UI",sans-serif}' +
    '#sqlBox{position:fixed;right:18px;bottom:18px;top:18px;z-index:2147483002;width:min(430px,calc(100vw - 24px));max-height:760px;margin-top:auto;background:#fff;border-radius:18px;box-shadow:0 18px 60px rgba(40,20,30,.38);display:none;flex-direction:column;overflow:hidden;font:14px/1.45 "Segoe UI",system-ui,sans-serif;color:#2B2027;text-align:left}#sqlBox.on{display:flex}#sqlBox *{box-sizing:border-box}' +
    '.sql-h{background:#664356;color:#fff;padding:12px 12px 0 16px}.sql-h>div{display:flex;align-items:center}.sql-h b{flex:1;font-size:16px}.sql-x{background:none;border:0;color:#fff;font-size:24px;line-height:1;width:40px;height:36px;cursor:pointer}.sql-tb{gap:4px;margin-top:6px}.sql-tb button{flex:1;border:0;background:none;color:#E6DFE1;font:600 14px "Segoe UI",sans-serif;padding:10px 6px;border-radius:10px 10px 0 0;cursor:pointer}.sql-tb button[aria-selected=true]{background:#fff;color:#664356}' +
    '.sql-b{flex:1;overflow:auto;padding:16px}.sql-b h4{margin:18px 0 6px;font-size:14px;color:#664356}.sql-tot{border-radius:14px;background:#AF4F5A;color:#fff;padding:14px 16px}.sql-tot.ok{background:#3F7F63}.sql-tot span{display:block;font-size:13px}.sql-tot strong{display:block;font-size:30px;line-height:1.15;font-weight:700;margin:2px 0}' +
    '.sql-r{display:grid;grid-template-columns:minmax(0,1fr) auto 58px;gap:10px;align-items:baseline;padding:8px 2px;border-bottom:1px solid #EFECED}.sql-r b{font-variant-numeric:tabular-nums}.sql-r em{font-style:normal;text-align:right;color:#6E6067;font-size:13px}.sql-r .z{color:#6E6067;font-weight:600}.sql-r .f{color:#A23F4B}.sql-r small{display:block;color:#6E6067;font-size:12px}' +
    '.sql-n{font-size:12.5px;color:#6E6067;margin:10px 0 0}#sqlTx{width:100%;height:322px;resize:vertical;border:1px solid #CFE0D2;border-radius:4px 14px 14px 14px;background:#E9F6E4;color:#1F2C24;font:14px/1.45 "Segoe UI",sans-serif;padding:12px 14px}' +
    '.sql-e{display:flex;align-items:center;gap:10px;margin-bottom:8px;font-size:13px;color:#6E6067}.sql-e span{flex:1}.sql-e button{border:0;border-radius:10px;min-height:36px;padding:0 14px;background:#F0EAED;color:#664356;font:700 13px "Segoe UI",sans-serif;cursor:pointer}#sqlTx:focus{outline:2px solid #664356;outline-offset:1px;background:#fff}' +
    '.sql-a{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.sql-a button{border:0;border-radius:11px;min-height:42px;padding:0 14px;font:700 13.5px "Segoe UI",sans-serif;background:#F0EAED;color:#664356;cursor:pointer}.sql-a .p{background:#664356;color:#fff}.sql-a .p{flex:1}' +
    '.sql-f{border:1px solid #E6DFE1;border-radius:14px;padding:12px 14px;margin-top:16px}.sql-f label{display:flex;align-items:center;gap:9px;min-height:34px;font-weight:600}.sql-f input[type=checkbox]{width:18px;height:18px;accent-color:#664356;margin:0}.sql-f input[type=time]{margin-left:auto;font:600 15px "Segoe UI",sans-serif;padding:6px 9px;border:1px solid #D2C7CB;border-radius:9px;background:#fff;color:#2B2027}' +
    '#sqlBtn:focus-visible,#sqlBox button:focus-visible{outline:2px solid #366083;outline-offset:2px}' +
    '@media(max-width:560px){#sqlBox{right:0;left:0;bottom:0;top:auto;width:100vw;height:90vh;max-height:none;border-radius:18px 18px 0 0}#sqlBtn{right:14px;bottom:78px}}@media print{#sqlBtn,#sqlBox{display:none!important}}';
  document.head.appendChild(st);
  var btn = document.createElement('button'); btn.id = 'sqlBtn'; btn.type = 'button'; var NAME = ADM ? 'Alarm and message centre' : 'Alarm centre'; btn.title = NAME; btn.setAttribute('aria-label', NAME);
  btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2.2 2.2 0 0 0 4 0M12 5V3"/></svg><i hidden>!</i>';
  var box = document.createElement('section'); box.id = 'sqlBox'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', NAME);
  box.innerHTML = '<div class="sql-h"><div><b>' + (ADM ? 'Alarm &amp; message centre' : 'Alarm centre') + '</b><button type="button" class="sql-x" aria-label="Close">×</button></div>' + (ADM ? '<div class="sql-tb" role="tablist"><button type="button" role="tab" data-t="alarm">Alarm</button><button type="button" role="tab" data-t="msg">Message</button></div>' : '<div style="height:10px"></div>') + '</div><div class="sql-b"></div>';
  document.body.appendChild(btn); document.body.appendChild(box);
  var body = box.querySelector('.sql-b'), tab = 'alarm';

  var row = function (n, x, sub) { var q = behind(x); return '<div class="sql-r"><span>' + esc(n) + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span><b class="' + (q >= 1 ? 'f' : 'z') + '">' + nf(q) + ' Mtr</b><em>' + (x.p ? (x.d / x.p * 100).toFixed(1) + '%' : '–') + '</em></div>'; };
  var NOTE = 'Click the text to change anything before you send.', EDITED = 'Edited by you. Send uses this text.';
  function draw() {
    box.querySelectorAll('[data-t]').forEach(function (b) { b.setAttribute('aria-selected', b.dataset.t === tab); });
    if (!A) { body.innerHTML = '<p>Reading the saved figures…</p>'; return; }
    if (tab === 'alarm') {
      var B = Object.keys(A.buyer).map(function (k) { return [k, A.buyer[k]]; }).filter(function (x) { return behind(x[1]) >= 1; }).sort(function (x, y) { return behind(y[1]) - behind(x[1]); });
      body.innerHTML = '<div class="sql-tot' + (A.fail < 1 ? ' ok' : '') + '"><span>Line plan total fail</span><strong>' + nf(A.fail) + ' Mtr</strong><span>' + nf(A.fail / 3) + ' Kg · hit ' + A.hit.toFixed(1) + '% · ' + dTxt(A.lo) + ' to ' + dTxt(A.hi) + '</span></div>' +
        '<h4>OTT behind qty</h4>' + Object.keys(A.mill).map(function (m) { return row(MILL[m] || m, A.mill[m]); }).join('') +
        (B.length ? '<h4>By buyer</h4>' + B.map(function (x) { return row(x[0], x[1]); }).join('') : '') +
        (A.po.length ? '<h4>Biggest failed POs</h4>' + A.po.slice(0, 10).map(function (p) { return '<div class="sql-r" style="grid-template-columns:minmax(0,1fr) auto"><span>' + esc(p.po || 'No PO') + ' · ' + esc(p.col || '') + '<small>' + esc(p.b) + ' · RFD plan ' + dTxt(p.s) + '</small></span><b class="f">' + nf(p.q) + ' Mtr</b></div>'; }).join('') : '') +
        '<div class="sql-a"><button type="button" class="p" data-go="1">Open Plan vs Performance</button></div><p class="sql-n">From the OTT report of ' + dTxt(A.rep) + ', counted up to ' + dTxt(A.hi) + '. The % is RFD ÷ plan.</p>';
      return;
    }
    var c = cfg(), ed = mine();
    body.innerHTML = '<div class="sql-e"><span id="sqlSt">' + (ed == null ? NOTE : EDITED) + '</span><button type="button" data-a="edit">Edit</button></div><textarea id="sqlTx" aria-label="WhatsApp message">' + esc(ed == null ? message() : ed) + '</textarea>' +
      '<div class="sql-a"><button type="button" class="p" data-a="send">Send on WhatsApp</button><button type="button" data-a="copy">Copy</button><button type="button" data-a="new">Rewrite</button></div>' +
      '<p class="sql-n">Send opens WhatsApp with this text; choose the group or person there. Rewrite removes your changes and brings back the latest figures.' + (SALES ? '' : ' Sales figures are not saved on the site yet.') + '</p>' +
      '<div class="sql-f"><label><input type="checkbox" id="sqlOn"' + (c.on ? ' checked' : '') + '>Remind me on the bell every day at<input type="time" id="sqlAt" value="' + c.time + '" aria-label="Time, Dhaka"></label><label><input type="checkbox" id="sqlFr"' + (c.fri ? ' checked' : '') + '>Also on Friday</label>' +
      '<p class="sql-n">From this time (Dhaka) the bell shows Msg until you press Send. Nothing pops up.' + (c.sent === dhaka().date ? ' <b>Sent to WhatsApp today.</b>' : '') + '</p></div>';
  }
  function open(t) { tab = ADM ? t || tab : 'alarm'; box.classList.add('on'); draw(); load(true).then(function () { if (tab !== 'msg' || mine() == null) if (!(document.activeElement && document.activeElement.id === 'sqlTx')) draw(); mark(); }); }
  function shut() { box.classList.remove('on'); btn.focus({ preventScroll: true }); }
  btn.onclick = function () { box.classList.contains('on') ? shut() : open(due() ? 'msg' : 'alarm'); };
  box.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('sql-x')) return shut();
    if (b.dataset.t) { tab = b.dataset.t; return draw(); }
    if (b.dataset.go) { location.href = '/ott-updater.html?view=pp'; return; }
    var x = document.getElementById('sqlTx');
    if (b.dataset.a === 'send') { send(x.value); return; }
    if (b.dataset.a === 'new') { mine(null); return draw(); }
    if (b.dataset.a === 'edit') { x.focus(); x.setSelectionRange(x.value.length, x.value.length); return; }
    if (b.dataset.a === 'copy') { var ok = function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy'; }, 1600); }; (navigator.clipboard ? navigator.clipboard.writeText(x.value) : Promise.reject()).then(ok, function () { x.select(); try { if (document.execCommand('copy')) ok(); } catch (z) {} }); }
  });
  box.addEventListener('input', function (e) { if (e.target.id === 'sqlTx') { mine(e.target.value); document.getElementById('sqlSt').textContent = EDITED; } });
  box.addEventListener('change', function (e) {
    var i = e.target.id;
    if (i === 'sqlOn') { save({ on: e.target.checked }); mark(); }
    if (i === 'sqlAt' && e.target.value) { save({ time: e.target.value, sent: '' }); mark(); }
    if (i === 'sqlFr') { save({ fri: e.target.checked }); mark(); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box.classList.contains('on')) shut(); });

  /* ---------- the mark on the bell ---------- */
  function mark() { var i = btn.querySelector('i'), m = due(); i.hidden = !m && (!A || A.fail < 1); i.textContent = m ? 'Msg' : '!'; i.style.background = m ? '#366083' : ''; }
  load(false).then(mark);
  setInterval(function () { if (!document.hidden) load(false).then(mark); }, 60000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) load(false).then(mark); });
  window.SQAlerts = { open: open, load: load, message: ADM ? message : undefined, data: function () { return A; } };
})();
