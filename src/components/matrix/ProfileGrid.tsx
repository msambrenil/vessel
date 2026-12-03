"use client";

import React from "react";
import { useRouter } from "@/lib/navigation/router";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import {
  useRadarMatrix,
  useSettings,
  useAuth,
  useLogistics,
} from "@/context/VesselContext";
import { useSignalOptional } from "@/context/domains/SignalContext";
import {
  VesselProfile,
  KinkMutualMatch,
  UserSignal,
  RoleType,
  ReceivedPulse,
} from "@/types/vessel";
import { ProfileCard } from "./ProfileCard";
import { MatrixUnlimitedPromoCard } from "./MatrixUnlimitedPromoCard";
import { CommunityAnnouncementBanner } from "@/components/announcements/CommunityAnnouncementBanner";
import { FREE_TIER_LIMITS } from "@/lib/business/freeTierLimits";
import { isGhostOrMockProfileId } from "@/lib/firebase/matrixService";
import { isProfileAvailableNow } from "@/lib/presence/availability";
import {
  countActiveRadarFilters,
  hasDeepRadarFilters,
  hasSurgicalFiltersActive,
} from "@/lib/radar/radarFilters";
import { getRoleDisplayLabel } from "@/data/roleActionCatalog";
import { KINK_CATALOG } from "@/data/kinkCatalog";
import { getKinkLocalizedLabel } from "@/lib/kinks/kinkAdminService";
import { pickLang } from "@/lib/i18n/localize";
import { formatTripDateRange } from "@/lib/geo/argentinaDestinations";

