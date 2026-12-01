"use client";

import React from "react";

interface VesselLogoProps {
  size?: number;
  className?: string;
  showWordmark?: boolean;
  glow?: boolean;
}

/**
 * VESSEL Brand Identity (v6.1)
 * Renders the canonical `logonuevo.svg` horizontal wordmark or compact `V` emblem.
 */
export const VesselLogo: React.FC<VesselLogoProps> = ({
  size = 28,
  className = "",
  showWordmark = true,
}) => {
  const aspectRatio = showWordmark ? 718 / 282 : 298 / 278;
  const width = Math.max(18, Math.round(size * aspectRatio));

  return (
    <div
      className={`inline-flex items-center justify-center select-none shrink-0 ${className}`.trim()}
      style={{ height: `${size}px`, width: `${width}px` }}
      aria-label="VESSEL"
    >
      <img
        src={showWordmark ? "/brand/logonuevo.svg" : "/brand/logonuevo-mark.svg"}
        alt="VESSEL"
        width={width}
        height={size}
        decoding="async"
        draggable={false}
        className="h-full w-full object-contain select-none pointer-events-none"
      />
    </div>
  );
};
