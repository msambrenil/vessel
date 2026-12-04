import { createSign } from "crypto";

export interface ServiceAccountConfig {
  projectId: string;
  clientEmail: string;
  privateKey: string;
}

export interface VerifiedFirebaseTokenUser {
  uid: string;
  email?: string;
  emailVerified: boolean;
  customAttributes: Record<string, unknown>;
}

interface CachedAccessToken {
  token: string;
  expiresAtMs: number;
  cacheKey: string;
}

let cachedGoogleToken: CachedAccessToken | null = null;

function parseServiceAccountJson(raw: string): Partial<ServiceAccountConfig> | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const candidates = [trimmed];
  if (!trimmed.startsWith("{")) {
    try {
      candidates.push(Buffer.from(trimmed, "base64").toString("utf8").trim());
    } catch {
      // Ignorar si no es base64 válido
    }
  }

  for (const candidate of candidates) {
    try {
      const parsed = JSON.parse(candidate) as Record<string, unknown>;
      const projectId =
        typeof parsed.project_id === "string"
          ? parsed.project_id
          : typeof parsed.projectId === "string"
          ? parsed.projectId
          : "";
      const clientEmail =
        typeof parsed.client_email === "string"
          ? parsed.client_email
          : typeof parsed.clientEmail === "string"
          ? parsed.clientEmail
          : "";
      const privateKey =
        typeof parsed.private_key === "string"
          ? parsed.private_key
          : typeof parsed.privateKey === "string"
          ? parsed.privateKey
          : "";

      if (projectId && clientEmail && privateKey) {
        return {
          projectId: projectId.trim(),
          clientEmail: clientEmail.trim(),
          privateKey: privateKey.replace(/\\n/g, "\n").trim(),
        };
      }
    } catch {
      // Probar siguiente formato
    }
  }

  return null;
}

export function getServiceAccountConfig(): ServiceAccountConfig | null {
  const jsonEnv = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (jsonEnv) {
    const parsed = parseServiceAccountJson(jsonEnv);
    if (parsed?.projectId && parsed.clientEmail && parsed.privateKey) {
      return {
        projectId: parsed.projectId,
        clientEmail: parsed.clientEmail,
        privateKey: parsed.privateKey,
      };
    }
  }

  const projectId = (
    process.env.FIREBASE_PROJECT_ID ||
    process.env.VITE_FIREBASE_PROJECT_ID ||
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ||
    ""
  ).trim();
  const clientEmail = (process.env.FIREBASE_CLIENT_EMAIL || "").trim();
  const privateKey = (process.env.FIREBASE_PRIVATE_KEY || "")
    .replace(/\\n/g, "\n")
    .trim();

  if (!projectId || !clientEmail || !privateKey) {
    return null;
  }

  return { projectId, clientEmail, privateKey };
}

export function isFirebaseAdminConfigured(): boolean {
  return getServiceAccountConfig() !== null;
}

export function clearFirebaseAdminTokenCache(): void {
  cachedGoogleToken = null;
}

function createSignedServiceJwt(
  config: ServiceAccountConfig,
  scopes: string[]
): string {
  const nowSec = Math.floor(Date.now() / 1000);
  const header = Buffer.from(
    JSON.stringify({ alg: "RS256", typ: "JWT" }),
    "utf8"
  ).toString("base64url");
  const payload = Buffer.from(
    JSON.stringify({
      iss: config.clientEmail,
      scope: scopes.join(" "),
      aud: "https://oauth2.googleapis.com/token",
      iat: nowSec,
      exp: nowSec + 3600,
    }),
    "utf8"
  ).toString("base64url");

  const signingInput = `${header}.${payload}`;
  const signer = createSign("RSA-SHA256");
  signer.update(signingInput);
  signer.end();
  const signature = signer.sign(config.privateKey, "base64url");
  return `${signingInput}.${signature}`;
}

