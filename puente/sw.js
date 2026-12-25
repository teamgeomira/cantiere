// Guarda la app en el aparato para usarla sin conexión. La versión y la lista las pone empaqueta.py.
const V = 'c4053be153', APP = 'puente-app-' + V, AUDIO = 'puente-audio', LISTA = ["./", "estilo.css", "app.webmanifest", "audio/silencio.mp3", "datos/a1.json", "datos/a2.json", "datos/b1.json", "datos/b2.json", "datos/c1.json", "datos/cifras.json", "datos/gramatica.json", "datos/iconos.json", "datos/indice.json", "datos/pares.json", "fuentes/familjen-latin-ext.woff2", "fuentes/familjen-latin.woff2", "iconos/icono-180.png", "iconos/icono-192.png", "iconos/icono-32.png", "iconos/icono-512.png", "iconos/icono-mascara.png", "js/app.js", "js/audio.js", "js/datos.js", "js/estado.js", "js/fuera.js", "js/paginas.js", "js/planes.js", "js/puente.js", "js/sesion.js"];
self.addEventListener('install', (e) => e.waitUntil(caches.open(APP).then((c) => Promise.all(LISTA.map(async (u) => { const r = await fetch(new Request(u, { cache: 'reload' })); if (!r.ok) throw new Error(u); await c.put(u, r); })))));
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('puente-app-') && k !== APP) await caches.delete(k);
  try { const i = (await (await caches.match('datos/indice.json')).json()).audio, c = await caches.open(AUDIO); for (const r of await c.keys()) { const u = new URL(r.url), m = u.pathname.match(/audio\/(\w+)\/(\w+)\.mp3$/); if (m && i[m[1]]?.[m[2]]?.h !== u.searchParams.get('v')) await c.delete(r); } } catch { /* se limpia la próxima vez */ }
  await self.clients.claim();
})()));
self.addEventListener('message', (e) => { if (e.data === 'ya') self.skipWaiting(); });
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  if (/\/audio\/\w+\/\w+\.mp3$/.test(u.pathname)) { e.respondWith(caches.open(AUDIO).then(async (c) => { const h = await c.match(r.url); if (h) return h; const n = await fetch(r); if (n.status === 200) c.put(r.url, n.clone()); return n; })); return; }
  e.respondWith(caches.open(APP).then(async (c) => (await c.match(r.mode === 'navigate' ? './' : r, { ignoreSearch: true })) || fetch(r)));
});
