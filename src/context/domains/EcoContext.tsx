"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from "react";
import { DailyEcoPrompt, EcoAudioAnswer } from "@/types/vessel";
import {
  getDailyEcoPrompt,
  isEchoRitualLive,
  getEcoAnswersForPrompt,
  saveUserEcoAnswer,
  recordEcoReactionPulse,
  generateSyntheticWaveform,
} from "@/lib/eco/ecoService";
import { useAuth } from "./AuthContext";
import { loadFromStorage, STORAGE_KEYS } from "@/lib/storage/localStorageSync";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";

export interface EcoContextType {
  todayPrompt: DailyEcoPrompt;
  isEchoLive: boolean;
  hoursRemaining: number;
  answers: EcoAudioAnswer[];
  myAnswer: EcoAudioAnswer | null;
  hasContributed: boolean;
  isEcoModalOpen: boolean;
  openEcoModal: () => void;
  closeEcoModal: () => void;
  activePlayingAnswerId: string | null;
  playAnswer: (answer: EcoAudioAnswer) => void;
  pauseAnswer: () => void;
  recordAndSubmitAnswer: (data: {
    durationSeconds: number;
    transcriptionSnippet?: string;
    audioUrl?: string;
  }) => Promise<EcoAudioAnswer>;
  reactWithPulse: (answerId: string) => Promise<void>;
  isLoadingAnswers: boolean;
}

const EcoContext = createContext<EcoContextType | null>(null);

