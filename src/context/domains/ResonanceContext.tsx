"use client";

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
} from "react";
import { UserDesireMap, DesirePreference, ResonanceResult } from "@/types/vessel";
import {
  loadUserDesireMap,
  saveUserDesireMap,
  calculateSymmetricResonance,
  createDefaultDesireMap,
} from "@/lib/resonance/resonanceService";
import { useAuth } from "./AuthContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";

export interface ResonanceContextType {
  myDesireMap: UserDesireMap;
  updateDesirePreference: (itemId: string, preference: DesirePreference) => void;
  resetDesireMap: () => void;
  isDesireMapOpen: boolean;
  openDesireMap: () => void;
  closeDesireMap: () => void;
  isSparkModalOpen: boolean;
  sparkChatId: string | null;
  openSparkModal: (chatId?: string) => void;
  closeSparkModal: () => void;
  calculateResonanceWith: (peerId: string, peerMap?: UserDesireMap) => Promise<ResonanceResult>;
  cachedResonances: Record<string, ResonanceResult>;
}

const ResonanceContext = createContext<ResonanceContextType | null>(null);

export const ResonanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUserUid } = useAuth();
  const userId = currentUserUid || "my_profile_user";

  const [myDesireMap, setMyDesireMap] = useState<UserDesireMap>(() =>
    loadUserDesireMap(userId)
  );

  const [isDesireMapOpen, setIsDesireMapOpen] = useState(false);
  const [isSparkModalOpen, setIsSparkModalOpen] = useState(false);
  const [sparkChatId, setSparkChatId] = useState<string | null>(null);
  const [cachedResonances, setCachedResonances] = useState<Record<string, ResonanceResult>>({});

  const updateDesirePreference = useCallback(
    (itemId: string, preference: DesirePreference) => {
      audioEngine.playSubBass(50, 0.2);
      audioEngine.triggerTacticalPulse();

      setMyDesireMap((prev) => {
        const updatedItems = { ...prev.items, [itemId]: preference };
        const updated: UserDesireMap = {
          ...prev,
          items: updatedItems,
          updatedAt: Date.now(),
        };
        saveUserDesireMap(updated);
        return updated;
      });
    },
    []
  );

  const resetDesireMap = useCallback(() => {
    const fresh = createDefaultDesireMap(userId);
    setMyDesireMap(fresh);
    saveUserDesireMap(fresh);
    audioEngine.playSubBass(45, 0.3);
  }, [userId]);

  const openDesireMap = useCallback(() => {
    audioEngine.playSubBass(60, 0.3);
    setIsDesireMapOpen(true);
  }, []);

  const closeDesireMap = useCallback(() => {
    setIsDesireMapOpen(false);
  }, []);

  const openSparkModal = useCallback((chatId?: string) => {
    setSparkChatId(chatId || null);
    audioEngine.playSubBass(75, 0.3);
    audioEngine.triggerTacticalPulse();
    setIsSparkModalOpen(true);
  }, []);

  const closeSparkModal = useCallback(() => {
    setIsSparkModalOpen(false);
    setSparkChatId(null);
  }, []);

  const calculateResonanceWith = useCallback(
    async (peerId: string, peerMap?: UserDesireMap): Promise<ResonanceResult> => {
      if (cachedResonances[peerId]) {
        return cachedResonances[peerId];
      }

      // Si se provee mapa del peer, cálculo simétrico local inmediato
      const targetMap: UserDesireMap = peerMap || {
        userId: peerId,
        updatedAt: Date.now(),
        editCountThisWeek: 1,
        items: {
          role_versatile: "yes",
          sensual_slow: "yes",
          health_prep: "yes",
          kink_leather_gear: "yes",
        },
      };

      try {
        const res = await fetch("/api/resonance/calculate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            myDesireMap,
            targetDesireMap: targetMap,
          }),
        });

        if (res.ok) {
          const data = await res.json();
          if (data.success && data.resonance) {
            setCachedResonances((prev) => ({ ...prev, [peerId]: data.resonance }));
            return data.resonance;
          }
        }
      } catch {
        // Fallback local en caso de error de red o testing unitario
      }

      const fallback = calculateSymmetricResonance(myDesireMap, targetMap);
      setCachedResonances((prev) => ({ ...prev, [peerId]: fallback }));
      return fallback;
    },
    [cachedResonances, myDesireMap]
  );

  const value = useMemo(
    () => ({
      myDesireMap,
      updateDesirePreference,
      resetDesireMap,
      isDesireMapOpen,
      openDesireMap,
      closeDesireMap,
      isSparkModalOpen,
      sparkChatId,
      openSparkModal,
      closeSparkModal,
      calculateResonanceWith,
      cachedResonances,
    }),
    [
      myDesireMap,
      updateDesirePreference,
      resetDesireMap,
      isDesireMapOpen,
      openDesireMap,
      closeDesireMap,
      isSparkModalOpen,
      sparkChatId,
      openSparkModal,
      closeSparkModal,
      calculateResonanceWith,
      cachedResonances,
    ]
  );

  return <ResonanceContext.Provider value={value}>{children}</ResonanceContext.Provider>;
};

export const useResonance = (): ResonanceContextType => {
  const context = useContext(ResonanceContext);
  if (!context) {
    throw new Error("[VESSEL 2026] useResonance() debe consumirse dentro de un ResonanceProvider.");
  }
  return context;
};