export async function getGoogleAccessToken(
  scopes: string[] = [
    "https://www.googleapis.com/auth/datastore",
    "https://www.googleapis.com/auth/identitytoolkit",
    "https://www.googleapis.com/auth/firebase",
  ]
): Promise<string> {
  const config = getServiceAccountConfig();
  if (!config) {
    throw new Error("Firebase Admin credentials not configured");
  }

  const cacheKey = `${config.projectId}:${config.clientEmail}:${scopes.join(",")}`;
  if (
    cachedGoogleToken &&
    cachedGoogleToken.cacheKey === cacheKey &&
    Date.now() < cachedGoogleToken.expiresAtMs - 60_000
  ) {
    return cachedGoogleToken.token;
  }

  const assertion = createSignedServiceJwt(config, scopes);
  const body = new URLSearchParams({
    grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
    assertion,
  });

  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(`OAuth2 token exchange failed (${response.status}): ${errText}`);
  }

  const data = (await response.json()) as {
    access_token?: string;
    expires_in?: number;
  };
  if (!data.access_token) {
    throw new Error("OAuth2 response missing access_token");
  }

  const ttlMs = (Number(data.expires_in) || 3600) * 1000;
  cachedGoogleToken = {
    token: data.access_token,
    expiresAtMs: Date.now() + ttlMs,
    cacheKey,
  };
  return data.access_token;
}

function getFirebaseWebApiKey(): string {
  return (
    process.env.FIREBASE_WEB_API_KEY ||
    process.env.VITE_FIREBASE_API_KEY ||
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY ||
    ""
  ).trim();
}

function parseCustomAttributes(raw?: string): Record<string, unknown> {
  if (!raw || typeof raw !== "string") return {};
  try {
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : {};
  } catch {
    return {};
  }
}

export async function verifyFirebaseIdToken(
  idToken: string
): Promise<VerifiedFirebaseTokenUser | null> {
  const token = idToken.trim();
  if (!token) return null;

  const apiKey = getFirebaseWebApiKey();
  const config = getServiceAccountConfig();

  let url = "";
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (apiKey) {
    url = `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(
      apiKey
    )}`;
  } else if (config) {
    const accessToken = await getGoogleAccessToken([
      "https://www.googleapis.com/auth/identitytoolkit",
    ]);
    url = `https://identitytoolkit.googleapis.com/v1/projects/${encodeURIComponent(
      config.projectId
    )}/accounts:lookup`;
    headers.Authorization = `Bearer ${accessToken}`;
  } else {
    return null;
  }

  const res = await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify({ idToken: token }),
    signal: AbortSignal.timeout(5000),
  });

  if (!res.ok) return null;

  const data = (await res.json().catch(() => null)) as {
    users?: Array<{
      localId?: string;
      email?: string;
      emailVerified?: boolean;
      customAttributes?: string;
    }>;
  } | null;

  const user = data?.users?.[0];
  if (!user?.localId) return null;

  return {
    uid: user.localId,
    email: user.email,
    emailVerified: Boolean(user.emailVerified),
    customAttributes: parseCustomAttributes(user.customAttributes),
  };
}

