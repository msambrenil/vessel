"use client";

import React from "react";
import { VESSEL_TOKENS } from "./design-system/tokens";

export type SectionHeroVariant =
  | "violet"
  | "mint"
  | "blood"
  | "amber"
  | "cyan"
  | "neutral";

export interface SectionHeroHeaderProps {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  tag?: string;
  icon?: React.ReactNode;
  variant?: SectionHeroVariant;
  actions?: React.ReactNode;
  compact?: boolean;
  className?: string;
}

export const SectionHeroHeader: React.FC<SectionHeroHeaderProps> = ({
  title,
  subtitle,
  tag,
  icon,
  variant = "violet",
  actions,
  compact = false,
  className = "",
}) => {
  const variantConfig: Record<
    SectionHeroVariant,
    {
      topLine: string;
      bgGradient: string;
      iconBg: string;
      iconText: string;
      tagBg: string;
      tagText: string;
    }
  > = {
    violet: {
      topLine: "bg-gradient-to-r from-electricViolet/45 via-electricViolet/15 to-transparent",
      bgGradient: "bg-glass-card",
      iconBg: "bg-electricViolet/12 ring-1 ring-inset ring-electricViolet/25",
      iconText: "text-[var(--vessel-accent-ink)]",
      tagBg: "bg-electricViolet/12 ring-1 ring-inset ring-electricViolet/25",
      tagText: "text-[var(--vessel-accent-ink)]",
    },
    mint: {
      topLine: "bg-gradient-to-r from-mintNeon/45 via-mintNeon/15 to-transparent",
      bgGradient: "bg-glass-card",
      iconBg: "bg-mintNeon/12 ring-1 ring-inset ring-mintNeon/25",
      iconText: "text-[var(--vessel-sage-ink)]",
      tagBg: "bg-mintNeon/12 ring-1 ring-inset ring-mintNeon/25",
      tagText: "text-[var(--vessel-sage-ink)]",
    },
    blood: {
      topLine: "bg-gradient-to-r from-bloodNeon/45 via-bloodNeon/15 to-transparent",
      bgGradient: "bg-glass-card",
      iconBg: "bg-bloodNeon/12 ring-1 ring-inset ring-bloodNeon/25",
      iconText: "text-[var(--vessel-crimson-ink)]",
      tagBg: "bg-bloodNeon/12 ring-1 ring-inset ring-bloodNeon/25",
      tagText: "text-[var(--vessel-crimson-ink)]",
    },
    amber: {
      topLine: "bg-gradient-to-r from-champagneGold/45 via-champagneGold/15 to-transparent",
      bgGradient: "bg-glass-card",
      iconBg: "bg-champagneGold/12 ring-1 ring-inset ring-champagneGold/25",
      iconText: "text-[var(--vessel-amber-ink)]",
      tagBg: "bg-champagneGold/12 ring-1 ring-inset ring-champagneGold/25",
      tagText: "text-[var(--vessel-amber-ink)]",
    },
    cyan: {
      topLine: "bg-gradient-to-r from-sky-500/45 via-sky-400/15 to-transparent",
      bgGradient: "bg-glass-card",
      iconBg: "bg-sky-500/12 ring-1 ring-inset ring-sky-500/25",
      iconText: "text-sky-700 dark:text-sky-300",
      tagBg: "bg-sky-500/12 ring-1 ring-inset ring-sky-500/25",
      tagText: "text-sky-700 dark:text-sky-300",
    },
    neutral: {
      topLine: "bg-gradient-to-r from-glass-rim via-glass-rim/40 to-transparent",
      bgGradient: "bg-glass-card",
      iconBg: "bg-obsidian-hover ring-1 ring-inset ring-glass-rim",
      iconText: "text-glass-secondary",
      tagBg: "bg-obsidian-hover ring-1 ring-inset ring-glass-rim",
      tagText: "text-glass-secondary",
    },
  };

  const current = variantConfig[variant];

  return (
    <div
      className={`relative ${VESSEL_TOKENS.radii.card} border-0 ${current.bgGradient} ${VESSEL_TOKENS.elevation.card} ${VESSEL_TOKENS.materials.satinCard} overflow-hidden transition-all duration-200 ${
        compact ? "p-3 sm:p-3.5" : "p-4 sm:p-5"
      } ${className}`.trim()}
    >
      <div
        aria-hidden="true"
        className={`absolute top-0 inset-x-0 h-px ${current.topLine}`}
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 relative z-10">
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          {icon && (
            <div
              className={`p-2 sm:p-2.5 ${VESSEL_TOKENS.radii.control} border-0 flex-shrink-0 flex items-center justify-center ${current.iconBg} ${current.iconText}`}
            >
              {icon}
            </div>
          )}

          <div className="min-w-0 space-y-0.5">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base sm:text-lg font-sans font-bold tracking-[-0.015em] text-glass-primary truncate">
                {title}
              </h2>
              {tag && (
                <span
                  className={`px-2.5 py-0.5 rounded-full border-0 text-[11px] font-sans font-semibold tracking-[-0.01em] inline-flex items-center gap-1.5 ${current.tagBg} ${current.tagText}`}
                >
                  <span
                    aria-hidden="true"
                    className="w-1.5 h-1.5 rounded-full bg-current animate-pulse"
                  />
                  {tag}
                </span>
              )}
            </div>

            {subtitle && (
              <p className="text-xs sm:text-sm text-glass-muted font-sans leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {actions && (
          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap justify-end flex-shrink-0 pt-1 sm:pt-0">
            {actions}
          </div>
        )}
      </div>
    </div>
  );
};
