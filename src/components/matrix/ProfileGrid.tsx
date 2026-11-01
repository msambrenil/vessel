"use client";

import React from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import {
  useRadarMatrix,
  useSettings,
  useAuth,
  useLogistics,
  usePact,
} from "@/context/VesselContext";
import { useSignalOptional } from "@/context/domains/SignalContext";
import { VesselProfile, HotspotCategory, KinkMutualMatch, UserSignal } from "@/types/vessel";
import { ProfileCard } from "./ProfileCard";
import { MatrixUnlimitedPromoCard } from "./MatrixUnlimitedPromoCard";
import { RadarBottomCommandBar } from "./RadarBottomCommandBar";
import { FREE_TIER_LIMITS } from "@/lib/business/freeTierLimits";

import {
  Search,
  SlidersHorizontal,
  RotateCcw,
  Zap,
  Home,
  ShieldCheck,
  Radio,
  UserPlus,
  FlaskConical,
  Plane,
  Plus,
  Star,
  LayoutGrid,
  Sparkles,
  Ghost,
} from "lucide-react";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  TacticalSearchInput,
  FilterPill,
  SortSegmentedControl,
  BrutalistButton,
  GlassEffectContainer,
  LiquidMorphTransition,
  VESSEL_TOKENS,
} from "@/components/ui";

const EMPTY_MUTUAL_MATCHES: readonly KinkMutualMatch[] = Object.freeze([]);

interface ProfileGridProps {
  onSelectProfile: (profile: VesselProfile) => void;
  onOpenChat: (profileId: string) => void;
}

