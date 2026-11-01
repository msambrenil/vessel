"use client";

import React, { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useSignal, useChat, useRadarMatrix, useLogistics } from "@/context/VesselContext";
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
import { ENERGY_VIBE_CATALOG } from "@/data/energyCatalog";
import { BrutalistButton } from "@/components/ui/BrutalistButton";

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
  const { activePlayingVoiceId, playVoiceVibe, stopVoiceVibe } = useLogistics();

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
  const pointerStartRef = useRef<{ time: number; x: number; y: number } | null>(null);
  const isHoldGestureRef = useRef<boolean>(false);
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
    radarMatrix?.transmitSignal?.(profileId);
    setPulseSentMap((prev) => ({ ...prev, [profileId]: true }));
  };

  // Manejador de doble tap para pulso táctico instantáneo y hold-to-reveal
  const handleCardPointerDown = (profileId: string, e?: React.PointerEvent) => {
    const now = Date.now();
    pointerStartRef.current = {
      time: now,
      x: e ? e.clientX : 0,
      y: e ? e.clientY : 0,
    };
    isHoldGestureRef.current = false;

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

  const handleCardPointerUp = (e?: React.PointerEvent) => {
    if (pointerStartRef.current) {
      const elapsed = Date.now() - pointerStartRef.current.time;
      const movedY = e ? Math.abs(e.clientY - pointerStartRef.current.y) : 0;
      if (elapsed > 200 || movedY > 10) {
        isHoldGestureRef.current = true;
      }
    }
    setIsPhotoRevealed(false);
  };

  // Reproductor de Voice Vibe (5 segundos de preescucha analógica o nota real)
  const toggleVoiceVibe = (profile: any, vibeTone: string) => {
    if (profile?.voiceVibe) {
      if (activePlayingVoiceId === profile.voiceVibe.id) {
        stopVoiceVibe();
      } else {
        playVoiceVibe(profile.voiceVibe);
      }
      return;
    }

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
          className="fixed inset-0 bg-[var(--vessel-scrim-backdrop)] backdrop-blur-xs animate-in fade-in duration-150"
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
          className="fixed inset-x-0 bottom-0 sm:bottom-auto sm:top-24 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 w-full sm:w-84 rounded-t-3xl sm:rounded-2xl liquid-glass-sheet p-4 pb-[calc(4.5rem+env(safe-area-inset-bottom,20px))] sm:p-4 sm:pb-4 max-h-[85dvh] overflow-y-auto animate-in slide-in-from-bottom duration-200 sm:zoom-in-95 select-none"
        >
          {/* Drag handle en mobile */}
          <div
            onClick={() => setIsVibePopoverOpen(false)}
            className="w-12 h-1.5 bg-glass-muted/40 hover:bg-glass-muted rounded-full mx-auto mb-3 sm:hidden cursor-pointer"
          />

          <div className="flex items-center justify-between px-1 py-1.5 border-0 mb-3">
            <div className="flex items-center gap-1.5">
              <span className="text-base">✨</span>
              <span className="text-xs font-sans font-bold text-glass-primary">
                Sintonía / Vibra
              </span>
            </div>
            {filters.energyVibes.length > 0 && (
              <BrutalistButton
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => {
                  setFilters((prev) => ({ ...prev, energyVibes: [] }));
                  audioEngine.playPulse();
                }}
                className="text-[10px] font-sans font-semibold text-electricViolet hover:underline cursor-pointer p-0 h-auto"
              >
                Limpiar
              </BrutalistButton>
            )}
          </div>

          <div className="space-y-1.5 max-h-[50dvh] overflow-y-auto pr-1 custom-scrollbar">
            {ENERGY_VIBE_CATALOG.map((vibe) => {
              const isSelected = filters.energyVibes.includes(vibe.id);
              return (
                <BrutalistButton
                  key={vibe.id}
                  type="button"
                  variant="ghost"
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
                  className={`w-full px-3 py-2.5 rounded-xl text-left text-xs font-sans flex items-center justify-between transition-colors cursor-pointer border-0 h-auto ${
                    isSelected
                      ? "bg-electricViolet/20 text-electricViolet font-bold shadow-xs"
                      : "text-glass-secondary hover:bg-glass-hover"
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <span className="text-base">{vibe.emoji}</span>
                    <span className="truncate">{vibe.label}</span>
                  </div>
                  {isSelected && (
                    <span className="text-electricViolet-glow font-bold text-xs ml-2">✓</span>
                  )}
                </BrutalistButton>
              );
            })}
          </div>

          <BrutalistButton
            variant="primary"
            size="md"
            onClick={() => {
              setIsVibePopoverOpen(false);
            }}
            className="w-full mt-3 min-h-[44px]"
          >
            Listo
          </BrutalistButton>
        </div>
      </>,
      document.body
    );
  };

  const renderQuickFilters = () => (
    <>
      <div className="px-3 pb-1.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar z-30">
        {/* 1. Sintonía (Vibe / Intención) */}
        <BrutalistButton
          type="button"
          variant="ghost"
          data-testid="tide-filter-vibe-btn"
          onClick={(e) => {
            e.stopPropagation();
            setIsVibePopoverOpen(!isVibePopoverOpen);
            audioEngine.playPulse();
          }}
          className={`min-h-[44px] h-[44px] px-3.5 rounded-xl text-xs font-sans font-semibold flex items-center gap-1.5 border-0 transition-all cursor-pointer whitespace-nowrap active:scale-95 ${
            filters.energyVibes.length > 0
              ? "bg-electricViolet text-white shadow-violet-soft"
              : "satin-surface-card text-glass-secondary hover:bg-glass-hover hover:text-glass-primary"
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
        </BrutalistButton>

        {/* 2. Con Lugar (Hosting 🏠) */}
        <BrutalistButton
          type="button"
          variant="ghost"
          data-testid="tide-filter-host-btn"
          onClick={() => {
            setFilters((prev) => ({
              ...prev,
              immediateHostOnly: !prev.immediateHostOnly,
            }));
            audioEngine.playPulse();
          }}
          className={`min-h-[44px] h-[44px] px-3.5 rounded-xl text-xs font-sans font-semibold flex items-center gap-1.5 border-0 transition-all cursor-pointer whitespace-nowrap active:scale-95 ${
            filters.immediateHostOnly
              ? "bg-emerald-600 text-white shadow-[0_4px_16px_rgba(16,185,129,0.3)]"
              : "satin-surface-card text-glass-secondary hover:bg-glass-hover hover:text-glass-primary"
          }`}
          aria-label="Filtrar Con Lugar"
          aria-pressed={filters.immediateHostOnly}
        >
          <span>🏠</span>
          <span>Con lugar</span>
        </BrutalistButton>

        {/* 3. Disponibles Ahora (⚡ Ready Now / On The Clock) */}
        <BrutalistButton
          type="button"
          variant="ghost"
          data-testid="tide-filter-now-btn"
          onClick={() => {
            setIsOnTheClockFilterActive(!isOnTheClockFilterActive);
            audioEngine.playSubBass(75, 0.15);
          }}
          className={`min-h-[44px] h-[44px] px-3.5 rounded-xl text-xs font-sans font-semibold flex items-center gap-1.5 border-0 transition-all cursor-pointer whitespace-nowrap active:scale-95 ${
            isOnTheClockFilterActive
              ? "bg-bloodNeon text-white shadow-[0_4px_16px_rgba(244,63,94,0.3)]"
              : "satin-surface-card text-glass-secondary hover:bg-glass-hover hover:text-glass-primary"
          }`}
          aria-label="Filtrar Disponibles Ahora"
          aria-pressed={isOnTheClockFilterActive}
        >
          <span className="text-amber-500">⚡</span>
          <span>Ahora (&lt;30m)</span>
        </BrutalistButton>

        {/* 4. Filtros Avanzados (🎛️ Drawer) */}
        <BrutalistButton
          type="button"
          variant="ghost"
          data-testid="tide-advanced-filters-btn"
          onClick={() => {
            setIsFilterDrawerOpen(true);
            audioEngine.playPulse();
          }}
          className={`min-h-[44px] h-[44px] px-3.5 rounded-xl text-xs font-sans font-semibold flex items-center gap-1.5 border-0 transition-all cursor-pointer whitespace-nowrap active:scale-95 ${
            activeFiltersCount > 0
              ? "bg-bloodNeon text-white shadow-[0_4px_16px_rgba(244,63,94,0.3)]"
              : "satin-surface-card text-glass-secondary hover:bg-glass-hover hover:text-glass-primary"
          }`}
          aria-label="Abrir filtros avanzados"
        >
          <span>🎛️</span>
          <span>Filtros</span>
          {activeFiltersCount > 0 && (
            <span className="w-3.5 h-3.5 rounded-full bg-rose-600 text-white text-[9px] font-mono font-black flex items-center justify-center shadow-xs">
              {activeFiltersCount}
            </span>
          )}
        </BrutalistButton>

        {/* 5. Limpiar si hay activos */}
        {(filters.energyVibes.length > 0 || filters.immediateHostOnly || isOnTheClockFilterActive) && (
          <BrutalistButton
            type="button"
            variant="ghost"
            data-testid="tide-filter-clear-btn"
            onClick={handleClearQuickFilters}
            className="min-h-[44px] h-[44px] px-3 rounded-xl text-xs font-sans text-glass-muted hover:text-glass-primary satin-surface-card hover:bg-glass-hover border-0 flex items-center gap-1 cursor-pointer transition-colors active:scale-95"
            title="Limpiar filtros"
            aria-label="Limpiar filtros"
          >
            <span>✕</span>
          </BrutalistButton>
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
        className="flex-1 min-h-0 flex flex-col relative w-full max-w-xl mx-auto select-none overflow-hidden bg-transparent box-border pb-[calc(5.75rem+env(safe-area-inset-bottom,0px))]"
      >
        {/* Switch Superior: Marea vs Grilla Densa */}
        <div className="px-3 pt-2 pb-1.5 flex items-center justify-between z-20">
          <div className="flex items-center gap-1 liquid-glass-chrome p-1 rounded-xl border-none shadow-liquid-violet">
            <BrutalistButton
              type="button"
              variant={viewMode === "tide" ? "primary" : "ghost"}
              size="sm"
              onClick={() => setViewMode("tide")}
              className={`px-3 py-1 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer h-auto ${
                viewMode === "tide"
                  ? "bg-gradient-to-r from-purple-600 to-electricViolet text-white shadow-[0_0_15px_rgba(132,74,255,0.4)]"
                  : "text-glass-secondary hover:text-glass-primary"
              }`}
              aria-label="Modo La Marea"
            >
              <span>🌊</span>
              <span>Marea</span>
            </BrutalistButton>
            <BrutalistButton
              type="button"
              variant={viewMode === "grid" ? "primary" : "ghost"}
              size="sm"
              onClick={() => setViewMode("grid")}
              className={`px-3 py-1 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer h-auto ${
                viewMode === "grid"
                  ? "bg-gradient-to-r from-purple-600 to-electricViolet text-white shadow-[0_0_15px_rgba(132,74,255,0.4)]"
                  : "text-glass-secondary hover:text-glass-primary"
              }`}
              aria-label="Modo Grilla Densa"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Grilla</span>
            </BrutalistButton>
          </div>

          <span className="text-[10px] font-mono text-glass-secondary px-2.5 py-1 rounded-lg liquid-glass-chrome border-none">
            0 / 0
          </span>
        </div>

        {/* 3 Filtros Rápidos Innegociables */}
        {renderQuickFilters()}

        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <Radio className="w-12 h-12 text-electricViolet animate-pulse mb-3" />
          <h3 className="text-sm font-bold font-mono uppercase text-glass-primary">
            {hasActiveFilters ? "No hay señales con estos filtros" : "Buscando señales cerca..."}
          </h3>
          <p className="text-xs text-glass-secondary mt-1 max-w-xs">
            {hasActiveFilters
              ? "Probá limpiando los filtros para ver quién está en tu zona."
              : "Sintonizando la movida en vivo en tu radio."}
          </p>
          {hasActiveFilters && (
            <BrutalistButton
              type="button"
              variant="outline"
              size="sm"
              data-testid="tide-empty-clear-btn"
              onClick={handleClearQuickFilters}
              className="mt-3 px-3.5 py-1.5 rounded-xl bg-purple-950/60 hover:bg-purple-900/60 border border-purple-500/50 text-xs font-mono font-bold text-white transition-all cursor-pointer shadow-violet-soft h-auto"
            >
              Limpiar filtros
            </BrutalistButton>
          )}
        </div>
      </div>
    );
  }

  const { profile, signal, estimatedArrivalMin, resonatesCount } = currentCard;
  const isPulseSent = Boolean(
    pulseSentMap[profile.id] ||
      (radarMatrix?.transmissions && (radarMatrix.transmissions[profile.id] || 0) > 0)
  );
  const isCurrentVoicePlaying =
    isPlayingVoice ||
    (Boolean(profile?.voiceVibe) && activePlayingVoiceId === profile.voiceVibe?.id);

  const activePhotoUrl = allPhotos[selectedPhotoIndex] || profile.avatarUrl;

  return (
    <div
      className="flex-1 min-h-0 flex flex-col relative w-full max-w-xl mx-auto select-none overflow-hidden bg-transparent box-border pb-[calc(5.75rem+env(safe-area-inset-bottom,0px))]"
    >
      {/* Switch Superior: Marea vs Grilla Densa */}
      <div className="px-3 pt-2 pb-1.5 flex items-center justify-between z-20">
        <div className="flex items-center gap-1 liquid-glass-chrome p-1 rounded-xl border-none shadow-liquid-violet">
          <BrutalistButton
            type="button"
            variant={viewMode === "tide" ? "primary" : "ghost"}
            size="sm"
            onClick={() => setViewMode("tide")}
            className={`px-3 py-1 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer h-auto ${
              viewMode === "tide"
                ? "bg-gradient-to-r from-purple-600 to-electricViolet text-white shadow-[0_0_15px_rgba(132,74,255,0.4)]"
                : "text-glass-secondary hover:text-glass-primary"
            }`}
            aria-label="Modo La Marea"
          >
            <span>🌊</span>
            <span>Marea</span>
          </BrutalistButton>
          <BrutalistButton
            type="button"
            variant={viewMode === "grid" ? "primary" : "ghost"}
            size="sm"
            onClick={() => setViewMode("grid")}
            className={`px-3 py-1 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer h-auto ${
              viewMode === "grid"
                ? "bg-gradient-to-r from-purple-600 to-electricViolet text-white shadow-[0_0_15px_rgba(132,74,255,0.4)]"
                : "text-glass-secondary hover:text-glass-primary"
            }`}
            aria-label="Modo Grilla Densa"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Grilla</span>
          </BrutalistButton>
        </div>

        {/* Indicador de posición en la Marea */}
        <span className="text-[10px] font-mono text-glass-secondary px-2.5 py-1 rounded-lg liquid-glass-chrome border-none">
          {activeTideIndex + 1} / {tideCards.length}
        </span>
      </div>

      {/* 3 Filtros Rápidos Innegociables de La Marea */}
      {renderQuickFilters()}


      {/* Tarjeta Inmersiva a Pantalla Completa con Navegación 1-Thumb Flick */}
      <motion.div
        drag="y"
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={0.25}
        data-cinema-surface="true"
        onDragStart={() => {
          isHoldGestureRef.current = true;
        }}
        onDragEnd={(_, info) => {
          if ((info.offset.y < -50 || info.velocity.y < -300) && activeTideIndex < tideCards.length - 1) {
            handleNext();
          } else if ((info.offset.y > 50 || info.velocity.y > 300) && activeTideIndex > 0) {
            handlePrev();
          }
        }}
        data-testid="tide-card"
        className="flex-1 relative mx-2 sm:mx-3 my-0.5 rounded-3xl border-0 bg-[#121018] overflow-hidden shadow-[0_12px_40px_rgba(0,0,0,0.9)] flex flex-col touch-manipulation cursor-pointer group"
        onClick={() => {
          if (isHoldGestureRef.current) {
            isHoldGestureRef.current = false;
            return;
          }
          if (pointerStartRef.current && Date.now() - pointerStartRef.current.time > 220) {
            return;
          }
          handleProfileClick(profile);
        }}
      >
        {/* Aura Ambiental Reactiva Nightlife Liquid (GPU scale3d + opacity, sin blur animado) */}
        <div
          data-testid="nightlife-tide-aura"
          className="absolute -inset-0.5 rounded-[26px] bg-gradient-to-tr from-purple-600/25 via-rose-600/15 to-electricViolet/25 opacity-70 animate-aura pointer-events-none"
        />

        {/* Foto de Fondo con Hold-to-Reveal y Doble Tap para Pulso */}
        <div
          data-testid="tide-photo-container"
          className="absolute inset-0 z-0 touch-manipulation cursor-pointer"
          onPointerDown={(e) => handleCardPointerDown(profile.id, e)}
          onPointerUp={(e) => handleCardPointerUp(e)}
          onPointerCancel={(e) => handleCardPointerUp(e)}
          onPointerLeave={(e) => handleCardPointerUp(e)}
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
            <div className="absolute inset-0 bg-gradient-to-t from-[#070709] via-black/40 to-black/60 pointer-events-none" />

            {/* Pill de Instrucción Hold-to-Reveal */}
            {!isPhotoRevealed && (
              <div className="absolute top-4 right-4 z-10 px-2.5 py-1 rounded-full bg-black/80 border border-transparent text-[10px] font-mono text-neutral-300 flex items-center gap-1.5 backdrop-blur-md pointer-events-none">
                <Eye className="w-3 h-3 text-electricViolet" />
                <span>Mantené para revelar</span>
              </div>
            )}

            {/* Dock Flotante de Miniaturas de Fotos de Galería */}
            {allPhotos.length > 1 && (
              <div
                className="absolute left-3 top-16 z-20 flex flex-col gap-1.5 p-1 rounded-2xl bg-[#070709]/85 backdrop-blur-md border border-transparent shadow-md pointer-events-auto"
                onClick={(e) => e.stopPropagation()}
              >
                {allPhotos.map((photoUrl, idx) => (
                  <BrutalistButton
                    key={idx}
                    type="button"
                    variant="ghost"
                    onClick={(e) => {
                      e.stopPropagation();
                      audioEngine.playPulse();
                      setSelectedPhotoIndex(idx);
                    }}
                    className={`relative w-8 h-8 sm:w-9 sm:h-9 rounded-xl overflow-hidden border-2 transition-all cursor-pointer p-0 h-auto ${
                      selectedPhotoIndex === idx
                        ? "border-purple-500 shadow-liquid-violet scale-105"
                        : "border-transparent opacity-70 hover:opacity-100 hover:border-purple-400/40"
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
                  </BrutalistButton>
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
                  <div className="w-24 h-24 rounded-full bg-rose-600/30 border-2 border-rose-500 flex items-center justify-center shadow-[0_0_50px_rgba(255,23,68,0.8)]">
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
              <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-rose-600 to-rose-500 text-white text-[10px] font-mono font-black uppercase tracking-wider flex items-center gap-1 shadow-[0_0_12px_rgba(255,23,68,0.4)]">
                <Flame className="w-3 h-3" />
                {signal.intent.toUpperCase()}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#070709]/80 border border-transparent text-[10px] font-mono text-amber-400 font-bold flex items-center gap-1 backdrop-blur-md">
                <Clock className="w-3 h-3" />
                {signal.timeframe === "now_30m" ? "30 min" : "Esta noche"}
              </span>
            </div>

            <div className="px-2 py-0.5 rounded-full bg-emerald-950/60 border border-emerald-500/50 text-[10px] font-mono text-emerald-300 font-bold flex items-center gap-1 backdrop-blur-md">
              <MapPin className="w-3 h-3" />
              <span>~{estimatedArrivalMin} min</span>
            </div>
          </div>
        </div>

        {/* Espaciador Central Flexible */}
        <div className="flex-1 pointer-events-none" />

        {/* 2. Reproductor de Voice Vibe (Preescucha de 5 segundos) */}
        <div className="relative z-20 px-3.5 py-2 mx-2.5 sm:mx-3 mb-1.5 flex items-center justify-between liquid-glass-hud rounded-[16px] border-0">
          <BrutalistButton
            type="button"
            variant="ghost"
            data-testid="voice-vibe-play-btn"
            onClick={(e) => {
              e.stopPropagation();
              toggleVoiceVibe(profile, signal.vibeTone);
            }}
            className="flex items-center gap-2.5 text-left cursor-pointer group focus-visible:outline-none p-0 h-auto"
            aria-label={isCurrentVoicePlaying ? "Detener audio de voz" : "Escuchar voz y vibra (5s)"}
          >
            <div
              className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-all ${
                isCurrentVoicePlaying
                  ? "bg-gradient-to-r from-purple-600 to-electricViolet text-white shadow-liquid-violet animate-pulse"
                  : "bg-white/10 text-neutral-300 group-hover:text-white group-hover:bg-white/20"
              }`}
            >
              {isCurrentVoicePlaying ? <Volume2 className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase font-black text-white block">
                {isCurrentVoicePlaying ? "REPRODUCIENDO VIBRA (5S)" : "VOICE VIBE // ESCUCHAR"}
              </span>
              <span className="text-[9px] font-mono text-neutral-400">
                {signal.vibeTone ? `Vibra ${signal.vibeTone}` : "5s preescucha analógica"}
              </span>
            </div>
          </BrutalistButton>

          {/* Barras de Ecualizador Animadas */}
          <div className="flex items-center gap-1 h-4 sm:h-5 px-1 pointer-events-none" aria-hidden="true">
            {[0.3, 0.7, 0.4, 0.9, 0.5, 1, 0.6, 0.4].map((h, i) => (
              <motion.div
                key={i}
                animate={
                  isCurrentVoicePlaying
                    ? { scaleY: [h, 1.4, h * 0.4, 1.2, h] }
                    : { scaleY: h }
                }
                transition={
                  isCurrentVoicePlaying
                    ? { repeat: Infinity, duration: 0.5, delay: i * 0.06 }
                    : { duration: 0.2 }
                }
                className={`w-1 rounded-full ${
                  isCurrentVoicePlaying ? "bg-electricViolet-glow" : "bg-neutral-600"
                }`}
                style={{ height: "100%", transformOrigin: "bottom" }}
              />
            ))}
          </div>
        </div>

        {/* 3 & 4. Información de Identidad, Resonancia Bilateral y Acciones */}
        <div className="relative z-10 p-3 sm:p-4 space-y-2 sm:space-y-2.5 bg-gradient-to-t from-[#070709] via-[#070709]/90 to-transparent">
          <div className="space-y-0.5">
            <div className="flex items-center justify-between">
              <div
                onClick={() => handleProfileClick(profile)}
                className="flex items-center gap-2 cursor-pointer group"
              >
                <h2 className="text-lg sm:text-xl font-bold font-mono text-white group-hover:text-purple-300 transition-colors">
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
              <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-xl bg-purple-950/60 border border-purple-500/50 text-[10px] font-mono font-bold text-purple-200 flex items-center gap-1 shadow-liquid-violet">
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

          {/* Barra de Acciones Tácticas (Thumb-First Liquid Glass HUD) */}
          <div className="grid grid-cols-3 gap-2 pt-0.5">
            {/* 1. Mandar Pulso */}
            <BrutalistButton
              type="button"
              variant={isPulseSent ? "primary" : "ghost"}
              data-testid="tide-pulse-btn"
              onClick={(e) => {
                e.stopPropagation();
                handleSendPulse(profile.id);
              }}
              disabled={isPulseSent}
              className={`min-h-[46px] rounded-[14px] font-sans text-xs font-semibold tracking-[-0.01em] flex items-center justify-center gap-1.5 transition-all cursor-pointer h-auto border-0 ${
                isPulseSent
                  ? "bg-gradient-to-r from-purple-600 to-electricViolet text-white shadow-[0_0_16px_rgba(132,74,255,0.5)]"
                  : "liquid-glass-pill hover:bg-electricViolet/25 text-white"
              }`}
            >
              <Activity aria-hidden="true" className="w-4 h-4 text-electricViolet" />
              <span>{isPulseSent ? "Pulsado" : "Pulso"}</span>
            </BrutalistButton>

            {/* 2. Abrir Chat Efímero */}
            <BrutalistButton
              type="button"
              variant="ghost"
              onClick={(e) => {
                e.stopPropagation();
                handleChatClick(profile.id);
              }}
              className="min-h-[46px] rounded-[14px] liquid-glass-pill hover:bg-cyan-500/20 border-0 text-white font-sans text-xs font-semibold tracking-[-0.01em] flex items-center justify-center gap-1.5 transition-all cursor-pointer h-auto"
            >
              <MessageCircle aria-hidden="true" className="w-4 h-4 text-cyan-400" />
              <span>Chat</span>
            </BrutalistButton>

            {/* 3. Ver Ficha Completa */}
            <BrutalistButton
              type="button"
              variant="ghost"
              onClick={(e) => {
                e.stopPropagation();
                handleProfileClick(profile);
              }}
              className="min-h-[46px] rounded-[14px] liquid-glass-pill hover:bg-electricViolet/20 border-0 text-neutral-200 hover:text-white font-sans text-xs font-semibold tracking-[-0.01em] flex items-center justify-center gap-1 transition-all cursor-pointer h-auto"
            >
              <span>Ficha</span>
            </BrutalistButton>
          </div>
        </div>

        {/* Controles de Navegación Vertical en Zona del Pulgar Derecho (hit target >= 44px) */}
        <div className="absolute right-3 bottom-36 z-20 flex flex-col gap-2">
          <BrutalistButton
            type="button"
            variant="ghost"
            size="icon"
            onClick={(e) => {
              e.stopPropagation();
              handlePrev();
            }}
            disabled={activeTideIndex === 0}
            className={`w-11 h-11 min-h-[44px] min-w-[44px] rounded-full liquid-glass-hud border-0 text-white flex items-center justify-center transition-all ${
              activeTideIndex === 0
                ? "opacity-30 cursor-not-allowed"
                : "hover:bg-electricViolet/30 cursor-pointer active:scale-95"
            }`}
            aria-label="Señal anterior"
          >
            <ChevronUp aria-hidden="true" className="w-4 h-4" />
          </BrutalistButton>
          <BrutalistButton
            type="button"
            variant="ghost"
            size="icon"
            onClick={(e) => {
              e.stopPropagation();
              handleNext();
            }}
            disabled={activeTideIndex === tideCards.length - 1}
            className={`w-11 h-11 min-h-[44px] min-w-[44px] rounded-full liquid-glass-hud border-0 text-white flex items-center justify-center transition-all ${
              activeTideIndex === tideCards.length - 1
                ? "opacity-30 cursor-not-allowed"
                : "hover:bg-electricViolet/30 cursor-pointer active:scale-95"
            }`}
            aria-label="Siguiente señal"
          >
            <ChevronDown aria-hidden="true" className="w-4 h-4" />
          </BrutalistButton>
        </div>
      </motion.div>
    </div>
  );
};
