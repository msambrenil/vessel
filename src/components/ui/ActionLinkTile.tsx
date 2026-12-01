"use client";

import React from "react";
import { ChevronRight } from "lucide-react";
import { twMerge } from "tailwind-merge";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  VESSEL_TOKENS,
  updateInteractiveSpecularPointer,
} from "./design-system/tokens";

export type ActionLinkTileTone =
  | "default"
  | "violet"
  | "emerald"
  | "amber"
  | "crimson";

export interface ActionLinkTileProps {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  icon?: React.ReactNode;
  trailing?: React.ReactNode;
  badge?: React.ReactNode;
  tone?: ActionLinkTileTone;
  prominent?: boolean;
  href?: string;
  target?: string;
  rel?: string;
  onClick?: () => void;
  disabled?: boolean;
  soundEffect?: "pulse" | "none";
  ariaLabel?: string;
  className?: string;
  testId?: string;
  "data-testid"?: string;
}

const TONE_MAP: Record<
  ActionLinkTileTone,
  { container: string; iconWrap: string; trailing: string }
> = {
  default: {
    container: `${VESSEL_TOKENS.materials.satinCard} bg-obsidian-card hover:bg-obsidian-hover/85 text-glass-primary`,
    iconWrap: "satin-well-input text-glass-primary",
    trailing: "text-glass-muted group-hover:text-glass-primary",
  },
  violet: {
    container: `${VESSEL_TOKENS.materials.satinCard} bg-obsidian-card hover:bg-electricViolet/10 ring-1 ring-inset ring-electricViolet/20 text-glass-primary`,
    iconWrap: "bg-electricViolet/15 text-[var(--vessel-accent-ink)]",
    trailing: "text-[var(--vessel-accent-ink)]",
  },
  emerald: {
    container: `${VESSEL_TOKENS.materials.satinCard} bg-obsidian-card hover:bg-emerald-500/10 ring-1 ring-inset ring-emerald-500/20 text-glass-primary`,
    iconWrap: "bg-emerald-500/15 text-[var(--vessel-sage-ink)]",
    trailing: "text-[var(--vessel-sage-ink)]",
  },
  amber: {
    container: `${VESSEL_TOKENS.materials.satinCard} bg-obsidian-card hover:bg-amber-500/10 ring-1 ring-inset ring-amber-500/20 text-glass-primary`,
    iconWrap: "bg-amber-500/15 text-[var(--vessel-amber-ink)]",
    trailing: "text-[var(--vessel-amber-ink)]",
  },
  crimson: {
    container: `${VESSEL_TOKENS.materials.satinCard} bg-obsidian-card hover:bg-bloodNeon/12 ring-1 ring-inset ring-bloodNeon/25 text-glass-primary`,
    iconWrap: "bg-bloodNeon/15 text-[var(--vessel-crimson-ink)]",
    trailing: "text-[var(--vessel-crimson-ink)]",
  },
};

const PROMINENT_MAP: Record<
  ActionLinkTileTone,
  { container: string; iconWrap: string; trailing: string }
> = {
  default: {
    container:
      "bg-glass-primary text-glass-canvas hover:brightness-105 shadow-card-elevation",
    iconWrap: "bg-white/15 text-glass-canvas",
    trailing: "text-glass-canvas/90",
  },
  violet: {
    container:
      "bg-electricViolet hover:bg-electricViolet-glow text-white shadow-[inset_0_1px_0_0_rgba(255,255,255,0.26),0_8px_22px_-4px_rgba(224,90,71,0.34)]",
    iconWrap: "bg-white/20 text-white",
    trailing: "text-white/90",
  },
  emerald: {
    container:
      "bg-emerald-600 hover:bg-emerald-500 text-white shadow-[inset_0_1px_0_0_rgba(255,255,255,0.26),0_8px_22px_-4px_rgba(46,125,91,0.30)]",
    iconWrap: "bg-white/20 text-white",
    trailing: "text-white/90",
  },
  amber: {
    container:
      "bg-amber-600 hover:bg-amber-500 text-white shadow-[inset_0_1px_0_0_rgba(255,255,255,0.26),0_8px_22px_-4px_rgba(196,116,36,0.30)]",
    iconWrap: "bg-white/20 text-white",
    trailing: "text-white/90",
  },
  crimson: {
    container:
      "bg-bloodNeon hover:bg-bloodNeon-glow text-white shadow-[inset_0_1px_0_0_rgba(255,255,255,0.26),0_8px_22px_-4px_rgba(214,61,66,0.34)]",
    iconWrap: "bg-white/20 text-white",
    trailing: "text-white/90",
  },
};

