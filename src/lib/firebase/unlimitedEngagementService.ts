"use client";

import {
  collection,
  doc,
  setDoc,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  limit,
  serverTimestamp,
  Unsubscribe,
} from "firebase/firestore";
import { db } from "./config";
import { sanitizeForFirestore } from "./firestoreSanitizer";
import { isGhostOrMockProfileId } from "./matrixService";
import { ProfileViewEvent, VaultAuditEntry } from "@/types/vessel";
import { loadFromStorage, saveToStorage, STORAGE_KEYS } from "@/lib/storage/localStorageSync";

const PROFILE_VIEWS_COLLECTION = "vessel_profile_views";
const VAULT_AUDITS_COLLECTION = "vessel_vault_audits";
const VIEW_THROTTLE_MS = 5 * 60 * 1000;

const recentViewTimestamps = new Map<string, number>();

const hasValidFirestore = (): boolean =>
  Boolean(db && ("app" in db || "type" in db));

/**
 * Registra una visita real de perfil en Firestore (con throttle de 5 min por par)
 * y fallback local en entornos offline/demo.
 */
export const recordProfileView = async (
  targetUid: string,
  viewer: {
    uid: string;
    codename: string;
    avatarUrl?: string;
    isFogMode?: boolean;
    distanceMeters?: number;
  }
): Promise<void> => {
  if (
    !targetUid ||
    !viewer.uid ||
    targetUid === viewer.uid ||
    targetUid === "me" ||
    targetUid === "local-user" ||
    viewer.uid === "local-user" ||
    viewer.uid === "unauthenticated" ||
    isGhostOrMockProfileId(targetUid) ||
    isGhostOrMockProfileId(viewer.uid)
  ) {
    return;
  }

  const pairKey = `${viewer.uid}->${targetUid}`;
  const nowMs = Date.now();
  const prevMs = recentViewTimestamps.get(pairKey) ?? 0;
  if (nowMs - prevMs < VIEW_THROTTLE_MS) return;
  recentViewTimestamps.set(pairKey, nowMs);

  const event: ProfileViewEvent = {
    viewerId: viewer.uid,
    viewerCodename: (viewer.codename || "VESSEL").slice(0, 80),
    viewerAvatarUrl: viewer.avatarUrl,
    viewerIsFogMode: Boolean(viewer.isFogMode),
    distanceMeters:
      typeof viewer.distanceMeters === "number" && viewer.distanceMeters >= 0
        ? Math.round(viewer.distanceMeters)
        : undefined,
    viewedAt: new Date(nowMs).toISOString(),
    viewedAtMs: nowMs,
  };

  if (!hasValidFirestore()) return;

  try {
    const viewRef = doc(db, PROFILE_VIEWS_COLLECTION, targetUid, "viewers", viewer.uid);
    await setDoc(
      viewRef,
      sanitizeForFirestore({
        ...event,
        updatedAtServer: serverTimestamp(),
      }),
      { merge: true }
    );
  } catch (err) {
    console.warn("[VESSEL Unlimited] Error registrando visita de perfil:", err);
  }
};

/**
 * Suscribe al historial de quién miró el perfil del usuario actual.
 */
export const subscribeToProfileViews = (
  ownerUid: string,
  onUpdate: (views: ProfileViewEvent[]) => void
): Unsubscribe => {
  const localViews = loadFromStorage<ProfileViewEvent[]>(STORAGE_KEYS.PROFILE_VIEWS, []);
  if (!ownerUid || ownerUid === "local-user" || ownerUid === "unauthenticated" || !hasValidFirestore()) {
    onUpdate(localViews);
    return () => {};
  }

  const viewersRef = collection(db, PROFILE_VIEWS_COLLECTION, ownerUid, "viewers");
  const q = query(viewersRef, orderBy("viewedAtMs", "desc"), limit(50));

  return onSnapshot(
    q,
    (snap) => {
      const remote: ProfileViewEvent[] = snap.docs
        .map((d) => {
          const data = d.data();
          return {
            viewerId: String(data.viewerId || d.id),
            viewerCodename: String(data.viewerCodename || "VESSEL"),
            viewerAvatarUrl: typeof data.viewerAvatarUrl === "string" ? data.viewerAvatarUrl : undefined,
            viewerIsFogMode: Boolean(data.viewerIsFogMode),
            distanceMeters: typeof data.distanceMeters === "number" ? data.distanceMeters : undefined,
            viewedAt: String(data.viewedAt || new Date().toISOString()),
            viewedAtMs: typeof data.viewedAtMs === "number" ? data.viewedAtMs : Date.now(),
          };
        })
        .filter((v) => !isGhostOrMockProfileId(v.viewerId))
        .sort((a, b) => b.viewedAtMs - a.viewedAtMs);

      saveToStorage(STORAGE_KEYS.PROFILE_VIEWS, remote);
      onUpdate(remote);
    },
    (err) => {
      console.warn("[VESSEL Unlimited] Error leyendo visitas de perfil:", err);
      onUpdate(localViews);
    }
  );
};

