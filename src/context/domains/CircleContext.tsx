"use client";

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  useEffect,
} from "react";

import {
  CircleMember,
  MorningReflectionChoice,
  MorningReflectionRecord,
  EncounterPact,
  ChatMessage,
} from "@/types/vessel";
import {
  loadCircleMembers,
  saveCircleMembers,
  addMemberToCircle,
  removeMemberFromCircle,
  loadMorningReflections,
  saveMorningReflections,
  submitMorningReflection as submitReflectionCore,
  identifyExpiredThreads,
  isMorningReflectionEligible,
} from "@/lib/circle/threadLifecycleService";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";

export interface CircleContextType {
  circleMembers: CircleMember[];
  isCircleMember: (partnerId: string) => boolean;
  addToCircle: (member: CircleMember) => void;
  removeFromCircle: (partnerId: string) => void;
  morningReflections: Record<string, MorningReflectionRecord>;
  isMorningModalOpen: boolean;
  activeReflectionPact: EncounterPact | null;
  openMorningModal: (pact: EncounterPact) => void;
  closeMorningModal: () => void;
  submitReflection: (
    pactId: string,
    partnerId: string,
    choice: MorningReflectionChoice,
    options?: {
      partnerCodename?: string;
      avatarUrl?: string;
      simulatedPartnerChoice?: MorningReflectionChoice;
    }
  ) => Promise<"matched" | "silent_purged" | "pending">;
  checkAndPurgeExpiredThreads: (
    allMessages: Record<string, ChatMessage[]>,
    pacts: Record<string, EncounterPact>,
    onPurgeChat: (partnerId: string) => void
  ) => string[];
}

const CircleContext = createContext<CircleContextType | null>(null);

export const CircleProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [circleMembers, setCircleMembers] = useState<CircleMember[]>(() => {
    return loadCircleMembers();
  });

  const [morningReflections, setMorningReflections] = useState<
    Record<string, MorningReflectionRecord>
  >(() => {
    return loadMorningReflections();
  });

  const [isMorningModalOpen, setIsMorningModalOpen] = useState(false);
  const [activeReflectionPact, setActiveReflectionPact] =
    useState<EncounterPact | null>(null);

  // Guardar en storage al actualizar
  useEffect(() => {
    saveCircleMembers(circleMembers);
  }, [circleMembers]);

  useEffect(() => {
    saveMorningReflections(morningReflections);
  }, [morningReflections]);

  const isCircleMember = useCallback(
    (partnerId: string): boolean => {
      return circleMembers.some((m) => m.partnerId === partnerId);
    },
    [circleMembers]
  );

  const addToCircle = useCallback((member: CircleMember) => {
    setCircleMembers((prev) => addMemberToCircle(member, prev));
    audioEngine.playSubBass(55, 0.4);
    audioEngine.triggerTacticalPulse();
  }, []);

  const removeFromCircle = useCallback((partnerId: string) => {
    setCircleMembers((prev) => removeMemberFromCircle(partnerId, prev));
    audioEngine.playSubBass(40, 0.2);
  }, []);

  const openMorningModal = useCallback((pact: EncounterPact) => {
    setActiveReflectionPact(pact);
    setIsMorningModalOpen(true);
    audioEngine.playSubBass(60, 0.25);
  }, []);

  const closeMorningModal = useCallback(() => {
    setIsMorningModalOpen(false);
    setActiveReflectionPact(null);
  }, []);

  const submitReflection = useCallback(
    async (
      pactId: string,
      partnerId: string,
      choice: MorningReflectionChoice,
      options?: {
        partnerCodename?: string;
        avatarUrl?: string;
        simulatedPartnerChoice?: MorningReflectionChoice;
      }
    ): Promise<"matched" | "silent_purged" | "pending"> => {
      const res = submitReflectionCore(pactId, partnerId, choice, {
        ...options,
        currentRecords: morningReflections,
      });

      setMorningReflections((prev) => ({
        ...prev,
        [pactId]: res.record,
      }));

      if (res.outcome === "matched" && res.circleMember) {
        setCircleMembers((prev) => addMemberToCircle(res.circleMember!, prev));
        audioEngine.playSubBass(65, 0.5);
        audioEngine.triggerTacticalPulse();
      } else if (res.outcome === "silent_purged") {
        // Purga silenciosa: feedback sutil sin rechazos estridentes
        audioEngine.playSubBass(40, 0.15);
      }

      closeMorningModal();
      return res.outcome;
    },
    [morningReflections, closeMorningModal]
  );

  const checkAndPurgeExpiredThreads = useCallback(
    (
      allMessages: Record<string, ChatMessage[]>,
      pacts: Record<string, EncounterPact>,
      onPurgeChat: (partnerId: string) => void
    ): string[] => {
      const memberIds = new Set(circleMembers.map((m) => m.partnerId));
      const expired = identifyExpiredThreads(allMessages, pacts, memberIds);

      expired.forEach((partnerId) => {
        onPurgeChat(partnerId);
      });

      return expired;
    },
    [circleMembers]
  );

  const value = useMemo(
    () => ({
      circleMembers,
      isCircleMember,
      addToCircle,
      removeFromCircle,
      morningReflections,
      isMorningModalOpen,
      activeReflectionPact,
      openMorningModal,
      closeMorningModal,
      submitReflection,
      checkAndPurgeExpiredThreads,
    }),
    [
      circleMembers,
      isCircleMember,
      addToCircle,
      removeFromCircle,
      morningReflections,
      isMorningModalOpen,
      activeReflectionPact,
      openMorningModal,
      closeMorningModal,
      submitReflection,
      checkAndPurgeExpiredThreads,
    ]
  );

  return (
    <CircleContext.Provider value={value}>{children}</CircleContext.Provider>
  );
};

export const useCircle = (): CircleContextType => {
  const ctx = useContext(CircleContext);
  if (!ctx) {
    throw new Error("useCircle debe usarse dentro de un CircleProvider");
  }
  return ctx;
};

export const useCircleOptional = (): CircleContextType | null => {
  return useContext(CircleContext);
};
