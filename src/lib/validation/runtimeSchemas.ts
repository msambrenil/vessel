import type { AdminTabId } from "@/components/admin/AdminNav";

export interface PasscodePayloadValidation {
  ok: true;
  passcode: string;
}

export interface PasscodePayloadError {
  ok: false;
  error: string;
}

export function parsePasscodePayload(
  body: unknown
): PasscodePayloadValidation | PasscodePayloadError {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, error: "Invalid request payload" };
  }
  const rawPasscode = (body as Record<string, unknown>).passcode;
  if (typeof rawPasscode !== "string") {
    return { ok: false, error: "Passcode required" };
  }
  const trimmed = rawPasscode.trim();
  if (!trimmed) {
    return { ok: false, error: "Passcode required" };
  }
  if (trimmed.length > 256) {
    return { ok: false, error: "Passcode exceeds maximum length" };
  }
  return { ok: true, passcode: trimmed };
}

const ADMIN_TABS = new Set<AdminTabId>([
  "dashboard",
  "community",
  "catalog",
  "growth",
  "governance",
  "system",
]);

export function isValidAdminTab(value: unknown): value is AdminTabId {
  return typeof value === "string" && ADMIN_TABS.has(value as AdminTabId);
}

export function parseSafeJson<T>(
  raw: string | null | undefined,
  guard?: (val: unknown) => val is T
): T | null {
  if (!raw || typeof raw !== "string") return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (guard) {
      return guard(parsed) ? parsed : null;
    }
    return parsed as T;
  } catch {
    return null;
  }
}