export const ProfileGrid: React.FC<ProfileGridProps> = ({
  onSelectProfile,
  onOpenChat,
}) => {
  const router = useRouter();
  const {
    filteredProfiles,
    filters,
    setFilters,
    resetFilters,
    setIsFilterDrawerOpen,
    isOnTheClockFilterActive,
    setIsOnTheClockFilterActive,
    matrixTab,
    setMatrixTab,
    favoriteProfileIds: favIdsProp,
    operatingIntent = "now",
    setOperatingIntent,
    intentClusters = [],
    transmissions = {},
    transmitSignal,
    toggleFavoriteProfile,
    boundaries = {},
    profileDossiers = {},
    getMutualKinkMatches,
  } = useRadarMatrix();
  const favoriteProfileIds = favIdsProp || [];
  const { language, t, isUnlimited, openUnlimitedModal } = useSettings();
  const { openAuthModal, currentUserUid } = useAuth();
  const {
    travelMode,
    openTravelModal,
    tacticalHotspots,
    geoError,
  } = useLogistics();

  const { openPactSheet } = usePact();

  const handleOpenRendezvous = React.useCallback(
    (target: VesselProfile) => {
      openPactSheet(target.id, target.id);
    },
    [openPactSheet]
  );

  const signalContext = useSignalOptional();
  const viewMode = signalContext?.viewMode ?? "grid";
  const setViewMode = signalContext?.setViewMode;
  const isSignalActive = signalContext?.isSignalActive ?? false;
  const mySignal = signalContext?.mySignal;
  const remainingMinutes = signalContext?.remainingMinutes ?? 0;

  // Estados locales para la pestaña Lugares & Fiestas
  const [placesSearchQuery, setPlacesSearchQuery] = React.useState("");
  const [placesCategory, setPlacesCategory] = React.useState<"all" | HotspotCategory | "nightlife">("all");
  const [placesSortBy, setPlacesSortBy] = React.useState<"distance" | "rating" | "activity">("distance");
  const [isProposeOpen, setIsProposeOpen] = React.useState(false);

  const placesCategories: { id: "all" | HotspotCategory | "nightlife"; label: string; icon: string }[] = [
    { id: "all", label: language === "es" ? "Todos" : "All", icon: "🌐" },
    { id: "cruising_area", label: language === "es" ? "Áreas de Cruising" : "Cruising Areas", icon: "🌲" },
    { id: "nightlife", label: language === "es" ? "Fiestas" : "Nightlife", icon: "🎉" },
    { id: "darkroom_club", label: language === "es" ? "Darkrooms" : "Darkrooms", icon: "⚡" },
    { id: "sauna", label: language === "es" ? "Saunas" : "Saunas", icon: "🧖" },
    { id: "queer_bar", label: language === "es" ? "Bares" : "Bars", icon: "🍸" },
  ];

  const [sortBy, setSortBy] = React.useState<"distance" | "recent" | "affinity">("distance");
  const [searchValue, setSearchValue] = React.useState(filters.searchQuery);

  React.useEffect(() => {
    setSearchValue(filters.searchQuery);
  }, [filters.searchQuery]);

  const handleSearchChange = (val: string) => {
    setSearchValue(val);
    React.startTransition(() => {
      setFilters((prev) => ({ ...prev, searchQuery: val }));
    });
  };

  const activeFiltersCount =
    (filters.bodyStates.length < 3 ? 1 : 0) +
    filters.roles.length +
    (filters.minIntensity > 1 ? 1 : 0) +
    (filters.immediateHostOnly ? 1 : 0) +
    filters.selectedKinks.length +
    (filters.onlyAntiGhost ? 1 : 0) +
    (filters.onlyVerified ? 1 : 0) +
    (filters.onlyMutualKinks ? 1 : 0) +
    (filters.onlyFavorites ? 1 : 0) +
    ((filters.substanceAtmospheres && filters.substanceAtmospheres.length > 0) ? 1 : 0) +
    (filters.searchQuery.trim() !== "" ? 1 : 0) +
    (isOnTheClockFilterActive ? 1 : 0);

  const hasActiveFilters = activeFiltersCount > 0;

  // Quick Filter Helpers
  const isFavoritesActive = !!filters.onlyFavorites;
  const isOnlyOpenActive =
    filters.bodyStates.length === 1 && filters.bodyStates[0] === "open";
  const isHostOnlyActive = filters.immediateHostOnly;
  const isAntiGhostActive = filters.onlyAntiGhost;
  const isVerifiedActive = !!filters.onlyVerified;
  const isMutualKinksActive = !!filters.onlyMutualKinks;
  const isSoberActive = !!(filters.substanceAtmospheres && filters.substanceAtmospheres.includes("sober"));
  const isHighIntensityActive = filters.minIntensity >= 3;
  const isTopActive =
    filters.roles.length > 0 &&
    filters.roles.every((r) => r === "Top" || r === "Vers Top");
  const isBottomActive =
    filters.roles.length > 0 &&
    filters.roles.every((r) => r === "Bottom" || r === "Vers Bottom");
  const isVersActive =
    filters.roles.length === 1 && filters.roles[0] === "Versatile";

  const toggleQuickFilter = (type: string) => {
    audioEngine.playPulse();
    if (type === "favorites") {
      setFilters((prev) => ({
        ...prev,
        onlyFavorites: !prev.onlyFavorites,
      }));
    } else if (type === "open") {
      setFilters((prev) => ({
        ...prev,
        bodyStates: isOnlyOpenActive
          ? ["open", "occupied", "dormant"]
          : ["open"],
      }));
    } else if (type === "host") {
      setFilters((prev) => ({
        ...prev,
        immediateHostOnly: !prev.immediateHostOnly,
      }));
    } else if (type === "verified") {
      setFilters((prev) => ({
        ...prev,
        onlyVerified: !prev.onlyVerified,
      }));
    } else if (type === "mutualKinks") {
      setFilters((prev) => ({
        ...prev,
        onlyMutualKinks: !prev.onlyMutualKinks,
      }));
    } else if (type === "sober") {
      setFilters((prev) => ({
        ...prev,
        substanceAtmospheres: isSoberActive ? [] : ["sober", "social_drinks"],
      }));
    } else if (type === "antiGhost") {
      setFilters((prev) => ({
        ...prev,
        onlyAntiGhost: !prev.onlyAntiGhost,
      }));
    } else if (type === "intensity") {
      setFilters((prev) => ({
        ...prev,
        minIntensity: isHighIntensityActive ? 1 : 3,
      }));
    } else if (type === "top") {
      setFilters((prev) => ({
        ...prev,
        roles: isTopActive ? [] : ["Top", "Vers Top"],
      }));
    } else if (type === "bottom") {
      setFilters((prev) => ({
        ...prev,
        roles: isBottomActive ? [] : ["Bottom", "Vers Bottom"],
      }));
    } else if (type === "vers") {
      setFilters((prev) => ({
        ...prev,
        roles: isVersActive ? [] : ["Versatile"],
      }));
    }
  };

  // Jerarquía de visualización táctica y comercial:
  // Tier 4: Miembro Unlimited CON Listo YA activo (Máxima visibilidad de todo el sistema)
  // Mapa O(1) de señales activas de la Marea por ID de perfil
  const activeSignalsMap = React.useMemo(() => {
    const map = new Map<string, UserSignal>();
    if (!signalContext?.tideCards) return map;
    for (const card of signalContext.tideCards) {
      if (card.signal?.isActive) {
        map.set(card.profile.id, card.signal);
      }
    }
    return map;
  }, [signalContext?.tideCards]);

  // Prioridades de visibilidad táctica (La Marea Viva & Jerarquía de Presencia):
  // Tier 5: Miembro Unlimited CON Listo YA o Señal en Marea activa
  // Tier 4: Miembro Unlimited
  // Tier 3: Usuario con Listo YA activo
  // Tier 2: Usuario con Señal Viva en Marea activa (gravitación gravitacional)
  // Tier 1: Usuario Estándar normal
  const getPriorityTier = React.useCallback(
    (p: VesselProfile): number => {
      const isMember = Boolean(
        p.isUnlimited ||
        p.userPlan === "unlimited" ||
        p.userPlan === "pro" ||
        (p.isCurrentUser && isUnlimited)
      );
      const isReadyNow = Boolean(p.onTheClock?.isActive);
      const hasActiveSignal = Boolean(activeSignalsMap.get(p.id));

      if (isMember && (isReadyNow || hasActiveSignal)) return 5;
      if (isMember) return 4;
      if (isReadyNow) return 3;
      if (hasActiveSignal) return 2;
      return 1;
    },
    [isUnlimited, activeSignalsMap]
  );

  // Mapa de mutualMatches O(1) con referencias estables de array para blindar React.memo(ProfileCard)
  const mutualMatchesMap = React.useMemo(() => {
    const map = new Map<string, readonly KinkMutualMatch[]>();
    if (!getMutualKinkMatches) return map;
    for (let i = 0; i < filteredProfiles.length; i++) {
      const p = filteredProfiles[i];
      map.set(p.id, getMutualKinkMatches(p.kinkMatrix) || EMPTY_MUTUAL_MATCHES);
    }
    return map;
  }, [filteredProfiles, getMutualKinkMatches]);

  // Ordenamiento reactivo según criterio táctico y jerarquía comercial (Resonancia Recíproca como filtro primario)
  const sortedProfiles = React.useMemo(() => {
    const list = [...filteredProfiles];

    if (sortBy === "distance") {
      return list.sort((a, b) => {
        if (a.isCurrentUser) return -1;
        if (b.isCurrentUser) return 1;

        // 1. Jerarquía de visibilidad: Miembros > Boost/Listo YA > Estándar
        const tierA = getPriorityTier(a);
        const tierB = getPriorityTier(b);
        if (tierA !== tierB) {
          return tierB - tierA;
        }

        // 2. Prioridad de Resonancia Recíproca (matches de Kink / Deseo mutuo)
        const resonanceA = mutualMatchesMap.get(a.id)?.length || 0;
        const resonanceB = mutualMatchesMap.get(b.id)?.length || 0;
        if (resonanceB !== resonanceA) {
          return resonanceB - resonanceA;
        }

        // 3. Proximidad física (distancia euclidiana como desempate táctico)
        return a.distanceMeters - b.distanceMeters;
      });
    }

    if (sortBy === "recent") {
      return list.sort((a, b) => {
        if (a.isCurrentUser) return -1;
        if (b.isCurrentUser) return 1;

        // 1. Jerarquía de visibilidad: Miembros > Boost/Listo YA > Estándar
        const tierA = getPriorityTier(a);
        const tierB = getPriorityTier(b);
        if (tierA !== tierB) {
          return tierB - tierA;
        }

        // 2. Si comparten tier, priorizar disponibilidad inmediata ('open' vs 'occupied'/'dormant')
        const aOpen = a.bodyState === "open" ? 1 : 0;
        const bOpen = b.bodyState === "open" ? 1 : 0;
        if (aOpen !== bOpen) {
          return bOpen - aOpen;
        }

        return a.distanceMeters - b.distanceMeters;
      });
    }

    if (sortBy === "affinity") {
      const affinityScores = new Map<string, number>();
      for (const p of list) {
        if (p.kinkMatrix) {
          let score = 0;
          for (const v of Object.values(p.kinkMatrix)) {
            if (v === "love" || v === "curious") score++;
          }
          affinityScores.set(p.id, score);
        } else {
          affinityScores.set(p.id, 0);
        }
      }
      return list.sort((a, b) => {
        if (a.isCurrentUser) return -1;
        if (b.isCurrentUser) return 1;

        // 1. Jerarquía de visibilidad: Miembros > Boost/Listo YA > Estándar
        const tierA = getPriorityTier(a);
        const tierB = getPriorityTier(b);
        if (tierA !== tierB) {
          return tierB - tierA;
        }

        // 2. Si comparten tier, ordenar por afinidad en Kink Matrix
        const scoreA = affinityScores.get(a.id) || 0;
        const scoreB = affinityScores.get(b.id) || 0;
        if (scoreB !== scoreA) {
          return scoreB - scoreA;
        }

        return a.distanceMeters - b.distanceMeters;
      });
    }

    return list;
  }, [filteredProfiles, sortBy, getPriorityTier, mutualMatchesMap]);

  // Mapa de índices O(1) para evitar escaneos O(N*M) con findIndex dentro del renderizado de racimos
  const profileIndexMap = React.useMemo(() => {
    const map = new Map<string, number>();
    for (let i = 0; i < sortedProfiles.length; i++) {
      map.set(sortedProfiles[i].id, i);
    }
    return map;
  }, [sortedProfiles]);

  // Set O(1) de favoritos memorizado para eliminar búsquedas lineales en el render loop
  const favoriteIdsSet = React.useMemo(
    () => new Set(favoriteProfileIds),
    [favoriteProfileIds]
  );

  const handleResetAllFilters = () => {
    audioEngine.playPulse();
    setSearchValue("");
    resetFilters();
    setIsOnTheClockFilterActive(false);
  };

  return (
    <div className="flex flex-col flex-1 pb-[calc(6.5rem+env(safe-area-inset-bottom,0px))] sm:pb-28 select-none">
      {/* =========================================================
          CABECERA TÁCTICA DEL RADAR (ALTERNATIVA A - RADAR ZEN)
          SWITCHER 1-TAP (GENTE vs BOLICHES)
          ========================================================= */}
      <div className="flex flex-col gap-2 p-2 sm:p-3 pb-1">
        {/* Banner Táctico de Aviso Geoespacial / GPS denegado */}
        {geoError && (
          <div
            role="alert"
            data-testid="radar-geo-error-banner"
            className="p-3 mb-1 rounded-2xl satin-surface-card bg-amber-500/12 border-0 ring-1 ring-amber-500/30 flex items-center justify-between gap-3 text-xs text-glass-primary shadow-[0_4px_20px_rgba(245,158,11,0.12)]"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Plane className="w-4 h-4 text-amber-500 flex-shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <span className="font-bold block text-glass-primary font-mono text-[11px] uppercase tracking-wider">
                  {language === "es" ? "GPS No Disponible / Denegado" : "GPS Denied / Unavailable"}
                </span>
                <span className="text-[10px] text-glass-secondary truncate block">
                  {geoError}
                </span>
              </div>
            </div>
            <BrutalistButton
              variant="outline"
              size="compact"
              soundEffect="pulse"
              onClick={() => {
                audioEngine.playPulse();
                safeStartViewTransition(() => {
                  router.push("/radar/travel");
                });
              }}
              className="flex-shrink-0 text-[10px] font-mono font-bold uppercase !border-amber-500/40 !text-amber-500 hover:!bg-amber-500/20"
            >
              <span>{language === "es" ? "Activar Viajero" : "Travel Mode"}</span>
            </BrutalistButton>
          </div>
        )}

        {/* Controles del Radar: Botón Compacto ECO + Carrusel de Filtros + Filtros Completos agrupados con GlassEffectContainer */}
        <GlassEffectContainer
          namespace="radar-toolbar"
          spacing={8}
          morphMode="layout"
          className="flex items-center gap-2 w-full py-1"
        >
          {/* Botón Táctico Compacto de ECO con Liquid Morph (Thumb-First) */}
          <LiquidMorphTransition morphId="radar-echo-btn" springPreset="droplet">
            <BrutalistButton
              type="button"
              variant={isSignalActive ? "glass-prominent" : "glass"}
              size="compact"
              soundEffect="pulse"
              onClick={() => {
                audioEngine.playPulse();
                safeStartViewTransition(() => {
                  router.push("/radar/echo");
                });
              }}
              data-testid="radar-send-echo-btn"
              className={`relative !px-3 !py-1.5 min-h-[40px] sm:min-h-[34px] !rounded-full text-xs font-semibold flex items-center gap-1.5 flex-shrink-0 transition-all active:scale-95 cursor-pointer border-0 ${VESSEL_TOKENS.touch.hitSlopY} ${
                isSignalActive
                  ? "!bg-electricViolet/30 !text-electricViolet-glow shadow-violet-glow ring-1 ring-electricViolet/60"
                  : "liquid-glass-pill hover:bg-glass-hover text-glass-primary"
              }`}
              aria-label={
                isSignalActive
                  ? (language === "es" ? "Eco activo, editar" : "Echo active, edit")
                  : (language === "es" ? "Enviar ECO al Radar" : "Broadcast ECHO to Radar")
              }
            >
              <Zap
                aria-hidden="true"
                className={`w-3.5 h-3.5 text-electricViolet ${isSignalActive ? "animate-pulse fill-current" : ""}`}
              />
              <span className="font-sans font-semibold tracking-[-0.01em]">
                {isSignalActive
                  ? (language === "es" ? `ECO (${remainingMinutes}m)` : `ECHO (${remainingMinutes}m)`)
                  : (language === "es" ? "Enviar ECO" : "Broadcast ECO")}
              </span>
            </BrutalistButton>
          </LiquidMorphTransition>

          {/* Carrusel Ergonómico de Filtros 1-Tap (Thumb Zone) con Filtros y Limpiar Integrados */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 -mx-1 px-1 sm:mx-0 sm:px-0 flex-1 min-w-0">
            {/* Botón Principal de Filtros (Acceso directo a /radar/filters, siempre visible al inicio) */}
            <LiquidMorphTransition morphId="radar-filters-btn" springPreset="droplet">
              <BrutalistButton
                type="button"
                variant={activeFiltersCount > 0 ? "glass-prominent" : "glass"}
                size="compact"
                soundEffect="pulse"
                onClick={() => {
                  audioEngine.playPulse();
                  safeStartViewTransition(() => {
                    router.push("/radar/filters");
                  });
                }}
                data-testid="bento-radar-top-filters-btn"
                className={`relative !px-3 !py-1.5 min-h-[40px] sm:min-h-[34px] !rounded-full border-0 liquid-glass-pill hover:bg-glass-hover text-glass-primary text-xs font-sans font-semibold tracking-[-0.01em] flex items-center gap-1.5 flex-shrink-0 transition-all active:scale-95 cursor-pointer ${
                  activeFiltersCount > 0
                    ? "!bg-electricViolet/25 !text-electricViolet-glow ring-1 ring-electricViolet/50"
                    : ""
                } ${VESSEL_TOKENS.touch.hitSlopY}`}
                aria-label={language === "es" ? "Abrir panel completo de filtros" : "Open all filters"}
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-electricViolet shrink-0" />
                <span>{language === "es" ? "Filtros" : "Filters"}</span>
                {activeFiltersCount > 0 && (
                  <span className="w-4 h-4 rounded-full bg-rose-600 text-white text-[9px] font-mono font-black flex items-center justify-center shadow-xs shrink-0">
                    {activeFiltersCount}
                  </span>
                )}
              </BrutalistButton>
            </LiquidMorphTransition>

            {/* Chip de Limpieza 1-Tap (Visible junto a Filtros cuando hay filtros activos) */}
            {hasActiveFilters && (
              <BrutalistButton
                type="button"
                variant="ghost"
                size="compact"
                onClick={handleResetAllFilters}
                className={`relative text-[11px] font-mono text-glass-secondary hover:text-bloodNeon satin-well-input !rounded-full flex-shrink-0 whitespace-nowrap cursor-pointer transition-colors !px-2.5 min-h-[40px] sm:min-h-[34px] border-0 ${VESSEL_TOKENS.touch.hitSlopY}`}
              >
                {language === "es" ? "✕ Limpiar" : "✕ Clear"}
              </BrutalistButton>
            )}

            <FilterPill
              icon={<Zap className="w-3.5 h-3.5" />}
              label={language === "es" ? "Pinta ya" : "Ready Now"}
              active={isOnTheClockFilterActive}
              variant="violet"
              onClick={() => {
                audioEngine.playPulse();
                setIsOnTheClockFilterActive(!isOnTheClockFilterActive);
              }}
            />
            <FilterPill
              icon={<Home className="w-3.5 h-3.5" />}
              label={language === "es" ? "Pone casa" : "Has Place"}
              active={isHostOnlyActive}
              variant="emerald"
              onClick={() => toggleQuickFilter("host")}
            />
            <FilterPill
              icon={<Sparkles className="w-3.5 h-3.5" />}
              label={language === "es" ? "Morbos mutuos" : "Mutual Kinks"}
              active={isMutualKinksActive}
              variant="blood"
              onClick={() => toggleQuickFilter("mutualKinks")}
            />
            <FilterPill
              testId="filter-pill-favorites"
              icon={<Star className="w-3.5 h-3.5" />}
              label={language === "es" ? "Favoritos" : "Favorites"}
              active={isFavoritesActive}
              count={favoriteProfileIds.length}
              variant="amber"
              onClick={() => toggleQuickFilter("favorites")}
            />
            <FilterPill
              icon={<ShieldCheck className="w-3.5 h-3.5" />}
              label={language === "es" ? "Verificados" : "Verified"}
              active={isVerifiedActive}
              variant="cyan"
              onClick={() => toggleQuickFilter("verified")}
            />
            <FilterPill
              icon={<Ghost className="w-3.5 h-3.5" />}
              label={language === "es" ? "Cero plantones" : "Anti-Ghost"}
              active={isAntiGhostActive}
              variant="emerald"
              onClick={() => toggleQuickFilter("antiGhost")}
            />
          </div>
        </GlassEffectContainer>
      </div>

      {/* =========================================================
          CONTENIDO: GRILLA DE PERFILES DEL RADAR
          ========================================================= */}
      {sortedProfiles.length > 0 ? (
        <div className="flex flex-col flex-1 p-2 sm:p-3 pt-1 space-y-3">
          {/* Header de Frecuencias Activas (Nightlife Liquid Redesign) */}
          <div className="flex items-center justify-between px-1 pt-0.5 text-xs text-glass-muted">
            <span className="text-rose-400 font-bold uppercase tracking-wider text-[10px] flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
              {language === "es" ? "FRECUENCIAS ACTIVAS" : "ACTIVE FREQUENCIES"}
            </span>
            <span className="text-[10px] font-mono text-purple-400 font-bold uppercase tracking-wider">
              {language === "es" ? "ORDEN: ENERGÍA" : "ORDER: ENERGY"}
            </span>
          </div>

          {/* Racimos de Intención Operativa (De-grindrización del radar) */}
          {intentClusters && intentClusters.length > 0 ? (
            <div className="space-y-6">
              {intentClusters.map((cluster) => (
                <section key={cluster.id} className="space-y-2.5">
                  <div className="flex items-center justify-between px-1 py-1 border-0">
                    <div className="flex items-center gap-2">
                      <span className="text-base">{cluster.icon}</span>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-xs sm:text-sm font-mono font-black text-glass-primary uppercase tracking-wider">
                            {cluster.title}
                          </h3>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full satin-well-input text-glass-secondary font-bold border-0">
                            {cluster.profiles.length}
                          </span>
                        </div>
                        <p className="text-xs text-glass-muted font-sans leading-relaxed">
                          {cluster.subtitle}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="@container grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 @xs:grid-cols-2 @md:grid-cols-3 @lg:grid-cols-4 gap-2.5 sm:gap-3.5">
                    {cluster.profiles.map((profile, idx) => {
                      const globalIndex = profileIndexMap.get(profile.id) ?? -1;
                      const isLockedByLimit =
                        !isUnlimited &&
                        FREE_TIER_LIMITS.isGridQuotaEnforced &&
                        globalIndex >= FREE_TIER_LIMITS.maxFreeProfilesInMatrix;
                      const showPromoAfterThis =
                        !isUnlimited &&
                        FREE_TIER_LIMITS.isGridQuotaEnforced &&
                        globalIndex === FREE_TIER_LIMITS.maxFreeProfilesInMatrix - 1;

                      return (
                        <React.Fragment key={profile.id}>
                          <div className="[content-visibility:auto] [contain-intrinsic-size:0_260px]">
                            <ProfileCard
                              profile={profile}
                              onSelect={onSelectProfile}
                              onOpenChat={onOpenChat}
                              onOpenRendezvous={handleOpenRendezvous}
                              isPriority={idx < 2}
                              isLockedByGridLimit={isLockedByLimit}
                              isFavorite={favoriteIdsSet.has(profile.id)}
                              onToggleFavorite={toggleFavoriteProfile}
                              signalCount={transmissions[profile.id] || 0}
                              onTransmitSignal={transmitSignal}
                              isAttenuated={boundaries[profile.id]?.radarVisibility === "attenuated"}
                              dossierRating={profileDossiers[profile.id]?.rating || null}
                              customAlias={profileDossiers[profile.id]?.customAlias || null}
                              mutualMatches={mutualMatchesMap.get(profile.id) ?? EMPTY_MUTUAL_MATCHES}
                              language={language}
                              isUnlimited={isUnlimited}
                              openUnlimitedModal={openUnlimitedModal}
                              activeSignal={activeSignalsMap.get(profile.id) || null}
                            />
                          </div>
                          {showPromoAfterThis && (
                            <MatrixUnlimitedPromoCard
                              key={`promo-${profile.id}`}
                              totalProfilesCount={sortedProfiles.length}
                            />
                          )}
                        </React.Fragment>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          ) : (
            /* Fallback: Cuadrícula directa tradicional (tests unitarios o filtros sin racimos) */
            <div className="@container grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 @xs:grid-cols-2 @md:grid-cols-3 @lg:grid-cols-4 gap-2.5 sm:gap-3.5">
              {sortedProfiles.map((profile, index) => {
                const isLockedByLimit =
                  !isUnlimited &&
                  FREE_TIER_LIMITS.isGridQuotaEnforced &&
                  index >= FREE_TIER_LIMITS.maxFreeProfilesInMatrix;
                const showPromoAfterThis =
                  !isUnlimited &&
                  FREE_TIER_LIMITS.isGridQuotaEnforced &&
                  index === FREE_TIER_LIMITS.maxFreeProfilesInMatrix - 1;

                return (
                  <React.Fragment key={profile.id}>
                    <div className="[content-visibility:auto] [contain-intrinsic-size:0_260px]">
                      <ProfileCard
                        profile={profile}
                        onSelect={onSelectProfile}
                        onOpenChat={onOpenChat}
                        onOpenRendezvous={handleOpenRendezvous}
                        isPriority={index < 4}
                        isLockedByGridLimit={isLockedByLimit}
                        isFavorite={favoriteIdsSet.has(profile.id)}
                        onToggleFavorite={toggleFavoriteProfile}
                        signalCount={transmissions[profile.id] || 0}
                        onTransmitSignal={transmitSignal}
                        isAttenuated={boundaries[profile.id]?.radarVisibility === "attenuated"}
                        dossierRating={profileDossiers[profile.id]?.rating || null}
                        customAlias={profileDossiers[profile.id]?.customAlias || null}
                        mutualMatches={mutualMatchesMap.get(profile.id) ?? EMPTY_MUTUAL_MATCHES}
                        language={language}
                        isUnlimited={isUnlimited}
                        openUnlimitedModal={openUnlimitedModal}
                        activeSignal={activeSignalsMap.get(profile.id) || null}
                      />
                    </div>
                    {showPromoAfterThis && (
                      <MatrixUnlimitedPromoCard
                        key="unlimited-matrix-promo-divider"
                        totalProfilesCount={sortedProfiles.length}
                      />
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          )}

          {sortedProfiles.length === 1 && sortedProfiles[0].isCurrentUser && hasActiveFilters && (
            <div className="p-5 rounded-2xl satin-surface-card border-0 text-center space-y-3 my-2 flex flex-col items-center justify-center">
              <div className="w-10 h-10 rounded-full bg-electricViolet/20 border-0 flex items-center justify-center text-electricViolet-glow">
                <SlidersHorizontal className="w-5 h-5 stroke-[2]" />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-mono font-bold text-glass-primary uppercase tracking-wider">
                  {language === "es"
                    ? "Filtros activos sin coincidencias"
                    : "Active filters with no matches"}
                </p>
                <p className="text-[11px] text-glass-muted font-sans max-w-xs mx-auto">
                  {language === "es"
                    ? "Los filtros aplicados excluyen al resto de los perfiles disponibles en el radar."
                    : "Your active filters exclude all other profiles available on the radar."}
                </p>
              </div>
              <BrutalistButton
                variant="primary"
                size="compact"
                soundEffect="pulse"
                onClick={handleResetAllFilters}
                className="!px-3.5 !py-1.5 min-h-[36px] !rounded-xl text-xs font-mono font-bold shadow-violet-soft flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{language === "es" ? "Restablecer Filtros" : "Reset Filters"}</span>
              </BrutalistButton>
            </div>
          )}
        </div>
      ) : !hasActiveFilters ? (
        /* Estado Vacío Táctico: Sin Perfiles en Radio */
        <div className="flex flex-col items-center justify-center p-6 sm:p-8 text-center my-auto space-y-4 max-w-md mx-auto">
          <div className="relative">
            <div className="w-16 h-16 rounded-3xl bg-emerald-500/10 border-0 flex items-center justify-center text-emerald-400 shadow-[0_0_30px_rgba(16,185,129,0.2)]">
              <Radio className="w-8 h-8 stroke-[2.2] animate-pulse" />
            </div>
            <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-500 ring-2 ring-black border-0 animate-ping" />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-center gap-2">
              <h3 className="text-sm sm:text-base font-black text-glass-primary tracking-wider uppercase font-mono">
                {language === "es" ? "RADAR EN ESPERA - ZONA LIMPIA" : "RADAR STANDBY - CLEAN ZONE"}
              </h3>
              <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold border-0">
                ⚡ REAL
              </span>
            </div>
            <p className="text-xs text-glass-muted leading-relaxed font-sans max-w-sm">
              {language === "es"
                ? "Estás en la Matrix de VESSEL. Registrá tu perfil o iniciá sesión para aparecer en el radar."
                : "Operating in Real Mode on Firestore. Register or log in to broadcast your presence."}
            </p>
          </div>

          <div className="pt-2 flex flex-col w-full gap-2.5">
            <BrutalistButton
              variant="primary"
              size="lg"
              soundEffect="none"
              onClick={() => {
                audioEngine.playSubBass(70);
                openAuthModal(currentUserUid && currentUserUid !== "unauthenticated" ? "verify" : "register");
              }}
              className="w-full min-h-[48px] !rounded-2xl text-xs uppercase tracking-wider font-mono shadow-violet-soft flex items-center justify-center gap-2"
            >
              <UserPlus className="w-4 h-4 stroke-[2.5]" />
              <span>
                {currentUserUid && currentUserUid !== "unauthenticated"
                  ? (language === "es" ? "Gestionar Mi Perfil" : "Manage My Profile")
                  : (language === "es" ? "Registrar Mi Perfil" : "Register My Profile")}
              </span>
            </BrutalistButton>
          </div>
        </div>
      ) : (
        /* Estado Vacío Impeccable Brutalist con Chips de Filtros Removibles (1-Tap) */
        <div className="flex flex-col items-center justify-center p-6 sm:p-8 text-center my-auto space-y-4 max-w-md mx-auto">
          <div className="w-16 h-16 rounded-3xl bg-electricViolet/10 border-0 flex items-center justify-center text-electricViolet-glow shadow-violet-glow animate-pulse">
            <Search className="w-8 h-8 stroke-[2.2]" />
          </div>

          <div className="space-y-1.5">
            <h3 className="text-base font-extrabold text-glass-primary tracking-tight uppercase font-mono">
              {t.filters.noResultsTitle}
            </h3>
            <p className="text-xs text-glass-muted leading-relaxed font-sans">
              {t.filters.noResultsDesc}
            </p>
          </div>

          {/* Chips Interactivos de Filtros Activos (Relajación Selectiva 1-Tap) */}
          <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1">
            {searchValue.trim() !== "" && (
              <FilterPill
                label={`“${searchValue}”`}
                active={true}
                variant="default"
                onClear={() => {
                  setSearchValue("");
                  setFilters((prev) => ({ ...prev, searchQuery: "" }));
                }}
              />
            )}
            {isFavoritesActive && (
              <FilterPill
                label={`⭐ ${t.filters?.quickFavorites || (language === "es" ? "Favoritos" : "Favorites")}`}
                active={true}
                variant="amber"
                onClear={() => toggleQuickFilter("favorites")}
              />
            )}
            {isOnTheClockFilterActive && (
              <FilterPill
                label={`⚡ ${t.filters?.quickBoost || (language === "es" ? "Pinta ya" : "Ready Now")}`}
                active={true}
                variant="violet"
                onClear={() => setIsOnTheClockFilterActive(false)}
              />
            )}
            {isHostOnlyActive && (
              <FilterPill
                label={`🏠 ${t.filters?.quickHost || (language === "es" ? "Pone lugar" : "Has Place")}`}
                active={true}
                variant="emerald"
                onClear={() => toggleQuickFilter("host")}
              />
            )}
            {isVerifiedActive && (
              <FilterPill
                label={`🛡️ ${t.filters?.quickVerified || (language === "es" ? "Verificados" : "Verified")}`}
                active={true}
                variant="cyan"
                onClear={() => toggleQuickFilter("verified")}
              />
            )}
            {isMutualKinksActive && (
              <FilterPill
                label={`✨ ${language === "es" ? "Morbos mutuos" : "Mutual Kinks"}`}
                active={true}
                variant="violet"
                onClear={() => toggleQuickFilter("mutualKinks")}
              />
            )}
            {isSoberActive && (
              <FilterPill
                label={`🌿 ${language === "es" ? "Sobrio" : "Sober"}`}
                active={true}
                variant="default"
                onClear={() => toggleQuickFilter("sober")}
              />
            )}
            {isHighIntensityActive && (
              <FilterPill
                label={`🚀 ${language === "es" ? "+Picante" : "+Intensity"}`}
                active={true}
                variant="blood"
                onClear={() => toggleQuickFilter("intensity")}
              />
            )}
          </div>

          <div className="pt-2 flex flex-col w-full gap-2">
            <BrutalistButton
              variant="primary"
              size="lg"
              soundEffect="pulse"
              onClick={handleResetAllFilters}
              className="w-full min-h-[48px] !rounded-2xl text-xs uppercase tracking-wider font-mono shadow-violet-soft"
            >
              {t.filters?.resetBtn || (language === "es" ? "Restablecer Todos los Filtros" : "Reset All Filters")}
            </BrutalistButton>
          </div>
        </div>
      )}

      {/* RendezvousSheet consolidado en El Pacto global (PactModalHost) */}

      {/* Barra de Comandos Flotante con BottomSheet Deslizable (App Shell 2.0) */}
      <RadarBottomCommandBar
        hidePeekBar={true}
        sortBy={sortBy}
        onSortByChange={setSortBy}
        onProposePlace={() => setIsProposeOpen(true)}
        placesSearchQuery={placesSearchQuery}
        onPlacesSearchChange={setPlacesSearchQuery}
        placesCategory={placesCategory}
        onPlacesCategoryChange={setPlacesCategory}
        placesSortBy={placesSortBy}
        onPlacesSortByChange={setPlacesSortBy}
      />
    </div>
  );
};
