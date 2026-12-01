"use client";

import React from "react";
import { StealthCard } from "./StealthCard";

export interface EmptyStateProps {
  icon?: React.ReactNode;
  iconTone?: "violet" | "emerald" | "amber" | "crimson";
  title: string;
  description?: string;
  badge?: React.ReactNode;
  actions?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}

const ICON_TONE_CLASSES: Record<
  NonNullable<EmptyStateProps["iconTone"]>,
  string
> = {
  violet: "bg-electricViolet/12 text-[var(--vessel-accent-ink)]",
  emerald: "bg-emerald-500/12 text-[var(--vessel-sage-ink)]",
  amber: "bg-amber-500/12 text-[var(--vessel-amber-ink)]",
  crimson: "bg-bloodNeon/12 text-[var(--vessel-crimson-ink)]",
};

/**
 * Reusable EmptyState primitive with optical typography (`text-wrap: balance/pretty`)
 * and consistent tonal containment across Radar, Chat, Diary, Nightlife, and Admin.
 */
export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  iconTone = "violet",
  title,
  description,
  badge,
  actions,
  children,
  className = "",
}) => {
  return (
    <StealthCard
      tone="card"
      padding="lg"
      radius="lg"
      elevated={false}
      className={`flex flex-col items-center justify-center text-center space-y-4 py-10 px-5 ${className}`.trim()}
    >
      {icon && (
        <div
          className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${ICON_TONE_CLASSES[iconTone]}`}
        >
          {icon}
        </div>
      )}

      <div className="space-y-1.5 max-w-sm">
        <div className="flex items-center justify-center gap-2 flex-wrap">
          <h3 className="text-sm sm:text-base font-sans font-bold text-glass-primary m3e-text-balance">
            {title}
          </h3>
          {badge}
        </div>
        {description && (
          <p className="text-xs sm:text-sm font-sans text-glass-muted leading-relaxed m3e-text-pretty">
            {description}
          </p>
        )}
      </div>

      {children}

      {actions && (
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1 w-full max-w-sm">
          {actions}
        </div>
      )}
    </StealthCard>
  );
};
