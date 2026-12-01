"use client";

import React from "react";
import { twMerge } from "tailwind-merge";
import { StealthCard } from "./StealthCard";
import { Badge } from "./TacticalBadge";
import { BrutalistSwitch, BrutalistSwitchProps } from "./BrutalistSwitch";
import { DisclosurePanel, DisclosurePanelTone } from "./DisclosurePanel";

export interface FeatureFlagCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  categoryLabel?: string;
  checked: boolean;
  onChange: () => void;
  disabled?: boolean;
  switchVariant?: BrutalistSwitchProps["variant"];
  switchAriaLabel: string;
  legalDisclosureTitle?: string;
  legalDisclosureIcon?: React.ReactNode;
  legalDisclosureTone?: DisclosurePanelTone;
  legalDisclosureContent?: React.ReactNode;
  className?: string;
}

/**
 * Tarjeta modular de Feature Flag sobre StealthCard + Badge + BrutalistSwitch + DisclosurePanel opcional.
 * Totalmente compatible con Apariencia Dual (Claro / Oscuro) sin texto hardcodeado.
 */
export const FeatureFlagCard: React.FC<FeatureFlagCardProps> = ({
  title,
  description,
  icon,
  categoryLabel,
  checked,
  onChange,
  disabled = false,
  switchVariant = "violet",
  switchAriaLabel,
  legalDisclosureTitle,
  legalDisclosureIcon,
  legalDisclosureTone = "neutral",
  legalDisclosureContent,
  className,
}) => {
  return (
    <StealthCard
      tone="card"
      padding="md"
      radius="lg"
      className={twMerge("flex flex-col justify-between gap-3.5 font-sans", className)}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1.5 min-w-0">
          {categoryLabel && (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-semibold text-glass-muted tracking-tight">
                {categoryLabel}
              </span>
              <Badge
                variant={checked ? "emerald" : "neutral"}
                size="xs"
              >
                {checked ? "Activo" : "Desactivado"}
              </Badge>
            </div>
          )}

          <div className="flex items-center gap-2 text-sm font-bold text-glass-primary">
            <span className="shrink-0" aria-hidden="true">
              {icon}
            </span>
            <h4 className="leading-snug">{title}</h4>
          </div>

          <p className="text-xs text-glass-secondary leading-relaxed m3e-text-pretty">
            {description}
          </p>
        </div>

        <div className="shrink-0 pt-0.5">
          <BrutalistSwitch
            checked={checked}
            onChange={onChange}
            disabled={disabled}
            size="md"
            variant={switchVariant}
            aria-label={switchAriaLabel}
          />
        </div>
      </div>

      {legalDisclosureTitle && legalDisclosureContent && (
        <DisclosurePanel
          summary={legalDisclosureTitle}
          icon={legalDisclosureIcon}
          tone={legalDisclosureTone}
        >
          {legalDisclosureContent}
        </DisclosurePanel>
      )}
    </StealthCard>
  );
};
