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
import { useRadarMatrixOptional } from "./RadarMatrixContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";

const KINK_TO_DESIRE_MAP: Record<string, string> = {
  leather: "kink_leather_gear",
  "physical-wrestling": "kink_body_wrestling",
  darkroom: "kink_darkroom",
  "oral-worship": "kink_oral_worship",
  "sensory-deprivation": "kink_blindfold",
  endurance: "kink_endurance",
  dominant: "power_dominant",
  submissive: "power_submissive",
  switch: "role_versatile",
  "raw-carnal": "role_top",
};

const DESIRE_TO_KINK_MAP: Record<string, string> = Object.fromEntries(
  Object.entries(KINK_TO_DESIRE_MAP).map(([k, d]) => [d, k])
);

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
  const radar = useRadarMatrixOptional();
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

      const mappedKink = DESIRE_TO_KINK_MAP[itemId];
      if (mappedKink && radar?.setKinkPreference) {
        const kinkLevel = preference === "yes" ? "love" : preference === "maybe" ? "curious" : "pass";
        radar.setKinkPreference(mappedKink, kinkLevel);
      }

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
    [radar]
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

      let targetMap: UserDesireMap;
      if (peerMap) {
        targetMap = peerMap;
      } else {
        const peer = radar?.getProfileById
          ? radar.getProfileById(peerId)
          : radar?.profiles?.find((p) => p.id === peerId);

        const dynamicItems: Record<string, DesirePreference> = {
          role_versatile: "yes",
          sensual_slow: "yes",
          health_prep: "yes",
          kink_leather_gear: "yes",
        };

        if (peer?.role) {
          if (peer.role === "Top") dynamicItems.role_top = "yes";
          if (peer.role === "Bottom") dynamicItems.role_bottom = "yes";
          if (
            peer.role === "Versatile" ||
            peer.role === "Vers Top" ||
            peer.role === "Vers Bottom"
          ) {
            dynamicItems.role_versatile = "yes";
          }
        }

        if (peer?.kinkMatrix) {
          for (const [kinkId, level] of Object.entries(peer.kinkMatrix)) {
            const desireId = KINK_TO_DESIRE_MAP[kinkId] || `kink_${kinkId}`;
            if (level === "love") dynamicItems[desireId] = "yes";
            else if (level === "curious") dynamicItems[desireId] = "maybe";
            else if (level === "pass") dynamicItems[desireId] = "no";
          }
        }

        targetMap = {
          userId: peerId,
          updatedAt: Date.now(),
          editCountThisWeek: 1,
          items: dynamicItems,
        };
      }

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
    [cachedResonances, myDesireMap, radar]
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
