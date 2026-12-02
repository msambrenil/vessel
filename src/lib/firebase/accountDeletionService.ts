"use client";

import {
  deleteUser,
  EmailAuthProvider,
  GoogleAuthProvider,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
} from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  updateDoc,
  where,
} from "firebase/firestore";
import { auth, db } from "./config";
import { getAuthErrorMessage } from "./authService";
import { releaseCodename } from "./identityDeduplicationService";
import { clearModeStorage } from "@/lib/storage/localStorageSync";
import { pickLang } from "@/lib/i18n/localize";
import type { SupportedLanguage } from "@/types/vessel";

export interface AccountDeletionResult {
  success: boolean;
  requiresRecentLogin?: boolean;
  provider?: "google" | "password" | "anonymous";
  error?: string;
}

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

const RECENT_LOGIN_MAX_AGE_MS = 4 * 60 * 1000;

function getFirebaseErrorCode(error: unknown): string {
  if (typeof error === "object" && error !== null && "code" in error) {
    return String((error as { code: unknown }).code);
  }
  return "";
}

function purgeLocalState(): void {
  try {
    clearModeStorage();
  } catch {
    // Best-effort storage clear
  }
  if (typeof window === "undefined") return;
  try {
    window.localStorage.clear();
  } catch {
    // Ignore storage clear errors
  }
  try {
    window.sessionStorage.clear();
  } catch {
    // Ignore sessionStorage clear errors
  }
  try {
    if ("indexedDB" in window && window.indexedDB?.deleteDatabase) {
      window.indexedDB.deleteDatabase("vessel_offline_db");
    }
  } catch {
    // Ignore IndexedDB cleanup errors
  }
}

async function deleteCollectionDocs(
  pathSegments: [string, ...string[]]
): Promise<void> {
  try {
    const colRef = collection(db, ...pathSegments);
    const snap = await getDocs(colRef);
    if (!snap.empty) {
      await Promise.allSettled(snap.docs.map((d) => deleteDoc(d.ref)));
    }
  } catch (err) {
    console.warn(`[VESSEL AccountDeletion] Error limpiando ${pathSegments.join("/")}:`, err);
  }
}

export async function purgeUserFirestoreData(
  uid: string,
  codename?: string
): Promise<void> {
  if (!db || (!("app" in db) && !("type" in db))) return;

  // 1. Subcolecciones privadas bajo vessel_users/{uid}, vistas de perfil y auditorías de bóveda
  await Promise.allSettled([
    deleteCollectionDocs(["vessel_users", uid, "albums"]),
    deleteCollectionDocs(["vessel_users", uid, "boundaries"]),
    deleteCollectionDocs(["vessel_users", uid, "dossiers"]),
    deleteCollectionDocs(["vessel_users", uid, "group_prefs"]),
    deleteCollectionDocs(["vessel_profile_views", uid, "viewers"]),
    deleteCollectionDocs(["vessel_vault_audits", uid, "events"]),
  ]);

  // 2. Documentos principales de perfil, usuario e identidad única
  await Promise.allSettled([
    deleteDoc(doc(db, "vessel_users", uid)),
    deleteDoc(doc(db, "vessel_profiles", uid)),
    deleteDoc(doc(db, "vessel_profile_views", uid)),
    deleteDoc(doc(db, "vessel_vault_audits", uid)),
    deleteDoc(doc(db, "vessel_unique_identities", `user_${uid}`)),
    codename ? releaseCodename(codename, uid) : Promise.resolve(false),
  ]);

  // 3. Pulsos enviados/recibidos y testimonios emitidos/recibidos
  try {
    const pulsesRef = collection(db, "vessel_pulses");
    const testimonialsRef = collection(db, "vessel_testimonials");
    const [
      sentSnap,
      receivedSnap,
      testimonialsAuthorSnap,
      testimonialsSenderSnap,
      testimonialsTargetSnap,
    ] = await Promise.all([
      getDocs(query(pulsesRef, where("fromUid", "==", uid))),
      getDocs(query(pulsesRef, where("toUid", "==", uid))),
      getDocs(query(testimonialsRef, where("authorUid", "==", uid))),
      getDocs(query(testimonialsRef, where("senderId", "==", uid))),
      getDocs(query(testimonialsRef, where("targetUid", "==", uid))),
    ]);
    await Promise.allSettled([
      ...sentSnap.docs.map((d) => deleteDoc(d.ref)),
      ...receivedSnap.docs.map((d) => deleteDoc(d.ref)),
      ...testimonialsAuthorSnap.docs.map((d) => deleteDoc(d.ref)),
      ...testimonialsSenderSnap.docs.map((d) => deleteDoc(d.ref)),
      ...testimonialsTargetSnap.docs.map((d) => deleteDoc(d.ref)),
    ]);
  } catch (err) {
    console.warn("[VESSEL AccountDeletion] Error limpiando pulsos y testimonios:", err);
  }

  // 4. Salida limpia de grupos comunitarios (cumple isValidGroupLeave en firestore.rules)
  try {
    const groupsRef = collection(db, "vessel_groups");
    const groupSnap = await getDocs(
      query(groupsRef, where("memberIds", "array-contains", uid))
    );
    await Promise.allSettled(
      groupSnap.docs.map((gDoc) => {
        const data = gDoc.data();
        const currentMembers = Array.isArray(data.memberIds)
          ? (data.memberIds as string[])
          : [];
        const nextMembers = currentMembers.filter((m) => m !== uid);
        return updateDoc(gDoc.ref, {
          memberIds: nextMembers,
          memberCount: nextMembers.length,
          updatedAt: new Date().toISOString(),
        });
      })
    );
  } catch (err) {
    console.warn("[VESSEL AccountDeletion] Error saliendo de grupos:", err);
  }

  // 5. Mensajes enviados y pactos activos en chats privados
  try {
    const chatsRef = collection(db, "vessel_chats");
    const chatsSnap = await getDocs(
      query(chatsRef, where("participants", "array-contains", uid))
    );
    await Promise.allSettled(
      chatsSnap.docs.map(async (chatDoc) => {
        const msgsRef = collection(db, "vessel_chats", chatDoc.id, "messages");
        const pactsRef = collection(db, "vessel_chats", chatDoc.id, "pacts");
        const [myMsgsSnap, pactsSnap] = await Promise.all([
          getDocs(query(msgsRef, where("senderId", "==", uid))),
          getDocs(pactsRef),
        ]);
        await Promise.allSettled([
          ...myMsgsSnap.docs.map((m) => deleteDoc(m.ref)),
          ...pactsSnap.docs.map((p) => deleteDoc(p.ref)),
        ]);
      })
    );
  } catch (err) {
    console.warn("[VESSEL AccountDeletion] Error limpiando mensajes y pactos de chat:", err);
  }
}

