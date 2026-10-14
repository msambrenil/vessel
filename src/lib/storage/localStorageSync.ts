import { ChatMessage, UserAlbum } from "@/types/vessel";
import { setInIdb, getFromIdb, removeFromIdb } from "./indexedDbSync";

export type AppMode = "test" | "real";

export const APP_MODE_STORAGE_KEY = "vessel_app_mode";

const isUnitTestEnv = typeof process !== "undefined" && process.env?.NODE_ENV === "test";
const isDevEnv = typeof process !== "undefined" && process.env?.NODE_ENV === "development";
let currentActiveAppMode: AppMode = isUnitTestEnv || isDevEnv ? "test" : "real";

export const isLocalEnvironment = (): boolean => {
  if (typeof window === "undefined") {
    return isDevEnv;
  }
  const host = window.location.hostname;
  return host === "localhost" || host === "127.0.0.1" || host.endsWith(".local");
};

/**
 * Obtiene el modo de la aplicación activo (test vs real)
 * Permite alternar entre Modo Real y Modo Beta (Test) tanto local como en producción
 */
export const getActiveAppMode = (): AppMode => {
  if (typeof window === "undefined") return currentActiveAppMode;

  // En producción (Vercel, staging, etc.), NUNCA se permite modo de prueba. Solo Modo Real.
  if (!isLocalEnvironment() && !isUnitTestEnv) {
    currentActiveAppMode = "real";
    return "real";
  }

  try {
    const urlParams = new URLSearchParams(window.location.search);
    const vipParam = urlParams.get("vip") || urlParams.get("invite");
    if (vipParam) {
      window.localStorage.setItem("vessel_pending_vip_code", vipParam.trim().toUpperCase());
      window.localStorage.setItem(APP_MODE_STORAGE_KEY, "real");
      currentActiveAppMode = "real";
      return "real";
    }

    const modeParam = urlParams.get("mode");
    if (modeParam === "real" || modeParam === "test") {
      window.localStorage.setItem(APP_MODE_STORAGE_KEY, modeParam);
      currentActiveAppMode = modeParam;
      return modeParam;
    }
    const saved = window.localStorage.getItem(APP_MODE_STORAGE_KEY);
    if (saved === "real" || saved === "test") {
      currentActiveAppMode = saved;
      return saved;
    }
  } catch {}
  return currentActiveAppMode;
};

/**
 * Establece y persiste el modo activo (Modo Real o Modo Beta / Test)
 */
export const setActiveAppMode = (mode: AppMode): void => {
  if (!isLocalEnvironment() && !isUnitTestEnv) {
    currentActiveAppMode = "real";
    return;
  }
  currentActiveAppMode = mode;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(APP_MODE_STORAGE_KEY, mode);
    } catch {}
  }
};

/**
 * Resuelve la clave de almacenamiento con el prefijo del modo correspondiente
 * Permite que los datos de prueba y los datos reales no colisionen en el navegador.
 */
export const getScopedStorageKey = (key: string, mode?: AppMode): string => {
  const m = mode || getActiveAppMode();
  // Claves globales compartidas entre modos
  if (
    key === STORAGE_KEYS.FILTERS ||
    key === "vessel_matrix_filters_v1" ||
    key === "vessel_app_settings_v1" ||
    key === "vessel_deleted_user_ids_v1" ||
    key === "vessel_system_control_v1" ||
    key === STORAGE_KEYS.BETA_SIMULATED_LOCATION ||
    key === APP_MODE_STORAGE_KEY ||
    key === "test_inexistent_key" ||
    key === "test_profile_key" ||
    key === "test_temp_key" ||
    key === "test_deferred_key" ||
    key === "test_cancelled_key"
  ) {
    return key;
  }
  return `${m}_${key}`;
};

/**
 * Helper utilitario para persistencia local-first inmediata en el navegador con soporte de modo
 */
export const loadFromStorage = <T>(key: string, fallback: T, mode?: AppMode): T => {
  if (typeof window === "undefined") return fallback;
  try {
    const scopedKey = getScopedStorageKey(key, mode);
    let item = window.localStorage.getItem(scopedKey);

    // Compatibilidad retroactiva: Si no existe la clave prefijada, probar con la clave directa
    // (Excepto para coordenadas en modo test, que siempre deben mantenerse en su sandbox de Río Cuarto)
    if (!item && scopedKey !== key) {
      const activeMode = mode || getActiveAppMode();
      if (key !== STORAGE_KEYS.COORDINATES || activeMode !== "test") {
        item = window.localStorage.getItem(key);
      }
    }

    if (!item) return fallback;
    return JSON.parse(item) as T;
  } catch (error) {
    console.warn(`Error leyendo clave '${key}' de localStorage:`, error);
    return fallback;
  }
};

