"use client";

import {
  collection,
  doc,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  runTransaction,
  Unsubscribe,
} from "firebase/firestore";
import { db } from "./config";
import { sanitizeForFirestore } from "./firestoreSanitizer";
import {
  GroupCategory,
  GroupMessage,
  GroupVisibility,
  MAX_GROUP_DESCRIPTION_LENGTH,
  MAX_GROUP_MESSAGE_LENGTH,
  MAX_GROUP_NAME_LENGTH,
  VesselGroup,
} from "@/types/vessel";

export const GROUPS_COLLECTION = "vessel_groups";

const isCloudReadyUid = (uid?: string | null): uid is string =>
  Boolean(uid && uid !== "local-user" && uid !== "unauthenticated");

const nowIso = () => new Date().toISOString();

export const INITIAL_DISCOVERY_GROUPS: VesselGroup[] = [
  {
    id: "grp-techno-under",
    name: "Afters & Techno",
    description:
      "Previa, info de cabinas, horarios de cierre y punto de encuentro para salidas de electrónica.",
    category: "nightlife",
    visibility: "public",
    neighborhood: "Centro / Palermo",
    rules: ["Respeto mutuo", "Cero spam"],
    createdBy: "vessel-01",
    adminIds: ["vessel-01"],
    memberIds: ["vessel-01", "vessel-02", "vessel-03"],
    memberCount: 3,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
    lastMessagePreview: "Esta noche arrancamos previa tipo 23:30, ¿quién anda por la zona?",
    lastMessageSenderId: "vessel-01",
    lastMessageSenderName: "KLAUS_030",
    lastMessageAt: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
  },
  {
    id: "grp-gym-training",
    name: "Gym & Entreno",
    description:
      "Partners para entrenar fierros, running o natación en horarios flexibles.",
    category: "fitness",
    visibility: "public",
    neighborhood: "Macrocentro",
    rules: ["Buena onda", "Cuidado e higiene"],
    createdBy: "vessel-03",
    adminIds: ["vessel-03"],
    memberIds: ["vessel-01", "vessel-03"],
    memberCount: 2,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
    lastMessagePreview: "¿Alguien mete rutina de espalda hoy a la tarde?",
    lastMessageSenderId: "vessel-03",
    lastMessageSenderName: "VOID_99",
    lastMessageAt: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
  },
  {
    id: "grp-social-birras",
    name: "Birras & Vermú",
    description:
      "Grupo abierto para cortar la semana, conocer gente real cara a cara y armar mesa.",
    category: "social",
    visibility: "public",
    neighborhood: "Banda Norte / Centro",
    rules: ["Sin ghosteo", "Respeto mutuo"],
    createdBy: "vessel-02",
    adminIds: ["vessel-02"],
    memberIds: ["vessel-02", "vessel-01"],
    memberCount: 2,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    lastMessagePreview: "Mesa afuera en el bar de la esquina, caigan tranqui.",
    lastMessageSenderId: "vessel-02",
    lastMessageSenderName: "RECEPTOR_X",
    lastMessageAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
  },
  {
    id: "grp-salud-prep",
    name: "Salud Sexual & PrEP",
    description:
      "Data verificada sobre centros de testeo rápido, PrEP, Doxy-PEP y cuidado comunitario.",
    category: "wellness",
    visibility: "public",
    rules: ["Confidencialidad", "Info verificada"],
    createdBy: "vessel-01",
    adminIds: ["vessel-01"],
    memberIds: ["vessel-01", "vessel-02"],
    memberCount: 2,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 96).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
    lastMessagePreview: "Dejo el link oficial del mapa de centros gratuitos: https://www.argentina.gob.ar/salud",
    lastMessageSenderId: "vessel-01",
    lastMessageSenderName: "KLAUS_030",
    lastMessageAt: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
  },
];

