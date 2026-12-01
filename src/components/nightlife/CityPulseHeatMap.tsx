"use client";

import React, { useMemo, useState } from "react";
import {
  Activity,
  Clock,
  Coffee,
  ExternalLink,
  Flame,
  MapPin,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { useNocheViva } from "@/context/VesselContext";
import { HeatZoneIntensity, VenueReportStatus } from "@/types/vessel";
import { VENUE_REPORT_OPTIONS } from "@/lib/nightlife/nocheVivaService";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  AlertBanner,
  BrutalistButton,
  StealthCard,
  TacticalBadge,
} from "@/components/ui";

export interface CityPulseHeatMapProps {
  onOpenZonePlans?: () => void;
}

const INTENSITY_ORDER: Record<HeatZoneIntensity, number> = {
  blazing: 0,
  warm: 1,
  calm: 2,
};

function getIntensityMeta(intensity: HeatZoneIntensity): {
  label: string;
  badgeVariant: "blood" | "amber" | "neutral";
  cardTone: "crimson" | "amber" | "card";
} {
  switch (intensity) {
    case "blazing":
      return {
        label: "Ardiendo",
        badgeVariant: "blood",
        cardTone: "crimson",
      };
    case "warm":
      return {
        label: "Prendido",
        badgeVariant: "amber",
        cardTone: "amber",
      };
    default:
      return {
        label: "En calma",
        badgeVariant: "neutral",
        cardTone: "card",
      };
  }
}

function getReportIcon(status: VenueReportStatus): React.ReactNode {
  switch (status) {
    case "explotado":
      return <Flame className="h-4 w-4 text-[var(--vessel-crimson-ink)]" />;
    case "buena_onda":
      return <Sparkles className="h-4 w-4 text-[var(--vessel-accent-ink)]" />;
    case "tranqui":
      return <Coffee className="h-4 w-4 text-[var(--vessel-sage-ink)]" />;
    case "fila_larga":
      return <Clock className="h-4 w-4 text-[var(--vessel-amber-ink)]" />;
  }
}

