"use client";

import { auth } from "./config";
import type { UserSubscriptionTier } from "@/types/vessel";

export interface RespectBoostResult {
  ok: boolean;
  respectScore?: number;
  isAntiGhost?: boolean;
  skipped?: boolean;
  status?: number;
}

export interface UserPlanChangeResult {
  ok: boolean;
  userPlan?: UserSubscriptionTier;
  isUnlimited?: boolean;
  skipped?: boolean;
  status?: number;
}

async function getCurrentIdToken(): Promise<string | null> {
  const currentUser = auth?.currentUser;
  if (!currentUser || typeof currentUser.getIdToken !== "function") {
    return null;
  }
  try {
    const token = await currentUser.getIdToken();
    return token || null;
  } catch {
    return null;
  }
}

/**
 * Solicita al servidor incrementar el `respectScore` del usuario autenticado
 * mediante `/api/user/entitlements` (reemplazando escrituras directas en cliente).
 */
export async function requestRespectBoost(
  delta = 5,
  reason: "encounter" | "liveness" = "encounter"
): Promise<RespectBoostResult> {
  if (typeof fetch !== "function") {
    return { ok: false, skipped: true };
  }

  const idToken = await getCurrentIdToken();
  if (!idToken) {
    return { ok: false, skipped: true };
  }

  try {
    const res = await fetch("/api/user/entitlements", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${idToken}`,
      },
      credentials: "include",
      body: JSON.stringify({
        action: "boost_respect",
        delta,
        reason,
      }),
    });

    const data = (await res.json().catch(() => null)) as
      | { ok?: boolean; respectScore?: number; isAntiGhost?: boolean }
      | null;

    if (!res.ok) {
      return { ok: false, status: res.status };
    }

    return {
      ok: Boolean(data?.ok ?? true),
      respectScore:
        typeof data?.respectScore === "number" ? data.respectScore : undefined,
      isAntiGhost:
        typeof data?.isAntiGhost === "boolean" ? data.isAntiGhost : undefined,
      status: res.status,
    };
  } catch (err) {
    console.warn("[VESSEL Entitlements] Error solicitando boost_respect:", err);
    return { ok: false };
  }
}

/**
 * Solicita al servidor actualizar `userPlan` / `isUnlimited` en Firestore
 * vía `/api/user/entitlements` (requiere autorización administrativa en servidor).
 */
export async function requestUserPlanChange(
  tier: UserSubscriptionTier,
  targetUid?: string
): Promise<UserPlanChangeResult> {
  if (typeof fetch !== "function") {
    return { ok: false, skipped: true };
  }

  const idToken = await getCurrentIdToken();
  if (!idToken) {
    return { ok: false, skipped: true };
  }

  try {
    const res = await fetch("/api/user/entitlements", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${idToken}`,
      },
      credentials: "include",
      body: JSON.stringify({
        action: "set_plan",
        tier,
        ...(targetUid ? { targetUid } : {}),
      }),
    });

    const data = (await res.json().catch(() => null)) as
      | { ok?: boolean; userPlan?: UserSubscriptionTier; isUnlimited?: boolean }
      | null;

    if (!res.ok) {
      return { ok: false, status: res.status };
    }

    return {
      ok: Boolean(data?.ok ?? true),
      userPlan: data?.userPlan,
      isUnlimited:
        typeof data?.isUnlimited === "boolean" ? data.isUnlimited : undefined,
      status: res.status,
    };
  } catch (err) {
    console.warn("[VESSEL Entitlements] Error solicitando set_plan:", err);
    return { ok: false };
  }
}
