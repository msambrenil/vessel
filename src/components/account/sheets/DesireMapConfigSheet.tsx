"use client";

import React, { useState } from "react";
import { useResonance } from "@/context/VesselContext";
import { DESIRE_CATALOG, DesireCatalogItem } from "@/lib/resonance/resonanceService";
import { DesirePreference } from "@/types/vessel";
import {
  Sparkles,
  ShieldCheck,
  Check,
  HelpCircle,
  Ban,
  X,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";

export const DesireMapConfigSheet: React.FC = () => {
  const {
    myDesireMap,
    updateDesirePreference,
    resetDesireMap,
    isDesireMapOpen,
    closeDesireMap,
  } = useResonance();

  const [activeCategory, setActiveCategory] = useState<
    "all" | "dynamics" | "kinks" | "health" | "substances"
  >("all");

  if (!isDesireMapOpen) return null;

  const categories: { id: "all" | "dynamics" | "kinks" | "health" | "substances"; label: string }[] = [
    { id: "all", label: "Todos" },
    { id: "dynamics", label: "Dinámicas" },
    { id: "kinks", label: "Kinks" },
    { id: "health", label: "Salud" },
    { id: "substances", label: "Vibra" },
  ];

  const filteredItems =
    activeCategory === "all"
      ? DESIRE_CATALOG
      : DESIRE_CATALOG.filter((item) => item.category === activeCategory);

  const totalYes = Object.values(myDesireMap.items || {}).filter((v) => v === "yes").length;
  const totalMaybe = Object.values(myDesireMap.items || {}).filter((v) => v === "maybe").length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-xl max-h-[92vh] flex flex-col rounded-3xl bg-obsidian-surface border border-electricViolet/40 shadow-[0_0_45px_rgba(168,85,247,0.2)] overflow-hidden">
        {/* Cabecera Brutalista */}
        <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-obsidian-deep via-electricViolet/20 to-obsidian-deep">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-electricViolet/20 border border-electricViolet/50 flex items-center justify-center text-electricViolet-glow">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-black uppercase tracking-widest text-electricViolet-glow">
                  MAPA DE DESEO // RESONANCIA CIEGA
                </span>
              </div>
              <p className="text-[11px] font-mono text-neutral-400">
                {totalYes} Sí • {totalMaybe} Puede ser • 100% Privado
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={resetDesireMap}
              className="p-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 text-neutral-400 hover:text-white transition-colors"
              title="Restablecer mapa de deseo"
              aria-label="Restablecer mapa de deseo"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={closeDesireMap}
              className="p-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 text-neutral-400 hover:text-white transition-colors"
              aria-label="Cerrar modal de mapa de deseo"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Banner de Privacidad Ciega */}
        <div className="px-4 py-2.5 bg-electricViolet/10 border-b border-electricViolet/20 flex items-center gap-2 text-[11px] font-mono text-neutral-300">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>
            Nadie ve tu catálogo completo. Solo se revelan coincidencias donde ambos marcaron Sí o Puede ser.
          </span>
        </div>

        {/* Selector de Categorías Horizontal */}
        <div className="p-3 border-b border-white/10 flex items-center gap-1.5 overflow-x-auto custom-scrollbar bg-obsidian-deep">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all shrink-0 cursor-pointer ${
                activeCategory === cat.id
                  ? "bg-electricViolet text-white shadow-violet-soft"
                  : "bg-white/5 text-neutral-400 hover:text-white border border-white/5"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Lista de Items con Selector de 3 Estados */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 custom-scrollbar">
          {filteredItems.map((item) => {
            const currentPref: DesirePreference = myDesireMap.items[item.id] || "maybe";

            return (
              <div
                key={item.id}
                className="p-3.5 rounded-2xl bg-obsidian-deep/70 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-white/20 transition-colors"
              >
                <div className="min-w-0">
                  <h4 className="text-sm font-bold font-mono text-white">
                    {item.label}
                  </h4>
                  <p className="text-xs font-mono text-neutral-400 mt-0.5">
                    {item.description}
                  </p>
                </div>

                {/* Switcher Táctico 3 Estados */}
                <div className="flex items-center gap-1 bg-black/60 p-1 rounded-xl border border-white/10 shrink-0 self-start sm:self-auto">
                  {/* SÍ */}
                  <button
                    type="button"
                    onClick={() => updateDesirePreference(item.id, "yes")}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold flex items-center gap-1 transition-all ${
                      currentPref === "yes"
                        ? "bg-emerald-500 text-black shadow-sm"
                        : "text-neutral-400 hover:text-white"
                    }`}
                    title="Sí, me copa"
                  >
                    <Check className="w-3 h-3 stroke-[3]" />
                    <span>Sí</span>
                  </button>

                  {/* PUEDE SER */}
                  <button
                    type="button"
                    onClick={() => updateDesirePreference(item.id, "maybe")}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold flex items-center gap-1 transition-all ${
                      currentPref === "maybe"
                        ? "bg-amber-400 text-black shadow-sm"
                        : "text-neutral-400 hover:text-white"
                    }`}
                    title="Puede ser / Con onda"
                  >
                    <HelpCircle className="w-3 h-3" />
                    <span>Onda</span>
                  </button>

                  {/* LÍMITE / NO */}
                  <button
                    type="button"
                    onClick={() => updateDesirePreference(item.id, "no")}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold flex items-center gap-1 transition-all ${
                      currentPref === "no"
                        ? "bg-bloodNeon text-white shadow-sm"
                        : "text-neutral-400 hover:text-white"
                    }`}
                    title="Límite / Paso"
                  >
                    <Ban className="w-3 h-3" />
                    <span>No</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="p-3.5 border-t border-white/10 bg-obsidian-deep flex items-center justify-between">
          <span className="text-[11px] font-mono text-neutral-400">
            Cambios guardados automáticamente
          </span>
          <button
            type="button"
            onClick={closeDesireMap}
            className="px-4 py-2 rounded-xl bg-electricViolet text-white font-mono font-bold text-xs shadow-violet-soft hover:bg-electricViolet-hover transition-all"
          >
            Listo
          </button>
        </div>
      </div>
    </div>
  );
};