export const EcoProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { myProfile, currentUserUid } = useAuth();

  const [todayPrompt] = useState<DailyEcoPrompt>(() => getDailyEcoPrompt());
  const [ritualState, setRitualState] = useState(() => isEchoRitualLive());
  const [isEcoModalOpen, setIsEcoModalOpen] = useState(false);
  const [isLoadingAnswers, setIsLoadingAnswers] = useState(false);
  const [answers, setAnswers] = useState<EcoAudioAnswer[]>(() =>
    getEcoAnswersForPrompt(todayPrompt.id, currentUserUid)
  );
  const [activePlayingAnswerId, setActivePlayingAnswerId] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playbackTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Carga de la respuesta propia persistida para la fecha actual
  const [myAnswer, setMyAnswer] = useState<EcoAudioAnswer | null>(() => {
    const cached = loadFromStorage<EcoAudioAnswer | null>(STORAGE_KEYS.USER_ECO_ANSWER, null);
    if (cached && cached.ecoPromptId === todayPrompt.id) {
      return cached;
    }
    return null;
  });

  const hasContributed = Boolean(myAnswer && myAnswer.ecoPromptId === todayPrompt.id);

  // Actualización periódica de la ventana en vivo (con protección en segundo plano)
  useEffect(() => {
    const interval = setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      setRitualState(isEchoRitualLive());
    }, 60000);

    const handleVisibility = () => {
      if (typeof document !== "undefined" && document.visibilityState === "visible") {
        setRitualState(isEchoRitualLive());
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  // Carga de respuestas comunitarias para el prompt activo
  const refreshAnswers = useCallback(() => {
    const list = getEcoAnswersForPrompt(todayPrompt.id, currentUserUid);
    setAnswers(list);
  }, [todayPrompt.id, currentUserUid]);

  useEffect(() => {
    refreshAnswers();
  }, [refreshAnswers]);

  const openEcoModal = useCallback(() => {
    audioEngine.playSubBass(55, 0.3);
    setIsEcoModalOpen(true);
  }, []);

  const closeEcoModal = useCallback(() => {
    if (activePlayingAnswerId) {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      if (playbackTimerRef.current) {
        clearTimeout(playbackTimerRef.current);
      }
      setActivePlayingAnswerId(null);
    }
    setIsEcoModalOpen(false);
  }, [activePlayingAnswerId]);

  const playAnswer = useCallback((answer: EcoAudioAnswer) => {
    audioEngine.playSubBass(60, 0.25);
    setActivePlayingAnswerId(answer.id);

    if (playbackTimerRef.current) {
      clearTimeout(playbackTimerRef.current);
    }

    try {
      if (!audioRef.current) {
        audioRef.current = new Audio();
      }
      audioRef.current.src = answer.audioUrl;
      audioRef.current.play().catch(() => {
        // En caso de bloqueo por política de autoplay o url mock, temporizador de fallback
        playbackTimerRef.current = setTimeout(() => {
          setActivePlayingAnswerId(null);
        }, answer.durationSeconds * 1000);
      });

      audioRef.current.onended = () => {
        setActivePlayingAnswerId(null);
      };
    } catch {
      playbackTimerRef.current = setTimeout(() => {
        setActivePlayingAnswerId(null);
      }, answer.durationSeconds * 1000);
    }
  }, []);

  const pauseAnswer = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    if (playbackTimerRef.current) {
      clearTimeout(playbackTimerRef.current);
    }
    setActivePlayingAnswerId(null);
  }, []);

  const recordAndSubmitAnswer = useCallback(
    async ({
      durationSeconds,
      transcriptionSnippet,
      audioUrl,
    }: {
      durationSeconds: number;
      transcriptionSnippet?: string;
      audioUrl?: string;
    }): Promise<EcoAudioAnswer> => {
      const now = Date.now();
      const answer: EcoAudioAnswer = {
        id: `eco_ans_${now}_${Math.random().toString(36).slice(2, 6)}`,
        ecoPromptId: todayPrompt.id,
        userId: currentUserUid || "anon_user",
        userCodename: myProfile?.codename || "ANÓNIMO",
        userAvatarUrl:
          myProfile?.avatarUrl ||
          "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80",
        userRole: myProfile?.role || "Versatile",
        audioUrl: audioUrl || "https://actions.google.com/sounds/v1/ambiences/coffee_shop.ogg",
        waveform: generateSyntheticWaveform(24),
        durationSeconds: Math.max(5, Math.min(15, Math.round(durationSeconds))),
        transcriptionSnippet: transcriptionSnippet || "Voz compartida en el ritual de las 20:00",
        reactionPulsesCount: 0,
        createdAt: now,
        userDistanceMeters: 0,
      };

      saveUserEcoAnswer(answer);
      setMyAnswer(answer);
      setAnswers((prev) => [answer, ...prev.filter((a) => a.id !== answer.id)]);

      // Feedback acústico de confirmación del ritual
      audioEngine.playSubBass(70, 0.5);
      audioEngine.triggerTacticalPulse();

      return answer;
    },
    [currentUserUid, myProfile, todayPrompt.id]
  );

  const reactWithPulse = useCallback(async (answerId: string) => {
    audioEngine.triggerTacticalPulse();
    audioEngine.playPulse();

    const newCount = recordEcoReactionPulse(answerId);
    setAnswers((prev) =>
      prev.map((item) => (item.id === answerId ? { ...item, reactionPulsesCount: newCount } : item))
    );
  }, []);

  const value = useMemo(
    () => ({
      todayPrompt,
      isEchoLive: ritualState.isLive,
      hoursRemaining: ritualState.hoursRemaining,
      answers,
      myAnswer,
      hasContributed,
      isEcoModalOpen,
      openEcoModal,
      closeEcoModal,
      activePlayingAnswerId,
      playAnswer,
      pauseAnswer,
      recordAndSubmitAnswer,
      reactWithPulse,
      isLoadingAnswers,
    }),
    [
      todayPrompt,
      ritualState,
      answers,
      myAnswer,
      hasContributed,
      isEcoModalOpen,
      openEcoModal,
      closeEcoModal,
      activePlayingAnswerId,
      playAnswer,
      pauseAnswer,
      recordAndSubmitAnswer,
      reactWithPulse,
      isLoadingAnswers,
    ]
  );

  return <EcoContext.Provider value={value}>{children}</EcoContext.Provider>;
};

export const useEco = (): EcoContextType => {
  const context = useContext(EcoContext);
  if (!context) {
    throw new Error("[VESSEL 2026] useEco() debe consumirse dentro de un EcoProvider.");
  }
  return context;
};
