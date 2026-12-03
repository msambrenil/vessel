"use client";

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  useEffect,
  useRef,
} from "react";

import {
  EncounterPact,
  ExitProtocol,
} from "@/types/vessel";
import {
  loadFromStorage,
  saveToStorage,
  STORAGE_KEYS,
} from "@/lib/storage/localStorageSync";
import { useAuth } from "./AuthContext";
import { useChatOptional } from "./ChatContext";
import { useDiaryOptional } from "./DiaryContext";
import { useRadarMatrixOptional } from "./RadarMatrixContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { verifyPin } from "@/lib/security/cryptoUtils";
import { getLocalTodayIso } from "@/lib/calendar/dateLocale";
import {
  getCanonicalPactChatId,
  saveCloudPact,
  subscribeToChatPacts,
  purgeChatPactsCloud,
} from "@/lib/firebase/pactService";
import { subscribeToUserActiveChats } from "@/lib/firebase/chatService";

export interface CreatePactInput {
  chatId: string;
  partnerId: string;
  whenLabel?: string;
  placeType?: "host_me" | "host_partner" | "neutral";
  publicZone?: string;
  privateAddress?: string;
  timeWindow?: {
    start: number;
    end: number;
  };
  hostLocation?: {
    hostUserId: string;
    amenities: string[];
    type: string;
    addressPhase1?: string;
    addressPhase2?: string;
  };
  resonanceSnapshot?: string[];
  healthPracticesSnapshot?: {
    protection: string;
    substancesVibe: string;
    prepUEqualsU: boolean;
  };
  exitProtocol?: ExitProtocol;
  safetyWord?: string;
}

export interface PactContextType {
  pacts: Record<string, EncounterPact>;
  activePact: EncounterPact | null;
  isPactSheetOpen: boolean;
  pactSheetChatId: string | null;
  pactSheetPartnerId: string | null;
  openPactSheet: (chatId: string, partnerId: string) => void;
  closePactSheet: () => void;
  getPactByChatId: (chatId: string) => EncounterPact | undefined;
  createOrUpdatePact: (input: CreatePactInput) => EncounterPact;
  proposePact: (input: CreatePactInput) => EncounterPact;
  acceptPact: (pactId: string) => Promise<void>;
  confirmPact: (pactId: string) => Promise<void>;
  revealPrivateAddress: (pactId: string) => void;
  checkInCleanExit: (pactId: string, answer: "safe" | "need_help") => void;
  completePact: (pactId: string, closureNote?: string) => void;
  cancelPact: (pactId: string) => void;
  verifyPactPin: (pactId: string, enteredPin: string) => boolean;
}

const PactContext = createContext<PactContextType | null>(null);

const CLEANUP_PACTS_STORAGE_FLAG = "vessel_cleanup_pacts_v2";

