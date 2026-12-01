"use client";

import React from "react";
import { useRouter } from "@/lib/navigation/router";
import { useRadarMatrix, useSettings } from "@/context/VesselContext";
import {
  RotateCcw,
  SlidersHorizontal,
  ShieldCheck,
  Home,
  Flame,
  Star,
  Check,
  Sparkles,
} from "lucide-react";
import {
  BrutalistButton,
  TacticalBadge,
  FilterPill,
  SubrouteGlassHeader,
  TacticalSearchInput,
  StealthCard,
  ScrollEdgeGlassMask,
} from "@/components/ui";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import { pickLang } from "@/lib/i18n/localize";
import { countActiveRadarFilters } from "@/lib/radar/radarFilters";
import { ROLE_OPTIONS, KINK_CATALOG } from "@/data/kinkCatalog";
import { getRoleDisplayLabel } from "@/data/roleActionCatalog";
import { getKinkLocalizedLabel } from "@/lib/kinks/kinkAdminService";
import { RoleType } from "@/types/vessel";

export default function RadarFiltersPage() {
  const router = useRouter();
  const {
    filters,
    setFilters,
    resetFilters,
    filteredProfiles,
    isOnTheClockFilterActive,
    setIsOnTheClockFilterActive,
  } = useRadarMatrix();
  const { language, t } = useSettings();

  const handleBack = () => {
    safeStartViewTransition(() => {
      router.push("/radar");
    });
  };

  const handleReset = () => {
    audioEngine.playPulse();
    resetFilters();
    setIsOnTheClockFilterActive(false);
  };

  const toggleRole = (role: RoleType) => {
    audioEngine.playPulse();
    setFilters((prev) => {
      const exists = prev.roles.includes(role);
      return {
        ...prev,
        roles: exists
          ? prev.roles.filter((r) => r !== role)
          : [...prev.roles, role],
      };
    });
  };

  const toggleKink = (kinkId: string) => {
    audioEngine.playPulse();
    setFilters((prev) => {
      const exists = prev.selectedKinks.includes(kinkId);
      return {
        ...prev,
        selectedKinks: exists
          ? prev.selectedKinks.filter((k) => k !== kinkId)
          : [...prev.selectedKinks, kinkId],
      };
    });
  };

  const activeFiltersCount = React.useMemo(
    () => countActiveRadarFilters(filters, isOnTheClockFilterActive),
    [filters, isOnTheClockFilterActive]
  );

  return (
    <div className="w-full flex-1 flex flex-col min-h-[100dvh] bg-transparent text-glass-primary">
      <SubrouteGlassHeader
        title={
          <div className="flex items-center gap-1.5 justify-center">
            <span>
              {pickLang(
                language,
                "Filtros del Radar",
                "Radar Filters",
                "Filtros do Radar"
              )}
            </span>
            {activeFiltersCount > 0 && (
              <TacticalBadge variant="violet" size="xs">
                {activeFiltersCount}
              </TacticalBadge>
            )}
          </div>
        }
        onBack={handleBack}
        backLabel="Radar"
        backAriaLabel={pickLang(
          language,
          "Volver al Radar",
          "Back to Radar",
          "Voltar ao Radar"
        )}
        closeAriaLabel={pickLang(
          language,
          "Cerrar Filtros",
          "Close Filters",
          "Fechar Filtros"
        )}
        icon={
          <SlidersHorizontal className="w-4 h-4 text-[var(--vessel-accent-ink)]" />
        }
        rightAction={
          <BrutalistButton
            variant="ghost"
            size="compact"
            onClick={handleReset}
            aria-label={pickLang(
              language,
              "Restablecer filtros",
              "Reset filters",
              "Limpar filtros"
            )}
            className="text-xs font-sans font-medium text-glass-secondary hover:text-glass-primary px-2.5 py-1.5 rounded-[10px] border-0 flex items-center gap-1 min-h-[44px]"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">
              {pickLang(language, "Limpiar", "Reset", "Limpar")}
            </span>
          </BrutalistButton>
        }
      />

      <main className="flex-1 px-3.5 sm:px-6 lg:px-8 py-4 space-y-4 pb-44 lg:pb-28 max-w-[2200px] mx-auto w-full">
        {/* Bloque 1: Búsqueda rápida */}
        <section
          aria-label={pickLang(
            language,
            "Búsqueda rápida",
            "Quick search",
            "Busca rápida"
          )}
        >
          <TacticalSearchInput
            value={filters.searchQuery || ""}
            onChange={(val) =>
              setFilters((prev) => ({ ...prev, searchQuery: val }))
            }
            onClear={() =>
              setFilters((prev) => ({ ...prev, searchQuery: "" }))
            }
            placeholder={pickLang(
              language,
              "Buscar por alias, barrio o gusto...",
              "Search by codename, area, or vibe...",
              "Buscar por apelido, bairro ou fetiche..."
            )}
            testId="people-search-input"
          />
        </section>

        {/* Bloque 2: Disponibilidad & Logística */}
        <StealthCard
          tone="card"
          padding="md"
          radius="lg"
          elevated={false}
          className="space-y-3"
        >
          <h2 className="text-xs font-semibold font-sans tracking-[-0.01em] text-glass-secondary">
            {pickLang(
              language,
              "Disponibilidad & logística",
              "Availability & logistics",
              "Disponibilidade & local"
            )}
          </h2>
          <div className="flex flex-wrap gap-2">
            <FilterPill
              label={pickLang(
                language,
                "Tiene lugar ya",
                "Hosts now",
                "Tem local agora"
              )}
              active={Boolean(filters.immediateHostOnly)}
              variant="emerald"
              onClick={() => {
                audioEngine.playPulse();
                setFilters((prev) => ({
                  ...prev,
                  immediateHostOnly: !prev.immediateHostOnly,
                }));
              }}
              icon={<Home className="w-3.5 h-3.5" />}
            />
            <FilterPill
              label={pickLang(
                language,
                "Disponible ya (Pinta ya)",
                "Available now",
                "Rola agora"
              )}
              active={Boolean(isOnTheClockFilterActive)}
              variant="violet"
              onClick={() => {
                audioEngine.playPulse();
                setIsOnTheClockFilterActive(!isOnTheClockFilterActive);
              }}
              icon={<Flame className="w-3.5 h-3.5" />}
            />
            <FilterPill
              label={pickLang(language, "Favoritos", "Favorites", "Favoritos")}
              active={Boolean(filters.onlyFavorites)}
              variant="amber"
              onClick={() => {
                audioEngine.playPulse();
                setFilters((prev) => ({
                  ...prev,
                  onlyFavorites: !prev.onlyFavorites,
                }));
              }}
              icon={<Star className="w-3.5 h-3.5" />}
            />
          </div>
        </StealthCard>

        {/* Bloque 3: Confianza, Roles & Morbos */}
        <StealthCard
          tone="card"
          padding="md"
          radius="lg"
          elevated={false}
          className="space-y-4"
        >
          <div className="space-y-2">
            <h2 className="text-xs font-semibold font-sans tracking-[-0.01em] text-glass-secondary">
              {pickLang(
                language,
                "Confianza & afinidad",
                "Trust & affinity",
                "Confiança & afinidade"
              )}
            </h2>
            <div className="flex flex-wrap gap-2">
              <FilterPill
                label={pickLang(
                  language,
                  "Verificados 3D",
                  "3D Verified",
                  "Verificados 3D"
                )}
                active={Boolean(filters.onlyVerified)}
                variant="cyan"
                onClick={() => {
                  audioEngine.playPulse();
                  setFilters((prev) => ({
                    ...prev,
                    onlyVerified: !prev.onlyVerified,
                  }));
                }}
                icon={<ShieldCheck className="w-3.5 h-3.5" />}
              />
              <FilterPill
                label={pickLang(
                  language,
                  "Morbos mutuos",
                  "Mutual kinks",
                  "Fetiches em comum"
                )}
                active={Boolean(filters.onlyMutualKinks)}
                variant="blood"
                onClick={() => {
                  audioEngine.playPulse();
                  setFilters((prev) => ({
                    ...prev,
                    onlyMutualKinks: !prev.onlyMutualKinks,
                  }));
                }}
                icon={<Sparkles className="w-3.5 h-3.5" />}
              />
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-glass-rim/35">
            <h2 className="text-xs font-semibold font-sans tracking-[-0.01em] text-glass-secondary">
              {pickLang(language, "Roles sexuales", "Sexual roles", "Papéis")}
            </h2>
            <div className="flex flex-wrap gap-2">
              {ROLE_OPTIONS.map((opt) => {
                const roleKey = opt as RoleType;
                const active = filters.roles.includes(roleKey);
                return (
                  <FilterPill
                    key={opt}
                    label={getRoleDisplayLabel(roleKey, language)}
                    active={active}
                    variant="violet"
                    onClick={() => toggleRole(roleKey)}
                  />
                );
              })}
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-glass-rim/35">
            <h2 className="text-xs font-semibold font-sans tracking-[-0.01em] text-glass-secondary">
              {pickLang(
                language,
                "Morbos & prácticas",
                "Kinks & practices",
                "Fetiches & práticas"
              )}
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {KINK_CATALOG.map((k) => {
                const active = filters.selectedKinks.includes(k.id);
                return (
                  <FilterPill
                    key={k.id}
                    label={getKinkLocalizedLabel(k.id, t, k.label)}
                    active={active}
                    variant="violet"
                    onClick={() => toggleKink(k.id)}
                  />
                );
              })}
            </div>
          </div>
        </StealthCard>
      </main>

      <ScrollEdgeGlassMask
        edge="bottom"
        intensity="soft"
        heightClassName="h-14"
        className="fixed bottom-[calc(var(--vessel-dock-offset,0px)+4.5rem)] lg:bottom-16 inset-x-0 z-20"
      />

      <footer className="fixed bottom-[var(--vessel-dock-offset,0px)] left-0 right-0 lg:left-[108px] xl:left-[216px] lg:bottom-0 z-30 liquid-glass-sticky-bar border-0 p-3.5 lg:pb-[max(env(safe-area-inset-bottom,0px),1rem)] shadow-card-elevation">
        <div className="w-full max-w-[2200px] lg:px-4 mx-auto flex items-center gap-3">
          <BrutalistButton
            variant="primary"
            size="lg"
            onClick={handleBack}
            className="w-full min-h-[50px] font-sans font-bold text-sm tracking-[-0.01em] shadow-violet-glow flex items-center justify-center gap-2"
          >
            <Check className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
            <span className="tabular-nums">
              {pickLang(
                language,
                `Aplicar filtros (${filteredProfiles.length} perfiles)`,
                `Apply filters (${filteredProfiles.length} profiles)`,
                `Aplicar filtros (${filteredProfiles.length} perfis)`
              )}
            </span>
          </BrutalistButton>
        </div>
      </footer>
    </div>
  );
}
