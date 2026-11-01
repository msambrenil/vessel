"use client";

import React from "react";
import { useAuth, useSettings, useRadarMatrix } from "@/context/VesselContext";
import { useSignalOptional } from "@/context/domains/SignalContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { VesselProfile } from "@/types/vessel";
import { Plus, MessageSquare, Zap, Flame, Home, Clock, Sparkles } from "lucide-react";
import { BrutalistButton } from "@/components/ui/BrutalistButton";

export interface TideStoriesCarouselProps {
  onSelectProfile?: (profile: VesselProfile) => void;
  className?: string;
}

export const TideStoriesCarousel: React.FC<TideStoriesCarouselProps> = ({
  onSelectProfile,
  className = "",
}) => {
  const signal = useSignalOptional();
  const { myProfile } = useAuth();
  const { language } = useSettings();
  const radarMatrix = useRadarMatrix();

  if (!signal) return null;

  const {
    tideCards = [],
    isSignalActive = false,
    remainingMinutes = 0,
    setIsSignalCreatorOpen,
  } = signal;

  const handleEmitSignal = () => {
    audioEngine.playPulse();
    if (setIsSignalCreatorOpen) {
      setIsSignalCreatorOpen(true);
    }
  };

  const handleSelectStory = (profile: VesselProfile) => {
    audioEngine.playSubBass(65, 0.08);
    const selectHandler = onSelectProfile || radarMatrix?.setSelectedProfile;
    if (selectHandler) {
      selectHandler(profile);
    }
  };

  // Configuración de estilo, aros y badges según la intención de la señal
  const getIntentConfig = (intent?: string, locationType?: string) => {
    if (locationType === "has_place") {
      return {
        icon: <Home className="w-3 h-3 text-emerald-300" />,
        badgeBg: "bg-[#062016] text-emerald-300 shadow-[0_0_10px_rgba(16,185,129,0.5)]",
        ringGradient: "from-emerald-500 via-teal-400 to-cyan-500 shadow-[0_0_16px_rgba(16,185,129,0.45)]",
        dotColor: "bg-emerald-400",
        label: language === "es" ? "Hospeda" : "Host",
      };
    }
    switch (intent) {
      case "kink":
        return {
          icon: <Zap className="w-3.5 h-3.5 text-fuchsia-300 fill-fuchsia-300" />,
          badgeBg: "bg-[#220a2e] text-fuchsia-300 shadow-[0_0_12px_rgba(217,70,239,0.6)]",
          ringGradient: "from-purple-600 via-fuchsia-500 to-pink-500 shadow-[0_0_16px_rgba(168,85,247,0.5)]",
          dotColor: "bg-fuchsia-400",
          label: language === "es" ? "Morbo" : "Kink",
        };
      case "chat":
        return {
          icon: <MessageSquare className="w-3.5 h-3.5 text-sky-300" />,
          badgeBg: "bg-[#0b1d30] text-sky-300 shadow-[0_0_12px_rgba(56,189,248,0.6)]",
          ringGradient: "from-violet-600 via-indigo-500 to-sky-400 shadow-[0_0_16px_rgba(56,189,248,0.5)]",
          dotColor: "bg-sky-400",
          label: language === "es" ? "Tranqui" : "Chat",
        };
      case "encounter":
      default:
        return {
          icon: <Flame className="w-3.5 h-3.5 text-rose-300 fill-rose-300" />,
          badgeBg: "bg-[#2d0914] text-rose-300 shadow-[0_0_12px_rgba(244,63,94,0.65)]",
          ringGradient: "from-rose-600 via-orange-500 to-amber-500 shadow-[0_0_16px_rgba(244,63,94,0.55)]",
          dotColor: "bg-rose-400",
          label: language === "es" ? "Pinta ya" : "Ready",
        };
    }
  };

  // Formato compacto de distancia
  const formatDistance = (meters?: number) => {
    if (meters === undefined || meters === null) return "Cerca";
    if (meters < 1000) return `${meters}m`;
    return `${(meters / 1000).toFixed(1)}km`;
  };

  const userPhoto = myProfile?.avatarUrl;

  return (
    <section
      aria-label={language === "es" ? "La Marea Viva: Ecos y Señales en Vivo" : "Live Tide: Active Signals"}
      className={`relative w-full ${className}`}
    >
      <div className="flex items-center justify-between px-3 pt-1 pb-2">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-electricViolet animate-ping" />
          <h3 className="font-mono text-[11px] font-black uppercase tracking-wider text-neutral-200 flex items-center gap-1.5">
            <span>{language === "es" ? "LA MAREA VIVA" : "LIVE TIDE"}</span>
            <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-electricViolet/20 text-electricViolet-glow font-bold">
              {tideCards.length + (isSignalActive ? 1 : 0)}
            </span>
          </h3>
        </div>
        <span className="text-[10px] font-mono text-neutral-400 flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-electricViolet" />
          <span>{language === "es" ? "En directo" : "Broadcasting"}</span>
        </span>
      </div>

      {/* Carrusel Horizontal Ergonómico */}
      <div
        className="flex items-start gap-3.5 overflow-x-auto no-scrollbar px-3 py-1.5 snap-x snap-mandatory select-none"
        style={{ scrollPaddingLeft: "12px", scrollPaddingRight: "12px" }}
      >
        {/* NODO 1: TU SEÑAL / EMITIR ECO */}
        <div className="flex flex-col items-center gap-1.5 snap-start shrink-0">
          <BrutalistButton
            type="button"
            variant="ghost"
            onClick={handleEmitSignal}
            style={{ width: "64px", height: "64px", minWidth: "64px", minHeight: "64px" }}
            aria-label={
              isSignalActive
                ? language === "es"
                  ? `Tu señal activa, quedan ${remainingMinutes} minutos`
                  : `Your active signal, ${remainingMinutes} min remaining`
                : language === "es"
                ? "Emitir señal a la Marea"
                : "Broadcast signal to Tide"
            }
            className={`group relative w-16 h-16 min-w-16 min-h-16 rounded-full p-[2.5px] cursor-pointer active:scale-95 transition-transform flex items-center justify-center focus:outline-none flex-shrink-0 border-0 ${
              isSignalActive
                ? "bg-gradient-to-tr from-amber-500 via-orange-500 to-yellow-400 shadow-[0_0_18px_rgba(251,191,36,0.6)] animate-pulse"
                : "bg-gradient-to-tr from-purple-950 via-purple-800/40 to-electricViolet/60 group-hover:to-electricViolet shadow-[0_0_12px_rgba(139,92,246,0.25)]"
            }`}
          >
            {/* Contenedor Interior del Avatar */}
            <div className="relative w-full h-full rounded-full overflow-hidden bg-[#0a0910] flex items-center justify-center">
              {/* Fallback de iniciales siempre posicionado detrás */}
              <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-purple-950/80 to-[#0e0c16] text-electricViolet-glow font-mono font-bold text-sm select-none">
                {myProfile?.codename?.substring(0, 2).toUpperCase() || "YO"}
              </div>

              {userPhoto && (
                <img
                  src={userPhoto}
                  alt={myProfile?.codename || "Yo"}
                  loading="lazy"
                  decoding="async"
                  onError={(e) => {
                    (e.currentTarget as HTMLElement).style.display = "none";
                  }}
                  className="relative z-10 w-full h-full object-cover"
                />
              )}

              {/* Overlay sutil para destacar el botón de acción */}
              {!isSignalActive && (
                <div className="absolute inset-0 z-20 bg-black/35 group-hover:bg-black/15 transition-colors" />
              )}
            </div>

            {/* Badge de acción inferior derecho */}
            <div
              style={{ width: "24px", height: "24px", minWidth: "24px", minHeight: "24px" }}
              className={`absolute bottom-0 right-0 z-30 w-6 h-6 min-w-6 min-h-6 rounded-full flex items-center justify-center shadow-lg transition-transform group-hover:scale-110 border-0 ${
                isSignalActive
                  ? "bg-amber-400 text-black font-black shadow-[0_0_10px_rgba(251,191,36,0.7)]"
                  : "bg-electricViolet text-white shadow-[0_0_10px_rgba(139,92,246,0.7)]"
              }`}
            >
              {isSignalActive ? (
                <Clock className="w-3.5 h-3.5 text-black stroke-[2.5]" />
              ) : (
                <Plus className="w-4 h-4 text-white stroke-[3]" />
              )}
            </div>
          </BrutalistButton>

          {/* Subtítulo de Tu Eco */}
          <div className="flex flex-col items-center max-w-[70px]">
            <span className="font-mono text-[10.5px] font-bold text-center truncate max-w-full text-glass-primary">
              {language === "es" ? "Tu Eco" : "Your Echo"}
            </span>
            <span
              className={`font-mono text-[9px] font-bold truncate max-w-full ${
                isSignalActive ? "text-amber-400" : "text-glass-muted"
              }`}
            >
              {isSignalActive
                ? `${remainingMinutes}m`
                : language === "es"
                ? "+ Emitir"
                : "+ Broadcast"}
            </span>
          </div>
        </div>

        {/* NODOS SIGUIENTES: SEÑALES ACTIVAS DE PERFILES CERCANOS */}
        {tideCards.map((card) => {
          const { profile, signal } = card;
          const photo = profile.avatarUrl || profile.galleryUrls?.[0];
          const config = getIntentConfig(signal?.intent, signal?.locationType);

          return (
            <div
              key={`tide-story-${profile.id}`}
              className="flex flex-col items-center gap-1.5 snap-start shrink-0"
            >
              <BrutalistButton
                type="button"
                variant="ghost"
                onClick={() => handleSelectStory(profile)}
                style={{ width: "64px", height: "64px", minWidth: "64px", minHeight: "64px" }}
                aria-label={`Ver perfil y señal de ${profile.codename}, a ${formatDistance(profile.distanceMeters)}`}
                className={`group relative w-16 h-16 min-w-16 min-h-16 rounded-full p-[2.5px] cursor-pointer active:scale-95 transition-transform flex items-center justify-center focus:outline-none flex-shrink-0 border-0 bg-gradient-to-tr ${config.ringGradient}`}
              >
                {/* Foto de perfil Full Bleed */}
                <div className="relative w-full h-full rounded-full overflow-hidden bg-[#0a0910] flex items-center justify-center">
                  {/* Iniciales fallback detrás */}
                  <div className="absolute inset-0 flex items-center justify-center bg-[#13111c] text-neutral-400 font-mono text-xs font-bold select-none">
                    {profile.codename.substring(0, 2).toUpperCase()}
                  </div>

                  {photo && (
                    <img
                      src={photo}
                      alt={profile.codename}
                      loading="lazy"
                      decoding="async"
                      onError={(e) => {
                        (e.currentTarget as HTMLElement).style.display = "none";
                      }}
                      className={`relative z-10 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ${
                        profile.isFogMode ? "filter blur-[3px]" : ""
                      }`}
                    />
                  )}

                  <div className="absolute inset-0 z-20 bg-black/10 group-hover:bg-transparent transition-colors" />
                </div>

                {/* Badge de intención táctico en la esquina inferior */}
                <div
                  style={{ width: "24px", height: "24px", minWidth: "24px", minHeight: "24px" }}
                  className={`absolute bottom-0 right-0 z-30 w-6 h-6 min-w-6 min-h-6 rounded-full flex items-center justify-center shadow-md transition-transform group-hover:scale-110 border-0 ${config.badgeBg}`}
                >
                  {config.icon}
                </div>
              </BrutalistButton>

              {/* Información del perfil: Codename y Telemetría con punto de estado */}
              <div className="flex flex-col items-center max-w-[70px]">
                <span className="font-mono text-[10.5px] font-bold text-glass-primary truncate max-w-full">
                  {profile.codename}
                </span>
                <span className="font-mono text-[9px] text-glass-muted truncate max-w-full flex items-center gap-1">
                  <span className={`w-1.5 h-1.5 rounded-full ${config.dotColor} flex-shrink-0`} />
                  <span>{formatDistance(profile.distanceMeters)}</span>
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
