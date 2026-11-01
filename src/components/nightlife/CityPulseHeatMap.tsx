"use client";

import React from "react";
import { Flame, ShieldCheck, Zap, Moon, MapPin, Radio } from "lucide-react";
import { useNocheViva } from "@/context/domains/NocheVivaContext";
import { useSettings } from "@/context/domains/SettingsContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { VENUE_REPORT_OPTIONS } from "@/lib/nightlife/nocheVivaService";
import { StealthCard, StealthBadge } from "@/components/ui";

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
      {/* k-Anonymity Privacy Shield Notice */}
      <StealthCard
        tone="violet"
        padding="sm"
        radius="md"
        elevated={false}
        className="flex items-start gap-2.5"
      >
        <ShieldCheck className="w-4 h-4 text-electricViolet-glow shrink-0 mt-0.5" aria-hidden="true" />
        <div className="text-xs font-sans leading-relaxed text-glass-secondary">
          <span className="font-bold text-glass-primary font-sans block text-xs tracking-[-0.01em] mb-0.5">
            Blindaje de Privacidad k-Anonimato (<span className="font-mono">k ≥ 6</span>)
          </span>
          {language === "es"
            ? "Los barrios con menos de 6 señales activas se muestran en calma sin exponer conteos numéricos, protegiendo a los usuarios de deducción individual."
            : "Neighborhoods with fewer than 6 active signals appear calm without exposing counts, protecting individual privacy."}
        </div>
      </StealthCard>

      {/* Neighborhood Sectors Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {heatZones.map((zone) => {
          const isSelected = selectedZoneFilter === zone.neighborhoodName;
          const isBlazing = zone.intensity === "blazing";
          const isWarm = zone.intensity === "warm";

          return (
            <StealthCard
              key={zone.geohash}
              onClick={() => handleSelectZone(zone.neighborhoodName)}
              soundEffect="none"
              tone={isBlazing ? "crimson" : isWarm ? "amber" : "card"}
              padding="sm"
              radius="lg"
              aria-pressed={isSelected}
              className={`relative overflow-hidden flex flex-col justify-between ${
                isSelected
                  ? "ring-2 ring-electricViolet shadow-[0_8px_28px_rgba(139,92,246,0.35)]"
                  : !isBlazing && !isWarm
                  ? "opacity-85"
                  : ""
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <MapPin className="w-3.5 h-3.5 text-neutral-400 shrink-0" aria-hidden="true" />
                  <span className="font-sans text-xs font-bold tracking-[-0.01em] text-glass-primary truncate">
                    {zone.neighborhoodName}
                  </span>
                </div>

                {isBlazing ? (
                  <StealthBadge
                    variant="blood"
                    size="xs"
                    pulse
                    icon={<Flame className="w-3 h-3" />}
                  >
                    +<span className="font-mono">{zone.activeSignalsCount}</span> Señales
                  </StealthBadge>
                ) : isWarm ? (
                  <StealthBadge
                    variant="amber"
                    size="xs"
                    icon={<Zap className="w-3 h-3" />}
                  >
                    <span className="font-mono">{zone.activeSignalsCount}</span> Señales
                  </StealthBadge>
                ) : (
                  <StealthBadge
                    variant="neutral"
                    size="xs"
                    icon={<Moon className="w-3 h-3" />}
                  >
                    Calma (&lt;<span className="font-mono">6</span>)
                  </StealthBadge>
                )}
              </div>

              <p className="text-xs font-sans text-glass-secondary line-clamp-1 mb-2.5">
                {zone.dominantVibe}
              </p>

              <div className="pt-2 px-2.5 py-1.5 rounded-[10px] satin-well-input flex items-center justify-between text-[11px] font-sans text-glass-muted">
                <span>{isSelected ? "Filtro activo ✓" : "Tocar para filtrar planes"}</span>
                <span className="text-electricViolet-glow font-semibold">
                  {zone.intensity === "blazing"
                    ? "Alta concurrencia"
                    : zone.intensity === "warm"
                    ? "Media"
                    : "Discreto"}
                </span>
              </div>
            </StealthCard>
          );
        })}
      </div>

      {/* 1-Tap Venue / Zone Crowdsource Section */}
      <StealthCard
        testId="venue-crowdsource-section"
        tone="surface"
        padding="md"
        radius="lg"
        className="space-y-3 mt-4"
      >
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-sans text-sm font-bold tracking-[-0.01em] text-glass-primary flex items-center gap-2 flex-wrap">
              <Radio className="w-4 h-4 text-electricViolet animate-pulse" aria-hidden="true" />
              <span>Reporte Táctico de Concurrencia</span>
              <span className="text-xs text-electricViolet-glow font-semibold">
                ({currentZone})
              </span>
            </h4>
            <p className="text-xs text-glass-secondary font-sans mt-0.5">
              Avisá en 1 tap el estado de la noche. Reporte 100% anónimo para la comunidad.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {VENUE_REPORT_OPTIONS.map((opt) => {
            const isActive = lastReportedStatus === opt.status;
            return (
              <StealthCard
                key={opt.status}
                onClick={() => {
                  submitVenueReport(currentZone, opt.status);
                  setLastReportedStatus(opt.status);
                }}
                soundEffect="none"
                tone={isActive ? "violet" : "card"}
                padding="sm"
                radius="md"
                elevated={isActive}
                aria-pressed={isActive}
                className="group"
              >
                <div className="text-base mb-1" aria-hidden="true">
                  {opt.emoji}
                </div>
                <span className="font-sans text-xs font-bold text-glass-primary block group-hover:text-electricViolet-glow tracking-[-0.01em]">
                  {opt.label}
                </span>
                <span className="text-[11px] text-glass-secondary font-sans block truncate mt-0.5">
                  {opt.description}
                </span>
              </StealthCard>
            );
          })}
        </div>

        {recentReports.length > 0 && (
          <div className="pt-1 flex items-center gap-2 flex-wrap text-xs font-sans text-neutral-400">
            <span className="text-neutral-400 font-semibold">Últimos reportes:</span>
            {recentReports.slice(0, 3).map((rep) => {
              const meta = VENUE_REPORT_OPTIONS.find((o) => o.status === rep.status);
              return (
                <StealthBadge key={rep.id} variant="neutral" size="sm">
                  {meta?.emoji} {meta?.label} ({rep.venueOrZoneName})
                </StealthBadge>
              );
            })}
          </div>
        )}
      </StealthCard>
    </div>
  );
};
