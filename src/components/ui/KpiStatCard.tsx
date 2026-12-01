"use client";

import React from "react";
import { StealthCard } from "./StealthCard";

export interface KpiStatCardProps {
  title: string;
  value: React.ReactNode;
  valueSuffix?: React.ReactNode;
  icon?: React.ReactNode;
  trend?: React.ReactNode;
  footerLabel?: React.ReactNode;
  footerValue?: React.ReactNode;
  tone?: "default" | "violet" | "emerald" | "amber" | "crimson";
  className?: string;
}

/**
 * Standardized KPI Card with tabular-nums, tonal hierarchy, and balanced density
 * for Admin Operations (Standard Scheme) & Diary Insights.
 */
export const KpiStatCard: React.FC<KpiStatCardProps> = ({
  title,
  value,
  valueSuffix,
  icon,
  trend,
  footerLabel,
  footerValue,
  tone = "default",
  className = "",
}) => {
  const toneStyles = {
    default: {
      ring: "",
      iconBg: "satin-well-input text-electricViolet-glow",
      titleColor: "text-glass-muted",
      valueColor: "text-glass-primary",
    },
    violet: {
      ring: "ring-1 ring-inset ring-electricViolet/30",
      iconBg: "bg-electricViolet/15 text-electricViolet-glow",
      titleColor: "text-electricViolet-glow",
      valueColor: "text-electricViolet-glow",
    },
    emerald: {
      ring: "ring-1 ring-inset ring-emerald-500/35",
      iconBg: "bg-emerald-500/15 text-[var(--vessel-sage-ink)]",
      titleColor: "text-[var(--vessel-sage-ink)]",
      valueColor: "text-[var(--vessel-sage-ink)]",
    },
    amber: {
      ring: "ring-1 ring-inset ring-amber-500/30",
      iconBg: "bg-amber-500/15 text-[var(--vessel-amber-ink)]",
      titleColor: "text-[var(--vessel-amber-ink)]",
      valueColor: "text-[var(--vessel-amber-ink)]",
    },
    crimson: {
      ring: "ring-1 ring-inset ring-bloodNeon/35",
      iconBg: "bg-bloodNeon/15 text-bloodNeon",
      titleColor: "text-bloodNeon",
      valueColor: "text-bloodNeon",
    },
  }[tone];

  return (
    <StealthCard
      tone="card"
      padding="md"
      radius="lg"
      className={`space-y-3 ${toneStyles.ring} ${className}`.trim()}
    >
      <div className="flex items-center justify-between gap-2">
        <span className={`text-xs font-sans font-semibold ${toneStyles.titleColor}`}>
          {title}
        </span>
        {icon && (
          <div className={`p-2 rounded-xl shrink-0 ${toneStyles.iconBg}`} aria-hidden="true">
            {icon}
          </div>
        )}
      </div>

      <div className="flex items-baseline gap-2 flex-wrap">
        <span className={`text-2xl sm:text-3xl font-sans font-extrabold tracking-tight tabular-nums ${toneStyles.valueColor}`}>
          {value}
        </span>
        {valueSuffix && (
          <span className="text-xs font-sans font-semibold text-glass-muted">
            {valueSuffix}
          </span>
        )}
        {trend && (
          <span className="text-xs font-sans font-semibold text-[var(--vessel-sage-ink)] ml-auto">
            {trend}
          </span>
        )}
      </div>

      {(footerLabel || footerValue) && (
        <div className="text-xs font-sans text-glass-muted flex items-center justify-between gap-2 border-t border-glass-rim pt-2.5">
          <span>{footerLabel}</span>
          {footerValue && <span className="text-glass-primary font-semibold tabular-nums">{footerValue}</span>}
        </div>
      )}
    </StealthCard>
  );
};
