"use client";

import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSignal } from "@/context/VesselContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { Flame, Moon, MessageSquare, ShieldOff, X } from "lucide-react";

export const SignalRadialMenu: React.FC = () => {
  const {
    isRadialMenuOpen,
    setIsRadialMenuOpen,
    quickEmitSignal,
    deactivateSignal,
    isSignalActive,
    mySignal,
  } = useSignal();

  useEffect(() => {
    if (isRadialMenuOpen) {
      audioEngine.playSubBass(55, 0.2);
    }
  }, [isRadialMenuOpen]);

  if (!isRadialMenuOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end justify-center pointer-events-auto">
        {/* Backdrop de desenfoque oscuro con cierre al tocar */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => {
            audioEngine.playPulse();
            setIsRadialMenuOpen(false);
          }}
          className="absolute inset-0 bg-black/80 backdrop-blur-md"
        />

        {/* Contenedor del Menú Radial Táctico */}
        <motion.div
          initial={{ scale: 0.85, opacity: 0, y: 40 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.85, opacity: 0, y: 40 }}
          transition={{ type: "spring", stiffness: 350, damping: 25 }}
          className="relative z-10 w-full max-w-sm mb-20 px-6 py-6 flex flex-col items-center"
        >
          {/* Header del Menú */}
          <div className="text-center mb-6">
            <span className="text-[10px] font-mono uppercase tracking-widest text-electricViolet font-bold">
              ESTADO RÁPIDO DE SEÑAL
            </span>
            <h3 className="text-sm font-bold font-mono text-white mt-0.5">
              ¿Cuál es tu vibra en este momento?
            </h3>
            {isSignalActive && mySignal && (
              <p className="text-[11px] font-mono text-amber-400 mt-1">
                ● Señal activa ({mySignal.intent.toUpperCase()})
              </p>
            )}
          </div>

          {/* Opciones en Arco Táctil */}
          <div className="grid grid-cols-2 gap-3 w-full">
            {/* Opción 1: AHORA (30m) */}
            <motion.button
              whileTap={{ scale: 0.94 }}
              type="button"
              onClick={() => {
                quickEmitSignal("now_30m", "encounter");
                setIsRadialMenuOpen(false);
              }}
              className="flex flex-col items-center justify-center p-4 rounded-2xl border border-bloodNeon/50 bg-bloodNeon/15 hover:bg-bloodNeon/25 text-white transition-all shadow-[0_0_20px_rgba(255,0,85,0.25)] min-h-[90px] cursor-pointer"
            >
              <Flame className="w-6 h-6 text-bloodNeon mb-1.5" />
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-white">
                AHORA
              </span>
              <span className="text-[10px] font-mono text-neutral-400">
                Ventana 30 min
              </span>
            </motion.button>

            {/* Opción 2: ESTA NOCHE */}
            <motion.button
              whileTap={{ scale: 0.94 }}
              type="button"
              onClick={() => {
                quickEmitSignal("tonight", "encounter");
                setIsRadialMenuOpen(false);
              }}
              className="flex flex-col items-center justify-center p-4 rounded-2xl border border-electricViolet/50 bg-electricViolet/15 hover:bg-electricViolet/25 text-white transition-all shadow-violet-soft min-h-[90px] cursor-pointer"
            >
              <Moon className="w-6 h-6 text-electricViolet-glow mb-1.5" />
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-white">
                ESTA NOCHE
              </span>
              <span className="text-[10px] font-mono text-neutral-400">
                Hasta las 6 am
              </span>
            </motion.button>

            {/* Opción 3: CHARLA */}
            <motion.button
              whileTap={{ scale: 0.94 }}
              type="button"
              onClick={() => {
                quickEmitSignal("later_2h", "chat");
                setIsRadialMenuOpen(false);
              }}
              className="flex flex-col items-center justify-center p-4 rounded-2xl border border-white/15 bg-white/5 hover:bg-white/10 text-white transition-all min-h-[90px] cursor-pointer"
            >
              <MessageSquare className="w-6 h-6 text-cyan-400 mb-1.5" />
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-white">
                SOLO CHARLA
              </span>
              <span className="text-[10px] font-mono text-neutral-400">
                Tranqui / 2h
              </span>
            </motion.button>

            {/* Opción 4: APAGAR SEÑAL */}
            <motion.button
              whileTap={{ scale: 0.94 }}
              type="button"
              onClick={() => {
                deactivateSignal();
                setIsRadialMenuOpen(false);
              }}
              className="flex flex-col items-center justify-center p-4 rounded-2xl border border-white/10 bg-black/60 hover:bg-black/80 text-neutral-400 hover:text-white transition-all min-h-[90px] cursor-pointer"
            >
              <ShieldOff className="w-6 h-6 text-neutral-400 mb-1.5" />
              <span className="text-xs font-mono font-bold uppercase tracking-wider">
                OBSERVADOR
              </span>
              <span className="text-[10px] font-mono text-neutral-500">
                Apagar presencia
              </span>
            </motion.button>
          </div>

          {/* Botón de Cancelar */}
          <button
            type="button"
            onClick={() => setIsRadialMenuOpen(false)}
            className="mt-5 w-11 h-11 rounded-full bg-white/10 border border-white/20 text-neutral-300 hover:text-white flex items-center justify-center transition-all cursor-pointer"
            aria-label="Cerrar menú radial"
          >
            <X className="w-5 h-5" />
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
