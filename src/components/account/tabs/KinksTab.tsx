"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useRadarMatrix, useSettings } from "@/context/VesselContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  getActiveKinks,
  KINKS_UPDATED_EVENT,
  getKinkLocalizedLabel,
} from "@/lib/kinks/kinkAdminService";
import { KinkItemDefinition } from "@/data/energyCatalog";
import { pickLang } from "@/lib/i18n/localize";
import {
  Drama,
  Eye,
  Feather,
  Flame,
  Link2,
  Lock,
  Search,
  ShieldCheck,
  Shirt,
  Sparkles,
  Wind,
  X,
} from "lucide-react";
import {
  BrutalistButton,
  BrutalistInput,
  EmptyState,
  FilterPill,
  HorizontalScrollRail,
  SectionBlockHeader,
  StealthCard,
  TacticalBadge,
} from "@/components/ui";

const KINK_CATEGORIES: {
  id: string;
  label: string;
  icon: React.ReactNode;
}[] = [
  { id: "all", label: "Todos", icon: <Sparkles className="w-3.5 h-3.5" /> },
  {
    id: "dynamics",
    label: "Dinámicas & Cruising",
    icon: <Flame className="w-3.5 h-3.5" />,
  },
  { id: "bdsm", label: "BDSM & Poder", icon: <Link2 className="w-3.5 h-3.5" /> },
  {
    id: "sensual",
    label: "Sensual & Tacto",
    icon: <Feather className="w-3.5 h-3.5" />,
  },
  {
    id: "roleplay",
    label: "Roleplay & Fantasías",
    icon: <Drama className="w-3.5 h-3.5" />,
  },
  {
    id: "gear",
    label: "Gear & Indumentaria",
    icon: <Shirt className="w-3.5 h-3.5" />,
  },
  {
    id: "safety",
    label: "Salud & Cuidados",
    icon: <ShieldCheck className="w-3.5 h-3.5" />,
  },
  {
    id: "bodily",
    label: "Corporal & Scent",
    icon: <Wind className="w-3.5 h-3.5" />,
  },
];