/**
 * Registra apertura de una bóveda privada compartida para Auditoría en Vivo.
 */
export const recordVaultAuditEvent = async (
  ownerUid: string,
  payload: {
    albumId: string;
    albumTitle: string;
    viewerId: string;
    viewerCodename: string;
    durationSeconds?: number;
  }
): Promise<void> => {
  if (
    !ownerUid ||
    !payload.viewerId ||
    !payload.albumId ||
    ownerUid === payload.viewerId ||
    ownerUid === "local-user" ||
    payload.viewerId === "local-user" ||
    isGhostOrMockProfileId(ownerUid) ||
    isGhostOrMockProfileId(payload.viewerId)
  ) {
    return;
  }

  const nowMs = Date.now();
  const id = `audit-${nowMs}-${Math.random().toString(36).slice(2, 7)}`;
  const entry: VaultAuditEntry = {
    id,
    ownerId: ownerUid,
    albumId: payload.albumId.slice(0, 128),
    albumTitle: (payload.albumTitle || "Bóveda privada").slice(0, 120),
    viewerId: payload.viewerId,
    viewerCodename: (payload.viewerCodename || "VESSEL").slice(0, 80),
    openedAt: new Date(nowMs).toISOString(),
    openedAtMs: nowMs,
    durationSeconds: payload.durationSeconds,
  };

  if (!hasValidFirestore()) return;

  try {
    const eventsRef = collection(db, VAULT_AUDITS_COLLECTION, ownerUid, "events");
    await addDoc(
      eventsRef,
      sanitizeForFirestore({
        ...entry,
        createdAtServer: serverTimestamp(),
      })
    );
  } catch (err) {
    console.warn("[VESSEL Unlimited] Error registrando auditoría de bóveda:", err);
  }
};

/**
 * Suscribe al registro de Auditoría de Bóvedas en Vivo del propietario.
 */
export const subscribeToVaultAudits = (
  ownerUid: string,
  onUpdate: (entries: VaultAuditEntry[]) => void
): Unsubscribe => {
  const localAudits = loadFromStorage<VaultAuditEntry[]>(STORAGE_KEYS.VAULT_AUDITS, []);
  if (!ownerUid || ownerUid === "local-user" || ownerUid === "unauthenticated" || !hasValidFirestore()) {
    onUpdate(localAudits);
    return () => {};
  }

  const eventsRef = collection(db, VAULT_AUDITS_COLLECTION, ownerUid, "events");
  const q = query(eventsRef, orderBy("openedAtMs", "desc"), limit(50));

  return onSnapshot(
    q,
    (snap) => {
      const entries: VaultAuditEntry[] = snap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: String(data.id || d.id),
            ownerId: String(data.ownerId || ownerUid),
            albumId: String(data.albumId || ""),
            albumTitle: String(data.albumTitle || "Bóveda privada"),
            viewerId: String(data.viewerId || ""),
            viewerCodename: String(data.viewerCodename || "VESSEL"),
            openedAt: String(data.openedAt || new Date().toISOString()),
            openedAtMs: typeof data.openedAtMs === "number" ? data.openedAtMs : Date.now(),
            durationSeconds:
              typeof data.durationSeconds === "number" ? data.durationSeconds : undefined,
          };
        })
        .sort((a, b) => b.openedAtMs - a.openedAtMs);

      saveToStorage(STORAGE_KEYS.VAULT_AUDITS, entries);
      onUpdate(entries);
    },
    (err) => {
      console.warn("[VESSEL Unlimited] Error leyendo auditoría de bóvedas:", err);
      onUpdate(localAudits);
    }
  );
};
