"use client";

import { useEffect, useRef } from "react";
import { isDev } from "@/lib/env";
import {
  CURRENT_SYSTEM_VERSION,
  SYSTEM_BUILD_TIMESTAMP,
  SYSTEM_BUILD_FORMATTED,
} from "@/lib/version/systemVersionMeta";
import {
  subscribeToSystemControl,
  DEFAULT_SYSTEM_CONTROL_STATE,
  SystemControlState,
} from "@/lib/version/systemControlService";
import {
  loadFromStorage,
  saveToStorage,
  STORAGE_KEYS,
} from "@/lib/storage/localStorageSync";

// Marca de tiempo de arranque de la instancia actual en el cliente
const APP_BOOT_TIMESTAMP = Date.now();

// Clave y tiempos para el disyuntor (Circuit Breaker) en sessionStorage
const RELOAD_GUARD_KEY = "vessel_pwa_reload_guard";
const RELOAD_COOLDOWN_MS = 15000; // Mínimo 15s entre recargas automáticas
const RELOAD_WINDOW_MS = 60000; // Ventana deslizante de 1 minuto
const MAX_RELOADS_PER_MINUTE = 3;
const VERSION_POLL_INTERVAL_MS = 3 * 60 * 1000; // 3 minutos en primer plano
const CACHE_BUST_PARAM = "_vessel_v";

interface ReloadGuardRecord {
  timestamp: number;
  reason: string;
  count: number;
}

const CHUNK_LOAD_ERROR_PATTERNS = [
  /failed to fetch dynamically imported module/i,
  /importing a module script failed/i,
  /chunkloaderror/i,
  /loading chunk [\w-]+ failed/i,
  /loading css chunk [\w-]+ failed/i,
  /unable to preload css/i,
];

/**
 * Detecta errores de módulos/chunks obsoletos tras un despliegue nuevo en producción.
 */
export const isChunkLoadErrorMessage = (message: string): boolean => {
  if (!message) return false;
  return CHUNK_LOAD_ERROR_PATTERNS.some((pattern) => pattern.test(message));
};

/**
 * Construye una URL con query param cache-buster preservando ruta y hash.
 */
export const buildCacheBustedUrl = (currentHref: string, versionTag: string): string => {
  try {
    const url = new URL(currentHref);
    url.searchParams.set(CACHE_BUST_PARAM, versionTag);
    return url.toString();
  } catch {
    return currentHref;
  }
};

/**
 * Elimina el parámetro temporal _vessel_v de la barra de direcciones tras recargar.
 */
export const stripCacheBusterFromUrl = (): void => {
  if (typeof window === "undefined") return;
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.has(CACHE_BUST_PARAM)) {
      url.searchParams.delete(CACHE_BUST_PARAM);
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    }
  } catch {}
};

/**
 * Purga exclusivamente CacheStorage del navegador sin tocar localStorage ni IndexedDB de Firebase Auth.
 */
export const purgeBrowserCacheStorage = async (): Promise<void> => {
  if (typeof window === "undefined" || !("caches" in window)) return;
  try {
    const keys = await caches.keys();
    await Promise.all(keys.map((key) => caches.delete(key)));
  } catch (err) {
    console.warn("[VESSEL PWA] Error purgando CacheStorage:", err);
  }
};

/**
 * Determina si el entorno actual es de desarrollo local.
 * En desarrollo, el Service Worker y el auto-reload deben estar desactivados
 * para no romper Fast Refresh ni generar bucles de recarga.
 */
export const isDevEnvironment = (): boolean => {
  if (typeof window === "undefined") return false;
  const host = window.location.hostname;
  return (
    isDev() ||
    host === "localhost" ||
    host === "127.0.0.1" ||
    host.endsWith(".local")
  );
};

/**
 * Disyuntor (Circuit Breaker) contra bucles infinitos de recarga.
 * Impide que un cliente recargue más de una vez en 15s o más de 3 veces en una ventana de 60s.
 * Al vencer la ventana de 60s reinicia el contador para permitir futuras actualizaciones.
 */
