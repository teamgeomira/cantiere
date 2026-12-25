// Puente se ha mudado a /puente/. Este archivo retira la copia sin conexión de la dirección antigua; el progreso y los audios bajados se conservan.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  const v = self.registration.scope;
  for (const k of await caches.keys()) if (k.startsWith('puente-app-')) { const c = await caches.open(k); for (const r of await c.keys()) if (r.url.startsWith(v)) await c.delete(r); if (!(await c.keys()).length) await caches.delete(k); }
  await self.clients.claim(); await self.registration.unregister();
})()));
