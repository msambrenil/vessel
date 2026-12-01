"use client";

import React, { createContext, useContext, useState, useMemo, useCallback } from "react";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";

export interface SafetyContextType {
  stealthMode: boolean;
  toggleStealthMode: () => void;
  soundEnabled: boolean;
  toggleSound: () => void;
}

const SafetyContext = createContext<SafetyContextType | undefined>(undefined);

export const SafetyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [stealthMode, setStealthMode] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const toggleStealthMode = useCallback(() => {
    const next = !stealthMode;
    setStealthMode(next);
    if (next) {
      audioEngine.playStateSwitch("dormant");
    } else {
      audioEngine.playSignalSent();
    }
  }, [stealthMode]);

  const toggleSound = useCallback(() => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    audioEngine.setMuted(!next);
  }, [soundEnabled]);

  const value = useMemo<SafetyContextType>(
    () => ({
      stealthMode,
      toggleStealthMode,
      soundEnabled,
      toggleSound,
    }),
    [stealthMode, toggleStealthMode, soundEnabled, toggleSound]
  );

  return <SafetyContext.Provider value={value}>{children}</SafetyContext.Provider>;
};

export const useSafety = (): SafetyContextType => {
  const context = useContext(SafetyContext);
  if (!context) {
    throw new Error("useSafety must be used within a SafetyProvider");
  }
  return context;
};
