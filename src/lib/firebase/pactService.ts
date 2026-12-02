"use client";

import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  getDocs,
  onSnapshot,
  query,
  orderBy,
  limit,
  Unsubscribe,
} from "firebase/firestore";
import { db } from "./config";
import { sanitizeForFirestore } from "./firestoreSanitizer";
import { EncounterPact } from "@/types/vessel";

const CHATS_COLLECTION = "vessel_chats";

const isFirestoreReady = (): boolean =>
  Boolean(db && typeof db === "object" && ("app" in db || "type" in db));

/**
 * Canal canónico compartido entre dos usuarios para sincronizar pactos en Firestore
 */
export function getCanonicalPactChatId(uidA: string, uidB: string): string {
  if (!uidA || !uidB) return uidB || uidA || "";
  if (uidA === "local-user" || uidA === "my_profile_user") return uidB;
  return [uidA, uidB].sort().join("_");
}

/**
 * Crea o actualiza un pacto en Firestore bajo vessel_chats/{chatId}/pacts/{pactId}
 */
export const saveCloudPact = async (
  chatId: string,
  pact: EncounterPact
): Promise<boolean> => {
  if (!chatId || !pact?.id || !isFirestoreReady()) return false;
  try {
    const participants = chatId.split("_").filter(Boolean);
    if (participants.length === 2) {
      const chatDocRef = doc(db, CHATS_COLLECTION, chatId);
      await setDoc(
        chatDocRef,
        sanitizeForFirestore({
          chatId,
          participants,
          updatedAt: pact.updatedAt,
        }),
        { merge: true }
      ).catch(() => {});
    }
    const pactRef = doc(db, CHATS_COLLECTION, chatId, "pacts", pact.id);
    await setDoc(pactRef, sanitizeForFirestore(pact), { merge: true });
    return true;
  } catch (error) {
    console.warn("[VESSEL Pact] Error guardando pacto en Firestore:", error);
    return false;
  }
};

/**
 * Suscripción en tiempo real a los pactos de una conversación
 */
export const subscribeToChatPacts = (
  chatId: string,
  onUpdate: (pacts: EncounterPact[]) => void
): Unsubscribe => {
  if (!chatId || !isFirestoreReady()) return () => {};
  const pactsRef = collection(db, CHATS_COLLECTION, chatId, "pacts");
  const q = query(pactsRef, orderBy("updatedAt", "desc"), limit(15));

  return onSnapshot(
    q,
    (snapshot) => {
      const list: EncounterPact[] = snapshot.docs.map((docSnap) => ({
        ...(docSnap.data() as EncounterPact),
        id: docSnap.id,
      }));
      onUpdate(list);
    },
    (error) => {
      console.warn("[VESSEL Pact] Error escuchando pactos en Firestore:", error);
    }
  );
};

/**
 * Elimina un pacto específico de Firestore
 */
export const deleteCloudPact = async (
  chatId: string,
  pactId: string
): Promise<boolean> => {
  if (!chatId || !pactId || !isFirestoreReady()) return false;
  try {
    await deleteDoc(doc(db, CHATS_COLLECTION, chatId, "pacts", pactId));
    return true;
  } catch (error) {
    console.warn("[VESSEL Pact] Error eliminando pacto en Firestore:", error);
    return false;
  }
};

/**
 * Purga todos los pactos existentes en una conversación de Firestore
 */
export const purgeChatPactsCloud = async (chatId: string): Promise<number> => {
  if (!chatId || !isFirestoreReady()) return 0;
  try {
    const pactsRef = collection(db, CHATS_COLLECTION, chatId, "pacts");
    const snapshot = await getDocs(pactsRef);
    if (snapshot.empty) return 0;
    await Promise.all(snapshot.docs.map((d) => deleteDoc(d.ref)));
    return snapshot.size;
  } catch (error) {
    console.warn("[VESSEL Pact] Error purgando pactos en Firestore:", error);
    return 0;
  }
};
