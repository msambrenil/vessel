"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createPortal } from "react-dom";
import { useLogistics, useAuth, useSettings, useNocheViva } from "@/context/VesselContext";
import { TRANSLATIONS } from "@/lib/i18n/translations";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import {
  TacticalHotspot,
  HotspotCategory,
  HotspotReportReason,
  NightlifeEvent,
} from "@/types/vessel";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { calculateHaversineDistance } from "@/lib/geo/GeospatialEngine";
import { lockBodyScroll, unlockBodyScroll } from "@/components/ui/BrutalistModal";
import {
  Search,
  X,
  Plus,
  MapPin,
  Users,
  Star,
  ShieldAlert,
  ThumbsUp,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Clock,
  Send,
  Flag,
  Calendar,
  PartyPopper,
  Plane,
  Sparkles,
  Zap,
  Flame,
  Globe,
  Trees,
  Droplets,
  Wine,
} from "lucide-react";

import {
  TacticalSearchInput,
  FilterPill,
  SortSegmentedControl,
  BrutalistButton,
  BrutalistInput,
  BrutalistSelect,
  BrutalistTextarea,
  StealthCard,
  TacticalBottomSheet,
} from "@/components/ui";
import { ProposePlaceForm } from "@/components/radar/ProposePlaceForm";

export interface PlacesGridProps {
  onOpenNightlifeModal?: () => void;
  onOpenPulseTab?: () => void;
  hideNightlifeButton?: boolean;
  hideStickyHeader?: boolean;
  searchQuery?: string;
  onSearchQueryChange?: (val: string) => void;
  selectedCategory?: "all" | HotspotCategory | "nightlife";
  onSelectedCategoryChange?: (cat: "all" | HotspotCategory | "nightlife") => void;
  sortBy?: "distance" | "rating" | "activity";
  onSortByChange?: (sort: "distance" | "rating" | "activity") => void;
  isProposeOpen?: boolean;
  setIsProposeOpen?: (open: boolean) => void;
}

