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
import { BrutalistModal } from "@/components/ui";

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
      <BrutalistModal
        isOpen={isNocheVivaModalOpen}
        onClose={closeNocheVivaModal}
        title="NOCHE VIVA"
        subtitle={
          language === "es"
            ? "Mapa de calor con k-anonimato y planes comunitarios en tiempo real."
            : "Heatmap with k-anonymity and real-time community plans."
        }
        icon={<Flame className="w-5 h-5 text-bloodNeon stroke-[2.5]" />}
        maxWidth="2xl"
        className="border-electricViolet/40 shadow-[0_0_50px_rgba(139,92,246,0.25)]"
        testId="noche-viva-modal"
        closeButtonAriaLabel="Cerrar Noche Viva"
        noBodyPadding={true}
      >
        <div className="flex flex-col">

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
          </div>
        </BrutalistModal>

      {/* Sheet para Crear Plan si está abierto */}
      {isPlanCreatorOpen && <PlanCreatorSheet />}
    </>
  );
};
