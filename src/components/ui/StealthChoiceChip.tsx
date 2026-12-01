"use client";

import React from "react";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  VESSEL_TOKENS,
  updateInteractiveSpecularPointer,
} from "./design-system/tokens";

export type StealthChoiceChipVariant =
  | "violet"
  | "emerald"
  | "crimson"
  | "amber"
  | "neutral";

export type StealthChoiceChipSize = "sm" | "md";

export interface StealthChoiceChipProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
  active?: boolean;
  label?: React.ReactNode;
  variant?: StealthChoiceChipVariant;
  activeStyle?: "solid" | "tinted";
  size?: StealthChoiceChipSize;
  icon?: React.ReactNode;
  count?: number;
  soundEffect?: "pulse" | "subbass" | "none";
  testId?: string;
}

const solidActiveVariants: Record<StealthChoiceChipVariant, string> = {
  violet:
    "bg-electricViolet text-white font-semibold shadow-[inset_0_1px_0_0_rgba(255,255,255,0.24),0_4px_14px_rgba(224,90,71,0.28)]",
  emerald:
    "bg-emerald-600 text-white font-semibold shadow-[inset_0_1px_0_0_rgba(255,255,255,0.24),0_4px_14px_rgba(46,125,91,0.28)]",
  crimson:
    "bg-bloodNeon text-white font-semibold shadow-[inset_0_1px_0_0_rgba(255,255,255,0.24),0_4px_14px_rgba(214,61,66,0.28)]",
  amber:
    "bg-amber-600 text-white font-semibold shadow-[inset_0_1px_0_0_rgba(255,255,255,0.24),0_4px_14px_rgba(196,116,36,0.28)]",
  neutral:
    "bg-glass-primary text-glass-canvas font-semibold shadow-card-elevation",
};

const tintedActiveVariants: Record<StealthChoiceChipVariant, string> = {
  violet:
    "bg-electricViolet/15 text-[var(--vessel-accent-ink)] font-semibold ring-1 ring-inset ring-electricViolet/35",
  emerald:
    "bg-mintNeon/15 text-[var(--vessel-sage-ink)] font-semibold ring-1 ring-inset ring-mintNeon/35",
  crimson:
    "bg-bloodNeon/15 text-[var(--vessel-crimson-ink)] font-semibold ring-1 ring-inset ring-bloodNeon/35",
  amber:
    "bg-champagneGold/15 text-[var(--vessel-amber-ink)] font-semibold ring-1 ring-inset ring-champagneGold/35",
  neutral:
    "bg-obsidian-hover text-glass-primary font-semibold ring-1 ring-inset ring-glass-rim",
};

const sizeVariants: Record<StealthChoiceChipSize, string> = {
  sm: `min-h-[36px] px-3 py-1.5 text-xs gap-1.5 ${VESSEL_TOKENS.touch.hitSlopY}`,
  md: "min-h-[44px] px-4 py-2 text-sm gap-2",
};

const StealthChoiceChipBase = React.forwardRef<
  HTMLButtonElement,
  StealthChoiceChipProps
>(
  (
    {
      selected,
      active,
      label,
      variant = "violet",
      activeStyle = "solid",
      size = "md",
      icon,
      count,
      soundEffect = "pulse",
      disabled = false,
      type = "button",
      testId,
      onClick,
      onPointerMove,
      className = "",
      children,
      ...props
    },
    ref
  ) => {
    const isSelected = Boolean(selected ?? active);

    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      if (disabled) return;
      if (soundEffect === "pulse") {
        audioEngine.playPulse();
      } else if (soundEffect === "subbass") {
        audioEngine.playSubBass(60);
      }
      onClick?.(e);
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
      if (!disabled) {
        updateInteractiveSpecularPointer(e);
      }
      onPointerMove?.(e);
    };

    const resolvedTestId =
      testId ||
      ((props as Record<string, unknown>)["data-testid"] as string | undefined);

    const activeClasses =
      activeStyle === "tinted"
        ? tintedActiveVariants[variant]
        : solidActiveVariants[variant];

    const idleClasses = `${VESSEL_TOKENS.materials.pill} bg-obsidian-card/70 text-glass-secondary font-medium hover:bg-obsidian-hover/75 hover:text-glass-primary border-0`;

    return (
      <button
        ref={ref}
        type={type}
        aria-pressed={isSelected}
        disabled={disabled}
        data-testid={resolvedTestId}
        onClick={handleClick}
        onPointerMove={handlePointerMove}
        className={`relative inline-flex items-center justify-center rounded-full border-0 font-sans tracking-[-0.01em] transition-all duration-150 cursor-pointer select-none touch-manipulation ${
          VESSEL_TOKENS.materials.interactive
        } ${
          VESSEL_TOKENS.motion.pulseTactile
        } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100 ${
          sizeVariants[size]
        } ${isSelected ? activeClasses : idleClasses} ${className}`.trim()}
        {...props}
      >
        {icon && (
          <span className="inline-flex shrink-0 leading-none" aria-hidden="true">
            {icon}
          </span>
        )}
        <span className="truncate">{label ?? children}</span>
        {typeof count === "number" && count > 0 && (
          <span
            className={`text-[11px] px-1.5 py-0.5 rounded-full font-sans tabular-nums shrink-0 ${
              isSelected
                ? "bg-black/20 text-white font-semibold"
                : "bg-obsidian-hover text-glass-muted"
            }`}
          >
            {count}
          </span>
        )}
      </button>
    );
  }
);

StealthChoiceChipBase.displayName = "StealthChoiceChip";

export const StealthChoiceChip = React.memo(StealthChoiceChipBase);
export type ChoiceChipProps = StealthChoiceChipProps;
export const ChoiceChip = StealthChoiceChip;
