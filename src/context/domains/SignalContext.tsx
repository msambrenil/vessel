"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import {
  UserSignal,
  SignalIntent,
  SignalTimeframe,
  SignalLocationType,
  SignalVibeTone,
  VesselProfile,
} from "@/types/vessel";
import {
  loadFromStorage,
  saveToStorage,
  STORAGE_KEYS,
} from "@/lib/storage/localStorageSync";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { FREE_TIER_LIMITS } from "@/lib/business/freeTierLimits";
import { useAuth } from "./AuthContext";
import { useRadarMatrix } from "./RadarMatrixContext";
import { useSettingsOptional } from "./SettingsContext";

export interface EnrichedTideCard {
  profile: VesselProfile;
  signal: UserSignal;
  estimatedArrivalMin: number;
  resonatesCount: number;
}

export interface SignalContextType {
  mySignal: UserSignal | null;
  isSignalActive: boolean;
  isSignalBoosted: boolean;
  remainingMinutes: number;
  viewMode: "tide" | "grid";
  setViewMode: (mode: "tide" | "grid") => void;
  isSignalCreatorOpen: boolean;
  setIsSignalCreatorOpen: (open: boolean) => void;
  isRadialMenuOpen: boolean;
  setIsRadialMenuOpen: (open: boolean) => void;
  emitSignal: (params: {
    intent: SignalIntent;
    timeframe: SignalTimeframe;
    locationType: SignalLocationType;
    vibeTone: SignalVibeTone;
    voiceSnippetUrl?: string;
  }) => void;
  quickEmitSignal: (timeframe: SignalTimeframe, intent?: SignalIntent) => void;
  activateSignalFlash: () => void;
  claimWeeklyFreeFlash: () => boolean;
  deactivateSignal: () => void;
  tideCards: EnrichedTideCard[];
  activeTideIndex: number;
  setActiveTideIndex: (idx: number) => void;
}

const SignalContext = createContext<SignalContextType | null>(null);

const TIMEFRAME_DURATIONS_MS: Record<SignalTimeframe, number> = {
  now_30m: 30 * 60 * 1000,
  later_2h: 120 * 60 * 1000,
  tonight: 360 * 60 * 1000,
  weekend: 1440 * 60 * 1000,
};

