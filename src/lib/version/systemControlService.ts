import { db } from "@/lib/firebase/config";
import { doc, getDoc, setDoc, onSnapshot } from "firebase/firestore";
import {
  CURRENT_SYSTEM_VERSION,
  SYSTEM_BUILD_TIMESTAMP,
  SYSTEM_BUILD_FORMATTED,
} from "./systemVersionMeta";
import {
  loadFromStorage,
  saveToStorage,
  STORAGE_KEYS,
  AppMode,
  getActiveAppMode,
} from "@/lib/storage/localStorageSync";
import { StaffMember, SystemFeatureFlags, GlobalQuotaSettings } from "@/types/admin";
import { logAdminAction } from "@/lib/admin/adminAuditLogger";
import { FREE_TIER_LIMITS } from "@/lib/business/freeTierLimits";

export const DEFAULT_LIVE_QUOTA_SETTINGS: GlobalQuotaSettings = {
  maxPublicAlbumsFree: FREE_TIER_LIMITS.maxPublicAlbums,
  maxPrivateAlbumsFree: FREE_TIER_LIMITS.maxPrivateAlbums,
  maxPhotosPerAlbumFree: FREE_TIER_LIMITS.maxPhotosPerAlbum,
  maxFreeRadarDistanceMeters: FREE_TIER_LIMITS.maxFreeRadarDistanceMeters,
  maxFreeProfilesInMatrix: FREE_TIER_LIMITS.maxFreeProfilesInMatrix,
  freeProFilterPreviewCount: FREE_TIER_LIMITS.freeProFilterPreviewCount,
  maxFreeSavedReplies: FREE_TIER_LIMITS.maxFreeSavedReplies,
  maxFreeFavorites: FREE_TIER_LIMITS.maxFreeFavorites,
  maxBioLengthFree: FREE_TIER_LIMITS.maxBioLength,
  canUseVideoFree: FREE_TIER_LIMITS.canUseVideo,
  respectKarmaBoostThreshold: 85,
};

export const DEFAULT_FEATURE_FLAGS: SystemFeatureFlags = {
  pactAgreementEnabled: true,
  nocheVivaEnabled: false,
  duoModeEnabled: false,
  organizerEventsEnabled: false,
  weekendPassEnabled: true,
  anonymousStiAlertEnabled: false,
  groupsEnabled: true,
  travelModeEnabled: true,
};

export interface SystemControlState {
  currentVersion: string;
  buildReleaseDate: string;
  formattedDate: string;
  forceReloadTimestamp: number;
  forceLogoutTimestamp: number;
  featureFlags: SystemFeatureFlags;
  quotaSettings?: GlobalQuotaSettings;
  lastAction?:
    | "RELOAD_TRIGGERED"
    | "LOGOUT_TRIGGERED"
    | "FLAGS_UPDATED"
    | "QUOTAS_UPDATED"
    | "INITIALIZED";
  lastActionBy?: string;
  lastActionAt?: string;
  updatedAt: string;
}

export const DEFAULT_SYSTEM_CONTROL_STATE: SystemControlState = {
  currentVersion: CURRENT_SYSTEM_VERSION,
  buildReleaseDate: SYSTEM_BUILD_TIMESTAMP,
  formattedDate: SYSTEM_BUILD_FORMATTED,
  forceReloadTimestamp: 0,
  forceLogoutTimestamp: 0,
  featureFlags: DEFAULT_FEATURE_FLAGS,
  quotaSettings: DEFAULT_LIVE_QUOTA_SETTINGS,
  lastAction: "INITIALIZED",
  updatedAt: new Date().toISOString(),
};

const SYSTEM_CONTROL_COLLECTION = "vessel_system_control";
const SYSTEM_CONTROL_DOC = "global_status";

function isFirestoreReady(): boolean {
  return Boolean(db && typeof db === "object" && ("app" in db || "type" in db));
}

/**
 * Obtiene el estado actual del control maestro del sistema.
 * En modo real consulta Firestore con fallback a almacenamiento local.
 */