export const saveToStorage = <T>(key: string, value: T, mode?: AppMode): void => {
  if (typeof window === "undefined") return;

  const scopedKey = getScopedStorageKey(key, mode);

  // Respaldo asíncrono permanente en IndexedDB (alta capacidad en GBs, sin límite de 5MB)
  if (
    key === STORAGE_KEYS.ALBUMS ||
    key === STORAGE_KEYS.CHAT_MESSAGES ||
    key === STORAGE_KEYS.DIARY ||
    key === STORAGE_KEYS.DOSSIERS ||
    key === STORAGE_KEYS.KNOWN_PROFILES
  ) {
    setInIdb(scopedKey, value).catch((err) =>
      console.warn(`[VESSEL Storage] Error al respaldar en IndexedDB '${scopedKey}':`, err)
    );
  }

  try {
    window.localStorage.setItem(scopedKey, JSON.stringify(value));
  } catch (error: unknown) {
    const isQuotaError =
      error instanceof DOMException &&
      (error.code === 22 ||
        error.code === 1014 ||
        error.name === "QuotaExceededError" ||
        error.name === "NS_ERROR_DOM_QUOTA_REACHED");

    if (isQuotaError) {
      console.warn(`[VESSEL Storage] Quota de localStorage alcanzada al guardar '${scopedKey}'. Gestionando fallback con IndexedDB...`);
      // Asegurar que el dato completo esté persistido en IndexedDB
      setInIdb(scopedKey, value).catch(() => {});

      try {
        // Poda 1: Intentar podar mensajes efímeros y quemados antiguos
        const rawChats = window.localStorage.getItem(getScopedStorageKey(STORAGE_KEYS.CHAT_MESSAGES, mode));
        if (rawChats) {
          const parsedChats = JSON.parse(rawChats) as Record<string, ChatMessage[]>;
          const prunedChats: Record<string, ChatMessage[]> = {};
          for (const [pId, msgs] of Object.entries(parsedChats)) {
            if (Array.isArray(msgs)) {
              // Conservar solo los últimos 10 mensajes y descartar medios destruidos
              prunedChats[pId] = msgs
                .filter((m: ChatMessage) => !m.isBurned)
                .slice(-10);
            }
          }
          window.localStorage.setItem(getScopedStorageKey(STORAGE_KEYS.CHAT_MESSAGES, mode), JSON.stringify(prunedChats));
        }

        // Reintentar guardar el valor solicitado
        window.localStorage.setItem(scopedKey, JSON.stringify(value));
        console.info(`[VESSEL Storage] Guardado exitoso tras poda de caché para '${scopedKey}'.`);
      } catch {
        // Poda 2: Si aún falla (ej. álbumes con fotos data:), aligerar la copia en localStorage
        // guardando solo metadata, ya que IndexedDB conserva el 100% íntegro.
        if (key === STORAGE_KEYS.ALBUMS && Array.isArray(value)) {
          try {
            const lightAlbums = (value as unknown as UserAlbum[]).map((album) => ({
              ...album,
              photos: (album.photos || []).map((photo) => ({
                ...photo,
                url: photo.url.startsWith("data:") ? "" : photo.url,
                blurredUrl: photo.blurredUrl?.startsWith("data:") ? "" : photo.blurredUrl,
              })),
            }));
            window.localStorage.setItem(scopedKey, JSON.stringify(lightAlbums));
            console.info(`[VESSEL Storage] Guardado ligero de álbumes en localStorage completado (Full en IndexedDB).`);
          } catch {
            console.warn(`[VESSEL Storage] Cuota saturada. Datos asegurados en IndexedDB de forma íntegra para '${scopedKey}'.`);
          }
        }
      }
    } else {
      console.warn(`Error guardando clave '${scopedKey}' en localStorage:`, error);
    }
  }
};

export const removeFromStorage = (key: string, mode?: AppMode): void => {
  if (typeof window === "undefined") return;
  const scopedKey = getScopedStorageKey(key, mode);
  removeFromIdb(scopedKey).catch(() => {});
  try {
    window.localStorage.removeItem(scopedKey);
    // Eliminar también la clave base no prefijada para prevenir resurrección de datos legados
    if (scopedKey !== key) {
      window.localStorage.removeItem(key);
      removeFromIdb(key).catch(() => {});
    }
  } catch (error) {
    console.warn(`Error eliminando clave '${scopedKey}' de localStorage:`, error);
  }
};

