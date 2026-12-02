"use client";

import React, { createContext, useContext, useState, useEffect, useMemo, useCallback, useRef } from "react";
import {
  ChatMessage,
  ChatMediaAttachment,
  UserBoundarySetting,
  VesselProfile,
  EncounterPact,
  SavedQuickReply,
} from "@/types/vessel";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  subscribeToChatMessages,
  subscribeToUserActiveChats,
  sendCloudMessage,
  burnCloudMessage,
  purgeLegacyEphemeralMessagesInChat,
  revokeCloudSharedAlbum,
  syncBoundarySetting,
  deleteBoundarySetting,
  markCloudMessagesAsRead,
  deleteCloudMessage,
  fetchUserSavedReplies,
  syncUserSavedReplies,
} from "@/lib/firebase/chatService";
import { FREE_TIER_LIMITS, canUnsendMessage } from "@/lib/business/freeTierLimits";
import {
  loadFromStorage,
  saveToStorage,
  scheduleDeferredSave,
  loadHeavyCollection,
  STORAGE_KEYS,
} from "@/lib/storage/localStorageSync";
import { BOUNDARY_PROTOCOLS_CATALOG } from "@/data/energyCatalog";
import { fetchPublicProfileById } from "@/lib/firebase/profileService";
import { isGhostOrMockProfileId } from "@/lib/firebase/matrixService";
import { formatLocalizedDate, formatLocalizedTime } from "@/lib/i18n";
import { useAuth } from "./AuthContext";
import { useOptionalI18n } from "./I18nContext";
import { useSettingsOptional } from "./SettingsContext";

const INITIAL_MESSAGES: Record<string, ChatMessage[]> = {
  "vessel-01": [
    {
      id: "msg-klaus-1",
      senderId: "vessel-01",
      text: "Tremenda la química de anoche en Saavedra. La pasé de diez.",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 36).toISOString(),
      isRead: true,
      deliveryStatus: "read",
    },
    {
      id: "msg-klaus-2",
      senderId: "me",
      text: "Totalmente! Todo de primera, respetamos los límites y fluyó genial. Me alegro que coincidamos en el Círculo.",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 34).toISOString(),
      isRead: true,
      deliveryStatus: "read",
    },
    {
      id: "msg-klaus-3",
      senderId: "vessel-01",
      text: "De una, quedamos en contacto directo por acá. Cuando pinte repetir me pegás un toque ⚡",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 20).toISOString(),
      isRead: true,
      deliveryStatus: "read",
    },
  ],
  "vessel-02": [
    {
      id: "msg-receptor-1",
      senderId: "vessel-02",
      text: "Buenas! Qué buena charla post encuentro. Me encantó la vibra de anoche.",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 70).toISOString(),
      isRead: true,
      deliveryStatus: "read",
    },
    {
      id: "msg-receptor-2",
      senderId: "me",
      text: "Lo mismo digo! Quedamos como amigos para salir a algún after de techno.",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 68).toISOString(),
      isRead: true,
      deliveryStatus: "read",
    },
  ],
  "vessel-03": [
    {
      id: "msg-void-1",
      senderId: "vessel-03",
      text: "Sesión impecable en Alberdi. Código de honor y respeto mutuo. Repetimos fijo.",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
      isRead: true,
      deliveryStatus: "read",
    },
    {
      id: "msg-void-2",
      senderId: "me",
      text: "Un lujo el espacio y el sonido ambiente. Quedamos en el Círculo.",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 46).toISOString(),
      isRead: true,
      deliveryStatus: "read",
    },
  ],
};
const INITIAL_BOUNDARIES: Record<string, UserBoundarySetting> = {};

const persistChatMessages = (next: Record<string, ChatMessage[]>) => {
  scheduleDeferredSave(STORAGE_KEYS.CHAT_MESSAGES, next, 100);
};

const isExpiredTimedMedia = (msg: ChatMessage): boolean => {
  if (
    msg.mediaAttachment?.mode === "timed_expiry" &&
    msg.mediaAttachment.expiresAt
  ) {
    const expMs = Date.parse(msg.mediaAttachment.expiresAt);
    return !Number.isNaN(expMs) && expMs <= Date.now();
  }
  return false;
};

const getMessageChronologicalMs = (msg: ChatMessage): number => {
  if (msg.createdAt) {
    const parsed = Date.parse(msg.createdAt);
    if (!Number.isNaN(parsed)) return parsed;
  }
  if (msg.timestamp) {
    const parsed = Date.parse(msg.timestamp);
    if (!Number.isNaN(parsed)) return parsed;
  }
  const match = msg.id?.match(/(?:^|-)(\d{13})(?:$|-)/);
  if (match) {
    const ms = Number(match[1]);
    if (Number.isFinite(ms)) return ms;
  }
  return 0;
};

const sortMessagesChronologically = (list: ChatMessage[]): ChatMessage[] => {
  if (list.length <= 1) return list;
  return list
    .map((msg, idx) => ({ msg, idx, ms: getMessageChronologicalMs(msg) }))
    .sort((a, b) => {
      if (a.ms > 0 && b.ms > 0 && a.ms !== b.ms) {
        return a.ms - b.ms;
      }
      return a.idx - b.idx;
    })
    .map((entry) => entry.msg);
};

const CLEANUP_EPHEMERAL_STORAGE_FLAG = "vessel_cleanup_ephemeral_pacts_v2";

const stripLegacyEphemeralMessages = (
  source: Record<string, ChatMessage[]>
): Record<string, ChatMessage[]> => {
  const cleaned: Record<string, ChatMessage[]> = {};
  for (const [partnerId, thread] of Object.entries(source || {})) {
    if (!Array.isArray(thread)) continue;
    cleaned[partnerId] = thread.filter((m) => {
      const mode = m.mediaAttachment?.mode;
      return !(
        m.isBurnOnView ||
        m.isBurned ||
        (m as unknown as Record<string, unknown>).isRendezvousPin ||
        mode === "view_once" ||
        mode === "timed_expiry"
      );
    });
  }
  return cleaned;
};

export const MAX_SAVED_REPLIES = FREE_TIER_LIMITS.maxFreeSavedReplies;
export const MAX_UNLIMITED_SAVED_REPLIES = FREE_TIER_LIMITS.maxUnlimitedSavedReplies;

export interface SavedReplyMutationResult {
  ok: boolean;
  reason?: "empty" | "limit" | "duplicate";
}

export interface UnsendMessageResult {
  ok: boolean;
  reason?: "not_unlimited" | "expired" | "not_owner" | "not_found";
}

