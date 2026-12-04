"use client";

import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { sanitizeForFirestore } from "@/lib/firebase/firestoreSanitizer";
import { logAdminAction } from "@/lib/admin/adminAuditLogger";
import { getLocalTodayIso } from "@/lib/calendar/dateLocale";
import {
  getActiveAppMode,
  loadFromStorage,
  saveToStorage,
  STORAGE_KEYS,
} from "@/lib/storage/localStorageSync";
import type { CommunityAnnouncement, StaffMember } from "@/types/admin";

const SYSTEM_CONTROL_COLLECTION = "vessel_system_control";
const COMMUNITY_ANNOUNCEMENTS_DOC = "community_announcements";
export const COMMUNITY_ANNOUNCEMENTS_EVENT =
  "vessel:community-announcements-updated";

export interface AnnouncementImagePreset {
  id: string;
  label: string;
  url: string;
  alt: string;
}

export const ANNOUNCEMENT_IMAGE_PRESETS: AnnouncementImagePreset[] = [
  {
    id: "world-hiv-day",
    label: "Día Mundial del VIH (Editorial)",
    url: "/announcements/world-hiv-day.jpg",
    alt: "Lazo editorial en tonos terracota simbolizando solidaridad y cuidado frente al VIH",
  },
  {
    id: "none",
    label: "Sin imagen",
    url: "",
    alt: "",
  },
];

export const DEFAULT_COMMUNITY_ANNOUNCEMENTS: CommunityAnnouncement[] = [
  {
    id: "world-hiv-day-2026",
    title: "Hoy es el Día Mundial del VIH",
    bullets: [
      "**I = I:** una persona con VIH en tratamiento y con carga viral indetectable no lo transmite por vía sexual.",
      "Si cogés sin forro, existe la **PrEP**: es gratis en el sistema público de salud.",
      "El **test** es gratis y confidencial en hospitales y centros de salud públicos.",
      "El forro te sigue cuidando también de otras ITS.",
    ],
    ctaLabel: "Más información",
    ctaUrl: "https://www.argentina.gob.ar/salud/vih-sida",
    imageUrl: "/announcements/world-hiv-day.jpg",
    imageAlt:
      "Lazo editorial en tonos terracota simbolizando solidaridad y cuidado frente al VIH",
    category: "health",
    tone: "terracotta",
    placement: "radar_and_safety",
    isActive: true,
    priority: 100,
    revision: 1,
    createdAt: "2026-12-01T00:00:00.000Z",
    updatedAt: "2026-12-01T00:00:00.000Z",
    createdBy: "Comunidad VESSEL",
  },
];

export function sanitizeAnnouncementUrl(raw?: string): string | undefined {
  if (!raw || typeof raw !== "string") return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;

  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
  } catch {
    return undefined;
  }

  return undefined;
}

export function isAnnouncementVisibleNow(
  announcement: CommunityAnnouncement,
  todayIso: string = getLocalTodayIso()
): boolean {
  if (!announcement.isActive) return false;

  const start = announcement.startsAt?.trim();
  if (start && start > todayIso) return false;

  const end = announcement.endsAt?.trim();
  if (end && end < todayIso) return false;

  return true;
}

export function getAnnouncementDismissKey(
  announcement: Pick<CommunityAnnouncement, "id" | "revision">
): string {
  return `${announcement.id}:v${announcement.revision ?? 1}`;
}

export function getDismissedAnnouncementKeys(): Set<string> {
  const raw = loadFromStorage<string[]>(
    STORAGE_KEYS.DISMISSED_ANNOUNCEMENTS,
    []
  );
  return new Set(Array.isArray(raw) ? raw.filter((v) => typeof v === "string") : []);
}

export function dismissAnnouncement(id: string, revision: number = 1): void {
  const key = getAnnouncementDismissKey({ id, revision });
  const current = getDismissedAnnouncementKeys();
  current.add(key);
  saveToStorage(STORAGE_KEYS.DISMISSED_ANNOUNCEMENTS, Array.from(current));
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(COMMUNITY_ANNOUNCEMENTS_EVENT));
  }
}

function sortAnnouncements(
  list: CommunityAnnouncement[]
): CommunityAnnouncement[] {
  return [...list].sort((a, b) => {
    if (b.priority !== a.priority) return b.priority - a.priority;
    return b.updatedAt.localeCompare(a.updatedAt);
  });
}

