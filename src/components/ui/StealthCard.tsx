"use client";

import React from "react";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  VESSEL_TOKENS,
  updateInteractiveSpecularPointer,
} from "./design-system/tokens";

export type StealthCardTone =
  | "surface"
  | "card"
  | "deep"
  | "hover"
  | "violet"
  | "emerald"
  | "crimson"
  | "amber"
  | "glass";

export type StealthCardPadding = "none" | "sm" | "md" | "lg";
export type StealthCardRadius = "md" | "lg" | "xl";

export interface StealthCardProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "onClick"> {
  tone?: StealthCardTone;
  padding?: StealthCardPadding;
  radius?: StealthCardRadius;
  interactive?: boolean;
  elevated?: boolean;
  accented?: boolean;
  cinemaSurface?: boolean;
  as?: "div" | "section" | "article" | "button";
  onClick?: (e: React.MouseEvent<HTMLElement>) => void;
  disabled?: boolean;
  soundEffect?: "pulse" | "subbass" | "vault" | "none";
  type?: "button" | "submit" | "reset";
  testId?: string;
}

const toneBaseClasses: Record<StealthCardTone, string> = {
  surface: `bg-obsidian-surface text-glass-primary ${VESSEL_TOKENS.materials.satinCard}`,
  card: `bg-obsidian-card text-glass-primary ${VESSEL_TOKENS.materials.satinCard}`,
  deep: `[--vessel-tone-bg:var(--vessel-satin-well-bg)] bg-obsidian-deep text-glass-primary ${VESSEL_TOKENS.materials.satinCard}`,
  hover: `[--vessel-tone-bg:var(--vessel-hex-hover)] bg-obsidian-hover text-glass-primary ${VESSEL_TOKENS.materials.satinCard}`,
  violet: `[--vessel-tone-bg:var(--vessel-accent-subtle)] bg-electricViolet/12 text-glass-primary ring-1 ring-inset ring-electricViolet/25 ${VESSEL_TOKENS.materials.satinCard}`,
  emerald: `[--vessel-tone-bg:var(--vessel-sage-subtle)] bg-mintNeon/12 text-glass-primary ring-1 ring-inset ring-mintNeon/25 ${VESSEL_TOKENS.materials.satinCard}`,
  crimson: `[--vessel-tone-bg:var(--vessel-crimson-subtle)] bg-bloodNeon/12 text-glass-primary ring-1 ring-inset ring-bloodNeon/25 ${VESSEL_TOKENS.materials.satinCard}`,
  amber: `[--vessel-tone-bg:var(--vessel-amber-subtle)] bg-champagneGold/12 text-glass-primary ring-1 ring-inset ring-champagneGold/25 ${VESSEL_TOKENS.materials.satinCard}`,
  glass: `text-glass-primary ${VESSEL_TOKENS.materials.hud}`,
};

const toneHoverClasses: Record<StealthCardTone, string> = {
  surface: "hover:bg-obsidian-card",
  card: "hover:bg-obsidian-hover",
  deep: "hover:bg-obsidian-surface",
  hover: "hover:bg-concrete",
  violet: "hover:bg-electricViolet/22 hover:ring-electricViolet/40",
  emerald: "hover:bg-mintNeon/22 hover:ring-mintNeon/40",
  crimson: "hover:bg-bloodNeon/22 hover:ring-bloodNeon/40",
  amber: "hover:bg-champagneGold/22 hover:ring-champagneGold/40",
  glass: "hover:bg-obsidian-hover/65",
};

const paddingClasses: Record<StealthCardPadding, string> = {
  none: "p-0",
  sm: "p-3",
  md: "p-4",
  lg: "p-5 sm:p-6",
};

const radiusClasses: Record<StealthCardRadius, string> = {
  md: VESSEL_TOKENS.radii.control,
  lg: VESSEL_TOKENS.radii.card,
  xl: VESSEL_TOKENS.radii.xl,
};

const StealthCardBase = React.forwardRef<HTMLElement, StealthCardProps>(
  (
    {
      tone = "card",
      padding = "md",
      radius = "lg",
      interactive = false,
      elevated = true,
      accented = false,
      cinemaSurface = false,
      as,
      onClick,
      onPointerMove,
      disabled = false,
      soundEffect = "pulse",
      type = "button",
      testId,
      className = "",
      children,
      ...props
    },
    ref
  ) => {
    const isButton = Boolean(onClick) || as === "button";
    const isInteractive = interactive || isButton;

    const handleClick = (e: React.MouseEvent<HTMLElement>) => {
      if (disabled) return;
      if (isButton) {
        if (soundEffect === "pulse") {
          audioEngine.playPulse();
        } else if (soundEffect === "subbass") {
          audioEngine.playSubBass(65);
        } else if (soundEffect === "vault") {
          audioEngine.playVaultUnlock();
        }
      }
      onClick?.(e);
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
      if (isInteractive && !disabled) {
        updateInteractiveSpecularPointer(e);
      }
      onPointerMove?.(e);
    };

    const resolvedTestId =
      testId ||
      ((props as Record<string, unknown>)["data-testid"] as string | undefined);

    const accentedClass = accented
      ? "ring-1 ring-inset ring-electricViolet/30"
      : "";

    const commonClasses = `border-0 ${radiusClasses[radius]} ${toneBaseClasses[tone]} ${
      isInteractive
        ? `relative ${VESSEL_TOKENS.materials.interactive} ${toneHoverClasses[tone]}`
        : ""
    } ${paddingClasses[padding]} ${
      elevated ? VESSEL_TOKENS.elevation.card : ""
    } ${accentedClass} font-sans transition-all duration-200`;

    if (isButton) {
      return (
        <button
          ref={ref as React.Ref<HTMLButtonElement>}
          type={type}
          disabled={disabled}
          data-testid={resolvedTestId}
          data-cinema-surface={cinemaSurface ? "true" : undefined}
          data-widget-accented={accented ? "true" : undefined}
          onClick={handleClick}
          onPointerMove={handlePointerMove}
          className={`relative min-h-[44px] text-left w-full ${commonClasses} cursor-pointer select-none touch-manipulation ${VESSEL_TOKENS.motion.cardTactile} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100 ${className}`.trim()}
          {...(props as React.ButtonHTMLAttributes<HTMLButtonElement>)}
        >
          {children}
        </button>
      );
    }

    const Element = (as || "div") as "div" | "section" | "article";

    return (
      <Element
        ref={ref as React.Ref<HTMLDivElement>}
        data-testid={resolvedTestId}
        data-cinema-surface={cinemaSurface ? "true" : undefined}
        data-widget-accented={accented ? "true" : undefined}
        onPointerMove={isInteractive ? handlePointerMove : onPointerMove}
        className={`${commonClasses} ${className}`.trim()}
        {...(props as React.HTMLAttributes<HTMLDivElement>)}
      >
        {children}
      </Element>
    );
  }
);

StealthCardBase.displayName = "StealthCard";

export const StealthCard = React.memo(StealthCardBase);
export type SurfaceCardProps = StealthCardProps;
export const SurfaceCard = StealthCard;