export const canTriggerReload = (reason: string): boolean => {
  if (typeof window === "undefined") return false;
  try {
    const raw = sessionStorage.getItem(RELOAD_GUARD_KEY);
    const now = Date.now();

    if (raw) {
      const record: ReloadGuardRecord = JSON.parse(raw);
      const elapsed = now - record.timestamp;

      // Si intentó recargar hace menos de 15 segundos: BLOQUEAR
      if (elapsed < RELOAD_COOLDOWN_MS) {
        console.warn(
          `[VESSEL PWA] Disyuntor activado: recarga cancelada para prevenir bucle. (Última recarga hace ${Math.round(
            elapsed / 1000
          )}s por "${record.reason}").`
        );
        return false;
      }

      // Si hubo demasiadas recargas dentro de la ventana de 60s: BLOQUEAR
      if (elapsed < RELOAD_WINDOW_MS && record.count >= MAX_RELOADS_PER_MINUTE) {
        console.error(
          `[VESSEL PWA] Disyuntor de emergencia activado: >${MAX_RELOADS_PER_MINUTE} recargas en menos de un minuto. Cancelando recargas automáticas.`
        );
        return false;
      }

      const nextCount = elapsed >= RELOAD_WINDOW_MS ? 1 : record.count + 1;
      const updatedRecord: ReloadGuardRecord = {
        timestamp: now,
        reason,
        count: nextCount,
      };
      sessionStorage.setItem(RELOAD_GUARD_KEY, JSON.stringify(updatedRecord));
    } else {
      const newRecord: ReloadGuardRecord = {
        timestamp: now,
        reason,
        count: 1,
      };
      sessionStorage.setItem(RELOAD_GUARD_KEY, JSON.stringify(newRecord));
    }
    return true;
  } catch {
    return true;
  }
};

function getClientCommitSha(): string {
  try {
    return (import.meta.env?.VITE_VERCEL_COMMIT_SHA || "").trim();
  } catch {
    return "";
  }
}