export const PlacesGrid: React.FC<PlacesGridProps> = ({
  onOpenNightlifeModal,
  onOpenPulseTab,
  hideNightlifeButton = false,
  hideStickyHeader = false,
  searchQuery: propSearchQuery,
  onSearchQueryChange: propOnSearchQueryChange,
  selectedCategory: propSelectedCategory,
  onSelectedCategoryChange: propOnSelectedCategoryChange,
  sortBy: propSortBy,
  onSortByChange: propOnSortByChange,
  isProposeOpen: propIsProposeOpen,
  setIsProposeOpen: propSetIsProposeOpen,
}) => {
  const logistics = useLogistics() || {};
  const tacticalHotspots = logistics.tacticalHotspots || [];
  const checkInHotspot = logistics.checkInHotspot;
  const checkOutHotspot = logistics.checkOutHotspot;
  const proposeHotspot = logistics.proposeHotspot;
  const confirmHotspot = logistics.confirmHotspot;
  const rateHotspot = logistics.rateHotspot;
  const reportHotspot = logistics.reportHotspot;
  const nightlifeEvents = logistics.nightlifeEvents || [];
  const toggleEventRsvp = logistics.toggleEventRsvp;
  const travelMode = logistics.travelMode || { isActive: false, cityName: "", country: "", virtualCoords: null };
  const openTravelModal = logistics.openTravelModal;
  const myCoordinates = logistics.myCoordinates;

  const auth = useAuth() || {};
  const currentUserUid = auth.currentUserUid;

  const settings = useSettings() || {};
  const language = settings.language || "es";
  const t = settings.t || TRANSLATIONS[language as "es" | "en"] || TRANSLATIONS.es;
  const router = useRouter();

  const currentUserId = currentUserUid || "anon_user";

  // Filtros de Lugares locales si no vienen por props
  const [localSearchQuery, setLocalSearchQuery] = useState(propSearchQuery || "");
  const [localSelectedCategory, setLocalSelectedCategory] = useState<"all" | HotspotCategory | "nightlife">(propSelectedCategory || "all");
  const [localSortBy, setLocalSortBy] = useState<"distance" | "rating" | "activity">(propSortBy || "distance");
  const [localIsProposeOpen, setLocalIsProposeOpen] = useState(false);

  useEffect(() => {
    if (propSearchQuery !== undefined) setLocalSearchQuery(propSearchQuery);
  }, [propSearchQuery]);

  useEffect(() => {
    if (propSelectedCategory !== undefined) setLocalSelectedCategory(propSelectedCategory);
  }, [propSelectedCategory]);

  useEffect(() => {
    if (propSortBy !== undefined) setLocalSortBy(propSortBy);
  }, [propSortBy]);

  const searchQuery =
    propOnSearchQueryChange && propSearchQuery !== undefined
      ? propSearchQuery
      : localSearchQuery;
  const setSearchQuery = (val: string) => {
    setLocalSearchQuery(val);
    propOnSearchQueryChange?.(val);
  };

  const selectedCategory =
    propOnSelectedCategoryChange && propSelectedCategory !== undefined
      ? propSelectedCategory
      : localSelectedCategory;
  const setSelectedCategory = (val: "all" | HotspotCategory | "nightlife") => {
    setLocalSelectedCategory(val);
    propOnSelectedCategoryChange?.(val);
  };

  const sortBy =
    propOnSortByChange && propSortBy !== undefined ? propSortBy : localSortBy;
  const setSortBy = (val: "distance" | "rating" | "activity") => {
    setLocalSortBy(val);
    propOnSortByChange?.(val);
  };

  const isProposeOpen = propIsProposeOpen !== undefined ? propIsProposeOpen : localIsProposeOpen;
  const setIsProposeOpen = propSetIsProposeOpen || setLocalIsProposeOpen;

  const handleOpenPropose = () => {
    audioEngine.playPulse();
    propSetIsProposeOpen?.(true);
    safeStartViewTransition(() => {
      router.push("/radar/places/new");
    });
  };

  // Sub-Modales y Acordeones
  const [reportingSpot, setReportingSpot] = useState<TacticalHotspot | null>(null);
  const [ratingSpot, setRatingSpot] = useState<TacticalHotspot | null>(null);
  const [expandedReportsId, setExpandedReportsId] = useState<string | null>(null);

  // Formulario de Denuncia
  const [reportReason, setReportReason] = useState<HotspotReportReason>("safety_hazard");
  const [reportComment, setReportComment] = useState("");
  const [reportError, setReportError] = useState("");

  // Formulario de Calificación
  const [userScore, setUserScore] = useState<number>(5);
  const [userRatingTags, setUserRatingTags] = useState<string[]>([]);

  // Bloqueo de scroll seguro en body al abrir cualquiera de los submodales
  useEffect(() => {
    if (isProposeOpen || reportingSpot || ratingSpot) {
      lockBodyScroll();
      return () => {
        unlockBodyScroll();
      };
    }
  }, [isProposeOpen, reportingSpot, ratingSpot]);

  // Categorías de Filtro (Iconografía 100% Vectorial)
  const categories: { id: "all" | HotspotCategory | "nightlife"; label: string; icon: React.ReactNode }[] = [
    { id: "all", label: language === "es" ? "Todos" : "All", icon: <Globe className="w-3.5 h-3.5 text-electricViolet-glow" /> },
    { id: "cruising_area", label: language === "es" ? "Áreas de Cruising" : "Cruising Areas", icon: <Trees className="w-3.5 h-3.5 text-emerald-400" /> },
    { id: "nightlife", label: language === "es" ? "Fiestas" : "Nightlife", icon: <PartyPopper className="w-3.5 h-3.5 text-pink-400" /> },
    { id: "darkroom_club", label: language === "es" ? "Darkrooms" : "Darkrooms", icon: <Zap className="w-3.5 h-3.5 text-electricViolet-glow" /> },
    { id: "sauna", label: language === "es" ? "Saunas" : "Saunas", icon: <Droplets className="w-3.5 h-3.5 text-cyan-400" /> },
    { id: "queer_bar", label: language === "es" ? "Bares Queer" : "Queer Bars", icon: <Wine className="w-3.5 h-3.5 text-amber-400" /> },
  ];

  const ratingTagOptions = [
    "🕯️ Oscuro / Discreto",
    "🛡️ Seguro",
    "👥 Mucho movimiento",
    "🧼 Limpio",
    "🤫 Código tácito",
  ];

  const reportReasons: { id: HotspotReportReason; label: string; icon: string }[] = [
    { id: "safety_hazard", label: language === "es" ? "Peligro de Seguridad / Zona liberada" : "Safety Hazard / Danger", icon: "🚨" },
    { id: "police_raid", label: language === "es" ? "Presencia Policial / Redadas" : "Police Presence / Raid", icon: "👮" },
    { id: "closed_permanently", label: language === "es" ? "Lugar cerrado / Inexistente" : "Closed / Non-existent", icon: "🚪" },
    { id: "private_property", label: language === "es" ? "Domicilio particular / Conflicto" : "Private Residence", icon: "🏠" },
    { id: "fake_troll", label: language === "es" ? "Punto falso / Troleo malicioso" : "False / Malicious Info", icon: "⚠️" },
    { id: "other", label: language === "es" ? "Otro motivo relevante" : "Other relevant reason", icon: "❓" },
  ];

  // Coordenadas activas (reales o Modo Viajero)
  const activeCoordinates = useMemo(() => {
    if (travelMode.isActive && travelMode.virtualCoords) {
      return travelMode.virtualCoords;
    }
    return myCoordinates || { lat: -33.1325, lng: -64.3470 };
  }, [travelMode, myCoordinates]);

  // Lista combinada de Hotspots filtrada y ordenada
  const filteredHotspots = useMemo(() => {
    let list = tacticalHotspots.filter((h) => h.status !== "suspended");

    if (selectedCategory !== "all" && selectedCategory !== "nightlife") {
      list = list.filter((h) => h.category === selectedCategory);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (h) =>
          h.name.toLowerCase().includes(q) ||
          h.address.toLowerCase().includes(q) ||
          h.description.toLowerCase().includes(q)
      );
    }

    // Calcular distancia estimada en metros
    const withDistance = list.map((h) => {
      const dist = calculateHaversineDistance(
        activeCoordinates.lat,
        activeCoordinates.lng,
        h.coordinates.lat,
        h.coordinates.lng
      );
      return { ...h, computedDistance: dist };
    });

    // Ordenamiento
    return withDistance.sort((a, b) => {
      if (sortBy === "rating") {
        return (b.rating || 0) - (a.rating || 0);
      }
      if (sortBy === "activity") {
        return (b.activeVesselsCount || 0) - (a.activeVesselsCount || 0);
      }
      return a.computedDistance - b.computedDistance;
    });
  }, [tacticalHotspots, selectedCategory, searchQuery, activeCoordinates, sortBy]);

  // Fiestas de Nightlife filtradas
  const filteredEvents = useMemo(() => {
    if (selectedCategory !== "all" && selectedCategory !== "nightlife") {
      return [];
    }
    let list = [...nightlifeEvents];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (ev) =>
          ev.name.toLowerCase().includes(q) ||
          ev.venueName.toLowerCase().includes(q) ||
          ev.description.toLowerCase().includes(q)
      );
    }
    return list;
  }, [nightlifeEvents, selectedCategory, searchQuery]);

  // Handler: Enviar Denuncia
  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportingSpot) return;

    if (!reportComment.trim() || reportComment.trim().length < 10) {
      setReportError(language === "es" ? "Explicá el motivo en al menos 10 caracteres." : "Explain reason in >= 10 chars.");
      return;
    }

    const res = await reportHotspot(reportingSpot.id, reportReason, reportComment.trim());
    if (res.success) {
      setReportingSpot(null);
      setReportComment("");
      setReportError("");
    } else {
      setReportError(res.error || (language === "es" ? "Error al registrar denuncia" : "Report failed"));
    }
  };

  // Handler: Enviar Calificación
  const handleRateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ratingSpot) return;

    await rateHotspot(ratingSpot.id, userScore, userRatingTags);
    setRatingSpot(null);
    setUserRatingTags([]);
  };

  const formatDistance = (meters: number) => {
    if (meters < 1000) return `${Math.round(meters)}m`;
    return `${(meters / 1000).toFixed(1)}km`;
  };

  return (
    <div className="flex flex-col flex-1 pb-48 sm:pb-56 select-none animate-in fade-in duration-200">
      {/* =========================================================
          SUB-HEADER CONTEXTUAL DE LUGARES & FIESTAS (Flujo Natural Zen)
          ========================================================= */}
      {!hideStickyHeader && (
        <div className="p-2 sm:p-2.5 bg-obsidian-surface/60 border-0 space-y-2 backdrop-blur-sm">
          {/* Fila 1: Búsqueda de Lugares + Botón Proponer Lugar */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <TacticalSearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder={
                t.filters?.searchPlacesPlaceholder ||
                (language === "es"
                  ? "Buscar sauna, cruising, fiesta, boliche..."
                  : "Search sauna, cruising, club, party...")
              }
              ariaLabel="Buscar lugares o fiestas"
              onClear={() => setSearchQuery("")}
              testId="places-grid-search-input"
            />

            {/* Botón Destacado: Noche Viva & Fiestas */}
            {!hideNightlifeButton && (
              <BrutalistButton
                variant="ghost"
                size="sm"
                onClick={() => {
                  if (onOpenPulseTab) {
                    audioEngine.playPulse();
                    onOpenPulseTab();
                  } else {
                    audioEngine.playPulse();
                    safeStartViewTransition(() => {
                      router.push("/nightlife");
                    });
                  }
                }}
                aria-label="Abrir Noche Viva"
                title="Abrir circuito nocturno y planes espontáneos"
                className="border border-electricViolet/40 bg-electricViolet/10 text-electricViolet-glow hover:bg-electricViolet/20 flex-shrink-0"
                data-testid="places-open-noche-viva-btn"
              >
                <Flame className="w-4 h-4 text-bloodNeon fill-current animate-pulse" />
                <span className="hidden sm:inline uppercase text-[10.5px] font-black">
                  {language === "es" ? "Noche Viva" : "Night Pulse"}
                </span>
              </BrutalistButton>
            )}

            {/* Botón Destacado: Proponer Lugar */}
            <BrutalistButton
              variant="primary"
              size="sm"
              onClick={handleOpenPropose}
              aria-label="Proponer nuevo punto táctico"
              title="Proponer nuevo punto de cruising, sauna o espacio"
              className="flex-shrink-0"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span className="hidden sm:inline uppercase text-[10.5px]">
                {t.filters?.proposePlaceBtn ||
                  (language === "es" ? "Proponer Lugar" : "Propose Place")}
              </span>
            </BrutalistButton>
          </div>

          {/* Fila 2: Píldoras de Categorías de Lugares */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 pt-0.5 -mx-1 px-1 scroll-smooth select-none">
            <div className="flex items-center gap-1 text-xs font-sans font-semibold text-glass-secondary flex-shrink-0 pr-1 border-0">
              <MapPin className="w-3.5 h-3.5 text-electricViolet-glow" aria-hidden="true" />
              <span>{language === "es" ? "Lugar:" : "Type:"}</span>
            </div>

            {categories.map((cat) => (
              <FilterPill
                key={cat.id}
                label={cat.label}
                icon={cat.icon}
                active={selectedCategory === cat.id}
                variant="violet"
                onClick={() => setSelectedCategory(cat.id)}
              />
            ))}
          </div>

          {/* Fila 3: Resumen, Ordenamiento y Modo Viajero (Rediseñado para ergonomía Mobile) */}
          <div className="space-y-2 pt-1 border-t border-glass-rim/40">
            {/* 3.1: Contador de boliches + Botón Modo Viajero */}
            <div className="flex items-center justify-between text-xs text-glass-secondary px-0.5 gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-bold text-glass-primary font-sans flex items-center gap-1.5 text-xs truncate">
                  <span className="w-2 h-2 rounded-full bg-electricViolet animate-ping inline-block shrink-0" />
                  <span>
                    {filteredHotspots.length + filteredEvents.length}{" "}
                    {language === "es" ? "Boliches y lugares" : "Clubs & places"}
                  </span>
                </span>
              </div>

              {/* Botón Modo Viajero en esquina derecha con ancho contenido */}
              <BrutalistButton
                variant={travelMode.isActive ? "primary" : "glass"}
                size="compact"
                soundEffect="none"
                onClick={() => {
                  audioEngine.playPulse();
                  openTravelModal();
                }}
                aria-label={travelMode.isActive ? `Modo Viajero Activo: ${travelMode.cityName}` : "Activar Modo Viajero"}
                title={travelMode.isActive ? `Modo Viajero: ${travelMode.cityName} (${travelMode.country}) • Tocá para cambiar o volver` : "Simular ubicación en otra ciudad"}
                className={`!px-2.5 !py-1 !rounded-lg !text-[11px] font-sans font-semibold flex items-center gap-1.5 shrink-0 min-h-[36px] ${
                  travelMode.isActive
                    ? "!bg-electricViolet !text-white !border-0 shadow-violet-glow animate-pulse"
                    : ""
                }`}
              >
                <Plane className={`w-3.5 h-3.5 shrink-0 ${travelMode.isActive ? "text-white" : "text-electricViolet-glow"}`} />
                <span className="truncate max-w-[120px] sm:max-w-[150px]">
                  {travelMode.isActive ? travelMode.cityName : (language === "es" ? "Modo Viajero" : "Travel Mode")}
                </span>
              </BrutalistButton>
            </div>

            {/* 3.2: Selector de Ordenamiento Ergonómico Full-Width */}
            <div className="w-full">
              <SortSegmentedControl
                value={sortBy}
                onChange={setSortBy}
                options={[
                  {
                    id: "distance",
                    label: language === "es" ? "Cerca" : "Dist",
                    icon: <MapPin className="w-3.5 h-3.5" />,
                  },
                  {
                    id: "rating",
                    label: language === "es" ? "Calificados" : "Rating",
                    icon: <Star className="w-3.5 h-3.5" />,
                  },
                  {
                    id: "activity",
                    label: language === "es" ? "Concurrencia" : "Active",
                    icon: <Users className="w-3.5 h-3.5" />,
                  },
                ]}
              />
            </div>
          </div>
        </div>
      )}

      {/* =========================================================
          CONTENIDO: LISTADO TÁCTICO DE LUGARES Y FIESTAS
          ========================================================= */}
      <div className="p-3 sm:p-4 space-y-4">
        {/* Sección 1: Cartelera Nocturna & Fiestas Activas (Visible antes de mostrar todos los lugares) */}
        {filteredEvents.length > 0 && (
          <section
            aria-label={language === "es" ? "Cartelera Nocturna & Fiestas Activas" : "Active Nightlife & Parties"}
            className="p-3.5 sm:p-4 liquid-glass-sheet border-none rounded-2xl space-y-3 shadow-card"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-electricViolet/15 text-electricViolet-glow flex items-center justify-center shrink-0">
                  <Wine className="w-4 h-4 animate-pulse" aria-hidden="true" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-sans text-xs sm:text-sm font-bold text-glass-primary tracking-[-0.015em]">
                      {language === "es" ? "Cartelera nocturna & fiestas activas" : "Active nightlife & parties"}
                    </h3>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-pink-500/20 text-pink-400 font-bold border-0">
                      {filteredEvents.length} {language === "es" ? "activas hoy" : "active"}
                    </span>
                  </div>
                  <p className="text-[10.5px] text-glass-secondary font-sans">
                    {language === "es" ? "Eventos y clubes recomendados para esta noche" : "Recommended events and clubs tonight"}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredEvents.map((ev) => {
                const isGoing = ev.confirmedAttendees?.includes(currentUserId) || false;
                return (
                  <div
                    key={ev.id}
                    className="p-3.5 rounded-2xl satin-surface-card border-none transition-all flex flex-col justify-between gap-3 group relative overflow-hidden"
                  >
                    {ev.hasDarkroom && (
                      <div className="absolute top-0 right-0 px-2 py-0.5 bg-bloodNeon/20 border-0 text-bloodNeon text-[9px] font-mono font-black uppercase tracking-wider rounded-bl-lg flex items-center gap-1">
                        <Zap className="w-2.5 h-2.5 fill-current" aria-hidden="true" />
                        <span>{language === "es" ? "SALA OSCURA ACTIVA" : "DARKROOM ACTIVE"}</span>
                      </div>
                    )}

                    <div className="space-y-2">
                      <div className="flex items-center gap-2 pr-24">
                        <PartyPopper className="w-4 h-4 text-electricViolet-glow shrink-0" aria-hidden="true" />
                        <h4 className="font-bold text-glass-primary text-base sm:text-lg tracking-tight group-hover:text-electricViolet-glow transition-colors">
                          {ev.name}
                        </h4>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                        <span className="flex items-center gap-1 font-mono font-semibold text-amber-300">
                          <Calendar className="w-3.5 h-3.5 text-amber-400" />
                          <span>{ev.dateLabel} • {ev.timeRange}</span>
                        </span>
                        <span className="flex items-center gap-1 font-sans font-medium text-electricViolet-glow">
                          <MapPin className="w-3.5 h-3.5 text-electricViolet" />
                          <span>{ev.venueName}</span>
                        </span>
                      </div>

                      <p className="text-xs text-glass-secondary/85 leading-relaxed font-sans line-clamp-2">
                        {ev.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-0 gap-2">
                      <div className="flex items-center gap-1.5 text-xs font-mono text-glass-muted">
                        <Users className="w-3.5 h-3.5 text-electricViolet-glow" />
                        <span>
                          {ev.confirmedAttendees?.length || 0} {language === "es" ? "confirmados" : "going"}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {onOpenNightlifeModal && (
                          <BrutalistButton
                            variant="glass"
                            size="compact"
                            soundEffect="none"
                            onClick={() => {
                              audioEngine.playPulse();
                              onOpenNightlifeModal();
                            }}
                            className="!px-2.5 !py-1 !rounded-lg !text-[10.5px] font-sans font-semibold"
                          >
                            {language === "es" ? "Pista de baile" : "Floor"}
                          </BrutalistButton>
                        )}
                        <BrutalistButton
                          variant={isGoing ? "mint" : "primary"}
                          size="compact"
                          soundEffect="none"
                          onClick={() => {
                            audioEngine.playPulse();
                            toggleEventRsvp?.(ev.id);
                          }}
                          className={`!px-3 !py-1 !rounded-lg !text-[10.5px] font-sans font-bold ${
                            isGoing
                              ? "!bg-mintNeon !text-black font-black shadow-mint-glow"
                              : "!bg-electricViolet !text-white !border-0 hover:!bg-electricViolet/90"
                          }`}
                        >
                          {isGoing ? "Asistiré ✓" : "Voy"}
                        </BrutalistButton>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Sección 2: Todos los Boliches, Saunas & Puntos Tácticos */}
        <section
          aria-label={language === "es" ? "Todos los Boliches, Saunas & Puntos Tácticos" : "All Clubs, Saunas & Tactical Spots"}
          className="space-y-2.5 pt-2"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-electricViolet-glow" />
              <h3 className="font-sans text-xs sm:text-sm font-bold text-glass-primary tracking-[-0.015em]">
                {language === "es" ? "Todos los boliches, saunas & puntos tácticos" : "All clubs, saunas & tactical spots"}
              </h3>
            </div>
            <span className="text-[11px] font-mono text-glass-muted">
              {filteredHotspots.length} {language === "es" ? "lugares activos" : "active spots"}
            </span>
          </div>

          {filteredHotspots.length === 0 ? (
            <StealthCard
              tone="card"
              padding="lg"
              radius="lg"
              elevated={false}
              className="text-center space-y-3"
            >
              <div className="w-12 h-12 rounded-2xl bg-electricViolet/15 text-electricViolet-glow border-0 mx-auto flex items-center justify-center">
                <MapPin className="w-6 h-6" aria-hidden="true" />
              </div>
              <h4 className="font-sans font-bold text-glass-primary text-sm">
                {language === "es" ? "Sin puntos en esta categoría" : "No spots in this category"}
              </h4>
              <p className="text-xs text-glass-secondary max-w-md mx-auto leading-relaxed">
                {language === "es"
                  ? "¿Conocés un sauna, zona de cruising o bar que no figura? Podés proponerlo para que la comunidad lo confirme."
                  : "Know a sauna or cruising spot? Propose it to the community to verify."}
              </p>
              <BrutalistButton
                variant="primary"
                size="compact"
                soundEffect="none"
                onClick={handleOpenPropose}
                className="!px-4 !py-2 !rounded-xl !text-xs font-sans font-semibold shadow-violet-glow"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />
                <span>{language === "es" ? "Proponer este lugar" : "Propose this place"}</span>
              </BrutalistButton>
            </StealthCard>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredHotspots.map((spot) => {
                const isCheckedIn = Boolean(spot.isCheckedIn);
                const hasAlreadyConfirmed = spot.confirmedByUserIds?.includes(currentUserId);
                const isUnderAlert = spot.status === "flagged" || (spot.reportsCount && spot.reportsCount >= 2);
                const isProposed = spot.status === "proposed";
                const isReportsExpanded = expandedReportsId === spot.id;

                const CategoryIcon =
                  spot.category === "sauna"
                    ? Droplets
                    : spot.category === "darkroom_club"
                    ? Zap
                    : spot.category === "queer_bar"
                    ? Wine
                    : Trees;

                return (
                  <StealthCard
                    key={spot.id}
                    tone={isUnderAlert ? "crimson" : isProposed ? "amber" : "card"}
                    padding="sm"
                    radius="lg"
                    elevated={false}
                    className="[content-visibility:auto] [contain-intrinsic-size:auto_220px] flex flex-col justify-between gap-3 relative transition-all"
                  >
                    {/* Cabecera de la Tarjeta */}
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-xl satin-well-input flex items-center justify-center text-electricViolet-glow shrink-0">
                            <CategoryIcon className="w-4 h-4" aria-hidden="true" />
                          </div>
                          <div className="min-w-0">
                            <h4 className="font-sans font-bold text-glass-primary text-base sm:text-lg tracking-tight truncate">
                              {spot.name}
                            </h4>
                            <p className="text-xs font-mono text-electricViolet-glow font-medium truncate">
                              {spot.address} • ~{formatDistance(spot.computedDistance || 300)}
                            </p>
                          </div>
                        </div>

                        {/* Badges de Estado */}
                        {isUnderAlert ? (
                          <span className="px-2 py-0.5 rounded-md bg-bloodNeon/20 border-0 text-bloodNeon text-[9px] font-mono font-black uppercase tracking-wider flex-shrink-0">
                            ALERTA ({spot.reportsCount} REPORTES)
                          </span>
                        ) : isProposed ? (
                          <span className="px-2 py-0.5 rounded-md bg-amber-500/20 border-0 text-amber-300 text-[9px] font-mono font-black uppercase tracking-wider flex-shrink-0">
                            EN VALIDACIÓN ({spot.confirmationsCount || 1}/3)
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-md bg-electricViolet/16 border-0 text-electricViolet-glow text-[9px] font-mono font-bold uppercase tracking-wider flex-shrink-0">
                            ACTIVO & VERIFICADO
                          </span>
                        )}
                      </div>

                      {spot.description && (
                        <p className="text-xs text-glass-secondary font-sans leading-relaxed pt-0.5">
                          {spot.description}
                        </p>
                      )}

                      {/* Metadatos Tácticos (Horarios & Discreción) */}
                      <div className="flex flex-wrap items-center gap-2 pt-1 text-[10px] font-mono text-glass-secondary">
                        {spot.bestHours && (
                          <span className="flex items-center gap-1 satin-well-input px-2 py-0.5 rounded-lg">
                            <Clock className="w-3 h-3 text-glass-muted" />
                            {spot.bestHours}
                          </span>
                        )}
                        <span className="satin-well-input px-2 py-0.5 rounded-lg">
                          Discreción:{" "}
                          <strong className="text-glass-primary">
                            {spot.discretionLevel === "high"
                              ? "Alta"
                              : spot.discretionLevel === "low"
                              ? "Baja"
                              : "Media"}
                          </strong>
                        </span>
                      </div>
                    </div>

                    {/* Acordeón de Alertas Preventivas Anónimas */}
                    {isUnderAlert && spot.reports && spot.reports.length > 0 && (
                      <div className="p-2.5 rounded-xl bg-bloodNeon/12 border-0 space-y-1.5 text-xs">
                        <BrutalistButton
                          type="button"
                          variant="ghost"
                          size="compact"
                          soundEffect="none"
                          onClick={() => setExpandedReportsId(isReportsExpanded ? null : spot.id)}
                          className="w-full !justify-between !px-1 text-[11px] font-mono font-bold text-bloodNeon"
                        >
                          <span className="flex items-center gap-1.5">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            <span>{spot.reports.length} advertencias comunitarias</span>
                          </span>
                          {isReportsExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                        </BrutalistButton>

                        {isReportsExpanded && (
                          <div className="space-y-1.5 pt-1.5 border-0">
                            {spot.reports.map((rep) => (
                              <div key={rep.id} className="text-[11px] text-glass-secondary font-sans">
                                • <strong className="text-bloodNeon">[{rep.reason}]</strong>: &ldquo;{rep.comment}&rdquo;
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Barra de Calificación & Concurrencia */}
                    <div className="flex items-center justify-between pt-2 border-0 gap-2 text-xs font-mono">
                      <div className="flex items-center gap-2.5">
                        {/* Rating con Estrellas */}
                        <BrutalistButton
                          type="button"
                          variant="ghost"
                          size="compact"
                          soundEffect="none"
                          onClick={() => {
                            audioEngine.playPulse();
                            setRatingSpot(spot);
                          }}
                          className="!px-1.5 !py-0.5 flex items-center gap-1 text-amber-400 hover:text-amber-300 font-bold"
                          title="Calificar este lugar"
                        >
                          <Star className="w-3.5 h-3.5 fill-current" />
                          <span>{spot.rating ? spot.rating.toFixed(1) : "0.0"}</span>
                          <span className="text-glass-muted text-[10px]">
                            ({spot.ratingsCount || 0})
                          </span>
                        </BrutalistButton>

                        {/* Concurrencia Activa */}
                        <div className="flex items-center gap-1 text-glass-secondary text-[11px]">
                          <Users className="w-3.5 h-3.5 text-electricViolet-glow" />
                          <span>{spot.activeVesselsCount || 0} aquí</span>
                        </div>
                      </div>

                      {/* Acciones del Lugar */}
                      <div className="flex items-center gap-1.5">
                        {/* Botón de Confirmación para Lugares En Validación */}
                        {isProposed && (
                          <BrutalistButton
                            variant="ghost"
                            size="compact"
                            soundEffect="none"
                            disabled={hasAlreadyConfirmed}
                            onClick={async () => {
                              await confirmHotspot(spot.id);
                            }}
                            className={`!px-2.5 !py-1 !rounded-lg !text-[10.5px] font-mono font-bold flex items-center gap-1 transition-all ${
                              hasAlreadyConfirmed
                                ? "satin-well-input text-glass-muted !border-0 cursor-default"
                                : "!bg-electricViolet/20 !border-0 !text-electricViolet-glow hover:!bg-electricViolet/30 cursor-pointer active:scale-95"
                            }`}
                          >
                            <ThumbsUp className="w-3 h-3" />
                            <span>{hasAlreadyConfirmed ? "Confirmaste ✓" : "Confirmar (3)"}</span>
                          </BrutalistButton>
                        )}

                        {/* Botón Check-in Táctico */}
                        <BrutalistButton
                          variant={isCheckedIn ? "mint" : "glass"}
                          size="compact"
                          soundEffect="none"
                          onClick={() => {
                            if (isCheckedIn) {
                              checkOutHotspot(spot.id);
                            } else {
                              checkInHotspot(spot.id);
                            }
                          }}
                          className={`!px-2.5 !py-1 !rounded-lg !text-[10.5px] font-sans font-bold transition-all cursor-pointer active:scale-95 ${
                            isCheckedIn
                              ? "!bg-mintNeon !text-black font-black shadow-mint-glow"
                              : ""
                          }`}
                        >
                          {isCheckedIn
                            ? (language === "es" ? "Presente ✓" : "Checked in ✓")
                            : (language === "es" ? "Llegué" : "Check-in")}
                        </BrutalistButton>

                        {/* Botón de Denuncia */}
                        <BrutalistButton
                          variant="ghost"
                          size="compact-icon"
                          soundEffect="none"
                          onClick={() => {
                            audioEngine.playPulse();
                            setReportingSpot(spot);
                          }}
                          aria-label="Denunciar este lugar"
                          className="!p-1.5 !rounded-lg text-glass-muted hover:!text-bloodNeon hover:!bg-bloodNeon/10 !border-transparent cursor-pointer"
                          title="Reportar peligro, redada o cierre"
                        >
                          <Flag className="w-3.5 h-3.5" />
                        </BrutalistButton>
                      </div>
                    </div>
                  </StealthCard>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* =========================================================
          SUB-MODAL: PROPONER NUEVO PUNTO TÁCTICO
          ========================================================= */}
      {isProposeOpen && (
        <ProposePlaceForm
          embedded={false}
          onClose={() => setIsProposeOpen(false)}
        />
      )}

      {/* =========================================================
          BOTTOM SHEET: DENUNCIAR LUGAR (CON COMENTARIO OBLIGATORIO)
          ========================================================= */}
      <TacticalBottomSheet
        isExpanded={Boolean(reportingSpot)}
        onExpandedChange={(open) => {
          if (!open) setReportingSpot(null);
        }}
        fullscreen={false}
        hidePeekBar={true}
        testId="report-hotspot-sheet"
        title="Denunciar punto táctico"
      >
        {reportingSpot && (
          <div className="space-y-4 text-glass-primary">
            <p className="text-xs text-glass-secondary leading-relaxed">
              Estás reportando <strong className="text-glass-primary">{reportingSpot.name}</strong>. Con 2 denuncias el punto queda bajo alerta preventiva comunitaria.
            </p>

            {reportError && (
              <div className="p-2.5 rounded-xl bg-bloodNeon/15 border-0 text-bloodNeon text-xs font-sans font-medium">
                {reportError}
              </div>
            )}

            <form onSubmit={handleReportSubmit} className="space-y-3.5 font-sans text-xs">
              <BrutalistSelect
                label="Motivo de la denuncia *"
                value={reportReason}
                onChange={(val) => setReportReason(val as HotspotReportReason)}
                options={reportReasons.map((r) => ({
                  value: r.id,
                  label: r.label,
                }))}
              />

              <BrutalistTextarea
                label="Explicación detallada (obligatorio, mín. 10 caracteres) *"
                required
                rows={3}
                placeholder="Describí qué ocurrió (patrulleros frecuentes, zona peligrosa, candado puesto...)"
                value={reportComment}
                onChange={(e) => setReportComment(e.target.value)}
                hint={`Caracteres: ${reportComment.length}/10 mínimo`}
              />

              <div className="pt-2 grid grid-cols-2 gap-2.5">
                <BrutalistButton
                  type="button"
                  variant="outline"
                  size="default"
                  soundEffect="none"
                  onClick={() => setReportingSpot(null)}
                >
                  Cancelar
                </BrutalistButton>
                <BrutalistButton
                  type="submit"
                  variant="danger"
                  size="default"
                  soundEffect="pulse"
                  disabled={reportComment.trim().length < 10}
                  className="shadow-blood-glow"
                >
                  Enviar denuncia
                </BrutalistButton>
              </div>
            </form>
          </div>
        )}
      </TacticalBottomSheet>

      {/* =========================================================
          BOTTOM SHEET: CALIFICAR CON ESTRELLAS Y TAGS
          ========================================================= */}
      <TacticalBottomSheet
        isExpanded={Boolean(ratingSpot)}
        onExpandedChange={(open) => {
          if (!open) setRatingSpot(null);
        }}
        fullscreen={false}
        hidePeekBar={true}
        testId="rate-hotspot-sheet"
        title="Calificar lugar"
      >
        {ratingSpot && (
          <div className="space-y-4 text-glass-primary">
            <p className="text-xs text-glass-secondary">
              Puntuá tu experiencia táctica en <strong className="text-glass-primary">{ratingSpot.name}</strong>:
            </p>

            <form onSubmit={handleRateSubmit} className="space-y-4 font-sans text-xs">
              {/* Estrellas 1 a 5 */}
              <div className="flex items-center justify-center gap-2 py-2">
                {[1, 2, 3, 4, 5].map((s) => (
                  <BrutalistButton
                    key={s}
                    type="button"
                    variant="ghost"
                    size="icon"
                    soundEffect="none"
                    onClick={() => {
                      audioEngine.playPulse();
                      setUserScore(s);
                    }}
                    aria-label={`Calificar con ${s} de 5 estrellas`}
                    className="transition-transform hover:scale-115 active:scale-95"
                  >
                    <Star
                      className={`w-7 h-7 ${
                        s <= userScore
                          ? "fill-amber-400 text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.6)]"
                          : "text-glass-muted"
                      }`}
                    />
                  </BrutalistButton>
                ))}
              </div>

              {/* Tags Tácticos */}
              <div>
                <label className="block text-glass-secondary font-sans font-semibold text-xs mb-2">
                  Etiquetas tácticas (opcional)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {ratingTagOptions.map((tag) => {
                    const isSelected = userRatingTags.includes(tag);
                    return (
                      <FilterPill
                        key={tag}
                        label={tag}
                        active={isSelected}
                        variant="violet"
                        onClick={() => {
                          setUserRatingTags((prev) =>
                            isSelected ? prev.filter((t) => t !== tag) : [...prev, tag]
                          );
                        }}
                      />
                    );
                  })}
                </div>
              </div>

              <div className="pt-2 grid grid-cols-2 gap-2.5">
                <BrutalistButton
                  type="button"
                  variant="outline"
                  size="default"
                  soundEffect="none"
                  onClick={() => setRatingSpot(null)}
                >
                  Cancelar
                </BrutalistButton>
                <BrutalistButton
                  type="submit"
                  variant="primary"
                  size="default"
                  soundEffect="pulse"
                  className="shadow-violet-glow"
                >
                  Guardar calificación
                </BrutalistButton>
              </div>
            </form>
          </div>
        )}
      </TacticalBottomSheet>
    </div>
  );
};
