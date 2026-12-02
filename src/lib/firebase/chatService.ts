"use client";

import {
  collection,
  doc,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  where,
  onSnapshot,
  query,
  orderBy,
  limit,
  serverTimestamp,
  Unsubscribe,
} from "firebase/firestore";
import { db } from "./config";
import { ChatMessage, SavedQuickReply, UserBoundarySetting } from "@/types/vessel";

const CHATS_COLLECTION = "vessel_chats";

/**
 * Escucha los mensajes en tiempo real de una conversación
 */
export const subscribeToChatMessages = (
  chatId: string,
  onUpdate: (messages: ChatMessage[]) => void
): Unsubscribe => {
  const messagesRef = collection(db, CHATS_COLLECTION, chatId, "messages");
  const q = query(messagesRef, orderBy("timestampRaw", "asc"), limit(100));

  return onSnapshot(
    q,
    (snapshot) => {
      const messages: ChatMessage[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          senderId: data.senderId,
          text: data.text,
          mediaUrl: data.mediaUrl,
          mediaAttachment: data.mediaAttachment,
          isBurnOnView: data.isBurnOnView || false,
          isBurned: data.isBurned || false,
          burnDurationSeconds:
            typeof data.burnDurationSeconds === "number" ? data.burnDurationSeconds : undefined,
          burnOpenedAt:
            typeof data.burnOpenedAt === "number" ? data.burnOpenedAt : undefined,
          isRead: Boolean(data.isRead),
          isRevoked: data.isRevoked || false,
          revokedAt: data.revokedAt,
          isKindClosure: data.isKindClosure || false,
          timestamp: data.timestamp || "Ahora",
          createdAt: data.createdAt,
          isPactCard: data.isPactCard || false,
          pactId: data.pactId,
          pactSnapshot: data.pactSnapshot,
          isTestimonialPrompt: data.isTestimonialPrompt || false,
          isVoiceMessage: data.isVoiceMessage || false,
          voiceData: data.voiceData,
          isEnRouteAlert: data.isEnRouteAlert || false,
          enRouteData: data.enRouteData,
          isItsExposureAlert: data.isItsExposureAlert || false,
          itsExposureData: data.itsExposureData,
        };
      });
      onUpdate(messages);
    },
    (error) => {
      console.warn("Error escuchando mensajes de chat en Firestore:", error);
    }
  );
};

import { sanitizeForFirestore } from "./firestoreSanitizer";
export { sanitizeForFirestore };



/**
 * Escucha todos los canales de chat donde participa el usuario actual
 * Permite descubrir conversaciones entrantes sin haber abierto manualmente el modal del remitente
 */
export const subscribeToUserActiveChats = (
  myUid: string,
  onPartnersUpdate: (partnerUids: string[]) => void
): Unsubscribe => {
  if (!myUid || myUid === "local-user" || myUid === "unauthenticated") {
    return () => {};
  }

  const chatsRef = collection(db, CHATS_COLLECTION);
  const q = query(chatsRef, where("participants", "array-contains", myUid), limit(50));

  return onSnapshot(
    q,
    (snapshot) => {
      const partners = new Set<string>();
      snapshot.docs.forEach((docSnap) => {
        const data = docSnap.data();
        const list: string[] = Array.isArray(data.participants)
          ? data.participants
          : docSnap.id.split("_");
        list.forEach((uid) => {
          if (uid && uid !== myUid) partners.add(uid);
        });
      });
      onPartnersUpdate(Array.from(partners));
    },
    (error) => {
      console.warn("Aviso en suscripción de bandeja de chats activos:", error);
    }
  );
};

/**
 * Envía un mensaje a la conversación en Firestore y actualiza el índice de participantes del canal
 */
export const sendCloudMessage = async (
  chatId: string,
  message: Omit<ChatMessage, "id">,
  customMessageId?: string
): Promise<string | null> => {
  try {
    const participants = chatId.split("_").filter(Boolean);
    const chatDocRef = doc(db, CHATS_COLLECTION, chatId);

    const safePreview =
      message.isBurnOnView || message.mediaAttachment?.mode === "view_once"
        ? "Mensaje efímero"
        : message.isPactCard
        ? "Propuesta de encuentro"
        : (message.text ?? "").slice(0, 80);

    // Registrar metadatos del canal padre para que aparezca en la bandeja del destinatario en tiempo real
    await setDoc(
      chatDocRef,
      sanitizeForFirestore({
        chatId,
        participants,
        lastSenderId: message.senderId,
        lastMessagePreview: safePreview,
        updatedAtRaw: serverTimestamp(),
      }),
      { merge: true }
    ).catch(() => {});

    // Asegurar que text no sea undefined y sanitizar recursivamente para Firestore
    const payload = sanitizeForFirestore({
      ...message,
      text: message.text ?? "",
      timestampRaw: serverTimestamp(),
    });

    if (customMessageId) {
      const docRef = doc(db, CHATS_COLLECTION, chatId, "messages", customMessageId);
      await setDoc(docRef, payload, { merge: true });
      return customMessageId;
    } else {
      const messagesRef = collection(db, CHATS_COLLECTION, chatId, "messages");
      const docRef = await addDoc(messagesRef, payload);
      return docRef.id;
    }
  } catch (error) {
    console.warn("Aviso enviando mensaje a Firestore:", error);
    return null;
  }
};

