/* Atualização de transição: retira o service worker antigo da raiz.
 * A aplicação AgenZap continua instalável a partir de /agenzap/.
 * Sem acesso a localStorage ou dados dos usuários.
 */
self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    await caches.delete('compass-wa-v1');
    await self.registration.unregister();
    const windows = await self.clients.matchAll({type: 'window', includeUncontrolled: true});
    for (const client of windows) {
      const url = new URL(client.url);
      if (url.origin === self.location.origin && url.pathname === '/') {
        await client.navigate(url.href);
      }
    }
  })());
});
