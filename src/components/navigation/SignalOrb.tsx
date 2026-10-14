"use client";

import React, { useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useSignal } from "@/context/VesselContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { Radio, Flame, Sparkles } from "lucide-react";

export const SignalOrb: React.FC = () => {
  const {
    isSignalActive: contextIsSignalActive,
    isSignalBoosted: contextIsSignalBoosted,
    mySignal: contextMySignal,
    remainingMinutes: contextRemainingMinutes,
    setIsSignalCreatorOpen,
    setIsRadialMenuOpen,
  } = useSignal();

  const [isMounted, setIsMounted] = useState(false);

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  const isSignalActive = isMounted && contextIsSignalActive;
  const isSignalBoosted = isMounted && contextIsSignalBoosted;
  const mySignal = isMounted ? contextMySignal : null;
  const remainingMinutes = isMounted ? contextRemainingMinutes : 0;

  const longPressTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isLongPressRef = useRef(false);
  const touchStartYRef = useRef<number | null>(null);
  const isSwipedUpRef = useRef(false);
  const [isPressing, setIsPressing] = useState(false);

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    touchStartYRef.current = e.clientY;
    isSwipedUpRef.current = false;
    isLongPressRef.current = false;
    setIsPressing(true);

    longPressTimerRef.current = setTimeout(() => {
      isLongPressRef.current = true;
      audioEngine.triggerTacticalPulse();
      audioEngine.playSubBass(55, 0.25);
      setIsRadialMenuOpen(true);
      setIsPressing(false);
    }, 450);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (touchStartYRef.current !== null && !isSwipedUpRef.current) {
      const deltaY = e.clientY - touchStartYRef.current;
      // Gesto Swipe Up (Flick vertical hacia arriba > 32px): abre el Hub Táctico al pulgar
      if (deltaY < -32) {
        isSwipedUpRef.current = true;
        setIsPressing(false);
        if (longPressTimerRef.current) {
          clearTimeout(longPressTimerRef.current);
          longPressTimerRef.current = null;
        }
        audioEngine.triggerTacticalPulse();
        audioEngine.playSubBass(65, 0.2);
        window.dispatchEvent(new CustomEvent("vessel:open-user-menu"));
      }
    }
  };

  const handlePointerUp = () => {
    setIsPressing(false);
    touchStartYRef.current = null;
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }

    if (isSwipedUpRef.current) {
      isSwipedUpRef.current = false;
      return;
    }

    if (!isLongPressRef.current) {
      audioEngine.playPulse();
      setIsSignalCreatorOpen(true);
    }
  };

  const handlePointerCancel = () => {
    setIsPressing(false);
    touchStartYRef.current = null;
    isSwipedUpRef.current = false;
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  // Cadencia de respiración según la urgencia y estado
  const shouldReduceMotion = useReducedMotion();
  const isFastPaced = mySignal?.timeframe === "now_30m";
  const isTonight = mySignal?.timeframe === "tonight";
  const breathDuration = isFastPaced ? 1.2 : isTonight ? 3.5 : isSignalActive ? 2.5 : 0;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      audioEngine.playPulse();
      setIsSignalCreatorOpen(true);
    }
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    audioEngine.triggerTacticalPulse();
    audioEngine.playSubBass(55, 0.25);
    setIsRadialMenuOpen(true);
  };

  return (
    <div className="relative flex flex-col items-center justify-center -top-3 z-30 group">
      {/* Indicador Gestual de Despliegue del Bento (Flick Up Hint al Pulgar) */}
      <div
        className="absolute -top-3.5 flex items-center gap-0.5 text-[8px] font-mono text-neutral-400 uppercase tracking-widest pointer-events-none opacity-80 group-hover:opacity-100 transition-opacity"
        aria-hidden="true"
      >
        <span className="text-electricViolet-glow font-black animate-bounce">▲</span>
        <span className="hidden sm:inline">HUB</span>
      </div>

      {/* Botón Central del Orbe */}
      <motion.button
        type="button"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onPointerLeave={handlePointerCancel}
        onKeyDown={handleKeyDown}
        onContextMenu={handleContextMenu}
        whileTap={{ scale: 0.9 }}
        animate={{
          scale: isPressing
            ? 0.92
            : isSignalActive && !shouldReduceMotion
            ? [1, isFastPaced ? 1.22 : 1.16, 1, isFastPaced ? 1.12 : 1.08, 1]
            : 1,
        }}
        transition={
          isSignalActive && !shouldReduceMotion
            ? {
                repeat: Infinity,
                duration: breathDuration,
                times: [0, 0.15, 0.3, 0.45, 1],
                ease: "easeOut",
              }
            : { duration: 0.15 }
        }
        className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center transition-colors cursor-pointer select-none focus:outline-none focus-visible:ring-2 ${
          isSignalActive
            ? "bg-gradient-to-tr from-emerald-950 via-emerald-600 to-mintNeon text-white border-2 border-mintNeon shadow-[0_0_35px_rgba(0,255,178,0.7)] focus-visible:ring-mintNeon"
            : "bg-gradient-to-b from-obsidian-surface via-obsidian-deep to-black text-neutral-300 border border-white/20 shadow-[0_0_15px_rgba(0,0,0,0.8)] hover:border-electricViolet/40 hover:text-white focus-visible:ring-electricViolet"
        }`}
        aria-label={
          isSignalActive
            ? `Orbe de Señal Activa (${mySignal?.intent}, ${remainingMinutes}m restantes)`
            : "Orbe de Señal Inactiva (Tap para configurar, Mantener para menú rápido)"
        }
      >
        {/* Halo exterior: onda expansiva verde sincronizada con el latido */}
        {isSignalActive && !shouldReduceMotion && (
          <>
            <motion.div
              animate={{
                scale: [1, isFastPaced ? 1.8 : 1.65],
                opacity: [0.75, 0],
              }}
              transition={{
                repeat: Infinity,
                duration: breathDuration,
                ease: "easeOut",
              }}
              className="absolute inset-0 rounded-full bg-mintNeon/45 pointer-events-none"
            />
            <motion.div
              animate={{
                scale: [1, isFastPaced ? 1.45 : 1.35],
                opacity: [0.6, 0],
              }}
              transition={{
                repeat: Infinity,
                duration: breathDuration,
                delay: breathDuration * 0.3,
                ease: "easeOut",
              }}
              className="absolute inset-0 rounded-full border-2 border-mintNeon pointer-events-none"
            />
          </>
        )}

        {/* Icono Central */}
        <div className="relative z-10 flex flex-col items-center justify-center">
          {isSignalActive ? (
            mySignal?.intent === "encounter" ? (
              <Flame className="w-6 h-6 text-white drop-shadow-[0_0_8px_rgba(0,255,178,0.9)]" />
            ) : (
              <Radio className="w-6 h-6 text-white drop-shadow-[0_0_8px_rgba(0,255,178,0.9)]" />
            )
          ) : (
            <Sparkles className="w-5 h-5 text-neutral-400 group-hover:text-white" />
          )}
        </div>

        {/* Badge Dinámico de Tiempo Restante */}
        {isSignalActive && remainingMinutes > 0 && (
          <span className="absolute -bottom-1 z-20 px-1.5 py-0.2 rounded-full bg-black/90 border border-mintNeon text-[9px] font-mono font-black text-mintNeon shadow-sm">
            {remainingMinutes}m
          </span>
        )}

        {/* Badge de Destello de Señal (Boost 30m) */}
        {isSignalActive && isSignalBoosted && (
          <span
            data-testid="signal-flash-badge"
            className="absolute -top-1 -right-1 z-20 px-1.5 py-0.2 rounded-full bg-amber-400 border border-amber-300 text-[8px] font-mono font-black text-black shadow-[0_0_10px_rgba(251,191,36,0.8)] animate-pulse"
          >
            ⚡BOOST
          </span>
        )}
      </motion.button>

      {/* Rótulo Inferior */}
      <span
        className={`text-[9px] font-mono uppercase tracking-widest font-bold mt-1 ${
          isSignalActive ? "text-mintNeon" : "text-neutral-400"
        }`}
      >
        {isSignalActive ? mySignal?.intent : "SEÑAL"}
      </span>
    </div>
  );
};
