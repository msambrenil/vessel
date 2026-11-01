"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
  useRadarMatrix,
  useSettings,
} from "@/context/VesselContext";
import {
  ChevronLeft,
  RotateCcw,
  SlidersHorizontal,
  ShieldCheck,
  Ghost,
  Home,
  Flame,
  Star,
  Check,
  Sparkles,
} from "lucide-react";
import {
  BrutalistButton,
  StealthBadge,
  FilterPill,
  SubrouteGlassHeader,
  LiquidGlassSlider,
} from "@/components/ui";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import {
  ROLE_OPTIONS,
  KINK_CATALOG,
} from "@/data/kinkCatalog";
import { ENERGY_VIBE_CATALOG } from "@/data/energyCatalog";
import { SUBSTANCE_ATMOSPHERE_CATALOG } from "@/data/substanceCatalog";
import { getRoleDisplayLabel } from "@/data/roleActionCatalog";
import { getKinkLocalizedLabel } from "@/lib/kinks/kinkAdminService";
import {
  RoleType,
  EnergyVibe,
  SubstanceAtmosphere,
  BodyState,
} from "@/types/vessel";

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
        roles: exists ? prev.roles.filter((r) => r !== role) : [...prev.roles, role],
      };
    });
  };

  const toggleBodyState = (state: BodyState) => {
    audioEngine.playPulse();
    setFilters((prev) => {
      const exists = prev.bodyStates.includes(state);
      return {
        ...prev,
        bodyStates: exists
          ? prev.bodyStates.filter((s) => s !== state)
          : [...prev.bodyStates, state],
      };
    });
  };

  const toggleEnergyVibe = (vibeId: EnergyVibe) => {
    audioEngine.playPulse();
    setFilters((prev) => {
      const exists = prev.energyVibes.includes(vibeId);
      return {
        ...prev,
        energyVibes: exists
          ? prev.energyVibes.filter((v) => v !== vibeId)
          : [...prev.energyVibes, vibeId],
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

  const toggleSubstanceAtmosphere = (vibe: SubstanceAtmosphere) => {
    audioEngine.playPulse();
    setFilters((prev) => {
      const current = prev.substanceAtmospheres || [];
      const exists = current.includes(vibe);
      return {
        ...prev,
        substanceAtmospheres: exists
          ? current.filter((v) => v !== vibe)
          : [...current, vibe],
      };
    });
  };

  const activeFiltersCount =
    (filters.bodyStates.length < 3 ? 1 : 0) +
    filters.roles.length +
    (filters.minIntensity > 1 ? 1 : 0) +
    (filters.immediateHostOnly ? 1 : 0) +
    filters.selectedKinks.length +
    (filters.energyVibes?.length || 0) +
    (filters.onlyAntiGhost ? 1 : 0) +
    (filters.onlyVerified ? 1 : 0) +
    (filters.onlyMutualKinks ? 1 : 0) +
    (filters.onlyFavorites ? 1 : 0) +
    ((filters.substanceAtmospheres && filters.substanceAtmospheres.length > 0) ? 1 : 0) +
    (isOnTheClockFilterActive ? 1 : 0);

  const substanceList = Object.values(SUBSTANCE_ATMOSPHERE_CATALOG);

  return (
    <div className="w-full flex-1 flex flex-col min-h-[100dvh] bg-transparent text-glass-primary">
      {/* Header Sticky Canónico de Subruta Liquid Glass */}
      <SubrouteGlassHeader
        title={
          <div className="flex items-center gap-1.5 justify-center">
            <span>{language === "es" ? "Filtros del Radar" : "Radar Filters"}</span>
            {activeFiltersCount > 0 && (
              <StealthBadge variant="purple" size="xs">
                {activeFiltersCount}
              </StealthBadge>
            )}
          </div>
        }
        onBack={handleBack}
        backLabel={language === "es" ? "Radar" : "Radar"}
        backAriaLabel={language === "es" ? "Volver al Radar" : "Back to Radar"}
        icon={<SlidersHorizontal className="w-4 h-4 text-electricViolet-glow" />}
        rightAction={
          <BrutalistButton
            variant="ghost"
            size="compact"
            onClick={handleReset}
            aria-label={language === "es" ? "Restablecer filtros" : "Reset filters"}
            className="text-xs font-sans font-medium text-glass-secondary hover:text-glass-primary px-2.5 py-1.5 rounded-[10px] border-0 flex items-center gap-1 min-h-[44px]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{language === "es" ? "Limpiar" : "Reset"}</span>
          </BrutalistButton>
        }
      />

      {/* Cuerpo Scrollable de Secciones de Filtros */}
      <main className="flex-1 overflow-y-auto px-3.5 sm:px-6 py-4 space-y-5 custom-scrollbar pb-32 max-w-4xl mx-auto w-full">
        {/* 1. Logística Rápida & Conexión */}
        <section className="space-y-2">
          <h2 className="text-xs font-semibold font-sans tracking-[-0.01em] text-glass-secondary">
            {language === "es" ? "Logística & inmediatez" : "Logistics & availability"}
          </h2>
          <div className="flex flex-wrap gap-2">
            <FilterPill
              label={language === "es" ? "Tiene lugar ya" : "Hosts now"}
              active={Boolean(filters.immediateHostOnly)}
              onClick={() => {
                audioEngine.playPulse();
                setFilters((prev) => ({ ...prev, immediateHostOnly: !prev.immediateHostOnly }));
              }}
              icon={<Home className="w-3.5 h-3.5 text-mintNeon" />}
            />
            <FilterPill
              label={language === "es" ? "En el reloj (Ya)" : "On the clock"}
              active={Boolean(isOnTheClockFilterActive)}
              onClick={() => {
                audioEngine.playPulse();
                setIsOnTheClockFilterActive(!isOnTheClockFilterActive);
              }}
              icon={<Flame className="w-3.5 h-3.5 text-bloodNeon" />}
            />
            <FilterPill
              label={language === "es" ? "Favoritos" : "Favorites"}
              active={Boolean(filters.onlyFavorites)}
              onClick={() => {
                audioEngine.playPulse();
                setFilters((prev) => ({ ...prev, onlyFavorites: !prev.onlyFavorites }));
              }}
              icon={<Star className="w-3.5 h-3.5 text-champagneGold" />}
            />
          </div>
        </section>

        {/* 2. Confianza & Seguridad */}
        <section className="space-y-2">
          <h2 className="text-xs font-semibold font-sans tracking-[-0.01em] text-glass-secondary">
            {language === "es" ? "Confianza & seguridad" : "Trust & safety"}
          </h2>
          <div className="flex flex-wrap gap-2">
            <FilterPill
              label={language === "es" ? "Verificados 3D" : "3D Verified"}
              active={Boolean(filters.onlyVerified)}
              onClick={() => {
                audioEngine.playPulse();
                setFilters((prev) => ({ ...prev, onlyVerified: !prev.onlyVerified }));
              }}
              icon={<ShieldCheck className="w-3.5 h-3.5 text-mintNeon" />}
            />
            <FilterPill
              label={language === "es" ? "Anti-Ghost" : "Anti-Ghost"}
              active={Boolean(filters.onlyAntiGhost)}
              onClick={() => {
                audioEngine.playPulse();
                setFilters((prev) => ({ ...prev, onlyAntiGhost: !prev.onlyAntiGhost }));
              }}
              icon={<Ghost className="w-3.5 h-3.5 text-cyan-400" />}
            />
            <FilterPill
              label={language === "es" ? "Kinks mutuos" : "Mutual kinks"}
              active={Boolean(filters.onlyMutualKinks)}
              onClick={() => {
                audioEngine.playPulse();
                setFilters((prev) => ({ ...prev, onlyMutualKinks: !prev.onlyMutualKinks }));
              }}
              icon={<Sparkles className="w-3.5 h-3.5 text-electricViolet-glow" />}
            />
          </div>
        </section>

        {/* 3. Roles Sexuales */}
        <section className="space-y-2">
          <h2 className="text-xs font-semibold font-sans tracking-[-0.01em] text-glass-secondary">
            {language === "es" ? "Roles sexuales" : "Sexual roles"}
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
                  onClick={() => toggleRole(roleKey)}
                />
              );
            })}
          </div>
        </section>

        {/* 4. Estados Corporales */}
        <section className="space-y-2">
          <h2 className="text-xs font-semibold font-sans tracking-[-0.01em] text-glass-secondary">
            {language === "es" ? "Estado corporal" : "Body state"}
          </h2>
          <div className="flex flex-wrap gap-2">
            <FilterPill
              label={language === "es" ? "Abierto • Disponible" : "Open • Available"}
              active={filters.bodyStates.includes("open")}
              onClick={() => toggleBodyState("open")}
            />
            <FilterPill
              label={language === "es" ? "Ocupado • Con alguien" : "Occupied"}
              active={filters.bodyStates.includes("occupied")}
              onClick={() => toggleBodyState("occupied")}
            />
            <FilterPill
              label={language === "es" ? "Dormido • En pausa" : "Dormant"}
              active={filters.bodyStates.includes("dormant")}
              onClick={() => toggleBodyState("dormant")}
            />
          </div>
        </section>

        {/* 5. Intensidad Táctica */}
        <section className="space-y-1.5">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold font-sans tracking-[-0.01em] text-glass-secondary">
              {language === "es" ? "Intensidad mínima" : "Min intensity"}
            </h2>
            <span className="text-xs font-mono font-bold text-electricViolet-glow">
              {filters.minIntensity} / 5
            </span>
          </div>
          <LiquidGlassSlider
            min={1}
            max={5}
            step={1}
            showStepTicks
            value={filters.minIntensity}
            onChange={(val) => {
              setFilters((prev) => ({ ...prev, minIntensity: val }));
            }}
            aria-label="Intensidad mínima del radar"
          />
        </section>

        {/* 6. Atmósferas de Sustancias & Reducción de Daños */}
        <section className="space-y-2">
          <h2 className="text-xs font-semibold font-sans tracking-[-0.01em] text-glass-secondary">
            {language === "es" ? "Sustancias & atmósfera" : "Substances & vibes"}
          </h2>
          <div className="flex flex-wrap gap-2">
            {substanceList.map((sub) => {
              const active = (filters.substanceAtmospheres || []).includes(sub.id);
              return (
                <FilterPill
                  key={sub.id}
                  label={sub.title[language === "es" ? "es" : "en"]}
                  active={active}
                  onClick={() => toggleSubstanceAtmosphere(sub.id)}
                />
              );
            })}
          </div>
        </section>

        {/* 7. Vibra de Energía */}
        <section className="space-y-2">
          <h2 className="text-xs font-semibold font-sans tracking-[-0.01em] text-glass-secondary">
            {language === "es" ? "Vibra de energía" : "Energy vibe"}
          </h2>
          <div className="flex flex-wrap gap-2">
            {ENERGY_VIBE_CATALOG.map((v) => {
              const active = (filters.energyVibes || []).includes(v.id);
              return (
                <FilterPill
                  key={v.id}
                  label={v.label}
                  active={active}
                  onClick={() => toggleEnergyVibe(v.id)}
                />
              );
            })}
          </div>
        </section>

        {/* 8. Kinks & Prácticas Especiales */}
        <section className="space-y-2">
          <h2 className="text-xs font-semibold font-sans tracking-[-0.01em] text-glass-secondary">
            {language === "es" ? "Kinks & prácticas" : "Kinks & practices"}
          </h2>
          <div className="flex flex-wrap gap-1.5 max-h-56 overflow-y-auto custom-scrollbar p-1">
            {KINK_CATALOG.map((k) => {
              const active = filters.selectedKinks.includes(k.id);
              return (
                <FilterPill
                  key={k.id}
                  label={getKinkLocalizedLabel(k.id, t, k.label)}
                  active={active}
                  onClick={() => toggleKink(k.id)}
                />
              );
            })}
          </div>
        </section>
      </main>

      {/* Footer Sticky Liquid Glass con Botón Aplicar */}
      <footer className="fixed bottom-0 left-0 right-0 z-40 liquid-glass-sticky-bar border-0 p-3.5 pb-[max(env(safe-area-inset-bottom,0px),1rem)] shadow-card-elevation">
        <div className="w-full max-w-4xl mx-auto flex items-center gap-3">
          <BrutalistButton
            variant="primary"
            size="lg"
            onClick={handleBack}
            className="w-full min-h-[50px] font-sans font-bold text-sm tracking-[-0.01em] shadow-violet-glow flex items-center justify-center gap-2"
          >
            <Check className="w-4 h-4 stroke-[2.5]" />
            <span>
              {language === "es"
                ? `Aplicar filtros (${filteredProfiles.length} perfiles)`
                : `Apply filters (${filteredProfiles.length} profiles)`}
            </span>
          </BrutalistButton>
        </div>
      </footer>
    </div>
  );
}
