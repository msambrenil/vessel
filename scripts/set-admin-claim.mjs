#!/usr/bin/env node

/**
 * VESSEL // Provisionar Custom Claims administrativos en Firebase Auth
 * Uso: node scripts/set-admin-claim.mjs <email> [role]
 *
 * Requiere credenciales de Service Account en el entorno o en .env.local:
 * - FIREBASE_SERVICE_ACCOUNT_JSON (JSON plano o base64)
 *   ó
 * - FIREBASE_PROJECT_ID + FIREBASE_CLIENT_EMAIL + FIREBASE_PRIVATE_KEY
 */

import fs from "fs";
import path from "path";
import { createSign } from "crypto";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");

function loadDotEnvLocal() {
  const envPath = path.join(rootDir, ".env.local");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (process.env[key] === undefined) {
      process.env[key] = val;
    }
  }
}

function getServiceAccount() {
  const rawJson = (process.env.FIREBASE_SERVICE_ACCOUNT_JSON || "").trim();
  if (rawJson) {
    const candidates = [rawJson];
    if (!rawJson.startsWith("{")) {
      try {
        candidates.push(Buffer.from(rawJson, "base64").toString("utf8").trim());
      } catch {}
    }
    for (const candidate of candidates) {
      try {
        const parsed = JSON.parse(candidate);
        if (parsed.project_id && parsed.client_email && parsed.private_key) {
          return {
            projectId: parsed.project_id,
            clientEmail: parsed.client_email,
            privateKey: parsed.private_key.replace(/\\n/g, "\n"),
          };
        }
      } catch {}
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

  if (projectId && clientEmail && privateKey) {
    return { projectId, clientEmail, privateKey };
  }
  return null;
}

async function getAccessToken(config) {
  const nowSec = Math.floor(Date.now() / 1000);
  const header = Buffer.from(
    JSON.stringify({ alg: "RS256", typ: "JWT" }),
    "utf8"
  ).toString("base64url");
  const payload = Buffer.from(
    JSON.stringify({
      iss: config.clientEmail,
      scope: "https://www.googleapis.com/auth/identitytoolkit",
      aud: "https://oauth2.googleapis.com/token",
      iat: nowSec,
      exp: nowSec + 3600,
    }),
    "utf8"
  ).toString("base64url");

  const signer = createSign("RSA-SHA256");
  signer.update(`${header}.${payload}`);
  signer.end();
  const signature = signer.sign(config.privateKey, "base64url");

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: `${header}.${payload}.${signature}`,
    }).toString(),
  });

  if (!res.ok) {
    throw new Error(`Error OAuth2 (${res.status}): ${await res.text()}`);
  }
  const data = await res.json();
  return data.access_token;
}

async function main() {
  loadDotEnvLocal();

  const targetEmail = (process.argv[2] || "").trim().toLowerCase();
  const role = (process.argv[3] || "superadmin").trim();
  const validRoles = new Set(["superadmin", "moderator", "support"]);

  if (!targetEmail || !targetEmail.includes("@")) {
    console.error("Uso: node scripts/set-admin-claim.mjs <email> [superadmin|moderator|support]");
    process.exit(1);
  }
  if (!validRoles.has(role)) {
    console.error(`Rol inválido "${role}". Valores permitidos: superadmin, moderator, support`);
    process.exit(1);
  }

  const config = getServiceAccount();
  if (!config) {
    console.error(
      [
        "Faltan credenciales de Firebase Admin Service Account.",
        "Pasos para configurarlas:",
        "1. Abrí Firebase Console -> Configuración del proyecto -> Cuentas de servicio.",
        "2. Hacé clic en 'Generar nueva clave privada' y descargá el JSON.",
        "3. Guardalo en .env.local (o en Vercel Env Vars) como:",
        "   FIREBASE_SERVICE_ACCOUNT_JSON='<contenido del JSON>'",
        "   (o FIREBASE_CLIENT_EMAIL + FIREBASE_PRIVATE_KEY).",
      ].join("\n")
    );
    process.exit(1);
  }

  const accessToken = await getAccessToken(config);
  const lookupUrl = `https://identitytoolkit.googleapis.com/v1/projects/${encodeURIComponent(
    config.projectId
  )}/accounts:lookup`;

  const lookupRes = await fetch(lookupUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ email: [targetEmail] }),
  });

  if (!lookupRes.ok) {
    throw new Error(`Error buscando usuario (${lookupRes.status}): ${await lookupRes.text()}`);
  }

  const lookupData = await lookupRes.json();
  const user = lookupData.users?.[0];
  if (!user?.localId) {
    console.error(`No se encontró ningún usuario en Firebase Auth con email: ${targetEmail}`);
    process.exit(1);
  }

  const updateUrl = `https://identitytoolkit.googleapis.com/v1/projects/${encodeURIComponent(
    config.projectId
  )}/accounts:update`;

  const claims = { admin: true, role };
  const updateRes = await fetch(updateUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({
      localId: user.localId,
      customAttributes: JSON.stringify(claims),
    }),
  });

  if (!updateRes.ok) {
    throw new Error(`Error asignando custom claims (${updateRes.status}): ${await updateRes.text()}`);
  }

  console.log(
    `✓ Custom claims { admin: true, role: "${role}" } asignados a ${targetEmail} (uid: ${user.localId}).`
  );
  console.log("  Nota: el usuario debe cerrar sesión o refrescar su ID token (getIdToken(true)) para recibir el claim.");
}

main().catch((err) => {
  console.error("[VESSEL set-admin-claim] Error:", err.message || err);
  process.exit(1);
});
