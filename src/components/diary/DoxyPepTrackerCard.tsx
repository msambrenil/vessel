"use client";

import React from "react";
import { CheckCircle2, Circle, Clock, Pill, X } from "lucide-react";
import { useDiary, useSettings } from "@/context/VesselContext";
import { DoxyPepTracker } from "@/types/vessel";
import { formatDiaryDateDisplay } from "@/lib/calendar/dateLocale";
import { pickLang } from "@/lib/i18n/translations";
import { BrutalistButton, StealthCard, TacticalBadge } from "@/components/ui";

interface DoxyPepTrackerCardProps {
  tracker: DoxyPepTracker;
}

export const DoxyPepTrackerCard: React.FC<DoxyPepTrackerCardProps> = ({
  tracker,
}) => {
  const { toggleDoxyPepDose, dismissDoxyPepTracker } = useDiary();
  const { language, t } = useSettings();

  const now = Date.now();
  const due72Ms = new Date(tracker.due72h).getTime();
  const diffHours = Math.max(0, Math.round((due72Ms - now) / (1000 * 60 * 60)));
  const isExpired = now > due72Ms;
  const isUrgent = !isExpired && diffHours < 12;

  const badgeVariant = isExpired ? "blood" : isUrgent ? "amber" : "emerald";
  const trackerTitle = t?.tacticalSuite?.doxyPep?.title || "Doxy-PEP";
  const formattedDate = formatDiaryDateDisplay(tracker.encounterDate, language);

  return (
    <StealthCard
      tone="deep"
      padding="sm"
      radius="md"
      elevated={false}
      testId={`doxypep-tracker-${tracker.id}`}
      className="space-y-3"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            aria-hidden="true"
            className="w-9 h-9 rounded-[10px] bg-emerald-500/15 text-[var(--vessel-sage-ink)] flex items-center justify-center shrink-0"
          >
            <Pill className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <span className="font-sans font-bold text-glass-primary text-xs sm:text-sm block truncate">
              {trackerTitle} · {tracker.partnerCodename}
            </span>
            <span className="text-[11px] font-sans text-glass-secondary block truncate tabular-nums">
              {pickLang(
                language,
                `Encuentro del ${formattedDate} (${tracker.encounterTime} hs)`,
                `Encounter on ${formattedDate} (${tracker.encounterTime})`,
                `Encontro de ${formattedDate} (${tracker.encounterTime})`
              )}
            </span>
          </div>
        </div>

        <BrutalistButton
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => dismissDoxyPepTracker(tracker.id)}
          aria-label={pickLang(
            language,
            "Descartar seguimiento",
            "Dismiss tracker",
            "Dispensar acompanhamento"
          )}
          title={pickLang(
            language,
            "Descartar seguimiento",
            "Dismiss tracker",
            "Dispensar acompanhamento"
          )}
          className="text-glass-muted hover:text-glass-primary shrink-0"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </BrutalistButton>
      </div>

      {/* Ventana de tiempo */}
      <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-[10px] bg-obsidian-card/70">
        <span className="text-xs font-sans text-glass-secondary flex items-center gap-1.5 min-w-0">
          <Clock className="w-3.5 h-3.5 shrink-0 text-glass-muted" aria-hidden="true" />
          <span className="truncate">
            {pickLang(
              language,
              "Ventana activa de protección",
              "Active protection window",
              "Janela ativa de proteção"
            )}
          </span>
        </span>
        <TacticalBadge variant={badgeVariant} size="sm" pulse={isUrgent}>
          {isExpired
            ? pickLang(
                language,
                "Ventana cerrada",
                "Window closed",
                "Janela encerrada"
              )
            : pickLang(
                language,
                `~${diffHours} hs restantes`,
                `~${diffHours} hrs left`,
                `~${diffHours}h restantes`
              )}
        </TacticalBadge>
      </div>

      {/* Dosis */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <BrutalistButton
          type="button"
          variant={tracker.taken24h ? "mint" : "secondary"}
          size="default"
          onClick={() => toggleDoxyPepDose(tracker.id, "24h")}
          aria-pressed={tracker.taken24h}
          className="min-h-[48px] w-full justify-between px-3.5 py-2 text-left"
        >
          <div className="min-w-0 text-left">
            <span className="text-xs font-sans font-bold block">
              {pickLang(language, "Dosis 1 (24h)", "Dose 1 (24h)", "Dose 1 (24h)")}
            </span>
            <span
              className={`text-[11px] font-sans block ${
                tracker.taken24h ? "text-white/85" : "text-glass-secondary"
              }`}
            >
              {pickLang(
                language,
                "200 mg Doxiciclina",
                "200 mg Doxycycline",
                "200 mg Doxiciclina"
              )}
            </span>
          </div>
          {tracker.taken24h ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          ) : (
            <Circle className="w-4 h-4 shrink-0 opacity-60" aria-hidden="true" />
          )}
        </BrutalistButton>

        <BrutalistButton
          type="button"
          variant={tracker.taken72h ? "mint" : "secondary"}
          size="default"
          onClick={() => toggleDoxyPepDose(tracker.id, "72h")}
          aria-pressed={tracker.taken72h}
          className="min-h-[48px] w-full justify-between px-3.5 py-2 text-left"
        >
          <div className="min-w-0 text-left">
            <span className="text-xs font-sans font-bold block">
              {pickLang(
                language,
                "Dosis 2 (Cierre)",
                "Dose 2 (Close)",
                "Dose 2 (Reforço)"
              )}
            </span>
            <span
              className={`text-[11px] font-sans block ${
                tracker.taken72h ? "text-white/85" : "text-glass-secondary"
              }`}
            >
              {pickLang(
                language,
                "Refuerzo opcional",
                "Optional booster",
                "Reforço opcional"
              )}
            </span>
          </div>
          {tracker.taken72h ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          ) : (
            <Circle className="w-4 h-4 shrink-0 opacity-60" aria-hidden="true" />
          )}
        </BrutalistButton>
      </div>

      <p className="text-[11px] font-sans text-glass-muted leading-relaxed">
        {pickLang(
          language,
          "Doxy-PEP ayuda a prevenir infecciones bacterianas (sífilis y clamidia). Tomar preferentemente con comida y agua dentro de las 72 hs posteriores.",
          "Doxy-PEP helps prevent bacterial STIs (syphilis, chlamydia). Take preferably with food and water within 72h post-exposure.",
          "Doxy-PEP ajuda a prevenir ISTs bacterianas (sífilis e clamídia). Tome de preferência com comida e água em até 72h após o encontro."
        )}
      </p>
    </StealthCard>
  );
};
