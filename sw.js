/* SQ Hues Tools app helper.
   Always asks the network first, so figures are never out of date.
   A saved copy of each page is used only when there is no connection.
   Requests to other sites (GitHub data, CDNs) are not touched. */
const CACHE = 'sqhues-pages-v2';
self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  const u = new URL(r.url);
  /* only this site's own pages; never the login, the admin page or data calls */
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/') || /^\/(login|admin)/.test(u.pathname)) return;
  e.respondWith(
    fetch(r).then(res => {
      if (res.ok && res.type === 'basic' && !res.redirected) { const c = res.clone(); caches.open(CACHE).then(x => x.put(r, c)); }
      return res;
    }).catch(() => caches.match(r, { ignoreSearch: true })
      .then(m => m || new Response('<h3 style="font-family:sans-serif;color:#664356">You are offline. Connect to the internet and try again.</h3>', { headers: { 'Content-Type': 'text/html' } })))
  );
});
