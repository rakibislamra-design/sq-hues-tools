/* The moving backgrounds of the home page's top band (index.html, .hero), with the button in its top right corner to choose one.
   The Q logo sits in the black hole / on the cloth / in the wormhole; the picture follows wherever the logo is placed.
   The choice is remembered in this browser (localStorage sqhues.space). DEF is what a new visitor sees. */
(function () {
  var hero = document.querySelector('.hero'); if (!hero) return;
  var logo = hero.querySelector('.hlogo'), cv = document.createElement('canvas'), x = cv.getContext('2d');
  cv.className = 'hsp'; cv.setAttribute('aria-hidden', 'true'); hero.insertBefore(cv, hero.firstChild);
  var DEF = 'horizon', KEY = 'sqhues.space';
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches, W = 0, H = 0, cx = 0, cy = 0, R = 54;
  var mode = '', t = 0, born = 0, seen = true, raf = 0, last = 0, mx = null, my = null, wx = 0, wy = 0, TAU = Math.PI * 2;
  var rnd = Math.random, stars = [], disk = [], shoot = null;

  function size() {
    var b = hero.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
    W = b.width; H = b.height; cv.width = W * d; cv.height = H * d; x.setTransform(d, 0, 0, d, 0, 0);
    var l = logo && logo.offsetWidth ? logo.getBoundingClientRect() : null;
    if (l) { cx = l.left - b.left + l.width / 2; cy = l.top - b.top + l.height / 2; R = W < 800 ? 40 : 54; } else { var h = hero.querySelector('h1').getBoundingClientRect(); cx = W - 58; cy = h.top - b.top + h.height / 2; R = 19; }
    stars = []; for (var i = 0, n = Math.min(260, W * H / 1700); i < n; i++) stars.push({ x: rnd() * W, y: rnd() * H, r: .5 + rnd() * rnd() * 1.5, a: .25 + rnd() * .7, p: rnd() * 6, z: .3 + rnd() });
    if (still) paint();
  }
  for (var i = 0; i < 620; i++) { var q = Math.pow(rnd(), 1.5); disk.push({ r: 1.5 + q * 2.1, a: rnd() * TAU, l: .1 + rnd() * .32, w: rnd(), b: (1 - q) * (.35 + rnd() * .65) }); }

  function glow(px, py, r, rgb, a) { var g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(.45, 'rgba(' + rgb + ',' + a * .3 + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); x.fillStyle = g; x.fillRect(px - r, py - r, 2 * r, 2 * r); }
  /* stars; those close to the mass are pushed outward, as if their light were bent round it. On arrival they are streaks. */
  function sky(lens, warp) {
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i], sx = (s.x + t * 2.2 * s.z) % W, dx = sx - cx, dy = s.y - cy, d = Math.sqrt(dx * dx + dy * dy) || 1, k = 1 + lens * R * R / (d * d);
      var px = cx + dx * k, py = cy + dy * k;
      x.globalAlpha = s.a * (.65 + .35 * Math.sin(t * 1.3 + s.p)); 
      if (warp > .01) { x.strokeStyle = '#F3E9E4'; x.lineWidth = s.r; x.beginPath(); x.moveTo(px, py); x.lineTo(px + dx * warp * .7 * s.z, py + dy * warp * .7 * s.z); x.stroke(); }
      else { x.fillStyle = s.p > 4.6 ? '#E3C7AC' : '#F6EFF2'; x.beginPath(); x.arc(px, py, s.r * .75, 0, TAU); x.fill(); }
    }
    x.globalAlpha = 1;
    if (!shoot && !still && rnd() < .0025) shoot = { x: rnd() * W * .6, y: rnd() * H * .3, k: 0 };
    if (shoot) { shoot.k += .022; var a = Math.sin(Math.min(shoot.k, 1) * Math.PI), hx = shoot.x + shoot.k * 260, hy = shoot.y + shoot.k * 80, g = x.createLinearGradient(hx - 90, hy - 28, hx, hy); g.addColorStop(0, 'rgba(255,240,225,0)'); g.addColorStop(1, 'rgba(255,240,225,' + a * .8 + ')'); x.strokeStyle = g; x.lineWidth = 1.4; x.beginPath(); x.moveTo(hx - 90, hy - 28); x.lineTo(hx, hy); x.stroke(); if (shoot.k >= 1) shoot = null; }
  }

  function arcs(front, grow) {
    x.lineCap = 'round';
    for (var i = 0; i < disk.length; i++) {
      var p = disk[i], a = p.a + t * .95 / Math.pow(p.r, 1.5), mid = a + p.l / 2, isF = Math.sin(mid) > 0; if (isF !== front) continue;
      var rr = p.r * R * grow, side = .62 - .38 * Math.cos(mid);          /* the side turning towards you is brighter */
      x.globalAlpha = p.b * side * (front ? .95 : .6); x.lineWidth = .7 + p.b * 1.5;
      x.strokeStyle = p.w > .62 ? '#FFF1E2' : p.w > .25 ? '#DDBB9B' : '#B77F9A';
      x.beginPath(); x.ellipse(cx, cy, rr, rr * .35, -.1, a, a + p.l); x.stroke();
    }
    x.globalAlpha = 1;
  }
  function horizon(e) {
    sky(1.6, 1 - e); var g = .25 + .75 * e;
    glow(cx, cy, R * 5.4, '150,92,120', .5 * e); glow(cx, cy, R * 2.7, '225,180,145', .5 * e);
    x.globalCompositeOperation = 'lighter'; arcs(false, g);
    /* the far side of the disk, seen bent over the top and under the bottom */
    for (var i = 0; i < 15; i++) { var k = i / 14, rr = R * (1.1 + k * .36) * g, sh = .5 + .5 * Math.sin(t * 1.4 + i * 1.7); x.lineWidth = 2; x.strokeStyle = 'rgba(' + (k < .35 ? '255,238,220' : '222,180,148') + ',' + (Math.pow(1 - k, 1.5) * .5 + .05 * sh) * e + ')'; x.beginPath(); x.ellipse(cx, cy - R * .02, rr, rr * .985, 0, 0, TAU); x.stroke(); }
    x.globalCompositeOperation = 'source-over';
    x.fillStyle = '#060306'; x.beginPath(); x.arc(cx, cy, R * 1.06 * g, 0, TAU); x.fill();
    x.lineWidth = 1.3; x.strokeStyle = 'rgba(255,244,232,' + .85 * e + ')'; x.stroke();
    x.globalCompositeOperation = 'lighter'; arcs(true, g); x.globalCompositeOperation = 'source-over';
  }

  /* a woven sheet seen at an angle: every thread sinks towards the Q, and a little towards the mouse */
  function cloth(e) {
    sky(0, 1 - e); glow(cx, cy, R * 4.6, '150,92,120', .5 * e); glow(cx, cy, R * 2, '225,180,145', .4 * e);
    var hz = H * .30, D = 34, tx = mx == null ? W * .3 + Math.sin(t * .35) * W * .12 : mx, ty = my == null ? H * .8 : Math.max(my, H * .45); wx += (tx - wx) * .06; wy += (ty - wy) * .06;
    function pt(u, v) {                                                    /* v 0 far … 1 near */
      var per = .42 + v * v * .95, px = W / 2 + (u - .5) * W * 2.1 * per, py = hz + Math.pow(v, 1.7) * (H - hz) * 1.12;
      var dx = (px - cx) / 150, dv = (v - .28) / .3, d1 = Math.exp(-(dx * dx + dv * dv)), ex = (px - wx) / 120, ey = (py - wy) / 60, d2 = Math.exp(-(ex * ex + ey * ey));
      return [px + (cx - px) * d1 * .3, py + d1 * 74 * e + d2 * 26 + Math.sin(u * 13 + t * .9 + v * 5) * 2.4, d1 + d2 * .6];
    }
    function line(fn, n, rgb, a, dash) { x.setLineDash(dash || []); if (dash) x.lineDashOffset = -t * 14; x.strokeStyle = 'rgba(' + rgb + ',' + a * e + ')'; x.beginPath(); for (var j = 0; j <= n; j++) { var p = fn(j / n); if (j) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); } x.stroke(); }
    for (var i = 0; i <= 24; i++) (function (v) { x.lineWidth = .6 + v * .9; line(function (u) { return pt(u, v); }, 90, i % 4 ? '178,122,152' : '236,214,196', (i % 4 ? .2 : .42) + v * .2, i % 4 ? null : [9, 9]); })(i / 24);
    x.lineWidth = .8; for (i = 0; i <= D; i++) (function (u) { line(function (v) { return pt(u, v); }, 34, '201,171,140', .26); })(i / D);
    x.setLineDash([]);
    var g = x.createRadialGradient(cx - R * .3, cy - R * .35, 2, cx, cy, R); g.addColorStop(0, '#94657E'); g.addColorStop(.6, '#664356'); g.addColorStop(1, '#3A2331'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, R * e, 0, TAU); x.fill(); x.lineWidth = 1; x.strokeStyle = 'rgba(255,236,220,.45)'; x.stroke();
  }

  function wormhole(e) {
    sky(2.6, 1 - e); var r = R * (R < 30 ? 1.1 : 1.42) * (.2 + .8 * e); glow(cx, cy, R * 5.2, '150,92,120', .5 * e); glow(cx, cy, R * 2.8, '225,180,145', .35 * e);
    for (var i = 0; i < 26; i++) {                                          /* threads of light drawn in from the left */
      var f = i / 25, y0 = H * (-.1 + f * 1.2), ph = t * .5 + i * 1.9, ye = cy + (f - .5) * r * 1.5, xe = cx - Math.sqrt(Math.max(0, r * r - (ye - cy) * (ye - cy))), g = x.createLinearGradient(W * .3, 0, xe, 0), m = i % 3 ? '178,122,152' : '232,205,180';
      g.addColorStop(0, 'rgba(' + m + ',0)'); g.addColorStop(1, 'rgba(' + m + ',' + .55 * e + ')'); x.strokeStyle = g; x.lineWidth = i % 3 ? .8 : 1.1; x.setLineDash(i % 6 ? [] : [8, 8]); x.lineDashOffset = -t * 26;
      x.beginPath(); x.moveTo(W * .3, y0 + Math.sin(ph) * 10); x.bezierCurveTo(W * .55, y0 + Math.sin(ph + 1) * 16, cx - r * 2.4, ye, xe, ye); x.stroke();
    }
    x.setLineDash([]);
    x.save(); x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.clip();
    var bg = x.createRadialGradient(cx, cy, r * .1, cx, cy, r); bg.addColorStop(0, '#8C5F77'); bg.addColorStop(.55, '#4A2E3E'); bg.addColorStop(1, '#170C14'); x.fillStyle = bg; x.fillRect(cx - r, cy - r, 2 * r, 2 * r);
    for (i = 0; i < stars.length; i++) { var s = stars[i], a = s.p * 7 + t * .14 * s.z, k = ((s.x / W) + t * .035) % 1, q = Math.sqrt(1 - (1 - k) * (1 - k)); x.globalAlpha = s.a * (.3 + .7 * k); x.fillStyle = s.p > 3 ? '#F3D9BF' : '#fff'; x.beginPath(); x.arc(cx + Math.cos(a) * q * r, cy + Math.sin(a) * q * r, s.r * (.4 + k * .7), 0, TAU); x.fill(); }
    x.globalAlpha = 1; x.restore();
    for (i = 0; i < 7; i++) { x.lineWidth = 1.6; x.strokeStyle = 'rgba(255,232,212,' + (.62 - i * .085) * e + ')'; x.beginPath(); x.arc(cx, cy, r + i * 1.5, 0, TAU); x.stroke(); }
  }

  /* keep the greeting easy to read */
  function shade() {
    x.save(); x.translate(W * .16, H * .3); x.scale(Math.max(W * .42, 230), H * .42);
    var g = x.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, 'rgba(28,17,25,.9)'); g.addColorStop(.6, 'rgba(28,17,25,.72)'); g.addColorStop(1, 'rgba(28,17,25,0)');
    x.fillStyle = g; x.beginPath(); x.arc(0, 0, 1, 0, TAU); x.fill(); x.restore();
  }
  function paint() {
    var k = still ? 1 : Math.min((t - born) / 1.5, 1), e = 1 - Math.pow(1 - k, 3);
    x.globalAlpha = 1; var bg = x.createLinearGradient(0, 0, W * .5, H); bg.addColorStop(0, '#22141D'); bg.addColorStop(1, '#150C12'); x.fillStyle = bg; x.fillRect(0, 0, W, H);
    (mode === 'cloth' ? cloth : mode === 'wormhole' ? wormhole : horizon)(e); shade();
  }
  function tick(n) { raf = 0; if (!seen || document.hidden || still || mode === 'waves') return; raf = requestAnimationFrame(tick); if (n - last < 30) return; t += Math.min((n - last) / 1000, .06); last = n; paint(); }
  function wake() { if (!raf && !still) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  function set(m) { mode = m; hero.classList.toggle('sp', m !== 'waves'); born = t; size(); if (still) { if (m !== 'waves') paint(); } else wake(); }

  hero.addEventListener('pointermove', function (e) { var b = hero.getBoundingClientRect(); mx = e.clientX - b.left; my = e.clientY - b.top; });
  hero.addEventListener('pointerleave', function () { mx = my = null; });
  document.addEventListener('visibilitychange', wake);
  new IntersectionObserver(function (l) { seen = l[0].isIntersecting; if (seen) wake(); }).observe(hero);
  new ResizeObserver(function () { size(); }).observe(hero);
  /* ---- the chooser ---- */
  var I = function (p) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>'; };
  var OPT = [
    ['horizon', 'Event horizon', I('<circle cx="12" cy="12" r="4.5"/><ellipse cx="12" cy="12" rx="10" ry="3.2" transform="rotate(-12 12 12)"/>')],
    ['cloth', 'Space-time cloth', I('<path d="M2 8c5 0 6 7 10 7s5-7 10-7M2 13c5 0 6 6 10 6s5-6 10-6M7 8.5v7.5M17 8.50v7.5"/><circle cx="12" cy="7" r="3"/>')],
    ['wormhole', 'Wormhole', I('<circle cx="16" cy="12" r="6"/><path d="M1 5c5 0 6 4.5 9.5 5M1 12h9M1 19c5 0 6-4.5 9.5-5"/>')],
    ['waves', 'Waves', I('<path d="M2 9c4-4 6 4 10 0s6-4 10 0M2 16c4-4 6 4 10 0s6-4 10 0"/>')]
  ];
  var pick = document.createElement('div'); pick.className = 'hpick';
  pick.innerHTML = '<button type="button" class="hpb" aria-haspopup="menu" aria-expanded="false" aria-label="Choose the animation" title="Choose the animation">' + I('<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>') + '</button>' +
    '<div class="hpm" role="menu" hidden>' + OPT.map(function (o) { return '<button type="button" role="menuitemradio" data-m="' + o[0] + '">' + o[2] + '<span>' + o[1] + '</span></button>'; }).join('') + '</div>';
  hero.appendChild(pick);
  var pb = pick.firstChild, pm = pick.lastChild;
  function open(v) { pm.hidden = !v; pb.setAttribute('aria-expanded', v); }
  function choose(m) { set(m); pm.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-checked', b.dataset.m === m); }); }
  pb.onclick = function () { open(pm.hidden); };
  pm.onclick = function (e) { var b = e.target.closest('button'); if (!b) return; choose(b.dataset.m); try { localStorage.setItem(KEY, b.dataset.m); } catch (x) {} open(false); pb.focus({ preventScroll: true }); };   /* closes, so the animation is in full view */
  document.addEventListener('pointerdown', function (e) { if (!pick.contains(e.target)) open(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pm.hidden) { open(false); pb.focus(); } });

  var saved = null; try { saved = localStorage.getItem(KEY); } catch (e) {}
  choose(OPT.some(function (o) { return o[0] === saved; }) ? saved : DEF);
})();
