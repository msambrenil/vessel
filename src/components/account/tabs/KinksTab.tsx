"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useRadarMatrix, useSettings } from "@/context/VesselContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { getActiveKinks, KINKS_UPDATED_EVENT, getKinkLocalizedLabel } from "@/lib/kinks/kinkAdminService";
import { KinkItemDefinition } from "@/data/energyCatalog";
import { pickLang } from "@/lib/i18n/translations";
import { Flame, Search, X } from "lucide-react";
import { SectionHeroHeader, BrutalistButton, BrutalistInput } from "@/components/ui";

const KINK_CATEGORIES = [
  { id: "all", label: "Todos", emoji: "⚡" },
  { id: "dynamics", label: "Dinámicas & Cruising", emoji: "😈" },
  { id: "bdsm", label: "BDSM & Poder", emoji: "⛓️" },
  { id: "sensual", label: "Sensual & Tacto", emoji: "🕯️" },
  { id: "roleplay", label: "Roleplay & Fantasías", emoji: "🎭" },
  { id: "gear", label: "Gear & Indumentaria", emoji: "🥾" },
  { id: "safety", label: "Salud & Cuidados", emoji: "🛡️" },
  { id: "bodily", label: "Corporal & Scent", emoji: "👃" },
];

export const KinksTab: React.FC = () => {
  const { myKinkMatrix, setKinkPreference } = useRadarMatrix();
  const { t, language } = useSettings();
  const [activeKinksList, setActiveKinksList] = useState<KinkItemDefinition[]>(() => getActiveKinks());
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  useEffect(() => {
    setActiveKinksList(getActiveKinks());
    const handleUpdate = () => {
      setActiveKinksList(getActiveKinks());
    };
    window.addEventListener(KINKS_UPDATED_EVENT, handleUpdate);
    return () => window.removeEventListener(KINKS_UPDATED_EVENT, handleUpdate);
  }, []);

  const activeKinksCount = Object.values(myKinkMatrix).filter(
    (v) => v !== "pass"
  ).length;

  const filteredKinks = useMemo(() => {
    return activeKinksList.filter((kink) => {
      if (selectedCategory !== "all" && kink.category !== selectedCategory) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const localized = getKinkLocalizedLabel(kink.id, t, kink.name).toLowerCase();
        const name = (kink.name || "").toLowerCase();
        const desc = (kink.description || "").toLowerCase();
        return localized.includes(q) || name.includes(q) || desc.includes(q);
      }
      return true;
    });
  }, [activeKinksList, selectedCategory, searchQuery, t]);

  return (
    <div className="space-y-4 animate-fade-in text-glass-primary">
      <div className="satin-surface-card rounded-[20px] p-4 sm:p-5 border-0 space-y-4 shadow-card-elevation relative overflow-hidden">
        <SectionHeroHeader
          title={pickLang(language, "QUÉ TE MORBOSEA 😈", "WHAT TURNS YOU ON 😈", "O QUE TE DÁ TESÃO 😈")}
          tag={pickLang(
            language,
            `${activeKinksCount} DE ${activeKinksList.length} ACTIVOS`,
            `${activeKinksCount} OF ${activeKinksList.length} ACTIVE`,
            `${activeKinksCount} DE ${activeKinksList.length} ATIVOS`
          )}
          subtitle={pickLang(
            language,
            "Tus gustos no son públicos. Solo se revelan ante coincidencia mutua de morbo.",
            "Your desires are private. Only mutual matches are ever revealed.",
            "Seus fetiches não são públicos. Só aparecem quando houver interesse mútuo."
          )}
          variant="blood"
          icon={<Flame className="w-4 h-4 fill-current text-bloodNeon-glow" />}
        />

        <div className="p-3 rounded-[14px] bg-electricViolet/10 border-0 text-glass-secondary text-xs font-sans leading-relaxed">
          {pickLang(
            language,
            <>
              🔒 <strong>Regla Cero de Discreción:</strong> Ningún usuario puede ver tus respuestas en tu perfil. Cuando chatees o abras el perfil de alguien que también marcó un morbo en <em>&quot;Me encanta&quot;</em> o <em>&quot;Curioso&quot;</em>, la app iluminará un sello de morbo mutuo 🔥.
            </>,
            <>
              🔒 <strong>Zero Discretion Rule:</strong> No user can see your answers on your profile. When chatting or viewing someone who also selected <em>&quot;Love it&quot;</em> or <em>&quot;Curious&quot;</em>, VESSEL highlights your mutual match 🔥.
            </>,
            <>
              🔒 <strong>Regra Zero de Discrição:</strong> Ninguém vê suas respostas no seu perfil. Quando conversar ou abrir o perfil de quem também marcou <em>&quot;Curto muito&quot;</em> ou <em>&quot;Curioso&quot;</em>, o app revela o match mútuo 🔥.
            </>
          )}
        </div>

        {/* Buscador & Filtros de Categorías del Catálogo Admin */}
        <div className="space-y-2.5 pt-1">
          <div className="relative">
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
                aria-label={pickLang(language, "Limpiar búsqueda", "Clear search", "Limpar busca")}
                className="!absolute right-3 top-1/2 -translate-y-1/2 !p-1 !min-h-0 !min-w-0 text-glass-secondary hover:text-glass-primary"
              >
                <X className="w-3.5 h-3.5" />
              </BrutalistButton>
            )}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none select-none">
            {KINK_CATEGORIES.map((cat) => (
              <BrutalistButton
                key={cat.id}
                type="button"
                variant={selectedCategory === cat.id ? "danger" : "ghost"}
                size="xs"
                onClick={() => {
                  setSelectedCategory(cat.id);
                  audioEngine.playPulse();
                }}
                className={`!py-1.5 !px-3 !min-h-[34px] !rounded-full text-xs font-mono font-bold whitespace-nowrap flex items-center gap-1.5 border-0 ${
                  selectedCategory === cat.id
                    ? "!bg-bloodNeon text-white shadow-blood-glow"
                    : "satin-well-input text-glass-secondary hover:text-glass-primary"
                }`}
              >
                <span>{cat.emoji}</span>
                <span>{cat.label}</span>
              </BrutalistButton>
            ))}
          </div>
        </div>

        <div className="space-y-2.5 pt-1">
          {filteredKinks.length === 0 ? (
            <div className="p-8 text-center text-xs font-mono text-glass-secondary satin-well-input rounded-[14px]">
              {pickLang(
                language,
                "No se encontraron morbos con ese filtro.",
                "No kinks found matching this filter.",
                "Nenhum fetiche encontrado com esse filtro."
              )}
            </div>
          ) : (
            filteredKinks.map((kink) => {
              const currentPref = myKinkMatrix[kink.id] || "pass";

              return (
                <div
                  key={kink.id}
                  className="p-3 sm:p-3.5 rounded-[14px] satin-surface-card border-0 hover:bg-white/10 dark:hover:bg-neutral-800/50 transition-all flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 group"
                >
                  <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
                    <div className="w-10 h-10 rounded-[10px] satin-well-input border-0 flex items-center justify-center shrink-0 text-xl group-hover:scale-105 transition-transform select-none mt-0.5 sm:mt-0">
                      {kink.emoji}
                    </div>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <h4 className="text-xs sm:text-sm font-mono font-bold text-glass-primary tracking-wide truncate">
                        {getKinkLocalizedLabel(kink.id, t, kink.name)}
                      </h4>
                      <p className="text-[11px] text-glass-secondary font-sans leading-snug line-clamp-2">
                        {kink.description}
                      </p>
                    </div>
                  </div>

                  {/* Selector Segmentado de 3 Estados con Diferenciación Semántica Total */}
                  <div className="grid grid-cols-3 items-center gap-1.5 w-full md:w-auto md:min-w-[340px] satin-well-input p-1 rounded-[14px] border border-glass-edge shrink-0 select-none shadow-inner">
                    <BrutalistButton
                      variant="surface"
                      size="sm"
                      onClick={() => {
                        audioEngine.playPulse();
                        setKinkPreference(kink.id, "love");
                      }}
                      style={
                        currentPref === "love"
                          ? { backgroundColor: "#10B981", color: "#000000" }
                          : undefined
                      }
                      className={`w-full min-w-0 py-2 px-1 sm:px-2 min-h-[40px] rounded-[10px] text-[10px] sm:text-xs font-mono font-bold transition-all cursor-pointer flex items-center justify-center gap-1 border ${
                        currentPref === "love"
                          ? "bg-emerald-500 !text-black font-black shadow-[0_0_16px_rgba(16,185,129,0.5)] border-emerald-300"
                          : "bg-emerald-950/25 text-emerald-400 border-emerald-500/20 hover:bg-emerald-900/40 hover:text-emerald-300 hover:border-emerald-500/40"
                      }`}
                    >
                      <span
                        className={`truncate ${
                          currentPref === "love" ? "!text-black font-black" : "text-emerald-300 font-semibold"
                        }`}
                      >
                        {pickLang(language, "Me encanta 🔥", "Love it 🔥", "Curto muito 🔥")}
                      </span>
                    </BrutalistButton>

                    <BrutalistButton
                      variant="surface"
                      size="sm"
                      aria-label={pickLang(language, "Curiosidad", "Curious", "Curioso")}
                      onClick={() => {
                        audioEngine.playPulse();
                        setKinkPreference(kink.id, "curious");
                      }}
                      style={
                        currentPref === "curious"
                          ? { backgroundColor: "#FBBF24", color: "#000000" }
                          : undefined
                      }
                      className={`w-full min-w-0 py-2 px-1 sm:px-2 min-h-[40px] rounded-[10px] text-[10px] sm:text-xs font-mono font-bold transition-all cursor-pointer flex items-center justify-center gap-1 border ${
                        currentPref === "curious"
                          ? "bg-amber-400 !text-black font-black shadow-[0_0_16px_rgba(245,158,11,0.5)] border-amber-200"
                          : "bg-amber-950/25 text-amber-400 border-amber-500/20 hover:bg-amber-900/40 hover:text-amber-300 hover:border-amber-500/40"
                      }`}
                    >
                      <span
                        className={`truncate ${
                          currentPref === "curious" ? "!text-black font-black" : "text-amber-300 font-semibold"
                        }`}
                      >
                        {pickLang(language, "Curioso 👀", "Curious 👀", "Curioso 👀")}
                      </span>
                    </BrutalistButton>

                    <BrutalistButton
                      variant="surface"
                      size="sm"
                      onClick={() => {
                        audioEngine.playPulse();
                        setKinkPreference(kink.id, "pass");
                      }}
                      style={
                        currentPref === "pass"
                          ? { backgroundColor: "#F43F5E", color: "#FFFFFF" }
                          : undefined
                      }
                      className={`w-full min-w-0 py-2 px-1 sm:px-2 min-h-[40px] rounded-[10px] text-[10px] sm:text-xs font-mono font-bold transition-all cursor-pointer flex items-center justify-center gap-1 border ${
                        currentPref === "pass"
                          ? "bg-bloodNeon !text-white font-black shadow-blood-glow border-bloodNeon-glow"
                          : "bg-rose-950/25 text-rose-400 border-rose-500/20 hover:bg-rose-900/40 hover:text-rose-300 hover:border-rose-500/40"
                      }`}
                    >
                      <span
                        className={`truncate ${
                          currentPref === "pass" ? "!text-white font-black" : "text-rose-300 font-semibold"
                        }`}
                      >
                        {pickLang(language, "Paso ✕", "Pass ✕", "Passo ✕")}
                      </span>
                    </BrutalistButton>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
