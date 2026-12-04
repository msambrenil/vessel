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
  limit,
  serverTimestamp,
  Unsubscribe,
} from "firebase/firestore";
import { db } from "./config";
import { ChatMessage, SavedQuickReply, UserBoundarySetting } from "@/types/vessel";

const CHATS_COLLECTION = "vessel_chats";

const extractTimestampMsFromId = (id?: string): number => {
  if (!id) return 0;
  const match = id.match(/(?:^|-)(\d{13})(?:$|-)/);
  if (!match) return 0;
  const parsed = Number(match[1]);
  return Number.isFinite(parsed) ? parsed : 0;
};

const getCloudMessageOrderMs = (
  data: Record<string, unknown>,
  docId: string
): number => {
  const rawTs = data.timestampRaw as
    | { toMillis?: () => number; toDate?: () => Date }
    | number
    | undefined;
  if (rawTs && typeof rawTs === "object" && typeof rawTs.toMillis === "function") {
    const ms = rawTs.toMillis();
    if (Number.isFinite(ms)) return ms;
  }
  if (typeof rawTs === "number" && Number.isFinite(rawTs)) {
    return rawTs;
  }
  if (typeof data.createdAt === "string") {
    const parsed = Date.parse(data.createdAt);
    if (!Number.isNaN(parsed)) return parsed;
  }
  if (typeof data.timestamp === "string") {
    const parsed = Date.parse(data.timestamp);
    if (!Number.isNaN(parsed)) return parsed;
  }
  return extractTimestampMsFromId(docId);
};

/**
 * Escucha los mensajes en tiempo real de una conversación sin truncar mensajes antiguos ni excluir docs sin `timestampRaw`
 */
export const subscribeToChatMessages = (
  chatId: string,
  onUpdate: (messages: ChatMessage[]) => void
): Unsubscribe => {
  const messagesRef = collection(db, CHATS_COLLECTION, chatId, "messages");

  return onSnapshot(
    messagesRef,
    (snapshot) => {
      const sortedEntries = snapshot.docs
        .map((docSnap) => {
          const data = docSnap.data() as Record<string, unknown>;
          const orderMs = getCloudMessageOrderMs(data, docSnap.id);
          const rawTsObj = data.timestampRaw as { toDate?: () => Date } | undefined;
          const rawTimestampIso =
            typeof rawTsObj?.toDate === "function"
              ? rawTsObj.toDate().toISOString()
              : orderMs > 0
              ? new Date(orderMs).toISOString()
              : undefined;
          const message: ChatMessage = {
            id: docSnap.id,
            senderId: String(data.senderId || ""),
            text: typeof data.text === "string" ? data.text : undefined,
            mediaUrl: typeof data.mediaUrl === "string" ? data.mediaUrl : undefined,
            mediaAttachment: data.mediaAttachment as ChatMessage["mediaAttachment"],
            isBurnOnView: Boolean(data.isBurnOnView),
            isBurned: Boolean(data.isBurned),
            burnDurationSeconds:
              typeof data.burnDurationSeconds === "number"
                ? data.burnDurationSeconds
                : undefined,
            burnOpenedAt:
              typeof data.burnOpenedAt === "number" ? data.burnOpenedAt : undefined,
            isRead: Boolean(data.isRead),
            isRevoked: Boolean(data.isRevoked),
            revokedAt: data.revokedAt as ChatMessage["revokedAt"],
            isKindClosure: Boolean(data.isKindClosure),
            timestamp: typeof data.timestamp === "string" ? data.timestamp : "Ahora",
            createdAt:
              typeof data.createdAt === "string" ? data.createdAt : rawTimestampIso,
            isPactCard: Boolean(data.isPactCard),
            pactId: typeof data.pactId === "string" ? data.pactId : undefined,
            pactSnapshot: data.pactSnapshot as ChatMessage["pactSnapshot"],
            isTestimonialPrompt: Boolean(data.isTestimonialPrompt),
            isVoiceMessage: Boolean(data.isVoiceMessage),
            voiceData: data.voiceData as ChatMessage["voiceData"],
            isEnRouteAlert: Boolean(data.isEnRouteAlert),
            enRouteData: data.enRouteData as ChatMessage["enRouteData"],
            isItsExposureAlert: Boolean(data.isItsExposureAlert),
            itsExposureData: data.itsExposureData as ChatMessage["itsExposureData"],
          };
          return { message, orderMs };
        })
        .sort((a, b) => {
          if (a.orderMs !== b.orderMs) return a.orderMs - b.orderMs;
          return a.message.id.localeCompare(b.message.id);
        });

      onUpdate(sortedEntries.map((entry) => entry.message));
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
  onPartnersUpdate: (
    partnerUids: string[],
    partnerUpdatedAt?: Record<string, number>
  ) => void
): Unsubscribe => {
  if (!myUid || myUid === "local-user" || myUid === "unauthenticated") {
    return () => {};
  }

  const chatsRef = collection(db, CHATS_COLLECTION);
  const q = query(chatsRef, where("participants", "array-contains", myUid), limit(200));

  return onSnapshot(
    q,
    (snapshot) => {
      const partners = new Set<string>();
      const partnerUpdatedAt: Record<string, number> = {};
      snapshot.docs.forEach((docSnap) => {
        const data = docSnap.data();
        const rawUpdated = data.updatedAtRaw;
        const updatedMs =
          rawUpdated && typeof rawUpdated === "object" && typeof rawUpdated.toMillis === "function"
            ? rawUpdated.toMillis()
            : typeof rawUpdated === "number" && Number.isFinite(rawUpdated)
            ? rawUpdated
            : 0;
        const list: string[] = Array.isArray(data.participants)
          ? data.participants
          : docSnap.id.split("_");
        list.forEach((uid) => {
          if (uid && uid !== myUid) {
            partners.add(uid);
            if (updatedMs > (partnerUpdatedAt[uid] || 0)) {
              partnerUpdatedAt[uid] = updatedMs;
            }
          }
        });
      });
      onPartnersUpdate(Array.from(partners), partnerUpdatedAt);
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
  customMessageId?: string,
  explicitParticipants?: string[]
): Promise<string | null> => {
  try {
    const rawParticipants =
      explicitParticipants && explicitParticipants.length > 0
        ? explicitParticipants
        : chatId.split("_");
    const participants = Array.from(new Set(rawParticipants.filter(Boolean)));
    const chatDocRef = doc(db, CHATS_COLLECTION, chatId);

    const safePreview =
      message.isBurnOnView || message.mediaAttachment?.mode === "view_once"
        ? "Mensaje efímero"
        : message.isPactCard
        ? "Propuesta de encuentro"
        : (message.text ?? "").slice(0, 80);

    // Registrar metadatos del canal padre para que aparezca en la bandeja del destinatario en tiempo real
    try {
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
      );
    } catch (parentErr) {
      console.warn("[VESSEL Chat] Error actualizando canal padre con participants, reintentando metadata:", parentErr);
      try {
        await setDoc(
          chatDocRef,
          sanitizeForFirestore({
            lastSenderId: message.senderId,
            lastMessagePreview: safePreview,
            updatedAtRaw: serverTimestamp(),
          }),
          { merge: true }
        );
      } catch (fallbackErr) {
        console.warn("[VESSEL Chat] Error actualizando metadata del canal padre:", fallbackErr);
      }
    }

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
