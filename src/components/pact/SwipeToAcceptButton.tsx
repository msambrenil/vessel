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

  // Ancho dinámico del track arrastrable
  useEffect(() => {
    if (containerRef.current) {
      const width = containerRef.current.offsetWidth;
      // Ancho del contenedor menos ancho del pulgar (56px) y padding (8px)
      setMaxDrag(Math.max(120, width - 64));
    }
  }, []);

  useEffect(() => {
    setHasCompleted(isAccepted);
  }, [isAccepted]);

  // Opacidad del texto a medida que se arrastra
  const textOpacity = useTransform(x, [0, maxDrag * 0.7], [1, 0.1]);
  const progressBg = useTransform(x, [0, maxDrag], ["rgba(16, 185, 129, 0.1)", "rgba(16, 185, 129, 0.4)"]);

  const handleDragEnd = async () => {
    const currentX = x.get();
    const threshold = maxDrag * 0.85;

    if (currentX >= threshold && !hasCompleted && !disabled) {
      setHasCompleted(true);
      x.set(maxDrag);

      // Feedback háptico creciente y de confirmación del pacto
      audioEngine.playSubBass(60, 0.45);
      audioEngine.triggerTacticalPulse();

      await onAccept();
    } else {
      // Rebote suave al inicio
      x.set(0);
    }
  };

  // Accesibilidad para lectores de pantalla y teclado
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.key === "Enter" || e.key === " ") && !hasCompleted && !disabled) {
      e.preventDefault();
      setHasCompleted(true);
      audioEngine.playSubBass(60, 0.45);
      audioEngine.triggerTacticalPulse();
      onAccept();
    }
  };

  return (
    <div
      ref={containerRef}
      role="button"
      tabIndex={disabled ? -1 : 0}
      onKeyDown={handleKeyDown}
      aria-label={hasCompleted ? "Pacto Aceptado" : label}
      className={`relative w-full h-14 rounded-2xl border transition-all overflow-hidden select-none flex items-center p-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
        hasCompleted
          ? "bg-emerald-950/40 border-emerald-400 shadow-[0_0_25px_rgba(16,185,129,0.35)] cursor-default"
          : disabled
          ? "bg-neutral-900 border-white/10 opacity-50 cursor-not-allowed"
          : "bg-obsidian-deep border-emerald-500/40 shadow-[0_0_20px_rgba(16,185,129,0.15)] cursor-grab active:cursor-grabbing"
      }`}
    >
      {/* Fondo de progreso reactivo */}
      <motion.div
        style={{ backgroundColor: progressBg, width: hasCompleted ? "100%" : x }}
        className="absolute left-0 top-0 bottom-0 pointer-events-none rounded-xl"
      />

      {/* Rótulo Central */}
      <motion.div
        style={{ opacity: hasCompleted ? 1 : textOpacity }}
        className="w-full flex items-center justify-center pointer-events-none z-10"
      >
        <span
          className={`text-xs font-mono font-black tracking-widest uppercase flex items-center gap-2 ${
            hasCompleted ? "text-emerald-300" : "text-emerald-400/90"
          }`}
        >
          {hasCompleted ? (
            <>
              <Check className="w-4 h-4 stroke-[3]" />
              <span>PACTO ACEPTADO</span>
            </>
          ) : (
            <span>{label}</span>
          )}
        </span>
      </motion.div>

      {/* Pulgar Deslizador Interactivo */}
      {!hasCompleted && !disabled && (
        <motion.div
          drag="x"
          dragConstraints={{ left: 0, right: maxDrag }}
          dragElastic={0.1}
          dragMomentum={false}
          onDragEnd={handleDragEnd}
          style={{ x }}
          className="absolute left-1.5 top-1.5 bottom-1.5 w-12 rounded-xl bg-gradient-to-tr from-emerald-500 to-emerald-400 text-black flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.6)] z-20 cursor-grab active:cursor-grabbing active:scale-95 transition-transform"
        >
          <ChevronRight className="w-6 h-6 stroke-[3]" />
        </motion.div>
      )}
    </div>
  );
};
