"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, useMotionValue, useTransform } from "framer-motion";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { ChevronRight, Check } from "lucide-react";

interface SwipeToAcceptButtonProps {
  onAccept: () => void | Promise<void>;
  label?: string;
  isAccepted?: boolean;
  disabled?: boolean;
}

export const SwipeToAcceptButton: React.FC<SwipeToAcceptButtonProps> = ({
  onAccept,
  label = "Deslizá para Aceptar",
  isAccepted = false,
  disabled = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [maxDrag, setMaxDrag] = useState(240);
  const [hasCompleted, setHasCompleted] = useState(isAccepted);
  const x = useMotionValue(0);

  useEffect(() => {
    if (containerRef.current) {
      const width = containerRef.current.offsetWidth;
      setMaxDrag(Math.max(120, width - 64));
    }
  }, []);

  useEffect(() => {
    setHasCompleted(isAccepted);
  }, [isAccepted]);

  const textOpacity = useTransform(x, [0, maxDrag * 0.7], [1, 0.1]);
  const progressBg = useTransform(
    x,
    [0, maxDrag],
    ["rgba(16, 185, 129, 0.12)", "rgba(16, 185, 129, 0.42)"]
  );

  const handleDragEnd = async () => {
    const currentX = x.get();
    const threshold = maxDrag * 0.85;

    if (currentX >= threshold && !hasCompleted && !disabled) {
      setHasCompleted(true);
      x.set(maxDrag);

      audioEngine.playSubBass(60, 0.45);
      audioEngine.triggerTacticalPulse();

      await onAccept();
    } else {
      x.set(0);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.key === "Enter" || e.key === " ") && !hasCompleted && !disabled) {
      e.preventDefault();
      setHasCompleted(true);
      audioEngine.playSubBass(60, 0.45);
      audioEngine.triggerTacticalPulse();
      onAccept();
    }
  };

  // WCAG 2.2 SC 2.5.1 (Pointer Gestures): Double-tap or assistive activation (detail === 0) confirms without requiring drag
  const handleAssistiveOrDoubleTap = (e: React.MouseEvent<HTMLDivElement>) => {
    if (hasCompleted || disabled) return;
    if (e.detail === 0 || e.type === "dblclick") {
      setHasCompleted(true);
      audioEngine.playSubBass(60, 0.45);
      audioEngine.triggerTacticalPulse();
      onAccept();
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--glass-px", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--glass-py", `${e.clientY - rect.top}px`);
  };

  return (
    <div
      ref={containerRef}
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled || undefined}
      onKeyDown={handleKeyDown}
      onClick={handleAssistiveOrDoubleTap}
      onDoubleClick={handleAssistiveOrDoubleTap}
      onPointerMove={handlePointerMove}
      aria-label={hasCompleted ? "Pacto Aceptado" : label}
      className={`relative w-full h-14 rounded-[20px] border-0 transition-all overflow-hidden select-none flex items-center p-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
        hasCompleted
          ? "bg-mintNeon/18 ring-1 ring-emerald-500/35 shadow-[0_8px_28px_rgba(16,185,129,0.26)] cursor-default"
          : disabled
          ? "satin-well-input opacity-50 cursor-not-allowed"
          : "satin-well-input liquid-glass-interactive cursor-grab active:cursor-grabbing"
      }`}
    >
      {/* Reactive progress fill */}
      <motion.div
        style={{
          backgroundColor: progressBg,
          width: hasCompleted ? "100%" : x,
        }}
        className="absolute left-0 top-0 bottom-0 pointer-events-none rounded-[14px]"
      />

      {/* Center label */}
      <motion.div
        style={{ opacity: hasCompleted ? 1 : textOpacity }}
        className="w-full flex items-center justify-center pointer-events-none z-10"
      >
        <span
          className={`text-sm font-sans font-bold tracking-[-0.01em] flex items-center gap-2 ${
            hasCompleted ? "text-emerald-300" : "text-emerald-400"
          }`}
        >
          {hasCompleted ? (
            <>
              <Check className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
              <span>PACTO ACEPTADO</span>
            </>
          ) : (
            <span>{label}</span>
          )}
        </span>
      </motion.div>

      {/* Draggable Liquid Glass Droplet Thumb */}
      {!hasCompleted && !disabled && (
        <motion.div
          drag="x"
          dragConstraints={{ left: 0, right: maxDrag }}
          dragElastic={0.1}
          dragMomentum={false}
          onDragEnd={handleDragEnd}
          style={{ x }}
          className="absolute left-1.5 top-1.5 bottom-1.5 w-12 rounded-[14px] bg-gradient-to-b from-emerald-400/95 to-emerald-600/95 hover:from-emerald-300 hover:to-emerald-500 text-white flex items-center justify-center shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_6px_20px_rgba(16,185,129,0.48)] ring-1 ring-emerald-200/35 z-20 cursor-grab active:cursor-grabbing active:scale-[0.965] transition-transform"
        >
          <ChevronRight className="w-6 h-6 stroke-[2.5]" aria-hidden="true" />
        </motion.div>
      )}
    </div>
  );
};
