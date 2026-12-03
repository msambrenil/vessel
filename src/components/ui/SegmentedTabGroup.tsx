"use client";

import React, { useId } from "react";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  VESSEL_TOKENS,
  updateInteractiveSpecularPointer,
} from "./design-system/tokens";

export interface SegmentedTabItem<T extends string = string> {
  id: T;
  label: React.ReactNode;
  icon?: React.ReactNode;
  title?: string;
  testId?: string;
  badge?: React.ReactNode;
  accentClass?: string;
  glowColor?: string;
}

export interface SegmentedTabGroupProps<T extends string = string> {
  tabs: SegmentedTabItem<T>[];
  activeTab: T;
  onChange: (id: T) => void;
  className?: string;
  size?: "sm" | "default";
  variant?: "obsidian" | "violet" | "glass" | "embedded";
  fitContent?: boolean;
  testId?: string;
  ariaLabel?: string;
  idPrefix?: string;
}

/**
 * M3 Expressive CSS-First Connected Tab Group (replaces deprecated SegmentedButton
 * Framer Motion wrappers while preserving WAI-ARIA tablist contracts).
 */
export function SegmentedTabGroup<T extends string = string>({
  tabs,
  activeTab,
  onChange,
  className = "",
  size = "default",
  variant = "obsidian",
  fitContent = false,
  testId = "segmented-tab-group",
  ariaLabel = "Selector de pestañas segmentado",
  idPrefix,
}: SegmentedTabGroupProps<T>) {
  const autoId = useId();
  const resolvedPrefix = idPrefix || autoId;
  const handleSelect = (id: T) => {
    audioEngine.playSubBass(60, 0.08);
    onChange(id);
  };

  const handleKeyDown = (e: React.KeyboardEvent, currentIndex: number) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      handleSelect(tabs[(currentIndex + 1) % tabs.length].id);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      handleSelect(tabs[(currentIndex - 1 + tabs.length) % tabs.length].id);
    } else if (e.key === "Home") {
      e.preventDefault();
      handleSelect(tabs[0].id);
    } else if (e.key === "End") {
      e.preventDefault();
      handleSelect(tabs[tabs.length - 1].id);
    }
  };

  const containerVariantClasses = {
    obsidian: `${VESSEL_TOKENS.materials.satinWell} border-0 p-1`,
    violet: `${VESSEL_TOKENS.materials.satinWell} ring-1 ring-inset ring-electricViolet/25 border-0 p-1`,
    glass: `${VESSEL_TOKENS.materials.pill} border-0 p-1`,
    embedded: "bg-transparent border-0 !p-0",
  };

  const sizeClasses = {
    sm: `min-h-9 text-xs py-1.5 px-2.5 ${VESSEL_TOKENS.touch.hitSlopY}`,
    default: `min-h-[44px] sm:min-h-10 text-xs sm:text-sm py-2 px-3`,
  };

  return (
    <div
      data-testid={testId}
      role="tablist"
      aria-label={ariaLabel}
      suppressHydrationWarning
      className={`m3e-connected-group ${
        fitContent ? "m3e-connected-group--fit overflow-x-auto no-scrollbar max-w-full" : ""
      } flex items-center gap-1 border-0 ${VESSEL_TOKENS.concentric.segmented.outer} select-none touch-manipulation ${containerVariantClasses[variant]} ${className}`.trim()}
    >
      {tabs.map((tab, index) => {
        const isActive = activeTab === tab.id;
        const activeLensClass =
          variant === "violet"
            ? VESSEL_TOKENS.materials.lensViolet
            : VESSEL_TOKENS.materials.lens;

        return (
          <button
            key={tab.id}
            id={`${resolvedPrefix}-tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={isActive}
            suppressHydrationWarning
            data-testid={tab.testId || `segmented-tab-${tab.id}`}
            onClick={() => handleSelect(tab.id)}
            onPointerMove={updateInteractiveSpecularPointer}
            onKeyDown={(e) => handleKeyDown(e, index)}
            title={tab.title}
            className={`m3e-connected-item relative ${
              fitContent ? "flex-none shrink-0 whitespace-nowrap" : "flex-1"
            } flex items-center justify-center gap-1.5 ${
              VESSEL_TOKENS.concentric.segmented.inner
            } ${VESSEL_TOKENS.materials.interactive} font-sans font-semibold tracking-[-0.01em] transition-colors duration-150 cursor-pointer select-none active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary border-0 ${
              sizeClasses[size]
            } ${
              isActive
                ? `${activeLensClass} text-glass-primary ring-1 ring-inset ring-glass-rim after:content-[''] after:absolute after:bottom-0.5 after:inset-x-3 after:h-[2px] after:rounded-full after:bg-electricViolet ${tab.accentClass || ""}`
                : "text-glass-muted hover:text-glass-primary hover:bg-obsidian-hover/45"
            }`.trim()}
            style={{
              boxShadow:
                isActive && tab.glowColor
                  ? `0 0 12px ${tab.glowColor}`
                  : undefined,
            }}
          >
            <span
              className={`relative z-10 flex items-center justify-center gap-1.5 ${
                fitContent ? "whitespace-nowrap" : "min-w-0 max-w-full"
              }`}
            >
              {tab.icon && (
                <span className="inline-flex shrink-0" aria-hidden="true">
                  {tab.icon}
                </span>
              )}
              <span className={fitContent ? "whitespace-nowrap" : "truncate max-w-full"}>
                {tab.label}
              </span>
              {tab.badge}
            </span>
          </button>
        );
      })}
    </div>
  );
}
