const CACHE_NAME = "world-clock-pwa-v11";
const APP_SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest?v=11",
  "./icon.svg?v=11"
];

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(APP_SHELL);
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter((key) => key.startsWith("world-clock-pwa-") && key !== CACHE_NAME)
      .map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  // HTML・アイコン・マニフェストは常にネットワークを優先し、古い表示を避ける
  const isAppFile = request.mode === "navigate" ||
    /\/(index\.html|icon\.svg|manifest\.webmanifest|sw\.js)$/.test(url.pathname);

  if (isAppFile) {
    event.respondWith((async () => {
      try {
        const fresh = await fetch(new Request(request, { cache: "no-store" }));
        if (fresh.ok && request.mode !== "navigate") {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(request, fresh.clone());
        }
        return fresh;
      } catch (error) {
        return (await caches.match(request)) ||
          (request.mode === "navigate" ? await caches.match("./index.html") : null) ||
          Response.error();
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cached = await caches.match(request);
    if (cached) return cached;
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(CACHE_NAME);
      await cache.put(request, response.clone());
    }
    return response;
  })());
});
