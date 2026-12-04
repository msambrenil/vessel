import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
  clearFirebaseAdminTokenCache,
  getServiceAccountConfig,
  isFirebaseAdminConfigured,
} from "../../../api/_lib/firebaseAdminRest";
import { POST as entitlementsPost } from "../../../api/user/entitlements";
import {
  requestRespectBoost,
  requestUserPlanChange,
} from "../../../src/lib/firebase/entitlementsClient";
import { auth } from "../../../src/lib/firebase/config";

describe("Firebase Admin REST & /api/user/entitlements", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
    delete process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
    delete process.env.FIREBASE_PROJECT_ID;
    delete process.env.FIREBASE_CLIENT_EMAIL;
    delete process.env.FIREBASE_PRIVATE_KEY;
    clearFirebaseAdminTokenCache();
  });

  afterEach(() => {
    process.env = originalEnv;
    vi.unstubAllGlobals();
  });

  it("detecta ausencia de Service Account cuando no hay credenciales de servidor", () => {
    expect(isFirebaseAdminConfigured()).toBe(false);
    expect(getServiceAccountConfig()).toBeNull();
  });

  it("parsea FIREBASE_SERVICE_ACCOUNT_JSON (plano y base64) y variables individuales", () => {
    const sample = {
      project_id: "verssel-3438d",
      client_email: "firebase-adminsdk@verssel-3438d.iam.gserviceaccount.com",
      private_key: "-----BEGIN PRIVATE KEY-----\\nMOCK\\n-----END PRIVATE KEY-----\\n",
    };

    process.env.FIREBASE_SERVICE_ACCOUNT_JSON = JSON.stringify(sample);
    const fromJson = getServiceAccountConfig();
    expect(fromJson?.projectId).toBe("verssel-3438d");
    expect(fromJson?.privateKey).toContain("\nMOCK\n");

    process.env.FIREBASE_SERVICE_ACCOUNT_JSON = Buffer.from(
      JSON.stringify(sample),
      "utf8"
    ).toString("base64");
    expect(getServiceAccountConfig()?.clientEmail).toBe(sample.client_email);

    delete process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
    process.env.FIREBASE_PROJECT_ID = "verssel-3438d";
    process.env.FIREBASE_CLIENT_EMAIL = sample.client_email;
    process.env.FIREBASE_PRIVATE_KEY = sample.private_key;
    expect(isFirebaseAdminConfigured()).toBe(true);
  });

  it("retorna 401 si falta el Bearer ID token en /api/user/entitlements", async () => {
    const req = new Request("http://localhost/api/user/entitlements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "boost_respect", delta: 5 }),
    });
    const res = await entitlementsPost(req);
    expect(res.status).toBe(401);
  });

  it("retorna 400 ante payload inválido y 503 si no hay credenciales Admin configuradas", async () => {
    const badReq = new Request("http://localhost/api/user/entitlements", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer fake-token",
      },
      body: JSON.stringify({ action: "boost_respect", delta: 999 }),
    });
    expect((await entitlementsPost(badReq)).status).toBe(400);

    const validReq = new Request("http://localhost/api/user/entitlements", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer fake-token",
      },
      body: JSON.stringify({ action: "boost_respect", delta: 5 }),
    });
    const res = await entitlementsPost(validReq);
    expect(res.status).toBe(503);
    const data = await res.json();
    expect(data.configured).toBe(false);
  });

  it("retorna 403 cuando un usuario sin claim admin ni cookie admin intenta ejecutar set_plan", async () => {
    process.env.FIREBASE_PROJECT_ID = "verssel-3438d";
    process.env.FIREBASE_CLIENT_EMAIL = "sa@verssel-3438d.iam.gserviceaccount.com";
    process.env.FIREBASE_PRIVATE_KEY = "-----BEGIN PRIVATE KEY-----\\nMOCK\\n-----END PRIVATE KEY-----";
    process.env.VITE_FIREBASE_API_KEY = "mock-web-api-key";

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          users: [
            {
              localId: "user-123",
              email: "user@example.com",
              emailVerified: true,
              customAttributes: JSON.stringify({}),
            },
          ],
        }),
      })
    );

    const req = new Request("http://localhost/api/user/entitlements", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer valid-user-token",
      },
      body: JSON.stringify({ action: "set_plan", tier: "unlimited" }),
    });
    const res = await entitlementsPost(req);
    expect(res.status).toBe(403);
  });

  it("permite delta 1..20 en boost_respect cuando reason='liveness' y rechaza delta=25", async () => {
    process.env.FIREBASE_PROJECT_ID = "verssel-3438d";
    process.env.FIREBASE_CLIENT_EMAIL = "sa@verssel-3438d.iam.gserviceaccount.com";
    process.env.FIREBASE_PRIVATE_KEY = "-----BEGIN PRIVATE KEY-----\\nMOCK\\n-----END PRIVATE KEY-----";

    const invalidLivenessReq = new Request("http://localhost/api/user/entitlements", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer mock-token",
      },
      body: JSON.stringify({ action: "boost_respect", delta: 25, reason: "liveness" }),
    });
    expect((await entitlementsPost(invalidLivenessReq)).status).toBe(400);

    const invalidEncounterReq = new Request("http://localhost/api/user/entitlements", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer mock-token",
      },
      body: JSON.stringify({ action: "boost_respect", delta: 20, reason: "encounter" }),
    });
    expect((await entitlementsPost(invalidEncounterReq)).status).toBe(400);

    delete process.env.FIREBASE_PROJECT_ID;
    delete process.env.FIREBASE_CLIENT_EMAIL;
    delete process.env.FIREBASE_PRIVATE_KEY;

    const validLivenessReq = new Request("http://localhost/api/user/entitlements", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer mock-token",
      },
      body: JSON.stringify({ action: "boost_respect", delta: 20, reason: "liveness" }),
    });
    const res = await entitlementsPost(validLivenessReq);
    expect(res.status).toBe(503);
  });

  it("entitlementsClient omite llamadas sin usuario autenticado y envía Bearer + credentials cuando hay sesión", async () => {
    const authMut = auth as unknown as { currentUser: unknown };
    const prevUser = authMut.currentUser;

    authMut.currentUser = null;
    const skippedBoost = await requestRespectBoost(5, "encounter");
    expect(skippedBoost).toEqual({ ok: false, skipped: true });
    const skippedPlan = await requestUserPlanChange("unlimited");
    expect(skippedPlan).toEqual({ ok: false, skipped: true });

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ ok: true, respectScore: 95, isAntiGhost: true }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ ok: true, userPlan: "unlimited", isUnlimited: true }),
      });
    vi.stubGlobal("fetch", fetchMock);

    authMut.currentUser = {
      uid: "user-abc",
      getIdToken: vi.fn().mockResolvedValue("firebase-id-token-xyz"),
    };

    try {
      const boostRes = await requestRespectBoost(20, "liveness");
      expect(boostRes).toEqual({
        ok: true,
        respectScore: 95,
        isAntiGhost: true,
        status: 200,
      });

      const planRes = await requestUserPlanChange("unlimited");
      expect(planRes).toEqual({
        ok: true,
        userPlan: "unlimited",
        isUnlimited: true,
        status: 200,
      });

      expect(fetchMock).toHaveBeenCalledTimes(2);
      const [url1, init1] = fetchMock.mock.calls[0] as [string, RequestInit];
      expect(url1).toBe("/api/user/entitlements");
      expect(init1.credentials).toBe("include");
      expect((init1.headers as Record<string, string>).Authorization).toBe(
        "Bearer firebase-id-token-xyz"
      );
      expect(JSON.parse(String(init1.body))).toEqual({
        action: "boost_respect",
        delta: 20,
        reason: "liveness",
      });

      const [url2, init2] = fetchMock.mock.calls[1] as [string, RequestInit];
      expect(url2).toBe("/api/user/entitlements");
      expect(init2.credentials).toBe("include");
      expect((init2.headers as Record<string, string>).Authorization).toBe(
        "Bearer firebase-id-token-xyz"
      );
      expect(JSON.parse(String(init2.body))).toEqual({
        action: "set_plan",
        tier: "unlimited",
      });
    } finally {
      authMut.currentUser = prevUser;
    }
  });
});
