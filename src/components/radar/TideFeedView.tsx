"use client";

import React, { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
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
  Mic,
  Volume2,
  Heart,
  Zap,
} from "lucide-react";
import Image from "next/image";
import { EcoCardInline } from "@/components/eco/EcoCardInline";
import { ENERGY_VIBE_CATALOG } from "@/data/energyCatalog";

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
  const radarMatrix = useRadarMatrix();
  const filters = radarMatrix?.filters || {
    bodyStates: [],
    roles: [],
    minIntensity: 0,
    maxDistanceKm: 50,
    immediateHostOnly: false,
    selectedKinks: [],
    energyVibes: [],
    onlyAntiGhost: false,
    searchQuery: "",
  };
  const setFilters = radarMatrix?.setFilters || (() => {});
  const isOnTheClockFilterActive = Boolean(radarMatrix?.isOnTheClockFilterActive);
  const setIsOnTheClockFilterActive = radarMatrix?.setIsOnTheClockFilterActive || (() => {});
  const setSelectedProfile = radarMatrix?.setSelectedProfile || (() => {});
  const setIsFilterDrawerOpen = radarMatrix?.setIsFilterDrawerOpen || (() => {});
  const { setActiveChatProfileId } = useChat();

  const [isMounted, setIsMounted] = useState(false);
  const [isPhotoRevealed, setIsPhotoRevealed] = useState(false);
  const [pulseSentMap, setPulseSentMap] = useState<Record<string, boolean>>({});
  const [isPlayingVoice, setIsPlayingVoice] = useState(false);
  const [showPulseBurst, setShowPulseBurst] = useState(false);
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0);
  const [isVibePopoverOpen, setIsVibePopoverOpen] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const activeFiltersCount =
    (filters.bodyStates.length < 3 ? 1 : 0) +
    filters.roles.length +
    (filters.minIntensity > 1 ? 1 : 0) +
    (filters.immediateHostOnly ? 1 : 0) +
    filters.selectedKinks.length +
    (filters.energyVibes?.length || 0) +
    (filters.onlyAntiGhost ? 1 : 0) +
    (filters.searchQuery ? 1 : 0) +
    (isOnTheClockFilterActive ? 1 : 0);

  const lastTapRef = useRef<number>(0);
  const voiceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const vibePopoverRef = useRef<HTMLDivElement>(null);

  // Cerrar el popover de sintonía al presionar Escape
  useEffect(() => {
    if (!isVibePopoverOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsVibePopoverOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isVibePopoverOpen]);

  const handleClearQuickFilters = () => {
    setFilters((prev) => ({
      ...prev,
      energyVibes: [],
      immediateHostOnly: false,
    }));
    setIsOnTheClockFilterActive(false);
    audioEngine.playPulse();
  };

  const currentCard: EnrichedTideCard | undefined = tideCards[activeTideIndex];

  const allPhotos = React.useMemo(() => {
    if (!currentCard) return [];
    const list = [currentCard.profile.avatarUrl];
    if (currentCard.profile.galleryUrls && currentCard.profile.galleryUrls.length > 0) {
      for (const url of currentCard.profile.galleryUrls) {
        if (url && !list.includes(url)) list.push(url);
      }
    }
    return list;
  }, [currentCard]);

  // Reset photo index al cambiar de tarjeta
  useEffect(() => {
    setSelectedPhotoIndex(0);
  }, [currentCard?.profile.id]);

  // Limpiar timer de voz al desmontar o cambiar de tarjeta
  useEffect(() => {
    setIsPlayingVoice(false);
    audioEngine.stopAmbientPreview();
    if (voiceTimerRef.current) {
      clearTimeout(voiceTimerRef.current);
      voiceTimerRef.current = null;
    }
  }, [activeTideIndex]);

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
    audioEngine.playSubBass(75, 0.2);
    setPulseSentMap((prev) => ({ ...prev, [profileId]: true }));
  };

  // Manejador de doble tap para pulso táctico instantáneo
  const handleCardPointerDown = (profileId: string) => {
    const now = Date.now();
    const timeDiff = now - lastTapRef.current;

    if (timeDiff < 320 && timeDiff > 40) {
      // Doble tap confirmado
      handleSendPulse(profileId);
      setShowPulseBurst(true);
      setTimeout(() => setShowPulseBurst(false), 700);
      lastTapRef.current = 0;
      return;
    }

    lastTapRef.current = now;
    setIsPhotoRevealed(true);
    audioEngine.playSubBass(50, 0.1);
  };

  const handleCardPointerUp = () => {
    setIsPhotoRevealed(false);
  };

  // Reproductor de Voice Vibe (5 segundos de preescucha analógica)
  const toggleVoiceVibe = (vibeTone: string) => {
    if (isPlayingVoice) {
      audioEngine.stopAmbientPreview();
      setIsPlayingVoice(false);
      if (voiceTimerRef.current) {
        clearTimeout(voiceTimerRef.current);
        voiceTimerRef.current = null;
      }
    } else {
      audioEngine.playSubBass(65, 0.2);
      audioEngine.playAmbientPreview(vibeTone === "fiery" ? "dark_techno" : "sensual_downtempo");
      setIsPlayingVoice(true);

      voiceTimerRef.current = setTimeout(() => {
        audioEngine.stopAmbientPreview();
        setIsPlayingVoice(false);
        voiceTimerRef.current = null;
      }, 5000);
    }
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

  const renderVibeModal = () => {
    if (!isVibePopoverOpen || !isMounted || typeof document === "undefined") return null;

    return createPortal(
      <>
        {/* Backdrop táctico con zIndex blindado */}
        <div
          style={{ zIndex: 9998 }}
          className="fixed inset-0 bg-black/80 backdrop-blur-xs animate-in fade-in duration-150"
          onClick={() => setIsVibePopoverOpen(false)}
          aria-hidden="true"
        />

        {/* Modal / Bottom Sheet Flotante en zIndex 9999 */}
        <div
          ref={vibePopoverRef}
          role="dialog"
          aria-modal="true"
          aria-label="Filtrar por Sintonía"
          style={{ zIndex: 9999 }}
          className="fixed inset-x-0 bottom-0 sm:bottom-auto sm:top-24 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 w-full sm:w-84 rounded-t-3xl sm:rounded-2xl bg-obsidian-surface/98 backdrop-blur-2xl border-t sm:border border-white/20 shadow-[0_-16px_50px_rgba(0,0,0,0.98)] p-4 pb-[calc(4.5rem+env(safe-area-inset-bottom,20px))] sm:p-4 sm:pb-4 max-h-[85dvh] overflow-y-auto animate-in slide-in-from-bottom duration-200 sm:zoom-in-95 select-none"
        >
          {/* Drag handle en mobile */}
          <div
            onClick={() => setIsVibePopoverOpen(false)}
            className="w-12 h-1.5 bg-neutral-600 hover:bg-neutral-500 rounded-full mx-auto mb-3 sm:hidden cursor-pointer"
          />

          <div className="flex items-center justify-between px-1 py-1.5 border-b border-white/10 mb-3">
            <div className="flex items-center gap-1.5">
              <span className="text-base">✨</span>
              <span className="text-xs font-mono font-black uppercase text-white">
                Sintonía / Vibra
              </span>
            </div>
            {filters.energyVibes.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setFilters((prev) => ({ ...prev, energyVibes: [] }));
                  audioEngine.playPulse();
                }}
                className="text-[10px] font-mono font-bold text-electricViolet-glow hover:underline cursor-pointer"
              >
                Limpiar
              </button>
            )}
          </div>

          <div className="space-y-1.5 max-h-[50dvh] overflow-y-auto pr-1 custom-scrollbar">
            {ENERGY_VIBE_CATALOG.map((vibe) => {
              const isSelected = filters.energyVibes.includes(vibe.id);
              return (
                <button
                  key={vibe.id}
                  type="button"
                  onClick={() => {
                    setFilters((prev) => {
                      const exists = prev.energyVibes.includes(vibe.id);
                      const next = exists
                        ? prev.energyVibes.filter((id) => id !== vibe.id)
                        : [...prev.energyVibes, vibe.id];
                      return { ...prev, energyVibes: next };
                    });
                    audioEngine.playSubBass(60, 0.1);
                  }}
                  className={`w-full px-3 py-2.5 rounded-xl text-left text-xs font-mono flex items-center justify-between transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-electricViolet/25 text-white border border-electricViolet/50 font-bold shadow-xs"
                      : "text-neutral-300 hover:bg-white/5 border border-white/5"
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <span className="text-base">{vibe.emoji}</span>
                    <span className="truncate">{vibe.label}</span>
                  </div>
                  {isSelected && (
                    <span className="text-electricViolet-glow font-bold text-xs ml-2">✓</span>
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              setIsVibePopoverOpen(false);
              audioEngine.playPulse();
            }}
            className="w-full mt-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-mono text-xs font-bold uppercase transition-colors cursor-pointer"
          >
            Listo
          </button>
        </div>
      </>,
      document.body
    );
  };

  const renderQuickFilters = () => (
    <>
      <div className="px-3 pb-1.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar z-30">
        {/* 1. Sintonía (Vibe / Intención) */}
        <button
          type="button"
          data-testid="tide-filter-vibe-btn"
          onClick={(e) => {
            e.stopPropagation();
            setIsVibePopoverOpen(!isVibePopoverOpen);
            audioEngine.playPulse();
          }}
          className={`min-h-[44px] h-[44px] px-3.5 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 border transition-all cursor-pointer whitespace-nowrap ${
            filters.energyVibes.length > 0
              ? "bg-electricViolet/25 text-white border-electricViolet/60 shadow-[0_0_12px_rgba(139,92,246,0.35)]"
              : "bg-black/60 text-neutral-400 border-white/10 hover:text-neutral-200"
          }`}
          aria-label="Filtrar por Sintonía"
          aria-expanded={isVibePopoverOpen}
        >
          <span>✨</span>
          <span>
            {filters.energyVibes.length === 0
              ? "Sintonía ▾"
              : filters.energyVibes.length === 1
              ? `${ENERGY_VIBE_CATALOG.find((v) => v.id === filters.energyVibes[0])?.emoji || "✨"} ${ENERGY_VIBE_CATALOG.find((v) => v.id === filters.energyVibes[0])?.label || "Sintonía"}`
              : `Sintonía (${filters.energyVibes.length})`}
          </span>
        </button>

        {/* 2. Con Lugar (Hosting 🏠) */}
        <button
          type="button"
          data-testid="tide-filter-host-btn"
          onClick={() => {
            setFilters((prev) => ({
              ...prev,
              immediateHostOnly: !prev.immediateHostOnly,
            }));
            audioEngine.playPulse();
          }}
          className={`min-h-[44px] h-[44px] px-3.5 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 border transition-all cursor-pointer whitespace-nowrap ${
            filters.immediateHostOnly
              ? "bg-emerald-500/25 text-emerald-300 border-emerald-500/60 shadow-[0_0_12px_rgba(16,185,129,0.35)]"
              : "bg-black/60 text-neutral-400 border-white/10 hover:text-neutral-200"
          }`}
          aria-label="Filtrar Con Lugar"
          aria-pressed={filters.immediateHostOnly}
        >
          <span>🏠</span>
          <span>Con lugar</span>
        </button>

        {/* 3. Disponibles Ahora (⚡ Ready Now / On The Clock) */}
        <button
          type="button"
          data-testid="tide-filter-now-btn"
          onClick={() => {
            setIsOnTheClockFilterActive(!isOnTheClockFilterActive);
            audioEngine.playSubBass(75, 0.15);
          }}
          className={`min-h-[44px] h-[44px] px-3.5 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 border transition-all cursor-pointer whitespace-nowrap ${
            isOnTheClockFilterActive
              ? "bg-bloodNeon/30 text-white border-bloodNeon/70 shadow-[0_0_12px_rgba(255,30,56,0.4)]"
              : "bg-black/60 text-neutral-400 border-white/10 hover:text-neutral-200"
          }`}
          aria-label="Filtrar Disponibles Ahora"
          aria-pressed={isOnTheClockFilterActive}
        >
          <span className="text-amber-400">⚡</span>
          <span>Ahora (&lt;30m)</span>
        </button>

        {/* 4. Filtros Avanzados (🎛️ Drawer) */}
        <button
          type="button"
          data-testid="tide-advanced-filters-btn"
          onClick={() => {
            setIsFilterDrawerOpen(true);
            audioEngine.playPulse();
          }}
          className={`min-h-[44px] h-[44px] px-3.5 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 border transition-all cursor-pointer whitespace-nowrap ${
            activeFiltersCount > 0
              ? "bg-bloodNeon/25 text-white border-bloodNeon/60 shadow-[0_0_12px_rgba(255,30,56,0.35)]"
              : "bg-black/60 text-neutral-400 border-white/10 hover:text-neutral-200"
          }`}
          aria-label="Abrir filtros avanzados"
        >
          <span>🎛️</span>
          <span>Filtros</span>
          {activeFiltersCount > 0 && (
            <span className="w-3.5 h-3.5 rounded-full bg-bloodNeon text-white text-[9px] font-mono font-black flex items-center justify-center">
              {activeFiltersCount}
            </span>
          )}
        </button>

        {/* 5. Limpiar si hay activos */}
        {(filters.energyVibes.length > 0 || filters.immediateHostOnly || isOnTheClockFilterActive) && (
          <button
            type="button"
            data-testid="tide-filter-clear-btn"
            onClick={handleClearQuickFilters}
            className="min-h-[44px] h-[44px] px-3 rounded-xl text-xs font-mono text-neutral-400 hover:text-white bg-black/60 border border-white/10 flex items-center gap-1 cursor-pointer transition-colors"
            title="Limpiar filtros"
            aria-label="Limpiar filtros"
          >
            <span>✕</span>
          </button>
        )}
      </div>
      {renderVibeModal()}
    </>
  );

  if (!currentCard) {
    const hasActiveFilters =
      filters.energyVibes.length > 0 || filters.immediateHostOnly || isOnTheClockFilterActive;

    return (
      <div
        className="flex-1 flex flex-col relative w-full max-w-xl mx-auto select-none overflow-hidden bg-obsidian box-border"
        style={{
          height: "calc(100dvh - 3.75rem - env(safe-area-inset-top, 0px))",
          maxHeight: "calc(100dvh - 3.75rem - env(safe-area-inset-top, 0px))",
          paddingBottom: "calc(5.75rem + env(safe-area-inset-bottom, 0px))",
        }}
      >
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
              aria-label="Modo La Marea"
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
              aria-label="Modo Grilla Densa"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Grilla</span>
            </button>
          </div>

          <span className="text-[10px] font-mono text-neutral-400 px-2.5 py-1 rounded-lg bg-black/40 border border-white/10">
            0 / 0
          </span>
        </div>

        {/* 3 Filtros Rápidos Innegociables */}
        {renderQuickFilters()}

        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <Radio className="w-12 h-12 text-electricViolet animate-pulse mb-3" />
          <h3 className="text-sm font-bold font-mono uppercase text-white">
            {hasActiveFilters ? "No hay señales con estos filtros" : "Buscando señales cerca..."}
          </h3>
          <p className="text-xs text-neutral-400 mt-1 max-w-xs">
            {hasActiveFilters
              ? "Probá limpiando los filtros para ver quién está en tu zona."
              : "Sintonizando la movida en vivo en tu radio."}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              data-testid="tide-empty-clear-btn"
              onClick={handleClearQuickFilters}
              className="mt-3 px-3.5 py-1.5 rounded-xl bg-electricViolet/20 hover:bg-electricViolet/30 border border-electricViolet/50 text-xs font-mono font-bold text-white transition-all cursor-pointer shadow-violet-soft"
            >
              Limpiar filtros
            </button>
          )}
        </div>
      </div>
    );
  }

  const { profile, signal, estimatedArrivalMin, resonatesCount } = currentCard;
  const isPulseSent = Boolean(pulseSentMap[profile.id]);

  const activePhotoUrl = allPhotos[selectedPhotoIndex] || profile.avatarUrl;

  return (
    <div
      className="flex-1 flex flex-col relative w-full max-w-xl mx-auto select-none overflow-hidden bg-obsidian box-border"
      style={{
        height: "calc(100dvh - 3.75rem - env(safe-area-inset-top, 0px))",
        maxHeight: "calc(100dvh - 3.75rem - env(safe-area-inset-top, 0px))",
        paddingBottom: "calc(5.75rem + env(safe-area-inset-bottom, 0px))",
      }}
    >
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
            aria-label="Modo La Marea"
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
            aria-label="Modo Grilla Densa"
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

      {/* 3 Filtros Rápidos Innegociables de La Marea */}
      {renderQuickFilters()}

      {/* Píldora del Ritual Eco 20:00 */}
      <div className="px-3 pb-1.5 z-20">
        <EcoCardInline compact />
      </div>

      {/* Tarjeta Inmersiva a Pantalla Completa con Navegación 1-Thumb Flick */}
      <motion.div
        drag="y"
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={0.25}
        onDragEnd={(_, info) => {
          if ((info.offset.y < -50 || info.velocity.y < -300) && activeTideIndex < tideCards.length - 1) {
            handleNext();
          } else if ((info.offset.y > 50 || info.velocity.y > 300) && activeTideIndex > 0) {
            handlePrev();
          }
        }}
        data-testid="tide-card"
        className="flex-1 relative mx-2 sm:mx-3 my-0.5 rounded-3xl border border-white/15 bg-obsidian-surface overflow-hidden shadow-card-elevation flex flex-col touch-manipulation cursor-pointer"
        onClick={() => handleProfileClick(profile)}
      >
        {/* Foto de Fondo con Hold-to-Reveal y Doble Tap para Pulso */}
        <div
          data-testid="tide-photo-container"
          className="absolute inset-0 z-0 touch-manipulation cursor-pointer"
          onPointerDown={() => handleCardPointerDown(profile.id)}
          onPointerUp={handleCardPointerUp}
          onPointerCancel={handleCardPointerUp}
          onPointerLeave={handleCardPointerUp}
        >
          <div className="relative w-full h-full">
            <Image
              src={activePhotoUrl}
              alt={profile.codename}
              fill
              unoptimized
              className={`object-cover object-top sm:object-cover transition-all duration-300 ${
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

            {/* Dock Flotante de Miniaturas de Fotos de Galería */}
            {allPhotos.length > 1 && (
              <div
                className="absolute left-3 top-16 z-20 flex flex-col gap-1.5 p-1 rounded-2xl bg-black/75 backdrop-blur-md border border-white/15 shadow-md pointer-events-auto"
                onClick={(e) => e.stopPropagation()}
              >
                {allPhotos.map((photoUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      audioEngine.playPulse();
                      setSelectedPhotoIndex(idx);
                    }}
                    className={`relative w-8 h-8 sm:w-9 sm:h-9 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                      selectedPhotoIndex === idx
                        ? "border-electricViolet shadow-violet-soft scale-105"
                        : "border-white/20 opacity-70 hover:opacity-100 hover:border-white/50"
                    }`}
                    title={`Ver foto ${idx + 1}`}
                    aria-label={`Ver foto ${idx + 1}`}
                  >
                    <Image
                      src={photoUrl}
                      alt={`Miniatura ${idx + 1}`}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Overlay Animado de Doble Tap (Pulso Táctico) */}
            <AnimatePresence>
              {showPulseBurst && (
                <motion.div
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1.2, opacity: 1 }}
                  exit={{ scale: 1.6, opacity: 0 }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                  className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none"
                >
                  <div className="w-24 h-24 rounded-full bg-bloodNeon/30 border-2 border-bloodNeon flex items-center justify-center shadow-[0_0_50px_rgba(255,0,85,0.8)]">
                    <Activity className="w-12 h-12 text-white animate-pulse" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* 1. Header de Señal Viva (Token de Intención & Cuenta Regresiva) */}
        <div className="relative z-10 p-4 space-y-2 pointer-events-none">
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
        <div className="flex-1 pointer-events-none" />

        {/* 2. Reproductor de Voice Vibe (Preescucha de 5 segundos) */}
        <div className="relative z-20 px-3.5 py-1.5 mx-2.5 sm:mx-3 mb-1.5 flex items-center justify-between bg-black/75 backdrop-blur-md rounded-2xl border border-white/15 shadow-sm">
          <button
            type="button"
            data-testid="voice-vibe-play-btn"
            onClick={(e) => {
              e.stopPropagation();
              toggleVoiceVibe(signal.vibeTone);
            }}
            className="flex items-center gap-2.5 text-left cursor-pointer group focus-visible:outline-none"
            aria-label={isPlayingVoice ? "Detener audio de voz" : "Escuchar voz y vibra (5s)"}
          >
            <div
              className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-all ${
                isPlayingVoice
                  ? "bg-electricViolet text-white shadow-violet-soft animate-pulse"
                  : "bg-white/10 text-neutral-300 group-hover:text-white group-hover:bg-white/20"
              }`}
            >
              {isPlayingVoice ? <Volume2 className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase font-black text-white block">
                {isPlayingVoice ? "REPRODUCIENDO VIBRA (5S)" : "VOICE VIBE // ESCUCHAR"}
              </span>
              <span className="text-[9px] font-mono text-neutral-400">
                {signal.vibeTone ? `Vibra ${signal.vibeTone}` : "5s preescucha analógica"}
              </span>
            </div>
          </button>

          {/* Barras de Ecualizador Animadas */}
          <div className="flex items-center gap-1 h-4 sm:h-5 px-1 pointer-events-none" aria-hidden="true">
            {[0.3, 0.7, 0.4, 0.9, 0.5, 1, 0.6, 0.4].map((h, i) => (
              <motion.div
                key={i}
                animate={
                  isPlayingVoice
                    ? { scaleY: [h, 1.4, h * 0.4, 1.2, h] }
                    : { scaleY: h }
                }
                transition={
                  isPlayingVoice
                    ? { repeat: Infinity, duration: 0.5, delay: i * 0.06 }
                    : { duration: 0.2 }
                }
                className={`w-1 rounded-full ${
                  isPlayingVoice ? "bg-electricViolet-glow" : "bg-neutral-600"
                }`}
                style={{ height: "100%", transformOrigin: "bottom" }}
              />
            ))}
          </div>
        </div>

        {/* 3 & 4. Información de Identidad, Resonancia Bilateral y Acciones */}
        <div className="relative z-10 p-3 sm:p-4 space-y-2 sm:space-y-2.5 bg-gradient-to-t from-black via-black/85 to-transparent">
          <div className="space-y-0.5">
            <div className="flex items-center justify-between">
              <div
                onClick={() => handleProfileClick(profile)}
                className="flex items-center gap-2 cursor-pointer group"
              >
                <h2 className="text-lg sm:text-xl font-bold font-mono text-white group-hover:text-electricViolet-glow transition-colors">
                  {profile.codename}
                </h2>
                <span className="text-xs sm:text-sm font-mono text-neutral-400">
                  {profile.age}
                </span>
                {profile.verification?.isVerified && (
                  <ShieldCheck className="w-4 h-4 text-amber-400" />
                )}
              </div>

              {/* 3. Distintivo de Resonancia Bilateral */}
              <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-xl bg-electricViolet/20 border border-electricViolet/50 text-[10px] font-mono font-bold text-electricViolet-glow flex items-center gap-1 shadow-violet-soft">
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
          <div className="grid grid-cols-3 gap-2 pt-0.5">
            {/* 1. Mandar Pulso */}
            <button
              type="button"
              data-testid="tide-pulse-btn"
              onClick={(e) => {
                e.stopPropagation();
                handleSendPulse(profile.id);
              }}
              disabled={isPulseSent}
              className={`min-h-[46px] rounded-xl sm:rounded-2xl font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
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
              onClick={(e) => {
                e.stopPropagation();
                handleChatClick(profile.id);
              }}
              className="min-h-[46px] rounded-xl sm:rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 text-cyan-400" />
              <span>Chat</span>
            </button>

            {/* 3. Ver Ficha Completa */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleProfileClick(profile);
              }}
              className="min-h-[46px] rounded-xl sm:rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-neutral-300 font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1 transition-all cursor-pointer"
            >
              <span>Ficha</span>
            </button>
          </div>
        </div>

        {/* Controles de Navegación Vertical (Flick up / down con hit target >= 44px) */}
        <div className="absolute right-3 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handlePrev();
            }}
            disabled={activeTideIndex === 0}
            className={`w-11 h-11 min-h-[44px] min-w-[44px] rounded-full bg-black/70 border border-white/20 text-white flex items-center justify-center backdrop-blur-md transition-all ${
              activeTideIndex === 0
                ? "opacity-30 cursor-not-allowed"
                : "hover:bg-white/20 cursor-pointer active:scale-95"
            }`}
            aria-label="Señal anterior"
          >
            <ChevronUp className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleNext();
            }}
            disabled={activeTideIndex === tideCards.length - 1}
            className={`w-11 h-11 min-h-[44px] min-w-[44px] rounded-full bg-black/70 border border-white/20 text-white flex items-center justify-center backdrop-blur-md transition-all ${
              activeTideIndex === tideCards.length - 1
                ? "opacity-30 cursor-not-allowed"
                : "hover:bg-white/20 cursor-pointer active:scale-95"
            }`}
            aria-label="Siguiente señal"
          >
            <ChevronDown className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    </div>
  );
};
