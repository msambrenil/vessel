"use client";

import React from "react";
import { StealthCard } from "./StealthCard";

export type InfoMetricTileTone =
  | "default"
  | "violet"
  | "emerald"
  | "amber"
  | "crimson";

export interface InfoMetricTileProps {
  icon?: React.ReactNode;
  label: React.ReactNode;
  value: React.ReactNode;
  sublabel?: React.ReactNode;
  tone?: InfoMetricTileTone;
  className?: string;
  testId?: string;
}

const TONE_MAP: Record<
  InfoMetricTileTone,
  { iconWrap: string; valueText: string }
> = {
  default: {
    iconWrap: "satin-well-input text-[var(--vessel-accent-ink)]",
    valueText: "text-glass-primary",
  },
  violet: {
    iconWrap: "bg-electricViolet/15 text-[var(--vessel-accent-ink)]",
    valueText: "text-[var(--vessel-accent-ink)]",
  },
  emerald: {
    iconWrap: "bg-emerald-500/15 text-[var(--vessel-sage-ink)]",
    valueText: "text-[var(--vessel-sage-ink)]",
  },
  amber: {
    iconWrap: "bg-amber-500/15 text-[var(--vessel-amber-ink)]",
    valueText: "text-[var(--vessel-amber-ink)]",
  },
  crimson: {
    iconWrap: "bg-bloodNeon/15 text-[var(--vessel-crimson-ink)]",
    valueText: "text-[var(--vessel-crimson-ink)]",
  },
};

/**
 * Dual-Theme attribute/metric tile built on StealthCard.
 * Uses clean sans typography with tabular-nums and concentric 10px icon wells.
 */
export const InfoMetricTile: React.FC<InfoMetricTileProps> = ({
  icon,
  label,
  value,
  sublabel,
  tone = "default",
  className = "",
  testId,
}) => {
  const styles = TONE_MAP[tone];

  return (
    <StealthCard
      tone="card"
      padding="sm"
      radius="md"
      elevated={false}
      testId={testId}
      className={`flex items-center gap-2.5 min-w-0 ${className}`.trim()}
    >
      {icon && (
        <div
          aria-hidden="true"
          className={`w-9 h-9 rounded-[10px] flex items-center justify-center shrink-0 ${styles.iconWrap}`}
        >
          {icon}
        </div>
      )}
      <div className="min-w-0 flex-1">
        <span className="text-[11px] font-sans font-medium text-glass-muted block truncate">
          {label}
        </span>
        <span
          className={`text-xs sm:text-[13px] font-sans font-bold tabular-nums truncate block mt-0.5 ${styles.valueText}`}
        >
          {value}
        </span>
        {sublabel && (
          <span className="text-[11px] font-sans text-glass-secondary truncate block">
            {sublabel}
          </span>
        )}
      </div>
    </StealthCard>
  );
};
