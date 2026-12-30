// Abre la app sin señal: red primero (así siempre ves la última versión) y, si no hay o tarda, la copia guardada.
const PREFIX = 'wishlist-';
const CACHE = PREFIX + 'v1';

self.addEventListener('install', event => {
    event.waitUntil((async () => {
        const cache = await caches.open(CACHE);
        await cache.add(new Request('./', { cache: 'reload' }));
        await self.skipWaiting();
    })());
});

self.addEventListener('activate', event => {
    event.waitUntil((async () => {
        // El dominio lo comparten varias apps: solo se borran los cachés viejos de esta.
        const keys = await caches.keys();
        await Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)));
        await self.clients.claim();
    })());
});

self.addEventListener('fetch', event => {
    if (event.request.mode !== 'navigate') return;
    event.respondWith((async () => {
        const cache = await caches.open(CACHE);
        try {
            const res = await fetch('./', { cache: 'no-cache', signal: AbortSignal.timeout(4000) });
            if (res.ok) await cache.put('./', res.clone());
            return res;
        } catch (e) {
            return (await cache.match('./')) || Response.error();
        }
    })());
});
