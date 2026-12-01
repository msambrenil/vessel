// @vitest-environment node
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import {
  ADMIN_SESSION_COOKIE_NAME,
  ADMIN_SESSION_TTL_MS,
  createAdminSessionToken,
  verifyAdminSessionToken,
  readCookieValue,
} from "@/lib/admin/adminSessionToken";
import { GET, DELETE } from "../../../api/admin/session";
import { POST } from "../../../api/admin/verify-passcode";

describe("Admin HttpOnly Signed Session API & Token", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
    process.env.ADMIN_MASTER_PASSCODE = "VESSEL-SECURE-KEY-2026";
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it("createAdminSessionToken & verifyAdminSessionToken validate legitimate, tampered, and expired tokens", () => {
    const now = 1_700_000_000_000;
    const token = createAdminSessionToken(now);
    expect(token).toBeTruthy();

    expect(verifyAdminSessionToken(token, now + 1000)).toBe(true);
    expect(verifyAdminSessionToken(token, now + ADMIN_SESSION_TTL_MS + 1)).toBe(false);

    const [payloadPart, sigPart] = token!.split(".");
    const tamperedSig = `${payloadPart}.${sigPart.slice(0, -2)}xx`;
    expect(verifyAdminSessionToken(tamperedSig, now + 1000)).toBe(false);
    expect(verifyAdminSessionToken(undefined)).toBe(false);
  });

  it("readCookieValue extracts URL-decoded cookie value cleanly", () => {
    const cookieHeader = `foo=bar; ${ADMIN_SESSION_COOKIE_NAME}=abc.123%3D; theme=dark`;
    expect(readCookieValue(cookieHeader, ADMIN_SESSION_COOKIE_NAME)).toBe("abc.123=");
    expect(readCookieValue(cookieHeader, "missing")).toBeNull();
  });

  it("POST /api/admin/verify-passcode sets HttpOnly signed cookie and GET /api/admin/session validates it", async () => {
    const loginReq = new Request("http://localhost/api/admin/verify-passcode", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "10.0.0.99",
      },
      body: JSON.stringify({ passcode: "VESSEL-SECURE-KEY-2026" }),
    });

    const loginRes = await POST(loginReq);
    expect(loginRes.status).toBe(200);
    const setCookie = loginRes.headers.get("set-cookie") || "";
    expect(setCookie).toContain(`${ADMIN_SESSION_COOKIE_NAME}=`);
    expect(setCookie.toLowerCase()).toContain("httponly");

    const match = setCookie.match(new RegExp(`${ADMIN_SESSION_COOKIE_NAME}=([^;]+)`));
    expect(match).toBeTruthy();

    const getReq = new Request("http://localhost/api/admin/session", {
      method: "GET",
      headers: {
        cookie: `${ADMIN_SESSION_COOKIE_NAME}=${match![1]}`,
      },
    });
    const getRes = await GET(getReq);
    expect(getRes.status).toBe(200);
    expect(await getRes.json()).toEqual({ authorized: true });

    const invalidGetReq = new Request("http://localhost/api/admin/session", {
      method: "GET",
      headers: {
        cookie: `${ADMIN_SESSION_COOKIE_NAME}=forged.signature`,
      },
    });
    const invalidGetRes = await GET(invalidGetReq);
    expect(await invalidGetRes.json()).toEqual({ authorized: false });
  });

  it("DELETE /api/admin/session expires the admin cookie immediately", async () => {
    const delRes = await DELETE();
    expect(delRes.status).toBe(200);
    expect(await delRes.json()).toEqual({ authorized: false });
    const setCookie = delRes.headers.get("set-cookie") || "";
    expect(setCookie).toContain(`${ADMIN_SESSION_COOKIE_NAME}=`);
    expect(setCookie.toLowerCase()).toContain("max-age=0");
  });
});
