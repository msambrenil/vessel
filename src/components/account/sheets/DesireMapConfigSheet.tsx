"use client";

import React, { useState } from "react";
import { useResonance } from "@/context/VesselContext";
import { DESIRE_CATALOG } from "@/lib/resonance/resonanceService";
import { DesirePreference } from "@/types/vessel";
import { BrutalistModal } from "@/components/ui/BrutalistModal";
import { BrutalistButton } from "@/components/ui/BrutalistButton";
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
          <BrutalistButton
            variant="primary"
            size="default"
            onClick={closeDesireMap}
            className="rounded-[14px]"
          >
            Listo
          </BrutalistButton>
        </div>
      }
    >
      <div className="flex flex-col space-y-3">
        {/* Banner de Privacidad Ciega */}
        <div className="px-4 py-2.5 bg-electricViolet/10 border-0 rounded-[14px] flex items-center gap-2 text-[11px] font-mono text-neutral-300 shrink-0">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>
            Nadie ve tu catálogo completo. Solo se revelan coincidencias donde ambos marcaron Sí o Puede ser.
          </span>
        </div>

        {/* Selector de Categorías Horizontal con botón de reset */}
        <div className="p-3 border-0 flex items-center justify-between gap-2 overflow-x-auto custom-scrollbar bg-obsidian-deep shrink-0">
          <div className="flex items-center gap-1.5 min-w-0">
            {categories.map((cat) => (
              <BrutalistButton
                key={cat.id}
                variant={activeCategory === cat.id ? "primary" : "secondary"}
                size="compact"
                onClick={() => setActiveCategory(cat.id)}
                className="rounded-[14px]"
              >
                {cat.label}
              </BrutalistButton>
            ))}
          </div>
          <BrutalistButton
            variant="ghost"
            size="compact-icon"
            onClick={resetDesireMap}
            title="Restablecer mapa de deseo"
            aria-label="Restablecer mapa de deseo"
            className="rounded-[14px]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </BrutalistButton>
        </div>

        {/* Lista de Items con Selector de 3 Estados */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-5 space-y-3 custom-scrollbar">
          {filteredItems.map((item) => {
            const currentPref: DesirePreference = myDesireMap.items[item.id] || "maybe";

            return (
              <div
                key={item.id}
                className="p-3.5 rounded-[20px] satin-surface-card border-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm"
              >
                <div className="min-w-0">
                  <h4 className="text-sm font-bold font-mono text-glass-primary">
                    {item.label}
                  </h4>
                  <p className="text-xs font-mono text-glass-muted mt-0.5">
                    {item.description}
                  </p>
                </div>

                {/* Switcher Táctico 3 Estados */}
                <div className="flex items-center gap-1 satin-well-input p-1 rounded-[14px] border-0 shrink-0 self-start sm:self-auto">
                  {/* SÍ */}
                  <BrutalistButton
                    variant={currentPref === "yes" ? "mint" : "ghost"}
                    size="compact"
                    onClick={() => updateDesirePreference(item.id, "yes")}
                    className="rounded-[10px]"
                    title="Re va / Me copa"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Sí</span>
                  </BrutalistButton>

                  {/* PUEDE SER */}
                  <BrutalistButton
                    variant={currentPref === "maybe" ? "primary" : "ghost"}
                    size="compact"
                    onClick={() => updateDesirePreference(item.id, "maybe")}
                    className="rounded-[10px]"
                    title="Charlable / Depende la vibra"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>Quizás</span>
                  </BrutalistButton>

                  {/* NO */}
                  <BrutalistButton
                    variant={currentPref === "no" ? "danger" : "ghost"}
                    size="compact"
                    onClick={() => updateDesirePreference(item.id, "no")}
                    className="rounded-[10px]"
                    title="Límite / Paso"
                  >
                    <Ban className="w-3.5 h-3.5" />
                    <span>No</span>
                  </BrutalistButton>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </BrutalistModal>
  );
};
