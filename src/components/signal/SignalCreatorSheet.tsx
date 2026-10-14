"use client";

import React, { useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useSignal } from "@/context/VesselContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  SignalIntent,
  SignalTimeframe,
  SignalLocationType,
  SignalVibeTone,
} from "@/types/vessel";
import { X, Flame, Radio, Clock, MapPin, Sparkles, Check } from "lucide-react";

const INTENT_OPTIONS: { id: SignalIntent; label: string; icon: string }[] = [
  { id: "encounter", label: "Encuentro", icon: "🔥" },
  { id: "chat", label: "Charla", icon: "💬" },
  { id: "social_plan", label: "Plan / Salida", icon: "🍷" },
  { id: "kink", label: "Kink / Fetiche", icon: "⛓️" },
  { id: "friendship", label: "Amistad", icon: "🤝" },
];

const TIMEFRAME_OPTIONS: { id: SignalTimeframe; label: string; detail: string }[] = [
  { id: "now_30m", label: "Ahora", detail: "30 min" },
  { id: "later_2h", label: "En un rato", detail: "2 horas" },
  { id: "tonight", label: "Esta noche", detail: "Hasta las 6 am" },
  { id: "weekend", label: "Este finde", detail: "24-48 hs" },
];

const LOCATION_OPTIONS: { id: SignalLocationType; label: string; icon: string }[] = [
  { id: "has_place", label: "Tengo lugar", icon: "🏠" },
  { id: "mobile", label: "Me muevo", icon: "🚗" },
  { id: "at_venue", label: "En un local/zona", icon: "🪩" },
  { id: "to_decide", label: "A coordinar", icon: "📍" },
];

const VIBE_OPTIONS: { id: SignalVibeTone; label: string; color: string }[] = [
  { id: "fiery", label: "Fogoso", color: "text-bloodNeon border-bloodNeon/50" },
  { id: "chill", label: "Chill", color: "text-emerald-400 border-emerald-500/50" },
  { id: "playful", label: "Juguetón", color: "text-amber-400 border-amber-500/50" },
  { id: "intense", label: "Intenso", color: "text-electricViolet border-electricViolet/50" },
  { id: "mysterious", label: "Misterioso", color: "text-cyan-400 border-cyan-500/50" },
  { id: "after_hours", label: "After", color: "text-purple-400 border-purple-500/50" },
];

