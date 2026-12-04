import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  type Unsubscribe,
} from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { sanitizeForFirestore } from "@/lib/firebase/firestoreSanitizer";
import {
  loadFromStorage,
  saveToStorage,
  STORAGE_KEYS,
  getActiveAppMode,
  type AppMode,
} from "@/lib/storage/localStorageSync";
import type { AdminAuditLogEntry } from "@/types/admin";

export const INITIAL_AUDIT_LOGS: AdminAuditLogEntry[] = [
  {
    id: "aud-001",
    timestamp: "Hoy, 01:15",
    operatorId: "staff-01",
    operatorName: "ALEX // COMMAND_ROOT",
    operatorRole: "superadmin",
    action: "STAFF_CREATED",
    details: "Inicialización del sistema de consola táctica VESSEL OPS.",
  },
  {
    id: "aud-002",
    timestamp: "Hoy, 00:30",
    operatorId: "staff-02",
    operatorName: "VAL // TRUST_LEAD",
    operatorRole: "moderator",
    action: "USER_VERIFIED",
    targetUserId: "usr-001",
    targetUserCodename: "MATÍAS // TOP",
    details: "Aprobación de verificación biométrica 3D con 99.8% de confianza facial.",
  },
];

const AUDIT_COLLECTION = "vessel_admin_audit_logs";

function isFirestoreReady(): boolean {
  return Boolean(db && typeof db === "object" && ("app" in db || "type" in db));
}

export const getAdminAuditLogs = (
  mode: AppMode = getActiveAppMode()
): AdminAuditLogEntry[] => {
  const logs = loadFromStorage<AdminAuditLogEntry[]>(STORAGE_KEYS.ADMIN_AUDIT, [], mode);
  if (!logs || logs.length === 0) {
    return mode === "test" ? INITIAL_AUDIT_LOGS : [];
  }
  return logs;
};

export const logAdminAction = (
  entry: Omit<AdminAuditLogEntry, "id" | "timestamp">,
  mode: AppMode = getActiveAppMode()
): AdminAuditLogEntry => {
  const currentLogs = getAdminAuditLogs(mode);
  const now = new Date();
  const timeStr = `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`;
  const newEntry: AdminAuditLogEntry = {
    ...entry,
    id: `aud-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    timestamp: `Hoy, ${timeStr}`,
  };

  const updated = [newEntry, ...currentLogs.slice(0, 199)];
  saveToStorage(STORAGE_KEYS.ADMIN_AUDIT, updated, mode);

  if (mode === "real" && typeof window !== "undefined" && isFirestoreReady()) {
    const auditRef = doc(db, AUDIT_COLLECTION, newEntry.id);
    setDoc(
      auditRef,
      sanitizeForFirestore({
        ...newEntry,
        createdAtMs: now.getTime(),
      })
    ).catch((err) => {
      console.warn("[VESSEL Audit] Error persistiendo registro en Firestore:", err);
    });
  }

  return newEntry;
};

export const subscribeToAdminAuditLogs = (
  onUpdate: (logs: AdminAuditLogEntry[]) => void,
  mode: AppMode = getActiveAppMode()
): Unsubscribe => {
  if (mode !== "real" || typeof window === "undefined" || !isFirestoreReady()) {
    onUpdate(getAdminAuditLogs(mode));
    return () => {};
  }

  const q = query(
    collection(db, AUDIT_COLLECTION),
    orderBy("createdAtMs", "desc"),
    limit(200)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      if (!snapshot.empty) {
        const cloudLogs = snapshot.docs.map((d) => {
          const data = d.data() as AdminAuditLogEntry;
          return { ...data, id: data.id || d.id };
        });
        saveToStorage(STORAGE_KEYS.ADMIN_AUDIT, cloudLogs, "real");
        onUpdate(cloudLogs);
      } else {
        onUpdate(getAdminAuditLogs("real"));
      }
    },
    (err) => {
      console.warn("[VESSEL Audit] Error suscribiendo auditoría en Firestore:", err);
      onUpdate(getAdminAuditLogs("real"));
    }
  );
};
