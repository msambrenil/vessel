"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSignal, useChat, useRadarMatrix } from "@/context/VesselContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { EnrichedTideCard } from "@/context/domains/SignalContext";
import {
  Flame,
  MessageCircle,
  Activity,
  MapPin,
  Clock,
  Sparkles,
  ChevronDown,
  ChevronUp,
  LayoutGrid,
  Radio,
  Eye,
  ShieldCheck,
} from "lucide-react";
import Image from "next/image";
import { EcoCardInline } from "@/components/eco/EcoCardInline";

interface TideFeedViewProps {
  onSelectProfile?: (profile: any) => void;
  onOpenChat?: (profileId: string) => void;
}

export const TideFeedView: React.FC<TideFeedViewProps> = ({
  onSelectProfile,
  onOpenChat,
}) => {
  const {
    tideCards,
    activeTideIndex,
    setActiveTideIndex,
    viewMode,
    setViewMode,
  } = useSignal();
  const { setSelectedProfile } = useRadarMatrix();
  const { setActiveChatProfileId } = useChat();

  const [isPhotoRevealed, setIsPhotoRevealed] = useState(false);
  const [pulseSentMap, setPulseSentMap] = useState<Record<string, boolean>>({});

  const currentCard: EnrichedTideCard | undefined = tideCards[activeTideIndex];

  const handleNext = () => {
    if (activeTideIndex < tideCards.length - 1) {
      audioEngine.playPulse();
      setActiveTideIndex(activeTideIndex + 1);
      setIsPhotoRevealed(false);
    }
  };

  const handlePrev = () => {
    if (activeTideIndex > 0) {
      audioEngine.playPulse();
      setActiveTideIndex(activeTideIndex - 1);
      setIsPhotoRevealed(false);
    }
  };

  const handleSendPulse = (profileId: string) => {
    audioEngine.triggerTacticalPulse();
    audioEngine.playPulse();
    setPulseSentMap((prev) => ({ ...prev, [profileId]: true }));
  };

  const handleProfileClick = (profile: any) => {
    if (onSelectProfile) {
      onSelectProfile(profile);
    } else {
      setSelectedProfile(profile);
    }
  };

  const handleChatClick = (profileId: string) => {
    if (onOpenChat) {
      onOpenChat(profileId);
    } else {
      setActiveChatProfileId(profileId);
    }
  };

  if (!currentCard) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <Radio className="w-12 h-12 text-electricViolet animate-pulse mb-3" />
        <h3 className="text-sm font-bold font-mono uppercase text-white">
          Sintetizando la Marea...
        </h3>
        <p className="text-xs text-neutral-400 mt-1 max-w-xs">
          Buscando señales vivas en tu zona.
        </p>
      </div>
    );
  }

  const { profile, signal, estimatedArrivalMin, resonatesCount } = currentCard;
  const isPulseSent = Boolean(pulseSentMap[profile.id]);

  return (
    <div className="flex-1 flex flex-col relative w-full h-[calc(100vh-120px)] max-h-[820px] select-none overflow-hidden bg-obsidian">
      {/* Switch Superior: Marea vs Grilla Densa */}
      <div className="px-3 pt-2 pb-1.5 flex items-center justify-between z-20">
        <div className="flex items-center gap-1 bg-black/60 p-1 rounded-xl border border-white/10 backdrop-blur-md">
          <button
            type="button"
            onClick={() => setViewMode("tide")}
            className={`px-3 py-1 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              viewMode === "tide"
                ? "bg-electricViolet text-white shadow-violet-soft"
                : "text-neutral-400 hover:text-white"
            }`}
          >
            <span>🌊</span>
            <span>Marea</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            className={`px-3 py-1 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              viewMode === "grid"
                ? "bg-electricViolet text-white shadow-violet-soft"
                : "text-neutral-400 hover:text-white"
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Grilla</span>
          </button>
        </div>

        {/* Indicador de posición en la Marea */}
        <span className="text-[10px] font-mono text-neutral-400 px-2.5 py-1 rounded-lg bg-black/40 border border-white/10">
          {activeTideIndex + 1} / {tideCards.length}
        </span>
      </div>

      {/* Píldora del Ritual Eco 20:00 */}
      <div className="px-3 pb-1.5 z-20">
        <EcoCardInline compact />
      </div>

      {/* Tarjeta Inmersiva a Pantalla Completa */}
      <div className="flex-1 relative mx-3 my-1 rounded-3xl border border-white/15 bg-obsidian-surface overflow-hidden shadow-card-elevation flex flex-col">
        {/* Foto de Fondo con Hold-to-Reveal */}
        <div
          className="absolute inset-0 z-0 touch-manipulation cursor-pointer"
          onPointerDown={() => {
            setIsPhotoRevealed(true);
            audioEngine.playSubBass(50, 0.1);
          }}
          onPointerUp={() => setIsPhotoRevealed(false)}
          onPointerCancel={() => setIsPhotoRevealed(false)}
          onPointerLeave={() => setIsPhotoRevealed(false)}
        >
          <div className="relative w-full h-full">
            <Image
              src={profile.avatarUrl}
              alt={profile.codename}
              fill
              unoptimized
              className={`object-cover object-center transition-all duration-300 ${
                isPhotoRevealed
                  ? "blur-none scale-102"
                  : "blur-md scale-100 brightness-80"
              }`}
            />
            {/* Gradiente Protector Brutalista */}
            <div className="absolute inset-0 bg-gradient-to-t from-obsidian-deep via-black/40 to-black/60 pointer-events-none" />

            {/* Pill de Instrucción Hold-to-Reveal */}
            {!isPhotoRevealed && (
              <div className="absolute top-4 right-4 z-10 px-2.5 py-1 rounded-full bg-black/70 border border-white/20 text-[10px] font-mono text-neutral-300 flex items-center gap-1.5 backdrop-blur-md pointer-events-none">
                <Eye className="w-3 h-3 text-electricViolet" />
                <span>Mantené para revelar</span>
              </div>
            )}
          </div>
        </div>

        {/* Header de Señal Viva */}
        <div className="relative z-10 p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full bg-bloodNeon text-white text-[10px] font-mono font-black uppercase tracking-wider flex items-center gap-1 shadow-blood-glow">
                <Flame className="w-3 h-3" />
                {signal.intent.toUpperCase()}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-black/60 border border-white/15 text-[10px] font-mono text-amber-400 font-bold flex items-center gap-1 backdrop-blur-md">
                <Clock className="w-3 h-3" />
                {signal.timeframe === "now_30m" ? "30 min" : "Esta noche"}
              </span>
            </div>

            <div className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/50 text-[10px] font-mono text-emerald-400 font-bold flex items-center gap-1 backdrop-blur-md">
              <MapPin className="w-3 h-3" />
              <span>~{estimatedArrivalMin} min</span>
            </div>
          </div>
        </div>

        {/* Espaciador Central Flexible */}
        <div className="flex-1" />

        {/* Información de Identidad & Resonancia */}
        <div className="relative z-10 p-4 sm:p-5 space-y-3 bg-gradient-to-t from-black via-black/80 to-transparent">
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <div
                onClick={() => handleProfileClick(profile)}
                className="flex items-center gap-2 cursor-pointer group"
              >
                <h2 className="text-xl font-bold font-mono text-white group-hover:text-electricViolet-glow transition-colors">
                  {profile.codename}
                </h2>
                <span className="text-sm font-mono text-neutral-400">
                  {profile.age}
                </span>
                {profile.verification?.isVerified && (
                  <ShieldCheck className="w-4 h-4 text-amber-400" />
                )}
              </div>

              {/* Distintivo de Resonancia */}
              <span className="px-2.5 py-1 rounded-xl bg-electricViolet/20 border border-electricViolet/50 text-[10px] font-mono font-bold text-electricViolet-glow flex items-center gap-1 shadow-violet-soft">
                <Sparkles className="w-3 h-3" />
                Resuenan en {resonatesCount}
              </span>
            </div>

            <div className="flex items-center gap-2 text-xs font-mono text-neutral-300">
              <span className="font-bold text-white">{profile.role}</span>
              <span>•</span>
              <span className="text-neutral-400">
                {signal.locationType === "has_place"
                  ? "Tiene lugar"
                  : signal.locationType === "mobile"
                  ? "Se mueve"
                  : "En local/zona"}
              </span>
            </div>
          </div>

          {/* Barra de Acciones Tácticas */}
          <div className="grid grid-cols-3 gap-2 pt-1">
            {/* 1. Mandar Pulso */}
            <button
              type="button"
              onClick={() => handleSendPulse(profile.id)}
              disabled={isPulseSent}
              className={`min-h-[46px] rounded-2xl font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                isPulseSent
                  ? "bg-electricViolet text-white border border-electricViolet shadow-violet-soft"
                  : "bg-white/10 hover:bg-white/20 border border-white/20 text-white"
              }`}
            >
              <Activity className="w-4 h-4 text-electricViolet" />
              <span>{isPulseSent ? "Pulsado" : "Pulso"}</span>
            </button>

            {/* 2. Abrir Chat Efímero */}
            <button
              type="button"
              onClick={() => handleChatClick(profile.id)}
              className="min-h-[46px] rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 text-cyan-400" />
              <span>Chat</span>
            </button>

            {/* 3. Ver Ficha Completa */}
            <button
              type="button"
              onClick={() => handleProfileClick(profile)}
              className="min-h-[46px] rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-neutral-300 font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1 transition-all cursor-pointer"
            >
              <span>Ficha</span>
            </button>
          </div>
        </div>

        {/* Controles de Navegación Vertical (Flick up / down) */}
        <div className="absolute right-3 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-2">
          <button
            type="button"
            onClick={handlePrev}
            disabled={activeTideIndex === 0}
            className={`w-9 h-9 rounded-full bg-black/60 border border-white/20 text-white flex items-center justify-center backdrop-blur-md transition-all ${
              activeTideIndex === 0
                ? "opacity-30 cursor-not-allowed"
                : "hover:bg-white/20 cursor-pointer"
            }`}
            aria-label="Señal anterior"
          >
            <ChevronUp className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            disabled={activeTideIndex === tideCards.length - 1}
            className={`w-9 h-9 rounded-full bg-black/60 border border-white/20 text-white flex items-center justify-center backdrop-blur-md transition-all ${
              activeTideIndex === tideCards.length - 1
                ? "opacity-30 cursor-not-allowed"
                : "hover:bg-white/20 cursor-pointer"
            }`}
            aria-label="Siguiente señal"
          >
            <ChevronDown className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