export async function findFirebaseUserByEmail(
  email: string
): Promise<{ uid: string; email: string; customAttributes: Record<string, unknown> } | null> {
  const config = getServiceAccountConfig();
  if (!config) {
    throw new Error("Firebase Admin credentials not configured");
  }
  const accessToken = await getGoogleAccessToken([
    "https://www.googleapis.com/auth/identitytoolkit",
  ]);
  const url = `https://identitytoolkit.googleapis.com/v1/projects/${encodeURIComponent(
    config.projectId
  )}/accounts:lookup`;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ email: [email.trim()] }),
    signal: AbortSignal.timeout(5000),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Identity Toolkit lookup failed (${res.status}): ${errText}`);
  }

  const data = (await res.json()) as {
    users?: Array<{
      localId?: string;
      email?: string;
      customAttributes?: string;
    }>;
  };
  const found = data.users?.[0];
  if (!found?.localId) return null;

  return {
    uid: found.localId,
    email: found.email || email.trim(),
    customAttributes: parseCustomAttributes(found.customAttributes),
  };
}

export async function setFirebaseCustomClaims(
  uid: string,
  claims: Record<string, unknown>
): Promise<void> {
  const config = getServiceAccountConfig();
  if (!config) {
    throw new Error("Firebase Admin credentials not configured");
  }
  const accessToken = await getGoogleAccessToken([
    "https://www.googleapis.com/auth/identitytoolkit",
  ]);
  const url = `https://identitytoolkit.googleapis.com/v1/projects/${encodeURIComponent(
    config.projectId
  )}/accounts:update`;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({
      localId: uid,
      customAttributes: JSON.stringify(claims),
    }),
    signal: AbortSignal.timeout(5000),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Identity Toolkit custom claims update failed (${res.status}): ${errText}`);
  }
}

export type FirestoreValue =
  | { stringValue: string }
  | { integerValue: string }
  | { doubleValue: number }
  | { booleanValue: boolean }
  | { nullValue: null };

export function toFirestoreFieldValue(
  val: string | number | boolean | null
): FirestoreValue {
  if (val === null) return { nullValue: null };
  if (typeof val === "boolean") return { booleanValue: val };
  if (typeof val === "number") {
    return Number.isInteger(val)
      ? { integerValue: String(val) }
      : { doubleValue: val };
  }
  return { stringValue: String(val) };
}

function getFirestoreDatabaseId(): string {
  return (
    process.env.FIREBASE_DATABASE_ID ||
    process.env.VITE_FIREBASE_DATABASE_ID ||
    process.env.NEXT_PUBLIC_FIREBASE_DATABASE_ID ||
    "(default)"
  ).trim();
}

export async function getFirestoreDocumentFields(
  docPath: string
): Promise<Record<string, Record<string, unknown>> | null> {
  const config = getServiceAccountConfig();
  if (!config) {
    throw new Error("Firebase Admin credentials not configured");
  }
  const accessToken = await getGoogleAccessToken([
    "https://www.googleapis.com/auth/datastore",
  ]);
  const cleanPath = docPath.replace(/^\/+/, "");
  const dbId = getFirestoreDatabaseId();
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    config.projectId
  )}/databases/${encodeURIComponent(dbId)}/documents/${cleanPath}`;

  const res = await fetch(url, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/json",
    },
    signal: AbortSignal.timeout(5000),
  });

  if (res.status === 404) return null;
  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Firestore GET failed (${res.status}): ${errText}`);
  }

  const data = (await res.json()) as {
    fields?: Record<string, Record<string, unknown>>;
  };
  return data.fields ?? {};
}

export async function patchFirestoreFields(
  docPath: string,
  fields: Record<string, string | number | boolean | null>
): Promise<void> {
  const config = getServiceAccountConfig();
  if (!config) {
    throw new Error("Firebase Admin credentials not configured");
  }
  const accessToken = await getGoogleAccessToken([
    "https://www.googleapis.com/auth/datastore",
  ]);
  const cleanPath = docPath.replace(/^\/+/, "");
  const dbId = getFirestoreDatabaseId();
  const fieldNames = Object.keys(fields);
  const maskParams = fieldNames
    .map((f) => `updateMask.fieldPaths=${encodeURIComponent(f)}`)
    .join("&");

  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    config.projectId
  )}/databases/${encodeURIComponent(dbId)}/documents/${cleanPath}${
    maskParams ? `?${maskParams}` : ""
  }`;

  const serializedFields: Record<string, FirestoreValue> = {};
  for (const [key, value] of Object.entries(fields)) {
    serializedFields[key] = toFirestoreFieldValue(value);
  }

  const res = await fetch(url, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ fields: serializedFields }),
    signal: AbortSignal.timeout(5000),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Firestore PATCH failed (${res.status}): ${errText}`);
  }
}
