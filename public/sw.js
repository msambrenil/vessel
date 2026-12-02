// VESSEL // Core Service Worker - Offline Shell, Guaranteed Latest Version & Tactical Caching
const VESSEL_VERSION = "v2.22.0-20261202-1246";
const CACHE_NAME = `vessel-shell-${VESSEL_VERSION}`;
const PRECACHE_ASSETS = [
  "/manifest.json",
  "/icon.svg"
];

// Instalación: precarga del shell táctico y omisión inmediata de espera
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(PRECACHE_ASSETS);
    }).then(() => self.skipWaiting())
  );
});

// Activación: limpieza exhaustiva de TODAS las cachés antiguas para garantizar última versión
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames
            .filter((name) => name !== CACHE_NAME)
            .map((name) => {
              console.log("[VESSEL SW] Purgando caché obsoleta:", name);
              return caches.delete(name);
            })
        );
      })
      .then(() => self.clients.claim())
      .then(async () => {
        const allClients = await self.clients.matchAll({
          includeUncontrolled: true,
          type: "window",
        });
        for (const client of allClients) {
          client.postMessage({
            type: "VESSEL_SW_ACTIVATED",
            version: VESSEL_VERSION,
          });
        }
      })
  );
});

// Intercepción de solicitudes: Red primero OBLIGATORIO para navegación, Respaldo de contingencia offline
self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Ignorar entorno local (dev server / HMR / CSS en caliente), Firebase / Google APIs o extensiones
  if (
    url.hostname === "localhost" ||
    url.hostname === "127.0.0.1" ||
    url.hostname.includes("firestore.googleapis.com") ||
    url.hostname.includes("identitytoolkit.googleapis.com") ||
    url.hostname.includes("firebasestorage.googleapis.com") ||
    url.pathname.startsWith("/api/system/version") ||
    url.pathname.startsWith("/api/admin/") ||
    url.protocol.startsWith("chrome-extension")
  ) {
    return;
  }

  // Navegación HTML (Páginas): Network-First con bypass total de caché para que NUNCA sirva HTML viejo
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request, {
        cache: "no-store",
      })
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const responseClone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put("/", responseClone));
          }
          return networkResponse;
        })
        .catch(async () => {
          // Contingencia: Solo si no hay conexión de red, devolver la copia en caché de respaldo
          const cache = await caches.open(CACHE_NAME);
          const cached = await cache.match("/");
          return cached || Response.error();
        })
    );
    return;
  }

  // Activos estáticos de Vite (/assets/*, imágenes, SVG): Stale-While-Revalidate con auto-reparación
  if (
    url.pathname.startsWith("/assets/") ||
    url.pathname.endsWith(".svg") ||
    url.pathname.endsWith(".ico") ||
    url.pathname.endsWith(".png")
  ) {
    const isCodeChunk = url.pathname.endsWith(".js") || url.pathname.endsWith(".css");
    const isBadChunkResponse = (networkResponse) => {
      if (!networkResponse || networkResponse.status >= 400) return true;
      if (isCodeChunk) {
        const contentType = (networkResponse.headers.get("content-type") || "").toLowerCase();
        if (contentType.includes("text/html")) return true;
      }
      return false;
    };
    const notifyReloadRequired = () => {
      self.clients.matchAll({ includeUncontrolled: true, type: "window" }).then((clients) => {
        clients.forEach((client) => {
          client.postMessage({ type: "VESSEL_CHUNK_RELOAD_REQUIRED" });
        });
      });
    };

    event.respondWith(
      caches.match(request).then((cachedResponse) => {
        if (cachedResponse) {
          fetch(request)
            .then((networkResponse) => {
              if (isBadChunkResponse(networkResponse)) {
                caches.open(CACHE_NAME).then((cache) => cache.delete(request));
                if (url.pathname.startsWith("/assets/")) {
                  notifyReloadRequired();
                }
                return;
              }
              if (networkResponse.status === 200) {
                caches.open(CACHE_NAME).then((cache) => cache.put(request, networkResponse));
              }
            })
            .catch(() => {});
          return cachedResponse;
        }

        return fetch(request).then((networkResponse) => {
          if (isBadChunkResponse(networkResponse)) {
            if (url.pathname.startsWith("/assets/")) {
              notifyReloadRequired();
            }
            return networkResponse;
          }
          if (networkResponse.status !== 200) {
            return networkResponse;
          }
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, responseToCache));
          return networkResponse;
        });
      })
    );
  }
});

// Escucha de mensajes desde la app (activación inmediata de nueva versión y descarte de espera)
self.addEventListener("message", (event) => {
  if (event.data) {
    if (event.data.type === "SKIP_WAITING") {
      self.skipWaiting();
    }
    if (
      event.data.type === "VESSEL_CLEAR_CACHE_AND_RELOAD" ||
      event.data.type === "VESSEL_FORCE_RELOAD"
    ) {
      event.waitUntil(
        caches
          .keys()
          .then((names) => Promise.all(names.map((name) => caches.delete(name))))
          .then(() => self.skipWaiting())
          .then(() => self.clients.matchAll({ includeUncontrolled: true, type: "window" }))
          .then((clients) => {
            clients.forEach((client) => {
              client.postMessage({ type: "VESSEL_FORCE_RELOAD_EXECUTED" });
            });
          })
      );
    }
  }
});

// Sincronización Periódica en Segundo Plano (Periodic Background Sync API)
// Modulada por el BatteryStateEngine de VESSEL
self.addEventListener("periodicsync", (event) => {
  if (event.tag === "vessel-geo-battery-sync") {
    event.waitUntil(
      (async () => {
        try {
          const allClients = await self.clients.matchAll({
            includeUncontrolled: true,
            type: "window",
          });
          for (const client of allClients) {
            client.postMessage({
              type: "VESSEL_PERIODIC_SYNC_TRIGGER",
              tag: event.tag,
              timestamp: Date.now(),
            });
          }
        } catch {
          // Fallback silencioso si no hay clientes o se cancela el ciclo
        }
      })()
    );
  }
});

// Sincronización en Segundo Plano de Disparo Único (One-Off Background Sync API)
self.addEventListener("sync", (event) => {
  if (event.tag === "vessel-sync-ping") {
    event.waitUntil(
      (async () => {
        try {
          const allClients = await self.clients.matchAll({
            includeUncontrolled: true,
            type: "window",
          });
          for (const client of allClients) {
            client.postMessage({
              type: "VESSEL_SYNC_PING",
              tag: event.tag,
              timestamp: Date.now(),
            });
          }
        } catch {
          // Fallback silencioso
        }
      })()
    );
  }
});
