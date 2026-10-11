"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Flame, Users, Building2, MapPin } from "lucide-react";
import { useNocheViva } from "@/context/domains/NocheVivaContext";
import { useLogistics } from "@/context/domains/LogisticsContext";
import { useSettings } from "@/context/domains/SettingsContext";
import { CityPulseHeatMap } from "./CityPulseHeatMap";
import { UserPlansFeed } from "./UserPlansFeed";
import { PlanCreatorSheet } from "./PlanCreatorSheet";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";

export const NocheVivaModal: React.FC = () => {
  const {
    isNocheVivaModalOpen,
    closeNocheVivaModal,
    isOrganizerEventsEnabled,
    isPlanCreatorOpen,
  } = useNocheViva();

  const { nightlifeEvents } = useLogistics();
  const { language } = useSettings();

  const [activeTab, setActiveTab] = useState<"heat" | "plans" | "venues">("heat");

  if (!isNocheVivaModalOpen) return null;

  return (
    <>
      <AnimatePresence>
        <div
          data-testid="noche-viva-modal"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/85 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            transition={{ type: "spring", damping: 25, stiffness: 280 }}
            className="relative w-full max-w-2xl bg-obsidian-surface border border-electricViolet/40 sm:rounded-3xl rounded-t-3xl shadow-[0_0_50px_rgba(139,92,246,0.25)] flex flex-col max-h-[92vh] overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-white/10 bg-gradient-to-r from-purple-950/40 via-obsidian-deep to-obsidian-surface shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-bloodNeon/20 border border-bloodNeon/50 flex items-center justify-center text-bloodNeon">
                  <Flame className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <h2 className="text-base font-mono font-black uppercase tracking-wider text-white flex items-center gap-2">
                    <span>NOCHE VIVA</span>
                    <span className="text-[10px] font-sans px-2 py-0.5 rounded-full bg-bloodNeon/20 text-red-300 border border-bloodNeon/40">
                      Pulso Colectivo
                    </span>
                  </h2>
                  <p className="text-[11px] text-neutral-400 font-sans">
                    {language === "es"
                      ? "Mapa de calor con k-anonimato y planes comunitarios en tiempo real."
                      : "Heatmap with k-anonymity and real-time community plans."}
                  </p>
                </div>
              </div>

              <button
                onClick={closeNocheVivaModal}
                aria-label="Cerrar Noche Viva"
                className="w-8 h-8 rounded-full bg-neutral-900 border border-white/10 flex items-center justify-center text-neutral-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Pestañas de Navegación */}
            <div className="flex items-center gap-1 p-2 bg-black/40 border-b border-white/5 shrink-0 overflow-x-auto no-scrollbar">
              <button
                type="button"
                onClick={() => {
                  audioEngine.playSubBass(50, 0.15);
                  setActiveTab("heat");
                }}
                className={`flex-1 py-2 px-3 rounded-xl font-mono text-[11px] font-bold transition-all flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  activeTab === "heat"
                    ? "bg-bloodNeon/20 border border-bloodNeon/60 text-red-300 shadow-sm"
                    : "text-neutral-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <Flame className="w-3.5 h-3.5" />
                <span>PULSO BARRIAL</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  audioEngine.playSubBass(50, 0.15);
                  setActiveTab("plans");
                }}
                className={`flex-1 py-2 px-3 rounded-xl font-mono text-[11px] font-bold transition-all flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  activeTab === "plans"
                    ? "bg-electricViolet/20 border border-electricViolet/60 text-electricViolet-glow shadow-sm"
                    : "text-neutral-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>PLANES ESPONTÁNEOS</span>
              </button>

              {/* Pestaña de Boliches / Organizadores (SOLO visible si el Admin habilitó el flag) */}
              {isOrganizerEventsEnabled && (
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playSubBass(50, 0.15);
                    setActiveTab("venues");
                  }}
                  className={`flex-1 py-2 px-3 rounded-xl font-mono text-[11px] font-bold transition-all flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
                    activeTab === "venues"
                      ? "bg-purple-950/60 border border-purple-500/60 text-purple-300 shadow-sm"
                      : "text-neutral-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <Building2 className="w-3.5 h-3.5" />
                  <span>BOLICHES &amp; EVENTOS</span>
                </button>
              )}
            </div>

            {/* Contenido Scrollable */}
            <div className="p-4 overflow-y-auto custom-scrollbar flex-1 text-xs">
              {activeTab === "heat" && <CityPulseHeatMap />}

              {activeTab === "plans" && <UserPlansFeed />}

              {activeTab === "venues" && isOrganizerEventsEnabled && (
                <div className="space-y-3">
                  <span className="font-mono text-[10px] uppercase text-neutral-400 block">
                    Boliches y eventos oficiales patrocinados:
                  </span>
                  {nightlifeEvents.map((ev) => (
                    <div
                      key={ev.id}
                      className="p-3.5 rounded-2xl border border-white/10 bg-black/40 flex items-center justify-between gap-3"
                    >
                      <div>
                        <span className="font-mono text-xs font-bold text-white block">
                          {ev.name}
                        </span>
                        <span className="text-[11px] text-neutral-400 font-sans">
                          📍 {ev.venueName} • {ev.neighborhood}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-purple-300 px-2 py-0.5 rounded bg-purple-950/50 border border-purple-500/30">
                        {ev.genre}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </AnimatePresence>

      {/* Sheet para Crear Plan si está abierto */}
      {isPlanCreatorOpen && <PlanCreatorSheet />}
    </>
  );
};
