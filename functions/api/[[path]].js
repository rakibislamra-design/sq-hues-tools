/* /api/... : login, the GitHub save service and the admin actions. */
import {
  OWNER, REPO, PROTECTED, ROLES, json, log, hashPw, same, randHex, newSession,
  setCookie, clearCookie, cookieOf, sha256, ghApi, forget
} from '../_core.js';

const EDIT = ['editor', 'admin'];
const okEmail = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
const clean = e => String(e || '').trim().toLowerCase();

export async function onRequest(ctx) {
  const { request } = ctx;
  const url = new URL(request.url);
  const p = url.pathname.replace(/^\/api/, '');
  const m = request.method;
  try {
    if (p === '/login' && m === 'POST') return await login(ctx);
    if (p === '/request-access' && m === 'POST') return await requestAccess(ctx);
    const u = ctx.data.user;
    if (!u) return json({ error: 'login' }, 401);
    if (p === '/logout' && m === 'POST') return await logout(ctx);
    if (p === '/me' && m === 'POST') return await setName(ctx);
    if (p === '/me') return json({ email: u.email, name: u.name || '', role: u.role });
    if (p === '/password' && m === 'POST') return await changePw(ctx);
    if (p.startsWith('/gh/')) return await ghProxy(ctx, p.slice(3), url.search);
    if (p.startsWith('/raw/')) return await rawProxy(ctx, p.slice(4));
    if (p.startsWith('/admin/')) {
      if (u.role !== 'admin') return json({ error: 'Admins only.' }, 403);
      return await admin(ctx, p.slice(6));
    }
    return json({ error: 'Not found' }, 404);
  } catch (e) {
    return json({ error: e.message || 'Server error' }, 500);
  }
}

/* ---------- request access (open without login) ---------- */
async function requestAccess(ctx) {
  const { request, env } = ctx;
  const db = env.DB, now = Date.now();
  let b = {};
  try { b = await request.json(); } catch (e) {}
  const ok = json({ ok: true });              /* same answer every time: never tells a stranger which emails exist */
  if (b.website) return ok;                   /* hidden field only bots fill in */
  const name = String(b.name || '').trim().slice(0, 80), email = clean(b.email).slice(0, 120), need = String(b.need || '').trim().slice(0, 200);
  if (!name || !okEmail(email)) return json({ error: 'Type your name and a valid work email.' }, 400);
  const ip = request.headers.get('CF-Connecting-IP') || '';
  const byIp = await db.prepare('SELECT COUNT(*) n FROM requests WHERE ip = ? AND at > ?').bind(ip, now - 3600e3).first();
  if (byIp.n >= 3) return json({ error: 'Too many requests from this device. Try again later.' }, 429);
  const dup = await db.prepare('SELECT COUNT(*) n FROM requests WHERE email = ? AND at > ?').bind(email, now - 86400e3).first();
  if (dup.n) return ok;
  const user = await db.prepare('SELECT email FROM users WHERE email = ?').bind(email).first();
  if (user) return ok;
  await db.prepare('INSERT INTO requests(at,name,email,need,status,ip,ua) VALUES(?,?,?,?,?,?,?)')
    .bind(now, name, email, need, 'new', ip, (request.headers.get('User-Agent') || '').slice(0, 300)).run();
  await log(db, email, 'access-requested', need, request);
  return ok;
}