export const SignalCreatorSheet: React.FC = () => {
  const { isSignalCreatorOpen, setIsSignalCreatorOpen, emitSignal, mySignal } = useSignal();

  const [intent, setIntent] = useState<SignalIntent>(mySignal?.intent || "encounter");
  const [timeframe, setTimeframe] = useState<SignalTimeframe>(mySignal?.timeframe || "now_30m");
  const [locationType, setLocationType] = useState<SignalLocationType>(
    mySignal?.locationType || "has_place"
  );
  const [vibeTone, setVibeTone] = useState<SignalVibeTone>(mySignal?.vibeTone || "fiery");

  if (!isSignalCreatorOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    emitSignal({
      intent,
      timeframe,
      locationType,
      vibeTone,
    });
  };

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-end justify-center pointer-events-auto overflow-hidden overscroll-none">
        {/* Backdrop oscuro */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => {
            audioEngine.playPulse();
            setIsSignalCreatorOpen(false);
          }}
          className="absolute inset-0 bg-black/85 backdrop-blur-md"
        />

        {/* Drawer Inferior */}
        <motion.div
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ type: "spring", damping: 28, stiffness: 320 }}
          className="relative z-10 w-full max-w-lg bg-obsidian-surface border-t sm:border border-white/15 rounded-t-3xl sm:rounded-3xl max-h-[88dvh] sm:max-h-[90dvh] flex flex-col shadow-card-elevation overflow-hidden"
        >
          {/* Header Fijo */}
          <div className="flex items-center justify-between border-b border-white/10 px-5 pt-4 pb-3.5 bg-obsidian-deep/95 shrink-0 select-none">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-electricViolet animate-ping" />
              <h2 className="text-sm font-bold font-mono uppercase tracking-widest text-white">
                EMISOR DE SEÑAL VIVA
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setIsSignalCreatorOpen(false)}
              className="p-1 rounded-full text-neutral-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-5 py-4 sm:px-6 space-y-5 no-scrollbar pb-[calc(2.5rem+env(safe-area-inset-bottom,0px))]">
            {/* Token 1: QUÉ BUSCAS */}
            <div className="space-y-2">
              <label className="text-[11px] font-mono uppercase tracking-wider text-neutral-400 flex items-center gap-1.5 font-bold">
                <Flame className="w-3.5 h-3.5 text-bloodNeon" />
                1. ¿QUÉ PINTA HOY?
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {INTENT_OPTIONS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      audioEngine.playPulse();
                      setIntent(item.id);
                    }}
                    className={`min-h-[46px] p-2.5 rounded-xl border text-xs font-mono font-bold flex items-center gap-2 transition-all cursor-pointer ${
                      intent === item.id
                        ? "bg-electricViolet text-white border-electricViolet shadow-violet-soft"
                        : "bg-black/40 text-neutral-300 border-white/10 hover:border-white/25"
                    }`}
                  >
                    <span>{item.icon}</span>
                    <span className="truncate">{item.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Token 2: CUÁNDO (CADUCIDAD) */}
            <div className="space-y-2">
              <label className="text-[11px] font-mono uppercase tracking-wider text-neutral-400 flex items-center gap-1.5 font-bold">
                <Clock className="w-3.5 h-3.5 text-amber-400" />
                2. VENTANA DE TIEMPO (CADUCIDAD AUTOMÁTICA)
              </label>
              <div className="grid grid-cols-2 gap-2">
                {TIMEFRAME_OPTIONS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      audioEngine.playPulse();
                      setTimeframe(item.id);
                    }}
                    className={`min-h-[46px] p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      timeframe === item.id
                        ? "bg-amber-500/20 text-white border-amber-500/60 shadow-[0_0_12px_rgba(245,158,11,0.25)]"
                        : "bg-black/40 text-neutral-300 border-white/10 hover:border-white/25"
                    }`}
                  >
                    <div className="text-xs font-mono font-bold">{item.label}</div>
                    <div className="text-[10px] font-mono text-neutral-400">{item.detail}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Token 3: DÓNDE */}
            <div className="space-y-2">
              <label className="text-[11px] font-mono uppercase tracking-wider text-neutral-400 flex items-center gap-1.5 font-bold">
                <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                3. LOGÍSTICA DE LUGAR
              </label>
              <div className="grid grid-cols-2 gap-2">
                {LOCATION_OPTIONS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      audioEngine.playPulse();
                      setLocationType(item.id);
                    }}
                    className={`min-h-[44px] p-2.5 rounded-xl border text-xs font-mono font-bold flex items-center gap-2 transition-all cursor-pointer ${
                      locationType === item.id
                        ? "bg-emerald-500/20 text-white border-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.25)]"
                        : "bg-black/40 text-neutral-300 border-white/10 hover:border-white/25"
                    }`}
                  >
                    <span>{item.icon}</span>
                    <span className="truncate">{item.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Token 4: VIBRA */}
            <div className="space-y-2">
              <label className="text-[11px] font-mono uppercase tracking-wider text-neutral-400 flex items-center gap-1.5 font-bold">
                <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                4. TONO / ENERGÍA
              </label>
              <div className="flex items-center gap-2 flex-wrap">
                {VIBE_OPTIONS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      audioEngine.playPulse();
                      setVibeTone(item.id);
                    }}
                    className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-mono font-bold transition-all cursor-pointer ${
                      vibeTone === item.id
                        ? `bg-white/15 text-white ${item.color} shadow-sm`
                        : "bg-black/40 text-neutral-400 border-white/10 hover:border-white/20"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Botón de Emisión Principal con amplio respiro */}
            <div className="pt-2 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))]">
              <button
                type="submit"
                className="w-full min-h-[50px] bg-electricViolet hover:bg-electricViolet-glow text-white font-mono font-black text-sm uppercase tracking-widest rounded-2xl shadow-violet-glow flex items-center justify-center gap-2 transition-all cursor-pointer touch-manipulation active:scale-[0.98]"
              >
                <Radio className="w-5 h-5 animate-pulse" />
                <span>EMITIR SEÑAL AHORA</span>
              </button>
              <p className="text-[10.5px] font-mono text-neutral-400 text-center mt-3 leading-relaxed">
                * Tu señal caducará sola al finalizar la ventana elegida.
              </p>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>,
    document.body
  );
};