export const KinksTab: React.FC = () => {
  const { myKinkMatrix, setKinkPreference } = useRadarMatrix();
  const { t, language } = useSettings();
  const [activeKinksList, setActiveKinksList] = useState<KinkItemDefinition[]>(
    () => getActiveKinks()
  );
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [onlyActiveFilter, setOnlyActiveFilter] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");

  useEffect(() => {
    setActiveKinksList(getActiveKinks());
    const handleUpdate = () => {
      setActiveKinksList(getActiveKinks());
    };
    window.addEventListener(KINKS_UPDATED_EVENT, handleUpdate);
    return () => window.removeEventListener(KINKS_UPDATED_EVENT, handleUpdate);
  }, []);

  const { loveCount, curiousCount, activeKinksCount } = useMemo(() => {
    let love = 0;
    let curious = 0;
    for (const val of Object.values(myKinkMatrix)) {
      if (val === "love") love += 1;
      else if (val === "curious") curious += 1;
    }
    return {
      loveCount: love,
      curiousCount: curious,
      activeKinksCount: love + curious,
    };
  }, [myKinkMatrix]);

  const filteredKinks = useMemo(() => {
    return activeKinksList.filter((kink) => {
      if (selectedCategory !== "all" && kink.category !== selectedCategory) {
        return false;
      }
      if (onlyActiveFilter) {
        const pref = myKinkMatrix[kink.id] || "pass";
        if (pref === "pass") return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const localized = getKinkLocalizedLabel(
          kink.id,
          t,
          kink.name
        ).toLowerCase();
        const name = (kink.name || "").toLowerCase();
        const desc = (kink.description || "").toLowerCase();
        return localized.includes(q) || name.includes(q) || desc.includes(q);
      }
      return true;
    });
  }, [
    activeKinksList,
    selectedCategory,
    onlyActiveFilter,
    searchQuery,
    myKinkMatrix,
    t,
  ]);

  return (
    <div className="w-full space-y-4 animate-fade-in text-glass-primary select-none">
      {/* 1. CABECERA, PRIVACIDAD Y FILTROS */}
      <StealthCard
        as="section"
        tone="card"
        padding="md"
        radius="xl"
        className="space-y-3.5"
      >
        <SectionBlockHeader
          tone="blood"
          icon={<Flame className="w-4.5 h-4.5" />}
          title={pickLang(
            language,
            "Morbos y fetiches mutuos",
            "Kinks & mutual desires",
            "Fetiches e desejos mútuos"
          )}
          subtitle={pickLang(
            language,
            "Tus respuestas son privadas. Solo se revelan cuando hay coincidencia mutua.",
            "Your choices stay private. Only mutual matches are ever revealed.",
            "Suas escolhas ficam privadas. Só aparecem em combinações mútuas."
          )}
          actions={
            <div className="flex items-center gap-1.5 flex-wrap">
              <TacticalBadge
                variant="emerald"
                size="xs"
                className="tabular-nums"
              >
                {loveCount}{" "}
                {pickLang(language, "me encanta", "love it", "curto muito")}
              </TacticalBadge>
              <TacticalBadge
                variant="amber"
                size="xs"
                className="tabular-nums"
              >
                {curiousCount}{" "}
                {pickLang(language, "curioso", "curious", "curioso")}
              </TacticalBadge>
              <TacticalBadge
                variant="neutral"
                size="xs"
                className="tabular-nums"
              >
                {activeKinksCount} / {activeKinksList.length}
              </TacticalBadge>
            </div>
          }
        />

        {/* Nota concisa de discreción */}
        <div className="flex items-start sm:items-center gap-2.5 rounded-xl satin-well-input px-3.5 py-2.5 text-xs font-sans text-glass-secondary leading-relaxed">
          <Lock
            className="w-3.5 h-3.5 text-[var(--vessel-accent-ink)] shrink-0 mt-0.5 sm:mt-0"
            aria-hidden="true"
          />
          <span>
            {pickLang(
              language,
              "Regla Cero de Discreción: nadie puede ver tus gustos en tu perfil. Solo al coincidir con alguien en \"Me encanta\" o \"Curioso\" se desbloquea el sello mutuo.",
              "Zero Discretion Rule: no one can see your choices on your profile. Mutual matches unlock silently only when both select Love it or Curious.",
              "Regra Zero de Discrição: ninguém vê suas escolhas no perfil. Só quando os dois marcam Curto muito ou Curioso o match mútuo aparece."
            )}
          </span>
        </div>

        {/* Buscador + filtro rápido + riel de categorías */}
        <div className="border-t border-glass-rim/25 pt-3.5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
            <div className="relative flex-1 min-w-0">
              <BrutalistInput
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={pickLang(
                  language,
                  "Buscar morbo o fetiche...",
                  "Search kink or fetish...",
                  "Buscar fetiche ou desejo..."
                )}
                leftIcon={<Search className="w-4 h-4 text-glass-muted" />}
                className="w-full"
              />
              {searchQuery && (
                <BrutalistButton
                  type="button"
                  variant="ghost"
                  size="compact-icon"
                  onClick={() => setSearchQuery("")}
                  aria-label={pickLang(
                    language,
                    "Limpiar búsqueda",
                    "Clear search",
                    "Limpar busca"
                  )}
                  className="!absolute right-3 top-1/2 -translate-y-1/2 !p-1 !min-h-0 !min-w-0 text-glass-secondary hover:text-glass-primary"
                >
                  <X className="w-3.5 h-3.5" />
                </BrutalistButton>
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <FilterPill
                size="sm"
                variant="default"
                active={!onlyActiveFilter}
                onClick={() => {
                  setOnlyActiveFilter(false);
                  audioEngine.playPulse();
                }}
                label={pickLang(language, "Todos", "All", "Todos")}
                count={activeKinksList.length}
              />
              <FilterPill
                size="sm"
                variant="emerald"
                active={onlyActiveFilter}
                onClick={() => {
                  setOnlyActiveFilter(true);
                  audioEngine.playPulse();
                }}
                label={pickLang(language, "Activos", "Active", "Ativos")}
                count={activeKinksCount}
              />
            </div>
          </div>

          <HorizontalScrollRail
            ariaLabel={pickLang(
              language,
              "Categorías de morbos y fetiches",
              "Kink categories",
              "Categorias de fetiches"
            )}
            className="gap-1.5"
          >
            {KINK_CATEGORIES.map((cat) => (
              <FilterPill
                key={cat.id}
                size="sm"
                variant="blood"
                active={selectedCategory === cat.id}
                onClick={() => {
                  setSelectedCategory(cat.id);
                  audioEngine.playPulse();
                }}
                icon={cat.icon}
                label={cat.label}
              />
            ))}
          </HorizontalScrollRail>
        </div>
      </StealthCard>

      {/* 2. GRILLA MULTI-COLUMNA RESPONSIVA DE MORBOS */}
      {filteredKinks.length === 0 ? (
        <EmptyState
          icon={<Flame className="w-6 h-6" />}
          iconTone="crimson"
          title={pickLang(
            language,
            "No se encontraron morbos con ese filtro.",
            "No kinks found matching this filter.",
            "Nenhum fetiche encontrado com esse filtro."
          )}
          actions={
            (selectedCategory !== "all" || onlyActiveFilter || searchQuery) && (
              <BrutalistButton
                type="button"
                variant="secondary"
                size="compact"
                onClick={() => {
                  setSelectedCategory("all");
                  setOnlyActiveFilter(false);
                  setSearchQuery("");
                }}
              >
                {pickLang(
                  language,
                  "Ver todo el catálogo",
                  "Show all kinks",
                  "Ver todo o catálogo"
                )}
              </BrutalistButton>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-3">
          {filteredKinks.map((kink) => {
            const currentPref = myKinkMatrix[kink.id] || "pass";

            return (
              <StealthCard
                key={kink.id}
                tone="card"
                padding="sm"
                radius="xl"
                elevated={false}
                className="flex flex-col justify-between gap-3"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl satin-well-input flex items-center justify-center shrink-0 text-lg select-none">
                    {kink.emoji}
                  </div>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <h3 className="text-sm font-sans font-bold text-glass-primary leading-snug truncate">
                      {getKinkLocalizedLabel(kink.id, t, kink.name)}
                    </h3>
                    <p className="text-xs text-glass-secondary font-sans leading-snug line-clamp-2">
                      {kink.description}
                    </p>
                  </div>
                </div>

                {/* Selector Segmentado de 3 Estados */}
                <div className="grid grid-cols-3 items-center gap-1 satin-well-input p-1 rounded-xl shrink-0 select-none">
                  <BrutalistButton
                    variant="surface"
                    size="sm"
                    onClick={() => {
                      audioEngine.playPulse();
                      setKinkPreference(kink.id, "love");
                    }}
                    className={`w-full min-w-0 py-2 px-1.5 min-h-[40px] rounded-[10px] text-[11px] font-sans transition-all cursor-pointer flex items-center justify-center gap-1 border-0 ${
                      currentPref === "love"
                        ? "bg-emerald-500 !text-neutral-950 font-bold shadow-sm"
                        : "!bg-transparent text-glass-secondary hover:text-glass-primary font-medium"
                    }`}
                  >
                    <Flame className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      {pickLang(
                        language,
                        "Me encanta",
                        "Love it",
                        "Curto muito"
                      )}
                    </span>
                  </BrutalistButton>

                  <BrutalistButton
                    variant="surface"
                    size="sm"
                    aria-label={pickLang(
                      language,
                      "Curiosidad",
                      "Curious",
                      "Curioso"
                    )}
                    onClick={() => {
                      audioEngine.playPulse();
                      setKinkPreference(kink.id, "curious");
                    }}
                    className={`w-full min-w-0 py-2 px-1.5 min-h-[40px] rounded-[10px] text-[11px] font-sans transition-all cursor-pointer flex items-center justify-center gap-1 border-0 ${
                      currentPref === "curious"
                        ? "bg-amber-400 !text-neutral-950 font-bold shadow-sm"
                        : "!bg-transparent text-glass-secondary hover:text-glass-primary font-medium"
                    }`}
                  >
                    <Eye className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      {pickLang(language, "Curioso", "Curious", "Curioso")}
                    </span>
                  </BrutalistButton>

                  <BrutalistButton
                    variant="surface"
                    size="sm"
                    onClick={() => {
                      audioEngine.playPulse();
                      setKinkPreference(kink.id, "pass");
                    }}
                    className={`w-full min-w-0 py-2 px-1.5 min-h-[40px] rounded-[10px] text-[11px] font-sans transition-all cursor-pointer flex items-center justify-center gap-1 border-0 ${
                      currentPref === "pass"
                        ? "bg-bloodNeon !text-white font-bold shadow-sm"
                        : "!bg-transparent text-glass-secondary hover:text-glass-primary font-medium"
                    }`}
                  >
                    <X className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      {pickLang(language, "Paso", "Pass", "Passo")}
                    </span>
                  </BrutalistButton>
                </div>
              </StealthCard>
            );
          })}
        </div>
      )}
    </div>
  );
};
