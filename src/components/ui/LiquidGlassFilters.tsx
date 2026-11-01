"use client";

import React from "react";

export interface LiquidGlassFiltersProps {
  disabled?: boolean;
}

/**
 * Singleton SVG optical filter definitions for Apple iOS 26 Liquid Glass & Liquid Morph:
 * - #vessel-liquid-refraction: subtle edge refraction displacement
 * - #vessel-liquid-goo: alpha-threshold metaball droplet fusion preserving sharp foreground content
 */
export const LiquidGlassFilters: React.FC<LiquidGlassFiltersProps> = React.memo(
  function LiquidGlassFilters({ disabled = false }) {
    if (disabled) return null;

    return (
      <svg
        data-testid="liquid-glass-svg-filters"
        aria-hidden="true"
        focusable="false"
        className="sr-only pointer-events-none fixed h-0 w-0 overflow-hidden"
      >
        <defs>
          <filter
            id="vessel-liquid-goo"
            x="-15%"
            y="-15%"
            width="130%"
            height="130%"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur in="SourceGraphic" stdDeviation={7} result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 19 -8"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>
    );
  }
);
