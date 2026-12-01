import { createHmac, timingSafeEqual } from "crypto";

export const ADMIN_SESSION_COOKIE_NAME = "vessel_admin_session";
export const ADMIN_SESSION_TTL_MS = 2 * 60 * 60 * 1000; // 2 horas

interface AdminCookiePayload {
  sub: "admin";
  iat: number;
  exp: number;
}

function getSigningSecret(): string | null {
  const secret = (
    process.env.ADMIN_SESSION_SECRET ||
    process.env.ADMIN_MASTER_PASSCODE ||
    ""
  ).trim();
  return secret.length > 0 ? secret : null;
}

function signPayload(encodedPayload: string, secret: string): string {
  return createHmac("sha256", secret).update(encodedPayload).digest("base64url");
}

/**
 * Crea un token firmado HMAC-SHA256 para la cookie HttpOnly de sesión administrativa.
 */
export function createAdminSessionToken(nowMs: number = Date.now()): string | null {
  const secret = getSigningSecret();
  if (!secret) return null;

  const payload: AdminCookiePayload = {
    sub: "admin",
    iat: nowMs,
    exp: nowMs + ADMIN_SESSION_TTL_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const signature = signPayload(encodedPayload, secret);
  return `${encodedPayload}.${signature}`;
}

/**
 * Verifica firma HMAC-SHA256 en tiempo constante y expiración del token de sesión administrativa.
 */
export function verifyAdminSessionToken(
  token: string | undefined | null,
  nowMs: number = Date.now()
): boolean {
  if (!token || typeof token !== "string") return false;
  const secret = getSigningSecret();
  if (!secret) return false;

  const dotIdx = token.indexOf(".");
  if (dotIdx <= 0 || dotIdx === token.length - 1) return false;

  const encodedPayload = token.slice(0, dotIdx);
  const providedSig = token.slice(dotIdx + 1);
  const expectedSig = signPayload(encodedPayload, secret);

  const providedBuf = Buffer.from(providedSig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (providedBuf.length !== expectedBuf.length) return false;
  if (!timingSafeEqual(providedBuf, expectedBuf)) return false;

  try {
    const parsed = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8")
    ) as AdminCookiePayload;
    if (
      parsed.sub !== "admin" ||
      typeof parsed.iat !== "number" ||
      typeof parsed.exp !== "number"
    ) {
      return false;
    }
    return nowMs >= parsed.iat && nowMs < parsed.exp;
  } catch {
    return false;
  }
}

/**
 * Extrae una cookie por nombre desde la cabecera `Cookie`.
 */
export function readCookieValue(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) return null;
  const parts = cookieHeader.split(";");
  for (const part of parts) {
    const eqIdx = part.indexOf("=");
    if (eqIdx === -1) continue;
    const key = part.slice(0, eqIdx).trim();
    if (key === name) {
      return decodeURIComponent(part.slice(eqIdx + 1).trim());
    }
  }
  return null;
}
