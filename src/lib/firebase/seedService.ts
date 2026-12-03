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
  getDoc,
  getDocs,
  query,
  where,
  onSnapshot,
  Unsubscribe,
  limit,
  setDoc,
  deleteDoc,
  Timestamp,
} from "firebase/firestore";
import { db } from "./config";
import { sanitizeForFirestore } from "./firestoreSanitizer";
import { MOCK_PROFILES } from "@/data/mockProfiles";
import { VesselProfile } from "@/types/vessel";
import {
  DEMO_REPORT_IDS,
  getDemoLinkedChats,
  getDemoLinkedDiaryEntries,
  getDemoLinkedDoxyPepTrackers,
  getDemoLinkedFavorites,
  getDemoLinkedGroupMessages,
  getDemoLinkedGroups,
  getDemoLinkedPacts,
  getDemoLinkedPrepControl,
  getDemoLinkedProfileViews,
  getDemoLinkedPulses,
  getDemoLinkedReports,
  getDemoLinkedVaultAudits,
  applyDemoEcosystemToLocalStorage,
  purgeDemoEcosystemFromLocalStorage,
} from "./demoEcosystemSeed";

export const PROFILES_COLLECTION = "vessel_profiles";
export const USERS_COLLECTION = "vessel_users";
export const CHATS_COLLECTION = "vessel_chats";
export const PULSES_COLLECTION = "vessel_pulses";
export const GROUPS_COLLECTION = "vessel_groups";
export const REPORTS_COLLECTION = "vessel_reports";
export const PROFILE_VIEWS_COLLECTION = "vessel_profile_views";
export const VAULT_AUDITS_COLLECTION = "vessel_vault_audits";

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

    // 5. Sembrar Quién te vio (vessel_profile_views/{effectiveUid}/viewers)
    try {
      const demoViews = getDemoLinkedProfileViews();
      const viewsBatch = writeBatch(db);
      for (const view of demoViews) {
        const viewRef = doc(
          db,
          PROFILE_VIEWS_COLLECTION,
          effectiveUid,
          "viewers",
          view.viewerId
        );
        viewsBatch.set(viewRef, sanitizeForFirestore(view), { merge: true });
      }
      await viewsBatch.commit().catch(() => {});
    } catch (err) {
      console.warn("[SeedService] Aviso al sembrar visitas de perfil demo:", err);
    }

    // 6. Sembrar auditoría de álbumes privados (vessel_vault_audits/{effectiveUid}/events)
    try {
      const demoAudits = getDemoLinkedVaultAudits(effectiveUid);
      for (const audit of demoAudits) {
        const auditRef = doc(
          db,
          VAULT_AUDITS_COLLECTION,
          effectiveUid,
          "events",
          audit.id
        );
        // Las reglas permiten create pero prohíben update; borramos previo si existiera antes de crear
        await deleteDoc(auditRef).catch(() => {});
        await setDoc(auditRef, sanitizeForFirestore(audit)).catch(() => {});
      }
    } catch (err) {
      console.warn("[SeedService] Aviso al sembrar auditoría de bóvedas demo:", err);
    }

    // 7. Sembrar grupos comunitarios y sus mensajes en vessel_groups
    try {
      const demoGroups = getDemoLinkedGroups(effectiveUid);
      const demoGroupMsgs = getDemoLinkedGroupMessages();
      for (const grp of demoGroups) {
        const grpRef = doc(db, GROUPS_COLLECTION, grp.id);
        await setDoc(
          grpRef,
          sanitizeForFirestore({ ...grp, isDemo: true }),
          { merge: true }
        ).catch(() => {});

        const msgs = demoGroupMsgs[grp.id] || [];
        if (msgs.length > 0) {
          const gMsgBatch = writeBatch(db);
          for (const gMsg of msgs) {
            const gMsgRef = doc(
              db,
              GROUPS_COLLECTION,
              grp.id,
              "messages",
              gMsg.id
            );
            gMsgBatch.set(
              gMsgRef,
              sanitizeForFirestore({
                ...gMsg,
                timestampRaw: Timestamp.fromDate(new Date(gMsg.createdAt)),
              }),
              { merge: true }
            );
          }
          await gMsgBatch.commit().catch(() => {});
        }
      }
    } catch (err) {
      console.warn("[SeedService] Aviso al sembrar grupos demo:", err);
    }

    // 8. Sembrar reportes de moderación en vessel_reports (sin isDemo por allowlist estricta en reglas)
    try {
      const demoReports = getDemoLinkedReports(effectiveUid);
      const repBatch = writeBatch(db);
      for (const rep of demoReports) {
        const repRef = doc(db, REPORTS_COLLECTION, rep.id);
        repBatch.set(repRef, sanitizeForFirestore(rep), { merge: true });
      }
      await repBatch.commit().catch(() => {});
    } catch (err) {
      console.warn("[SeedService] Aviso al sembrar reportes demo:", err);
    }

    // 9. Sembrar Agenda (Próximos + Historial), PrEP, Doxy-PEP, Favoritos y Pacto en Firestore
    try {
      const userDocRef = doc(db, USERS_COLLECTION, effectiveUid);
      const userSnap = await getDoc(userDocRef).catch(() => null);
      const existingData = userSnap?.exists?.() ? userSnap.data() || {} : {};
      const existingDiary = Array.isArray(existingData.diaryEntries)
        ? existingData.diaryEntries.filter(
            (e: { id?: string }) => !e?.id?.startsWith("diary-demo-")
          )
        : [];
      const existingDoxy = Array.isArray(existingData.doxyPepTrackers)
        ? existingData.doxyPepTrackers.filter(
            (t: { id?: string }) => !t?.id?.startsWith("doxy-demo-")
          )
        : [];
      const existingFavs = Array.isArray(existingData.favoriteProfileIds)
        ? existingData.favoriteProfileIds
        : [];

      await setDoc(
        userDocRef,
        sanitizeForFirestore({
          diaryEntries: [...getDemoLinkedDiaryEntries(), ...existingDiary],
          doxyPepTrackers: [...getDemoLinkedDoxyPepTrackers(), ...existingDoxy],
          prepControl: existingData.prepControl ?? getDemoLinkedPrepControl(),
          favoriteProfileIds: Array.from(
            new Set([...getDemoLinkedFavorites(), ...existingFavs])
          ),
          updatedAt: now,
        }),
        { merge: true }
      ).catch(() => {});

      // Pacto activo vinculado al chat con Mateo (vessel-03)
      const demoPacts = getDemoLinkedPacts(effectiveUid);
      for (const [pactId, pact] of Object.entries(demoPacts)) {
        const pactChatId = [effectiveUid, pact.chatId].sort().join("_");
        const pactRef = doc(db, CHATS_COLLECTION, pactChatId, "pacts", pactId);
        await setDoc(
          pactRef,
          sanitizeForFirestore({
            ...pact,
            chatId: pactChatId,
            proposerUid: effectiveUid,
            isDemo: true,
          }),
          { merge: true }
        ).catch(() => {});
      }
    } catch (err) {
      console.warn("[SeedService] Aviso al sembrar agenda/pacto demo en Firestore:", err);
    }

    // 10. Sincronizar ecosistema completo al almacenamiento local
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
export const purgeDemoProfilesFromFirestore = async (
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

    // Borrado de grupos demo en vessel_groups y subcolección /messages
    try {
      const groupsQuery = query(
        collection(db, GROUPS_COLLECTION),
        where("isDemo", "==", true)
      );
      const groupsSnap = await getDocs(groupsQuery);
      for (const grpDoc of groupsSnap.docs) {
        try {
          const gMsgsSnap = await getDocs(
            collection(db, GROUPS_COLLECTION, grpDoc.id, "messages")
          );
          if (!gMsgsSnap.empty) {
            const gBatch = writeBatch(db);
            gMsgsSnap.forEach((m) => gBatch.delete(m.ref));
            await gBatch.commit().catch(() => {});
          }
        } catch {
          // Ignorar error si no existe subcolección
        }
        await deleteDoc(grpDoc.ref).catch(() => {});
      }
    } catch {
      // Ignorar si la colección no existe
    }

    // Borrado de reportes demo en vessel_reports por IDs determinísticos
    try {
      const repBatch = writeBatch(db);
      for (const repId of DEMO_REPORT_IDS) {
        repBatch.delete(doc(db, REPORTS_COLLECTION, repId));
      }
      await repBatch.commit().catch(() => {});
    } catch {
      // Ignorar si falla
    }

    // Borrado de visitas de perfil y auditorías demo del operador activo
    const effectiveUid = currentUid || "my_profile_user";
    try {
      const demoViews = getDemoLinkedProfileViews();
      const viewsBatch = writeBatch(db);
      for (const v of demoViews) {
        viewsBatch.delete(
          doc(db, PROFILE_VIEWS_COLLECTION, effectiveUid, "viewers", v.viewerId)
        );
      }
      await viewsBatch.commit().catch(() => {});
    } catch {
      // Ignorar
    }

    try {
      const demoAudits = getDemoLinkedVaultAudits(effectiveUid);
      const auditsBatch = writeBatch(db);
      for (const a of demoAudits) {
        auditsBatch.delete(
          doc(db, VAULT_AUDITS_COLLECTION, effectiveUid, "events", a.id)
        );
      }
      await auditsBatch.commit().catch(() => {});
    } catch {
      // Ignorar
    }

    // Limpiar Agenda, Doxy-PEP, Favoritos, PrEP y Pactos demo del operador en Firestore
    try {
      const userDocRef = doc(db, USERS_COLLECTION, effectiveUid);
      const userSnap = await getDoc(userDocRef).catch(() => null);
      if (userSnap?.exists?.()) {
        const existingData = userSnap.data() || {};
        const cleanedDiary = Array.isArray(existingData.diaryEntries)
          ? existingData.diaryEntries.filter(
              (e: { id?: string }) => !e?.id?.startsWith("diary-demo-")
            )
          : [];
        const cleanedDoxy = Array.isArray(existingData.doxyPepTrackers)
          ? existingData.doxyPepTrackers.filter(
              (t: { id?: string }) => !t?.id?.startsWith("doxy-demo-")
            )
          : [];
        const cleanedFavs = Array.isArray(existingData.favoriteProfileIds)
          ? existingData.favoriteProfileIds.filter(
              (id: string) => typeof id === "string" && !id.startsWith("vessel-")
            )
          : [];
        const isDemoPrep =
          existingData.prepControl?.coverageSource?.includes("Cobertura Demo");

        await setDoc(
          userDocRef,
          sanitizeForFirestore({
            diaryEntries: cleanedDiary,
            doxyPepTrackers: cleanedDoxy,
            favoriteProfileIds: cleanedFavs,
            ...(isDemoPrep ? { prepControl: null } : {}),
          }),
          { merge: true }
        ).catch(() => {});
      }

      const demoPacts = getDemoLinkedPacts(effectiveUid);
      for (const [pactId, pact] of Object.entries(demoPacts)) {
        const pactChatId = [effectiveUid, pact.chatId].sort().join("_");
        await deleteDoc(
          doc(db, CHATS_COLLECTION, pactChatId, "pacts", pactId)
        ).catch(() => {});
      }
    } catch {
      // Ignorar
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
