"use client";

import React from "react";
import { motion } from "framer-motion";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  VESSEL_TOKENS,
  updateInteractiveSpecularPointer,
} from "./design-system/tokens";

export interface SortOption<T extends string> {
  id: T;
  label: string;
  icon?: string | React.ReactNode;
  title?: string;
}

export interface SortSegmentedControlProps<T extends string> {
  options: SortOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
  testId?: string;
  size?: "default" | "sm";
}

export function SortSegmentedControl<T extends string>({
  options,
  value,
  onChange,
  className = "",
  testId = "sort-segmented-control",
  size = "default",
}: SortSegmentedControlProps<T>) {
  const reactId = React.useId();
  const radioGroupId = `sort-control-${reactId}`;

  const handleSelect = (id: T) => {
    audioEngine.playPulse();
    onChange(id);
  };

  const handleKeyDown = (e: React.KeyboardEvent, currentIndex: number) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      handleSelect(options[(currentIndex + 1) % options.length].id);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      handleSelect(
        options[(currentIndex - 1 + options.length) % options.length].id
      );
    } else if (e.key === "Home") {
      e.preventDefault();
      handleSelect(options[0].id);
    } else if (e.key === "End") {
      e.preventDefault();
      handleSelect(options[options.length - 1].id);
    }
  };

  const isSmall = size === "sm";

  return (
    <div
      data-testid={testId}
      role="radiogroup"
      aria-label="Criterio de ordenamiento"
      className={`flex items-center gap-1 w-full ${VESSEL_TOKENS.materials.satinWell} border-0 ${VESSEL_TOKENS.concentric.segmented.outer} ${VESSEL_TOKENS.concentric.segmented.padding} font-sans select-none touch-manipulation ${className}`.trim()}
    >
      {options.map((opt, index) => {
        const isSelected = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            role="radio"
            aria-checked={isSelected}
            data-testid={`sort-option-${opt.id}`}
            onClick={() => handleSelect(opt.id)}
            onPointerMove={updateInteractiveSpecularPointer}
            onKeyDown={(e) => handleKeyDown(e, index)}
            title={opt.title}
            className={`relative flex-1 ${
              isSmall
                ? `min-h-9 text-xs py-1.5 px-2.5 ${VESSEL_TOKENS.touch.hitSlopY}`
                : "min-h-[44px] text-xs sm:text-sm py-2 px-3"
            } ${
              VESSEL_TOKENS.concentric.segmented.inner
            } ${VESSEL_TOKENS.materials.interactive} transition-colors duration-150 cursor-pointer flex items-center justify-center gap-1.5 font-sans tracking-[-0.01em] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary active:scale-[0.97] border-0 ${
              isSelected
                ? "text-glass-primary font-semibold"
                : "text-glass-muted font-medium hover:text-glass-primary hover:bg-obsidian-hover/45"
            }`}
          >
            {isSelected && (
              <motion.div
                layoutId={radioGroupId}
                className={`absolute inset-0 ${VESSEL_TOKENS.concentric.segmented.inner} ${VESSEL_TOKENS.materials.lens} pointer-events-none`}
                transition={VESSEL_TOKENS.motion.lensLiquidSpring}
              />
            )}
            <span className="relative z-10 flex items-center justify-center gap-1.5">
              {opt.icon && (
                <span className="text-sm shrink-0" aria-hidden="true">
                  {opt.icon}
                </span>
              )}
              <span className="truncate">{opt.label}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