export const SignalProvider: React.FC<{
  children: React.ReactNode;
  initialViewMode?: "tide" | "grid";
}> = ({ children, initialViewMode = "tide" }) => {
  const { myProfile, currentUserUid, isAuthenticated } = useAuth();
  const { profiles, filteredProfiles } = useRadarMatrix();
  const settings = useSettingsOptional();

  const [mySignal, setMySignal] = useState<UserSignal | null>(null);
  const [viewMode, setViewModeState] = useState<"tide" | "grid">(initialViewMode);
  const [isSignalCreatorOpen, setIsSignalCreatorOpen] = useState(false);
  const [isRadialMenuOpen, setIsRadialMenuOpen] = useState(false);
  const [activeTideIndex, setActiveTideIndex] = useState(0);
  const [nowTimestamp, setNowTimestamp] = useState<number>(0);

  // Restauración simétrica tras el montaje de cliente (Cero desajustes de hidratación SSR)
  useEffect(() => {
    setNowTimestamp(Date.now());

    const cachedSignal = loadFromStorage<UserSignal | null>(STORAGE_KEYS.USER_SIGNAL, null);
    if (cachedSignal && cachedSignal.expiresAt > Date.now() && cachedSignal.isActive) {
      setMySignal(cachedSignal);
    }

    const savedMode = loadFromStorage<"tide" | "grid">(STORAGE_KEYS.TIDE_VIEW_MODE, initialViewMode);
    if (savedMode && savedMode !== initialViewMode) {
      setViewModeState(savedMode);
    }
  }, [initialViewMode]);

  const setViewMode = useCallback((mode: "tide" | "grid") => {
    setViewModeState(mode);
    saveToStorage(STORAGE_KEYS.TIDE_VIEW_MODE, mode);
    audioEngine.playPulse();
  }, []);

  // Intervalo de expiración y cálculo de tiempo restante (protegido contra ejecuciones en segundo plano)
  useEffect(() => {
    const timer = setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      setNowTimestamp(Date.now());
    }, 15000);

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        setNowTimestamp(Date.now());
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  // Comprobar expiración automática
  useEffect(() => {
    if (mySignal && mySignal.isActive && mySignal.expiresAt <= nowTimestamp) {
      // Expiró: pasar silenciosamente a observador
      audioEngine.playSubBass(45, 0.4);
      const expired: UserSignal = {
        ...mySignal,
        isActive: false,
      };
      setMySignal(expired);
      saveToStorage(STORAGE_KEYS.USER_SIGNAL, expired);
    }
  }, [mySignal, nowTimestamp]);

  const isSignalActive = Boolean(mySignal?.isActive && mySignal.expiresAt > nowTimestamp);

  const isSignalBoosted = Boolean(
    mySignal?.isActive &&
      mySignal?.isBoosted &&
      mySignal?.boostExpiresAt &&
      mySignal.boostExpiresAt > nowTimestamp
  );

  const remainingMinutes = useMemo(() => {
    if (!isSignalActive || !mySignal) return 0;
    return Math.max(0, Math.ceil((mySignal.expiresAt - nowTimestamp) / 60000));
  }, [isSignalActive, mySignal, nowTimestamp]);

  const deactivateSignal = useCallback(() => {
    audioEngine.playSubBass(45, 0.35);
    if (mySignal) {
      const updated: UserSignal = { ...mySignal, isActive: false };
      setMySignal(updated);
      saveToStorage(STORAGE_KEYS.USER_SIGNAL, updated);
    } else {
      setMySignal(null);
      saveToStorage(STORAGE_KEYS.USER_SIGNAL, null);
    }
  }, [mySignal]);

  const emitSignal = useCallback(
    ({
      intent,
      timeframe,
      locationType,
      vibeTone,
      voiceSnippetUrl,
    }: {
      intent: SignalIntent;
      timeframe: SignalTimeframe;
      locationType: SignalLocationType;
      vibeTone: SignalVibeTone;
      voiceSnippetUrl?: string;
    }) => {
      const now = Date.now();
      const durationMs = TIMEFRAME_DURATIONS_MS[timeframe] || TIMEFRAME_DURATIONS_MS.now_30m;
      const expiresAt = now + durationMs;

      const newSignal: UserSignal = {
        id: `sig_${now}_${Math.random().toString(36).slice(2, 7)}`,
        userId: currentUserUid || myProfile?.codename || "guest",
        intent,
        timeframe,
        locationType,
        vibeTone,
        voiceSnippetUrl,
        createdAt: now,
        expiresAt,
        isActive: true,
      };

      setMySignal(newSignal);
      saveToStorage(STORAGE_KEYS.USER_SIGNAL, newSignal);
      setIsSignalCreatorOpen(false);
      setIsRadialMenuOpen(false);

      // Feedback acústico de sub-bass a 60 Hz para confirmar emisión
      audioEngine.playSubBass(60, 0.5);
      audioEngine.triggerTacticalPulse();
    },
    [currentUserUid, myProfile?.codename]
  );

  const quickEmitSignal = useCallback(
    (timeframe: SignalTimeframe, intent: SignalIntent = "encounter") => {
      emitSignal({
        intent,
        timeframe,
        locationType: "has_place",
        vibeTone: timeframe === "now_30m" ? "fiery" : "chill",
      });
    },
    [emitSignal]
  );

  const activateSignalFlash = useCallback(() => {
    const boostDurationMs = FREE_TIER_LIMITS.signalFlashDurationMinutes * 60 * 1000;
    const boostExpiresAt = Date.now() + boostDurationMs;
    audioEngine.playSubBass(80);

    if (mySignal && mySignal.isActive) {
      const boosted: UserSignal = {
        ...mySignal,
        isBoosted: true,
        boostExpiresAt,
      };
      setMySignal(boosted);
      saveToStorage(STORAGE_KEYS.USER_SIGNAL, boosted);
    } else {
      const now = Date.now();
      const expiresAt = now + 60 * 60 * 1000;
      const flashSignal: UserSignal = {
        id: `sig_${now}_flash`,
        userId: currentUserUid || myProfile?.codename || "guest",
        intent: "encounter",
        timeframe: "now_30m",
        locationType: "to_decide",
        vibeTone: "fiery",
        createdAt: now,
        expiresAt,
        isActive: true,
        isBoosted: true,
        boostExpiresAt,
      };
      setMySignal(flashSignal);
      saveToStorage(STORAGE_KEYS.USER_SIGNAL, flashSignal);
    }
  }, [mySignal, currentUserUid, myProfile]);

  const claimWeeklyFreeFlash = useCallback((): boolean => {
    if (!settings?.isUnlimited) {
      settings?.openUnlimitedModal();
      return false;
    }
    if (!settings.canClaimWeeklyFlash) {
      audioEngine.playError();
      return false;
    }
    activateSignalFlash();
    settings.markWeeklyFlashClaimed();
    return true;
  }, [settings, activateSignalFlash]);

  // Generación de tarjetas para la Marea a partir de los perfiles cercanos
  const tideCards = useMemo<EnrichedTideCard[]>(() => {
    const sourceProfiles = filteredProfiles !== undefined ? filteredProfiles : profiles;
    const list = sourceProfiles.filter(
      (p) => !p.isCurrentUser && p.id !== currentUserUid && p.codename !== myProfile?.codename
    );

    return list.map((profile, idx) => {
      // Determinación de señales realistas para la comunidad
      let intent: SignalIntent = "encounter";
      let timeframe: SignalTimeframe = "now_30m";
      const hasPlace =
        profile.hosting?.includes("lugar") ||
        profile.hosting?.includes("casa") ||
        profile.hosting?.includes("sitio") ||
        profile.hosting === "host_only" ||
        profile.hosting === "host_and_travel";
      let locationType: SignalLocationType = hasPlace ? "has_place" : "mobile";
      let vibeTone: SignalVibeTone = "fiery";
      let estimatedArrivalMin = Math.max(3, Math.min(25, Math.round((profile.distanceMeters || 100) / 80)));
      let resonatesCount = 4 + (idx % 6);

      if (profile.role === "Top" || profile.role === "Dominant") {
        vibeTone = "intense";
        if (profile.kinks && profile.kinks.length > 0) intent = "kink";
      } else if (profile.role === "Side" || profile.isStealth) {
        intent = "chat";
        timeframe = "later_2h";
        vibeTone = "mysterious";
      } else if (idx % 4 === 1) {
        vibeTone = "playful";
        timeframe = "tonight";
      } else if (idx % 4 === 2) {
        vibeTone = "chill";
        timeframe = "now_30m";
      }

      const signal: UserSignal = {
        id: `sig_peer_${profile.id}`,
        userId: profile.id,
        intent,
        timeframe,
        locationType,
        vibeTone,
        voiceSnippetUrl: profile.voiceVibe?.audioUrl,
        createdAt: Date.now() - idx * 120000,
        expiresAt: Date.now() + 75 * 60000 - idx * 60000,
        isActive: true,
      };

      return {
        profile,
        signal,
        estimatedArrivalMin,
        resonatesCount,
      };
    });
  }, [profiles, filteredProfiles, currentUserUid, myProfile?.codename]);

  // Si el filtrado reduce la cantidad de tarjetas, asegurar que el índice activo no quede fuera de rango
  useEffect(() => {
    if (activeTideIndex >= tideCards.length && tideCards.length > 0) {
      setActiveTideIndex(0);
    }
  }, [tideCards.length, activeTideIndex]);

  const value = useMemo(
    () => ({
      mySignal,
      isSignalActive,
      isSignalBoosted,
      remainingMinutes,
      viewMode,
      setViewMode,
      isSignalCreatorOpen,
      setIsSignalCreatorOpen,
      isRadialMenuOpen,
      setIsRadialMenuOpen,
      emitSignal,
      quickEmitSignal,
      activateSignalFlash,
      claimWeeklyFreeFlash,
      deactivateSignal,
      tideCards,
      activeTideIndex,
      setActiveTideIndex,
    }),
    [
      mySignal,
      isSignalActive,
      isSignalBoosted,
      remainingMinutes,
      viewMode,
      setViewMode,
      isSignalCreatorOpen,
      isRadialMenuOpen,
      emitSignal,
      quickEmitSignal,
      activateSignalFlash,
      claimWeeklyFreeFlash,
      deactivateSignal,
      tideCards,
      activeTideIndex,
    ]
  );

  return <SignalContext.Provider value={value}>{children}</SignalContext.Provider>;
};

export const useSignal = (): SignalContextType => {
  const context = useContext(SignalContext);
  if (!context) {
    throw new Error("useSignal debe usarse dentro de un SignalProvider");
  }
  return context;
};

export const useSignalOptional = (): SignalContextType | null => {
  return useContext(SignalContext);
};
