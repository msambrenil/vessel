/**
 * Abstracción segura de variables de entorno para Vite (Browser),
 * Vercel Functions (Node.js) y Vitest.
 *
 * Referencia literalmente `import.meta.env.*` para que Vite/Rolldown las reemplace en build
 * y consulta `process.env` de forma segura cuando existe (Node / Vitest).
 */

export type PublicEnvKey =
  | "FIREBASE_API_KEY"
  | "FIREBASE_AUTH_DOMAIN"
  | "FIREBASE_PROJECT_ID"
  | "FIREBASE_STORAGE_BUCKET"
  | "FIREBASE_STORAGE_ENABLED"
  | "FIREBASE_MESSAGING_SENDER_ID"
  | "FIREBASE_APP_ID"
  | "FIREBASE_DATABASE_ID"
  | "ADMIN_EMAILS"
  | "VAULT_SECRET";

function getStaticMetaEnv(key: PublicEnvKey): string | undefined {
  switch (key) {
    case "FIREBASE_API_KEY":
      return import.meta.env?.VITE_FIREBASE_API_KEY ?? import.meta.env?.NEXT_PUBLIC_FIREBASE_API_KEY;
    case "FIREBASE_AUTH_DOMAIN":
      return import.meta.env?.VITE_FIREBASE_AUTH_DOMAIN ?? import.meta.env?.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN;
    case "FIREBASE_PROJECT_ID":
      return import.meta.env?.VITE_FIREBASE_PROJECT_ID ?? import.meta.env?.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
    case "FIREBASE_STORAGE_BUCKET":
      return import.meta.env?.VITE_FIREBASE_STORAGE_BUCKET ?? import.meta.env?.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET;
    case "FIREBASE_STORAGE_ENABLED":
      return import.meta.env?.VITE_FIREBASE_STORAGE_ENABLED ?? import.meta.env?.NEXT_PUBLIC_FIREBASE_STORAGE_ENABLED;
    case "FIREBASE_MESSAGING_SENDER_ID":
      return (
        import.meta.env?.VITE_FIREBASE_MESSAGING_SENDER_ID ??
        import.meta.env?.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
      );
    case "FIREBASE_APP_ID":
      return import.meta.env?.VITE_FIREBASE_APP_ID ?? import.meta.env?.NEXT_PUBLIC_FIREBASE_APP_ID;
    case "FIREBASE_DATABASE_ID":
      return import.meta.env?.VITE_FIREBASE_DATABASE_ID ?? import.meta.env?.NEXT_PUBLIC_FIREBASE_DATABASE_ID;
    case "ADMIN_EMAILS":
      return import.meta.env?.VITE_ADMIN_EMAILS ?? import.meta.env?.NEXT_PUBLIC_ADMIN_EMAILS;
    case "VAULT_SECRET":
      return import.meta.env?.VITE_VAULT_SECRET ?? import.meta.env?.NEXT_PUBLIC_VAULT_SECRET;
  }
}

export function getPublicEnv(key: PublicEnvKey): string | undefined {
  if (typeof process !== "undefined" && process.env) {
    const fromProcess = process.env[`VITE_${key}`] ?? process.env[`NEXT_PUBLIC_${key}`];
    if (fromProcess !== undefined && fromProcess !== "") {
      return fromProcess;
    }
  }
  const fromMeta = getStaticMetaEnv(key);
  return typeof fromMeta === "string" && fromMeta !== "" ? fromMeta : undefined;
}

export function isFirebaseStorageEnabled(): boolean {
  const raw = (getPublicEnv("FIREBASE_STORAGE_ENABLED") || "").trim().toLowerCase();
  return raw === "true" || raw === "1";
}

export function getServerEnv(key: string): string | undefined {
  if (typeof process === "undefined" || !process.env) return undefined;
  return process.env[key];
}

export function isTest(): boolean {
  if (typeof process !== "undefined" && process.env?.NODE_ENV === "test") {
    return true;
  }
  return import.meta.env?.MODE === "test";
}

export function isDev(): boolean {
  if (isTest()) return false;
  if (typeof import.meta.env?.DEV === "boolean") {
    return import.meta.env.DEV;
  }
  if (typeof process !== "undefined" && process.env?.NODE_ENV === "development") {
    return true;
  }
  return false;
}

export function isProd(): boolean {
  if (isTest()) return false;
  if (typeof import.meta.env?.PROD === "boolean") {
    return import.meta.env.PROD;
  }
  if (typeof process !== "undefined" && process.env?.NODE_ENV === "production") {
    return true;
  }
  return false;
}
