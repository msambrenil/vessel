"use client";

import React, { useRef, useState } from "react";
import { motion } from "framer-motion";
import { useSignal } from "@/context/VesselContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { Radio, Flame, Sparkles } from "lucide-react";

export const SignalOrb: React.FC = () => {
  const {
    isSignalActive,
    isSignalBoosted,
    mySignal,
    remainingMinutes,
    setIsSignalCreatorOpen,
    setIsRadialMenuOpen,
  } = useSignal();

  const longPressTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isLongPressRef = useRef(false);
  const [isPressing, setIsPressing] = useState(false);

  const handlePointerDown = () => {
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

  const handlePointerUp = () => {
    setIsPressing(false);
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }

    if (!isLongPressRef.current) {
      audioEngine.playPulse();
      setIsSignalCreatorOpen(true);
    }
  };

  const handlePointerCancel = () => {
    setIsPressing(false);
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  // Cadencia de respiración según la urgencia
  const isFastPaced = mySignal?.timeframe === "now_30m";
  const breathDuration = isFastPaced ? 1.4 : isSignalActive ? 2.8 : 4.5;

  return (
    <div className="relative flex flex-col items-center justify-center -top-3 z-30">
      {/* Botón Central del Orbe */}
      <motion.button
        type="button"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onPointerLeave={handlePointerCancel}
        whileTap={{ scale: 0.9 }}
        animate={{
          scale: isPressing ? 0.92 : [1, isSignalActive ? 1.08 : 1.03, 1],
        }}
        transition={{
          repeat: Infinity,
          repeatType: "reverse",
          duration: breathDuration,
          ease: "easeInOut",
        }}
        className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center transition-all cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-electricViolet ${
          isSignalActive
            ? "bg-gradient-to-tr from-obsidian-deep via-electricViolet/40 to-electricViolet text-white border-2 border-electricViolet-glow shadow-[0_0_30px_rgba(168,85,247,0.6)]"
            : "bg-gradient-to-b from-obsidian-surface via-obsidian-deep to-black text-neutral-300 border border-white/20 shadow-[0_0_15px_rgba(0,0,0,0.8)]"
        }`}
        aria-label={
          isSignalActive
            ? `Orbe de Señal Activa (${mySignal?.intent}, ${remainingMinutes}m restantes)`
            : "Orbe de Señal Inactiva (Tap para configurar, Mantener para menú rápido)"
        }
      >
        {/* Halo exterior respirante */}
        {isSignalActive && (
          <motion.div
            animate={{
              scale: [1, 1.4, 1],
              opacity: [0.6, 0.1, 0.6],
            }}
            transition={{
              repeat: Infinity,
              duration: breathDuration,
              ease: "easeInOut",
            }}
            className="absolute inset-0 rounded-full bg-electricViolet/30 pointer-events-none filter blur-sm"
          />
        )}

        {/* Icono Central */}
        <div className="relative z-10 flex flex-col items-center justify-center">
          {isSignalActive ? (
            mySignal?.intent === "encounter" ? (
              <Flame className="w-6 h-6 text-bloodNeon drop-shadow-[0_0_8px_rgba(255,0,85,0.8)]" />
            ) : (
              <Radio className="w-6 h-6 text-electricViolet-glow animate-pulse" />
            )
          ) : (
            <Sparkles className="w-5 h-5 text-neutral-400 group-hover:text-white" />
          )}
        </div>

        {/* Badge Dinámico de Tiempo Restante */}
        {isSignalActive && remainingMinutes > 0 && (
          <span className="absolute -bottom-1 z-20 px-1.5 py-0.2 rounded-full bg-black/90 border border-electricViolet text-[9px] font-mono font-black text-electricViolet-glow shadow-sm">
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
      <span className="text-[9px] font-mono uppercase tracking-widest text-neutral-400 font-bold mt-1">
        {isSignalActive ? mySignal?.intent : "SEÑAL"}
      </span>
    </div>
  );
};