export async function getSystemControlState(
  mode?: AppMode
): Promise<SystemControlState> {
  const currentMode = mode || getActiveAppMode();

  if (currentMode === "real" && isFirestoreReady()) {
    try {
      const docRef = doc(db, SYSTEM_CONTROL_COLLECTION, SYSTEM_CONTROL_DOC);
      const snapshot = await getDoc(docRef);
      if (snapshot.exists()) {
        const data = snapshot.data() as Partial<SystemControlState>;
        const merged: SystemControlState = {
          ...DEFAULT_SYSTEM_CONTROL_STATE,
          ...data,
          featureFlags: {
            ...DEFAULT_FEATURE_FLAGS,
            ...(data?.featureFlags || {}),
          },
          quotaSettings: {
            ...DEFAULT_LIVE_QUOTA_SETTINGS,
            ...(data?.quotaSettings || {}),
          },
          currentVersion: CURRENT_SYSTEM_VERSION, // Garantizar que la versión del código manda
          buildReleaseDate: SYSTEM_BUILD_TIMESTAMP,
          formattedDate: SYSTEM_BUILD_FORMATTED,
        };
        saveToStorage(STORAGE_KEYS.SYSTEM_CONTROL, merged);
        return merged;
      }
    } catch (err) {
      console.warn("[VESSEL Control] Fallo leyendo Firestore, usando caché local:", err);
    }
  }

  const cached = loadFromStorage<SystemControlState>(
    STORAGE_KEYS.SYSTEM_CONTROL,
    DEFAULT_SYSTEM_CONTROL_STATE
  );
  return {
    ...DEFAULT_SYSTEM_CONTROL_STATE,
    ...cached,
    featureFlags: {
      ...DEFAULT_FEATURE_FLAGS,
      ...(cached?.featureFlags || {}),
    },
    quotaSettings: {
      ...DEFAULT_LIVE_QUOTA_SETTINGS,
      ...(cached?.quotaSettings || {}),
    },
  };
}

interface SystemControlChannel {
  listeners: Set<(state: SystemControlState) => void>;
  lastState: SystemControlState | null;
  teardown: () => void;
}

const systemControlChannels = new Map<AppMode, SystemControlChannel>();

function buildMergedSystemControlState(
  raw?: Partial<SystemControlState> | null
): SystemControlState {
  return {
    ...DEFAULT_SYSTEM_CONTROL_STATE,
    ...(raw || {}),
    featureFlags: {
      ...DEFAULT_FEATURE_FLAGS,
      ...(raw?.featureFlags || {}),
    },
    quotaSettings: {
      ...DEFAULT_LIVE_QUOTA_SETTINGS,
      ...(raw?.quotaSettings || {}),
    },
    currentVersion: CURRENT_SYSTEM_VERSION,
    buildReleaseDate: SYSTEM_BUILD_TIMESTAMP,
    formattedDate: SYSTEM_BUILD_FORMATTED,
  };
}

function createSystemControlChannel(mode: AppMode): SystemControlChannel {
  const channel: SystemControlChannel = {
    listeners: new Set(),
    lastState: null,
    teardown: () => {},
  };

  const broadcast = (nextState: SystemControlState) => {
    channel.lastState = nextState;
    for (const listener of channel.listeners) {
      listener(nextState);
    }
  };

  const handleLocalUpdate = (ev?: Event) => {
    const customDetail = (ev as CustomEvent<SystemControlState> | undefined)?.detail;
    const raw =
      customDetail && typeof customDetail === "object"
        ? customDetail
        : loadFromStorage<SystemControlState>(
            STORAGE_KEYS.SYSTEM_CONTROL,
            DEFAULT_SYSTEM_CONTROL_STATE
          );
    const merged = buildMergedSystemControlState(raw);
    if (customDetail) {
      saveToStorage(STORAGE_KEYS.SYSTEM_CONTROL, merged);
    }
    broadcast(merged);
  };

  if (typeof window !== "undefined") {
    window.addEventListener("vessel:system-control-updated", handleLocalUpdate);
    window.addEventListener("storage", handleLocalUpdate);
  }

  let firestoreUnsub: (() => void) | null = null;
  if (mode === "real" && isFirestoreReady()) {
    try {
      const docRef = doc(db, SYSTEM_CONTROL_COLLECTION, SYSTEM_CONTROL_DOC);
      firestoreUnsub = onSnapshot(
        docRef,
        (snapshot) => {
          if (snapshot.exists()) {
            const data = snapshot.data() as Partial<SystemControlState>;
            const merged = buildMergedSystemControlState(data);
            saveToStorage(STORAGE_KEYS.SYSTEM_CONTROL, merged);
            broadcast(merged);
          } else {
            broadcast(DEFAULT_SYSTEM_CONTROL_STATE);
          }
        },
        (error) => {
          console.warn("[VESSEL Control] Error en snapshot listener:", error);
          handleLocalUpdate();
        }
      );
    } catch (err) {
      console.warn("[VESSEL Control] Error inicializando listener:", err);
    }
  }

  if (!firestoreUnsub) {
    handleLocalUpdate();
  }

  channel.teardown = () => {
    if (firestoreUnsub) firestoreUnsub();
    if (typeof window !== "undefined") {
      window.removeEventListener("vessel:system-control-updated", handleLocalUpdate);
      window.removeEventListener("storage", handleLocalUpdate);
    }
  };

  return channel;
}