/**
 * Dual-Theme Apple Liquid Glass action/link tile primitive.
 * Supports semantic `<a href="...">` (e.g. `tel:`, external URLs) and `<button type="button">`
 * navigation/action tiles with concentric radii, >=52px hit area, and specular pointer glow.
 */
export const ActionLinkTile: React.FC<ActionLinkTileProps> = ({
  title,
  subtitle,
  icon,
  trailing,
  badge,
  tone = "default",
  prominent = false,
  href,
  target,
  rel,
  onClick,
  disabled = false,
  soundEffect = "pulse",
  ariaLabel,
  className = "",
  testId,
  "data-testid": dataTestId,
}) => {
  const styles = prominent ? PROMINENT_MAP[tone] : TONE_MAP[tone];
  const resolvedTestId = testId || dataTestId;

  const handleInteraction = () => {
    if (disabled) return;
    if (soundEffect === "pulse") {
      audioEngine.playPulse?.();
    }
    onClick?.();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!disabled) {
      updateInteractiveSpecularPointer(e);
    }
  };

  const baseClasses = twMerge(
    `group relative w-full min-h-[52px] px-3.5 py-3 ${VESSEL_TOKENS.radii.control} ${VESSEL_TOKENS.materials.interactive} border-0 flex items-center justify-between gap-3 text-left font-sans transition-all duration-200 cursor-pointer select-none touch-manipulation active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100`,
    styles.container,
    className
  );

  const innerContent = (
    <>
      <div className="flex items-center gap-3 min-w-0 flex-1">
        {icon && (
          <div
            aria-hidden="true"
            className={`w-9 h-9 rounded-[10px] flex items-center justify-center shrink-0 transition-transform duration-200 group-active:scale-95 ${styles.iconWrap}`}
          >
            {icon}
          </div>
        )}
        <div className="min-w-0 flex-1 space-y-0.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`text-xs sm:text-sm font-semibold tracking-[-0.01em] truncate ${
                prominent ? "text-white" : "text-glass-primary"
              }`}
            >
              {title}
            </span>
            {badge}
          </div>
          {subtitle && (
            <span
              className={`text-[11px] font-sans leading-snug block truncate ${
                prominent ? "text-white/85" : "text-glass-secondary"
              }`}
            >
              {subtitle}
            </span>
          )}
        </div>
      </div>

      <span
        aria-hidden="true"
        className={`shrink-0 flex items-center justify-center transition-transform duration-200 group-hover:translate-x-0.5 ${styles.trailing}`}
      >
        {trailing ?? <ChevronRight className="w-4 h-4" />}
      </span>
    </>
  );

  if (href && !disabled) {
    return (
      <a
        href={href}
        target={target}
        rel={rel ?? (target === "_blank" ? "noopener noreferrer" : undefined)}
        aria-label={ariaLabel}
        data-testid={resolvedTestId}
        onClick={handleInteraction}
        onPointerMove={handlePointerMove}
        className={baseClasses}
      >
        {innerContent}
      </a>
    );
  }

  return (
    <button
      type="button"
      disabled={disabled}
      aria-label={ariaLabel}
      data-testid={resolvedTestId}
      onClick={handleInteraction}
      onPointerMove={handlePointerMove}
      className={baseClasses}
    >
      {innerContent}
    </button>
  );
};