/**
 * Quema o autodestruye un mensaje efímero limpiando texto, media y audio en Firestore
 */
export const burnCloudMessage = async (
  chatId: string,
  messageId: string
): Promise<boolean> => {
  try {
    const msgRef = doc(db, CHATS_COLLECTION, chatId, "messages", messageId);
    await updateDoc(msgRef, {
      isBurned: true,
      text: "",
      mediaUrl: null,
      mediaAttachment: null,
      voiceData: null,
      burnedAt: serverTimestamp(),
    });
    const chatDocRef = doc(db, CHATS_COLLECTION, chatId);
    await setDoc(
      chatDocRef,
      {
        lastMessagePreview: "Mensaje efímero eliminado",
        updatedAtRaw: serverTimestamp(),
      },
      { merge: true }
    ).catch(() => {});
    return true;
  } catch (error) {
    console.warn("Aviso destruyendo mensaje en Firestore:", error);
    return false;
  }
};

/**
 * Purga mensajes efímeros legados (quemados o sin quemar) y pins de encuentro obsoletos de un chat en Firestore
 */
export const purgeLegacyEphemeralMessagesInChat = async (
  chatId: string
): Promise<number> => {
  if (!chatId || !db) return 0;
  try {
    const messagesRef = collection(db, CHATS_COLLECTION, chatId, "messages");
    const snapshot = await getDocs(messagesRef);
    let deletedCount = 0;
    const deletions: Promise<void>[] = [];
    snapshot.docs.forEach((docSnap) => {
      const data = docSnap.data();
      const mode = data.mediaAttachment?.mode;
      const shouldDelete = Boolean(
        data.isBurnOnView ||
          data.isBurned ||
          data.isRendezvousPin ||
          mode === "view_once" ||
          mode === "timed_expiry"
      );
      if (shouldDelete) {
        deletedCount++;
        deletions.push(deleteDoc(docSnap.ref));
      }
    });
    if (deletions.length > 0) {
      await Promise.all(deletions);
      const chatDocRef = doc(db, CHATS_COLLECTION, chatId);
      await setDoc(
        chatDocRef,
        {
          lastMessagePreview: "",
          updatedAtRaw: serverTimestamp(),
        },
        { merge: true }
      ).catch(() => {});
    }
    return deletedCount;
  } catch (error) {
    console.warn("Aviso purgando mensajes efímeros en Firestore:", error);
    return 0;
  }
};

/**
 * Anula/elimina un mensaje puntual de Firestore para ambos participantes
 */
export const deleteCloudMessage = async (
  chatId: string,
  messageId: string
): Promise<boolean> => {
  if (!chatId || !messageId || !db) return false;
  try {
    const msgRef = doc(db, CHATS_COLLECTION, chatId, "messages", messageId);
    await deleteDoc(msgRef);
    return true;
  } catch (error) {
    console.warn("[VESSEL Chat] Error eliminando mensaje en Firestore:", error);
    return false;
  }
};

/**
 * Marca uno o varios mensajes como leídos en Firestore para sincronización persistente
 */
export const markCloudMessagesAsRead = async (
  chatId: string,
  messageIds: string[]
): Promise<void> => {
  if (!chatId || !messageIds || messageIds.length === 0 || !db) return;
  try {
    const validIds = messageIds.filter(Boolean);
    if (validIds.length === 0) return;
    await Promise.allSettled(
      validIds.map((msgId) => {
        const msgRef = doc(db, CHATS_COLLECTION, chatId, "messages", msgId);
        return updateDoc(msgRef, { isRead: true });
      })
    );
  } catch (error) {
    console.warn("[VESSEL Chat] Error en markCloudMessagesAsRead:", error);
  }
};

/**
 * Obtiene los mensajes preferidos guardados del usuario en Firestore (máximo 5)
 */
