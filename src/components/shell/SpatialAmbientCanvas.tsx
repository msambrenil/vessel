"use client";

import React from "react";

export interface SpatialAmbientCanvasProps {
  disabled?: boolean;
}

/**
 * Layer 0 GPU Spatial Ambient Light Field (Pure CSS Variable Driven — Zero Context Subscriptions).
 * Prevents flat opaque backgrounds behind Liquid Glass (iOS 26 anti-pattern),
 * providing subtle ultraviolet, indigo/glacier, and emerald/rose-quartz light pools
 * so translucent chrome, cards, and menus refract real light while scrolling in Dark & Light modes.
 */
export const SpatialAmbientCanvas: React.FC<SpatialAmbientCanvasProps> = React.memo(
  function SpatialAmbientCanvas({ disabled = false }) {
    if (disabled) return null;

    return (
      <div
        data-testid="spatial-ambient-canvas"
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden transform-gpu contain-strict"
        style={{
          backgroundImage: [
            "radial-gradient(36rem 36rem at 8% 4%, var(--vessel-aurora-1) 0%, transparent 72%)",
            "radial-gradient(34rem 34rem at 92% 24%, var(--vessel-aurora-2) 0%, transparent 72%)",
            "radial-gradient(32rem 32rem at 22% 94%, var(--vessel-aurora-3) 0%, transparent 72%)",
          ].join(", "),
        }}
      />
    );
  }
);
