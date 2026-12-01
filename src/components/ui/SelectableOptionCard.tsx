"use client";

import React from "react";
import { CheckCircle2 } from "lucide-react";
import { twMerge } from "tailwind-merge";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  VESSEL_TOKENS,
  updateInteractiveSpecularPointer,
} from "./design-system/tokens";

export interface SelectableOptionCardProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
  selected: boolean;
  onSelect: () => void;
  role?: "radio" | "button";
  disabled?: boolean;
  soundEffect?: "pulse" | "none";
  className?: string;
  testId?: string;
  "data-testid"?: string;
}

/**
 * Dual-Theme Apple Liquid Glass selectable option/radio card primitive.
 * Replaces ad-hoc full-width button blocks with consistent concentric radii,
 * adaptive Light/Dark selection rings, >=44px hit area, and clear check indicators.
 */
export const SelectableOptionCard: React.FC<SelectableOptionCardProps> = ({
  title,
  description,
  icon,
  badge,
  selected,
  onSelect,
  role = "radio",
  disabled = false,
  soundEffect = "pulse",
  className = "",
  testId,
  "data-testid": dataTestId,
}) => {
  const resolvedTestId = testId || dataTestId;

  const handleClick = () => {
    if (disabled) return;
    if (soundEffect === "pulse") {
      audioEngine.playPulse?.();
    }
    onSelect();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!disabled) {
      updateInteractiveSpecularPointer(e);
    }
  };

  const roleAriaProps =
    role === "radio"
      ? ({ role: "radio", "aria-checked": selected } as const)
      : ({ "aria-pressed": selected } as const);

  return (
    <button
      type="button"
      disabled={disabled}
      data-testid={resolvedTestId}
      onClick={handleClick}
      onPointerMove={handlePointerMove}
      {...roleAriaProps}
      className={twMerge(
        `group relative w-full min-h-[44px] p-3.5 ${VESSEL_TOKENS.radii.control} ${VESSEL_TOKENS.materials.satinCard} ${VESSEL_TOKENS.materials.interactive} border-0 flex items-start justify-between gap-3 text-left font-sans transition-all duration-200 cursor-pointer select-none touch-manipulation active:scale-[0.988] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100`,
        selected
          ? "bg-electricViolet/12 ring-2 ring-inset ring-electricViolet/60 shadow-[0_6px_18px_-4px_rgba(224,90,71,0.22)]"
          : "bg-obsidian-card hover:bg-obsidian-hover/80 text-glass-secondary hover:text-glass-primary",
        className
      )}
    >
      <div className="flex items-start gap-3 min-w-0 flex-1">
        {icon && (
          <div
            aria-hidden="true"
            className={`w-9 h-9 rounded-[10px] flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
              selected
                ? "bg-electricViolet text-white shadow-xs"
                : "satin-well-input text-glass-secondary group-hover:text-glass-primary"
            }`}
          >
            {icon}
          </div>
        )}

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`text-xs sm:text-sm font-semibold tracking-[-0.01em] ${
                selected ? "text-glass-primary" : "text-glass-primary"
              }`}
            >
              {title}
            </span>
            {badge}
          </div>

          {description && (
            <p className="text-xs font-sans text-glass-secondary leading-relaxed">
              {description}
            </p>
          )}
        </div>
      </div>

      <span
        aria-hidden="true"
        className="shrink-0 mt-1 flex items-center justify-center"
      >
        {selected ? (
          <CheckCircle2 className="w-5 h-5 text-[var(--vessel-accent-ink)] stroke-[2.25]" />
        ) : (
          <span className="w-4 h-4 rounded-full ring-2 ring-inset ring-glass-rim block" />
        )}
      </span>
    </button>
  );
};
