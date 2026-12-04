import { createHmac, timingSafeEqual } from "crypto";
import {
  ADMIN_SESSION_COOKIE_NAME,
  ADMIN_SESSION_TTL_MS,
  createAdminSessionToken,
} from "../../src/lib/admin/adminSessionToken";
import { serializeCookie } from "../_lib/cookies";
import { parsePasscodePayload } from "../../src/lib/validation/runtimeSchemas";

// Rate limiting en memoria con tope LRU para mitigación de fuerza bruta (P0)
const failedAttemptsMap = new Map<string, { count: number; resetAt: number }>();
const MAX_FAILED_ATTEMPTS = 10;
const RATE_LIMIT_WINDOW_MS = 5 * 60 * 1000; // 5 minutos
const MAX_TRACKED_KEYS = 2000;

function pruneExpiredRateLimits(now: number): void {
  if (failedAttemptsMap.size < MAX_TRACKED_KEYS) return;
  for (const [key, value] of failedAttemptsMap.entries()) {
    if (now > value.resetAt) {
      failedAttemptsMap.delete(key);
    }
  }
  while (failedAttemptsMap.size >= MAX_TRACKED_KEYS) {
    const oldestKey = failedAttemptsMap.keys().next().value;
    if (oldestKey === undefined) break;
    failedAttemptsMap.delete(oldestKey);
  }
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const record = failedAttemptsMap.get(ip);
  if (!record) return false;
  if (now > record.resetAt) {
    failedAttemptsMap.delete(ip);
    return false;
  }
  return record.count >= MAX_FAILED_ATTEMPTS;
}

function recordFailedAttempt(ip: string): void {
  const now = Date.now();
  pruneExpiredRateLimits(now);
  const record = failedAttemptsMap.get(ip);
  if (!record || now > record.resetAt) {
    failedAttemptsMap.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
  } else {
    record.count += 1;
  }
}

function clearRateLimit(ip: string): void {
  failedAttemptsMap.delete(ip);
}

/**
 * Endpoint seguro para verificación de clave maestra administrativa (P0).
 * Protege la credencial en el entorno del servidor y previene su filtración en bundles JS del cliente.
 */
export async function POST(request: Request): Promise<Response> {
  try {
    const clientIp =
      request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "unknown-client";

    if (isRateLimited(clientIp)) {
      return Response.json(
        { authorized: false, error: "Too many failed attempts. Try again later." },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = parsePasscodePayload(body);

    // La variable de servidor privada ADMIN_MASTER_PASSCODE es la única autoridad de servidor (P0).
    const masterPasscode = (process.env.ADMIN_MASTER_PASSCODE || "").trim();

    if (!masterPasscode) {
      return Response.json(
        { authorized: false, error: "Master passcode not configured on server" },
        { status: 500 }
      );
    }

    if (!parsed.ok) {
      return Response.json(
        { authorized: false, error: parsed.error },
        { status: 400 }
      );
    }

    // Comparación HMAC de longitud fija en tiempo constante (no filtra longitud del secreto)
    const key = masterPasscode;
    const providedDigest = createHmac("sha256", key).update(parsed.passcode, "utf8").digest();
    const expectedDigest = createHmac("sha256", key).update(masterPasscode, "utf8").digest();
    const isAuthorized = timingSafeEqual(providedDigest, expectedDigest);

    if (!isAuthorized) {
      recordFailedAttempt(clientIp);
      return Response.json(
        { authorized: false, message: "Invalid credentials" },
        { status: 401 }
      );
    }

    clearRateLimit(clientIp);

    const now = Date.now();
    const sessionToken = createAdminSessionToken(now);
    const headers = new Headers({
      "Cache-Control": "no-store, no-cache, must-revalidate",
    });

    if (sessionToken) {
      headers.set(
        "Set-Cookie",
        serializeCookie({
          name: ADMIN_SESSION_COOKIE_NAME,
          value: sessionToken,
          httpOnly: true,
          sameSite: "strict",
          secure: process.env.NODE_ENV === "production",
          path: "/",
          maxAge: Math.floor(ADMIN_SESSION_TTL_MS / 1000),
        })
      );
    }

    return Response.json({ authorized: true, timestamp: now }, { status: 200, headers });
  } catch {
    return Response.json(
      { authorized: false, error: "Internal authentication error" },
      { status: 500 }
    );
  }
}