export const INITIAL_GROUP_MESSAGES: Record<string, GroupMessage[]> = {
  "grp-techno-under": [
    {
      id: "gmsg-techno-1",
      groupId: "grp-techno-under",
      senderId: "vessel-02",
      senderCodename: "RECEPTOR_X",
      text: "Bienvenidos a la sala. Si tienen data de lineup o sets compartan el link por acá.",
      timestamp: new Date(Date.now() - 1000 * 60 * 80).toISOString(),
      createdAt: new Date(Date.now() - 1000 * 60 * 80).toISOString(),
    },
    {
      id: "gmsg-techno-2",
      groupId: "grp-techno-under",
      senderId: "vessel-01",
      senderCodename: "KLAUS_030",
      text: "Esta noche arrancamos previa tipo 23:30, ¿quién anda por la zona?",
      timestamp: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
      createdAt: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
    },
  ],
  "grp-gym-training": [
    {
      id: "gmsg-gym-1",
      groupId: "grp-gym-training",
      senderId: "vessel-01",
      senderCodename: "KLAUS_030",
      text: "Acabo de arrancar en sede Centro, si alguien entrena por la tarde avise.",
      timestamp: new Date(Date.now() - 1000 * 60 * 140).toISOString(),
      createdAt: new Date(Date.now() - 1000 * 60 * 140).toISOString(),
    },
    {
      id: "gmsg-gym-2",
      groupId: "grp-gym-training",
      senderId: "vessel-03",
      senderCodename: "VOID_99",
      text: "¿Alguien mete rutina de espalda hoy a la tarde?",
      timestamp: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
      createdAt: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
    },
  ],
  "grp-social-birras": [
    {
      id: "gmsg-birras-1",
      groupId: "grp-social-birras",
      senderId: "vessel-01",
      senderCodename: "KLAUS_030",
      text: "Sale vermú tranqui después de las 20hs por el centro.",
      timestamp: new Date(Date.now() - 1000 * 60 * 160).toISOString(),
      createdAt: new Date(Date.now() - 1000 * 60 * 160).toISOString(),
    },
    {
      id: "gmsg-birras-2",
      groupId: "grp-social-birras",
      senderId: "vessel-02",
      senderCodename: "RECEPTOR_X",
      text: "Mesa afuera en el bar de la esquina, caigan tranqui.",
      timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
      createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    },
  ],
  "grp-salud-prep": [
    {
      id: "gmsg-prep-1",
      groupId: "grp-salud-prep",
      senderId: "vessel-02",
      senderCodename: "RECEPTOR_X",
      text: "Si alguien necesita info de horarios de testeo rápido en hospitales públicos, pregunte acá.",
      timestamp: new Date(Date.now() - 1000 * 60 * 300).toISOString(),
      createdAt: new Date(Date.now() - 1000 * 60 * 300).toISOString(),
    },
    {
      id: "gmsg-prep-2",
      groupId: "grp-salud-prep",
      senderId: "vessel-01",
      senderCodename: "KLAUS_030",
      text: "Dejo el link oficial del mapa de centros gratuitos: https://www.argentina.gob.ar/salud",
      timestamp: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
      createdAt: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
    },
  ],
};

function mapDocToGroup(docId: string, data: Record<string, unknown>): VesselGroup {
  const memberIds = Array.isArray(data.memberIds)
    ? data.memberIds.filter((id): id is string => typeof id === "string")
    : [];
  const adminIds = Array.isArray(data.adminIds)
    ? data.adminIds.filter((id): id is string => typeof id === "string")
    : [];

  return {
    id: docId,
    name: typeof data.name === "string" ? data.name : "Grupo",
    description: typeof data.description === "string" ? data.description : "",
    category: (data.category as GroupCategory) || "social",
    coverImageUrl:
      typeof data.coverImageUrl === "string" ? data.coverImageUrl : undefined,
    visibility:
      data.visibility === "invite_only"
        ? ("invite_only" as GroupVisibility)
        : "public",
    inviteCode: typeof data.inviteCode === "string" ? data.inviteCode : undefined,
    neighborhood:
      typeof data.neighborhood === "string" ? data.neighborhood : undefined,
    rules: Array.isArray(data.rules)
      ? data.rules.filter((r): r is string => typeof r === "string")
      : undefined,
    createdBy: typeof data.createdBy === "string" ? data.createdBy : "",
    adminIds,
    memberIds,
    memberCount:
      typeof data.memberCount === "number" ? data.memberCount : memberIds.length,
    createdAt:
      typeof data.createdAt === "string" ? data.createdAt : nowIso(),
    updatedAt:
      typeof data.updatedAt === "string" ? data.updatedAt : nowIso(),
    lastMessagePreview:
      typeof data.lastMessagePreview === "string"
        ? data.lastMessagePreview
        : undefined,
    lastMessageSenderId:
      typeof data.lastMessageSenderId === "string"
        ? data.lastMessageSenderId
        : undefined,
    lastMessageSenderName:
      typeof data.lastMessageSenderName === "string"
        ? data.lastMessageSenderName
        : undefined,
    lastMessageAt:
      typeof data.lastMessageAt === "string" ? data.lastMessageAt : undefined,
  };
}