/* ---------- login ---------- */
async function login(ctx) {
  const { request, env } = ctx;
  const db = env.DB;
  const secure = new URL(request.url).protocol === 'https:';
  let b = {};
  try { b = await request.json(); } catch (e) {}
  const email = clean(b.email), pw = String(b.password || '');
  if (!email || !pw) return json({ error: 'Enter your email and password.' }, 400);

  const since = Date.now() - 15 * 60e3;
  const f = await db.prepare("SELECT COUNT(*) n FROM logs WHERE email = ? AND event = 'login-failed' AND at > ?").bind(email, since).first();
  if (f.n >= 5) return json({ error: 'Too many wrong attempts. Try again in 15 minutes.' }, 429);

  let user = await db.prepare('SELECT * FROM users WHERE email = ?').bind(email).first();
  if (!user) {
    /* the very first login sets up the admin named in the project settings */
    const count = (await db.prepare('SELECT COUNT(*) n FROM users').first()).n;
    const first = clean(env.ADMIN_EMAIL);
    if (count === 0 && first && email === first) {
      if (pw.length < 8) return json({ error: 'First login: choose a password of at least 8 characters.' }, 400);
      const salt = randHex(16);
      await db.prepare('INSERT INTO users(email,name,role,pw,salt,blocked,created) VALUES(?,?,?,?,?,0,?)')
        .bind(email, '', 'admin', await hashPw(pw, salt), salt, Date.now()).run();
      await log(db, email, 'admin-created', 'first admin', request);
      user = await db.prepare('SELECT * FROM users WHERE email = ?').bind(email).first();
    } else {
      await log(db, email, 'login-failed', 'unknown email', request);
      return json({ error: 'Wrong email or password.' }, 401);
    }
  } else {
    if (!same(await hashPw(pw, user.salt), user.pw)) {
      await log(db, email, 'login-failed', 'wrong password', request);
      return json({ error: 'Wrong email or password.' }, 401);
    }
    if (user.blocked) {
      await log(db, email, 'login-blocked', '', request);
      return json({ error: 'Your access is blocked. Please contact the admin.' }, 403);
    }
  }
  const remember = b.remember !== false;
  const token = await newSession(env, request, email, remember);
  await db.prepare('UPDATE users SET last_login = ? WHERE email = ?').bind(Date.now(), email).run();
  await log(db, email, 'login', '', request);
  /* keep the activity history to one year */
  ctx.waitUntil(db.prepare('DELETE FROM logs WHERE at < ?').bind(Date.now() - 365 * 86400e3).run());
  return json({ ok: true, role: user.role }, 200, { 'Set-Cookie': setCookie(token, secure, remember) });
}

async function logout(ctx) {
  const { request, env } = ctx;
  const secure = new URL(request.url).protocol === 'https:';
  const t = cookieOf(request);
  if (t) await env.DB.prepare('UPDATE sessions SET revoked = 1 WHERE id = ?').bind(await sha256(t)).run();
  forget(); await log(env.DB, ctx.data.user.email, 'logout', '', request);
  return json({ ok: true }, 200, { 'Set-Cookie': clearCookie(secure) });
}

async function changePw(ctx) {
  const { request, env } = ctx;
  const u = ctx.data.user;
  let b = {};
  try { b = await request.json(); } catch (e) {}
  const row = await env.DB.prepare('SELECT pw, salt FROM users WHERE email = ?').bind(u.email).first();
  if (!row || !same(await hashPw(String(b.old || ''), row.salt), row.pw)) return json({ error: 'Your current password is not right.' }, 400);
  const nw = String(b.new || '');
  if (nw.length < 8) return json({ error: 'The new password needs at least 8 characters.' }, 400);
  const salt = randHex(16);
  await env.DB.prepare('UPDATE users SET pw = ?, salt = ? WHERE email = ?').bind(await hashPw(nw, salt), salt, u.email).run();
  /* sign out this person's other devices; this one stays logged in */
  await env.DB.prepare('UPDATE sessions SET revoked = 1 WHERE email = ? AND id != ?').bind(u.email, u.id).run();
  await log(env.DB, u.email, 'password-changed', '', request);
  return json({ ok: true });
}

/* everyone can change the name shown for them (not their email or access) */
async function setName(ctx) {
  const { request, env } = ctx;
  const u = ctx.data.user;
  let b = {};
  try { b = await request.json(); } catch (e) {}
  const name = String(b.name || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 60);
  if (!name) return json({ error: 'Type your name.' }, 400);
  await env.DB.prepare('UPDATE users SET name = ? WHERE email = ?').bind(name, u.email).run();
  forget();
  await log(env.DB, u.email, 'name-changed', name, request);
  return json({ ok: true, name });
}

/* a file or git object read by its commit id never changes: keep a copy at Cloudflare and in the browser */
const FOREVER = 'private, max-age=31536000, immutable';
async function cached(ctx, key, make) {
  const cache = caches.default, k = new Request('https://sq-cache.invalid/' + key);
  const hit = await cache.match(k);
  if (hit) { const h = new Headers(hit.headers); h.set('Cache-Control', FOREVER); return new Response(hit.body, { status: 200, headers: h }); }
  const r = await make();
  if (r.status !== 200) return r;
  const keep = new Response(r.body, r); keep.headers.set('Cache-Control', 'public, max-age=31536000');
  ctx.waitUntil(cache.put(k, keep.clone()).catch(() => {}));
  const out = new Response(keep.body, keep); out.headers.set('Cache-Control', FOREVER);
  return out;
}

