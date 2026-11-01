"use client";

import React from "react";
import { TacticalBadge, TacticalBadgeVariant } from "./TacticalBadge";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  VESSEL_TOKENS,
  updateInteractiveSpecularPointer,
} from "./design-system/tokens";

export interface TacticalMenuItemProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: React.ReactNode;
  iconBgClass?: string;
  title: string;
  subtitle?: string;
  badge?: React.ReactNode;
  badgeVariant?: TacticalBadgeVariant;
  badgeClassName?: string;
  soundEffect?: "pulse" | "subbass" | "none";
  destructive?: boolean;
}

/**
 * TacticalMenuItem — Canonical Obsidian Stealth Craft menu item for dropdowns and action sheets.
 * Guarantees a minimum 44x44px touch target, semantic role="menuitem", focus-visible ring,
 * and integrated SubBassAudioEngine feedback.
 */
export const TacticalMenuItem = React.forwardRef<
  HTMLButtonElement,
  TacticalMenuItemProps
>(
  (
    {
      icon,
      iconBgClass,
      title,
      subtitle,
      badge,
      badgeVariant,
      badgeClassName = "",
      soundEffect = "pulse",
      destructive = false,
      onClick,
      onPointerMove,
      disabled = false,
      className = "",
      type = "button",
      ...props
    },
    ref
  ) => {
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

    const resolvedIconBg =
      iconBgClass ||
      (destructive
        ? "bg-bloodNeon/15 text-bloodNeon ring-1 ring-inset ring-bloodNeon/25"
        : "bg-obsidian-card text-glass-secondary ring-1 ring-inset ring-glass-rim");

    const colorClasses = destructive
      ? "hover:bg-bloodNeon/15 active:bg-bloodNeon/25 text-bloodNeon"
      : "hover:bg-obsidian-hover/65 active:bg-obsidian-hover";

    return (
      <button
        ref={ref}
        type={type}
        role="menuitem"
        disabled={disabled}
        onClick={handleClick}
        onPointerMove={handlePointerMove}
        className={`relative min-h-[44px] w-full flex items-center justify-between px-3 py-2.5 ${VESSEL_TOKENS.radii.control} ${VESSEL_TOKENS.materials.interactive} border-0 bg-transparent ${colorClasses} active:scale-[0.985] transition-all duration-150 text-left cursor-pointer select-none group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100 ${className}`.trim()}
        {...props}
      >
        <div className="flex items-center gap-3 min-w-0 flex-1 pr-2">
          {icon && (
            <div
              className={`w-9 h-9 rounded-[10px] flex items-center justify-center border-0 flex-shrink-0 transition-transform group-active:scale-95 ${resolvedIconBg}`}
            >
              {icon}
            </div>
          )}
          <div className="flex flex-col min-w-0">
            <span
              className={`text-sm font-sans font-semibold tracking-[-0.01em] truncate ${
                destructive
                  ? "text-bloodNeon group-hover:text-bloodNeon-glow"
                  : "text-glass-primary"
              }`}
            >
              {title}
            </span>
            {subtitle && (
              <span className="text-xs font-sans text-glass-muted truncate leading-snug">
                {subtitle}
              </span>
            )}
          </div>
        </div>

        {badge &&
          (typeof badge === "string" && badgeVariant ? (
            <TacticalBadge
              variant={badgeVariant}
              size="xs"
              className={`flex-shrink-0 ${badgeClassName}`.trim()}
            >
              <span>{badge}</span>
            </TacticalBadge>
          ) : (
            <span
              className={`text-[11px] font-sans font-semibold tracking-[-0.01em] px-2 py-0.5 rounded-full flex-shrink-0 ${badgeClassName}`.trim()}
            >
              {badge}
            </span>
          ))}
      </button>
    );
  }
);

TacticalMenuItem.displayName = "TacticalMenuItem";

export type StealthMenuItemProps = TacticalMenuItemProps;
export type MenuItemProps = TacticalMenuItemProps;
export const StealthMenuItem = TacticalMenuItem;
export const MenuItem = TacticalMenuItem;