/**
 * Generates a short uppercase alphanumeric invite code for invite-only groups.
 */
export function generateGroupInviteCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

/**
 * Subscribes to groups where the current user is a member.
 */
export function subscribeToMyGroups(
  myUid: string,
  onUpdate: (groups: VesselGroup[]) => void
): Unsubscribe {
  if (!db || !isCloudReadyUid(myUid)) {
    return () => {};
  }

  const q = query(
    collection(db, GROUPS_COLLECTION),
    where("memberIds", "array-contains", myUid),
    limit(50)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) =>
        mapDocToGroup(d.id, d.data() as Record<string, unknown>)
      );
      onUpdate(list);
    },
    (err) => {
      console.warn("[VESSEL Groups] Error listening to my groups:", err);
    }
  );
}

/**
 * Subscribes to public groups for discovery/exploration.
 */
export function subscribeToPublicGroups(
  onUpdate: (groups: VesselGroup[]) => void
): Unsubscribe {
  if (!db) {
    return () => {};
  }

  const q = query(
    collection(db, GROUPS_COLLECTION),
    where("visibility", "==", "public"),
    limit(60)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) =>
        mapDocToGroup(d.id, d.data() as Record<string, unknown>)
      );
      onUpdate(list);
    },
    (err) => {
      console.warn("[VESSEL Groups] Error listening to public groups:", err);
    }
  );
}

/**
 * Fetches a single group document by ID (useful for deep links / invite-only previews).
 */
export async function fetchGroupById(groupId: string): Promise<VesselGroup | null> {
  if (!db || !groupId) return null;
  try {
    const snap = await getDoc(doc(db, GROUPS_COLLECTION, groupId));
    if (!snap.exists()) return null;
    return mapDocToGroup(snap.id, snap.data() as Record<string, unknown>);
  } catch (err) {
    console.warn("[VESSEL Groups] Error fetching group by ID:", err);
    return null;
  }
}

/**
 * Subscribes in real time to messages of the currently open group room.
 */
export function subscribeToGroupMessages(
  groupId: string,
  onUpdate: (messages: GroupMessage[]) => void
): Unsubscribe {
  if (!db || !groupId) {
    return () => {};
  }

  const messagesRef = collection(db, GROUPS_COLLECTION, groupId, "messages");
  const q = query(messagesRef, orderBy("createdAt", "asc"), limit(100));

  return onSnapshot(
    q,
    (snapshot) => {
      const messages: GroupMessage[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        const createdAt =
          typeof data.createdAt === "string" ? data.createdAt : nowIso();
        return {
          id: docSnap.id,
          groupId,
          senderId: typeof data.senderId === "string" ? data.senderId : "",
          senderCodename:
            typeof data.senderCodename === "string"
              ? data.senderCodename
              : "Usuario",
          senderAvatarUrl:
            typeof data.senderAvatarUrl === "string"
              ? data.senderAvatarUrl
              : undefined,
          senderIsFogMode: Boolean(data.senderIsFogMode),
          text: typeof data.text === "string" ? data.text : "",
          timestamp:
            typeof data.timestamp === "string" ? data.timestamp : createdAt,
          createdAt,
          isSystemEvent: Boolean(data.isSystemEvent),
        };
      });
      onUpdate(messages);
    },
    (err) => {
      console.warn("[VESSEL Groups] Error listening to group messages:", err);
    }
  );
}

