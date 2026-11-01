/**
 * VESSEL // Servicio de Sembrado y Purga de Datos de Demostración (Seed Engine)
 *
 * Permite sembrar y purgar datos de prueba directamente en Firestore (vessel_profiles y vessel_users)
 * con la flag `isDemo: true`.
 * Esto erradica la necesidad de tener dos aplicaciones bifurcadas (modo prueba vs modo real)
 * en el cliente: la aplicación es una sola, conectada siempre a Firestore.
 */

import {
  collection,
  doc,
  writeBatch,
  getDocs,
  query,
  where,
  onSnapshot,
  Unsubscribe,
  limit,
  setDoc,
  deleteDoc,
} from "firebase/firestore";
import { db } from "./config";
import { sanitizeForFirestore } from "./firestoreSanitizer";
import { MOCK_PROFILES } from "@/data/mockProfiles";
import { VesselProfile } from "@/types/vessel";
import {
  getDemoLinkedChats,
  getDemoLinkedPulses,
  applyDemoEcosystemToLocalStorage,
  purgeDemoEcosystemFromLocalStorage,
} from "./demoEcosystemSeed";

export const PROFILES_COLLECTION = "vessel_profiles";
export const USERS_COLLECTION = "vessel_users";
export const CHATS_COLLECTION = "vessel_chats";
export const PULSES_COLLECTION = "vessel_pulses";

// Límite de operaciones por batch en Firestore (máximo nativo: 500)
const BATCH_CHUNK_LIMIT = 250;

export interface DemoDataStatus {
  count: number;
  hasDemoData: boolean;
  lastSeededAt?: number;
}

export interface SeedResult {
  success: boolean;
  count: number;
  error?: string;
}

/**
 * Divide un array en fragmentos (chunks) para respetar el límite de Firestore writeBatch.
 */
function chunkArray<T>(items: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
}

/**
 * Siembra el catálogo completo de perfiles de demostración (110 perfiles) directamente
 * en Firestore bajo la colección vessel_profiles y crea sus registros en vessel_users.
 */