export const fetchUserSavedReplies = async (uid: string): Promise<SavedQuickReply[]> => {
  if (!uid || uid === "local-user" || uid === "unauthenticated" || !db || (!("app" in db) && !("type" in db))) {
    return [];
  }
  try {
    const userRef = doc(db, "vessel_users", uid);
    const snap = await getDoc(userRef);
    if (!snap.exists()) return [];
    const raw = snap.data()?.savedQuickReplies;
    if (!Array.isArray(raw)) return [];
    return raw
      .filter(
        (item): item is SavedQuickReply =>
          Boolean(item && typeof item.id === "string" && typeof item.text === "string")
      )
      .slice(0, 20);
  } catch (error) {
    console.warn("[VESSEL Chat] Error leyendo mensajes preferidos:", error);
    return [];
  }
};

/**
 * Sincroniza la librería de mensajes preferidos (5 Free / 20 Unlimited) en Firestore
 */
export const syncUserSavedReplies = async (
  uid: string,
  replies: SavedQuickReply[],
  maxCount: number = 20
): Promise<boolean> => {
  if (!uid || uid === "local-user" || uid === "unauthenticated" || !db || (!("app" in db) && !("type" in db))) {
    return false;
  }
  try {
    const userRef = doc(db, "vessel_users", uid);
    await setDoc(
      userRef,
      sanitizeForFirestore({
        savedQuickReplies: replies.slice(0, maxCount),
        updatedAt: serverTimestamp(),
      }),
      { merge: true }
    );
    return true;
  } catch (error) {
    console.warn("[VESSEL Chat] Error guardando mensajes preferidos en Firestore:", error);
    return false;
  }
};

/**
 * Revoca o restaura el acceso a un álbum compartido en un mensaje específico o por ID de álbum
 */
export const revokeCloudSharedAlbum = async (
  chatId: string,
  messageId: string,
  isRevoked: boolean = true,
  albumId?: string
): Promise<boolean> => {
  try {
    const msgRef = doc(db, CHATS_COLLECTION, chatId, "messages", messageId);
    try {
      await updateDoc(msgRef, sanitizeForFirestore({
        isRevoked,
        "mediaAttachment.isRevoked": isRevoked,
        revokedAt: isRevoked ? serverTimestamp() : null,
      }));
      return true;
    } catch (directErr) {
      // Fallback resiliente: si el mensaje con ese ID específico no existe en Firestore
      // (por ejemplo por desincronización de IDs locales o mensajes legacy),
      // buscar por albumId en la conversación para actualizar el/los mensajes correspondientes
      if (albumId) {
        const messagesRef = collection(db, CHATS_COLLECTION, chatId, "messages");
        const q = query(messagesRef, where("mediaAttachment.sharedAlbumId", "==", albumId));
        const snapshot = await getDocs(q);
        if (!snapshot.empty) {
          const updates = snapshot.docs.map((docSnap) =>
            updateDoc(docSnap.ref, sanitizeForFirestore({
              isRevoked,
              "mediaAttachment.isRevoked": isRevoked,
              revokedAt: isRevoked ? serverTimestamp() : null,
            }))
          );
          await Promise.all(updates);
          return true;
        }
      }
      throw directErr;
    }
  } catch (error) {
    console.warn("Aviso actualizando revocación de álbum en Firestore:", error);
    return false;
  }
};

/**
 * Sincroniza la configuración de límites graduales (Soft-Block) en Firestore
 */
export const syncBoundarySetting = async (
  uid: string,
  targetProfileId: string,
  setting: UserBoundarySetting
): Promise<boolean> => {
  try {
    const boundaryRef = doc(db, "vessel_users", uid, "boundaries", targetProfileId);
    await setDoc(boundaryRef, sanitizeForFirestore({
      ...setting,
      updatedAt: serverTimestamp(),
    }));
    return true;
  } catch (error) {
    console.error("Error guardando protocolo de límites en Firestore:", error);
    return false;
  }
};

/**
 * Elimina un límite o bloqueo de Firestore al desbloquear o restaurar una conexión
 */
export const deleteBoundarySetting = async (
  uid: string,
  targetProfileId: string
): Promise<boolean> => {
  if (!uid || uid === "local-user" || uid === "unauthenticated" || !db || (!("app" in db) && !("type" in db))) {
    return false;
  }
  try {
    const boundaryRef = doc(db, "vessel_users", uid, "boundaries", targetProfileId);
    await deleteDoc(boundaryRef);
    return true;
  } catch (error) {
    console.warn("Aviso eliminando protocolo de límites en Firestore:", error);
    return false;
  }
};