/**
 * Creates a new group document in Firestore.
 */
export async function createCloudGroup(group: VesselGroup): Promise<boolean> {
  if (!db || !isCloudReadyUid(group.createdBy)) return false;

  try {
    const groupRef = doc(db, GROUPS_COLLECTION, group.id);
    const payload = sanitizeForFirestore({
      ...group,
      name: group.name.slice(0, MAX_GROUP_NAME_LENGTH),
      description: group.description.slice(0, MAX_GROUP_DESCRIPTION_LENGTH),
      createdAtRaw: serverTimestamp(),
      updatedAtRaw: serverTimestamp(),
    });
    await setDoc(groupRef, payload);
    return true;
  } catch (err) {
    console.warn("[VESSEL Groups] Error creating cloud group:", err);
    return false;
  }
}

/**
 * Updates metadata of an existing group (admins only).
 */
export async function updateCloudGroup(
  groupId: string,
  updates: Partial<VesselGroup>
): Promise<boolean> {
  if (!db || !groupId) return false;

  try {
    const groupRef = doc(db, GROUPS_COLLECTION, groupId);
    const sanitized = sanitizeForFirestore({
      ...updates,
      updatedAt: nowIso(),
      updatedAtRaw: serverTimestamp(),
    });
    await updateDoc(groupRef, sanitized);
    return true;
  } catch (err) {
    console.warn("[VESSEL Groups] Error updating cloud group:", err);
    return false;
  }
}

/**
 * Deletes a group document (admins/creator only).
 */
export async function deleteCloudGroup(groupId: string): Promise<boolean> {
  if (!db || !groupId) return false;
  try {
    await deleteDoc(doc(db, GROUPS_COLLECTION, groupId));
    return true;
  } catch (err) {
    console.warn("[VESSEL Groups] Error deleting cloud group:", err);
    return false;
  }
}

/**
 * Transactionally adds the current user to a group's memberIds and increments memberCount.
 */
export async function joinCloudGroup(
  groupId: string,
  uid: string
): Promise<boolean> {
  if (!db || !groupId || !isCloudReadyUid(uid)) return false;

  try {
    const groupRef = doc(db, GROUPS_COLLECTION, groupId);
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(groupRef);
      if (!snap.exists()) return;
      const data = snap.data();
      const existing: string[] = Array.isArray(data.memberIds)
        ? data.memberIds
        : [];
      if (existing.includes(uid)) return;
      const nextMembers = [...existing, uid];
      tx.update(groupRef, {
        memberIds: nextMembers,
        memberCount: nextMembers.length,
        updatedAt: nowIso(),
      });
    });
    return true;
  } catch (err) {
    console.warn("[VESSEL Groups] Error joining cloud group:", err);
    return false;
  }
}

/**
 * Transactionally removes the current user from a group's memberIds and decrements memberCount.
 */
export async function leaveCloudGroup(
  groupId: string,
  uid: string
): Promise<boolean> {
  if (!db || !groupId || !isCloudReadyUid(uid)) return false;

  try {
    const groupRef = doc(db, GROUPS_COLLECTION, groupId);
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(groupRef);
      if (!snap.exists()) return;
      const data = snap.data();
      const existing: string[] = Array.isArray(data.memberIds)
        ? data.memberIds
        : [];
      if (!existing.includes(uid)) return;
      const nextMembers = existing.filter((id) => id !== uid);
      tx.update(groupRef, {
        memberIds: nextMembers,
        memberCount: nextMembers.length,
        updatedAt: nowIso(),
      });
    });
    return true;
  } catch (err) {
    console.warn("[VESSEL Groups] Error leaving cloud group:", err);
    return false;
  }
}

