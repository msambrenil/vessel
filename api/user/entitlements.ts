import {
  ADMIN_SESSION_COOKIE_NAME,
  readCookieValue,
  verifyAdminSessionToken,
} from "../../src/lib/admin/adminSessionToken";
import {
  getFirestoreDocumentFields,
  isFirebaseAdminConfigured,
  patchFirestoreFields,
  verifyFirebaseIdToken,
} from "../_lib/firebaseAdminRest";

type EntitlementAction = "boost_respect" | "set_plan";
type RespectBoostReason = "encounter" | "liveness";

function parseEntitlementBody(body: unknown):
  | { ok: true; action: "boost_respect"; delta: number; reason?: RespectBoostReason }
  | { ok: true; action: "set_plan"; targetUid?: string; tier: "free" | "unlimited" | "pro" }
  | { ok: false; error: string } {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, error: "Invalid request payload" };
  }

  const record = body as Record<string, unknown>;
  const action = record.action as EntitlementAction | undefined;

  if (action === "boost_respect") {
    let reason: RespectBoostReason | undefined;
    if (record.reason !== undefined) {
      if (record.reason !== "encounter" && record.reason !== "liveness") {
        return { ok: false, error: "Invalid boost reason" };
      }
      reason = record.reason;
    }

    const maxDelta = reason === "liveness" ? 20 : 5;
    const defaultDelta = reason === "liveness" ? 20 : 5;
    const rawDelta = record.delta === undefined ? defaultDelta : Number(record.delta);
    if (!Number.isFinite(rawDelta) || rawDelta < 1 || rawDelta > maxDelta) {
      return { ok: false, error: `delta must be between 1 and ${maxDelta}` };
    }
    return { ok: true, action: "boost_respect", delta: Math.round(rawDelta), reason };
  }

  if (action === "set_plan") {
    const tier = record.tier;
    if (tier !== "free" && tier !== "unlimited" && tier !== "pro") {
      return { ok: false, error: "Invalid plan tier" };
    }
    const targetUid =
      typeof record.targetUid === "string" && record.targetUid.trim().length > 0
        ? record.targetUid.trim()
        : undefined;
    return { ok: true, action: "set_plan", tier, targetUid };
  }

  return { ok: false, error: "Unsupported entitlement action" };
}

function readNumericField(
  fields: Record<string, Record<string, unknown>> | null,
  key: string,
  fallback: number
): number {
  const field = fields?.[key];
  if (!field) return fallback;
  const raw = field.integerValue ?? field.doubleValue;
  const num = Number(raw);
  return Number.isFinite(num) ? num : fallback;
}

/**
 * Endpoint serverless para mutaciones protegidas de reputación (`respectScore`)
 * y membresías (`userPlan`/`isUnlimited`), ejecutadas con credenciales de servidor.
 */
export async function POST(request: Request): Promise<Response> {
  try {
    const authHeader = request.headers.get("authorization") || "";
    const bearerMatch = authHeader.match(/^Bearer\s+(.+)$/i);
    const idToken = bearerMatch?.[1]?.trim() || "";

    if (!idToken) {
      return Response.json(
        { ok: false, error: "Missing Bearer ID token" },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = parseEntitlementBody(body);
    if (!parsed.ok) {
      return Response.json({ ok: false, error: parsed.error }, { status: 400 });
    }

    if (!isFirebaseAdminConfigured()) {
      return Response.json(
        {
          ok: false,
          configured: false,
          error: "Firebase Admin credentials not configured",
        },
        { status: 503 }
      );
    }

    const tokenUser = await verifyFirebaseIdToken(idToken);
    if (!tokenUser) {
      return Response.json(
        { ok: false, error: "Invalid or expired Firebase ID token" },
        { status: 401 }
      );
    }

    if (parsed.action === "set_plan") {
      const adminCookie = readCookieValue(
        request.headers.get("cookie"),
        ADMIN_SESSION_COOKIE_NAME
      );
      const hasAdminCookie = verifyAdminSessionToken(adminCookie);
      const hasAdminClaim = tokenUser.customAttributes.admin === true;

      if (!hasAdminCookie && !hasAdminClaim) {
        return Response.json(
          { ok: false, error: "Admin authorization required for plan changes" },
          { status: 403 }
        );
      }

      const targetUid = parsed.targetUid || tokenUser.uid;
      const isUnlimited = parsed.tier === "unlimited" || parsed.tier === "pro";
      const nowIso = new Date().toISOString();

      await Promise.all([
        patchFirestoreFields(`vessel_profiles/${targetUid}`, {
          userPlan: parsed.tier,
          isUnlimited,
          updatedAt: nowIso,
        }),
        patchFirestoreFields(`vessel_users/${targetUid}`, {
          userPlan: parsed.tier,
          isUnlimited,
          updatedAt: nowIso,
        }),
      ]);

      return Response.json(
        { ok: true, uid: targetUid, userPlan: parsed.tier, isUnlimited },
        { status: 200, headers: { "Cache-Control": "no-store" } }
      );
    }

    // action === "boost_respect"
    const existingFields = await getFirestoreDocumentFields(
      `vessel_profiles/${tokenUser.uid}`
    );
    const currentScore = readNumericField(existingFields, "respectScore", 70);
    const nextScore = Math.min(100, Math.max(0, currentScore + parsed.delta));
    const isAntiGhost = nextScore >= 85;
    const nowIso = new Date().toISOString();

    await Promise.all([
      patchFirestoreFields(`vessel_profiles/${tokenUser.uid}`, {
        respectScore: nextScore,
        isAntiGhost,
        updatedAt: nowIso,
      }),
      patchFirestoreFields(`vessel_users/${tokenUser.uid}`, {
        respectScore: nextScore,
        isAntiGhost,
        updatedAt: nowIso,
      }),
    ]);

    return Response.json(
      { ok: true, uid: tokenUser.uid, respectScore: nextScore, isAntiGhost },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("[VESSEL Entitlements API Error]", err);
    return Response.json(
      { ok: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