export async function deleteCurrentUserAccount(params: {
  codename?: string;
  currentPassword?: string;
  lang?: SupportedLanguage;
}): Promise<AccountDeletionResult> {
  const lang: SupportedLanguage = params.lang ?? "es";
  const user = auth?.currentUser;

  if (!user) {
    purgeLocalState();
    return { success: true };
  }

  const hasGoogle = user.providerData.some(
    (p) => p.providerId === "google.com"
  );
  const hasPassword = user.providerData.some(
    (p) => p.providerId === "password"
  );
  const provider: "google" | "password" | "anonymous" = hasGoogle
    ? "google"
    : hasPassword
    ? "password"
    : "anonymous";

  // 1. Re-autenticación preventiva ANTES de borrar datos de Firestore
  if (provider === "password" && params.currentPassword && user.email) {
    try {
      const credential = EmailAuthProvider.credential(
        user.email,
        params.currentPassword
      );
      await reauthenticateWithCredential(user, credential);
    } catch (error) {
      const code = getFirebaseErrorCode(error);
      return {
        success: false,
        provider,
        error: getAuthErrorMessage(code, lang),
      };
    }
  } else if (provider === "google") {
    const lastSignInMs = user.metadata?.lastSignInTime
      ? new Date(user.metadata.lastSignInTime).getTime()
      : 0;
    const isStaleSession =
      !lastSignInMs || Date.now() - lastSignInMs > RECENT_LOGIN_MAX_AGE_MS;

    if (isStaleSession) {
      try {
        await reauthenticateWithPopup(user, googleProvider);
      } catch (error) {
        const code = getFirebaseErrorCode(error);
        return {
          success: false,
          requiresRecentLogin: true,
          provider,
          error: getAuthErrorMessage(code, lang),
        };
      }
    }
  }

  // 2. Borrado en cascada de Firestore (antes de eliminar el Auth UID para mantener permisos isOwner)
  await purgeUserFirestoreData(user.uid, params.codename);

  // 3. Eliminación de la cuenta en Firebase Auth
  try {
    await deleteUser(user);
  } catch (error) {
    const code = getFirebaseErrorCode(error);
    if (code === "auth/requires-recent-login") {
      return {
        success: false,
        requiresRecentLogin: true,
        provider,
        error: pickLang(
          lang,
          "Por seguridad, confirmá tu identidad actual antes de borrar la cuenta.",
          "For security, please re-confirm your identity before deleting your account.",
          "Por segurança, confirme sua identidade atual antes de excluir a conta."
        ),
      };
    }
    return {
      success: false,
      provider,
      error: getAuthErrorMessage(code, lang),
    };
  }

  // 4. Purga local completa
  purgeLocalState();
  return { success: true, provider };
}
