import {
  CURRENT_SYSTEM_VERSION,
  SYSTEM_BUILD_TIMESTAMP,
  SYSTEM_BUILD_FORMATTED,
} from "../../src/lib/version/systemVersionMeta";

interface FirestoreNumericField {
  integerValue?: string;
  doubleValue?: number;
}

interface FirestoreSystemControlDoc {
  fields?: {
    forceReloadTimestamp?: FirestoreNumericField;
    forceLogoutTimestamp?: FirestoreNumericField;
  };
}

function parseFirestoreTimestamp(field?: FirestoreNumericField): number {
  if (!field) return 0;
  const raw = field.integerValue ?? field.doubleValue;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

async function fetchRemoteControlTimestamps(): Promise<{
  forceReloadTimestamp: number;
  forceLogoutTimestamp: number;
}> {
  const projectId = (
    process.env.VITE_FIREBASE_PROJECT_ID ||
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ||
    ""
  ).trim();

  if (!projectId) {
    return { forceReloadTimestamp: 0, forceLogoutTimestamp: 0 };
  }

  const apiKey = (
    process.env.VITE_FIREBASE_API_KEY ||
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY ||
    ""
  ).trim();
  const databaseId = (
    process.env.VITE_FIREBASE_DATABASE_ID ||
    process.env.NEXT_PUBLIC_FIREBASE_DATABASE_ID ||
    "(default)"
  ).trim();

  const query = apiKey ? `?key=${encodeURIComponent(apiKey)}` : "";
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    projectId
  )}/databases/${encodeURIComponent(
    databaseId
  )}/documents/vessel_system_control/global_status${query}`;

  const response = await fetch(url, {
    method: "GET",
    signal: AbortSignal.timeout(2500),
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    return { forceReloadTimestamp: 0, forceLogoutTimestamp: 0 };
  }

  const doc = (await response.json()) as FirestoreSystemControlDoc;
  return {
    forceReloadTimestamp: parseFirestoreTimestamp(doc.fields?.forceReloadTimestamp),
    forceLogoutTimestamp: parseFirestoreTimestamp(doc.fields?.forceLogoutTimestamp),
  };
}

export async function GET(): Promise<Response> {
  let forceReloadTimestamp = 0;
  let forceLogoutTimestamp = 0;

  try {
    const timestamps = await fetchRemoteControlTimestamps();
    forceReloadTimestamp = timestamps.forceReloadTimestamp;
    forceLogoutTimestamp = timestamps.forceLogoutTimestamp;
  } catch {
    // Fallback silencioso
  }

  const payload = {
    version: CURRENT_SYSTEM_VERSION,
    buildTimestamp: SYSTEM_BUILD_TIMESTAMP,
    formattedDate: SYSTEM_BUILD_FORMATTED,
    commitSha: (process.env.VERCEL_GIT_COMMIT_SHA || "").trim(),
    forceReloadTimestamp,
    forceLogoutTimestamp,
    serverTime: new Date().toISOString(),
  };

  return Response.json(payload, {
    status: 200,
    headers: {
      "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0",
      Pragma: "no-cache",
      Expires: "0",
      "Surrogate-Control": "no-store",
    },
  });
}