export interface ChatContextType {
  chatMessages: Record<string, ChatMessage[]>;
  chatLastActivityAt?: Record<string, number>;
  unreadMessagesCount: number;
  activeChatProfileId: string | null;
  setActiveChatProfileId: (id: string | null) => void;
  markMessagesAsRead: (profileId: string) => void;
  savedReplies: SavedQuickReply[];
  maxSavedReplies: number;
  addSavedReply: (
    text: string,
    attachedAlbum?: { id: string; title: string } | null
  ) => SavedReplyMutationResult;
  removeSavedReply: (id: string) => void;
  unsendChatMessage: (profileId: string, messageId: string) => UnsendMessageResult;
  sendChatMessage: (profileId: string, text: string, isBurnOnView?: boolean, burnDurationSeconds?: number) => void;
  retryChatMessage: (profileId: string, messageId: string) => void;
  sendVoiceMessage: (profileId: string, audioDataUri: string, durationSeconds: number, waveform: number[], isBurnOnView?: boolean) => void;
  sendMediaChatMessage: (profileId: string, media: ChatMediaAttachment, text?: string) => void;
  sendKindClosureMessage: (profileId: string, messageText: string) => void;
  sendPactMessage: (profileId: string, pact: EncounterPact) => void;
  sendTestimonialPromptMessage: (profileId: string, partnerCodename: string) => void;
  burnMessage: (profileId: string, messageId: string) => void;
  burnMediaMessage: (profileId: string, messageId: string) => void;
  markMediaMessageAsViewed: (profileId: string, messageId: string) => void;
  revokeAlbumAccessInChat: (targetProfileId: string, albumId: string, messageId?: string) => void;
  unrevokeAlbumAccessInChat: (targetProfileId: string, albumId: string, messageId?: string) => void;
  revokeAlbumAccessGlobally: (albumId: string) => void;
  getSharedChatIdsForAlbum: (albumId: string) => string[];
  clearChatHistory: (profileId: string) => void;
  chatRetentionMode: "ephemeral" | "persistent";
  perChatRetention: Record<string, "ephemeral" | "persistent">;
  getChatRetentionForProfile: (profileId: string) => "ephemeral" | "persistent";
  toggleChatRetention: (profileId?: string) => void;
  boundaries: Record<string, UserBoundarySetting>;
  applyBoundaryProtocol: (targetProfileId: string, setting: Partial<UserBoundarySetting>) => void;
  removeBoundaryProtocol: (targetProfileId: string) => void;
  getBoundaryForProfile: (targetProfileId: string) => UserBoundarySetting | null;
  isBoundaryModalOpen: boolean;
  boundaryModalTargetProfileId: string | null;
  openBoundaryModal: (profileId: string) => void;
  closeBoundaryModal: () => void;
  isSendMediaModalOpen: boolean;
  openSendMediaModal: () => void;
  closeSendMediaModal: () => void;
  activeMediaViewerAttachment: ChatMediaAttachment | null;
  openMediaViewer: (media: ChatMediaAttachment) => void;
  closeMediaViewer: () => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

interface ChatProviderProps {
  children: React.ReactNode;
  onRevokeVault?: (targetProfileId: string) => void;
  onRespectBoost?: () => void;
}

export const ChatProvider: React.FC<ChatProviderProps> = ({
  children,
  onRevokeVault,
  onRespectBoost,
}) => {
  const { authUser, currentUserUid, myProfile } = useAuth();
  const i18n = useOptionalI18n();
  const settings = useSettingsOptional();
  const isUnlimited = Boolean(settings?.isUnlimited);
  const silentReadMode = Boolean(settings?.silentReadMode);
  const freeSavedRepliesLimit =
    settings?.quotaSettings?.maxFreeSavedReplies ?? MAX_SAVED_REPLIES;
  const maxSavedReplies = isUnlimited
    ? MAX_UNLIMITED_SAVED_REPLIES
    : freeSavedRepliesLimit;
  const activeLanguageRef = useRef(i18n?.language ?? "es");
  activeLanguageRef.current = i18n?.language ?? "es";

  const [chatMessages, setChatMessages] = useState<Record<string, ChatMessage[]>>(INITIAL_MESSAGES);
  const chatMessagesRef = useRef(chatMessages);
  useEffect(() => {
    chatMessagesRef.current = chatMessages;
  }, [chatMessages]);
  const [activeChatProfileId, setActiveChatProfileId] = useState<string | null>(null);
  const activeChatProfileIdRef = useRef<string | null>(null);
  useEffect(() => {
    activeChatProfileIdRef.current = activeChatProfileId;
  }, [activeChatProfileId]);
  const localReadIdsRef = useRef<Set<string>>(
    new Set(loadFromStorage<string[]>(STORAGE_KEYS.CHAT_READ_IDS, []))
  );
  const [savedReplies, setSavedReplies] = useState<SavedQuickReply[]>(() =>
    loadFromStorage<SavedQuickReply[]>(STORAGE_KEYS.SAVED_REPLIES, []).slice(0, MAX_SAVED_REPLIES)
  );
  const [discoveredPartnerIds, setDiscoveredPartnerIds] = useState<string[]>([]);
  const [chatLastActivityAt, setChatLastActivityAt] = useState<Record<string, number>>({});
  const markThreadActivityNow = useCallback((partnerId: string, timestampMs: number = Date.now()) => {
    if (!partnerId || !Number.isFinite(timestampMs) || timestampMs <= 0) return;
    setChatLastActivityAt((prev) => {
      if ((prev[partnerId] || 0) >= timestampMs) return prev;
      return { ...prev, [partnerId]: timestampMs };
    });
  }, []);
  const localRealThreadKeysKey = useMemo(() => {
    const mockSeeds = new Set(["vessel-01", "vessel-02", "vessel-03", "me", "system"]);
    return Object.keys(chatMessages)
      .filter((id) => Boolean(id) && !mockSeeds.has(id) && !isGhostOrMockProfileId(id))
      .sort()
      .join("|");
  }, [chatMessages]);
  const [chatRetentionMode, setChatRetentionMode] = useState<"ephemeral" | "persistent">("persistent");
  const [perChatRetention, setPerChatRetention] = useState<Record<string, "ephemeral" | "persistent">>({});

  const [boundaries, setBoundaries] = useState<Record<string, UserBoundarySetting>>(INITIAL_BOUNDARIES);
  const boundariesRef = useRef(boundaries);
  useEffect(() => {
    boundariesRef.current = boundaries;
  }, [boundaries]);
  const [isBoundaryModalOpen, setIsBoundaryModalOpen] = useState(false);
  const [boundaryModalTargetProfileId, setBoundaryModalTargetProfileId] = useState<string | null>(null);

  const [isSendMediaModalOpen, setIsSendMediaModalOpen] = useState(false);
  const [activeMediaViewerAttachment, setActiveMediaViewerAttachment] = useState<ChatMediaAttachment | null>(null);

  const unreadMessagesCount = useMemo(() => {
    let count = 0;
    const allMsgs = Object.values(chatMessages);
    for (let i = 0; i < allMsgs.length; i++) {
      const thread = allMsgs[i];
      for (let j = 0; j < thread.length; j++) {
        const m = thread[j];
        if (m.senderId !== "me" && m.senderId !== "system" && !m.isRead) {
          count++;
        }
      }
    }
    return count;
  }, [chatMessages]);

  // Hidratación local-first + limpieza única de mensajes efímeros/pacts legados
  useEffect(() => {
    const shouldRunCleanup =
      typeof window !== "undefined" &&
      !window.localStorage.getItem(CLEANUP_EPHEMERAL_STORAGE_FLAG);

    const normalizeExpired = (
      source: Record<string, ChatMessage[]>
    ): Record<string, ChatMessage[]> => {
      const base = shouldRunCleanup
        ? stripLegacyEphemeralMessages(source)
        : source;
      const result: Record<string, ChatMessage[]> = {};
      for (const [pid, thread] of Object.entries(base)) {
        if (!Array.isArray(thread)) continue;
        result[pid] = thread.map((m) =>
          !m.isBurned && isExpiredTimedMedia(m)
            ? {
                ...m,
                isBurned: true,
                text: "",
                mediaUrl: undefined,
                mediaAttachment: undefined,
              }
            : m
        );
      }
      return result;
    };

    const localReadSet = localReadIdsRef.current;
    const applyReadFlags = (
      source: Record<string, ChatMessage[]>
    ): Record<string, ChatMessage[]> => {
      const normalized = normalizeExpired(source);
      const withRead: Record<string, ChatMessage[]> = {};
      for (const [pid, thread] of Object.entries(normalized)) {
        withRead[pid] = thread.map((m) =>
          m.isRead || localReadSet.has(m.id) ? { ...m, isRead: true } : m
        );
      }
      return withRead;
    };

    const localChatMessages = loadFromStorage<Record<string, ChatMessage[]>>(STORAGE_KEYS.CHAT_MESSAGES, INITIAL_MESSAGES);
    if (localChatMessages && Object.keys(localChatMessages).length > 0) {
      const merged = applyReadFlags({ ...INITIAL_MESSAGES, ...localChatMessages });
      chatMessagesRef.current = merged;
      setChatMessages(merged);
      if (shouldRunCleanup) {
        saveToStorage(STORAGE_KEYS.CHAT_MESSAGES, merged);
      }
    } else {
      const initialWithRead = applyReadFlags(INITIAL_MESSAGES);
      chatMessagesRef.current = initialWithRead;
      setChatMessages(initialWithRead);
    }

    // Hidratación profunda asíncrona desde IndexedDB para colecciones voluminosas (>5MB)
    loadHeavyCollection<Record<string, ChatMessage[]>>(STORAGE_KEYS.CHAT_MESSAGES, INITIAL_MESSAGES)
      .then((idbMessages) => {
        if (idbMessages && Object.keys(idbMessages).length > 0) {
          const normalizedIdb = applyReadFlags(idbMessages);
          setChatMessages((prev) => {
            const combined: Record<string, ChatMessage[]> = { ...normalizedIdb };
            for (const [pid, prevThread] of Object.entries(prev)) {
              const idbThread = normalizedIdb[pid] || [];
              const mergedMap = new Map<string, ChatMessage>();
              idbThread.forEach((m) => mergedMap.set(m.id, m));
              prevThread.forEach((m) => {
                const fromIdb = mergedMap.get(m.id);
                mergedMap.set(m.id, {
                  ...m,
                  isRead: Boolean(m.isRead || fromIdb?.isRead || localReadIdsRef.current.has(m.id)),
                  isBurned: Boolean(m.isBurned || fromIdb?.isBurned),
                });
              });
              combined[pid] = sortMessagesChronologically(Array.from(mergedMap.values()));
            }
            chatMessagesRef.current = combined;
            return combined;
          });
        }
      })
      .catch(() => {});

    if (shouldRunCleanup && typeof window !== "undefined") {
      window.localStorage.removeItem(STORAGE_KEYS.CHAT_RETENTION + "_per_chat");
      window.localStorage.setItem(CLEANUP_EPHEMERAL_STORAGE_FLAG, String(Date.now()));
    }

    const localChatRetention = loadFromStorage<"ephemeral" | "persistent">(STORAGE_KEYS.CHAT_RETENTION, "persistent");
    if (localChatRetention) setChatRetentionMode(localChatRetention);

    const localPerChat = loadFromStorage<Record<string, "ephemeral" | "persistent">>(STORAGE_KEYS.CHAT_RETENTION + "_per_chat", {});
    if (localPerChat && Object.keys(localPerChat).length > 0) setPerChatRetention(localPerChat);

    const localBoundaries = loadFromStorage<Record<string, UserBoundarySetting>>(STORAGE_KEYS.BOUNDARIES, INITIAL_BOUNDARIES);
    if (localBoundaries && Object.keys(localBoundaries).length > 0) setBoundaries(localBoundaries);

    // Sincronización reactiva con sembrado o purga de demos
    const handleDemoSync = () => {
      const updated = loadFromStorage<Record<string, ChatMessage[]>>(STORAGE_KEYS.CHAT_MESSAGES, INITIAL_MESSAGES);
      setChatMessages(updated || INITIAL_MESSAGES);
    };
    window.addEventListener("vessel:demo-sync", handleDemoSync);
    return () => {
      window.removeEventListener("vessel:demo-sync", handleDemoSync);
    };
  }, []);

  // Descubrimiento en tiempo real de todos los canales de chat donde participa el usuario
  useEffect(() => {
    if (!authUser || authUser.uid === "local-user") return;
    const unsubActiveChats = subscribeToUserActiveChats(authUser.uid, (partnerUids, partnerUpdatedAt) => {
      setDiscoveredPartnerIds(partnerUids);
      if (partnerUpdatedAt && Object.keys(partnerUpdatedAt).length > 0) {
        setChatLastActivityAt((prev) => {
          let changed = false;
          const next = { ...prev };
          for (const [pid, ts] of Object.entries(partnerUpdatedAt)) {
            if (ts > (next[pid] || 0)) {
              next[pid] = ts;
              changed = true;
            }
          }
          return changed ? next : prev;
        });
      }
    });
    return () => {
      unsubActiveChats();
    };
  }, [authUser]);

  // Hidratar perfiles públicos de interlocutores descubiertos y con historial local (incluso si ya expiraron del radar)
  useEffect(() => {
    if (!authUser || authUser.uid === "local-user") return;
    const idsToHydrate = new Set<string>(discoveredPartnerIds);
    if (localRealThreadKeysKey) {
      localRealThreadKeysKey.split("|").forEach((id) => {
        if (id) idsToHydrate.add(id);
      });
    }
    if (idsToHydrate.size === 0) return;

    idsToHydrate.forEach((pid) => {
      if (pid === "me" || pid === "system") return;
      fetchPublicProfileById(pid)
        .then((fetched) => {
          if (fetched) {
            const current = loadFromStorage<Record<string, VesselProfile>>(STORAGE_KEYS.KNOWN_PROFILES, {});
            if (
              !current[pid] ||
              current[pid].avatarUrl !== fetched.avatarUrl ||
              current[pid].codename !== fetched.codename
            ) {
              saveToStorage(STORAGE_KEYS.KNOWN_PROFILES, { ...current, [pid]: fetched });
            }
            if (typeof window !== "undefined") {
              window.dispatchEvent(new CustomEvent("vessel:known-profile-hydrated", { detail: fetched }));
            }
          }
        })
        .catch(() => {});
    });
  }, [discoveredPartnerIds, localRealThreadKeysKey, authUser]);

  // Limpieza única en Firestore de mensajes efímeros y pins legados en los chats del usuario
  useEffect(() => {
    if (!authUser || authUser.uid === "local-user" || discoveredPartnerIds.length === 0) return;
    if (typeof window === "undefined") return;
    const cloudFlag = `vessel_cloud_cleanup_ephemeral_v2_${authUser.uid}`;
    if (window.localStorage.getItem(cloudFlag)) return;
    window.localStorage.setItem(cloudFlag, String(Date.now()));

    const myUid = authUser.uid;
    Promise.all(
      discoveredPartnerIds.map((pid) => {
        const chatId = [myUid, pid].sort().join("_");
        return purgeLegacyEphemeralMessagesInChat(chatId);
      })
    ).catch(() => {});
  }, [authUser, discoveredPartnerIds]);

  // Suscripción en tiempo real a mensajes para todos los chats activos descubiertos y el chat abierto
  useEffect(() => {
    if (!authUser || authUser.uid === "local-user") return;

    const myUid = authUser.uid;
    const allTargets = new Set<string>(discoveredPartnerIds);
    if (localRealThreadKeysKey) {
      localRealThreadKeysKey.split("|").forEach((id) => {
        if (id) allTargets.add(id);
      });
    }
    if (activeChatProfileId) allTargets.add(activeChatProfileId);

    if (allTargets.size === 0) return;

    const unsubscribers: (() => void)[] = [];

    allTargets.forEach((targetUid) => {
      const chatId = [myUid, targetUid].sort().join("_");
      const unsub = subscribeToChatMessages(chatId, (cloudMsgs) => {
        if (!cloudMsgs || cloudMsgs.length === 0) return;

        const currentLocal = chatMessagesRef.current[targetUid] || [];
        const localById = new Map<string, ChatMessage>();
        currentLocal.forEach((m) => localById.set(m.id, m));

        const unreadCloudIdsToMark: string[] = [];
        const expiredCloudIdsToBurn: string[] = [];
        const newReadIdsToPersist: string[] = [];
        let hasNewIncoming = false;

        const isActiveThread = activeChatProfileIdRef.current === targetUid;

        cloudMsgs.forEach((m) => {
          const existing = localById.get(m.id);
          const isFromMe = m.senderId === myUid || m.senderId === "me";
          if (!existing && !isFromMe) {
            hasNewIncoming = true;
          }
          const alreadyLocallyRead = Boolean(
            existing?.isRead || localReadIdsRef.current.has(m.id)
          );
          const expiredTimed = !m.isBurned && isExpiredTimedMedia(m);
          if (expiredTimed) {
            expiredCloudIdsToBurn.push(m.id);
          }
          if (!isFromMe && !m.isRead && (isActiveThread || alreadyLocallyRead)) {
            unreadCloudIdsToMark.push(m.id);
          }
          if (!isFromMe && (isActiveThread || m.isRead) && !localReadIdsRef.current.has(m.id)) {
            localReadIdsRef.current.add(m.id);
            newReadIdsToPersist.push(m.id);
          }
        });

        if (newReadIdsToPersist.length > 0) {
          saveToStorage(
            STORAGE_KEYS.CHAT_READ_IDS,
            Array.from(localReadIdsRef.current).slice(-500)
          );
        }

        setChatMessages((prev) => {
          const localList = prev[targetUid] || [];
          const mergedMap = new Map<string, ChatMessage>();
          localList.forEach((m) => mergedMap.set(m.id, m));
          cloudMsgs.forEach((m) => {
            const existing = mergedMap.get(m.id);
            const isFromMe = m.senderId === myUid || m.senderId === "me";
            const isRead = Boolean(
              existing?.isRead ||
                localReadIdsRef.current.has(m.id) ||
                m.isRead ||
                isFromMe ||
                activeChatProfileIdRef.current === targetUid
            );
            const expiredTimed = !m.isBurned && isExpiredTimedMedia(m);
            mergedMap.set(m.id, {
              ...m,
              senderId: isFromMe ? "me" : m.senderId,
              isRead,
              isBurned: Boolean(m.isBurned || existing?.isBurned || expiredTimed),
              text: m.isBurned || expiredTimed ? "" : m.text,
              mediaAttachment: m.isBurned || expiredTimed ? undefined : m.mediaAttachment,
              voiceData: m.isBurned || expiredTimed ? undefined : m.voiceData,
            });
          });

          const mergedList = sortMessagesChronologically(Array.from(mergedMap.values()));
          const next = { ...prev, [targetUid]: mergedList };
          chatMessagesRef.current = next;
          if (newReadIdsToPersist.length > 0 || isActiveThread) {
            saveToStorage(STORAGE_KEYS.CHAT_MESSAGES, next);
          } else {
            persistChatMessages(next);
          }
          return next;
        });

        let newestCloudMs = 0;
        cloudMsgs.forEach((m) => {
          const ms = getMessageChronologicalMs(m);
          if (ms > newestCloudMs) newestCloudMs = ms;
        });
        if (newestCloudMs > 0) {
          markThreadActivityNow(targetUid, newestCloudMs);
        }

        const threadBoundary = boundariesRef.current[targetUid];
        const isThreadMuted =
          threadBoundary?.chatStatus === "muted" ||
          threadBoundary?.chatStatus === "disconnected";
        if (hasNewIncoming && !isThreadMuted) {
          audioEngine.playMessageReceived();
        }

        if (unreadCloudIdsToMark.length > 0 && authUser && authUser.uid !== "local-user") {
          markCloudMessagesAsRead(chatId, unreadCloudIdsToMark).catch(() => {});
        }
        if (expiredCloudIdsToBurn.length > 0 && authUser && authUser.uid !== "local-user") {
          expiredCloudIdsToBurn.forEach((msgId) => {
            burnCloudMessage(chatId, msgId).catch(() => {});
          });
        }
      });
      unsubscribers.push(unsub);
    });

    return () => {
      unsubscribers.forEach((fn) => fn());
    };
  }, [activeChatProfileId, discoveredPartnerIds, localRealThreadKeysKey, authUser, markThreadActivityNow]);

  // Hidratación de librería de mensajes preferidos (5 Free / 20 Unlimited) desde Firestore
  useEffect(() => {
    if (!authUser || authUser.uid === "local-user") return;
    let cancelled = false;
    fetchUserSavedReplies(authUser.uid)
      .then((cloudReplies) => {
        if (cancelled || cloudReplies.length === 0) return;
        setSavedReplies((prev) => {
          const seen = new Set(prev.map((r) => r.text.trim().toLowerCase()));
          const merged = [...prev];
          for (const item of cloudReplies) {
            const norm = item.text.trim().toLowerCase();
            if (!norm || seen.has(norm) || merged.length >= maxSavedReplies) continue;
            seen.add(norm);
            merged.push(item);
          }
          const clipped = merged.slice(0, maxSavedReplies);
          saveToStorage(STORAGE_KEYS.SAVED_REPLIES, clipped);
          return clipped;
        });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [authUser, maxSavedReplies]);

  const getChatChannelId = useCallback((targetProfileId: string) => {
    const myUid = authUser?.uid || "local-user";
    return [myUid, targetProfileId].sort().join("_");
  }, [authUser]);

  const markMessagesAsRead = useCallback((profileId: string) => {
    const currentMsgs = chatMessagesRef.current[profileId] || [];
    if (currentMsgs.length === 0) return;

    const unreadIds = currentMsgs
      .filter((m) => m.senderId !== "me" && m.senderId !== "system" && !m.isRead)
      .map((m) => m.id);

    const incomingToRemember = currentMsgs
      .filter((m) => m.senderId !== "me" && m.senderId !== "system" && !localReadIdsRef.current.has(m.id))
      .map((m) => m.id);

    if (incomingToRemember.length > 0) {
      incomingToRemember.forEach((id) => localReadIdsRef.current.add(id));
      saveToStorage(
        STORAGE_KEYS.CHAT_READ_IDS,
        Array.from(localReadIdsRef.current).slice(-500)
      );
    }

    if (unreadIds.length === 0) return;

    setChatMessages((prev) => {
      const msgs = prev[profileId];
      if (!msgs || msgs.length === 0) return prev;
      let hasUnread = false;
      const updated = msgs.map((m) => {
        if (m.senderId !== "me" && m.senderId !== "system" && !m.isRead) {
          hasUnread = true;
          return { ...m, isRead: true };
        }
        return m;
      });
      if (!hasUnread) return prev;
      const next = { ...prev, [profileId]: updated };
      chatMessagesRef.current = next;
      saveToStorage(STORAGE_KEYS.CHAT_MESSAGES, next);
      return next;
    });

    if (authUser && authUser.uid !== "local-user" && !(isUnlimited && silentReadMode)) {
      const chatId = getChatChannelId(profileId);
      markCloudMessagesAsRead(chatId, unreadIds).catch((err) => {
        console.error("[ChatContext] Failed to mark messages as read in cloud:", err);
      });
    }
  }, [authUser, getChatChannelId, isUnlimited, silentReadMode]);

  const addSavedReply = useCallback(
    (
      rawText: string,
      attachedAlbum?: { id: string; title: string } | null
    ): SavedReplyMutationResult => {
      const clean = rawText.trim();
      if (!clean) return { ok: false, reason: "empty" };
      if (savedReplies.length >= maxSavedReplies) {
        return { ok: false, reason: "limit" };
      }
      const norm = clean.toLowerCase();
      if (savedReplies.some((r) => r.text.trim().toLowerCase() === norm)) {
        return { ok: false, reason: "duplicate" };
      }
      const canAttachAlbum = Boolean(isUnlimited && attachedAlbum?.id);
      const entry: SavedQuickReply = {
        id: `sr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        text: clean,
        createdAt: new Date().toISOString(),
        attachedAlbumId: canAttachAlbum ? attachedAlbum!.id : undefined,
        attachedAlbumTitle: canAttachAlbum ? attachedAlbum!.title : undefined,
      };
      const next = [entry, ...savedReplies].slice(0, maxSavedReplies);
      setSavedReplies(next);
      saveToStorage(STORAGE_KEYS.SAVED_REPLIES, next);
      if (authUser && authUser.uid !== "local-user") {
        void syncUserSavedReplies(authUser.uid, next, maxSavedReplies);
      }
      audioEngine.playSuccess();
      return { ok: true };
    },
    [authUser, savedReplies, maxSavedReplies, isUnlimited]
  );

  const removeSavedReply = useCallback(
    (id: string) => {
      setSavedReplies((prev) => {
        const next = prev.filter((item) => item.id !== id);
        saveToStorage(STORAGE_KEYS.SAVED_REPLIES, next);
        if (authUser && authUser.uid !== "local-user") {
          void syncUserSavedReplies(authUser.uid, next, maxSavedReplies);
        }
        return next;
      });
      audioEngine.playPulse();
    },
    [authUser, maxSavedReplies]
  );

  const unsendChatMessage = useCallback(
    (profileId: string, messageId: string): UnsendMessageResult => {
      if (!isUnlimited) {
        settings?.openUnlimitedModal();
        return { ok: false, reason: "not_unlimited" };
      }
      const thread = chatMessagesRef.current[profileId] || [];
      const target = thread.find((m) => m.id === messageId);
      if (!target) return { ok: false, reason: "not_found" };
      if (target.senderId !== "me") return { ok: false, reason: "not_owner" };
      if (!canUnsendMessage(target.createdAt, true)) {
        audioEngine.playError();
        return { ok: false, reason: "expired" };
      }

      setChatMessages((prev) => {
        const current = prev[profileId] || [];
        const next = {
          ...prev,
          [profileId]: current.filter((m) => m.id !== messageId),
        };
        chatMessagesRef.current = next;
        saveToStorage(STORAGE_KEYS.CHAT_MESSAGES, next);
        return next;
      });

      if (authUser && authUser.uid !== "local-user") {
        const chatId = getChatChannelId(profileId);
        void deleteCloudMessage(chatId, messageId);
      }

      audioEngine.playPulse();
      return { ok: true };
    },
    [isUnlimited, settings, authUser, getChatChannelId]
  );

  const sendChatMessage = useCallback(
    (profileId: string, text: string, isBurnOnView = false, burnDurationSeconds = 15) => {
      const normalizedDuration = isBurnOnView ? (burnDurationSeconds === 60 ? 60 : 15) : undefined;
      const newMsg: ChatMessage = {
        id: `msg-${Date.now()}`,
        senderId: "me",
        text,
        isBurnOnView,
        isBurned: false,
        burnDurationSeconds: normalizedDuration,
        isRead: true,
        timestamp: formatLocalizedTime(new Date(), activeLanguageRef.current),
        createdAt: new Date().toISOString(),
      };

      setChatMessages((prev) => {
        const next = {
          ...prev,
          [profileId]: [...(prev[profileId] || []), newMsg],
        };
        persistChatMessages(next);
        return next;
      });
      markThreadActivityNow(profileId);

      if (authUser && authUser.uid !== "local-user") {
        const chatId = getChatChannelId(profileId);
        const participants = [authUser.uid, profileId].sort();
        const markFailed = () => {
          setChatMessages((prev) => {
            const list = prev[profileId] || [];
            const updated = list.map((m) =>
              m.id === newMsg.id ? { ...m, isFailed: true, deliveryStatus: "failed" as const } : m
            );
            const next = { ...prev, [profileId]: updated };
            persistChatMessages(next);
            return next;
          });
        };
        sendCloudMessage(
          chatId,
          {
            senderId: authUser.uid,
            text: text ?? "",
            isBurnOnView: isBurnOnView || false,
            isBurned: false,
            burnDurationSeconds: normalizedDuration,
            isRead: false,
            timestamp: newMsg.timestamp,
            createdAt: newMsg.createdAt,
          },
          newMsg.id,
          participants
        )
          .then((sentId) => {
            if (!sentId) markFailed();
          })
          .catch((err) => {
            console.warn("[ChatContext] Sync cloud message error, marking failed:", err);
            markFailed();
          });
      }

      audioEngine.playMessageSent();
    },
    [authUser, getChatChannelId, markThreadActivityNow]
  );

  const retryChatMessage = useCallback(
    (profileId: string, messageId: string) => {
      const msg = (chatMessages[profileId] || []).find((m) => m.id === messageId);
      if (!msg) return;

      setChatMessages((prev) => {
        const list = prev[profileId] || [];
        const updated = list.map((m) =>
          m.id === messageId
            ? {
                ...m,
                isFailed: false,
                deliveryStatus: "sending" as const,
                timestamp: formatLocalizedTime(new Date(), activeLanguageRef.current),
              }
            : m
        );
        const next = { ...prev, [profileId]: updated };
        persistChatMessages(next);
        return next;
      });
      markThreadActivityNow(profileId);

      if (authUser && authUser.uid !== "local-user") {
        const chatId = getChatChannelId(profileId);
        const participants = [authUser.uid, profileId].sort();
        const markRetryFailed = () => {
          setChatMessages((prev) => {
            const list = prev[profileId] || [];
            const updated = list.map((m) =>
              m.id === messageId ? { ...m, isFailed: true, deliveryStatus: "failed" as const } : m
            );
            const next = { ...prev, [profileId]: updated };
            persistChatMessages(next);
            return next;
          });
        };
        sendCloudMessage(
          chatId,
          {
            senderId: authUser.uid,
            text: msg.text ?? "",
            isBurnOnView: msg.isBurnOnView || false,
            isBurned: false,
            isRead: false,
            timestamp: msg.timestamp,
            createdAt: msg.createdAt || new Date().toISOString(),
          },
          msg.id,
          participants
        )
          .then((sentId) => {
            if (!sentId) {
              markRetryFailed();
              return;
            }
            setChatMessages((prev) => {
              const list = prev[profileId] || [];
              const updated = list.map((m) => (m.id === messageId ? { ...m, isFailed: false, deliveryStatus: "sent" as const } : m));
              const next = { ...prev, [profileId]: updated };
              persistChatMessages(next);
              return next;
            });
          })
          .catch((err) => {
            console.warn("[ChatContext] Retry cloud message error:", err);
            markRetryFailed();
          });
      } else {
        audioEngine.playMessageSent();
      }
    },
    [chatMessages, authUser, getChatChannelId, markThreadActivityNow]
  );

  const sendVoiceMessage = useCallback(
    (profileId: string, audioDataUri: string, durationSeconds: number, waveform: number[], isBurnOnView = false) => {
      const createdAt = new Date().toISOString();
      const newMsg: ChatMessage = {
        id: `msg-voice-${Date.now()}`,
        senderId: "me",
        isVoiceMessage: true,
        voiceData: { audioUrl: audioDataUri, durationSeconds, waveform },
        isBurnOnView,
        isBurned: false,
        isRead: true,
        timestamp: formatLocalizedTime(new Date(), activeLanguageRef.current),
        createdAt,
      };

      setChatMessages((prev) => {
        const next = {
          ...prev,
          [profileId]: [...(prev[profileId] || []), newMsg],
        };
        persistChatMessages(next);
        return next;
      });
      markThreadActivityNow(profileId);

      if (authUser && authUser.uid !== "local-user") {
        const chatId = getChatChannelId(profileId);
        const participants = [authUser.uid, profileId].sort();
        sendCloudMessage(
          chatId,
          {
            senderId: authUser.uid,
            isVoiceMessage: true,
            voiceData: { audioUrl: audioDataUri, durationSeconds, waveform },
            isBurnOnView: isBurnOnView || false,
            isBurned: false,
            isRead: false,
            timestamp: newMsg.timestamp,
            createdAt,
          },
          newMsg.id,
          participants
        ).catch((err) => console.warn("Sync cloud message error:", err));
      }

      audioEngine.playMessageSent();
    },
    [authUser, getChatChannelId, markThreadActivityNow]
  );

  const sendKindClosureMessage = useCallback(
    (profileId: string, messageText: string) => {
      const createdAt = new Date().toISOString();
      const newMsg: ChatMessage = {
        id: `msg-kc-${Date.now()}`,
        senderId: "me",
        text: messageText,
        isKindClosure: true,
        isBurnOnView: false,
        isBurned: false,
        isRead: true,
        timestamp: formatLocalizedTime(new Date(), activeLanguageRef.current),
        createdAt,
      };

      const sysMsg: ChatMessage = {
        id: `sys-respect-${Date.now()}`,
        senderId: "system",
        text: "⚡ PROTOCOLO CERO PLANTONES CUMPLIDO // +5 Puntos de Respeto sumados a tu perfil. Mayor visibilidad en el radar.",
        isRead: true,
        timestamp: "Ahora",
      };

      setChatMessages((prev) => {
        const next = {
          ...prev,
          [profileId]: [...(prev[profileId] || []), newMsg, sysMsg],
        };
        persistChatMessages(next);
        return next;
      });
      markThreadActivityNow(profileId);

      if (authUser && authUser.uid !== "local-user") {
        const chatId = getChatChannelId(profileId);
        const participants = [authUser.uid, profileId].sort();
        sendCloudMessage(
          chatId,
          {
            senderId: authUser.uid,
            text: messageText,
            isKindClosure: true,
            isBurnOnView: false,
            isBurned: false,
            isRead: false,
            timestamp: newMsg.timestamp,
            createdAt,
          },
          newMsg.id,
          participants
        ).catch((err) => console.warn("Sync kind closure cloud error:", err));
      }

      if (onRespectBoost) {
        onRespectBoost();
      }

      audioEngine.playVaultUnlock();
    },
    [authUser, getChatChannelId, onRespectBoost, markThreadActivityNow]
  );

  const burnMessage = useCallback(
    (profileId: string, messageId: string) => {
      setChatMessages((prev) => {
        const thread = prev[profileId] || [];
        const updated = thread.map((m) =>
          m.id === messageId
            ? {
                ...m,
                isBurned: true,
                text: "",
                mediaUrl: undefined,
                mediaAttachment: undefined,
                voiceData: undefined,
              }
            : m
        );
        const next = { ...prev, [profileId]: updated };
        persistChatMessages(next);
        return next;
      });

      if (authUser && authUser.uid !== "local-user") {
        const chatId = getChatChannelId(profileId);
        burnCloudMessage(chatId, messageId).catch((err) =>
          console.warn("Burn cloud message error:", err)
        );
      }
    },
    [authUser, getChatChannelId]
  );

  const sendPactMessage = useCallback(
    (profileId: string, pact: EncounterPact) => {
      const msgId = `msg-pact-${pact.id}`;
      const newMsg: ChatMessage = {
        id: msgId,
        senderId: "me",
        text: `Pacto de encuentro: ${pact.whenLabel || "Hoy"}`,
        isPactCard: true,
        pactId: pact.id,
        pactSnapshot: pact,
        isRead: true,
        timestamp: formatLocalizedTime(new Date(), activeLanguageRef.current),
        createdAt: new Date().toISOString(),
      };

      setChatMessages((prev) => {
        const list = prev[profileId] || [];
        const existsIdx = list.findIndex((m) => m.id === msgId || m.pactId === pact.id);
        const updatedList =
          existsIdx >= 0
            ? list.map((m, idx) =>
                idx === existsIdx ? { ...m, pactSnapshot: pact, text: newMsg.text } : m
              )
            : [...list, newMsg];
        const next = { ...prev, [profileId]: updatedList };
        persistChatMessages(next);
        return next;
      });
      markThreadActivityNow(profileId);

      if (authUser && authUser.uid !== "local-user") {
        const chatId = getChatChannelId(profileId);
        const participants = [authUser.uid, profileId].sort();
        sendCloudMessage(
          chatId,
          {
            senderId: authUser.uid,
            text: newMsg.text,
            isPactCard: true,
            pactId: pact.id,
            pactSnapshot: pact,
            isBurnOnView: false,
            isBurned: false,
            isRead: false,
            timestamp: newMsg.timestamp,
            createdAt: newMsg.createdAt,
          },
          msgId,
          participants
        ).catch((err) => console.warn("Sync pact card cloud error:", err));
      }
    },
    [authUser, getChatChannelId, markThreadActivityNow]
  );

  const sendTestimonialPromptMessage = useCallback(
    (profileId: string, partnerCodename: string) => {
      const msgId = `msg-testprompt-${profileId}-${Date.now()}`;
      const newMsg: ChatMessage = {
        id: msgId,
        senderId: "system",
        text: `Encuentro concretado con ${partnerCodename}. Podés dejarle un testimonio con doble consentimiento.`,
        isTestimonialPrompt: true,
        isRead: true,
        timestamp: formatLocalizedTime(new Date(), activeLanguageRef.current),
        createdAt: new Date().toISOString(),
      };

      setChatMessages((prev) => {
        const list = prev[profileId] || [];
        const next = { ...prev, [profileId]: [...list, newMsg] };
        persistChatMessages(next);
        return next;
      });
    },
    []
  );

  const sendMediaChatMessage = useCallback(
    (profileId: string, media: ChatMediaAttachment, text?: string) => {
      const cleanText = text?.trim() || media.caption?.trim() || "";
      const createdAt = new Date().toISOString();
      const newMsg: ChatMessage = {
        id: `msg-media-${Date.now()}`,
        senderId: "me",
        text: cleanText,
        mediaAttachment: media,
        isBurnOnView: media.mode === "view_once",
        isBurned: false,
        isRead: true,
        timestamp: formatLocalizedTime(new Date(), activeLanguageRef.current),
        createdAt,
      };

      setChatMessages((prev) => {
        const next = {
          ...prev,
          [profileId]: [...(prev[profileId] || []), newMsg],
        };
        persistChatMessages(next);
        return next;
      });
      markThreadActivityNow(profileId);

      if (authUser && authUser.uid !== "local-user") {
        const chatId = getChatChannelId(profileId);
        const participants = [authUser.uid, profileId].sort();
        sendCloudMessage(
          chatId,
          {
            senderId: authUser.uid,
            text: cleanText,
            mediaAttachment: media,
            isBurnOnView: media.mode === "view_once",
            isBurned: false,
            isRead: false,
            timestamp: newMsg.timestamp,
            createdAt,
          },
          newMsg.id,
          participants
        ).catch((err) => console.warn("Sync cloud media message error:", err));
      }

      audioEngine.playMessageSent();
    },
    [authUser, getChatChannelId, markThreadActivityNow]
  );

  const burnMediaMessage = useCallback(
    (profileId: string, messageId: string) => {
      setChatMessages((prev) => {
        const thread = prev[profileId] || [];
        const updated = thread.map((m) => {
          if (m.id === messageId) {
            return {
              ...m,
              isBurned: true,
              mediaAttachment: m.mediaAttachment
                ? {
                    ...m.mediaAttachment,
                    url: "",
                    previewUrl: undefined,
                    photos: undefined,
                  }
                : undefined,
            };
          }
          return m;
        });
        const next = { ...prev, [profileId]: updated };
        persistChatMessages(next);
        return next;
      });

      if (authUser && authUser.uid !== "local-user") {
        const chatId = getChatChannelId(profileId);
        burnCloudMessage(chatId, messageId).catch((err) =>
          console.warn("Burn cloud media error:", err)
        );
      }
    },
    [authUser, getChatChannelId]
  );

  const markMediaMessageAsViewed = useCallback((profileId: string, messageId: string) => {
    setChatMessages((prev) => {
      const thread = prev[profileId] || [];
      const updated = thread.map((m) => {
        if (m.id === messageId && m.mediaAttachment) {
          return {
            ...m,
            mediaAttachment: { ...m.mediaAttachment, isViewed: true },
          };
        }
        return m;
      });
      const next = { ...prev, [profileId]: updated };
      persistChatMessages(next);
      return next;
    });
  }, []);

  const revokeAlbumAccessInChat = useCallback(
    (profileId: string, albumId: string, messageId?: string) => {
      setChatMessages((prev) => {
        const thread = prev[profileId] || [];
        const updated = thread.map((m) => {
          const isTarget = messageId
            ? m.id === messageId
            : m.mediaAttachment?.sharedAlbumId === albumId;
          if (isTarget) {
            return {
              ...m,
              isRevoked: true,
              revokedAt: new Date().toISOString(),
              mediaAttachment: m.mediaAttachment
                ? {
                    ...m.mediaAttachment,
                    isRevoked: true,
                    revokedAt: new Date().toISOString(),
                  }
                : undefined,
            };
          }
          return m;
        });
        const next = { ...prev, [profileId]: updated };
        persistChatMessages(next);
        return next;
      });

      if (authUser && authUser.uid !== "local-user") {
        const chatId = getChatChannelId(profileId);
        if (messageId) {
          revokeCloudSharedAlbum(chatId, messageId, true, albumId).catch((err) =>
            console.warn("Fallo al revocar mensaje en Firestore:", err)
          );
        } else {
          const thread = chatMessages[profileId] || [];
          thread.forEach((m) => {
            if (m.mediaAttachment?.sharedAlbumId === albumId) {
              revokeCloudSharedAlbum(chatId, m.id, true, albumId).catch((err) =>
                console.warn("Fallo al revocar mensaje en Firestore:", err)
              );
            }
          });
        }
      }

      audioEngine.playStateSwitch("dormant");
    },
    [authUser, getChatChannelId, chatMessages]
  );

  const unrevokeAlbumAccessInChat = useCallback(
    (profileId: string, albumId: string, messageId?: string) => {
      setChatMessages((prev) => {
        const thread = prev[profileId] || [];
        const updated = thread.map((m) => {
          const isTarget = messageId
            ? m.id === messageId
            : m.mediaAttachment?.sharedAlbumId === albumId;
          if (isTarget) {
            return {
              ...m,
              isRevoked: false,
              revokedAt: undefined,
              mediaAttachment: m.mediaAttachment
                ? {
                    ...m.mediaAttachment,
                    isRevoked: false,
                    revokedAt: undefined,
                  }
                : undefined,
            };
          }
          return m;
        });
        const next = { ...prev, [profileId]: updated };
        persistChatMessages(next);
        return next;
      });

      if (authUser && authUser.uid !== "local-user") {
        const chatId = getChatChannelId(profileId);
        if (messageId) {
          revokeCloudSharedAlbum(chatId, messageId, false, albumId).catch((err) =>
            console.warn("Fallo al restaurar mensaje en Firestore:", err)
          );
        } else {
          const thread = chatMessages[profileId] || [];
          thread.forEach((m) => {
            if (m.mediaAttachment?.sharedAlbumId === albumId) {
              revokeCloudSharedAlbum(chatId, m.id, false, albumId).catch((err) =>
                console.warn("Fallo al restaurar mensaje en Firestore:", err)
              );
            }
          });
        }
      }

      audioEngine.playVaultUnlock();
    },
    [authUser, getChatChannelId, chatMessages]
  );

  const revokeAlbumAccessGlobally = useCallback(
    (albumId: string) => {
      setChatMessages((prev) => {
        let hasChanges = false;
        const next: Record<string, ChatMessage[]> = {};

        Object.entries(prev).forEach(([profId, thread]) => {
          let threadChanged = false;
          const updatedThread = thread.map((m) => {
            if (m.mediaAttachment?.sharedAlbumId === albumId && !m.isRevoked) {
              hasChanges = true;
              threadChanged = true;
              return {
                ...m,
                isRevoked: true,
                revokedAt: new Date().toISOString(),
                mediaAttachment: {
                  ...m.mediaAttachment,
                  isRevoked: true,
                  revokedAt: new Date().toISOString(),
                },
              };
            }
            return m;
          });

          next[profId] = threadChanged ? updatedThread : thread;

          if (threadChanged && authUser && authUser.uid !== "local-user") {
            const chatId = getChatChannelId(profId);
            thread.forEach((m) => {
              if (m.mediaAttachment?.sharedAlbumId === albumId && !m.isRevoked) {
                revokeCloudSharedAlbum(chatId, m.id, true, albumId).catch((err) =>
                  console.warn("Fallo al revocar mensaje global en Firestore:", err)
                );
              }
            });
          }
        });

        if (hasChanges) {
          persistChatMessages(next);
          return next;
        }
        return prev;
      });

      audioEngine.playStateSwitch("dormant");
    },
    [authUser, getChatChannelId]
  );

  const getSharedChatIdsForAlbum = useCallback(
    (albumId: string): string[] => {
      const activeChatIds = new Set<string>();

      Object.entries(chatMessages).forEach(([profId, thread]) => {
        const hasActiveShare = thread.some(
          (m) =>
            m.mediaAttachment?.sharedAlbumId === albumId &&
            !m.isRevoked &&
            !m.mediaAttachment?.isRevoked
        );
        if (hasActiveShare) {
          activeChatIds.add(profId);
        }
      });

      return Array.from(activeChatIds);
    },
    [chatMessages]
  );

  const getChatRetentionForProfile = useCallback(
    (_profileId: string): "ephemeral" | "persistent" => {
      return "persistent";
    },
    []
  );

  const toggleChatRetention = useCallback((_profileId?: string) => {
    // Legacy per-thread ephemeral toggle deprecated in favor of per-message ephemeral countdowns
    setPerChatRetention({});
    setChatRetentionMode("persistent");
  }, []);

  const clearChatHistory = useCallback((profileId: string) => {
    setChatMessages((prev) => {
      const next = { ...prev, [profileId]: [] };
      persistChatMessages(next);
      return next;
    });
    audioEngine.playError();
  }, []);

  const openBoundaryModal = useCallback((profileId: string) => {
    setBoundaryModalTargetProfileId(profileId);
    setIsBoundaryModalOpen(true);
    audioEngine.playPulse();
  }, []);

  const closeBoundaryModal = useCallback(() => {
    setIsBoundaryModalOpen(false);
    setBoundaryModalTargetProfileId(null);
  }, []);

  const applyBoundaryProtocol = useCallback(
    (targetProfileId: string, setting: Partial<UserBoundarySetting>) => {
      const protoDef = BOUNDARY_PROTOCOLS_CATALOG.find((p) => p.id === setting.protocol);

      const fullSetting: UserBoundarySetting = {
        targetProfileId,
        protocol: setting.protocol || "polite_archive",
        chatStatus: setting.chatStatus || protoDef?.chatStatus || "readonly",
        publicAlbumsVisible: setting.publicAlbumsVisible ?? protoDef?.publicAlbumsVisible ?? true,
        privateVaultRevoked: setting.privateVaultRevoked ?? protoDef?.privateVaultRevoked ?? true,
        radarVisibility: setting.radarVisibility || protoDef?.radarVisibility || "attenuated",
        cooldownUntil: setting.cooldownUntil,
        reason: setting.reason,
        appliedAt: formatLocalizedDate(new Date(), activeLanguageRef.current, { day: "2-digit", month: "short", year: "numeric" }),
        kindClosureMessageSent: setting.kindClosureMessageSent,
      };

      setBoundaries((prev) => {
        const next = {
          ...prev,
          [targetProfileId]: fullSetting,
        };
        saveToStorage(STORAGE_KEYS.BOUNDARIES, next);
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("vessel_boundaries_changed", { detail: next }));
        }
        return next;
      });

      if (fullSetting.privateVaultRevoked && onRevokeVault) {
        onRevokeVault(targetProfileId);
      }

      if (fullSetting.kindClosureMessageSent) {
        sendKindClosureMessage(targetProfileId, fullSetting.kindClosureMessageSent);
      }

      if (currentUserUid && currentUserUid !== "local-user") {
        syncBoundarySetting(currentUserUid, targetProfileId, fullSetting).catch((err) =>
          console.warn("Sync boundary setting error:", err)
        );
      }

      audioEngine.playStateSwitch("dormant");
    },
    [currentUserUid, onRevokeVault, sendKindClosureMessage]
  );

  const removeBoundaryProtocol = useCallback(
    (targetProfileId: string) => {
      setBoundaries((prev) => {
        const next = { ...prev };
        delete next[targetProfileId];
        saveToStorage(STORAGE_KEYS.BOUNDARIES, next);
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("vessel_boundaries_changed", { detail: next }));
        }
        return next;
      });
      if (currentUserUid && currentUserUid !== "local-user" && currentUserUid !== "unauthenticated") {
        void deleteBoundarySetting(currentUserUid, targetProfileId);
      }
      audioEngine.playPulse();
    },
    [currentUserUid]
  );

  const getBoundaryForProfile = useCallback(
    (targetProfileId: string): UserBoundarySetting | null => {
      return boundaries[targetProfileId] || null;
    },
    [boundaries]
  );

  const openSendMediaModal = useCallback(() => setIsSendMediaModalOpen(true), []);
  const closeSendMediaModal = useCallback(() => setIsSendMediaModalOpen(false), []);

  const openMediaViewer = useCallback((media: ChatMediaAttachment) => {
    setActiveMediaViewerAttachment(media);
    audioEngine.playPulse();
  }, []);

  const closeMediaViewer = useCallback(() => {
    setActiveMediaViewerAttachment(null);
  }, []);

  const value = useMemo<ChatContextType>(
    () => ({
      chatMessages,
      chatLastActivityAt,
      unreadMessagesCount,
      activeChatProfileId,
      setActiveChatProfileId,
      markMessagesAsRead,
      savedReplies,
      maxSavedReplies,
      addSavedReply,
      removeSavedReply,
      unsendChatMessage,
      sendChatMessage,
      retryChatMessage,
      sendVoiceMessage,
      sendMediaChatMessage,
      sendKindClosureMessage,
      sendPactMessage,
      sendTestimonialPromptMessage,
      burnMessage,
      burnMediaMessage,
      markMediaMessageAsViewed,
      revokeAlbumAccessInChat,
      unrevokeAlbumAccessInChat,
      revokeAlbumAccessGlobally,
      getSharedChatIdsForAlbum,
      clearChatHistory,
      chatRetentionMode,
      perChatRetention,
      getChatRetentionForProfile,
      toggleChatRetention,
      boundaries,
      applyBoundaryProtocol,
      removeBoundaryProtocol,
      getBoundaryForProfile,
      isBoundaryModalOpen,
      boundaryModalTargetProfileId,
      openBoundaryModal,
      closeBoundaryModal,
      isSendMediaModalOpen,
      openSendMediaModal,
      closeSendMediaModal,
      activeMediaViewerAttachment,
      openMediaViewer,
      closeMediaViewer,
    }),
    [
      chatMessages,
      chatLastActivityAt,
      unreadMessagesCount,
      activeChatProfileId,
      markMessagesAsRead,
      savedReplies,
      maxSavedReplies,
      addSavedReply,
      removeSavedReply,
      unsendChatMessage,
      sendChatMessage,
      retryChatMessage,
      sendVoiceMessage,
      sendMediaChatMessage,
      sendKindClosureMessage,
      sendPactMessage,
      sendTestimonialPromptMessage,
      burnMessage,
      burnMediaMessage,
      markMediaMessageAsViewed,
      revokeAlbumAccessInChat,
      unrevokeAlbumAccessInChat,
      revokeAlbumAccessGlobally,
      getSharedChatIdsForAlbum,
      clearChatHistory,
      chatRetentionMode,
      perChatRetention,
      getChatRetentionForProfile,
      toggleChatRetention,
      boundaries,
      applyBoundaryProtocol,
      removeBoundaryProtocol,
      getBoundaryForProfile,
      isBoundaryModalOpen,
      boundaryModalTargetProfileId,
      openBoundaryModal,
      closeBoundaryModal,
      isSendMediaModalOpen,
      openSendMediaModal,
      closeSendMediaModal,
      activeMediaViewerAttachment,
      openMediaViewer,
      closeMediaViewer,
    ]
  );

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};

export const useChat = (): ChatContextType => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error("useChat must be used within a ChatProvider");
  }
  return context;
};

export const useChatOptional = (): ChatContextType | null => {
  return useContext(ChatContext) ?? null;
};
