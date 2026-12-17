/* SQ Hues Tools app helper.
   Pages open at once: a page you have (or that warm.js fetched in the background) is shown straight away from the copy
   saved on this device, and at the same time the site is asked whether the page changed; a changed page is saved for next time.
   warm.js asks for a refresh of every page every 10 minutes, so the saved copies stay current.
   The figures are not affected: each report checks the site for new data itself.
   Never touched: the login page, the admin page, data calls (/api/) and other sites (GitHub, CDNs).
   A page you never opened, with no saved copy, comes from the network as usual; with no connection an offline note is shown. */
const CACHE = 'sqhues-pages-v3';
self.addEventListener('install', () => { self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
/* one saved copy per page, whatever comes after "?" (the pages read that themselves): /foc.html and /foc share it */
function key(u) {
  let p = u.pathname.replace(/\.html$/, '');
  if (p === '/index') p = '/';
  return u.origin + p;
}
const isPage = u => /^\/(?:[\w-]+(?:\.html)?)?$/.test(u.pathname) && !/^\/(login|admin)\b/.test(u.pathname);
async function refresh(k) {
  try {
    const res = await fetch(k, { credentials: 'same-origin', cache: 'no-cache' });
    const c = await caches.open(CACHE);
    if (res.redirected && /\/login/.test(res.url)) {           /* signed out: drop the copy, send open pages to the login */
      await c.delete(k);
      (await self.clients.matchAll({ type: 'window' })).forEach(w => w.postMessage({ sq: 'relogin' }));
      return;
    }
    if (res.ok && !res.redirected && (res.headers.get('Content-Type') || '').includes('text/html')) await c.put(k, res);
  } catch (e) {}
}
self.addEventListener('message', e => {
  const d = e.data || {};
  if (Array.isArray(d.warm)) e.waitUntil(d.warm.reduce((p, path) => p.then(() => refresh(self.location.origin + path)), Promise.resolve()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  if (r.mode === 'navigate' && isPage(u)) {
    e.respondWith((async () => {
      const k = key(u), c = await caches.open(CACHE), hit = await c.match(k);
      if (hit) { e.waitUntil(refresh(k)); return hit; }           /* at once; checked for changes in the background */
      try {
        const res = await fetch(r);
        if (res.ok && !res.redirected && res.type === 'basic') { const cp = res.clone(); e.waitUntil(c.put(k, cp)); }
        return res;
      } catch (err) {
        return new Response('<h3 style="font-family:sans-serif;color:#664356">You are offline. Connect to the internet and try again.</h3>', { headers: { 'Content-Type': 'text/html' } });
      }
    })());
    return;
  }
  if (/^\/(login|admin)\b/.test(u.pathname)) return;
  /* other files of this site (scripts, pictures): the network first, the saved copy only when offline */
  e.respondWith(fetch(r).then(res => {
    if (res.ok && res.type === 'basic' && !res.redirected) { const cp = res.clone(); caches.open(CACHE).then(x => x.put(r, cp)); }
    return res;
  }).catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || Response.error())));
});
