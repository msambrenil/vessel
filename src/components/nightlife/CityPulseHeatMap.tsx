"use client";

import React from "react";
import { Flame, ShieldCheck, Zap, Moon, MapPin, Radio } from "lucide-react";
import { useNocheViva } from "@/context/domains/NocheVivaContext";
import { useSettings } from "@/context/domains/SettingsContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { VENUE_REPORT_OPTIONS } from "@/lib/nightlife/nocheVivaService";

export const CityPulseHeatMap: React.FC = () => {
  const {
    heatZones,
    selectedZoneFilter,
    setSelectedZoneFilter,
    venueReports,
    submitVenueReport,
  } = useNocheViva();
  const { language } = useSettings();

  const [lastReportedStatus, setLastReportedStatus] = React.useState<string | null>(null);

  const handleSelectZone = (neighborhoodName: string) => {
    audioEngine.playSubBass(55, 0.2);
    audioEngine.triggerTacticalPulse();
    if (selectedZoneFilter === neighborhoodName) {
      setSelectedZoneFilter(null);
    } else {
      setSelectedZoneFilter(neighborhoodName);
    }
  };

  const currentZone = selectedZoneFilter || "Palermo Soho";
  const recentReports = venueReports.filter(
    (r) => !selectedZoneFilter || r.venueOrZoneName === selectedZoneFilter
  );

  return (
    <div data-testid="city-pulse-heat-map" className="space-y-4">
      {/* Aviso de k-Anonimato pedagógico */}
      <div className="p-3 rounded-xl bg-purple-950/20 border border-electricViolet/30 flex items-start gap-2.5">
        <ShieldCheck className="w-4 h-4 text-electricViolet shrink-0 mt-0.5" />
        <div className="text-[11px] font-sans leading-relaxed text-neutral-300">
          <span className="font-bold text-white font-mono uppercase block text-[10px] tracking-wider mb-0.5">
            Blindaje de Privacidad k-Anonimato (k ≥ 6)
          </span>
          {language === "es"
            ? "Los barrios con menos de 6 señales activas se muestran en calma sin exponer conteos numéricos, protegiendo a los usuarios de deducción individual."
            : "Neighborhoods with fewer than 6 active signals appear calm without exposing counts, protecting individual privacy."}
        </div>
      </div>

      {/* Grid de Sectores Barriales */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {heatZones.map((zone) => {
          const isSelected = selectedZoneFilter === zone.neighborhoodName;
          const isBlazing = zone.intensity === "blazing";
          const isWarm = zone.intensity === "warm";
          const isCalm = zone.intensity === "calm";

          return (
            <button
              key={zone.geohash}
              type="button"
              onClick={() => handleSelectZone(zone.neighborhoodName)}
              className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between select-none ${
                isSelected
                  ? "ring-2 ring-electricViolet border-electricViolet shadow-[0_0_25px_rgba(139,92,246,0.35)]"
                  : isBlazing
                  ? "bg-gradient-to-br from-bloodNeon/20 via-obsidian-deep to-obsidian border-bloodNeon/50 hover:border-bloodNeon"
                  : isWarm
                  ? "bg-gradient-to-br from-amber-500/15 via-obsidian-deep to-obsidian border-amber-500/40 hover:border-amber-400"
                  : "bg-obsidian border-white/10 hover:border-white/20 opacity-75"
              }`}
            >
              {/* Header de la tarjeta */}
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <MapPin className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                  <span className="font-mono text-xs font-black uppercase tracking-wider text-white truncate">
                    {zone.neighborhoodName}
                  </span>
                </div>

                {/* Badge de Intensidad */}
                {isBlazing ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-bloodNeon/25 border border-bloodNeon/60 text-[10px] font-mono font-bold text-red-300 animate-pulse">
                    <Flame className="w-3 h-3 text-bloodNeon" />
                    <span>+{zone.activeSignalsCount} Señales</span>
                  </span>
                ) : isWarm ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-500/50 text-[10px] font-mono font-bold text-amber-300">
                    <Zap className="w-3 h-3 text-amber-400" />
                    <span>{zone.activeSignalsCount} Señales</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[10px] font-mono text-neutral-400">
                    <Moon className="w-3 h-3 text-neutral-400" />
                    <span>Calma (&lt;6)</span>
                  </span>
                )}
              </div>

              {/* Dominant Vibe */}
              <p className="text-[11px] font-mono text-neutral-400 line-clamp-1 mb-2">
                {zone.dominantVibe}
              </p>

              {/* Footer con filtro rápido */}
              <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[10px] font-mono text-neutral-500">
                <span>{isSelected ? "Filtro activo ✓" : "Tocar para filtrar planes"}</span>
                <span className="text-electricViolet-glow">
                  {zone.intensity === "blazing"
                    ? "ALTA CONCURRENCIA"
                    : zone.intensity === "warm"
                    ? "MEDIA"
                    : "DISCRETO"}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Crowdsourcing de Estado de Zona / Local en 1-Tap */}
      <div
        data-testid="venue-crowdsource-section"
        className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-3 mt-4"
      >
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-mono text-xs font-black uppercase tracking-wider text-white flex items-center gap-2">
              <Radio className="w-3.5 h-3.5 text-electricViolet animate-pulse" />
              <span>Reporte Táctico de Concurrencia</span>
              <span className="text-[10px] text-electricViolet-glow font-bold">
                ({currentZone})
              </span>
            </h4>
            <p className="text-[11px] text-neutral-400 font-sans mt-0.5">
              Avisá en 1 tap el estado de la noche. Reporte 100% anónimo para la comunidad.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {VENUE_REPORT_OPTIONS.map((opt) => (
            <button
              key={opt.status}
              type="button"
              onClick={() => {
                submitVenueReport(currentZone, opt.status);
                setLastReportedStatus(opt.status);
              }}
              className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer active:scale-95 group focus-visible:outline-none ${
                lastReportedStatus === opt.status
                  ? "bg-electricViolet/25 border-electricViolet text-white shadow-violet-soft"
                  : "bg-white/[0.04] hover:bg-electricViolet/20 border-white/10 hover:border-electricViolet/50"
              }`}
            >
              <div className="text-base mb-1">{opt.emoji}</div>
              <span className="font-mono text-xs font-bold text-white block group-hover:text-electricViolet-glow">
                {opt.label}
              </span>
              <span className="text-[9px] text-neutral-500 font-sans block truncate">
                {opt.description}
              </span>
            </button>
          ))}
        </div>

        {/* Resumen de reportes recientes de la zona */}
        {recentReports.length > 0 && (
          <div className="pt-2 border-t border-white/5 flex items-center gap-2 flex-wrap text-[10px] font-mono text-neutral-400">
            <span className="text-neutral-500 font-bold uppercase">Últimos reportes:</span>
            {recentReports.slice(0, 3).map((rep) => {
              const meta = VENUE_REPORT_OPTIONS.find((o) => o.status === rep.status);
              return (
                <span
                  key={rep.id}
                  className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-neutral-300"
                >
                  {meta?.emoji} {meta?.label} ({rep.venueOrZoneName})
                </span>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
