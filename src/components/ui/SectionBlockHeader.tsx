"use client";

import React from "react";

export type SectionBlockHeaderTone =
  | "primary"
  | "emerald"
  | "amber"
  | "blood"
  | "neutral";

export interface SectionBlockHeaderProps {
  icon: React.ReactNode;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  badge?: React.ReactNode;
  actions?: React.ReactNode;
  tone?: SectionBlockHeaderTone;
  headingId?: string;
  className?: string;
}

const TONE_CLASSES: Record<SectionBlockHeaderTone, string> = {
  primary: "bg-primary/15 text-[var(--vessel-accent-ink)]",
  emerald: "bg-emerald-500/15 text-[var(--vessel-sage-ink)]",
  amber: "bg-champagneGold/18 text-[var(--vessel-amber-ink)]",
  blood: "bg-bloodNeon/15 text-[var(--vessel-crimson-ink)]",
  neutral: "satin-well-input text-glass-secondary",
};

/**
 * SectionBlockHeader — Encabezado unificado para bloques StealthCard.
 * Icono tinteado Editorial Warmth + título legible font-sans + subtítulo + acciones sin cards anidadas.
 */
export const SectionBlockHeader: React.FC<SectionBlockHeaderProps> = ({
  icon,
  title,
  subtitle,
  badge,
  actions,
  tone = "primary",
  headingId,
  className = "",
}) => {
  return (
    <div
      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${className}`.trim()}
    >
      <div className="flex items-start sm:items-center gap-3 min-w-0">
        <div
          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${TONE_CLASSES[tone]}`}
          aria-hidden="true"
        >
          {icon}
        </div>
        <div className="min-w-0 space-y-0.5">
          <div className="flex items-center gap-2 flex-wrap">
            <h2
              id={headingId}
              className="text-sm font-sans font-bold text-glass-primary leading-snug"
            >
              {title}
            </h2>
            {badge}
          </div>
          {subtitle && (
            <p className="text-xs font-sans text-glass-secondary leading-snug">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {actions && (
        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap justify-end shrink-0">
          {actions}
        </div>
      )}
    </div>
  );
};
