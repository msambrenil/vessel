"use client";

import React from "react";
import { useDiary, useSettings } from "@/context/VesselContext";
import { DoxyPepTracker } from "@/types/vessel";
import { formatDiaryDateDisplay } from "@/lib/calendar/dateLocale";
import { BrutalistButton } from "@/components/ui";

interface DoxyPepTrackerCardProps {
  tracker: DoxyPepTracker;
}

export const DoxyPepTrackerCard: React.FC<DoxyPepTrackerCardProps> = ({ tracker }) => {
  const { toggleDoxyPepDose, dismissDoxyPepTracker } = useDiary();
  const { language, t } = useSettings();

  const now = Date.now();
  const due72Ms = new Date(tracker.due72h).getTime();
  const diffHours = Math.max(0, Math.round((due72Ms - now) / (1000 * 60 * 60)));
  const isExpired = now > due72Ms;

  return (
    <div className="p-3.5 rounded-2xl border-0 satin-surface-card space-y-3 text-xs shadow-card-elevation">
      <div className="flex items-center justify-between border-0 pb-2">
        <div className="flex items-center gap-2">
          <span className="text-base">💊</span>
          <div>
            <span className="font-mono font-bold text-glass-primary uppercase tracking-wider text-[11px] block">
              {t.tacticalSuite.doxyPep.title} • {tracker.partnerCodename}
            </span>
            <span className="text-[10px] text-glass-secondary font-mono">
              {language === "es"
                ? `Encuentro del ${formatDiaryDateDisplay(tracker.encounterDate, language)} (${tracker.encounterTime} hs)`
                : `Encounter on ${formatDiaryDateDisplay(tracker.encounterDate, language)} (${tracker.encounterTime})`}
            </span>
          </div>
        </div>
        <BrutalistButton
          type="button"
          variant="ghost"
          size="compact-icon"
          onClick={() => dismissDoxyPepTracker(tracker.id)}
          className="text-glass-secondary hover:text-glass-primary font-mono text-xs cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-glass-tint"
          title={language === "es" ? "Descartar seguimiento" : "Dismiss tracker"}
        >
          ✕
        </BrutalistButton>
      </div>

      {/* Ventana de tiempo */}
      <div className="flex items-center justify-between p-2 rounded-xl satin-well-input border-0 font-mono text-[11px] shadow-inner">
        <span className="text-glass-secondary">
          {language === "es" ? "Ventana activa de protección:" : "Active protection window:"}
        </span>
        <span
          className={`font-bold ${
            isExpired ? "text-red-400" : diffHours < 12 ? "text-amber-400 animate-pulse" : "text-emerald-400"
          }`}
        >
          {isExpired
            ? (language === "es" ? "VENTANA CERRADA" : "WINDOW CLOSED")
            : (language === "es" ? `~${diffHours} hs restantes` : `~${diffHours} hrs remaining`)}
        </span>
      </div>

      {/* Dosis */}
      <div className="grid grid-cols-2 gap-2">
        {/* Dosis 1: 24h */}
        <BrutalistButton
          type="button"
          variant="ghost"
          size="compact"
          onClick={() => toggleDoxyPepDose(tracker.id, "24h")}
          className={`p-2.5 rounded-xl border-0 text-left flex items-center justify-between transition-all cursor-pointer shadow-sm ${
            tracker.taken24h
              ? "bg-emerald-950/40 text-emerald-300 font-bold"
              : "satin-well-input text-glass-secondary hover:text-glass-primary"
          }`}
        >
          <div>
            <span className="font-mono text-[10px] font-bold uppercase block">
              {language === "es" ? "Dosis 1 (24h)" : "Dose 1 (24h)"}
            </span>
            <span className="text-[10px] text-glass-secondary">200mg Doxiciclina</span>
          </div>
          <span className="text-sm font-mono font-bold">{tracker.taken24h ? "✓" : "○"}</span>
        </BrutalistButton>

        {/* Dosis 2: 72h */}
        <BrutalistButton
          type="button"
          variant="ghost"
          size="compact"
          onClick={() => toggleDoxyPepDose(tracker.id, "72h")}
          className={`p-2.5 rounded-xl border-0 text-left flex items-center justify-between transition-all cursor-pointer shadow-sm ${
            tracker.taken72h
              ? "bg-emerald-950/40 text-emerald-300 font-bold"
              : "satin-well-input text-glass-secondary hover:text-glass-primary"
          }`}
        >
          <div>
            <span className="font-mono text-[10px] font-bold uppercase block">
              {language === "es" ? "Dosis 2 (Cierre)" : "Dose 2 (Close)"}
            </span>
            <span className="text-[10px] text-glass-secondary">
              {language === "es" ? "Refuerzo opcional" : "Optional booster"}
            </span>
          </div>
          <span className="text-sm font-mono font-bold">{tracker.taken72h ? "✓" : "○"}</span>
        </BrutalistButton>
      </div>

      <p className="text-[10px] text-glass-secondary italic">
        {language === "es"
          ? "* Doxy-PEP previene infecciones bacterianas (sífilis, clamidia). Tomar preferentemente con comida y abundante agua dentro de las 72 hs post-exposición."
          : "* Doxy-PEP prevents bacterial STIs (syphilis, chlamydia). Take preferably with food and plenty of water within 72h post-exposure."}
      </p>
    </div>
  );
};