import {
  Search,
  SlidersHorizontal,
  RotateCcw,
  Zap,
  Home,
  ShieldCheck,
  Radio,
  UserPlus,
  Plane,
  MapPin,
  Star,
  Sparkles,
  Flame,
  X,
  Lock,
  ArrowUpDown,
} from "lucide-react";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  AlertBanner,
  BrutalistButton,
  EmptyState,
  FilterPill,
  GlassEffectContainer,
  GlassEffectUnion,
  HorizontalScrollRail,
  LiquidMorphTransition,
  TacticalBadge,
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
    isOnTheClockFilterActive,
    setIsOnTheClockFilterActive,
    favoriteProfileIds: favIdsProp,
    transmissions = {},
    transmitSignal,
    receivedPulses = [],
    hasMutualPulse,
    markPulsesAsRead,
    markProfilePulseAsRead,
    toggleFavoriteProfile,
    boundaries = {},
    profileDossiers = {},
    getMutualKinkMatches,
    radarSortBy,
    setRadarSortBy,
  } = useRadarMatrix();
  const sortBy = radarSortBy ?? "distance";
  const favoriteProfileIds = React.useMemo(
    () => favIdsProp || [],
    [favIdsProp]
  );
  const { language, t, isUnlimited, openUnlimitedModal, featureFlags, quotaSettings } = useSettings();
  const duoModeEnabled = Boolean(featureFlags?.duoModeEnabled);
  const travelModeEnabled = featureFlags?.travelModeEnabled !== false;
  const { openAuthModal, currentUserUid } = useAuth();
  const { geoError, travelMode, resetTravelMode } = useLogistics();
  const travelDatesLabel = formatTripDateRange(
    travelMode?.arrivalDate,
    travelMode?.departureDate,
    language
  );

  const handleOpenRendezvous = React.useCallback(
    (target: VesselProfile) => {
      safeStartViewTransition(() => {
        router.push(`/chat/${target.id}/pact`);
      });
    },
    [router]
  );

  const signalContext = useSignalOptional();

  const [searchValue, setSearchValue] = React.useState(filters.searchQuery);

  React.useEffect(() => {
    setSearchValue(filters.searchQuery);
  }, [filters.searchQuery]);

  const activeFiltersCount = React.useMemo(
    () => countActiveRadarFilters(filters, isOnTheClockFilterActive),
    [filters, isOnTheClockFilterActive]
  );

  const hasActiveFilters = activeFiltersCount > 0;
  const showDeepFiltersStrip = React.useMemo(
    () => hasDeepRadarFilters(filters),
    [filters]
  );

  // Quick Filter Helpers
  const isFavoritesActive = !!filters.onlyFavorites;
  const isTappedMeActive = !!filters.onlyTappedMe;
  const isHostOnlyActive = filters.immediateHostOnly;
  const isVerifiedActive = !!filters.onlyVerified;
  const isMutualKinksActive = !!filters.onlyMutualKinks;

  const { receivedPulseByProfileKey, tappedMeCount } = React.useMemo(() => {
    const map = new Map<string, ReceivedPulse>();
    const uniqueSenders = new Set<string>();
    for (const pulse of receivedPulses) {
      if (!pulse.fromProfileId || isGhostOrMockProfileId(pulse.fromProfileId)) {
        continue;
      }
      uniqueSenders.add(pulse.fromProfileId);
      const existingById = map.get(pulse.fromProfileId);
      if (!existingById || !pulse.isRead) {
        map.set(pulse.fromProfileId, pulse);
      }
      if (pulse.fromCodename) {
        const key = `codename:${pulse.fromCodename.toLowerCase()}`;
        const existingByName = map.get(key);
        if (!existingByName || !pulse.isRead) {
          map.set(key, pulse);
        }
      }
    }
    return {
      receivedPulseByProfileKey: map,
      tappedMeCount: uniqueSenders.size,
    };
  }, [receivedPulses]);

  const getIncomingPulse = React.useCallback(
    (p: VesselProfile): ReceivedPulse | undefined => {
      return (
        receivedPulseByProfileKey.get(p.id) ||
        (p.codename
          ? receivedPulseByProfileKey.get(`codename:${p.codename.toLowerCase()}`)
          : undefined)
      );
    },
    [receivedPulseByProfileKey]
  );

  const toggleQuickFilter = (
    type: "favorites" | "tappedMe" | "host" | "verified" | "mutualKinks"
  ) => {
    audioEngine.playPulse();
    if (type === "favorites") {
      setFilters((prev) => ({
        ...prev,
        onlyFavorites: !prev.onlyFavorites,
      }));
    } else if (type === "tappedMe") {
      const nextValue = !filters.onlyTappedMe;
      if (nextValue) {
        markPulsesAsRead?.();
      }
      setFilters((prev) => ({
        ...prev,
        onlyTappedMe: nextValue,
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
    }
  };

  const removeRoleFilter = (role: RoleType) => {
    audioEngine.playPulse();
    setFilters((prev) => ({
      ...prev,
      roles: prev.roles.filter((r) => r !== role),
    }));
  };

  const removeKinkFilter = (kinkId: string) => {
    audioEngine.playPulse();
    setFilters((prev) => ({
      ...prev,
      selectedKinks: prev.selectedKinks.filter((k) => k !== kinkId),
    }));
  };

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

  // Prioridades de visibilidad táctica (La Marea Viva & Jerarquía de Presencia)
  const getPriorityTier = React.useCallback(
    (p: VesselProfile): number => {
      const isMember = Boolean(
        p.isUnlimited ||
          p.userPlan === "unlimited" ||
          p.userPlan === "pro" ||
          (p.isCurrentUser && isUnlimited)
      );
      const activeSignal = activeSignalsMap.get(p.id);
      const isReadyNow = isProfileAvailableNow(p, activeSignal);
      const hasActiveSignal = Boolean(activeSignal);

      if (isMember && (isReadyNow || hasActiveSignal)) return 5;
      if (isMember) return 4;
      if (isReadyNow) return 3;
      if (hasActiveSignal) return 2;
      return 1;
    },
    [isUnlimited, activeSignalsMap]
  );

  const getDistanceSortTier = React.useCallback(
    (p: VesselProfile): number => {
      const baseTier = getPriorityTier(p);
      const incoming = getIncomingPulse(p);
      const hasUnreadUnreturnedTap = Boolean(
        incoming && !incoming.isRead && !incoming.returned && (transmissions[p.id] || 0) === 0
      );
      return hasUnreadUnreturnedTap ? baseTier + 1 : baseTier;
    },
    [getPriorityTier, getIncomingPulse, transmissions]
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

  // Ordenamiento reactivo según criterio táctico y jerarquía comercial
  const sortedProfiles = React.useMemo(() => {
    const list = [...filteredProfiles];

    if (sortBy === "distance") {
      return list.sort((a, b) => {
        if (a.isCurrentUser) return -1;
        if (b.isCurrentUser) return 1;

        const tierA = getDistanceSortTier(a);
        const tierB = getDistanceSortTier(b);
        if (tierA !== tierB) {
          return tierB - tierA;
        }

        const resonanceA = mutualMatchesMap.get(a.id)?.length || 0;
        const resonanceB = mutualMatchesMap.get(b.id)?.length || 0;
        if (resonanceB !== resonanceA) {
          return resonanceB - resonanceA;
        }

        return a.distanceMeters - b.distanceMeters;
      });
    }

    if (sortBy === "recent") {
      return list.sort((a, b) => {
        if (a.isCurrentUser) return -1;
        if (b.isCurrentUser) return 1;

        const tierA = getPriorityTier(a);
        const tierB = getPriorityTier(b);
        if (tierA !== tierB) {
          return tierB - tierA;
        }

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

        const tierA = getPriorityTier(a);
        const tierB = getPriorityTier(b);
        if (tierA !== tierB) {
          return tierB - tierA;
        }

        const scoreA = affinityScores.get(a.id) || 0;
        const scoreB = affinityScores.get(b.id) || 0;
        if (scoreB !== scoreA) {
          return scoreB - scoreA;
        }

        return a.distanceMeters - b.distanceMeters;
      });
    }

    if (sortBy === "respect") {
      return list.sort((a, b) => {
        if (a.isCurrentUser) return -1;
        if (b.isCurrentUser) return 1;

        const tierA = getPriorityTier(a);
        const tierB = getPriorityTier(b);
        if (tierA !== tierB) {
          return tierB - tierA;
        }

        const respA = a.respectScore ?? 0;
        const respB = b.respectScore ?? 0;
        if (respB !== respA) {
          return respB - respA;
        }

        return a.distanceMeters - b.distanceMeters;
      });
    }

    return list;
  }, [filteredProfiles, sortBy, getPriorityTier, getDistanceSortTier, mutualMatchesMap]);

  const handleSelectProfile = React.useCallback(
    (target: VesselProfile) => {
      const incoming = getIncomingPulse(target);
      if (incoming && !incoming.isRead) {
        markProfilePulseAsRead?.(target.id);
      }
      onSelectProfile(target);
    },
    [getIncomingPulse, markProfilePulseAsRead, onSelectProfile]
  );

  const activeSurgicalFilter = React.useMemo(
    () => hasSurgicalFiltersActive(filters),
    [filters]
  );

  const effectiveFreeCap = activeSurgicalFilter
    ? (quotaSettings?.freeProFilterPreviewCount ?? FREE_TIER_LIMITS.freeProFilterPreviewCount)
    : (quotaSettings?.maxFreeProfilesInMatrix ?? FREE_TIER_LIMITS.maxFreeProfilesInMatrix);

  const handleSelectSort = (nextSort: "distance" | "recent" | "affinity" | "respect") => {
    if (nextSort !== "distance" && !isUnlimited) {
      audioEngine.playSubBass(60);
      openUnlimitedModal();
      return;
    }
    audioEngine.playPulse();
    setRadarSortBy(nextSort);
  };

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

  const renderRemovableFilterPills = (compactSize = false) => {
    const pillSize = compactSize ? "sm" : "default";
    return (
      <>
        {searchValue.trim() !== "" && (
          <FilterPill
            size={pillSize}
            icon={<Search className="w-3.5 h-3.5" />}
            label={`“${searchValue}”`}
            active={true}
            variant="default"
            onClear={() => {
              setSearchValue("");
              setFilters((prev) => ({ ...prev, searchQuery: "" }));
            }}
          />
        )}
        {filters.roles.map((role) => (
          <FilterPill
            key={`deep-role-${role}`}
            size={pillSize}
            label={getRoleDisplayLabel(role, language)}
            active={true}
            variant="violet"
            onClear={() => removeRoleFilter(role)}
          />
        ))}
        {filters.selectedKinks.map((kinkId) => {
          const catalogItem = KINK_CATALOG.find((k) => k.id === kinkId);
          return (
            <FilterPill
              key={`deep-kink-${kinkId}`}
              size={pillSize}
              icon={<Sparkles className="w-3.5 h-3.5" />}
              label={getKinkLocalizedLabel(
                kinkId,
                t,
                catalogItem?.label || kinkId
              )}
              active={true}
              variant="violet"
              onClear={() => removeKinkFilter(kinkId)}
            />
          );
        })}
        {!compactSize && isTappedMeActive && (
          <FilterPill
            icon={<Flame className="w-3.5 h-3.5" />}
            label={pickLang(language, "Te tocaron", "Tapped you", "Te tocaram")}
            active={true}
            variant="blood"
            onClear={() => toggleQuickFilter("tappedMe")}
          />
        )}
        {!compactSize && isFavoritesActive && (
          <FilterPill
            icon={<Star className="w-3.5 h-3.5" />}
            label={
              t.filters?.quickFavorites ||
              pickLang(language, "Favoritos", "Favorites", "Favoritos")
            }
            active={true}
            variant="amber"
            onClear={() => toggleQuickFilter("favorites")}
          />
        )}
        {!compactSize && isOnTheClockFilterActive && (
          <FilterPill
            icon={<Zap className="w-3.5 h-3.5" />}
            label={
              t.filters?.quickBoost ||
              pickLang(language, "Pinta ya", "Ready Now", "Agora")
            }
            active={true}
            variant="violet"
            onClear={() => setIsOnTheClockFilterActive(false)}
          />
        )}
        {!compactSize && isHostOnlyActive && (
          <FilterPill
            icon={<Home className="w-3.5 h-3.5" />}
            label={
              t.filters?.quickHost ||
              pickLang(language, "Pone casa", "Has Place", "Tem local")
            }
            active={true}
            variant="emerald"
            onClear={() => toggleQuickFilter("host")}
          />
        )}
        {!compactSize && isVerifiedActive && (
          <FilterPill
            icon={<ShieldCheck className="w-3.5 h-3.5" />}
            label={
              t.filters?.quickVerified ||
              pickLang(language, "Verificados", "Verified", "Verificados")
            }
            active={true}
            variant="cyan"
            onClear={() => toggleQuickFilter("verified")}
          />
        )}
        {!compactSize && isMutualKinksActive && (
          <FilterPill
            icon={<Sparkles className="w-3.5 h-3.5" />}
            label={pickLang(language, "Morbos mutuos", "Mutual Kinks", "Fetiches mútuos")}
            active={true}
            variant="blood"
            onClear={() => toggleQuickFilter("mutualKinks")}
          />
        )}
      </>
    );
  };

  return (
    <div className="flex flex-col flex-1 pb-[calc(6.5rem+env(safe-area-inset-bottom,0px))] sm:pb-28 select-none">
      {/* =========================================================
          NIVEL 0 + 1 + 2: COMANDO DEL RADAR Y RIEL DE REFINAMIENTO
          ========================================================= */}
      <div className="flex flex-col gap-2 px-2.5 sm:px-3.5 pt-2 pb-1.5">
        {/* Nivel 0: Alerta Geoespacial (Solo si hay error de GPS) */}
        {geoError && (
          <AlertBanner
            tone="warning"
            testId="radar-geo-error-banner"
            icon={<Plane className="w-4 h-4" aria-hidden="true" />}
            title={pickLang(language, "Ubicación no disponible", "Location unavailable", "Localização indisponível")}
            description={geoError}
            className="!p-3"
            actions={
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
                className="flex-shrink-0 text-xs font-sans font-semibold !text-[var(--vessel-amber-ink)] hover:!bg-amber-500/15"
              >
                <span>
                  {pickLang(language, "Activar Viajero", "Travel Mode", "Modo Viajante")}
                </span>
              </BrutalistButton>
            }
          />
        )}

        {/* Nivel 0b: Banner activo de Modo Viajero / Exploración */}
        {travelModeEnabled && travelMode?.isActive && travelMode.cityName && (
          <AlertBanner
            tone="warning"
            testId="radar-travel-active-banner"
            icon={<Plane className="w-4 h-4" aria-hidden="true" />}
            title={
              travelDatesLabel
                ? pickLang(
                    language,
                    `Explorando ${travelMode.cityName} · ${travelDatesLabel}`,
                    `Exploring ${travelMode.cityName} · ${travelDatesLabel}`,
                    `Explorando ${travelMode.cityName} · ${travelDatesLabel}`
                  )
                : pickLang(
                    language,
                    `Explorando ${travelMode.cityName}`,
                    `Exploring ${travelMode.cityName}`,
                    `Explorando ${travelMode.cityName}`
                  )
            }
            description={pickLang(
              language,
              "El radar ordena perfiles desde este destino sin exponer tu GPS real.",
              "Radar prioritizes profiles around this destination without sharing your real GPS.",
              "O radar ordena perfis a partir deste destino sem expor seu GPS real."
            )}
            className="!p-3"
            actions={
              <div className="flex items-center gap-1.5 flex-wrap">
                <BrutalistButton
                  type="button"
                  variant="glass"
                  size="compact"
                  soundEffect="pulse"
                  onClick={() => {
                    audioEngine.playPulse();
                    safeStartViewTransition(() => {
                      router.push("/radar/travel");
                    });
                  }}
                  className="text-xs font-sans font-semibold"
                >
                  {pickLang(language, "Cambiar", "Change", "Alterar")}
                </BrutalistButton>
                <BrutalistButton
                  type="button"
                  variant="outline"
                  size="compact"
                  soundEffect="none"
                  onClick={() => resetTravelMode?.()}
                  className="text-xs font-sans font-semibold"
                >
                  {pickLang(language, "GPS real", "Real GPS", "GPS real")}
                </BrutalistButton>
              </div>
            }
          />
        )}

        {/* Nivel 2: Riel de Refinamiento (Ancla fija de Filtros + Carrusel 1-Tap con Fade) */}
        <GlassEffectContainer
          namespace="radar-filters-rail"
          spacing={8}
          morphMode="layout"
          className="flex items-center gap-2 w-full"
        >
          {/* Ancla Izquierda Fija: Filtros + Limpiar (unidos cuando hay activos) */}
          <GlassEffectUnion
            unionId="radar-filters-anchor"
            divided={hasActiveFilters}
            material={hasActiveFilters ? "glass" : "none"}
            interactive={false}
            className="shrink-0"
          >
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
                className={`relative px-3 py-1.5 min-h-[40px] sm:min-h-[36px] rounded-full text-xs font-sans font-semibold tracking-[-0.01em] flex items-center gap-1.5 flex-shrink-0 ${VESSEL_TOKENS.touch.hitSlopY}`}
                aria-label={pickLang(language, "Abrir panel completo de filtros", "Open all filters", "Abrir todos os filtros")}
              >
                <SlidersHorizontal
                  className={`w-3.5 h-3.5 shrink-0 ${
                    activeFiltersCount > 0
                      ? "text-white"
                      : "text-[var(--vessel-accent-ink)]"
                  }`}
                  aria-hidden="true"
                />
                <span>{pickLang(language, "Filtros", "Filters", "Filtros")}</span>
                {activeFiltersCount > 0 && (
                  <TacticalBadge
                    variant="neutral"
                    size="xs"
                    className="bg-white/25 text-white ring-0 px-1.5 py-0 min-w-[18px] justify-center"
                  >
                    {activeFiltersCount}
                  </TacticalBadge>
                )}
              </BrutalistButton>
            </LiquidMorphTransition>

            {hasActiveFilters && (
              <BrutalistButton
                type="button"
                variant="ghost"
                size="compact-icon"
                data-testid="radar-clear-filters-btn"
                onClick={handleResetAllFilters}
                aria-label={pickLang(language, "Limpiar todos los filtros", "Clear all filters", "Limpar todos os filtros")}
                title={pickLang(language, "Limpiar todos los filtros", "Clear all filters", "Limpar todos os filtros")}
                className="w-9 h-9 min-h-[40px] sm:min-h-[36px] rounded-full text-glass-secondary hover:text-bloodNeon shrink-0"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </BrutalistButton>
            )}
          </GlassEffectUnion>

          {/* Riel Horizontal Desplazable con Indicador Progresivo de Desborde (Máx. 2 líneas en header) */}
          <HorizontalScrollRail
            ariaLabel={pickLang(language, "Filtros rápidos del radar", "Quick radar filters", "Filtros rápidos do radar")}
            className="flex-1 min-w-0 gap-1.5 py-0.5 pr-2"
          >
            {travelModeEnabled && (
              <span className="md:hidden inline-flex shrink-0">
                <FilterPill
                  size="sm"
                  testId="radar-mobile-travel-chip"
                  icon={
                    travelMode?.isActive ? (
                      <Plane className="w-3.5 h-3.5" />
                    ) : (
                      <MapPin className="w-3.5 h-3.5" />
                    )
                  }
                  label={
                    travelMode?.isActive && travelMode.cityName
                      ? travelDatesLabel
                        ? `${travelMode.cityName} · ${travelDatesLabel}`
                        : travelMode.cityName
                      : pickLang(language, "Viajar / Zona", "Travel / Zone", "Viajar / Região")
                  }
                  active={Boolean(travelMode?.isActive)}
                  variant="amber"
                  onClick={() => {
                    audioEngine.playPulse();
                    safeStartViewTransition(() => {
                      router.push("/radar/travel");
                    });
                  }}
                />
              </span>
            )}

            {showDeepFiltersStrip && (
              <div
                data-testid="radar-deep-filters-strip"
                className="inline-flex items-center gap-1.5 shrink-0"
              >
                {renderRemovableFilterPills(true)}
              </div>
            )}
            {(tappedMeCount > 0 || isTappedMeActive) && (
              <FilterPill
                size="sm"
                testId="filter-pill-tapped-me"
                icon={<Flame className="w-3.5 h-3.5" />}
                label={pickLang(language, "Te tocaron", "Tapped you", "Te tocaram")}
                active={isTappedMeActive}
                count={tappedMeCount}
                variant="blood"
                onClick={() => toggleQuickFilter("tappedMe")}
              />
            )}
            <FilterPill
              size="sm"
              icon={<Zap className="w-3.5 h-3.5" />}
              label={pickLang(language, "Pinta ya", "Ready Now", "Agora")}
              active={isOnTheClockFilterActive}
              variant="violet"
              onClick={() => {
                audioEngine.playPulse();
                setIsOnTheClockFilterActive(!isOnTheClockFilterActive);
              }}
            />
            <FilterPill
              size="sm"
              icon={<Home className="w-3.5 h-3.5" />}
              label={pickLang(language, "Pone casa", "Has Place", "Tem local")}
              active={isHostOnlyActive}
              variant="emerald"
              onClick={() => toggleQuickFilter("host")}
            />
            <FilterPill
              size="sm"
              icon={<Sparkles className="w-3.5 h-3.5" />}
              label={pickLang(language, "Morbos mutuos", "Mutual Kinks", "Fetiches mútuos")}
              active={isMutualKinksActive}
              variant="blood"
              onClick={() => toggleQuickFilter("mutualKinks")}
            />
            <FilterPill
              size="sm"
              testId="filter-pill-favorites"
              icon={<Star className="w-3.5 h-3.5" />}
              label={pickLang(language, "Favoritos", "Favorites", "Favoritos")}
              active={isFavoritesActive}
              count={favoriteProfileIds.length}
              variant="amber"
              onClick={() => toggleQuickFilter("favorites")}
            />
            <FilterPill
              size="sm"
              icon={<ShieldCheck className="w-3.5 h-3.5" />}
              label={pickLang(language, "Verificados", "Verified", "Verificados")}
              active={isVerifiedActive}
              variant="cyan"
              onClick={() => toggleQuickFilter("verified")}
            />
            <span className="inline-flex items-center gap-1 pl-1 border-l border-glass-rim/35 shrink-0">
              <FilterPill
                size="sm"
                testId="radar-sort-distance"
                icon={<ArrowUpDown className="w-3 h-3" />}
                label={pickLang(language, "Cerca", "Nearby", "Perto")}
                active={sortBy === "distance"}
                variant="default"
                onClick={() => handleSelectSort("distance")}
              />
              <FilterPill
                size="sm"
                testId="radar-sort-recent"
                icon={!isUnlimited ? <Lock className="w-3 h-3" /> : undefined}
                label={pickLang(language, "Recientes", "Recent", "Recentes")}
                active={sortBy === "recent"}
                variant="violet"
                onClick={() => handleSelectSort("recent")}
              />
              <FilterPill
                size="sm"
                testId="radar-sort-affinity"
                icon={!isUnlimited ? <Lock className="w-3 h-3" /> : undefined}
                label={pickLang(language, "Sintonía", "Affinity", "Sintonia")}
                active={sortBy === "affinity"}
                variant="violet"
                onClick={() => handleSelectSort("affinity")}
              />
              <FilterPill
                size="sm"
                testId="radar-sort-respect"
                icon={!isUnlimited ? <Lock className="w-3 h-3" /> : undefined}
                label={pickLang(language, "Respeto", "Respect", "Respeito")}
                active={sortBy === "respect"}
                variant="emerald"
                onClick={() => handleSelectSort("respect")}
              />
            </span>
          </HorizontalScrollRail>
        </GlassEffectContainer>
      </div>

      {/* Nivel 2.5: Anuncio comunitario editorial / evento relevante (descartable por revisión) */}
      <CommunityAnnouncementBanner
        placement="radar"
        language={language}
        className="px-2.5 sm:px-3.5 pb-1.5"
      />

      {/* =========================================================
          NIVEL 3: GRILLA GEOESPACIAL DE PERFILES
          ========================================================= */}
      {sortedProfiles.length > 0 ? (
        <div className="flex flex-col flex-1 px-2.5 sm:px-4 lg:px-6 pt-1 space-y-3">
          <div className="@container grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-2.5 sm:gap-3.5 lg:gap-4">
            {(() => {
              const nonSelfTotal = sortedProfiles.filter((p) => !p.isCurrentUser).length;
              let nonSelfIndex = -1;

              return sortedProfiles.map((profile, index) => {
                if (!profile.isCurrentUser) {
                  nonSelfIndex += 1;
                }
                const isLockedByLimit =
                  !isUnlimited &&
                  FREE_TIER_LIMITS.isGridQuotaEnforced &&
                  !profile.isCurrentUser &&
                  nonSelfIndex >= effectiveFreeCap;
                const showPromoAfterThis =
                  !isUnlimited &&
                  FREE_TIER_LIMITS.isGridQuotaEnforced &&
                  !profile.isCurrentUser &&
                  nonSelfIndex === effectiveFreeCap - 1 &&
                  nonSelfTotal > effectiveFreeCap;

                const incomingPulse = getIncomingPulse(profile);
                const hasSentTap = (transmissions[profile.id] || 0) > 0;
                const isMutual = Boolean(
                  hasMutualPulse?.(profile.id) ||
                    (incomingPulse && (incomingPulse.returned || hasSentTap))
                );

                return (
                  <React.Fragment key={profile.id}>
                    <div className="[content-visibility:auto] [contain-intrinsic-size:0_260px]">
                      <ProfileCard
                        profile={profile}
                        onSelect={handleSelectProfile}
                        onOpenChat={onOpenChat}
                        onOpenRendezvous={handleOpenRendezvous}
                        isPriority={index < 4}
                        isLockedByGridLimit={isLockedByLimit}
                        isFavorite={favoriteIdsSet.has(profile.id)}
                        onToggleFavorite={toggleFavoriteProfile}
                        signalCount={transmissions[profile.id] || 0}
                        onTransmitSignal={transmitSignal}
                        hasReceivedPulse={Boolean(incomingPulse)}
                        hasUnreadReceivedPulse={Boolean(incomingPulse && !incomingPulse.isRead)}
                        hasMutualPulse={isMutual}
                        isAttenuated={
                          boundaries[profile.id]?.radarVisibility === "attenuated"
                        }
                        dossierRating={profileDossiers[profile.id]?.rating || null}
                        customAlias={
                          profileDossiers[profile.id]?.customAlias || null
                        }
                        mutualMatches={
                          mutualMatchesMap.get(profile.id) ?? EMPTY_MUTUAL_MATCHES
                        }
                        language={language}
                        isUnlimited={isUnlimited}
                        maxFreeRadarDistanceMeters={quotaSettings?.maxFreeRadarDistanceMeters}
                        openUnlimitedModal={openUnlimitedModal}
                        activeSignal={activeSignalsMap.get(profile.id) || null}
                        duoModeEnabled={duoModeEnabled}
                      />
                    </div>
                    {showPromoAfterThis && (
                      <MatrixUnlimitedPromoCard
                        key="unlimited-matrix-promo-divider"
                        totalProfilesCount={nonSelfTotal}
                        unlockedCount={effectiveFreeCap}
                        mode={activeSurgicalFilter ? "pro_filter" : "grid"}
                      />
                    )}
                  </React.Fragment>
                );
              });
            })()}
          </div>

          {sortedProfiles.length === 1 &&
            sortedProfiles[0].isCurrentUser &&
            hasActiveFilters && (
              <EmptyState
                icon={<SlidersHorizontal className="w-6 h-6" aria-hidden="true" />}
                iconTone="violet"
                title={pickLang(
                  language,
                  "Filtros activos sin coincidencias",
                  "Active filters with no matches",
                  "Filtros ativos sem combinações"
                )}
                description={pickLang(
                  language,
                  "Los filtros aplicados excluyen al resto de los perfiles disponibles en el radar.",
                  "Your active filters exclude all other profiles available on the radar.",
                  "Os filtros aplicados ocultam os outros perfis disponíveis no radar."
                )}
                actions={
                  <BrutalistButton
                    variant="primary"
                    size="compact"
                    soundEffect="pulse"
                    onClick={handleResetAllFilters}
                    className="min-h-[44px] !px-4 !rounded-full text-xs font-sans font-semibold shadow-violet-soft flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {pickLang(language, "Restablecer Filtros", "Reset Filters", "Redefinir Filtros")}
                    </span>
                  </BrutalistButton>
                }
              />
            )}
        </div>
      ) : !hasActiveFilters ? (
        /* Nivel 4a: Estado Vacío Editorial sin Perfiles Cercanos */
        <div className="flex-1 flex items-center justify-center px-3 py-6">
          <EmptyState
            icon={<Radio className="w-7 h-7 animate-pulse" aria-hidden="true" />}
            iconTone="emerald"
            title={pickLang(
              language,
              "No hay perfiles cerca ahora",
              "No profiles nearby right now",
              "Sem perfis por perto agora"
            )}
            badge={
              <TacticalBadge variant="emerald" size="xs" pulse>
                {pickLang(language, "Radar activo", "Radar active", "Radar ativo")}
              </TacticalBadge>
            }
            description={pickLang(
              language,
              "Completá tu perfil o iniciá sesión para aparecer en el radar.",
              "Complete your profile or sign in to appear on the radar.",
              "Complete seu perfil ou faça login para aparecer no radar."
            )}
            className="w-full max-w-md"
            actions={
              <BrutalistButton
                variant="primary"
                size="lg"
                soundEffect="none"
                onClick={() => {
                  audioEngine.playSubBass(70);
                  openAuthModal(
                    currentUserUid && currentUserUid !== "unauthenticated"
                      ? "verify"
                      : "register"
                  );
                }}
                className="w-full min-h-[48px] !rounded-2xl text-sm font-sans font-semibold shadow-violet-soft flex items-center justify-center gap-2"
              >
                <UserPlus className="w-4 h-4 stroke-[2.25]" aria-hidden="true" />
                <span>
                  {currentUserUid && currentUserUid !== "unauthenticated"
                    ? pickLang(language, "Gestionar mi perfil", "Manage my profile", "Gerenciar meu perfil")
                    : pickLang(language, "Registrar mi perfil", "Register my profile", "Cadastrar meu perfil")}
                </span>
              </BrutalistButton>
            }
          />
        </div>
      ) : (
        /* Nivel 4b: Estado Vacío con Relajación Selectiva 1-Tap */
        <div className="flex-1 flex items-center justify-center px-3 py-6">
          <EmptyState
            icon={<Search className="w-7 h-7" aria-hidden="true" />}
            iconTone="violet"
            title={t.filters.noResultsTitle}
            description={t.filters.noResultsDesc}
            className="w-full max-w-md"
            actions={
              <BrutalistButton
                variant="primary"
                size="lg"
                soundEffect="pulse"
                onClick={handleResetAllFilters}
                className="w-full min-h-[48px] !rounded-2xl text-sm font-sans font-semibold shadow-violet-soft"
              >
                {t.filters?.resetBtn ||
                  pickLang(
                    language,
                    "Restablecer Todos los Filtros",
                    "Reset All Filters",
                    "Redefinir Todos os Filtros"
                  )}
              </BrutalistButton>
            }
          >
            <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1">
              {renderRemovableFilterPills(false)}
            </div>
          </EmptyState>
        </div>
      )}
    </div>
  );
};
