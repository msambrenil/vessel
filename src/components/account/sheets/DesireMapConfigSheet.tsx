"use client";

import React, { useState } from "react";
import { useResonance } from "@/context/VesselContext";
import { DESIRE_CATALOG } from "@/lib/resonance/resonanceService";
import { DesirePreference } from "@/types/vessel";
import { BrutalistModal } from "@/components/ui/BrutalistModal";
import {
  Sparkles,
  ShieldCheck,
  Check,
  HelpCircle,
  Ban,
  RotateCcw,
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
    <BrutalistModal
      isOpen={isDesireMapOpen}
      onClose={closeDesireMap}
      title="MAPA DE DESEO // RESONANCIA CIEGA"
      subtitle={`${totalYes} Sí • ${totalMaybe} Puede ser • 100% Privado`}
      icon={<Sparkles className="w-5 h-5 text-electricViolet-glow" />}
      maxWidth="xl"
      footer={
        <div className="flex items-center justify-between w-full">
          <span className="text-[11px] font-mono text-neutral-400">
            Cambios guardados al instante
          </span>
          <button
            type="button"
            onClick={closeDesireMap}
            className="px-5 py-2.5 rounded-xl bg-electricViolet text-white font-mono font-bold text-xs shadow-violet-soft hover:bg-electricViolet-hover transition-all min-h-[44px] cursor-pointer"
          >
            Listo
          </button>
        </div>
      }
    >
      <div className="flex flex-col space-y-3">
        {/* Banner de Privacidad Ciega */}
        <div className="px-4 py-2.5 bg-electricViolet/10 border-b border-electricViolet/20 flex items-center gap-2 text-[11px] font-mono text-neutral-300 shrink-0">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>
            Nadie ve tu catálogo completo. Solo se revelan coincidencias donde ambos marcaron Sí o Puede ser.
          </span>
        </div>

        {/* Selector de Categorías Horizontal con botón de reset */}
        <div className="p-3 border-b border-white/10 flex items-center justify-between gap-2 overflow-x-auto custom-scrollbar bg-obsidian-deep shrink-0">
          <div className="flex items-center gap-1.5 min-w-0">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all shrink-0 cursor-pointer min-h-[36px] ${
                  activeCategory === cat.id
                    ? "bg-electricViolet text-white shadow-violet-soft"
                    : "bg-white/5 text-neutral-400 hover:text-white border border-white/5"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={resetDesireMap}
            className="p-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-neutral-400 hover:text-white transition-colors shrink-0 cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center"
            title="Restablecer mapa de deseo"
            aria-label="Restablecer mapa de deseo"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Lista de Items con Selector de 3 Estados */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-5 space-y-3 custom-scrollbar">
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
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold flex items-center gap-1 transition-all min-h-[36px] cursor-pointer ${
                      currentPref === "yes"
                        ? "bg-emerald-600 text-white shadow-sm"
                        : "text-neutral-400 hover:text-white"
                    }`}
                    title="Re va / Me copa"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Sí</span>
                  </button>

                  {/* PUEDE SER */}
                  <button
                    type="button"
                    onClick={() => updateDesirePreference(item.id, "maybe")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold flex items-center gap-1 transition-all min-h-[36px] cursor-pointer ${
                      currentPref === "maybe"
                        ? "bg-purple-600 text-white shadow-sm"
                        : "text-neutral-400 hover:text-white"
                    }`}
                    title="Charlable / Depende la vibra"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>Quizás</span>
                  </button>

                  {/* NO */}
                  <button
                    type="button"
                    onClick={() => updateDesirePreference(item.id, "no")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold flex items-center gap-1 transition-all min-h-[36px] cursor-pointer ${
                      currentPref === "no"
                        ? "bg-bloodNeon text-white shadow-sm"
                        : "text-neutral-400 hover:text-white"
                    }`}
                    title="Límite / Paso"
                  >
                    <Ban className="w-3.5 h-3.5" />
                    <span>No</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </BrutalistModal>
  );
};
