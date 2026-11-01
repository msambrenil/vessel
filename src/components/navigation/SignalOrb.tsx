"use client";

import React, { useRef, useState } from "react";
import { motion } from "framer-motion";
import { Zap } from "lucide-react";
import { useSignal } from "@/context/VesselContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";

interface SignalOrbProps {
  language?: string;
}

export const SignalOrb: React.FC<SignalOrbProps> = ({ language = "es" }) => {
  const {
    isSignalActive: contextIsSignalActive,
    isSignalBoosted: contextIsSignalBoosted,
    mySignal: contextMySignal,
    remainingMinutes: contextRemainingMinutes,
    setIsSignalCreatorOpen,
  } = useSignal();

  const [isMounted, setIsMounted] = useState(false);
  const lastOpenTimeRef = useRef(0);

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  const isSignalActive = isMounted && contextIsSignalActive;
  const isSignalBoosted = isMounted && contextIsSignalBoosted;
  const mySignal = isMounted ? contextMySignal : null;
  const remainingMinutes = isMounted ? contextRemainingMinutes : 0;

  const triggerOpen = () => {
    const now = Date.now();
    if (now - lastOpenTimeRef.current < 250) return;
    lastOpenTimeRef.current = now;
    audioEngine.playPulse();
    setIsSignalCreatorOpen(true);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    e.stopPropagation();
    triggerOpen();
  };

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    triggerOpen();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      triggerOpen();
    }
  };

  const echoLabel = isSignalActive
    ? mySignal?.intent || (language === "en" ? "Echo active" : "Eco activo")
    : language === "en"
    ? "Echo"
    : "Eco";

  return (
    <div className="relative flex flex-col items-center justify-center w-full z-30 group">
      <style
        dangerouslySetInnerHTML={{
          __html: `
            @keyframes ania-pulse-green {
              0% {
                transform: scale(0.92);
                box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.8);
              }
              45% {
                transform: scale(1.18);
                box-shadow: 0 0 0 14px rgba(16, 185, 129, 0.3);
              }
              75% {
                transform: scale(1.04);
                box-shadow: 0 0 0 24px rgba(16, 185, 129, 0);
              }
              100% {
                transform: scale(0.92);
                box-shadow: 0 0 0 0 rgba(16, 185, 129, 0);
              }
            }

            @keyframes ania-pulse-gray {
              0% {
                transform: scale(0.92);
                box-shadow: 0 0 0 0 rgba(163, 163, 163, 0.65);
              }
              45% {
                transform: scale(1.15);
                box-shadow: 0 0 0 12px rgba(163, 163, 163, 0.25);
              }
              75% {
                transform: scale(1.02);
                box-shadow: 0 0 0 20px rgba(163, 163, 163, 0);
              }
              100% {
                transform: scale(0.92);
                box-shadow: 0 0 0 0 rgba(163, 163, 163, 0);
              }
            }

            .ania-dot-green {
              width: 14px !important;
              height: 14px !important;
              min-width: 14px !important;
              min-height: 14px !important;
              border-radius: 50% !important;
              background-color: #10B981 !important;
              animation: ania-pulse-green 2s cubic-bezier(0.1, 0, 0.3, 1) infinite !important;
            }

            .ania-dot-gray {
              width: 14px !important;
              height: 14px !important;
              min-width: 14px !important;
              min-height: 14px !important;
              border-radius: 50% !important;
              background-color: #a3a3a3 !important;
              animation: ania-pulse-gray 2s cubic-bezier(0.1, 0, 0.3, 1) infinite !important;
            }
          `,
        }}
      />

      <motion.button
        type="button"
        onClick={handleClick}
        onPointerUp={handlePointerUp}
        onKeyDown={handleKeyDown}
        whileTap={{ scale: 0.97 }}
        className="relative flex flex-col items-center justify-center w-full py-1 h-[54px] sm:h-[56px] rounded-[20px] border-0 transition-colors duration-200 group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/70 select-none"
        aria-label={
          isSignalActive
            ? `Orbe de Señal Activa (${mySignal?.intent || "ECO"}, ${remainingMinutes}m restantes)`
            : language === "en"
            ? "Orbe de Señal Inactiva / Echo into Tide (Tap to configure)"
            : "Orbe de Señal Inactiva / Eco a la Marea (Tap para configurar)"
        }
      >
        <div className="relative z-10 w-8 h-8 flex items-center justify-center flex-shrink-0">
          <motion.span
            aria-hidden="true"
            data-animate-pulse="true"
            className="absolute rounded-full pointer-events-none border-0"
            style={{
              width: "14px",
              height: "14px",
              backgroundColor: isSignalActive
                ? "rgba(16, 185, 129, 0.45)"
                : "rgba(163, 163, 163, 0.3)",
            }}
            animate={{
              scale: [1, 3.2],
              opacity: [0.85, 0],
            }}
            transition={{
              duration: 2.0,
              repeat: Infinity,
              ease: [0.1, 0, 0.3, 1],
            }}
          />

          <motion.span
            aria-hidden="true"
            data-animate-pulse="true"
            className="absolute rounded-full pointer-events-none border-0"
            style={{
              width: "14px",
              height: "14px",
              backgroundColor: isSignalActive
                ? "rgba(16, 185, 129, 0.25)"
                : "rgba(163, 163, 163, 0.15)",
            }}
            animate={{
              scale: [1, 2.5],
              opacity: [0.65, 0],
            }}
            transition={{
              duration: 2.0,
              repeat: Infinity,
              delay: 0.45,
              ease: [0.1, 0, 0.3, 1],
            }}
          />

          <div
            data-animate-pulse="true"
            className={`dot ${
              isSignalActive
                ? "dot-active ania-dot-green shadow-[0_0_12px_rgba(16,185,129,0.7)]"
                : "dot-inactive ania-dot-gray"
            } shrink-0`}
            style={{
              width: "14px",
              height: "14px",
              minWidth: "14px",
              minHeight: "14px",
              borderRadius: "50%",
              backgroundColor: isSignalActive ? "#10B981" : "#a3a3a3",
              animation: isSignalActive
                ? "ania-pulse-green 2s cubic-bezier(0.1, 0, 0.3, 1) infinite"
                : "ania-pulse-gray 2s cubic-bezier(0.1, 0, 0.3, 1) infinite",
            }}
          />
        </div>

        <span
          className={`relative z-10 text-[11px] font-sans font-semibold tracking-[-0.01em] mt-0.5 truncate transition-colors duration-200 ${
            isSignalActive
              ? "text-emerald-400"
              : "text-neutral-400 group-hover:text-neutral-200"
          }`}
        >
          {echoLabel}
        </span>

        {isSignalActive && remainingMinutes > 0 && (
          <span className="absolute top-1 right-2 sm:right-4 z-20 px-1.5 py-0.5 rounded-full bg-obsidian-deep/90 border-0 text-[9px] font-mono font-semibold text-emerald-400 shadow-sm">
            {remainingMinutes}m
          </span>
        )}

        {isSignalActive && isSignalBoosted && (
          <span
            data-testid="signal-flash-badge"
            className="absolute -top-1 right-0.5 z-20 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-bloodNeon border-0 text-[9px] font-sans font-semibold text-white shadow-blood-glow animate-pulse"
          >
            <Zap className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
            <span>Boost</span>
          </span>
        )}
      </motion.button>
    </div>
  );
};
