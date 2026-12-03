"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
} from "react";
import {
  CreateGroupInput,
  GroupMessage,
  GroupUserPreferences,
  MAX_GROUPS_CREATED_PER_USER,
  MAX_GROUP_DESCRIPTION_LENGTH,
  MAX_GROUP_MESSAGE_LENGTH,
  MAX_GROUP_NAME_LENGTH,
  UpdateGroupInput,
  VesselGroup,
} from "@/types/vessel";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  loadFromStorage,
  saveToStorage,
  loadHeavyCollection,
  scheduleDeferredSave,
  STORAGE_KEYS,
} from "@/lib/storage/localStorageSync";
import { uploadMediaFile, compressImage } from "@/lib/firebase/storageService";
import {
  INITIAL_DISCOVERY_GROUPS,
  INITIAL_GROUP_MESSAGES,
  createCloudGroup,
  fetchGroupById,
  generateGroupInviteCode,
  joinCloudGroup,
  leaveCloudGroup,
  saveCloudGroupPrefs,
  sendCloudGroupMessage,
  subscribeToGroupMessages,
  subscribeToMyGroups,
  subscribeToPublicGroups,
  subscribeToUserGroupPrefs,
  updateCloudGroup,
} from "@/lib/firebase/groupService";
import { useAuth } from "./AuthContext";

const INITIAL_GROUP_PREFS: GroupUserPreferences = {
  mutedGroupIds: {},
  lastReadAtByGroup: {},
};

const isCloudReadyUid = (uid?: string | null): uid is string =>
  Boolean(uid && uid !== "local-user" && uid !== "unauthenticated");

export interface GroupActionResult {
  success: boolean;
  group?: VesselGroup;
  error?: string;
}

export interface GroupsContextType {
  groups: VesselGroup[];
  myGroups: VesselGroup[];
  discoverableGroups: VesselGroup[];
  groupMessages: Record<string, GroupMessage[]>;
  activeGroupId: string | null;
  setActiveGroupId: (groupId: string | null) => void;
  mutedGroupIds: Record<string, boolean>;
  lastReadAtByGroup: Record<string, string>;
  unreadGroupsCount: number;
  createdGroupsCount: number;
  canCreateMoreGroups: boolean;
  isGroupMember: (groupId: string) => boolean;
  isGroupAdmin: (groupId: string) => boolean;
  isGroupMuted: (groupId: string) => boolean;
  isGroupUnread: (groupId: string) => boolean;
  getGroupById: (groupId: string) => VesselGroup | undefined;
  fetchGroupDetail: (groupId: string) => Promise<VesselGroup | null>;
  createGroup: (input: CreateGroupInput) => Promise<GroupActionResult>;
  updateGroup: (
    groupId: string,
    updates: UpdateGroupInput
  ) => Promise<GroupActionResult>;
  joinGroup: (groupId: string, inviteCode?: string) => Promise<GroupActionResult>;
  leaveGroup: (groupId: string) => Promise<GroupActionResult>;
  sendGroupMessage: (groupId: string, text: string) => Promise<boolean>;
  toggleMuteGroup: (groupId: string) => void;
  markGroupAsRead: (groupId: string) => void;
}

const GroupsContext = createContext<GroupsContextType | undefined>(undefined);

function mergeGroupLists(
  existing: VesselGroup[],
  incoming: VesselGroup[]
): VesselGroup[] {
  const byId = new Map<string, VesselGroup>();
  existing.forEach((g) => byId.set(g.id, g));
  incoming.forEach((g) => byId.set(g.id, g));
  return Array.from(byId.values()).sort((a, b) => {
    const timeA = new Date(a.lastMessageAt || a.updatedAt || a.createdAt).getTime();
    const timeB = new Date(b.lastMessageAt || b.updatedAt || b.createdAt).getTime();
    return timeB - timeA;
  });
}

async function resolveCoverImage(
  uid: string,
  file?: File | null,
  fallbackUrl?: string | null
): Promise<string | undefined> {
  if (file) {
    try {
      const uploaded = await uploadMediaFile(uid || "anonymous", "groups", file);
      if (uploaded?.url) return uploaded.url;
    } catch {
      // Fall back to compressed local data URL
    }
    try {
      const compressed = await compressImage(file, 800, 800, 0.78);
      return compressed.dataUrl;
    } catch {
      return fallbackUrl || undefined;
    }
  }
  return fallbackUrl || undefined;
}