function formatReportTime(timestamp: number): string {
  try {
    return new Date(timestamp).toLocaleTimeString("es-AR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export const CityPulseHeatMap: React.FC<CityPulseHeatMapProps> = ({
  onOpenZonePlans,
}) => {
  const {
    heatZones,
    selectedZoneFilter,
    setSelectedZoneFilter,
    venueReports,
    submitVenueReport,
  } = useNocheViva();

  const sortedZones = useMemo(() => {
    const list = Array.isArray(heatZones) ? [...heatZones] : [];
    return list.sort((a, b) => {
      const orderDiff =
        (INTENSITY_ORDER[a.intensity] ?? 9) - (INTENSITY_ORDER[b.intensity] ?? 9);
      if (orderDiff !== 0) return orderDiff;
      return (b.activeSignalsCount ?? 0) - (a.activeSignalsCount ?? 0);
    });
  }, [heatZones]);

  const [reportTargetZone, setReportTargetZone] = useState<string>(
    selectedZoneFilter || sortedZones[0]?.neighborhoodName || "Palermo Soho"
  );
  const [recentFeedback, setRecentFeedback] = useState<string | null>(null);

  const activeReportZone =
    selectedZoneFilter || reportTargetZone || sortedZones[0]?.neighborhoodName || "Palermo Soho";

  const safeReports = useMemo(
    () => (Array.isArray(venueReports) ? venueReports.slice(0, 6) : []),
    [venueReports]
  );

  const handleReportClick = (status: VenueReportStatus, label: string) => {
    audioEngine.playPulse();
    submitVenueReport(activeReportZone, status);
    setRecentFeedback(`Reporte "${label}" sumado en ${activeReportZone}.`);
    setTimeout(() => {
      setRecentFeedback((prev) =>
        prev?.includes(activeReportZone) ? null : prev
      );
    }, 3000);
  };

  return (
    <div data-testid="city-pulse-heat-map" className="flex flex-col gap-5">
      {/* 1. Primary Hero Block: Live Neighborhood Pulse sorted blazing -> warm -> calm */}
      <section className="flex flex-col gap-3" aria-label="Pulso barrial en vivo">
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-[var(--vessel-crimson-ink)]" />
            <h2 className="text-sm font-bold tracking-tight text-glass-primary">
              Pulso barrial en vivo
            </h2>
          </div>

          {onOpenZonePlans && selectedZoneFilter && (
            <BrutalistButton
              type="button"
              variant="primary"
              size="sm"
              onClick={() => {
                audioEngine.playPulse();
                onOpenZonePlans();
              }}
              className="min-h-[44px] rounded-full px-3.5 text-xs font-semibold"
            >
              <span>Ver planes en {selectedZoneFilter}</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </BrutalistButton>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {sortedZones.map((zone) => {
            const meta = getIntensityMeta(zone.intensity);
            const isSelected = selectedZoneFilter === zone.neighborhoodName;

            return (
              <StealthCard
                key={zone.geohash}
                as="button"
                type="button"
                interactive
                tone={isSelected ? "violet" : meta.cardTone}
                padding="md"
                radius="xl"
                onClick={() => {
                  audioEngine.playPulse();
                  const next = isSelected ? null : zone.neighborhoodName;
                  setSelectedZoneFilter(next);
                  if (next) setReportTargetZone(next);
                }}
                aria-pressed={isSelected}
                className="flex min-h-[112px] w-full flex-col justify-between gap-2.5 text-left"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="flex items-center gap-1.5 text-sm font-bold text-glass-primary">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--vessel-accent-ink)]" />
                      <span className="truncate">{zone.neighborhoodName}</span>
                    </span>
                    <span className="line-clamp-1 text-xs text-glass-secondary">
                      {zone.dominantVibe}
                    </span>
                  </div>

                  <TacticalBadge
                    variant={meta.badgeVariant}
                    size="sm"
                    pulse={zone.intensity === "blazing"}
                  >
                    {meta.label}
                  </TacticalBadge>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-glass-primary tabular-nums">
                    <Users className="h-3.5 w-3.5 text-[var(--vessel-sage-ink)]" />
                    {zone.activeSignalsCount} señales activas
                  </span>

                  <span className="text-[11px] font-semibold text-[var(--vessel-accent-ink)]">
                    {isSelected ? "Zona filtrada" : "Filtrar planes"}
                  </span>
                </div>
              </StealthCard>
            );
          })}
        </div>

        {onOpenZonePlans && !selectedZoneFilter && (
          <div className="flex justify-end">
            <BrutalistButton
              type="button"
              variant="glass"
              size="sm"
              onClick={() => {
                audioEngine.playPulse();
                onOpenZonePlans();
              }}
              className="min-h-[44px] rounded-full px-4 text-xs font-semibold"
            >
              <span>Explorar planes por zona</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </BrutalistButton>
          </div>
        )}
      </section>

      {/* 2. Secondary Interactive Block: 1-Tap Crowdsource Report */}
      <StealthCard
        tone="card"
        padding="md"
        radius="xl"
        testId="venue-crowdsource-section"
        className="flex flex-col gap-3.5"
      >
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-glass-primary">
              Reporte Táctico de Concurrencia
            </h3>
            <span className="text-xs font-medium text-glass-muted tabular-nums">
              Últimas 4h
            </span>
          </div>
          <p className="text-xs text-glass-secondary">
            Tocá un barrio arriba y contá en 1 tap cómo está el movimiento ahora en{" "}
            <strong className="font-semibold text-[var(--vessel-accent-ink)]">
              {activeReportZone}
            </strong>
            .
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {VENUE_REPORT_OPTIONS.map((opt) => (
            <BrutalistButton
              key={opt.status}
              type="button"
              variant="glass"
              size="sm"
              onClick={() => handleReportClick(opt.status, opt.label)}
              className="flex min-h-[56px] flex-col items-start justify-center gap-1 rounded-2xl px-3 py-2.5 text-left"
            >
              <span className="flex items-center gap-1.5 text-xs font-bold text-glass-primary">
                {getReportIcon(opt.status)}
                <span>{opt.label}</span>
              </span>
              <span className="line-clamp-1 text-[11px] font-normal text-glass-muted">
                {opt.description}
              </span>
            </BrutalistButton>
          ))}
        </div>

        {recentFeedback && (
          <p className="text-xs font-semibold text-[var(--vessel-sage-ink)]">
            {recentFeedback}
          </p>
        )}

        {safeReports.length > 0 && (
          <div className="flex flex-col gap-2 pt-1">
            <span className="text-xs font-semibold text-glass-secondary">
              Actividad reciente de la comunidad
            </span>
            <div className="flex flex-col gap-1.5">
              {safeReports.map((rep) => {
                const option = VENUE_REPORT_OPTIONS.find(
                  (o) => o.status === rep.status
                );
                return (
                  <div
                    key={rep.id}
                    className="flex items-center justify-between gap-2 rounded-xl satin-well-input px-3 py-2 text-xs"
                  >
                    <span className="flex min-w-0 items-center gap-2 font-medium text-glass-primary">
                      {getReportIcon(rep.status)}
                      <span className="truncate">
                        {rep.venueOrZoneName} · {option?.label || rep.status}
                      </span>
                    </span>
                    <span className="shrink-0 text-[11px] text-glass-muted tabular-nums">
                      {formatReportTime(rep.reportedAt)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </StealthCard>

      {/* 3. Supporting Privacy Footnote at Bottom */}
      <AlertBanner
        tone="info"
        compact
        icon={<ShieldCheck className="h-4 w-4 text-[var(--vessel-accent-ink)]" />}
        title="Blindaje de Privacidad k-Anonimato"
        description="Solo mostramos concentración de pulso en zonas con al menos 6 señales activas para proteger la privacidad exacta de cada persona."
      />
    </div>
  );
};