function generatePin(): string {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

export const PactProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { authUser, currentUserUid } = useAuth();
  const chatCtx = useChatOptional();
  const diaryCtx = useDiaryOptional();
  const radarCtx = useRadarMatrixOptional();
  const currentUserId = currentUserUid || "my_profile_user";

  const [pacts, setPacts] = useState<Record<string, EncounterPact>>(() => {
    if (
      typeof window !== "undefined" &&
      !window.localStorage.getItem(CLEANUP_PACTS_STORAGE_FLAG)
    ) {
      window.localStorage.setItem(CLEANUP_PACTS_STORAGE_FLAG, String(Date.now()));
      saveToStorage(STORAGE_KEYS.ENCOUNTER_PACTS, {});
      return {};
    }
    return loadFromStorage<Record<string, EncounterPact>>(
      STORAGE_KEYS.ENCOUNTER_PACTS,
      {}
    );
  });

  const [isPactSheetOpen, setIsPactSheetOpen] = useState(false);
  const [pactSheetChatId, setPactSheetChatId] = useState<string | null>(null);
  const [pactSheetPartnerId, setPactSheetPartnerId] = useState<string | null>(
    null
  );
  const [discoveredPartnerIds, setDiscoveredPartnerIds] = useState<string[]>([]);

  // Guardar pactos en storage al cambiar
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.ENCOUNTER_PACTS, pacts);
  }, [pacts]);

  // Sincronización reactiva con sembrado o purga de demos
  useEffect(() => {
    const handleDemoSync = () => {
      const refreshedPacts = loadFromStorage<Record<string, EncounterPact>>(
        STORAGE_KEYS.ENCOUNTER_PACTS,
        {}
      );
      if (refreshedPacts) setPacts(refreshedPacts);
    };
    window.addEventListener("vessel:demo-sync", handleDemoSync);
    return () => {
      window.removeEventListener("vessel:demo-sync", handleDemoSync);
    };
  }, []);

  // Descubrir chats activos del usuario para escuchar pactos entrantes/salientes en Firestore
  useEffect(() => {
    if (!authUser || authUser.uid === "local-user") return;
    const unsub = subscribeToUserActiveChats(authUser.uid, (partnerUids) => {
      setDiscoveredPartnerIds(partnerUids);
    });
    return () => unsub();
  }, [authUser]);

  // Suscripción en tiempo real a pactos en Firestore (incluye limpieza única de pactos legados)
  useEffect(() => {
    if (!authUser || authUser.uid === "local-user") return;
    const myUid = authUser.uid;
    const targets = new Set<string>(discoveredPartnerIds);
    if (chatCtx?.activeChatProfileId) {
      targets.add(chatCtx.activeChatProfileId);
    }
    if (targets.size === 0) return;

    let cancelled = false;
    const unsubscribers: (() => void)[] = [];

    const setupSubscriptions = async () => {
      const cloudFlag = `vessel_cloud_cleanup_pacts_v2_${myUid}`;
      if (
        typeof window !== "undefined" &&
        discoveredPartnerIds.length > 0 &&
        !window.localStorage.getItem(cloudFlag)
      ) {
        window.localStorage.setItem(cloudFlag, String(Date.now()));
        await Promise.all(
          discoveredPartnerIds.map((pid) =>
            purgeChatPactsCloud(getCanonicalPactChatId(myUid, pid))
          )
        ).catch(() => {});
      }

      if (cancelled) return;

      targets.forEach((partnerId) => {
        const canonicalChatId = getCanonicalPactChatId(myUid, partnerId);
        const unsub = subscribeToChatPacts(canonicalChatId, (cloudPacts) => {
          setPacts((prev) => {
            const next = { ...prev };
            // Sincronizar todos los pactos del canal
            cloudPacts.forEach((cp) => {
              next[cp.id] = cp;
            });
            return next;
          });
        });
        unsubscribers.push(unsub);
      });
    };

    setupSubscriptions();

    return () => {
      cancelled = true;
      unsubscribers.forEach((fn) => fn());
    };
  }, [authUser, discoveredPartnerIds, chatCtx?.activeChatProfileId]);

  // Encontrar el pacto activo (propuesto, confirmado, aceptado o en curso)
  const activePact = useMemo(() => {
    const list = Object.values(pacts);
    return (
      list.find(
        (p) =>
          (p.status === "confirmed" ||
            p.status === "accepted" ||
            p.status === "in_progress" ||
            p.status === "proposed") &&
          (p.partyA.userId === currentUserId ||
            p.partyB.userId === currentUserId)
      ) || null
    );
  }, [pacts, currentUserId]);

  const openPactSheet = useCallback((chatId: string, partnerId: string) => {
    audioEngine.playSubBass(60, 0.3);
    audioEngine.triggerTacticalPulse();
    setPactSheetChatId(chatId);
    setPactSheetPartnerId(partnerId);
    setIsPactSheetOpen(true);
  }, []);

  const closePactSheet = useCallback(() => {
    setIsPactSheetOpen(false);
    setPactSheetChatId(null);
    setPactSheetPartnerId(null);
  }, []);

  const pactsRef = useRef(pacts);
  pactsRef.current = pacts;

  const resolvePartnerId = useCallback(
    (pact: EncounterPact): string => {
      return pact.partyA.userId === currentUserId
        ? pact.partyB.userId
        : pact.partyA.userId;
    },
    [currentUserId]
  );

  const getPactByChatId = useCallback(
    (idOrPartnerId: string): EncounterPact | undefined => {
      if (!idOrPartnerId) return undefined;
      const canonical =
        authUser && authUser.uid !== "local-user"
          ? getCanonicalPactChatId(authUser.uid, idOrPartnerId)
          : idOrPartnerId;

      const matches = Object.values(pactsRef.current)
        .filter(
          (p) =>
            p.chatId === idOrPartnerId ||
            p.chatId === canonical ||
            (p.partyA.userId === idOrPartnerId && p.partyB.userId === currentUserId) ||
            (p.partyB.userId === idOrPartnerId && p.partyA.userId === currentUserId)
        )
        .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));

      if (matches.length === 0) return undefined;

      // Priorizar pacto activo/propuesto antes que uno completado o cancelado
      const activeMatch = matches.find(
        (p) =>
          p.status === "proposed" ||
          p.status === "draft" ||
          p.status === "confirmed" ||
          p.status === "accepted" ||
          p.status === "in_progress"
      );
      return activeMatch || matches[0];
    },
    [authUser, currentUserId]
  );

  const syncPactCloudAndChat = useCallback(
    (pact: EncounterPact, partnerId: string, postToChat: boolean) => {
      if (authUser && authUser.uid !== "local-user") {
        const canonical = getCanonicalPactChatId(authUser.uid, partnerId);
        saveCloudPact(canonical, pact).catch(() => {});
      }
      if (postToChat && partnerId) {
        chatCtx?.sendPactMessage?.(partnerId, pact);
      }
    },
    [authUser, chatCtx]
  );

  const buildPactObject = useCallback(
    (
      input: CreatePactInput,
      initialStatus: EncounterPact["status"]
    ): EncounterPact => {
      const existing = getPactByChatId(input.partnerId || input.chatId);
      const reusableExisting =
        existing &&
        existing.status !== "completed" &&
        existing.status !== "cancelled" &&
        existing.status !== "expired" &&
        (!existing.proposerUid || existing.proposerUid === currentUserId)
          ? existing
          : undefined;

      const now = Date.now();
      const defaultDuration = 2 * 60 * 60 * 1000;
      const canonicalChatId =
        authUser && authUser.uid !== "local-user"
          ? getCanonicalPactChatId(authUser.uid, input.partnerId)
          : input.chatId;

      const placeType =
        input.placeType ||
        (input.hostLocation?.hostUserId === currentUserId
          ? "host_me"
          : input.hostLocation?.type === "hotel_neutral"
          ? "neutral"
          : "host_partner");

      const publicZone =
        input.publicZone ??
        input.hostLocation?.addressPhase1 ??
        reusableExisting?.publicZone ??
        reusableExisting?.hostLocation?.addressPhase1 ??
        "";

      const privateAddress =
        input.privateAddress ??
        input.hostLocation?.addressPhase2 ??
        reusableExisting?.privateAddress ??
        reusableExisting?.hostLocation?.addressPhase2 ??
        "";

      return {
        id: reusableExisting ? reusableExisting.id : `pact_${canonicalChatId}_${now}`,
        chatId: canonicalChatId,
        proposerUid: reusableExisting
          ? reusableExisting.proposerUid || currentUserId
          : currentUserId,
        whenLabel:
          input.whenLabel ||
          reusableExisting?.whenLabel ||
          "Ahora",
        placeType,
        publicZone,
        privateAddress,
        isPrivateAddressRevealed: reusableExisting
          ? Boolean(reusableExisting.isPrivateAddressRevealed)
          : false,
        partyA: {
          userId: currentUserId,
          acceptedAt: now,
        },
        partyB: {
          userId: input.partnerId,
          acceptedAt: reusableExisting ? reusableExisting.partyB.acceptedAt : undefined,
        },
        timeWindow: input.timeWindow ||
          reusableExisting?.timeWindow || {
            start: now,
            end: now + defaultDuration,
          },
        hostLocation: input.hostLocation ||
          reusableExisting?.hostLocation || {
            hostUserId:
              placeType === "host_me" ? currentUserId : input.partnerId,
            amenities: [],
            type: placeType === "neutral" ? "hotel_neutral" : "private_space",
            addressPhase1: publicZone,
            addressPhase2: privateAddress,
          },
        resonanceSnapshot:
          input.resonanceSnapshot ||
          reusableExisting?.resonanceSnapshot || [
            "Consentimiento Explícito",
            "Respeto Mutuo",
          ],
        healthPracticesSnapshot:
          input.healthPracticesSnapshot ||
          reusableExisting?.healthPracticesSnapshot,
        exitProtocol:
          input.exitProtocol ||
          reusableExisting?.exitProtocol ||
          "fast_encounter",
        status: reusableExisting ? reusableExisting.status : initialStatus,
        safetyCheck: reusableExisting?.safetyCheck || {
          partyACheckedIn: false,
          partyBCheckedIn: false,
        },
        rendezvousPin: reusableExisting
          ? reusableExisting.rendezvousPin || generatePin()
          : generatePin(),
        safetyWord:
          input.safetyWord ||
          reusableExisting?.safetyWord ||
          "ROJO",
        createdAt: reusableExisting ? reusableExisting.createdAt : now,
        updatedAt: now,
      };
    },
    [authUser, currentUserId, getPactByChatId]
  );

  const createOrUpdatePact = useCallback(
    (input: CreatePactInput): EncounterPact => {
      const pact = buildPactObject(input, "draft");
      pactsRef.current = { ...pactsRef.current, [pact.id]: pact };
      setPacts((prev) => ({
        ...prev,
        [pact.id]: pact,
      }));
      return pact;
    },
    [buildPactObject]
  );

  const proposePact = useCallback(
    (input: CreatePactInput): EncounterPact => {
      const pact = buildPactObject(input, "proposed");
      const proposedPact: EncounterPact = {
        ...pact,
        proposerUid: currentUserId,
        status: "proposed",
        updatedAt: Date.now(),
      };

      pactsRef.current = {
        ...pactsRef.current,
        [proposedPact.id]: proposedPact,
      };
      setPacts((prev) => ({
        ...prev,
        [proposedPact.id]: proposedPact,
      }));

      syncPactCloudAndChat(proposedPact, input.partnerId, true);
      audioEngine.playSignalSent?.();
      return proposedPact;
    },
    [buildPactObject, currentUserId, syncPactCloudAndChat]
  );

  const confirmPact = useCallback(
    async (pactId: string) => {
      const target = pactsRef.current[pactId];
      if (!target) return;

      const now = Date.now();
      const isPartyA = target.partyA.userId === currentUserId;
      const updatedTarget: EncounterPact = {
        ...target,
        partyA: {
          ...target.partyA,
          acceptedAt: isPartyA ? now : target.partyA.acceptedAt || now,
        },
        partyB: {
          ...target.partyB,
          acceptedAt: !isPartyA ? now : target.partyB.acceptedAt || now,
        },
        status: "confirmed",
        confirmedAt: now,
        updatedAt: now,
      };

      pactsRef.current = {
        ...pactsRef.current,
        [pactId]: updatedTarget,
      };
      setPacts((prev) => ({
        ...prev,
        [pactId]: updatedTarget,
      }));

      const partnerId = resolvePartnerId(updatedTarget);
      syncPactCloudAndChat(updatedTarget, partnerId, false);

      audioEngine.playMilestoneConfirm?.();
    },
    [currentUserId, resolvePartnerId, syncPactCloudAndChat]
  );

  // Compatibilidad hacia atrás con llamadas antiguas a acceptPact
  const acceptPact = useCallback(
    async (pactId: string) => {
      await confirmPact(pactId);
    },
    [confirmPact]
  );

  const revealPrivateAddress = useCallback(
    (pactId: string) => {
      const target = pactsRef.current[pactId];
      if (!target) return;

      const updated: EncounterPact = {
        ...target,
        isPrivateAddressRevealed: true,
        updatedAt: Date.now(),
      };

      pactsRef.current = {
        ...pactsRef.current,
        [pactId]: updated,
      };
      setPacts((prev) => ({
        ...prev,
        [pactId]: updated,
      }));

      const partnerId = resolvePartnerId(updated);
      syncPactCloudAndChat(updated, partnerId, false);
      audioEngine.playVaultUnlock?.();
    },
    [resolvePartnerId, syncPactCloudAndChat]
  );

  const checkInCleanExit = useCallback(
    (pactId: string, answer: "safe" | "need_help") => {
      const now = Date.now();
      setPacts((prev) => {
        const target = prev[pactId];
        if (!target) return prev;
        const isPartyA = target.partyA.userId === currentUserId;
        const updated: EncounterPact = {
          ...target,
          safetyCheck: {
            ...target.safetyCheck,
            partyACleanExitAnswer: isPartyA
              ? answer
              : target.safetyCheck.partyACleanExitAnswer,
            partyBCleanExitAnswer: !isPartyA
              ? answer
              : target.safetyCheck.partyBCleanExitAnswer,
          },
          updatedAt: now,
        };
        return {
          ...prev,
          [pactId]: updated,
        };
      });
      audioEngine.playSubBass(50, 0.2);
    },
    [currentUserId]
  );

  const completePact = useCallback(
    (pactId: string, closureNote?: string) => {
      const target = pactsRef.current[pactId];
      if (!target) return;

      const now = Date.now();
      const updated: EncounterPact = {
        ...target,
        status: "completed",
        completedAt: now,
        closureNote: closureNote || target.closureNote,
        updatedAt: now,
      };

      pactsRef.current = {
        ...pactsRef.current,
        [pactId]: updated,
      };
      setPacts((prev) => ({
        ...prev,
        [pactId]: updated,
      }));

      const partnerId = resolvePartnerId(updated);
      syncPactCloudAndChat(updated, partnerId, false);

      // Desbloquear automáticamente testimonio para este contacto
      diaryCtx?.validateEncounter?.(partnerId, "pact_completed");

      const partnerProfile =
        radarCtx?.getProfileById?.(partnerId) ||
        radarCtx?.profiles?.find((p) => p.id === partnerId);

      // Pasar el pacto completado al Historial de Agenda (deduplicado por ticketId)
      const existingEntries = diaryCtx?.diaryEntries || [];
      const alreadyLoggedByTicket = existingEntries.some(
        (e) => e.ticketId === updated.id
      );
      if (!alreadyLoggedByTicket) {
        const legacyUpcoming = existingEntries.find(
          (e) =>
            e.isUpcoming &&
            e.person?.profileId === partnerId &&
            e.tags?.includes("Pacto Express")
        );
        if (legacyUpcoming && diaryCtx?.updateDiaryEntry) {
          diaryCtx.updateDiaryEntry(legacyUpcoming.id, {
            ...legacyUpcoming,
            isUpcoming: false,
            ticketId: updated.id,
          });
        } else if (diaryCtx?.addDiaryEntry) {
          const nowDate = new Date(now);
          diaryCtx.addDiaryEntry({
            person: {
              profileId: partnerId,
              codename: partnerProfile?.codename || partnerId,
              avatarUrl: partnerProfile?.avatarUrl,
              role: partnerProfile?.role,
              age: partnerProfile?.age,
            },
            date: getLocalTodayIso(nowDate),
            time: `${String(nowDate.getHours()).padStart(2, "0")}:${String(
              nowDate.getMinutes()
            ).padStart(2, "0")}`,
            isUpcoming: false,
            ticketId: updated.id,
            location: {
              name:
                updated.publicZone ||
                updated.hostLocation?.addressPhase1 ||
                "Punto acordado",
              category:
                updated.placeType === "host_me"
                  ? "my_place"
                  : updated.placeType === "host_partner"
                  ? "their_place"
                  : "other",
            },
            encounterType: "casual",
            privateNotes: closureNote || "",
            tags: ["Pacto Express"],
          });
        }
      }

      chatCtx?.sendTestimonialPromptMessage?.(
        partnerId,
        partnerProfile?.codename || "tu contacto"
      );

      audioEngine.playSubBass(45, 0.3);
      audioEngine.triggerTacticalPulse();
    },
    [chatCtx, diaryCtx, radarCtx, resolvePartnerId, syncPactCloudAndChat]
  );

  const cancelPact = useCallback(
    (pactId: string) => {
      const target = pactsRef.current[pactId];
      if (!target) return;

      const now = Date.now();
      const updated: EncounterPact = {
        ...target,
        status: "cancelled",
        updatedAt: now,
      };

      pactsRef.current = {
        ...pactsRef.current,
        [pactId]: updated,
      };
      setPacts((prev) => ({
        ...prev,
        [pactId]: updated,
      }));

      const partnerId = resolvePartnerId(updated);
      const legacyUpcoming = (diaryCtx?.diaryEntries || []).find(
        (e) =>
          e.ticketId === updated.id ||
          (e.isUpcoming &&
            e.person?.profileId === partnerId &&
            e.tags?.includes("Pacto Express"))
      );
      if (legacyUpcoming) {
        diaryCtx?.deleteDiaryEntry?.(legacyUpcoming.id);
      }

      syncPactCloudAndChat(updated, partnerId, false);
      audioEngine.playSubBass(40, 0.2);
    },
    [diaryCtx, resolvePartnerId, syncPactCloudAndChat]
  );

  const verifyPactPin = useCallback(
    (pactId: string, enteredPin: string): boolean => {
      const target = pacts[pactId];
      if (!target || !target.rendezvousPin) return false;
      return verifyPin(enteredPin, target.rendezvousPin);
    },
    [pacts]
  );

  const value = useMemo(
    () => ({
      pacts,
      activePact,
      isPactSheetOpen,
      pactSheetChatId,
      pactSheetPartnerId,
      openPactSheet,
      closePactSheet,
      getPactByChatId,
      createOrUpdatePact,
      proposePact,
      acceptPact,
      confirmPact,
      revealPrivateAddress,
      checkInCleanExit,
      completePact,
      cancelPact,
      verifyPactPin,
    }),
    [
      pacts,
      activePact,
      isPactSheetOpen,
      pactSheetChatId,
      pactSheetPartnerId,
      openPactSheet,
      closePactSheet,
      getPactByChatId,
      createOrUpdatePact,
      proposePact,
      acceptPact,
      confirmPact,
      revealPrivateAddress,
      checkInCleanExit,
      completePact,
      cancelPact,
      verifyPactPin,
    ]
  );

  return <PactContext.Provider value={value}>{children}</PactContext.Provider>;
};

export const usePact = (): PactContextType => {
  const context = useContext(PactContext);
  if (!context) {
    throw new Error(
      "usePact debe usarse dentro de un PactProvider en VESSEL App 2026."
    );
  }
  return context;
};
