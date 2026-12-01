"use client";

import React from "react";
import { Timer, HeartHandshake, Moon } from "lucide-react";
import { ExitProtocol } from "@/types/vessel";
import { useSettings } from "@/context/VesselContext";
import { StealthCard, TacticalBadge, VESSEL_TOKENS } from "@/components/ui";

interface ExitProtocolBadgeProps {
  protocol?: ExitProtocol;
  compact?: boolean;
  variant?: "default" | "compact" | "tactical";
  onClick?: () => void;
}

export const ExitProtocolBadge: React.FC<ExitProtocolBadgeProps> = ({
  protocol = "fast_encounter",
  compact = false,
  variant = "default",
  onClick,
}) => {
  const { t } = useSettings();

  const labels: Record<
    ExitProtocol,
    { label: string; icon: React.ReactNode; desc: string }
  > = {
    fast_encounter: {
      label: t.tacticalSuite.exitProtocol.fastEncounter,
      icon: <Timer className="w-4 h-4" aria-hidden="true" />,
      desc: "Encuentro puntual, sin sobremesa prolongada.",
    },
    chill_cuddle: {
      label: t.tacticalSuite.exitProtocol.chillCuddle,
      icon: <HeartHandshake className="w-4 h-4" aria-hidden="true" />,
      desc: "Espacio para ducha, charla y mimos de 20-30 min.",
    },
    sleepover: {
      label: t.tacticalSuite.exitProtocol.sleepover,
      icon: <Moon className="w-4 h-4" aria-hidden="true" />,
      desc: "Posibilidad de pasar la noche si hay buena química mutua.",
    },
  };

  const item = labels[protocol] || labels.fast_encounter;

  if (compact || variant === "compact") {
    return (
      <TacticalBadge
        variant="violet"
        size="sm"
        icon={item.icon}
        onClick={onClick}
        className={onClick ? `cursor-pointer ${VESSEL_TOKENS.motion.pulseTactile}` : ""}
        title={item.desc}
      >
        <span className="truncate max-w-[140px]">{item.label}</span>
      </TacticalBadge>
    );
  }

  if (variant === "tactical") {
    return (
      <StealthCard
        tone="violet"
        padding="sm"
        radius="lg"
        elevated={false}
        interactive={Boolean(onClick)}
        onClick={onClick}
        className="flex items-start gap-3"
      >
        <div
          aria-hidden="true"
          className="w-9 h-9 rounded-[10px] bg-electricViolet/15 text-[var(--vessel-accent-ink)] flex items-center justify-center shrink-0"
        >
          {item.icon}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-sans font-bold text-glass-primary text-xs truncate">
              {item.label}
            </span>
            <TacticalBadge variant="violet" size="xs">
              Protocolo acordado
            </TacticalBadge>
          </div>
          <p className="text-[11px] text-glass-secondary font-sans leading-relaxed mt-1">
            {item.desc}
          </p>
        </div>
      </StealthCard>
    );
  }

  return (
    <StealthCard
      tone="card"
      padding="sm"
      radius="md"
      elevated={false}
      interactive={Boolean(onClick)}
      onClick={onClick}
      className="flex items-center gap-2.5 text-xs text-glass-secondary"
    >
      <span className="text-[var(--vessel-accent-ink)] shrink-0" aria-hidden="true">
        {item.icon}
      </span>
      <div className="min-w-0 flex-1">
        <span className="font-sans font-semibold text-glass-primary block text-[11px] truncate">
          {item.label}
        </span>
        <p className="text-[10px] font-sans text-glass-muted leading-tight">
          {item.desc}
        </p>
      </div>
    </StealthCard>
  );
};