function hasStoredAnnouncementsKey(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const mode = getActiveAppMode();
    const scopedKey = `${mode}_${STORAGE_KEYS.COMMUNITY_ANNOUNCEMENTS}`;
    return (
      window.localStorage.getItem(scopedKey) !== null ||
      window.localStorage.getItem(STORAGE_KEYS.COMMUNITY_ANNOUNCEMENTS) !== null
    );
  } catch {
    return false;
  }
}

export function getCommunityAnnouncements(): CommunityAnnouncement[] {
  if (!hasStoredAnnouncementsKey()) {
    return sortAnnouncements(DEFAULT_COMMUNITY_ANNOUNCEMENTS);
  }
  const stored = loadFromStorage<CommunityAnnouncement[]>(
    STORAGE_KEYS.COMMUNITY_ANNOUNCEMENTS,
    []
  );
  return Array.isArray(stored) ? sortAnnouncements(stored) : [];
}

function isFirestoreConfigured(): boolean {
  return Boolean(
    db && typeof db === "object" && ("app" in db || "type" in db)
  );
}

export function subscribeToCommunityAnnouncements(
  callback: (items: CommunityAnnouncement[]) => void
): () => void {
  callback(getCommunityAnnouncements());

  const handleLocalChange = () => {
    callback(getCommunityAnnouncements());
  };

  if (typeof window !== "undefined") {
    window.addEventListener(COMMUNITY_ANNOUNCEMENTS_EVENT, handleLocalChange);
    window.addEventListener("storage", handleLocalChange);
  }

  let unsubFirestore: (() => void) | null = null;
  if (getActiveAppMode() === "real" && isFirestoreConfigured()) {
    try {
      const docRef = doc(
        db,
        SYSTEM_CONTROL_COLLECTION,
        COMMUNITY_ANNOUNCEMENTS_DOC
      );
      unsubFirestore = onSnapshot(
        docRef,
        (snapshot) => {
          if (snapshot.exists()) {
            const data = snapshot.data() as {
              announcements?: CommunityAnnouncement[];
            };
            if (Array.isArray(data?.announcements)) {
              const sorted = sortAnnouncements(data.announcements);
              saveToStorage(STORAGE_KEYS.COMMUNITY_ANNOUNCEMENTS, sorted);
              callback(sorted);
              return;
            }
          }
          callback(getCommunityAnnouncements());
        },
        (error) => {
          console.warn(
            "[VESSEL Announcements] Aviso en listener de Firestore, usando caché local:",
            error
          );
          callback(getCommunityAnnouncements());
        }
      );
    } catch (err) {
      console.warn(
        "[VESSEL Announcements] Error inicializando listener de Firestore:",
        err
      );
    }
  }

  return () => {
    if (typeof window !== "undefined") {
      window.removeEventListener(
        COMMUNITY_ANNOUNCEMENTS_EVENT,
        handleLocalChange
      );
      window.removeEventListener("storage", handleLocalChange);
    }
    if (unsubFirestore) {
      unsubFirestore();
    }
  };
}

export async function saveCommunityAnnouncements(
  items: CommunityAnnouncement[],
  operator?: StaffMember
): Promise<boolean> {
  const sorted = sortAnnouncements(items);
  saveToStorage(STORAGE_KEYS.COMMUNITY_ANNOUNCEMENTS, sorted);

  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent(COMMUNITY_ANNOUNCEMENTS_EVENT, { detail: sorted })
    );
  }

  if (getActiveAppMode() === "real" && isFirestoreConfigured()) {
    try {
      const docRef = doc(
        db,
        SYSTEM_CONTROL_COLLECTION,
        COMMUNITY_ANNOUNCEMENTS_DOC
      );
      await setDoc(
        docRef,
        sanitizeForFirestore({
          announcements: sorted,
          updatedAt: new Date().toISOString(),
          updatedBy: operator?.name || "Admin",
        }),
        { merge: true }
      );
    } catch (err) {
      console.warn(
        "[VESSEL Announcements] No se pudo sincronizar con Firestore (mantenido localmente):",
        err
      );
    }
  }

  return true;
}