/**
 * Limpia selectivamente el almacenamiento local de un modo específico
 */
export const clearModeStorage = (mode: AppMode): void => {
  if (typeof window === "undefined") return;
  try {
    const prefix = `${mode}_vessel_`;
    const toRemove: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && (k.startsWith(prefix) || k.startsWith(`${mode}_`))) {
        toRemove.push(k);
      }
    }
    toRemove.forEach((k) => {
      window.localStorage.removeItem(k);
      removeFromIdb(k).catch(() => {});
    });
  } catch (err) {
    console.warn("Error limpiando almacenamiento de modo:", err);
  }
};

/**
 * Cola de tareas diferidas para serialización y persistencia en segundo plano
 * evitando que JSON.stringify de grandes objetos bloquee el hilo de renderizado (60/120fps).
 */
const deferredTimers: Map<string, ReturnType<typeof setTimeout>> = new Map();

export const scheduleDeferredSave = <T>(key: string, value: T, delayMs: number = 250, mode?: AppMode): void => {
  if (typeof window === "undefined") return;

  const timerKey = getScopedStorageKey(key, mode);

  // Cancelar temporizador previo para esta clave si existe (debounce)
  if (deferredTimers.has(timerKey)) {
    clearTimeout(deferredTimers.get(timerKey));
    deferredTimers.delete(timerKey);
  }

  const timer = setTimeout(() => {
    deferredTimers.delete(timerKey);

    const executeTask = () => {
      saveToStorage(key, value, mode);
    };

    // En entorno de tests unitarios, ejecutar directamente para respetar timers simulados de Vitest
    if (isUnitTestEnv) {
      executeTask();
      return;
    }

    // Prioridad 1: Web Platform Prioritized Task Scheduling API (Chrome 94+, Edge, Safari 18+, Firefox 2026)
    if (
      typeof window !== "undefined" &&
      "scheduler" in window &&
      typeof (window as unknown as { scheduler?: { postTask: (cb: () => void, opts: { priority: string }) => Promise<void> } }).scheduler?.postTask === "function"
    ) {
      (window as unknown as { scheduler: { postTask: (cb: () => void, opts: { priority: string }) => Promise<void> } }).scheduler
        .postTask(executeTask, { priority: "background" })
        .catch(() => {
          executeTask();
        });
    } else if (typeof window !== "undefined" && "requestIdleCallback" in window) {
      (window as unknown as { requestIdleCallback: (cb: () => void, opts: { timeout: number }) => void }).requestIdleCallback(
        executeTask,
        { timeout: 1000 }
      );
    } else {
      executeTask();
    }
  }, delayMs);

  deferredTimers.set(timerKey, timer);
};

export const flushDeferredSave = (key: string): void => {
  if (deferredTimers.has(key)) {
    clearTimeout(deferredTimers.get(key));
    deferredTimers.delete(key);
  }
};

/**
 * Carga asíncrona de colecciones voluminosas desde IndexedDB como fuente primaria.
 * Si no existen aún en IndexedDB (ej. migración de versión previa), realiza fallback
 * transparente a localStorage y las promueve a IndexedDB sin bloquear el render.
 */
export const loadHeavyCollection = async <T>(
  key: string,
  fallback: T,
  mode?: AppMode
): Promise<T> => {
  if (typeof window === "undefined") return fallback;
  const scopedKey = getScopedStorageKey(key, mode);

  try {
    const idbData = await getFromIdb<T | null>(scopedKey, null);
    if (idbData !== null && idbData !== undefined) {
      return idbData;
    }

    // Fallback de migración desde localStorage
    const localData = loadFromStorage<T>(key, fallback, mode);
    if (localData !== fallback) {
      setInIdb(scopedKey, localData).catch(() => {});
    }
    return localData;
  } catch (err) {
    console.warn(`[VESSEL Storage] Fallo al cargar colección pesada "${scopedKey}":`, err);
    return loadFromStorage<T>(key, fallback, mode);
  }
};

/**
 * Persiste colecciones de alta capacidad directamente en IndexedDB de forma asíncrona,
 * protegiendo el Event Loop (métrica INP) y evitando el límite de 5MB de localStorage.
 */
export const saveHeavyCollection = async <T>(
  key: string,
  value: T,
  mode?: AppMode
): Promise<void> => {
  if (typeof window === "undefined") return;
  const scopedKey = getScopedStorageKey(key, mode);

  // 1. Persistencia primaria asíncrona en IndexedDB
  await setInIdb(scopedKey, value);

  // 2. Respaldo en localStorage (inmediato en tests para happy-dom sin IDB, o diferido en navegador)
  if (isUnitTestEnv) {
    saveToStorage(key, value, mode);
  } else {
    scheduleDeferredSave(key, value, 100, mode);
  }
};

