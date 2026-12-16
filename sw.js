const CACHE = "bchqs-doson-public-v1";

const ASSETS = [
    "index.html",
    "manifest.json",
    "background.webp",
    "logo.png",
    "chinhsach.webp",
    "lichhen.webp",
    "tutuong.webp",
    "gopy.webp",
    "icon-192.png",
    "icon-512.png"
];

/* CÀI ĐẶT SERVICE WORKER */

self.addEventListener("install", event => {
    event.waitUntil(
        (async () => {
            const cache = await caches.open(CACHE);

            await Promise.allSettled(
                ASSETS.map(file =>
                    cache.add(
                        new URL(file, self.registration.scope)
                    )
                )
            );

            await self.skipWaiting();
        })()
    );
});

/* XÓA CACHE PHIÊN BẢN CŨ */

self.addEventListener("activate", event => {
    event.waitUntil(
        (async () => {
            const keys = await caches.keys();

            for (const key of keys) {
                if (
                    key.startsWith("bchqs-doson-public-") &&
                    key !== CACHE
                ) {
                    await caches.delete(key);
                }
            }

            await self.clients.claim();
        })()
    );
});

/* ƯU TIÊN TẢI PHIÊN BẢN MỚI TỪ INTERNET */

self.addEventListener("fetch", event => {

    if (event.request.method !== "GET") return;

    const scope = self.registration.scope;
    const url = event.request.url;

    const key = url === scope
        ? new URL("index.html", scope).href
        : url;

    const allowed = ASSETS.some(file =>
        new URL(file, scope).href === key
    );

    if (!allowed) return;

    event.respondWith(
        (async () => {

            const cache = await caches.open(CACHE);

            try {

                const response = await fetch(event.request);

                if (response.ok) {
                    await cache.put(key, response.clone());
                }

                return response;

            } catch {

                return await cache.match(key) ||
                    new Response(
                        "Không có kết nối Internet",
                        { status: 503 }
                    );

            }

        })()
    );

});