export const PwaRegister: React.FC = () => {
  const isRefreshingRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    stripCacheBusterFromUrl();

    // Si estamos en entorno de desarrollo local, limpiar service workers huérfanos y abortar
    if (isDevEnvironment()) {
      console.info(
        `[VESSEL PWA] Entorno local detectado (${window.location.hostname}). Service Worker y recarga automática desactivados para no interferir con Fast Refresh.`
      );
      if ("serviceWorker" in navigator) {
        navigator.serviceWorker.getRegistrations().then((registrations) => {
          for (const reg of registrations) {
            reg.unregister().catch(() => {});
          }
        });
      }
      return;
    }

    let swRegistrationRef: ServiceWorkerRegistration | null = null;
    let swUpdateIntervalId: ReturnType<typeof setInterval> | null = null;
    let loadHandler: (() => void) | null = null;

    const executeHardNavigation = (targetTag?: string) => {
      const tag = targetTag || String(Date.now());
      setTimeout(() => {
        try {
          const bustedUrl = buildCacheBustedUrl(window.location.href, tag);
          if (bustedUrl !== window.location.href) {
            window.location.replace(bustedUrl);
            return;
          }
        } catch {}
        window.location.reload();
      }, 100);
    };

    const purgeCachesAndReload = async (reason: string, targetTag?: string) => {
      if (isRefreshingRef.current) return;
      if (!canTriggerReload(reason)) return;

      isRefreshingRef.current = true;
      console.info(`[VESSEL PWA] Forzando recarga de última versión (${reason}). Purgando cachés...`);

      // Sincronizar localStorage de control de versión sin tocar la sesión de Firebase Auth
      try {
        const currentControl = loadFromStorage<SystemControlState>(
          STORAGE_KEYS.SYSTEM_CONTROL,
          DEFAULT_SYSTEM_CONTROL_STATE
        );
        saveToStorage(STORAGE_KEYS.SYSTEM_CONTROL, {
          ...currentControl,
          currentVersion: CURRENT_SYSTEM_VERSION,
          buildReleaseDate: SYSTEM_BUILD_TIMESTAMP,
          formattedDate: SYSTEM_BUILD_FORMATTED,
        });
      } catch (err) {
        console.warn("[VESSEL PWA] Error sincronizando localStorage antes de recarga:", err);
      }

      await purgeBrowserCacheStorage();

      if ("serviceWorker" in navigator) {
        try {
          if (navigator.serviceWorker.controller) {
            navigator.serviceWorker.controller.postMessage({
              type: "VESSEL_CLEAR_CACHE_AND_RELOAD",
            });
          }
          await swRegistrationRef?.update().catch(() => {});
        } catch {}
      }

      executeHardNavigation(targetTag);
    };

    // Consulta activa de versión mediante el endpoint /api/system/version
    const checkVersionViaApi = async () => {
      if (isRefreshingRef.current) return;
      if (typeof navigator !== "undefined" && navigator.onLine === false) return;

      try {
        const res = await fetch(`/api/system/version?_t=${Date.now()}`, {
          cache: "no-store",
          headers: {
            "Cache-Control": "no-cache, no-store, must-revalidate",
            Pragma: "no-cache",
          },
        });
        if (res.ok) {
          const data = await res.json();
          const targetTag = String(data.version || data.commitSha || Date.now());
          const clientCommitSha = getClientCommitSha();

          // 1. Si la versión del servidor es diferente a la compilada en el cliente
          if (data.version && data.version !== CURRENT_SYSTEM_VERSION) {
            console.log(
              `[VESSEL PWA] Nueva versión detectada en servidor: ${data.version} (local: ${CURRENT_SYSTEM_VERSION})`
            );
            await purgeCachesAndReload(`Versión ${data.version} disponible en servidor`, targetTag);
            return;
          }
          // 2. Si la marca de compilación del servidor es más reciente
          if (data.buildTimestamp && data.buildTimestamp !== SYSTEM_BUILD_TIMESTAMP) {
            console.log(
              `[VESSEL PWA] Nueva compilación detectada en servidor: ${data.buildTimestamp} (local: ${SYSTEM_BUILD_TIMESTAMP})`
            );
            await purgeCachesAndReload(`Nueva build ${data.buildTimestamp} disponible`, targetTag);
            return;
          }
          // 3. Si el commit SHA desplegado en Vercel cambió respecto al bundle del cliente
          if (data.commitSha && clientCommitSha && data.commitSha !== clientCommitSha) {
            console.log(
              `[VESSEL PWA] Nuevo despliegue detectado en servidor: ${data.commitSha} (local: ${clientCommitSha})`
            );
            await purgeCachesAndReload(`Nuevo deploy ${data.commitSha}`, targetTag);
            return;
          }
          // 4. Si el administrador disparó un forzado de recarga después de que este cliente abrió la app
          if (
            data.forceReloadTimestamp &&
            data.forceReloadTimestamp > APP_BOOT_TIMESTAMP
          ) {
            console.log(
              `[VESSEL PWA] Señal remota de recarga forzada detectada (TS: ${data.forceReloadTimestamp})`
            );
            await purgeCachesAndReload("Comando remoto de Admin", targetTag);
            return;
          }
        }
      } catch {
        // En offline o errores transitorios no interrumpir
      }
    };

    // 1. Suscripción en tiempo real a señales de administración maestra (Firestore / eventos)
    const unsubControl = subscribeToSystemControl((state) => {
      if (
        state.forceReloadTimestamp &&
        state.forceReloadTimestamp > APP_BOOT_TIMESTAMP
      ) {
        void purgeCachesAndReload("Control Maestro: Forzar Recarga", state.currentVersion);
      }
    });

    // 2. Verificación de versión inmediata al montar y sondeo periódico en primer plano
    void checkVersionViaApi();
    const versionPollIntervalId = setInterval(() => {
      if (document.visibilityState === "visible") {
        void checkVersionViaApi();
      }
    }, VERSION_POLL_INTERVAL_MS);

    // 3. Manejo de Safari en iOS: Restauración desde Back-Forward Cache (bfcache)
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        console.log("[VESSEL PWA] Página restaurada desde bfcache en iOS Safari. Verificando última versión...");
        void checkVersionViaApi();
      }
    };
    window.addEventListener("pageshow", handlePageShow);

    // 4. Manejo de reanudación móvil: cuando el usuario desbloquea o vuelve al navegador
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void checkVersionViaApi();
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    // 5. Manejo de foco en ventana y reconexión a Internet
    const handleFocus = () => {
      void checkVersionViaApi();
    };
    const handleOnline = () => {
      void checkVersionViaApi();
    };
    window.addEventListener("focus", handleFocus);
    window.addEventListener("online", handleOnline);

    // 6. Auto-recuperación si Vite o un import dinámico falla por chunk viejo tras despliegue
    const handleVitePreloadError = (event: Event) => {
      event.preventDefault();
      void purgeCachesAndReload("Vite preload chunk obsoleto");
    };
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      const reason = event.reason;
      const msg =
        typeof reason === "string"
          ? reason
          : reason instanceof Error
          ? reason.message
          : typeof reason === "object" && reason !== null && "message" in reason
          ? String((reason as { message: unknown }).message)
          : "";
      if (isChunkLoadErrorMessage(msg)) {
        void purgeCachesAndReload("Dynamic import chunk mismatch");
      }
    };
    window.addEventListener("vite:preloadError", handleVitePreloadError);
    window.addEventListener("unhandledrejection", handleUnhandledRejection);

    // 7. Registro y ciclo de vida de Service Worker (Sólo en Producción)
    let cleanupSW = () => {};

    if ("serviceWorker" in navigator) {
      const handleControllerChange = () => {
        if (!isRefreshingRef.current && canTriggerReload("Service Worker controller change")) {
          isRefreshingRef.current = true;
          executeHardNavigation();
        }
      };

      const handleServiceWorkerMessage = (event: MessageEvent) => {
        if (!event.data) return;
        if (
          event.data.type === "VESSEL_CHUNK_RELOAD_REQUIRED" ||
          event.data.type === "VESSEL_FORCE_RELOAD_EXECUTED"
        ) {
          void purgeCachesAndReload("Mensaje de Service Worker");
        } else if (event.data.type === "VESSEL_SW_ACTIVATED") {
          void checkVersionViaApi();
        }
      };

      navigator.serviceWorker.addEventListener("controllerchange", handleControllerChange);
      navigator.serviceWorker.addEventListener("message", handleServiceWorkerMessage);

      const registerSW = async () => {
        try {
          const registration = await navigator.serviceWorker.register("/sw.js", {
            updateViaCache: "none",
          });
          swRegistrationRef = registration;
          registration.update().catch(() => {});

          if (registration.waiting) {
            registration.waiting.postMessage({ type: "SKIP_WAITING" });
          }

          registration.addEventListener("updatefound", () => {
            const newWorker = registration.installing;
            if (newWorker) {
              newWorker.addEventListener("statechange", () => {
                if (newWorker.state === "installed" && navigator.serviceWorker.controller) {
                  newWorker.postMessage({ type: "SKIP_WAITING" });
                }
              });
            }
          });

          // Chequeo periódico del Service Worker cada 5 minutos
          swUpdateIntervalId = setInterval(() => {
            registration.update().catch(() => {});
          }, 5 * 60 * 1000);
        } catch (error) {
          console.warn("[VESSEL PWA] Error registrando Service Worker:", error);
        }
      };

      if (document.readyState === "complete") {
        void registerSW();
      } else {
        loadHandler = () => {
          void registerSW();
        };
        window.addEventListener("load", loadHandler);
      }

      cleanupSW = () => {
        if (loadHandler) {
          window.removeEventListener("load", loadHandler);
        }
        if (swUpdateIntervalId) {
          clearInterval(swUpdateIntervalId);
        }
        navigator.serviceWorker.removeEventListener("controllerchange", handleControllerChange);
        navigator.serviceWorker.removeEventListener("message", handleServiceWorkerMessage);
      };
    }

    return () => {
      unsubControl();
      clearInterval(versionPollIntervalId);
      window.removeEventListener("pageshow", handlePageShow);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("vite:preloadError", handleVitePreloadError);
      window.removeEventListener("unhandledrejection", handleUnhandledRejection);
      cleanupSW();
    };
  }, []);

  return null;
};
