/* SQ Hues Planning — shared sidebar for every page.
   Add to any page with one line before </body>:   <script src="shell.js"></script>
   Optional: <script src="shell.js" data-mode="rail"></script> starts it folded to icons.
   ===== EDIT HERE to add, rename or remove a page: the MENU list below. =====
   status "live" opens the page; "soon" shows "will be live soon".
   For a dashboard inside the OTT page use  view:"<code>"  (pp, t33, pfp, lps, mq, hg, ys, cap). */
(function () {
  if (window.SQShell) return;
  const I = {
    home: '<path d="M3 11l9-7 9 7v9H3z"/><path d="M9 20v-6h6v6"/>',
    ott: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 9v11"/>',
    doc: '<rect x="8" y="3" width="13" height="13" rx="2"/><path d="M16 16v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2h3"/>',
    load: '<rect x="3" y="5" width="18" height="15" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M7 14h4M7 17h7"/>',
    aop: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    lp: '<path d="M4 6h16M4 12h10M4 18h6"/>',
    prod: '<path d="M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z"/>',
    meet: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 16v4M8 20h8M7 12l3-3 2 2 4-4"/>',
    tool: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    ai: '<path d="M12 3l1.8 4.6L18 9.4l-4.2 1.8L12 16l-1.8-4.8L6 9.4l4.2-1.8z"/><path d="M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
    pp: '<path d="M4 20V10M10 20V5M16 20v-7M22 20H2"/><path d="M4 7l6-3 6 5 5-4"/>',
    t33: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5V12l6 4.5"/>',
    pfp: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/>',
    lps: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M8.5 10h7M8.5 14h7M8.5 18h4"/>',
    mq: '<path d="M3 21V10l5 3V10l5 3V6l3-2 2 1v16z"/><path d="M3 21h18"/>',
    hg: '<path d="M12 6.5a2 2 0 1 1 2 2c-.9 0-2 .7-2 1.7v1"/><path d="M12 11.2 2.8 17.6c-.8.6-.4 1.9.6 1.9h17.2c1 0 1.4-1.3.6-1.9z"/>',
    ys: '<circle cx="12" cy="12" r="8.5"/><path d="M5.5 7.5c4 1.5 9 6 11 11.5M9 3.8c1 4 5.5 10 11.2 11"/>',
    cap: '<path d="M3.5 17a8.5 8.5 0 1 1 17 0"/><path d="M12 17l4-5.5"/>',
    dlp: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
    star: '<path d="M12 3l2.6 5.6 6 .6-4.5 4 1.3 6L12 16l-5.4 3.2 1.3-6-4.5-4 6-.6z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
    fold: '<path d="M15 6l-6 6 6 6"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>'
  };
  const MENU = [
    { sec: "DAILY UPDATE", items: [
      { id: "ott", name: "OTT Update", href: "ott-updater.html?update=1", icon: "ott", status: "live" },
      { id: "doc", name: "280+217 Update", href: "doc-master.html", icon: "doc", status: "live" },
      { id: "load", name: "Daily loading plan", href: "loading-plan.html", icon: "load", status: "live" },
      { id: "aop", name: "AOP WIP Status", href: "aop-wip.html", icon: "aop", status: "live" }
    ]},
    { sec: "DASHBOARDS", items: [
      { id: "g-lp", name: "Line Plan", icon: "lp", children: [
        { id: "pp", name: "Plan to Performance", href: "ott-updater.html?view=pp", view: "pp", icon: "pp", status: "live" },
        { id: "t33", name: "MS T33 Line Plan", href: "ott-updater.html?view=t33", view: "t33", icon: "t33", status: "live" },
        { id: "pfp", name: "PFP Plan to Performance", href: "ott-updater.html?view=pfp", view: "pfp", icon: "pfp", status: "live" },
        { id: "dlp", name: "Daily Line Plan vs Performance", href: "daily-line-plan.html", icon: "dlp", status: "live" },
        { id: "lps", name: "Line Plan Insight", href: "ott-updater.html?view=lps", view: "lps", icon: "lps", status: "live" },
        { id: "mq", name: "Mill-wise Queue", href: "ott-updater.html?view=mq", view: "mq", icon: "mq", status: "live" },
        { id: "hg", name: "Hanger Requirement", href: "ott-updater.html?view=hg", view: "hg", icon: "hg", status: "live" },
        { id: "ys", name: "Yarn Shortage", href: "ott-updater.html?view=ys", view: "ys", icon: "ys", status: "live" },
        { id: "cap", name: "Capacity Management", href: "ott-updater.html?view=cap", view: "cap", icon: "cap", status: "live" }
      ]},
      { id: "g-prod", name: "Production", icon: "prod", children: [
        { id: "dyeq", name: "Fabric Dye Q", href: "doc-master.html#dyeq", icon: "prod", status: "live" },
        { id: "aopd", name: "AOP WIP Status", href: "aop-wip.html", icon: "aop", status: "live" },
        { id: "loadd", name: "Daily loading plan", href: "loading-plan.html", icon: "load", status: "live" }
      ]}
    ]},
    { sec: "MEETINGS", items: [
      { id: "meet", name: "Weekly planning hub", href: "planning-meeting.html", icon: "meet", status: "live" }
    ]},
    { sec: "TOOLS · AI", items: [
      { id: "g-mlp", name: "Monthly Line Plan", icon: "tool", children: [
        { id: "bwf", name: "Batch wise file", sub: "Batch Allocation", href: "", icon: "tool", status: "soon" },
        { id: "split", name: "OTT Split / GSM identification", href: "", icon: "tool", status: "soon" },
        { id: "poc", name: "PO & Color identification", href: "", icon: "tool", status: "soon" }
      ]},
      { id: "ai", name: "Ask AI", href: "index.html#ai", icon: "ai", status: "live" }
    ]}
  ];

  const LS = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
               set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const svg = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[k] || ""}</svg>`;
  const all = []; MENU.forEach(s => s.items.forEach(it => { if (it.children) it.children.forEach(c => all.push(Object.assign({ group: it.name }, c))); else all.push(it); }));
  const byId = id => all.find(x => x.id === id);

  const me = document.currentScript;
  const file = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  const params = new URLSearchParams(location.search);
  const curView = () => params.get("view") || LS.get("sqhues.view", null) || (() => { try { return localStorage.getItem("sqhues.view") || "pp"; } catch (e) { return "pp"; } })();
  function activeId() {
    if (file === "index.html" || file === "") return "home";
    if (file === "ott-updater.html") return params.get("update") ? "ott" : (byId(curView()) ? curView() : "pp");
    if (file === "doc-master.html") return location.hash === "#dyeq" ? "dyeq" : "doc";
    const hit = all.find(x => x.href && x.href.split(/[?#]/)[0].toLowerCase() === file);
    return hit ? hit.id : "";
  }

  const host = document.createElement("div"); host.id = "sq-shell";
  const root = host.attachShadow({ mode: "open" });
  const CSS = `
  :host{all:initial}
  *{box-sizing:border-box;margin:0;padding:0;font-family:"Segoe UI",system-ui,-apple-system,Arial,sans-serif}
  .side{position:fixed;inset:0 auto 0 0;width:248px;z-index:2147483000;background:#FAF8F9;color:#2B2027;border-right:1px solid #E6E0E2;display:flex;flex-direction:column;padding:14px 10px;gap:1px;overflow-y:auto;overflow-x:hidden;transition:width .18s,transform .2s;scrollbar-width:thin;scrollbar-color:#D2C7CB transparent}
  .logo{display:flex;gap:10px;align-items:center;padding:2px 6px 12px;border-bottom:1px solid #E6E0E2;margin-bottom:8px;text-decoration:none;color:inherit}
  .logo .m{width:36px;height:36px;border-radius:10px;background:#664356;color:#fff;display:grid;place-items:center;font:800 18px "Segoe UI",Arial;flex:none}
  .logo b{display:block;font-size:14px;color:#2B2027;white-space:nowrap}.logo span{font-size:10.5px;color:#7A6F75;white-space:nowrap}
  .srch{display:flex;align-items:center;gap:8px;background:#F0ECEE;border:1px solid transparent;border-radius:9px;padding:8px 10px;color:#7A6F75;margin-bottom:4px;cursor:pointer;font-size:12.5px;width:100%;text-align:left}
  .srch:hover{background:#fff;border-color:#E6E0E2}
  .srch svg,.it svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}
  .srch kbd{margin-left:auto;font:600 10px "Segoe UI",Arial;border:1px solid #D2C7CB;border-radius:4px;padding:1px 5px;white-space:nowrap}
  .sec{font:700 10px "Segoe UI",Arial;letter-spacing:.1em;color:#957B87;margin:12px 10px 4px;white-space:nowrap}
  .it{display:flex;align-items:center;gap:10px;padding:7px 10px;border-radius:8px;color:#4a3f45;text-decoration:none;font-size:13px;cursor:pointer;background:none;border:1px solid transparent;width:100%;text-align:left;position:relative;white-space:nowrap}
  .it:hover{background:#fff;border-color:#E6E0E2}
  .it.on{background:#fff;color:#664356;font-weight:600;border-color:#E6E0E2;box-shadow:0 1px 3px rgba(102,67,86,.08),inset 3px 0 0 #664356}
  .it .nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis}
  .it .dot{width:7px;height:7px;border-radius:50%;background:#4E8A63;flex:none}
  .it .soon{font:700 9px "Segoe UI",Arial;letter-spacing:.04em;background:#EFECED;color:#957B87;border-radius:5px;padding:2px 6px}
  .it .cnt{font:700 10px "Segoe UI",Arial;background:#EFECED;color:#7C5D6D;border-radius:10px;padding:1px 7px}
  .it .chev{width:13px;height:13px;transition:transform .2s;opacity:.7}
  .grp.open>.it .chev{transform:rotate(90deg)}
  .pin{width:22px;height:22px;border-radius:6px;display:none;place-items:center;flex:none;color:#B29EA6;background:none;border:0;cursor:pointer}
  .pin svg{width:13px;height:13px}
  .it:hover .pin,.pin.on{display:grid}.pin.on{color:#D9A441}.pin.on svg{fill:#D9A441}
  .it.on .pin{color:#957B87}
  .sub{display:none;margin:2px 0 4px 18px;border-left:1.5px solid #D2C7CB;padding-left:6px}
  .grp.open>.sub{display:block}
  .sub .it{padding:5px 8px;font-size:12.5px;color:#5a4d54}
  .sub .it.on{background:#fff;color:#664356}
  .sub .it small{display:block;font-size:10px;color:#7A6F75;font-weight:400}
  .pinned .it svg.st{color:#D9A441}
  .foot{margin-top:auto;padding:10px 6px 0;border-top:1px solid #E6E0E2;display:flex;align-items:center;gap:8px;font-size:10.5px;color:#7A6F75}
  .fold{margin-left:auto;width:28px;height:28px;border-radius:8px;border:1px solid #E6E0E2;background:#fff;color:#664356;display:grid;place-items:center;cursor:pointer;flex:none}
  .fold svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:2;transition:transform .2s}
  /* folded rail */
  .rail .side{width:64px}
  .rail .logo div:last-child,.rail .sec,.rail .nm,.rail .dot,.rail .soon,.rail .cnt,.rail .chev,.rail .pin,.rail .srch span,.rail .srch kbd,.rail .sub,.rail .foot span{display:none!important}
  .rail .it,.rail .srch{justify-content:center;padding:9px 0}
  .rail .sec+*{margin-top:8px}
  .rail .fold svg{transform:rotate(180deg)}
  .rail .foot{justify-content:center}.rail .fold{margin:0}
  /* mobile */
  .mbtn{display:none;position:fixed;left:10px;top:10px;z-index:2147483001;width:40px;height:40px;border-radius:12px;border:0;background:#664356;color:#fff;box-shadow:0 6px 18px rgba(0,0,0,.25);cursor:pointer;place-items:center}
  .mbtn svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2}
  .scrim{display:none;position:fixed;inset:0;background:rgba(43,32,39,.35);z-index:2147482999}
  @media (max-width:900px){.side{transform:translateX(-100%);width:264px!important}.mob .side{transform:none}.mob .scrim{display:block}.mbtn{display:grid}
    .rail .logo div:last-child,.rail .sec,.rail .nm,.rail .dot,.rail .soon,.rail .cnt,.rail .chev,.rail .srch span,.rail .srch kbd,.rail .foot span{display:revert!important}
    .rail .it,.rail .srch{justify-content:flex-start;padding:7px 10px}.rail .grp.open>.sub{display:block!important}}
  /* search */
  .pal{display:none;position:fixed;inset:0;z-index:2147483002;background:rgba(43,32,39,.35);align-items:flex-start;justify-content:center;padding-top:12vh}
  .pal.show{display:flex}
  .box{width:min(560px,calc(100vw - 32px));background:#fff;border-radius:16px;box-shadow:0 24px 70px rgba(43,32,39,.35);overflow:hidden}
  .box input{width:100%;border:0;border-bottom:1px solid #E6E0E2;padding:16px 18px;font:15px "Segoe UI",Arial;outline:none;color:#2B2027}
  .res{max-height:50vh;overflow:auto;padding:6px}
  .r{display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:10px;color:#2B2027;cursor:pointer;font-size:13.5px}
  .r svg{width:16px;height:16px;fill:none;stroke:#664356;stroke-width:1.8;flex:none}
  .r small{margin-left:auto;color:#7A6F75;font-size:11.5px}
  .r.sel{background:#F3EFF1}
  .none{padding:16px;color:#7A6F75;font-size:13px}
  .toast{position:fixed;left:50%;bottom:26px;transform:translateX(-50%);background:#2B2027;color:#fff;border-radius:12px;padding:11px 16px;font-size:13px;z-index:2147483003;opacity:0;transition:opacity .2s;pointer-events:none}
  .toast.show{opacity:1}
  `;
  root.innerHTML = `<style>${CSS}</style><div class="wrap" id="wrap">
    <button class="mbtn" id="mbtn" aria-label="Menu">${svg("menu")}</button><div class="scrim" id="scrim"></div>
    <nav class="side" id="side" aria-label="Site menu"></nav>
    <div class="pal" id="pal"><div class="box"><input id="q" placeholder="Search dashboards and tools…" autocomplete="off"><div class="res" id="res"></div></div></div>
    <div class="toast" id="toast"></div></div>`;
  const $ = id => root.getElementById(id);

  let pins = LS.get("sqhues.pins", ["pp", "dyeq"]);
  let open = LS.get("sqhues.open", ["g-lp"]);
  const forcedRail = me && me.dataset.mode === "rail";
  let rail = LS.get(forcedRail ? "sqhues.rail2" : "sqhues.rail", forcedRail);
  let act = activeId();

  function itemHTML(x, inSub, pinnedList) {
    const live = x.status === "live";
    const pinBtn = live && x.href ? `<button class="pin${pins.includes(x.id) ? " on" : ""}" data-pin="${x.id}" title="${pins.includes(x.id) ? "Unpin" : "Pin to top"}">${svg("star")}</button>` : "";
    const right = !live ? '<span class="soon">SOON</span>' : (!inSub && !pinnedList && x.dot ? '<span class="dot"></span>' : "");
    return `<a class="it${x.id === act ? " on" : ""}" ${live && x.href ? `href="${x.href}"` : 'role="button" tabindex="0"'} data-id="${x.id}" title="${esc(x.name)}">${svg(pinnedList ? "star" : x.icon).replace("<svg", pinnedList ? '<svg class="st"' : "<svg")}<span class="nm">${esc(x.name)}${x.sub ? `<small>${esc(x.sub)}</small>` : ""}</span>${right}${pinBtn}</a>`;
  }
  function draw() {
    const pinned = pins.map(byId).filter(Boolean);
    let h = `<a class="logo" href="index.html" title="Home"><div class="m">Q</div><div><b>SQ Hues Planning</b><span>Fabric planning portal</span></div></a>
      <button class="srch" id="srch" title="Search (Ctrl K)">${svg("search")}<span>Search dashboards…</span><kbd>Ctrl K</kbd></button>
      ${itemHTML({ id: "home", name: "Home", href: "index.html", icon: "home", status: "live" }, false, false).replace(/<button class="pin[\s\S]*?<\/button>/, "")}`;
    if (pinned.length) h += `<div class="sec">★ PINNED</div><div class="pinned">${pinned.map(x => itemHTML(x, false, true)).join("")}</div>`;
    for (const s of MENU) {
      h += `<div class="sec">${s.sec}</div>`;
      for (const it of s.items) {
        if (it.children) {
          const isOpen = open.includes(it.id) || it.children.some(c => c.id === act);
          h += `<div class="grp${isOpen ? " open" : ""}" data-g="${it.id}"><a class="it" role="button" tabindex="0" data-tog="${it.id}" title="${esc(it.name)}">${svg(it.icon)}<span class="nm">${esc(it.name)}</span><span class="cnt">${it.children.filter(c => c.status === "live").length || it.children.length}</span><svg class="chev" viewBox="0 0 24 24" style="fill:none;stroke:currentColor;stroke-width:2"><path d="M9 6l6 6-6 6"/></svg></a><div class="sub">${it.children.map(c => itemHTML(c, true, false)).join("")}</div></div>`;
        } else h += itemHTML(Object.assign({ dot: s.sec === "DAILY UPDATE" }, it), false, false);
      }
    }
    h += `<div class="foot"><span>Bangladesh time · data saved by the daily updates</span><button class="fold" id="fold" title="Fold / unfold the menu">${svg("fold")}</button></div>`;
    $("side").innerHTML = h;
    $("wrap").classList.toggle("rail", !!rail);
    document.body.style.paddingLeft = innerWidth > 900 ? (rail ? "64px" : "248px") : "";
  }
  function toast(t) { const el = $("toast"); el.textContent = t; el.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("show"), 2600); }

  function go(x, ev) {
    if (!x) return;
    if (x.status !== "live" || !x.href) { ev && ev.preventDefault(); toast(`${x.name}: this tool will be live soon.`); return; }
    // already on the OTT page: switch dashboards without reloading
    if (x.view && file === "ott-updater.html" && typeof window.setView === "function") {
      ev && ev.preventDefault();
      try { window.setView(x.view); } catch (e) { location.href = x.href; return; }
      params.set("view", x.view); params.delete("update");
      history.replaceState(null, "", "?" + params.toString()); act = x.id; draw(); scrollTo(0, 0); return;
    }
    if (x.id === "ai" && typeof window.aiOpen === "function") { ev && ev.preventDefault(); window.aiOpen(); return; }
    if (x.id === "dyeq" && file === "doc-master.html") { ev && ev.preventDefault(); location.hash = "dyeq"; jumpDye(); act = "dyeq"; draw(); return; }
    if (ev) return; location.href = x.href;
  }
  root.addEventListener("click", e => {
    const p = e.target.closest("[data-pin]");
    if (p) { e.preventDefault(); e.stopPropagation(); const id = p.dataset.pin; pins = pins.includes(id) ? pins.filter(x => x !== id) : [...pins, id]; LS.set("sqhues.pins", pins); draw(); toast(pins.includes(id) ? "Pinned to the top of the menu" : "Unpinned"); return; }
    const t = e.target.closest("[data-tog]");
    if (t) { e.preventDefault(); if (rail && innerWidth > 900) { rail = false; LS.set(forcedRail ? "sqhues.rail2" : "sqhues.rail", false); }
      const id = t.dataset.tog, g = t.parentElement, isOpen = !g.classList.contains("open");
      open = isOpen ? [...new Set([...open, id])] : open.filter(x => x !== id); LS.set("sqhues.open", open); draw(); return; }
    const a = e.target.closest("[data-id]");
    if (a) { const x = a.dataset.id === "home" ? null : byId(a.dataset.id); if (x) go(x, e); $("wrap").classList.remove("mob"); return; }
    if (e.target.closest("#fold")) { rail = !rail; LS.set(forcedRail ? "sqhues.rail2" : "sqhues.rail", rail); draw(); return; }
    if (e.target.closest("#srch")) { pal(true); return; }
    if (e.target.closest("#mbtn")) { $("wrap").classList.toggle("mob"); return; }
    if (e.target.id === "scrim") { $("wrap").classList.remove("mob"); return; }
    if (e.target.id === "pal") pal(false);
    const r = e.target.closest(".r"); if (r) { pal(false); go(byId(r.dataset.id) || { id: "home", href: "index.html", status: "live" }); }
  });
  root.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.matches('.it[role="button"]')) e.target.click(); });

  // ----- Ctrl K search -----
  let sel = 0, hits = [];
  function pal(show) {
    $("pal").classList.toggle("show", show);
    if (show) { $("q").value = ""; find(""); setTimeout(() => $("q").focus(), 10); }
  }
  function find(q) {
    const w = q.toLowerCase().split(/\s+/).filter(Boolean);
    const list = [{ id: "home", name: "Home", icon: "home", href: "index.html", status: "live" }, ...all];
    hits = list.filter(x => w.every(t => (x.name + " " + (x.group || "") + " " + (x.sub || "")).toLowerCase().includes(t))).slice(0, 14);
    sel = 0; paint();
  }
  function paint() {
    $("res").innerHTML = hits.length ? hits.map((x, i) => `<div class="r${i === sel ? " sel" : ""}" data-id="${x.id}">${svg(x.icon)}${esc(x.name)}<small>${x.status !== "live" ? "soon" : esc(x.group || "")}</small></div>`).join("") : '<div class="none">Nothing found.</div>';
  }
  $("q").addEventListener("input", e => find(e.target.value));
  $("q").addEventListener("keydown", e => {
    if (e.key === "ArrowDown") { sel = Math.min(hits.length - 1, sel + 1); paint(); e.preventDefault(); }
    else if (e.key === "ArrowUp") { sel = Math.max(0, sel - 1); paint(); e.preventDefault(); }
    else if (e.key === "Enter" && hits[sel]) { const x = hits[sel]; pal(false); go(x.id === "home" ? { id: "home", href: "index.html", status: "live" } : x); }
    else if (e.key === "Escape") pal(false);
  });
  document.addEventListener("keydown", e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); pal(!$("pal").classList.contains("show")); }
  });

  // ----- page helpers -----
  function jumpDye() {
    const el = [...document.querySelectorAll("h1,h2,h3,b,div")].find(n => /^\s*Fabric Dye Q Dashboard\s*$/i.test(n.textContent || "") && n.children.length < 3);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  const pageCSS = document.createElement("style");
  pageCSS.textContent = `body.sq-shell{transition:padding-left .18s}
    @media (max-width:900px){body.sq-shell{padding-left:0!important}}
    body.sq-shell .qnav{display:none!important}`; // OTT page: its button strip is replaced by this menu
  function mount() {
    if (document.getElementById("sq-shell")) return;
    document.head.appendChild(pageCSS);
    document.body.classList.add("sq-shell");
    document.body.appendChild(host); draw();
    if (file === "ott-updater.html" && params.get("update")) setTimeout(() => { const top = document.getElementById("topNav"), b = document.getElementById("menuBtn"); if (top && top.hidden && b) b.click(); }, 400);
    if (file === "doc-master.html" && location.hash === "#dyeq") setTimeout(jumpDye, 1500);
  }
  addEventListener("resize", () => { document.body.style.paddingLeft = innerWidth > 900 ? (rail ? "64px" : "248px") : ""; });
  if (document.body) mount(); else document.addEventListener("DOMContentLoaded", mount);
  window.SQShell = { MENU, all, byId, icon: k => I[k] || "", open: id => go(byId(id)), pal };
  if (window.SQShellReady) try { window.SQShellReady(); } catch (e) {}
})();