export async function upsertCommunityAnnouncement(
  input: Omit<
    CommunityAnnouncement,
    "id" | "createdAt" | "updatedAt" | "revision"
  > & {
    id?: string;
    revision?: number;
    createdAt?: string;
  },
  operator?: StaffMember
): Promise<CommunityAnnouncement> {
  const existingList = getCommunityAnnouncements();
  const nowIso = new Date().toISOString();
  const existing = input.id
    ? existingList.find((item) => item.id === input.id)
    : undefined;

  const cleanBullets = input.bullets
    .map((line) => line.trim())
    .filter(Boolean);

  const normalized: CommunityAnnouncement = {
    id:
      existing?.id ||
      input.id ||
      `ann-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: input.title.trim(),
    bullets: cleanBullets,
    ctaLabel: input.ctaLabel?.trim() || undefined,
    ctaUrl: sanitizeAnnouncementUrl(input.ctaUrl),
    imageUrl: input.imageUrl?.trim() || undefined,
    imageAlt: input.imageAlt?.trim() || input.title.trim(),
    category: input.category,
    tone: input.tone,
    placement: input.placement,
    isActive: input.isActive,
    priority: Number.isFinite(input.priority) ? input.priority : 50,
    startsAt: input.startsAt?.trim() || undefined,
    endsAt: input.endsAt?.trim() || undefined,
    revision: existing ? existing.revision : input.revision ?? 1,
    createdAt: existing?.createdAt || input.createdAt || nowIso,
    updatedAt: nowIso,
    createdBy: existing?.createdBy || operator?.name || "Admin",
  };

  const nextList = existing
    ? existingList.map((item) =>
        item.id === normalized.id ? normalized : item
      )
    : [normalized, ...existingList];

  await saveCommunityAnnouncements(nextList, operator);

  if (operator) {
    logAdminAction({
      operatorId: operator.id,
      operatorName: operator.name,
      operatorRole: operator.role,
      action: existing ? "ANNOUNCEMENT_UPDATED" : "ANNOUNCEMENT_CREATED",
      details: `${existing ? "Actualizó" : "Creó"} el anuncio comunitario '${normalized.title}'`,
    });
  }

  return normalized;
}

export async function toggleCommunityAnnouncement(
  id: string,
  operator?: StaffMember
): Promise<boolean> {
  const list = getCommunityAnnouncements();
  const target = list.find((a) => a.id === id);
  if (!target) return false;

  const nextActive = !target.isActive;
  const nextList = list.map((a) =>
    a.id === id
      ? { ...a, isActive: nextActive, updatedAt: new Date().toISOString() }
      : a
  );
  await saveCommunityAnnouncements(nextList, operator);

  if (operator) {
    logAdminAction({
      operatorId: operator.id,
      operatorName: operator.name,
      operatorRole: operator.role,
      action: "ANNOUNCEMENT_TOGGLED",
      details: `${nextActive ? "Activó" : "Pausó"} el anuncio '${target.title}'`,
    });
  }

  return nextActive;
}

export async function republishCommunityAnnouncement(
  id: string,
  operator?: StaffMember
): Promise<number> {
  const list = getCommunityAnnouncements();
  const target = list.find((a) => a.id === id);
  if (!target) return 1;

  const nextRevision = (target.revision ?? 1) + 1;
  const nextList = list.map((a) =>
    a.id === id
      ? {
          ...a,
          isActive: true,
          revision: nextRevision,
          updatedAt: new Date().toISOString(),
        }
      : a
  );
  await saveCommunityAnnouncements(nextList, operator);

  if (operator) {
    logAdminAction({
      operatorId: operator.id,
      operatorName: operator.name,
      operatorRole: operator.role,
      action: "ANNOUNCEMENT_UPDATED",
      details: `Re-publicó el anuncio '${target.title}' (revisión v${nextRevision})`,
    });
  }

  return nextRevision;
}

export async function deleteCommunityAnnouncement(
  id: string,
  operator?: StaffMember
): Promise<void> {
  const list = getCommunityAnnouncements();
  const target = list.find((a) => a.id === id);
  const nextList = list.filter((a) => a.id !== id);
  await saveCommunityAnnouncements(nextList, operator);

  if (operator && target) {
    logAdminAction({
      operatorId: operator.id,
      operatorName: operator.name,
      operatorRole: operator.role,
      action: "ANNOUNCEMENT_DELETED",
      details: `Eliminó el anuncio comunitario '${target.title}'`,
    });
  }
}
