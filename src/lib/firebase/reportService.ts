"use client";

import {
  collection,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { db } from "./config";
import { sanitizeForFirestore } from "./firestoreSanitizer";
import {
  ModerationReport,
  ReportReason,
  ReportSource,
  ReportTargetType,
} from "@/types/admin";
import {
  ALLOWED_USER_REPORT_REASONS,
  getReportSeverity,
} from "@/data/reportReasonsCatalog";
import {
  getActiveAppMode,
  loadFromStorage,
  saveToStorage,
  STORAGE_KEYS,
} from "@/lib/storage/localStorageSync";

export const REPORTS_COLLECTION = "vessel_reports";
export const RECENT_REPORTS_STORAGE_KEY = "vessel_recent_reports_v1";
export const REPORT_DUPLICATE_TTL_MS = 24 * 60 * 60 * 1000;
export const MAX_REPORT_DETAILS_LENGTH = 600;
export const MIN_OTHER_REPORT_DETAILS_LENGTH = 10;
export const MAX_CHAT_SNIPPET_LENGTH = 500;

export interface SubmitModerationReportInput {
  reporterId: string;
  reporterCodename: string;
  reporterAvatar?: string;
  reportedUserId: string;
  reportedUserCodename: string;
  reportedUserAvatar?: string;
  reason: ReportReason;
  details?: string;
  source: ReportSource;
  targetType?: ReportTargetType;
  chatSnippet?: string;
  messageId?: string;
  groupId?: string;
  groupName?: string;
  evidenceUrls?: string[];
  autoBlocked?: boolean;
}

export interface SubmitModerationReportResult {
  ok: boolean;
  reportId?: string;
  report?: ModerationReport;
  duplicate?: boolean;
  error?:
    | "invalid_reporter"
    | "invalid_target"
    | "self_report"
    | "invalid_reason"
    | "details_required"
    | "duplicate"
    | "unknown";
}

function buildDuplicateKey(input: {
  reporterId: string;
  targetType: ReportTargetType;
  reportedUserId: string;
  source: ReportSource;
  messageId?: string;
}): string {
  const base = `${input.reporterId}::${input.targetType}::${input.reportedUserId}`;
  if (input.source === "group_message" && input.messageId) {
    return `${base}::msg:${input.messageId}`;
  }
  return base;
}

function readRecentReportTimestamps(): Record<string, number> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(RECENT_REPORTS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, number>;
    if (!parsed || typeof parsed !== "object") return {};
    const cutoff = Date.now() - REPORT_DUPLICATE_TTL_MS;
    const pruned: Record<string, number> = {};
    for (const [k, ts] of Object.entries(parsed)) {
      if (typeof ts === "number" && ts > cutoff) {
        pruned[k] = ts;
      }
    }
    return pruned;
  } catch {
    return {};
  }
}

function isDuplicateRecentReport(key: string): boolean {
  const map = readRecentReportTimestamps();
  const ts = map[key];
  return typeof ts === "number" && Date.now() - ts < REPORT_DUPLICATE_TTL_MS;
}

function markRecentReportSubmitted(key: string): void {
  if (typeof window === "undefined") return;
  try {
    const map = readRecentReportTimestamps();
    map[key] = Date.now();
    window.localStorage.setItem(RECENT_REPORTS_STORAGE_KEY, JSON.stringify(map));
  } catch {}
}

