"use client";

import React from "react";
import { useRouter } from "@/lib/navigation/router";
import { useAuth, useRadarMatrix, useSettings } from "@/context/VesselContext";
import {
  RotateCcw,
  SlidersHorizontal,
  ShieldCheck,
  Home,
  Flame,
  Star,
  Check,
  Sparkles,
  Eye,
  FolderLock,
  Bookmark,
  Trash2,
  Lock,
} from "lucide-react";
import {
  BrutalistButton,
  TacticalBadge,
  FilterPill,
  SubrouteGlassHeader,
  TacticalSearchInput,
  StealthCard,
  StealthInput,
  ScrollEdgeGlassMask,
} from "@/components/ui";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import { pickLang } from "@/lib/i18n/localize";
import { countActiveRadarFilters } from "@/lib/radar/radarFilters";
import { ROLE_OPTIONS, KINK_CATALOG } from "@/data/kinkCatalog";
import { GENDER_INTEREST_OPTIONS } from "@/data/genderCatalog";
import { getRoleDisplayLabel } from "@/data/roleActionCatalog";
import { getKinkLocalizedLabel } from "@/lib/kinks/kinkAdminService";
import { GenderInterest, RoleType } from "@/types/vessel";

export default function RadarFiltersPage() {
  const router = useRouter();
  const { myProfile } = useAuth();
  const {
    filters,
    setFilters,
    resetFilters,
    filteredProfiles,
    isOnTheClockFilterActive,
    setIsOnTheClockFilterActive,
  } = useRadarMatrix();
  const {
    language,
    t,
    isUnlimited,
    openUnlimitedModal,
    savedFilterPresets,
    saveFilterPreset,
    deleteFilterPreset,
  } = useSettings();
  const [presetName, setPresetName] = React.useState("");
  const [presetFeedback, setPresetFeedback] = React.useState<string | null>(null);

  const AGE_BRACKETS: { id: string; label: string; min: number; max: number }[] = [
    { id: "18-25", label: "18–25", min: 18, max: 25 },
    { id: "25-35", label: "25–35", min: 25, max: 35 },
    { id: "35-45", label: "35–45", min: 35, max: 45 },
    { id: "45+", label: "45+", min: 45, max: 99 },
  ];

  const toggleAgeBracket = (min: number, max: number) => {
    audioEngine.playPulse();
    setFilters((prev) => {
      const same = prev.minAge === min && prev.maxAge === max;
      return {
        ...prev,
        minAge: same ? null : min,
        maxAge: same ? null : max,
      };
    });
  };

  const handleSavePreset = (e: React.FormEvent) => {
    e.preventDefault();
    const res = saveFilterPreset(presetName, filters);
    if (!res.ok) {
      if (res.reason === "empty") {
        setPresetFeedback(
          pickLang(language, "Poné un nombre corto para el preset.", "Enter a preset name.", "Digite um nome.")
        );
      } else if (res.reason === "limit") {
        setPresetFeedback(
          pickLang(language, "Llegaste al máximo de 8 presets.", "Max 8 presets reached.", "Limite de 8 presets.")
        );
      }
      return;
    }
    setPresetFeedback(null);
    setPresetName("");
  };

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

  const activeInterests: GenderInterest[] = React.useMemo(() => {
    if (filters.genderInterests && filters.genderInterests.length > 0) {
      return filters.genderInterests;
    }
    if (myProfile?.genderInterests && myProfile.genderInterests.length > 0) {
      return myProfile.genderInterests;
    }
    return ["all"];
  }, [filters.genderInterests, myProfile?.genderInterests]);

  const toggleGenderInterest = (id: GenderInterest) => {
    audioEngine.playPulse();
    setFilters((prev) => {
      if (id === "all") {
        return { ...prev, genderInterests: ["all"] };
      }
      const current =
        prev.genderInterests && prev.genderInterests.length > 0
          ? prev.genderInterests
          : activeInterests;
      const withoutAll = current.filter((item) => item !== "all");
      const next = withoutAll.includes(id)
        ? withoutAll.filter((item) => item !== id)
        : [...withoutAll, id];
      return {
        ...prev,
        genderInterests: next.length === 0 ? ["all"] : next,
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
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xs font-semibold font-sans tracking-[-0.01em] text-glass-secondary">
                {pickLang(
                  language,
                  "Filtros quirúrgicos",
                  "Surgical filters",
                  "Filtros cirúrgicos"
                )}
              </h2>
              {!isUnlimited && (
                <TacticalBadge variant="amber" size="xs">
                  {pickLang(language, "PRO · 2 muestras gratis", "PRO · 2 free previews", "PRO · 2 prévias")}
                </TacticalBadge>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <FilterPill
                label={pickLang(
                  language,
                  "Solo foto nítida",
                  "Clear photo only",
                  "Só foto nítida"
                )}
                active={Boolean(filters.clearPhotoOnly)}
                variant="violet"
                onClick={() => {
                  audioEngine.playPulse();
                  setFilters((prev) => ({
                    ...prev,
                    clearPhotoOnly: !prev.clearPhotoOnly,
                  }));
                }}
                icon={<Eye className="w-3.5 h-3.5" />}
              />
              <FilterPill
                label={pickLang(
                  language,
                  "Con bóveda privada",
                  "Has private vault",
                  "Com cofre privado"
                )}
                active={Boolean(filters.hasPrivateVaultOnly)}
                variant="amber"
                onClick={() => {
                  audioEngine.playPulse();
                  setFilters((prev) => ({
                    ...prev,
                    hasPrivateVaultOnly: !prev.hasPrivateVaultOnly,
                  }));
                }}
                icon={<FolderLock className="w-3.5 h-3.5" />}
              />
              <FilterPill
                label={pickLang(
                  language,
                  "PrEP / Salud al día",
                  "On PrEP",
                  "Em PrEP"
                )}
                active={Boolean(filters.prepOnly)}
                variant="emerald"
                onClick={() => {
                  audioEngine.playPulse();
                  setFilters((prev) => ({
                    ...prev,
                    prepOnly: !prev.prepOnly,
                  }));
                }}
                icon={<ShieldCheck className="w-3.5 h-3.5" />}
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-[11px] font-sans text-glass-muted mr-1">
                {pickLang(language, "Edad:", "Age:", "Idade:")}
              </span>
              {AGE_BRACKETS.map((b) => {
                const isActive = filters.minAge === b.min && filters.maxAge === b.max;
                return (
                  <FilterPill
                    key={b.id}
                    size="sm"
                    label={b.label}
                    active={isActive}
                    variant="default"
                    onClick={() => toggleAgeBracket(b.min, b.max)}
                  />
                );
              })}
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
              {pickLang(language, "Intereses", "Interests", "Interesses")}
            </h2>
            <div className="flex flex-wrap gap-2">
              {GENDER_INTEREST_OPTIONS.map((opt) => {
                const isAll = activeInterests.includes("all");
                const active =
                  opt.id === "all"
                    ? isAll
                    : !isAll && activeInterests.includes(opt.id);
                return (
                  <FilterPill
                    key={opt.id}
                    label={opt.label}
                    active={active}
                    variant="amber"
                    onClick={() => toggleGenderInterest(opt.id)}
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

        {/* Bloque 4: Presets guardados (Unlimited) */}
        <StealthCard
          tone={isUnlimited ? "card" : "amber"}
          padding="md"
          radius="lg"
          elevated={false}
          className="space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-[var(--vessel-accent-ink)]" aria-hidden="true" />
              <h2 className="text-xs font-semibold font-sans tracking-[-0.01em] text-glass-primary">
                {pickLang(
                  language,
                  "Presets guardados (1 toque)",
                  "Saved filter presets",
                  "Filtros salvos (1 toque)"
                )}
              </h2>
            </div>
            <TacticalBadge variant={isUnlimited ? "violet" : "amber"} size="xs">
              {isUnlimited ? `${savedFilterPresets.length}/8` : "Unlimited"}
            </TacticalBadge>
          </div>

          {!isUnlimited ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs font-sans text-glass-secondary leading-relaxed">
                {pickLang(
                  language,
                  "Guardá combinaciones frecuentes (ej. “Viernes con lugar y foto nítida”) y aplicalas al instante con Vessel Unlimited.",
                  "Save your favorite combos and apply them in 1 tap with Vessel Unlimited.",
                  "Salve combinações favoritas e aplique com 1 toque no Vessel Unlimited."
                )}
              </p>
              <BrutalistButton
                type="button"
                variant="amber"
                size="sm"
                onClick={() => openUnlimitedModal()}
                className="shrink-0 min-h-[40px]"
              >
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {pickLang(language, "Activar Presets", "Unlock Presets", "Desbloquear")}
                </span>
              </BrutalistButton>
            </div>
          ) : (
            <div className="space-y-3">
              {savedFilterPresets.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {savedFilterPresets.map((preset) => (
                    <div
                      key={preset.id}
                      className="inline-flex items-center gap-1 rounded-full bg-electricViolet/12 px-2.5 py-1"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          audioEngine.playPulse();
                          setFilters((prev) => ({
                            ...prev,
                            ...preset.filters,
                          }));
                        }}
                        className="text-xs font-sans font-semibold text-glass-primary hover:text-[var(--vessel-accent-ink)] cursor-pointer bg-transparent border-0 min-h-[32px]"
                      >
                        {preset.name}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteFilterPreset(preset.id)}
                        aria-label={pickLang(
                          language,
                          `Eliminar preset ${preset.name}`,
                          `Delete preset ${preset.name}`,
                          `Remover preset ${preset.name}`
                        )}
                        className="text-glass-muted hover:text-bloodNeon cursor-pointer bg-transparent border-0 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <form onSubmit={handleSavePreset} className="flex flex-col sm:flex-row gap-2">
                <div className="flex-1 min-w-0">
                  <StealthInput
                    type="text"
                    value={presetName}
                    onChange={(e) => {
                      setPresetName(e.target.value);
                      if (presetFeedback) setPresetFeedback(null);
                    }}
                    placeholder={pickLang(
                      language,
                      "Ej: Viernes noche con lugar",
                      "E.g. Friday night hosts",
                      "Ex: Sexta com local"
                    )}
                    error={presetFeedback || undefined}
                  />
                </div>
                <BrutalistButton
                  type="submit"
                  variant="primary"
                  size="default"
                  disabled={!presetName.trim() || savedFilterPresets.length >= 8}
                  className="shrink-0 min-h-[44px]"
                >
                  {pickLang(language, "Guardar preset", "Save preset", "Salvar preset")}
                </BrutalistButton>
              </form>
            </div>
          )}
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
