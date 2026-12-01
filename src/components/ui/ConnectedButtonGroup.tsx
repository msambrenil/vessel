"use client";

import React from "react";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  VESSEL_TOKENS,
  updateInteractiveSpecularPointer,
} from "./design-system/tokens";

export interface ConnectedButtonOption<T extends string = string> {
  value: T;
  label: React.ReactNode;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
  title?: string;
  disabled?: boolean;
  testId?: string;
}

export interface ConnectedButtonGroupProps<T extends string = string> {
  options: ConnectedButtonOption<T>[];
  value: T;
  onChange: (next: T) => void;
  ariaLabel?: string;
  size?: "sm" | "md";
  scheme?: "expressive" | "standard";
  variant?: "default" | "violet";
  className?: string;
  testId?: string;
}

/**
 * M3 Expressive Connected Button Group (CSS-First, Zero JS spring overhead).
 * Replaces deprecated SegmentedButton: active items smoothly expand (1 -> 1.18)
 * and morph radius (control <-> full) using --ease-m3e-fast-spatial.
 */
export function ConnectedButtonGroup<T extends string = string>({
  options,
  value,
  onChange,
  ariaLabel = "Opciones conectadas",
  size = "md",
  scheme = "expressive",
  variant = "default",
  className = "",
  testId = "connected-button-group",
}: ConnectedButtonGroupProps<T>) {
  const handleSelect = (opt: ConnectedButtonOption<T>) => {
    if (opt.disabled) return;
    audioEngine.playPulse();
    onChange(opt.value);
  };

  const isSmall = size === "sm";

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      data-testid={testId}
      className={`m3e-connected-group ${VESSEL_TOKENS.materials.satinWell} select-none touch-manipulation ${
        variant === "violet" ? "ring-1 ring-inset ring-electricViolet/25" : ""
      } ${className}`.trim()}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        const activeClasses =
          variant === "violet"
            ? "bg-electricViolet text-white shadow-violet-soft font-semibold"
            : `${VESSEL_TOKENS.materials.lens} text-glass-primary font-semibold`;

        return (
          <button
            key={opt.value}
            type="button"
            disabled={opt.disabled}
            aria-pressed={active}
            title={opt.title}
            data-testid={opt.testId || `connected-opt-${opt.value}`}
            onClick={() => handleSelect(opt)}
            onPointerMove={updateInteractiveSpecularPointer}
            className={`${
              scheme === "expressive" ? "m3e-connected-item" : "flex-1 min-w-0 min-h-[44px] rounded-[12px] transition-colors duration-150"
            } ${VESSEL_TOKENS.materials.interactive} inline-flex items-center justify-center gap-1.5 px-3 ${
              isSmall ? "min-h-9 text-xs py-1.5" : "min-h-[44px] sm:min-h-10 text-xs sm:text-sm py-2"
            } font-sans tracking-[-0.01em] border-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-40 disabled:cursor-not-allowed ${
              active
                ? activeClasses
                : "text-glass-muted font-medium hover:text-glass-primary hover:bg-obsidian-hover/45"
            }`.trim()}
          >
            {opt.icon && (
              <span className="inline-flex shrink-0" aria-hidden="true">
                {opt.icon}
              </span>
            )}
            <span className="truncate">{opt.label}</span>
            {opt.badge}
          </button>
        );
      })}
    </div>
  );
}