/**
 * Sends a text-only (with clickable URLs) message to a group and updates the parent preview.
 */
export async function sendCloudGroupMessage(
  groupId: string,
  message: Omit<GroupMessage, "id">,
  customMessageId?: string
): Promise<string | null> {
  if (!db || !groupId || !isCloudReadyUid(message.senderId)) return null;

  const trimmedText = message.text.trim().slice(0, MAX_GROUP_MESSAGE_LENGTH);
  if (!trimmedText) return null;

  try {
    const payload = sanitizeForFirestore({
      groupId,
      senderId: message.senderId,
      senderCodename: message.senderCodename,
      senderAvatarUrl: message.senderAvatarUrl,
      senderIsFogMode: Boolean(message.senderIsFogMode),
      text: trimmedText,
      timestamp: message.timestamp,
      createdAt: message.createdAt,
      isSystemEvent: Boolean(message.isSystemEvent),
      timestampRaw: serverTimestamp(),
    });

    let msgId: string;
    if (customMessageId) {
      const msgRef = doc(db, GROUPS_COLLECTION, groupId, "messages", customMessageId);
      await setDoc(msgRef, payload, { merge: true });
      msgId = customMessageId;
    } else {
      const msgsRef = collection(db, GROUPS_COLLECTION, groupId, "messages");
      const docRef = await addDoc(msgsRef, payload);
      msgId = docRef.id;
    }

    const groupRef = doc(db, GROUPS_COLLECTION, groupId);
    await updateDoc(
      groupRef,
      sanitizeForFirestore({
        lastMessagePreview: trimmedText.slice(0, 90),
        lastMessageSenderId: message.senderId,
        lastMessageSenderName: message.senderCodename,
        lastMessageAt: message.createdAt,
        updatedAt: message.createdAt,
      })
    ).catch(() => {});

    return msgId;
  } catch (err) {
    console.warn("[VESSEL Groups] Error sending cloud group message:", err);
    return null;
  }
}

/**
 * Saves per-group user preferences (muted state, lastReadAt) under vessel_users/{uid}/group_prefs/{groupId}.
 */
export async function saveCloudGroupPrefs(
  uid: string,
  groupId: string,
  prefs: { muted?: boolean; lastReadAt?: string }
): Promise<boolean> {
  if (!db || !isCloudReadyUid(uid) || !groupId) return false;

  try {
    const prefRef = doc(db, "vessel_users", uid, "group_prefs", groupId);
    await setDoc(
      prefRef,
      sanitizeForFirestore({
        groupId,
        ...prefs,
        updatedAt: nowIso(),
      }),
      { merge: true }
    );
    return true;
  } catch (err) {
    console.warn("[VESSEL Groups] Error saving group prefs:", err);
    return false;
  }
}

/**
 * Subscribes to all per-group preferences (muted, lastReadAt) for the current user.
 */
export function subscribeToUserGroupPrefs(
  uid: string,
  onUpdate: (prefs: {
    mutedGroupIds: Record<string, boolean>;
    lastReadAtByGroup: Record<string, string>;
  }) => void
): Unsubscribe {
  if (!db || !isCloudReadyUid(uid)) {
    return () => {};
  }

  const prefsRef = query(collection(db, "vessel_users", uid, "group_prefs"), limit(100));
  return onSnapshot(
    prefsRef,
    (snapshot) => {
      const mutedGroupIds: Record<string, boolean> = {};
      const lastReadAtByGroup: Record<string, string> = {};

      snapshot.docs.forEach((docSnap) => {
        const data = docSnap.data();
        const gid = docSnap.id;
        if (typeof data.muted === "boolean") {
          mutedGroupIds[gid] = data.muted;
        }
        if (typeof data.lastReadAt === "string") {
          lastReadAtByGroup[gid] = data.lastReadAt;
        }
      });

      onUpdate({ mutedGroupIds, lastReadAtByGroup });
    },
    (err) => {
      console.warn("[VESSEL Groups] Error listening to group prefs:", err);
    }
  );
}
