"use client";

import React from "react";
import {
  ClipboardCheck,
  Flame,
  Zap,
  ShieldCheck,
  HeartHandshake,
  Droplets,
  Wine,
  Leaf,
  Check,
} from "lucide-react";
import { useSettings } from "@/context/VesselContext";
import { PreFlightChecklist } from "@/types/vessel";
import { pickLang } from "@/lib/i18n/translations";
import { StealthCard, TacticalBadge } from "@/components/ui";

interface PreFlightCardProps {
  data: PreFlightChecklist;
  isCurrentUser: boolean;
}

export const PreFlightCard: React.FC<PreFlightCardProps> = ({
  data,
  isCurrentUser,
}) => {
  const { t, language } = useSettings();

  const tempoConfig: Record<string, { label: string; icon: React.ReactNode }> =
    {
      fast_carnal: {
        label: pickLang(language, "Rápido & Carnal", "Fast & Carnal", "Rápido & Intenso"),
        icon: <Zap className="w-3.5 h-3.5 text-[var(--vessel-amber-ink)]" />,
      },
      sensual_slow: {
        label: pickLang(language, "Sensual & Pausado", "Sensual & Slow", "Sensual & Sem Pressa"),
        icon: <Flame className="w-3.5 h-3.5 text-electricViolet" />,
      },
      rough_dom: {
        label: pickLang(language, "Dominación & Fuerte", "Dom & Intense", "Dominação & Firme"),
        icon: <ShieldCheck className="w-3.5 h-3.5 text-bloodNeon" />,
      },
      chill: {
        label: pickLang(language, "Tranqui / Mimos", "Chill / Cuddle", "De boa / Carinho"),
        icon: (
          <HeartHandshake className="w-3.5 h-3.5 text-[var(--vessel-sage-ink)]" />
        ),
      },
    };

  const protectionLabels: Record<string, string> = {
    bareback_prep: pickLang(language, "PrEP e I=I", "PrEP + U=U", "PrEP e I=I"),
    prep_doxypep: "PrEP + Doxy-PEP",
    condoms: pickLang(language, "Preservativo estricto", "Strict Condoms", "Camisinha sempre"),
    discuss: pickLang(language, "Conversar en persona", "Discuss in person", "Conversar pessoalmente"),
  };

  const vibeConfig: Record<string, { label: string; icon: React.ReactNode }> = {
    "100_sober": {
      label: pickLang(language, "100% Sobrio", "100% Sober", "100% Sóbrio"),
      icon: <Droplets className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />,
    },
    drinks: {
      label: pickLang(language, "Un trago", "Drinks", "Uns drinks"),
      icon: <Wine className="w-3.5 h-3.5 text-[var(--vessel-amber-ink)]" />,
    },
    "420_friendly": {
      label: pickLang(language, "Cannabis / Flores", "Cannabis Friendly", "420 / Erva"),
      icon: <Leaf className="w-3.5 h-3.5 text-[var(--vessel-sage-ink)]" />,
    },
  };

  const dynamicLabels: Record<string, string> = {
    oral_focus: "Oral",
    penetration: pickLang(language, "Penetración", "Penetration", "Penetração"),
    massage: pickLang(language, "Masaje", "Massage", "Massagem"),
    kink_gear: pickLang(language, "Fetiche / Juego", "Kink", "Fetiche / Jogo"),
    sensual_kiss: pickLang(language, "Besos", "Kissing", "Beijos"),
    voyeur_jerk: "Voyeur",
  };

  const tempoItem = tempoConfig[data.tempo];
  const vibeItem = vibeConfig[data.vibe];

  return (
    <StealthCard
      tone="card"
      padding="md"
      radius="lg"
      className="w-full max-w-sm text-left text-glass-primary space-y-3"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <ClipboardCheck
            className="w-4 h-4 text-[var(--vessel-accent-ink)] shrink-0"
            aria-hidden="true"
          />
          <span className="font-sans text-xs font-bold text-glass-primary truncate">
            {t.tacticalSuite?.preFlight?.title ||
              pickLang(language, "Sintonía Previa de Encuentro", "Pre-Flight Accord", "Sintonia Prévia")}
          </span>
        </div>
        <TacticalBadge
          variant="violet"
          size="xs"
          icon={<Flame className="w-3 h-3 fill-current" />}
        >
          {pickLang(language, "Sintonía Mutua", "Mutual Accord", "Acordo Mútuo")}
        </TacticalBadge>
      </div>

      <div className="space-y-2 text-xs font-sans">
        <div className="flex items-center justify-between gap-2 p-2 rounded-xl satin-well-input">
          <span className="text-glass-muted">
            {pickLang(language, "Ritmo", "Tempo", "Ritmo")}
          </span>
          <span className="font-semibold text-glass-primary inline-flex items-center gap-1.5">
            {tempoItem?.icon}
            <span>{tempoItem?.label || data.tempo}</span>
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 p-2 rounded-xl satin-well-input">
          <span className="text-glass-muted">
            {pickLang(language, "Salud / Barrera", "Health / Barrier", "Saúde / Proteção")}
          </span>
          <span className="font-semibold text-[var(--vessel-accent-ink)]">
            {protectionLabels[data.protection] || data.protection}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 p-2 rounded-xl satin-well-input">
          <span className="text-glass-muted">
            {pickLang(language, "Sustancias", "Substances", "Clima / Bebida")}
          </span>
          <span className="font-medium text-glass-primary inline-flex items-center gap-1.5">
            {vibeItem?.icon}
            <span>{vibeItem?.label || data.vibe}</span>
          </span>
        </div>

        {data.dynamics && data.dynamics.length > 0 && (
          <div className="pt-1 space-y-1.5">
            <span className="text-[11px] font-sans text-glass-muted block">
              {pickLang(language, "Prácticas en sintonía:", "Agreed practices:", "Práticas combinadas:")}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {data.dynamics.map((dyn) => (
                <TacticalBadge key={dyn} variant="neutral" size="xs">
                  {dynamicLabels[dyn] || dyn}
                </TacticalBadge>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="pt-1 flex items-center justify-between text-[11px] font-sans text-glass-muted">
        <span>
          {isCurrentUser
            ? pickLang(language, "Emitido por vos", "Issued by you", "Enviado por você")
            : pickLang(language, "Propuesto para el encuentro", "Proposed for encounter", "Proposto para o encontro")}
        </span>
        <span className="text-[var(--vessel-sage-ink)] font-semibold inline-flex items-center gap-1">
          <Check className="w-3 h-3" aria-hidden="true" />
          <span>
            {pickLang(language, "Acuerdo de Sintonía", "Tuning Accord", "Acordo Confirmado")}
          </span>
        </span>
      </div>
    </StealthCard>
  );
};