/**
 * Suscripción reactiva en tiempo real al control maestro (canal singleton compartido por modo).
 * Evita abrir múltiples listeners onSnapshot idénticos sobre vessel_system_control/global_status.
 */
export function subscribeToSystemControl(
  callback: (state: SystemControlState) => void,
  mode?: AppMode
): () => void {
  const currentMode = mode || getActiveAppMode();
  let channel = systemControlChannels.get(currentMode);

  if (!channel) {
    channel = createSystemControlChannel(currentMode);
    systemControlChannels.set(currentMode, channel);
  }

  channel.listeners.add(callback);
  if (channel.lastState) {
    callback(channel.lastState);
  } else {
    const initial = buildMergedSystemControlState(
      loadFromStorage<SystemControlState>(
        STORAGE_KEYS.SYSTEM_CONTROL,
        DEFAULT_SYSTEM_CONTROL_STATE
      )
    );
    callback(initial);
  }

  return () => {
    const activeChannel = systemControlChannels.get(currentMode);
    if (!activeChannel) return;
    activeChannel.listeners.delete(callback);
    if (activeChannel.listeners.size === 0) {
      activeChannel.teardown();
      systemControlChannels.delete(currentMode);
    }
  };
}

/**
 * Disparador de comando: Forzar que se cargue la última versión en todos los clientes.
 * Actualiza forceReloadTimestamp y sincroniza en Firestore y localmente.
 */
export async function triggerForceReload(
  operator: StaffMember,
  mode?: AppMode
): Promise<SystemControlState> {
  const currentMode = mode || getActiveAppMode();
  const nowMs = Date.now();
  const dateStr = new Date().toLocaleString("es-AR", {
    timeZone: "America/Argentina/Buenos_Aires",
  });

  const previous = await getSystemControlState(currentMode);
  const updatedState: SystemControlState = {
    ...previous,
    currentVersion: CURRENT_SYSTEM_VERSION,
    buildReleaseDate: SYSTEM_BUILD_TIMESTAMP,
    formattedDate: SYSTEM_BUILD_FORMATTED,
    forceReloadTimestamp: nowMs,
    lastAction: "RELOAD_TRIGGERED",
    lastActionBy: `${operator.name} (${operator.role})`,
    lastActionAt: `${dateStr} ART`,
    updatedAt: new Date().toISOString(),
  };

  // Persistir localmente y despachar evento para clientes abiertos
  saveToStorage(STORAGE_KEYS.SYSTEM_CONTROL, updatedState);
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("vessel:system-control-updated", { detail: updatedState })
    );
  }

  // Persistir en Firestore si estamos en modo real
  if (currentMode === "real" && isFirestoreReady()) {
    try {
      const docRef = doc(db, SYSTEM_CONTROL_COLLECTION, SYSTEM_CONTROL_DOC);
      await setDoc(docRef, updatedState, { merge: true });
    } catch (err) {
      console.error("[VESSEL Control] Error guardando forceReload en Firestore:", err);
    }
  }

  // Registrar en el log de auditoría administrativa inmutable
  logAdminAction({
    operatorId: operator.id,
    operatorName: operator.name,
    operatorRole: operator.role,
    action: "SYSTEM_FORCE_RELOAD",
    details: `Forzado de recarga global disparado. Timestamp: ${nowMs} (${dateStr} ART). Versión requerida: ${CURRENT_SYSTEM_VERSION}`,
  });

  return updatedState;
}

/**
 * Disparador de comando: Forzar que se cierre la sesión de todos los usuarios de la app.
 * Invalida sesiones previas forzando re-autenticación.
 */
export async function triggerForceLogout(
  operator: StaffMember,
  mode?: AppMode
): Promise<SystemControlState> {
  const currentMode = mode || getActiveAppMode();
  const nowMs = Date.now();
  const dateStr = new Date().toLocaleString("es-AR", {
    timeZone: "America/Argentina/Buenos_Aires",
  });

  const previous = await getSystemControlState(currentMode);
  const updatedState: SystemControlState = {
    ...previous,
    forceLogoutTimestamp: nowMs,
    lastAction: "LOGOUT_TRIGGERED",
    lastActionBy: `${operator.name} (${operator.role})`,
    lastActionAt: `${dateStr} ART`,
    updatedAt: new Date().toISOString(),
  };

  saveToStorage(STORAGE_KEYS.SYSTEM_CONTROL, updatedState);
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("vessel:system-control-updated", { detail: updatedState })
    );
  }

  if (currentMode === "real" && isFirestoreReady()) {
    try {
      const docRef = doc(db, SYSTEM_CONTROL_COLLECTION, SYSTEM_CONTROL_DOC);
      await setDoc(docRef, updatedState, { merge: true });
    } catch (err) {
      console.error("[VESSEL Control] Error guardando forceLogout en Firestore:", err);
    }
  }

  logAdminAction({
    operatorId: operator.id,
    operatorName: operator.name,
    operatorRole: operator.role,
    action: "SYSTEM_FORCE_LOGOUT",
    details: `Cierre forzado de sesiones globales disparado. Timestamp: ${nowMs} (${dateStr} ART)`,
  });

  return updatedState;
}