export const seedDemoProfilesToFirestore = async (
  operatorEmail?: string,
  currentUid?: string
): Promise<SeedResult> => {
  if (!db) {
    return {
      success: false,
      count: 0,
      error: "Instancia de Firestore no disponible en este entorno.",
    };
  }

  try {
    const now = Date.now();
    const expiresAt = now + 30 * 24 * 60 * 60 * 1000; // 30 días para evitar purga por TTL
    const effectiveUid = currentUid || "my_profile_user";

    // Preparar lista de perfiles enriquecidos con flag isDemo
    const preparedProfiles: VesselProfile[] = MOCK_PROFILES.map((p) => ({
      ...p,
      isDemo: true,
      isMock: true,
      isCurrentUser: false,
      seededAt: now,
      lastSeenAt: now,
      updatedAt: now,
      expiresAt,
    }));

    // Chunking: cada perfil requiere 2 escrituras (profile + user shadow)
    // 100 perfiles * 2 = 200 operaciones por lote (< 250)
    const profileChunks = chunkArray(preparedProfiles, 100);

    for (const chunk of profileChunks) {
      const batch = writeBatch(db);

      for (const profile of chunk) {
        // 1. Escritura en vessel_profiles
        const profileRef = doc(db, PROFILES_COLLECTION, profile.id);
        batch.set(profileRef, sanitizeForFirestore(profile), { merge: true });

        // 2. Escritura en vessel_users para visibilidad en consola Admin
        const userRef = doc(db, USERS_COLLECTION, profile.id);
        batch.set(
          userRef,
          sanitizeForFirestore({
            uid: profile.id,
            email: `${profile.id}@demo.vessel`,
            displayName: profile.codename,
            isDemo: true,
            userPlan: "free",
            createdAt: now,
            lastActiveAt: now,
            seededBy: operatorEmail || "admin_system",
          }),
          { merge: true }
        );
      }

      await batch.commit();
    }

    // 3. Sembrar chats demo vinculados en vessel_chats
    try {
      const demoChats = getDemoLinkedChats();
      for (const [partnerId, messages] of Object.entries(demoChats)) {
        const chatId = [effectiveUid, partnerId].sort().join("_");
        const chatDocRef = doc(db, CHATS_COLLECTION, chatId);
        const lastMsg = messages[messages.length - 1];

        await setDoc(
          chatDocRef,
          sanitizeForFirestore({
            chatId,
            participants: [effectiveUid, partnerId],
            lastSenderId: lastMsg ? lastMsg.senderId : partnerId,
            lastMessagePreview: lastMsg ? (lastMsg.text || "").slice(0, 80) : "",
            isDemo: true,
            updatedAtRaw: now,
          }),
          { merge: true }
        ).catch(() => {});

        const msgBatch = writeBatch(db);
        for (const msg of messages) {
          const msgRef = doc(db, CHATS_COLLECTION, chatId, "messages", msg.id);
          msgBatch.set(
            msgRef,
            sanitizeForFirestore({
              ...msg,
              isDemo: true,
              timestampRaw: now,
            }),
            { merge: true }
          );
        }
        await msgBatch.commit().catch(() => {});
      }
    } catch (err) {
      console.warn("[SeedService] Aviso al sembrar chats demo:", err);
    }

    // 4. Sembrar toques demo en vessel_pulses
    try {
      const demoPulses = getDemoLinkedPulses();
      const pulseBatch = writeBatch(db);
      for (const pulse of demoPulses) {
        const pulseRef = doc(db, PULSES_COLLECTION, pulse.id);
        pulseBatch.set(
          pulseRef,
          sanitizeForFirestore({
            ...pulse,
            toUid: effectiveUid,
            fromUid: pulse.fromProfileId,
            isDemo: true,
            createdAtRaw: now,
          }),
          { merge: true }
        );
      }
      await pulseBatch.commit().catch(() => {});
    } catch (err) {
      console.warn("[SeedService] Aviso al sembrar toques demo:", err);
    }

    // 5. Sincronizar ecosistema completo al almacenamiento local
    applyDemoEcosystemToLocalStorage(effectiveUid);

    return {
      success: true,
      count: preparedProfiles.length,
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[SeedService] Error al sembrar perfiles en Firestore:", err);
    return {
      success: false,
      count: 0,
      error: message,
    };
  }
};

/**
 * Purga de forma atómica y completa todos los perfiles de demostración de Firestore
 * buscando por flag `isDemo == true` y por IDs conocidos del catálogo mock.
 */
export const purgeDemoProfilesFromFirestore = async (): Promise<SeedResult> => {
  if (!db) {
    return {
      success: false,
      count: 0,
      error: "Instancia de Firestore no disponible en este entorno.",
    };
  }

  try {
    const mockIdsSet = new Set(MOCK_PROFILES.map((m) => m.id));
    const docsToDeleteProfiles: string[] = [];
    const docsToDeleteUsers: string[] = [];

    // 1. Buscar en vessel_profiles con isDemo == true
    const profilesQuery = query(
      collection(db, PROFILES_COLLECTION),
      where("isDemo", "==", true)
    );
    const profilesSnap = await getDocs(profilesQuery);
    profilesSnap.forEach((d) => docsToDeleteProfiles.push(d.id));

    // Complementar con cualquier ID del catálogo mock que haya quedado sin la flag
    for (const mockId of mockIdsSet) {
      if (!docsToDeleteProfiles.includes(mockId)) {
        docsToDeleteProfiles.push(mockId);
      }
    }

    // 2. Buscar en vessel_users con isDemo == true
    try {
      const usersQuery = query(
        collection(db, USERS_COLLECTION),
        where("isDemo", "==", true)
      );
      const usersSnap = await getDocs(usersQuery);
      usersSnap.forEach((d) => docsToDeleteUsers.push(d.id));
    } catch {
      // Ignorar si la colección no existe aún
    }

    for (const mockId of mockIdsSet) {
      if (!docsToDeleteUsers.includes(mockId)) {
        docsToDeleteUsers.push(mockId);
      }
    }

    // 3. Ejecutar borrado en lotes (batch delete)
    let deletedCount = 0;

    // Borrado de perfiles
    const profileChunks = chunkArray(docsToDeleteProfiles, BATCH_CHUNK_LIMIT);
    for (const chunk of profileChunks) {
      const batch = writeBatch(db);
      for (const id of chunk) {
        batch.delete(doc(db, PROFILES_COLLECTION, id));
      }
      await batch.commit();
      deletedCount += chunk.length;
    }

    // Borrado de usuarios
    const userChunks = chunkArray(docsToDeleteUsers, BATCH_CHUNK_LIMIT);
    for (const chunk of userChunks) {
      const batch = writeBatch(db);
      for (const id of chunk) {
        batch.delete(doc(db, USERS_COLLECTION, id));
      }
      await batch.commit();
    }

    // Borrado de chats demo en vessel_chats
    try {
      const chatsQuery = query(
        collection(db, CHATS_COLLECTION),
        where("isDemo", "==", true)
      );
      const chatsSnap = await getDocs(chatsQuery);
      for (const chatDoc of chatsSnap.docs) {
        try {
          const msgsSnap = await getDocs(
            collection(db, CHATS_COLLECTION, chatDoc.id, "messages")
          );
          if (!msgsSnap.empty) {
            const msgBatch = writeBatch(db);
            msgsSnap.forEach((m) => msgBatch.delete(m.ref));
            await msgBatch.commit().catch(() => {});
          }
        } catch {
          // Ignorar error en subcolección si no existe
        }
        await deleteDoc(chatDoc.ref).catch(() => {});
      }
    } catch {
      // Ignorar si la colección no existe
    }

    // Borrado de toques demo en vessel_pulses
    try {
      const pulsesQuery = query(
        collection(db, PULSES_COLLECTION),
        where("isDemo", "==", true)
      );
      const pulsesSnap = await getDocs(pulsesQuery);
      if (!pulsesSnap.empty) {
        const pulseBatch = writeBatch(db);
        pulsesSnap.forEach((p) => pulseBatch.delete(p.ref));
        await pulseBatch.commit().catch(() => {});
      }
    } catch {
      // Ignorar si la colección no existe
    }

    // Purga de almacenamiento local
    purgeDemoEcosystemFromLocalStorage();

    return {
      success: true,
      count: deletedCount,
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[SeedService] Error al purgar perfiles demo de Firestore:", err);
    return {
      success: false,
      count: 0,
      error: message,
    };
  }
};

/**
 * Consulta en tiempo real cuántos perfiles de demostración existen en Firestore.
 */
export const getDemoProfilesStatus = async (): Promise<DemoDataStatus> => {
  if (!db) {
    return { count: 0, hasDemoData: false };
  }

  try {
    const q = query(
      collection(db, PROFILES_COLLECTION),
      where("isDemo", "==", true),
      limit(200)
    );
    const snap = await getDocs(q);
    const count = snap.size;

    return {
      count,
      hasDemoData: count > 0,
    };
  } catch {
    return { count: 0, hasDemoData: false };
  }
};

/**
 * Suscripción reactiva al estado de los perfiles demo en Firestore.
 */
export const subscribeToDemoProfilesStatus = (
  onUpdate: (status: DemoDataStatus) => void
): Unsubscribe => {
  if (!db) {
    onUpdate({ count: 0, hasDemoData: false });
    return () => {};
  }

  try {
    const q = query(
      collection(db, PROFILES_COLLECTION),
      where("isDemo", "==", true)
    );

    return onSnapshot(
      q,
      (snap) => {
        const count = snap.size;
        onUpdate({
          count,
          hasDemoData: count > 0,
        });
      },
      (error) => {
        console.warn("[SeedService] Error en snapshot de demos:", error);
        onUpdate({ count: 0, hasDemoData: false });
      }
    );
  } catch {
    onUpdate({ count: 0, hasDemoData: false });
    return () => {};
  }
};