function formatReportTimestamp(nowMs: number): string {
  try {
    return new Date(nowMs).toLocaleString("es-AR", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  } catch {
    return new Date(nowMs).toISOString();
  }
}

function normalizeCloudReport(
  id: string,
  data: Record<string, unknown>
): ModerationReport {
  return {
    id,
    reporterId: String(data.reporterId || ""),
    reporterCodename: String(data.reporterCodename || "VESSEL"),
    reporterAvatar:
      typeof data.reporterAvatar === "string" ? data.reporterAvatar : undefined,
    reportedUserId: String(data.reportedUserId || ""),
    reportedUserCodename: String(data.reportedUserCodename || "Usuario"),
    reportedUserAvatar:
      typeof data.reportedUserAvatar === "string"
        ? data.reportedUserAvatar
        : undefined,
    reason: (data.reason as ReportReason) || "other",
    severity:
      (data.severity as ModerationReport["severity"]) ||
      getReportSeverity((data.reason as ReportReason) || "other"),
    source: data.source as ReportSource | undefined,
    targetType: (data.targetType as ReportTargetType) || "user",
    groupId: typeof data.groupId === "string" ? data.groupId : undefined,
    groupName: typeof data.groupName === "string" ? data.groupName : undefined,
    messageId: typeof data.messageId === "string" ? data.messageId : undefined,
    autoBlocked:
      typeof data.autoBlocked === "boolean" ? data.autoBlocked : undefined,
    details: typeof data.details === "string" ? data.details : "",
    status: (data.status as ModerationReport["status"]) || "pending",
    createdAt:
      typeof data.createdAt === "string" ? data.createdAt : "Reciente",
    createdAtMs:
      typeof data.createdAtMs === "number" ? data.createdAtMs : undefined,
    resolvedAt:
      typeof data.resolvedAt === "string" ? data.resolvedAt : undefined,
    resolvedByStaffId:
      typeof data.resolvedByStaffId === "string"
        ? data.resolvedByStaffId
        : undefined,
    resolvedByStaffName:
      typeof data.resolvedByStaffName === "string"
        ? data.resolvedByStaffName
        : undefined,
    resolutionNotes:
      typeof data.resolutionNotes === "string"
        ? data.resolutionNotes
        : undefined,
    chatSnippet:
      typeof data.chatSnippet === "string" ? data.chatSnippet : undefined,
    evidenceUrls: Array.isArray(data.evidenceUrls)
      ? (data.evidenceUrls.filter((u) => typeof u === "string") as string[])
      : undefined,
    actionTaken:
      typeof data.actionTaken === "string" ? data.actionTaken : undefined,
  };
}

function saveReportLocally(report: ModerationReport): void {
  const mode = getActiveAppMode();
  const existing = loadFromStorage<ModerationReport[]>(
    STORAGE_KEYS.ADMIN_REPORTS,
    [],
    mode
  );
  const next = [
    report,
    ...(existing || []).filter((r) => r.id !== report.id),
  ].slice(0, 200);
  saveToStorage(STORAGE_KEYS.ADMIN_REPORTS, next, mode);
}

/**
 * Envía un reporte de usuario o grupo a moderación (`vessel_reports`).
 * Valida reglas básicas, previene duplicados en 24h y persiste en Firestore + respaldo local.
 */
export async function submitModerationReport(
  input: SubmitModerationReportInput
): Promise<SubmitModerationReportResult> {
  const reporterId = input.reporterId?.trim();
  const reportedUserId = input.reportedUserId?.trim();
  const targetType: ReportTargetType = input.targetType ?? "user";

  if (!reporterId) {
    return { ok: false, error: "invalid_reporter" };
  }
  if (!reportedUserId) {
    return { ok: false, error: "invalid_target" };
  }
  if (targetType === "user" && reporterId === reportedUserId) {
    return { ok: false, error: "self_report" };
  }
  if (!ALLOWED_USER_REPORT_REASONS.includes(input.reason)) {
    return { ok: false, error: "invalid_reason" };
  }

  const trimmedDetails = (input.details || "")
    .trim()
    .slice(0, MAX_REPORT_DETAILS_LENGTH);
  if (
    input.reason === "other" &&
    trimmedDetails.length < MIN_OTHER_REPORT_DETAILS_LENGTH
  ) {
    return { ok: false, error: "details_required" };
  }

  const dedupeKey = buildDuplicateKey({
    reporterId,
    targetType,
    reportedUserId,
    source: input.source,
    messageId: input.messageId,
  });
  if (isDuplicateRecentReport(dedupeKey)) {
    return { ok: false, duplicate: true, error: "duplicate" };
  }

  const nowMs = Date.now();
  const reportId = `rep_${nowMs}_${Math.random().toString(36).slice(2, 7)}`;
  const trimmedSnippet = input.chatSnippet
    ? input.chatSnippet.trim().slice(0, MAX_CHAT_SNIPPET_LENGTH)
    : undefined;

  const report: ModerationReport = {
    id: reportId,
    reporterId,
    reporterCodename: (input.reporterCodename || "VESSEL").trim().slice(0, 80),
    reporterAvatar: input.reporterAvatar || undefined,
    reportedUserId,
    reportedUserCodename: (input.reportedUserCodename || "Usuario")
      .trim()
      .slice(0, 80),
    reportedUserAvatar: input.reportedUserAvatar || undefined,
    reason: input.reason,
    severity: getReportSeverity(input.reason),
    source: input.source,
    targetType,
    groupId: input.groupId?.trim().slice(0, 128) || undefined,
    groupName: input.groupName?.trim().slice(0, 100) || undefined,
    messageId: input.messageId?.trim().slice(0, 128) || undefined,
    autoBlocked:
      typeof input.autoBlocked === "boolean" ? input.autoBlocked : undefined,
    details: trimmedDetails,
    status: "pending",
    createdAt: formatReportTimestamp(nowMs),
    createdAtMs: nowMs,
    chatSnippet: trimmedSnippet || undefined,
    evidenceUrls: Array.isArray(input.evidenceUrls)
      ? input.evidenceUrls.slice(0, 5)
      : undefined,
  };

  saveReportLocally(report);

  if (getActiveAppMode() === "real") {
    try {
      const payload = sanitizeForFirestore({
        ...report,
        createdAtServer: serverTimestamp(),
      });
      await setDoc(doc(db, REPORTS_COLLECTION, reportId), payload);
    } catch (err) {
      console.warn(
        "[reportService] Error al persistir denuncia en Firestore, resguardada localmente:",
        err
      );
    }
  }

  markRecentReportSubmitted(dedupeKey);
  return { ok: true, reportId, report };
}

function readLocalRealReports(): ModerationReport[] {
  const local = loadFromStorage<ModerationReport[]>(
    STORAGE_KEYS.ADMIN_REPORTS,
    [],
    "real"
  );
  return (local || []).filter(
    (r) => r.id !== "rep-001" && r.id !== "rep-002"
  );
}

function mergeReports(
  cloudReports: ModerationReport[],
  localReports: ModerationReport[]
): ModerationReport[] {
  const map = new Map<string, ModerationReport>();
  for (const r of localReports) {
    if (r?.id) map.set(r.id, r);
  }
  for (const r of cloudReports) {
    if (r?.id) map.set(r.id, r);
  }
  return Array.from(map.values()).sort(
    (a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0)
  );
}

export async function fetchModerationReportsFromCloud(): Promise<
  ModerationReport[]
> {
  if (getActiveAppMode() !== "real") {
    return loadFromStorage<ModerationReport[]>(
      STORAGE_KEYS.ADMIN_REPORTS,
      [],
      "test"
    );
  }
  try {
    const q = query(
      collection(db, REPORTS_COLLECTION),
      orderBy("createdAtMs", "desc"),
      limit(150)
    );
    const snap = await getDocs(q);
    const cloud: ModerationReport[] = [];
    snap.forEach((docSnap) => {
      cloud.push(
        normalizeCloudReport(
          docSnap.id,
          docSnap.data() as Record<string, unknown>
        )
      );
    });
    return mergeReports(cloud, readLocalRealReports());
  } catch (err) {
    console.warn("[reportService] Error leyendo denuncias en Firestore:", err);
    return readLocalRealReports();
  }
}

export function subscribeToModerationReports(
  callback: (reports: ModerationReport[]) => void
): () => void {
  if (getActiveAppMode() !== "real") {
    callback(
      loadFromStorage<ModerationReport[]>(
        STORAGE_KEYS.ADMIN_REPORTS,
        [],
        "test"
      )
    );
    return () => {};
  }

  try {
    const q = query(
      collection(db, REPORTS_COLLECTION),
      orderBy("createdAtMs", "desc"),
      limit(150)
    );
    return onSnapshot(
      q,
      (snapshot) => {
        const cloud: ModerationReport[] = [];
        snapshot.forEach((docSnap) => {
          cloud.push(
            normalizeCloudReport(
              docSnap.id,
              docSnap.data() as Record<string, unknown>
            )
          );
        });
        const merged = mergeReports(cloud, readLocalRealReports());
        saveToStorage(STORAGE_KEYS.ADMIN_REPORTS, merged, "real");
        callback(merged);
      },
      (err) => {
        console.warn("[reportService] Error en suscripción de denuncias:", err);
        callback(readLocalRealReports());
      }
    );
  } catch {
    callback(readLocalRealReports());
    return () => {};
  }
}

export async function updateModerationReportInCloud(
  reportId: string,
  patch: Partial<
    Pick<
      ModerationReport,
      | "status"
      | "actionTaken"
      | "resolutionNotes"
      | "resolvedAt"
      | "resolvedByStaffId"
      | "resolvedByStaffName"
    >
  >
): Promise<void> {
  if (getActiveAppMode() !== "real" || !reportId) return;
  try {
    await setDoc(
      doc(db, REPORTS_COLLECTION, reportId),
      sanitizeForFirestore({
        ...patch,
        updatedAtServer: serverTimestamp(),
      }),
      { merge: true }
    );
  } catch (err) {
    console.warn(
      `[reportService] No se pudo actualizar reporte ${reportId} en Firestore:`,
      err
    );
  }
}
