/* Runs before every page, file and API call on the site.
   Nobody gets past it without logging in; blocked people are sent back to the login page. */
import { init, getSession, json } from './_core.js';

/* open without logging in: the login page itself and what an installed app needs to show its icon */
const PUBLIC = /^\/(login(\.html)?|api\/login|api\/request-access|manifest\.webmanifest|sw\.js|icon-[\w-]+\.png|apple-touch-icon\.png|q-mark\.png|particles\.js|favicon\.ico)$/;

/* change V to make every browser download every page again */
const V = '1';
function hash(t) { let h = 5381; for (let i = 0; i < t.length; i++) h = (h * 33 + t.charCodeAt(i)) >>> 0; return h.toString(36); }

export async function onRequest(ctx) {
  const { request, env } = ctx;
  const url = new URL(request.url);
  const p = url.pathname;

  if (!env.DB) return new Response('Setup needed: connect the D1 database to this project with the variable name DB.', { status: 500 });
  await init(env.DB);

  if (PUBLIC.test(p)) return ctx.next();

  const s = await getSession(request, env);
  if (!s || s.blocked) {
    if (p.startsWith('/api/')) return json({ error: s ? 'blocked' : 'login' }, 401);
    const next = encodeURIComponent(p + url.search);
    return Response.redirect(new URL(`/login?next=${next}${s ? '&m=blocked' : ''}`, url).href, 302);
  }
  ctx.data.user = s;

  /* source code of the login system and repo housekeeping files are not served */
  if (/^\/(functions\/|\.git|readme)/i.test(p)) return new Response('Not found', { status: 404 });
  if (/^\/admin(\.html)?$/.test(p) && s.role !== 'admin') return Response.redirect(new URL('/', url).href, 302);

  /* remember when this person was last active, and which page */
  const now = Date.now();
  const isPage = !p.startsWith('/api/') && (p === '/' || /\.html$/.test(p) || !/\.[a-z0-9]+$/i.test(p));
  if (isPage || now - (s.last_seen || 0) > 120000) {
    ctx.waitUntil(env.DB.prepare('UPDATE sessions SET last_seen = ?, last_page = COALESCE(?, last_page) WHERE id = ?')
      .bind(now, isPage ? (p === '/' ? '/index' : p.replace(/\.html$/, '')) : null, s.id).run());
  }

  /* pages: ask the file store without the browser's tag, so the page always gets this person's details added */
  /* only for page views (GET): copying a request that has a body (a save) would use the body up */
  let res;
  if (isPage && request.method === 'GET') {
    const plain = new Request(request.url, { method: 'GET', headers: request.headers });
    plain.headers.delete('If-None-Match'); plain.headers.delete('If-Modified-Since');
    res = await ctx.next(plain);
  } else res = await ctx.next();
  if (!(res.headers.get('Content-Type') || '').includes('text/html')) return res;

  /* every page learns who is logged in, and loads the small helper that saves through the site */
  const who = JSON.stringify({ email: s.email, name: s.name || '', role: s.role }).replace(/</g, '\\u003c');
  /* a page the browser already has (same file, same person) is not sent again: saves 50–650 KB per visit */
  const base = res.headers.get('ETag');
  const tag = base && res.status === 200 ? 'W/"' + base.replace(/^W\//, '').replace(/"/g, '') + '-' + hash(who + V) + '"' : null;
  if (tag && (request.headers.get('If-None-Match') || '').split(/\s*,\s*/).includes(tag))
    return new Response(null, { status: 304, headers: { ETag: tag, 'Cache-Control': 'private, no-cache' } });
  /* every page also gets the phone fixes, and a phone-size setting if the page has none */
  let hasViewport = false;
  const out = new HTMLRewriter()
    .on('meta[name="viewport"]', { element() { hasViewport = true; } })
    .on('head', {
      element(e) {
        e.prepend(`<script>window.SQ_USER=${who}</script><script src="/auth.js"></script>`, { html: true });
        e.onEndTag(end => {
          end.before(`${hasViewport ? '' : '<meta name="viewport" content="width=device-width, initial-scale=1">'}<link rel="stylesheet" href="/mobile.css">`, { html: true });
        });
      }
    }).transform(res);
  const r = new Response(out.body, out);
  /* pages are always fresh; a saved file read by its commit id may stay in the browser */
  const keep = p.startsWith('/api/') && /immutable/.test(res.headers.get('Cache-Control') || '');
  r.headers.set('Cache-Control', keep ? 'private, max-age=31536000, immutable' : tag ? 'private, no-cache' : 'private, no-store');
  if (tag) r.headers.set('ETag', tag);
  return r;
}