/**
 * Disparador de comando: Actualizar Feature Flags del sistema en tiempo real.
 */
export async function updateFeatureFlags(
  flagsToUpdate: Partial<SystemFeatureFlags>,
  operator: StaffMember,
  mode?: AppMode
): Promise<SystemControlState> {
  const currentMode = mode || getActiveAppMode();
  const dateStr = new Date().toLocaleString("es-AR", {
    timeZone: "America/Argentina/Buenos_Aires",
  });

  const previous = await getSystemControlState(currentMode);
  const updatedFlags: SystemFeatureFlags = {
    ...DEFAULT_FEATURE_FLAGS,
    ...previous.featureFlags,
    ...flagsToUpdate,
  };

  const updatedState: SystemControlState = {
    ...previous,
    featureFlags: updatedFlags,
    lastAction: "FLAGS_UPDATED",
    lastActionBy: `${operator.name} (${operator.role})`,
    lastActionAt: `${dateStr} ART`,
    updatedAt: new Date().toISOString(),
  };

  saveToStorage(STORAGE_KEYS.SYSTEM_CONTROL, updatedState);
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("vessel:system-control-updated", { detail: updatedState })
    );
  }

  if (currentMode === "real" && isFirestoreReady()) {
    try {
      const docRef = doc(db, SYSTEM_CONTROL_COLLECTION, SYSTEM_CONTROL_DOC);
      await setDoc(docRef, updatedState, { merge: true });
    } catch (err) {
      console.error("[VESSEL Control] Error guardando featureFlags en Firestore:", err);
    }
  }

  logAdminAction({
    operatorId: operator.id,
    operatorName: operator.name,
    operatorRole: operator.role,
    action: "SYSTEM_FEATURE_FLAGS_UPDATED",
    details: `Feature flags actualizados: ${JSON.stringify(flagsToUpdate)}`,
  });

  return updatedState;
}

/**
 * Actualiza y sincroniza las cuotas globales del Plan Free en vivo vía Firestore (`vessel_system_control`).
 */
export async function updateGlobalQuotaSettings(
  quotasToUpdate: Partial<GlobalQuotaSettings>,
  operator: StaffMember,
  mode?: AppMode
): Promise<SystemControlState> {
  const currentMode = mode || getActiveAppMode();
  const dateStr = new Date().toLocaleString("es-AR", {
    timeZone: "America/Argentina/Buenos_Aires",
  });

  const previous = await getSystemControlState(currentMode);
  const updatedQuotas: GlobalQuotaSettings = {
    ...DEFAULT_LIVE_QUOTA_SETTINGS,
    ...(previous.quotaSettings || {}),
    ...quotasToUpdate,
  };

  const updatedState: SystemControlState = {
    ...previous,
    quotaSettings: updatedQuotas,
    lastAction: "QUOTAS_UPDATED",
    lastActionBy: `${operator.name} (${operator.role})`,
    lastActionAt: `${dateStr} ART`,
    updatedAt: new Date().toISOString(),
  };

  saveToStorage(STORAGE_KEYS.QUOTA_SETTINGS, updatedQuotas);
  saveToStorage(STORAGE_KEYS.SYSTEM_CONTROL, updatedState);
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("vessel:system-control-updated", { detail: updatedState })
    );
  }

  if (currentMode === "real" && isFirestoreReady()) {
    try {
      const docRef = doc(db, SYSTEM_CONTROL_COLLECTION, SYSTEM_CONTROL_DOC);
      await setDoc(docRef, updatedState, { merge: true });
    } catch (err) {
      console.error("[VESSEL Control] Error guardando quotaSettings en Firestore:", err);
    }
  }

  logAdminAction({
    operatorId: operator.id,
    operatorName: operator.name,
    operatorRole: operator.role,
    action: "QUOTA_SETTINGS_UPDATED",
    details: `Cuotas en vivo actualizadas: Radar=${updatedQuotas.maxFreeProfilesInMatrix} perfiles / ${updatedQuotas.maxFreeRadarDistanceMeters}m, Pro=${updatedQuotas.freeProFilterPreviewCount} muestras, Preferidos=${updatedQuotas.maxFreeSavedReplies}, Favoritos=${updatedQuotas.maxFreeFavorites}`,
  });

  return updatedState;
}