export const GroupsProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { currentUserUid, myProfile } = useAuth();
  const effectiveUid = useMemo(
    () => (isCloudReadyUid(currentUserUid) ? currentUserUid : "me"),
    [currentUserUid]
  );

  const [groups, setGroups] = useState<VesselGroup[]>(INITIAL_DISCOVERY_GROUPS);
  const [groupMessages, setGroupMessages] = useState<
    Record<string, GroupMessage[]>
  >(INITIAL_GROUP_MESSAGES);
  const [activeGroupId, setActiveGroupId] = useState<string | null>(null);
  const [prefs, setPrefs] = useState<GroupUserPreferences>(INITIAL_GROUP_PREFS);
  const [isPageVisible, setIsPageVisible] = useState<boolean>(true);

  const groupsRef = useRef(groups);
  useEffect(() => {
    groupsRef.current = groups;
  }, [groups]);

  const prefsRef = useRef(prefs);
  useEffect(() => {
    prefsRef.current = prefs;
  }, [prefs]);

  const prevMsgCountsRef = useRef<Record<string, number>>({});

  // Hydrate local-first state
  useEffect(() => {
    const localGroups = loadFromStorage<VesselGroup[]>(
      STORAGE_KEYS.GROUPS,
      INITIAL_DISCOVERY_GROUPS
    );
    if (Array.isArray(localGroups) && localGroups.length > 0) {
      setGroups(mergeGroupLists(INITIAL_DISCOVERY_GROUPS, localGroups));
    }

    const localMsgs = loadFromStorage<Record<string, GroupMessage[]>>(
      STORAGE_KEYS.GROUP_MESSAGES,
      INITIAL_GROUP_MESSAGES
    );
    if (localMsgs && Object.keys(localMsgs).length > 0) {
      setGroupMessages({ ...INITIAL_GROUP_MESSAGES, ...localMsgs });
    }

    loadHeavyCollection<Record<string, GroupMessage[]>>(
      STORAGE_KEYS.GROUP_MESSAGES,
      INITIAL_GROUP_MESSAGES
    )
      .then((idbMsgs) => {
        if (idbMsgs && Object.keys(idbMsgs).length > 0) {
          setGroupMessages((prev) => ({ ...idbMsgs, ...prev }));
        }
      })
      .catch(() => {});

    const localPrefs = loadFromStorage<GroupUserPreferences>(
      STORAGE_KEYS.GROUP_PREFS,
      INITIAL_GROUP_PREFS
    );
    if (localPrefs) {
      setPrefs({
        mutedGroupIds: localPrefs.mutedGroupIds || {},
        lastReadAtByGroup: localPrefs.lastReadAtByGroup || {},
      });
    }

    const handleDemoSync = () => {
      const refreshedGroups = loadFromStorage<VesselGroup[]>(
        STORAGE_KEYS.GROUPS,
        INITIAL_DISCOVERY_GROUPS
      );
      setGroups(
        !refreshedGroups || refreshedGroups.length === 0
          ? INITIAL_DISCOVERY_GROUPS
          : refreshedGroups
      );
      const refreshedMsgs = loadFromStorage<Record<string, GroupMessage[]>>(
        STORAGE_KEYS.GROUP_MESSAGES,
        INITIAL_GROUP_MESSAGES
      );
      setGroupMessages({ ...INITIAL_GROUP_MESSAGES, ...(refreshedMsgs || {}) });
    };
    window.addEventListener("vessel:demo-sync", handleDemoSync);
    return () => {
      window.removeEventListener("vessel:demo-sync", handleDemoSync);
    };
  }, []);

  // Track visibility to avoid idle background listeners
  useEffect(() => {
    if (typeof document === "undefined") return;
    const onVisibility = () => {
      setIsPageVisible(document.visibilityState !== "hidden");
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  // Subscribe to cloud groups & prefs when authenticated
  useEffect(() => {
    if (!isCloudReadyUid(currentUserUid)) return;

    const unsubMy = subscribeToMyGroups(currentUserUid, (cloudMyGroups) => {
      setGroups((prev) => {
        const next = mergeGroupLists(prev, cloudMyGroups);
        saveToStorage(STORAGE_KEYS.GROUPS, next);
        return next;
      });
    });

    const unsubPublic = subscribeToPublicGroups((cloudPublicGroups) => {
      setGroups((prev) => {
        const next = mergeGroupLists(prev, cloudPublicGroups);
        saveToStorage(STORAGE_KEYS.GROUPS, next);
        return next;
      });
    });

    const unsubPrefs = subscribeToUserGroupPrefs(currentUserUid, (cloudPrefs) => {
      setPrefs((prev) => {
        const merged: GroupUserPreferences = {
          mutedGroupIds: { ...prev.mutedGroupIds, ...cloudPrefs.mutedGroupIds },
          lastReadAtByGroup: {
            ...prev.lastReadAtByGroup,
            ...cloudPrefs.lastReadAtByGroup,
          },
        };
        saveToStorage(STORAGE_KEYS.GROUP_PREFS, merged);
        return merged;
      });
    });

    return () => {
      unsubMy();
      unsubPublic();
      unsubPrefs();
    };
  }, [currentUserUid]);

  const isGroupMember = useCallback(
    (groupId: string) => {
      const target = groupsRef.current.find((g) => g.id === groupId);
      if (!target) return false;
      return (
        target.memberIds.includes(effectiveUid) ||
        target.memberIds.includes("me")
      );
    },
    [effectiveUid]
  );

  // Subscribe to active group messages ONLY while inside that group's room and tab is visible
  useEffect(() => {
    if (!activeGroupId || !isCloudReadyUid(currentUserUid) || !isPageVisible) {
      return;
    }

    const activeGroup = groupsRef.current.find((g) => g.id === activeGroupId);
    const memberNow =
      activeGroup &&
      (activeGroup.memberIds.includes(currentUserUid) ||
        activeGroup.memberIds.includes("me"));
    if (!memberNow) return;

    const unsub = subscribeToGroupMessages(activeGroupId, (cloudMsgs) => {
      const prevCount = prevMsgCountsRef.current[activeGroupId] ?? 0;
      const latest = cloudMsgs[cloudMsgs.length - 1];
      const isMuted = Boolean(prefsRef.current.mutedGroupIds[activeGroupId]);

      if (
        cloudMsgs.length > prevCount &&
        latest &&
        latest.senderId !== currentUserUid &&
        latest.senderId !== "me" &&
        !isMuted
      ) {
        audioEngine.playMessageReceived();
      }
      prevMsgCountsRef.current[activeGroupId] = cloudMsgs.length;

      setGroupMessages((prev) => {
        const existingLocal = prev[activeGroupId];
        const starterMsgs = INITIAL_GROUP_MESSAGES[activeGroupId] || [];

        let resolvedMessages: GroupMessage[];
        if (cloudMsgs.length === 0) {
          resolvedMessages =
            existingLocal && existingLocal.length > 0
              ? existingLocal
              : starterMsgs;
        } else if (starterMsgs.length > 0) {
          const byId = new Map<string, GroupMessage>();
          starterMsgs.forEach((m) => byId.set(m.id, m));
          cloudMsgs.forEach((m) => byId.set(m.id, m));
          resolvedMessages = Array.from(byId.values()).sort((a, b) =>
            (a.createdAt || a.timestamp).localeCompare(
              b.createdAt || b.timestamp
            )
          );
        } else {
          resolvedMessages = cloudMsgs;
        }

        const next = { ...prev, [activeGroupId]: resolvedMessages };
        scheduleDeferredSave(STORAGE_KEYS.GROUP_MESSAGES, next, 120);
        return next;
      });
    });

    return () => unsub();
  }, [activeGroupId, currentUserUid, isPageVisible, groups]);

  const myGroups = useMemo(() => {
    return groups
      .filter(
        (g) => g.memberIds.includes(effectiveUid) || g.memberIds.includes("me")
      )
      .sort((a, b) => {
        const timeA = new Date(a.lastMessageAt || a.updatedAt || a.createdAt).getTime();
        const timeB = new Date(b.lastMessageAt || b.updatedAt || b.createdAt).getTime();
        return timeB - timeA;
      });
  }, [groups, effectiveUid]);

  const discoverableGroups = useMemo(() => {
    return groups
      .filter((g) => g.visibility === "public")
      .sort((a, b) => b.memberCount - a.memberCount);
  }, [groups]);

  const createdGroupsCount = useMemo(
    () =>
      groups.filter(
        (g) => g.createdBy === effectiveUid || g.createdBy === "me"
      ).length,
    [groups, effectiveUid]
  );

  const canCreateMoreGroups = createdGroupsCount < MAX_GROUPS_CREATED_PER_USER;

  const isGroupAdmin = useCallback(
    (groupId: string) => {
      const target = groups.find((g) => g.id === groupId);
      if (!target) return false;
      return (
        target.createdBy === effectiveUid ||
        target.createdBy === "me" ||
        target.adminIds.includes(effectiveUid) ||
        target.adminIds.includes("me")
      );
    },
    [groups, effectiveUid]
  );

  const isGroupMuted = useCallback(
    (groupId: string) => Boolean(prefs.mutedGroupIds[groupId]),
    [prefs.mutedGroupIds]
  );

  const isGroupUnread = useCallback(
    (groupId: string) => {
      const group = groups.find((g) => g.id === groupId);
      if (!group || !group.lastMessageAt) return false;
      if (
        !group.memberIds.includes(effectiveUid) &&
        !group.memberIds.includes("me")
      ) {
        return false;
      }
      if (
        group.lastMessageSenderId === effectiveUid ||
        group.lastMessageSenderId === "me"
      ) {
        return false;
      }
      const lastRead = prefs.lastReadAtByGroup[groupId];
      if (!lastRead) return true;
      return (
        new Date(group.lastMessageAt).getTime() > new Date(lastRead).getTime()
      );
    },
    [groups, effectiveUid, prefs.lastReadAtByGroup]
  );

  const unreadGroupsCount = useMemo(() => {
    return myGroups.reduce((acc, group) => {
      if (prefs.mutedGroupIds[group.id]) return acc;
      return isGroupUnread(group.id) ? acc + 1 : acc;
    }, 0);
  }, [myGroups, prefs.mutedGroupIds, isGroupUnread]);

  const getGroupById = useCallback(
    (groupId: string) => groups.find((g) => g.id === groupId),
    [groups]
  );

  const fetchGroupDetail = useCallback(
    async (groupId: string): Promise<VesselGroup | null> => {
      const local = groupsRef.current.find((g) => g.id === groupId);
      const cloud = await fetchGroupById(groupId);
      if (cloud) {
        setGroups((prev) => {
          const next = mergeGroupLists(prev, [cloud]);
          saveToStorage(STORAGE_KEYS.GROUPS, next);
          return next;
        });
        return cloud;
      }
      return local || null;
    },
    []
  );

  const markGroupAsRead = useCallback(
    (groupId: string) => {
      const now = new Date().toISOString();
      setPrefs((prev) => {
        const next: GroupUserPreferences = {
          ...prev,
          lastReadAtByGroup: {
            ...prev.lastReadAtByGroup,
            [groupId]: now,
          },
        };
        saveToStorage(STORAGE_KEYS.GROUP_PREFS, next);
        return next;
      });
      if (isCloudReadyUid(currentUserUid)) {
        void saveCloudGroupPrefs(currentUserUid, groupId, { lastReadAt: now });
      }
    },
    [currentUserUid]
  );

  const toggleMuteGroup = useCallback(
    (groupId: string) => {
      const nextMuted = !prefsRef.current.mutedGroupIds[groupId];
      setPrefs((prev) => {
        const next: GroupUserPreferences = {
          ...prev,
          mutedGroupIds: {
            ...prev.mutedGroupIds,
            [groupId]: nextMuted,
          },
        };
        saveToStorage(STORAGE_KEYS.GROUP_PREFS, next);
        return next;
      });
      audioEngine.playPulse();
      if (isCloudReadyUid(currentUserUid)) {
        void saveCloudGroupPrefs(currentUserUid, groupId, { muted: nextMuted });
      }
    },
    [currentUserUid]
  );

  const createGroup = useCallback(
    async (input: CreateGroupInput): Promise<GroupActionResult> => {
      const name = input.name.trim().slice(0, MAX_GROUP_NAME_LENGTH);
      const description = input.description
        .trim()
        .slice(0, MAX_GROUP_DESCRIPTION_LENGTH);

      if (!name) {
        return { success: false, error: "Ingresá un nombre para el grupo." };
      }
      if (!description) {
        return {
          success: false,
          error: "Sumá una descripción breve del grupo.",
        };
      }
      const currentCreated = groupsRef.current.filter(
        (g) => g.createdBy === effectiveUid || g.createdBy === "me"
      ).length;
      if (currentCreated >= MAX_GROUPS_CREATED_PER_USER) {
        return {
          success: false,
          error: `Alcanzaste el límite de ${MAX_GROUPS_CREATED_PER_USER} grupos creados.`,
        };
      }

      const now = new Date().toISOString();
      const groupId = `grp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const coverImageUrl = await resolveCoverImage(
        effectiveUid,
        input.coverImageFile,
        input.coverImageUrl
      );

      const cleanRules = (input.rules || [])
        .map((r) => r.trim())
        .filter(Boolean)
        .slice(0, 4);

      const newGroup: VesselGroup = {
        id: groupId,
        name,
        description,
        category: input.category,
        coverImageUrl,
        visibility: input.visibility,
        inviteCode:
          input.visibility === "invite_only"
            ? generateGroupInviteCode()
            : undefined,
        neighborhood: input.neighborhood?.trim() || undefined,
        rules: cleanRules.length > 0 ? cleanRules : undefined,
        createdBy: effectiveUid,
        adminIds: [effectiveUid],
        memberIds: [effectiveUid],
        memberCount: 1,
        createdAt: now,
        updatedAt: now,
      };

      setGroups((prev) => {
        const next = [newGroup, ...prev];
        saveToStorage(STORAGE_KEYS.GROUPS, next);
        return next;
      });

      const welcomeMsg: GroupMessage = {
        id: `gmsg-sys-${Date.now()}`,
        groupId,
        senderId: effectiveUid,
        senderCodename: myProfile.codename || "VESSEL_USER",
        text: `Grupo "${name}" creado. Respeto mutuo y buena vibra.`,
        timestamp: now,
        createdAt: now,
        isSystemEvent: true,
      };

      setGroupMessages((prev) => {
        const next = { ...prev, [groupId]: [welcomeMsg] };
        scheduleDeferredSave(STORAGE_KEYS.GROUP_MESSAGES, next, 50);
        return next;
      });

      markGroupAsRead(groupId);
      audioEngine.playMilestoneConfirm();

      if (isCloudReadyUid(currentUserUid)) {
        await createCloudGroup(newGroup);
      }

      return { success: true, group: newGroup };
    },
    [effectiveUid, myProfile.codename, currentUserUid, markGroupAsRead]
  );

  const updateGroup = useCallback(
    async (
      groupId: string,
      updates: UpdateGroupInput
    ): Promise<GroupActionResult> => {
      const target = groupsRef.current.find((g) => g.id === groupId);
      if (!target) {
        return { success: false, error: "Grupo no encontrado." };
      }

      const canEdit =
        target.createdBy === effectiveUid ||
        target.createdBy === "me" ||
        target.adminIds.includes(effectiveUid) ||
        target.adminIds.includes("me");
      if (!canEdit) {
        return {
          success: false,
          error: "Solo administradores pueden editar este grupo.",
        };
      }

      let nextCoverUrl = target.coverImageUrl;
      if (updates.coverImageFile) {
        nextCoverUrl = await resolveCoverImage(
          effectiveUid,
          updates.coverImageFile,
          target.coverImageUrl
        );
      } else if (updates.coverImageUrl === null) {
        nextCoverUrl = undefined;
      } else if (typeof updates.coverImageUrl === "string") {
        nextCoverUrl = updates.coverImageUrl;
      }

      const nextVisibility = updates.visibility ?? target.visibility;
      const nextInviteCode =
        nextVisibility === "invite_only"
          ? target.inviteCode || generateGroupInviteCode()
          : undefined;

      const updatedGroup: VesselGroup = {
        ...target,
        name:
          updates.name !== undefined
            ? updates.name.trim().slice(0, MAX_GROUP_NAME_LENGTH) || target.name
            : target.name,
        description:
          updates.description !== undefined
            ? updates.description.trim().slice(0, MAX_GROUP_DESCRIPTION_LENGTH)
            : target.description,
        category: updates.category ?? target.category,
        coverImageUrl: nextCoverUrl,
        visibility: nextVisibility,
        inviteCode: nextInviteCode,
        neighborhood:
          updates.neighborhood !== undefined
            ? updates.neighborhood.trim() || undefined
            : target.neighborhood,
        rules:
          updates.rules !== undefined
            ? updates.rules.map((r) => r.trim()).filter(Boolean).slice(0, 4)
            : target.rules,
        updatedAt: new Date().toISOString(),
      };

      setGroups((prev) => {
        const next = prev.map((g) => (g.id === groupId ? updatedGroup : g));
        saveToStorage(STORAGE_KEYS.GROUPS, next);
        return next;
      });

      if (isCloudReadyUid(currentUserUid)) {
        await updateCloudGroup(groupId, {
          name: updatedGroup.name,
          description: updatedGroup.description,
          category: updatedGroup.category,
          coverImageUrl: updatedGroup.coverImageUrl,
          visibility: updatedGroup.visibility,
          inviteCode: updatedGroup.inviteCode,
          neighborhood: updatedGroup.neighborhood,
          rules: updatedGroup.rules,
        });
      }

      return { success: true, group: updatedGroup };
    },
    [effectiveUid, currentUserUid]
  );

  const joinGroup = useCallback(
    async (
      groupId: string,
      inviteCode?: string
    ): Promise<GroupActionResult> => {
      let target = groupsRef.current.find((g) => g.id === groupId);
      if (!target) {
        const fetched = await fetchGroupDetail(groupId);
        if (fetched) target = fetched;
      }
      if (!target) {
        return { success: false, error: "Grupo no encontrado." };
      }

      if (
        target.memberIds.includes(effectiveUid) ||
        target.memberIds.includes("me")
      ) {
        return { success: true, group: target };
      }

      if (target.visibility === "invite_only" && target.inviteCode) {
        const supplied = (inviteCode || "").trim().toUpperCase();
        if (supplied !== target.inviteCode.toUpperCase()) {
          return {
            success: false,
            error: "Código de invitación inválido para este grupo privado.",
          };
        }
      }

      const nextMembers = Array.from(new Set([...target.memberIds, effectiveUid]));
      const updated: VesselGroup = {
        ...target,
        memberIds: nextMembers,
        memberCount: nextMembers.length,
        updatedAt: new Date().toISOString(),
      };

      setGroups((prev) => {
        const exists = prev.some((g) => g.id === groupId);
        const next = exists
          ? prev.map((g) => (g.id === groupId ? updated : g))
          : [updated, ...prev];
        saveToStorage(STORAGE_KEYS.GROUPS, next);
        return next;
      });

      markGroupAsRead(groupId);
      audioEngine.playMilestoneConfirm();

      if (isCloudReadyUid(currentUserUid)) {
        await joinCloudGroup(groupId, currentUserUid);
      }

      return { success: true, group: updated };
    },
    [effectiveUid, currentUserUid, fetchGroupDetail, markGroupAsRead]
  );

  const leaveGroup = useCallback(
    async (groupId: string): Promise<GroupActionResult> => {
      const target = groupsRef.current.find((g) => g.id === groupId);
      if (!target) {
        return { success: false, error: "Grupo no encontrado." };
      }

      const nextMembers = target.memberIds.filter(
        (id) => id !== effectiveUid && id !== "me"
      );
      const updated: VesselGroup = {
        ...target,
        memberIds: nextMembers,
        memberCount: nextMembers.length,
        updatedAt: new Date().toISOString(),
      };

      setGroups((prev) => {
        const next = prev.map((g) => (g.id === groupId ? updated : g));
        saveToStorage(STORAGE_KEYS.GROUPS, next);
        return next;
      });

      audioEngine.playStateSwitch("dormant");

      if (isCloudReadyUid(currentUserUid)) {
        await leaveCloudGroup(groupId, currentUserUid);
      }

      return { success: true, group: updated };
    },
    [effectiveUid, currentUserUid]
  );

  const sendGroupMessage = useCallback(
    async (groupId: string, text: string): Promise<boolean> => {
      const trimmed = text.trim();
      if (!trimmed || trimmed.length > MAX_GROUP_MESSAGE_LENGTH) {
        return false;
      }

      const target = groupsRef.current.find((g) => g.id === groupId);
      if (
        !target ||
        (!target.memberIds.includes(effectiveUid) &&
          !target.memberIds.includes("me"))
      ) {
        return false;
      }

      const now = new Date().toISOString();
      const msgId = `gmsg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const senderCodename = myProfile.codename || "VESSEL_USER";

      const newMsg: GroupMessage = {
        id: msgId,
        groupId,
        senderId: effectiveUid,
        senderCodename,
        senderAvatarUrl: myProfile.avatarUrl,
        senderIsFogMode: Boolean(myProfile.isFogMode),
        text: trimmed,
        timestamp: now,
        createdAt: now,
      };

      setGroupMessages((prev) => {
        const existing = prev[groupId] || [];
        const next = { ...prev, [groupId]: [...existing, newMsg] };
        scheduleDeferredSave(STORAGE_KEYS.GROUP_MESSAGES, next, 50);
        return next;
      });

      setGroups((prev) => {
        const next = prev.map((g) =>
          g.id === groupId
            ? {
                ...g,
                lastMessagePreview: trimmed.slice(0, 90),
                lastMessageSenderId: effectiveUid,
                lastMessageSenderName: senderCodename,
                lastMessageAt: now,
                updatedAt: now,
              }
            : g
        );
        saveToStorage(STORAGE_KEYS.GROUPS, next);
        return next;
      });

      markGroupAsRead(groupId);
      audioEngine.playMessageSent();

      if (isCloudReadyUid(currentUserUid)) {
        await sendCloudGroupMessage(groupId, newMsg, msgId);
      }

      return true;
    },
    [
      effectiveUid,
      myProfile.codename,
      myProfile.avatarUrl,
      myProfile.isFogMode,
      currentUserUid,
      markGroupAsRead,
    ]
  );

  const value = useMemo<GroupsContextType>(
    () => ({
      groups,
      myGroups,
      discoverableGroups,
      groupMessages,
      activeGroupId,
      setActiveGroupId,
      mutedGroupIds: prefs.mutedGroupIds,
      lastReadAtByGroup: prefs.lastReadAtByGroup,
      unreadGroupsCount,
      createdGroupsCount,
      canCreateMoreGroups,
      isGroupMember,
      isGroupAdmin,
      isGroupMuted,
      isGroupUnread,
      getGroupById,
      fetchGroupDetail,
      createGroup,
      updateGroup,
      joinGroup,
      leaveGroup,
      sendGroupMessage,
      toggleMuteGroup,
      markGroupAsRead,
    }),
    [
      groups,
      myGroups,
      discoverableGroups,
      groupMessages,
      activeGroupId,
      prefs.mutedGroupIds,
      prefs.lastReadAtByGroup,
      unreadGroupsCount,
      createdGroupsCount,
      canCreateMoreGroups,
      isGroupMember,
      isGroupAdmin,
      isGroupMuted,
      isGroupUnread,
      getGroupById,
      fetchGroupDetail,
      createGroup,
      updateGroup,
      joinGroup,
      leaveGroup,
      sendGroupMessage,
      toggleMuteGroup,
      markGroupAsRead,
    ]
  );

  return (
    <GroupsContext.Provider value={value}>{children}</GroupsContext.Provider>
  );
};

export const useGroups = (): GroupsContextType => {
  const ctx = useContext(GroupsContext);
  if (!ctx) {
    throw new Error("useGroups must be used within a GroupsProvider");
  }
  return ctx;
};

export const useGroupsOptional = (): GroupsContextType | undefined => {
  return useContext(GroupsContext);
};
