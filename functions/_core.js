/* SQ Hues Fabric Planning: shared login code (runs on Cloudflare, never in the browser). */

export const OWNER = 'rakibislamra-design';
export const REPO = 'sq-hues-tools';
/* branches that hold the site code: nobody can change these from the website */
export const PROTECTED = ['main', 'master', 'gh-pages'];
export const ROLES = ['viewer', 'editor', 'admin'];
export const COOKIE = 'sq_s';
export const SESSION_DAYS = 30;
const ITER = 20000;

export const ghApi = env => (env.GH_API || 'https://api.github.com').replace(/\/$/, '');

export const json = (obj, status = 200, headers = {}) =>
  new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers } });

/* ---------- database ---------- */
const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS users(email TEXT PRIMARY KEY, name TEXT, role TEXT NOT NULL DEFAULT 'viewer', pw TEXT, salt TEXT, blocked INTEGER NOT NULL DEFAULT 0, created INTEGER, last_login INTEGER)`,
  `CREATE TABLE IF NOT EXISTS sessions(id TEXT PRIMARY KEY, email TEXT NOT NULL, created INTEGER, last_seen INTEGER, exp INTEGER, ua TEXT, ip TEXT, country TEXT, last_page TEXT, revoked INTEGER NOT NULL DEFAULT 0)`,
  `CREATE TABLE IF NOT EXISTS logs(id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER, email TEXT, event TEXT, detail TEXT, ua TEXT, ip TEXT, country TEXT)`,
  `CREATE TABLE IF NOT EXISTS requests(id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER, name TEXT, email TEXT, need TEXT, status TEXT NOT NULL DEFAULT 'new', ip TEXT, ua TEXT, done_by TEXT, done_at INTEGER)`,
  `CREATE INDEX IF NOT EXISTS req_status ON requests(status, at)`,
  `CREATE INDEX IF NOT EXISTS logs_at ON logs(at)`,
  `CREATE INDEX IF NOT EXISTS logs_email ON logs(email, event, at)`,
  `CREATE INDEX IF NOT EXISTS sess_email ON sessions(email)`
];
let ready = false;
export async function init(db) {
  if (ready) return;
  await db.batch(SCHEMA.map(s => db.prepare(s)));
  ready = true;
}

/* ---------- crypto ---------- */
const enc = new TextEncoder();
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
export const randHex = n => hex(crypto.getRandomValues(new Uint8Array(n)));
export const sha256 = async t => hex(await crypto.subtle.digest('SHA-256', enc.encode(t)));
export async function hashPw(pw, salt) {
  const k = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: ITER }, k, 256));
}
export function same(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

/* ---------- request details ---------- */
export function meta(request) {
  return {
    ua: (request.headers.get('User-Agent') || '').slice(0, 300),
    ip: request.headers.get('CF-Connecting-IP') || request.headers.get('X-Forwarded-For') || '',
    country: (request.cf && request.cf.country) || ''
  };
}
export function log(db, email, event, detail, request) {
  const m = request ? meta(request) : { ua: '', ip: '', country: '' };
  return db.prepare('INSERT INTO logs(at,email,event,detail,ua,ip,country) VALUES(?,?,?,?,?,?,?)')
    .bind(Date.now(), email || '', event, detail || '', m.ua, m.ip, m.country).run();
}
export function cookieOf(request, name = COOKIE) {
  const c = request.headers.get('Cookie') || '';
  const m = c.match(new RegExp('(?:^|;\\s*)' + name + '=([^;]+)'));
  return m ? m[1] : '';
}
/* remember = stay logged in for SESSION_DAYS; otherwise the browser forgets the login when it closes */
export const setCookie = (token, secure, remember = true) =>
  `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax${remember ? `; Max-Age=${SESSION_DAYS * 86400}` : ''}${secure ? '; Secure' : ''}`;
export const clearCookie = secure => `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure ? '; Secure' : ''}`;

/* the logged-in person for this request, or null */
/* a save makes several calls in a row: remember each login for 2 minutes so only the first call checks the database */
const CACHE = new Map(), CACHE_MS = 120000;
export const forget = () => CACHE.clear();
export async function getSession(request, env) {
  const token = cookieOf(request);
  if (!token || !/^[0-9a-f]{64}$/.test(token)) return null;
  const id = await sha256(token);
  const hit = CACHE.get(id);
  if (hit && Date.now() - hit.t < CACHE_MS) return hit.s;
  const s = await env.DB.prepare(
    `SELECT s.id, s.email, s.last_seen, u.name, u.role, u.blocked FROM sessions s JOIN users u ON u.email = s.email
     WHERE s.id = ? AND s.revoked = 0 AND s.exp > ?`).bind(id, Date.now()).first();
  const out = !s ? null : s.blocked ? { blocked: true, email: s.email } : s;
  if (out && !out.blocked) { if (CACHE.size > 500) CACHE.clear(); CACHE.set(id, { s: out, t: Date.now() }); }
  return out;
}

export async function newSession(env, request, email, remember = true) {
  const token = randHex(32), id = await sha256(token), now = Date.now(), m = meta(request);
  const life = remember ? SESSION_DAYS * 86400e3 : 12 * 3600e3;
  await env.DB.prepare('INSERT INTO sessions(id,email,created,last_seen,exp,ua,ip,country,last_page) VALUES(?,?,?,?,?,?,?,?,?)')
    .bind(id, email, now, now, now + life, m.ua, m.ip, m.country, '').run();
  return token;
}