/* ---------- GitHub save and read service ---------- */
/* Pages still call GitHub the way they always did; the site sends the call on with its own key,
   only the calls the dashboards need are allowed, and only editors and admins can save. */
async function ghProxy(ctx, rest, search) {
  const { request, env } = ctx;
  const u = ctx.data.user;
  const m = request.method;
  const ref = /[\w.\-\/]+/.source;
  const allowed =
    m === 'GET' ? new RegExp(`^/(commits/${ref}|git/ref/heads/${ref}|git/(commits|trees|blobs)/[0-9a-f]{40})$`).test(rest) :
    m === 'POST' ? /^\/git\/(blobs|trees|commits|refs)$/.test(rest) :
    m === 'PATCH' ? new RegExp(`^/git/refs/heads/${ref}$`).test(rest) : false;
  /* admin panel (Files tab): list the branches, and when a file last changed — read only, admins only */
  const adminRead = m === 'GET' && u.role === 'admin' && /^\/(branches|commits)$/.test(rest);
  if (!allowed && !adminRead) return json({ message: 'This action is not allowed from the website.' }, 403);
  if (!env.GH_TOKEN) return json({ message: 'Setup needed: add the GitHub key (GH_TOKEN) in the Cloudflare project settings.' }, 500);

  const write = m !== 'GET';
  if (write && !EDIT.includes(u.role)) return json({ message: 'View only: ask the admin for editor access to save.' }, 403);

  let body, branch = null, len = null;
  if (write && rest === '/git/blobs') {
    /* big files (DOC master is 20+ MB): pass the upload straight through instead of holding it all in memory,
       which made Cloudflare stop the request with an error 500 */
    len = +request.headers.get('Content-Length') || 0;
    if (len > 95 * 1024 * 1024) return json({ message: 'File too big for GitHub (over 95 MB).' }, 413);
    if (len && typeof FixedLengthStream !== 'undefined') { const fl = new FixedLengthStream(len); ctx.waitUntil(request.body.pipeTo(fl.writable)); body = fl.readable; }
    else body = await request.arrayBuffer();
  } else if (write) {
    body = await request.text();
    if (rest === '/git/refs') { try { branch = String(JSON.parse(body).ref || '').replace(/^refs\/heads\//, ''); } catch (e) {} if (!branch) return json({ message: 'Missing branch.' }, 400); }
    if (m === 'PATCH') branch = decodeURIComponent(rest.replace('/git/refs/heads/', ''));
    if (branch && PROTECTED.includes(branch.toLowerCase())) return json({ message: 'The site code cannot be changed from the website.' }, 403);
  }
  const send = () => fetch(`${ghApi(env)}/repos/${OWNER}/${REPO}${rest}${m === 'GET' ? search : ''}`, {
    method: m,
    headers: {
      Authorization: 'Bearer ' + env.GH_TOKEN,
      Accept: request.headers.get('Accept') || 'application/vnd.github+json',
      'User-Agent': 'sq-hues-fabric-planning',
      'X-GitHub-Api-Version': '2022-11-28',
      ...(body ? { 'Content-Type': 'application/json' } : {})
    },
    body
  });
  if (m === 'GET' && /^\/git\/(commits|trees|blobs)\/[0-9a-f]{40}$/.test(rest))
    return cached(ctx, 'gh' + rest + search + '|' + (request.headers.get('Accept') || ''), async () => {
      const r = await send();
      return new Response(r.body, { status: r.status, headers: { 'Content-Type': r.headers.get('Content-Type') || 'application/json', 'Cache-Control': 'no-store' } });
    });
  const r = await send();
  if (branch && r.ok) ctx.waitUntil(log(env.DB, u.email, 'save', branch, request));
  return new Response(r.body, { status: r.status, headers: { 'Content-Type': r.headers.get('Content-Type') || 'application/json', 'Cache-Control': 'no-store' } });
}

const TYPES = { json: 'application/json', html: 'text/html; charset=utf-8', csv: 'text/csv', txt: 'text/plain', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', xls: 'application/vnd.ms-excel', gz: 'application/gzip' };
async function rawProxy(ctx, rest) {
  const { env } = ctx;
  const mm = rest.match(/^\/([^/]+)\/(.+)$/);
  if (!mm) return json({ error: 'Not found' }, 404);
  if (!env.GH_TOKEN) return json({ error: 'Setup needed: GH_TOKEN' }, 500);
  const ref = decodeURIComponent(mm[1]), path = mm[2];
  const get = async () => {
  const r = await fetch(`${ghApi(env)}/repos/${OWNER}/${REPO}/contents/${path}?ref=${encodeURIComponent(ref)}`, {
    headers: { Authorization: 'Bearer ' + env.GH_TOKEN, Accept: 'application/vnd.github.raw+json', 'User-Agent': 'sq-hues-fabric-planning', 'X-GitHub-Api-Version': '2022-11-28' }
  });
  const ext = (path.split('?')[0].split('.').pop() || '').toLowerCase();
  return new Response(r.body, { status: r.status, headers: { 'Content-Type': r.ok ? (TYPES[ext] || 'application/octet-stream') : 'text/plain', 'Cache-Control': 'no-store' } });
  };
  const res = await (/^[0-9a-f]{40}$/.test(ref) ? cached(ctx, 'raw/' + ref + '/' + path, get) : get());
  /* ?dl=1 (admin Files tab): save the file exactly as stored — no page scripts added to HTML files */
  if (new URL(ctx.request.url).searchParams.get('dl') === '1' && res.ok) {
    const name = decodeURIComponent(path.split('/').pop()).replace(/["\\\r\n]/g, '');
    return new Response(res.body, { status: 200, headers: { 'Content-Type': 'application/octet-stream', 'Content-Disposition': `attachment; filename="${name}"; filename*=UTF-8''${encodeURIComponent(name)}`, 'Cache-Control': 'private, no-store' } });
  }
  return res;
}

/* ---------- admin ---------- */
async function admin(ctx, a) {
  const { request, env } = ctx;
  const db = env.DB, me = ctx.data.user, now = Date.now();
  const m = request.method;
  let b = {};
  if (m === 'POST') { try { b = await request.json(); } catch (e) {} }

  if (a === '/users' && m === 'GET') {
    const r = await db.prepare(`SELECT u.email, u.name, u.role, u.blocked, u.created, u.last_login,
      (SELECT COUNT(*) FROM sessions s WHERE s.email = u.email AND s.revoked = 0 AND s.exp > ?) sessions,
      (SELECT MAX(last_seen) FROM sessions s WHERE s.email = u.email) last_seen
      FROM users u ORDER BY CASE u.role WHEN 'admin' THEN 0 WHEN 'editor' THEN 1 ELSE 2 END, u.email`).bind(now).all();
    return json({ me: me.email, users: r.results });
  }

  if (a === '/users' && m === 'POST') {
    const email = clean(b.email), role = String(b.role || 'viewer'), name = String(b.name || '').trim().slice(0, 80), pw = String(b.password || '');
    if (!okEmail(email)) return json({ error: 'Enter a valid email address.' }, 400);
    if (!ROLES.includes(role)) return json({ error: 'Unknown role.' }, 400);
    const ex = await db.prepare('SELECT email, role FROM users WHERE email = ?').bind(email).first();
    if (email === me.email && role !== 'admin') return json({ error: 'You cannot remove your own admin rights.' }, 400);
    if (pw && pw.length < 8) return json({ error: 'Passwords need at least 8 characters.' }, 400);
    if (!ex) {
      if (!pw) return json({ error: 'Set a first password for the new user.' }, 400);
      const salt = randHex(16);
      await db.prepare('INSERT INTO users(email,name,role,pw,salt,blocked,created) VALUES(?,?,?,?,?,0,?)').bind(email, name, role, await hashPw(pw, salt), salt, now).run();
      await log(db, me.email, 'user-added', `${email} as ${role}`, request);
    } else {
      await db.prepare('UPDATE users SET name = ?, role = ? WHERE email = ?').bind(name, role, email).run();
      forget(); if (ex.role !== role) await log(db, me.email, 'role-changed', `${email}: ${ex.role} → ${role}`, request);
      if (pw) {
        const salt = randHex(16);
        await db.prepare('UPDATE users SET pw = ?, salt = ? WHERE email = ?').bind(await hashPw(pw, salt), salt, email).run();
        await db.prepare('UPDATE sessions SET revoked = 1 WHERE email = ?').bind(email).run();
        await log(db, me.email, 'password-reset', email, request);
      }
    }
    return json({ ok: true });
  }

  if (a === '/requests' && m === 'GET') {
    const r = await db.prepare("SELECT id, at, name, email, need FROM requests WHERE status = 'new' ORDER BY at DESC LIMIT 200").all();
    return json({ requests: r.results });
  }

  if (a === '/requests' && m === 'POST') {
    const id = +b.id, act = String(b.action || '');
    const rq = await db.prepare("SELECT * FROM requests WHERE id = ? AND status = 'new'").bind(id).first();
    if (!rq) return json({ error: 'This request was already handled.' }, 404);
    if (act === 'reject') {
      await db.prepare("UPDATE requests SET status = 'rejected', done_by = ?, done_at = ? WHERE id = ?").bind(me.email, now, id).run();
      await log(db, me.email, 'request-rejected', rq.email, request);
      return json({ ok: true });
    }
    if (act !== 'approve') return json({ error: 'Unknown action.' }, 400);
    const role = String(b.role || 'viewer');
    if (!['viewer', 'editor'].includes(role)) return json({ error: 'Choose Viewer or Editor.' }, 400);
    const ex = await db.prepare('SELECT email FROM users WHERE email = ?').bind(rq.email).first();
    if (ex) {
      await db.prepare("UPDATE requests SET status = 'approved', done_by = ?, done_at = ? WHERE id = ?").bind(me.email, now, id).run();
      return json({ error: rq.email + ' already has an account. Use Reset password if they need a new one.' }, 409);
    }
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
    const pw = [...crypto.getRandomValues(new Uint8Array(10))].map(x => chars[x % chars.length]).join('');
    const salt = randHex(16);
    await db.batch([
      db.prepare('INSERT INTO users(email,name,role,pw,salt,blocked,created) VALUES(?,?,?,?,?,0,?)').bind(rq.email, rq.name, role, await hashPw(pw, salt), salt, now),
      db.prepare("UPDATE requests SET status = 'approved', done_by = ?, done_at = ? WHERE id = ?").bind(me.email, now, id)
    ]);
    await log(db, me.email, 'user-added', `${rq.email} as ${role} (from request)`, request);
    return json({ ok: true, email: rq.email, name: rq.name, role, password: pw });
  }

  if (a === '/block' && m === 'POST') {
    const email = clean(b.email), blocked = b.blocked ? 1 : 0;
    if (email === me.email) return json({ error: 'You cannot block yourself.' }, 400);
    await db.prepare('UPDATE users SET blocked = ? WHERE email = ?').bind(blocked, email).run();
    if (blocked) await db.prepare('UPDATE sessions SET revoked = 1 WHERE email = ?').bind(email).run();
    forget(); await log(db, me.email, blocked ? 'blocked' : 'unblocked', email, request);
    return json({ ok: true });
  }

  if (a === '/delete' && m === 'POST') {
    const email = clean(b.email);
    if (email === me.email) return json({ error: 'You cannot remove yourself.' }, 400);
    await db.batch([
      db.prepare('DELETE FROM users WHERE email = ?').bind(email),
      db.prepare('UPDATE sessions SET revoked = 1 WHERE email = ?').bind(email)
    ]);
    forget(); await log(db, me.email, 'user-removed', email, request);
    return json({ ok: true });
  }

  if (a === '/sessions' && m === 'GET') {
    const r = await db.prepare(`SELECT s.id, s.email, u.name, u.role, s.created, s.last_seen, s.ua, s.ip, s.country, s.last_page
      FROM sessions s LEFT JOIN users u ON u.email = s.email WHERE s.revoked = 0 AND s.exp > ? ORDER BY s.last_seen DESC LIMIT 500`).bind(now).all();
    return json({ now, sessions: r.results });
  }

  if (a === '/revoke' && m === 'POST') {
    if (b.email) await db.prepare('UPDATE sessions SET revoked = 1 WHERE email = ?').bind(clean(b.email)).run();
    else await db.prepare('UPDATE sessions SET revoked = 1 WHERE id = ?').bind(String(b.id || '')).run();
    forget(); await log(db, me.email, 'signed-out', b.email ? clean(b.email) : 'one device', request);
    return json({ ok: true });
  }

  if (a === '/logs' && m === 'GET') {
    const q = new URL(request.url).searchParams;
    const email = clean(q.get('email')), ev = q.get('event') || '';
    const lim = Math.min(2000, Math.max(50, +q.get('limit') || 500));
    let sql = 'SELECT at, email, event, detail, ua, ip, country FROM logs WHERE 1=1', args = [];
    if (email) { sql += ' AND email = ?'; args.push(email); }
    if (ev) { sql += ' AND event = ?'; args.push(ev); }
    sql += ' ORDER BY at DESC LIMIT ?'; args.push(lim);
    const r = await db.prepare(sql).bind(...args).all();
    return json({ logs: r.results });
  }

  return json({ error: 'Not found' }, 404);
}