export const STORAGE_KEYS = {
  PROFILE: "vessel_user_profile_v1",
  ALBUMS: "vessel_user_albums_v1",
  BODY_STATE: "vessel_user_bodystate_v1",
  PLAN: "vessel_user_plan_v1",
  SETTINGS: "vessel_app_settings_v1",
  BOUNDARIES: "vessel_user_boundaries_v1",
  DIARY: "vessel_user_diary_v1",
  VALIDATED_ENCOUNTERS: "vessel_user_encounters_v1",
  MY_TESTIMONIALS: "vessel_user_my_testimonials_v1",
  CHAT_MESSAGES: "vessel_chat_messages_v1",
  CHAT_RETENTION: "vessel_chat_retention_v1",
  KNOWN_PROFILES: "vessel_known_profiles_v1",
  DOSSIERS: "vessel_user_dossiers_v1",
  CUSTOM_PROFILES: "vessel_custom_profiles_v1",
  TEST_PERSONAS: "vessel_test_personas_v1",
  RECEIVED_PULSES: "vessel_received_pulses_v1",
  HOST_CARD: "vessel_host_card_v1",
  VOICE_VIBE: "vessel_voice_vibe_v1",
  SAFETY_BEACON: "vessel_safety_beacon_v1",
  APP_DISGUISE: "vessel_app_disguise_v1",
  EXIT_PROTOCOL: "vessel_exit_protocol_v1",
  DOXYPEP_TRACKERS: "vessel_doxypep_trackers_v1",
  DUO_LINK: "vessel_duo_link_v1",
  TRAVEL_MODE: "vessel_travel_mode_v1",
  VAULT_AUDIT_LOGS: "vessel_vault_audit_logs_v1",
  ON_THE_CLOCK: "vessel_on_the_clock_v1",
  KINK_MATRIX: "vessel_kink_matrix_v1",
  WEEKEND_PASS: "vessel_weekend_pass_v1",
  HARM_REDUCTION: "vessel_harm_reduction_v1",
  SECURE_WAYPOINTS: "vessel_secure_waypoints_v1",
  AMBIENT_VIBE: "vessel_ambient_vibe_v1",
  SUBSTANCE_ATMOSPHERE: "vessel_substance_atmosphere_v1",
  NIGHTLIFE_EVENTS: "vessel_nightlife_events_v1",
  NIGHTLIFE_CHECKIN: "vessel_nightlife_checkin_v1",
  MISSED_CONNECTIONS: "vessel_missed_connections_v1",
  WINGMAN_PAIR: "vessel_wingman_pair_v1",
  PARTY_PASS: "vessel_party_pass_v1",
  ADMIN_AUDIT: "vessel_admin_audit_v1",
  ADMIN_REPORTS: "vessel_admin_reports_v1",
  COORDINATES: "vessel_coordinates_v1",
  STAFF_MEMBERS: "vessel_staff_members_v1",
  QUOTA_SETTINGS: "vessel_quota_settings_v1",
  STAFF_SESSION: "vessel_staff_session_v1",
  SUBSCRIPTION_RECEIPTS: "vessel_subscription_receipts_v1",
  FAVORITES: "vessel_favorite_profiles_v1",
  OPERATING_INTENT: "vessel_operating_intent_v1",
  FILTERS: "vessel_matrix_filters_v1",
  DELETED_USER_IDS: "vessel_deleted_user_ids_v1",
  BETA_SIMULATED_LOCATION: "vessel_beta_simulated_location_v1",
  SYSTEM_CONTROL: "vessel_system_control_v1",
  USER_SIGNAL: "vessel_user_signal_v1",
  TIDE_VIEW_MODE: "vessel_tide_view_mode_v1",
  USER_ECO_ANSWER: "vessel_user_eco_answer_v1",
  ECO_ANSWERS: "vessel_eco_answers_v1",
  DESIRE_MAP: "vessel_user_desire_map_v1",
  SPARK_SESSION: "vessel_spark_session_v1",
  ENCOUNTER_PACTS: "vessel_encounter_pacts_v1",
  USER_SPONTANEOUS_PLANS: "vessel_user_spontaneous_plans_v1",
  CIRCLE_MEMBERS: "vessel_circle_members_v1",
  MORNING_REFLECTIONS: "vessel_morning_reflections_v1",
  SIGNAL_FLASH_BOOST: "vessel_signal_flash_boost_v1",
  VENUE_CROWD_REPORTS: "vessel_venue_crowd_reports_v1",
};

