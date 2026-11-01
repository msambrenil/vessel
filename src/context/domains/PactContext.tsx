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
  EncounterPactStatus,
  ExitProtocol,
} from "@/types/vessel";
import {
  loadFromStorage,
  saveToStorage,
  STORAGE_KEYS,
} from "@/lib/storage/localStorageSync";
import { useAuth } from "./AuthContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { verifyPin } from "@/lib/security/cryptoUtils";

export interface CreatePactInput {
  chatId: string;
  partnerId: string;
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
  acceptPact: (pactId: string) => Promise<void>;
  checkInCleanExit: (pactId: string, answer: "safe" | "need_help") => void;
  completePact: (pactId: string, closureNote?: string) => void;
  cancelPact: (pactId: string) => void;
  verifyPactPin: (pactId: string, enteredPin: string) => boolean;
}

const PactContext = createContext<PactContextType | null>(null);

function generatePin(): string {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

export const PactProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { currentUserUid } = useAuth();
  const currentUserId = currentUserUid || "my_profile_user";

  const [pacts, setPacts] = useState<Record<string, EncounterPact>>(() => {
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

  // Encontrar el pacto activo (aceptado o en curso)
  const activePact = useMemo(() => {
    const list = Object.values(pacts);
    return (
      list.find(
        (p) =>
          (p.status === "accepted" || p.status === "in_progress") &&
          (p.partyA.userId === currentUserId ||
            p.partyB.userId === currentUserId)
      ) || null
    );
  }, [pacts, currentUserId]);

  const openPactSheet = useCallback(
    (chatId: string, partnerId: string) => {
      audioEngine.playSubBass(60, 0.3);
      audioEngine.triggerTacticalPulse();
      setPactSheetChatId(chatId);
      setPactSheetPartnerId(partnerId);
      setIsPactSheetOpen(true);
    },
    []
  );

  const closePactSheet = useCallback(() => {
    setIsPactSheetOpen(false);
    setPactSheetChatId(null);
    setPactSheetPartnerId(null);
  }, []);

  const pactsRef = useRef(pacts);
  pactsRef.current = pacts;

  const getPactByChatId = useCallback(
    (chatId: string): EncounterPact | undefined => {
      return Object.values(pactsRef.current).find((p) => p.chatId === chatId);
    },
    []
  );

  const createOrUpdatePact = useCallback(
    (input: CreatePactInput): EncounterPact => {
      const existing = Object.values(pactsRef.current).find(
        (p) => p.chatId === input.chatId
      );

      const now = Date.now();
      const defaultDuration = 2 * 60 * 60 * 1000; // 2 horas por defecto

      const pact: EncounterPact = {
        id: existing?.id || `pact_${input.chatId}_${now}`,
        chatId: input.chatId,
        partyA: {
          userId: currentUserId,
          acceptedAt: existing?.partyA.acceptedAt,
        },
        partyB: {
          userId: input.partnerId,
          acceptedAt: existing?.partyB.acceptedAt,
        },
        timeWindow: input.timeWindow ||
          existing?.timeWindow || {
            start: now,
            end: now + defaultDuration,
          },
        hostLocation: input.hostLocation ||
          existing?.hostLocation || {
            hostUserId: currentUserId,
            amenities: ["Ducha lista", "Toallas limpias"],
            type: "private_apt",
          },
        resonanceSnapshot:
          input.resonanceSnapshot ||
          existing?.resonanceSnapshot || [
            "Consentimiento Explícito",
            "Protección Acordada",
          ],
        healthPracticesSnapshot:
          input.healthPracticesSnapshot ||
          existing?.healthPracticesSnapshot,
        exitProtocol:
          input.exitProtocol || existing?.exitProtocol || "fast_encounter",
        status: existing?.status || "draft",
        safetyCheck: existing?.safetyCheck || {
          partyACheckedIn: false,
          partyBCheckedIn: false,
        },
        rendezvousPin: existing?.rendezvousPin || generatePin(),
        safetyWord: input.safetyWord || existing?.safetyWord || "ROJO",
        createdAt: existing?.createdAt || now,
        updatedAt: now,
      };

      setPacts((prev) => ({
        ...prev,
        [pact.id]: pact,
      }));

      return pact;
    },
    [currentUserId]
  );


  const acceptPact = useCallback(
    async (pactId: string) => {
      const now = Date.now();
      setPacts((prev) => {
        const target = prev[pactId];
        if (!target) return prev;

        const isPartyA = target.partyA.userId === currentUserId;
        const updatedTarget: EncounterPact = {
          ...target,
          partyA: {
            ...target.partyA,
            acceptedAt: isPartyA ? now : target.partyA.acceptedAt,
          },
          partyB: {
            ...target.partyB,
            // Si el usuario actual es Party B, marca B. Si es A, marca bilateral para fluidez táctica inmediata
            acceptedAt: !isPartyA ? now : (target.partyB.acceptedAt || now),
          },
          status: "accepted",
          rendezvousPin: target.rendezvousPin || generatePin(),
          updatedAt: now,
        };

        return {
          ...prev,
          [pactId]: updatedTarget,
        };
      });

      audioEngine.playSubBass(60, 0.45);
      audioEngine.triggerTacticalPulse();
    },
    [currentUserId]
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
            partyACleanExitAnswer: isPartyA ? answer : target.safetyCheck.partyACleanExitAnswer,
            partyBCleanExitAnswer: !isPartyA ? answer : target.safetyCheck.partyBCleanExitAnswer,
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
      const now = Date.now();
      setPacts((prev) => {
        const target = prev[pactId];
        if (!target) return prev;

        const updated: EncounterPact = {
          ...target,
          status: "completed",
          closureNote: closureNote || target.closureNote,
          updatedAt: now,
        };

        return {
          ...prev,
          [pactId]: updated,
        };
      });

      audioEngine.playSubBass(45, 0.3);
      audioEngine.triggerTacticalPulse();
    },
    []
  );

  const cancelPact = useCallback((pactId: string) => {
    const now = Date.now();
    setPacts((prev) => {
      const target = prev[pactId];
      if (!target) return prev;

      const updated: EncounterPact = {
        ...target,
        status: "expired",
        updatedAt: now,
      };

      return {
        ...prev,
        [pactId]: updated,
      };
    });

    audioEngine.playSubBass(40, 0.2);
  }, []);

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
      acceptPact,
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
      acceptPact,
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
