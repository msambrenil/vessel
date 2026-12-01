"use client";

import React from "react";
import { Satellite } from "lucide-react";
import { BodyState } from "@/types/vessel";

export interface TelemetryPillProps {
  bodyState?: BodyState;
  distanceLabel: string;
  isRemote?: boolean;
  remoteLabel?: string;
  surfaceMode?: "cinema" | "adaptive";
  /** Omit backdrop-filter on dense grids (e.g. ProfileCard) to preserve the 1-shader-per-card GPU budget */
  noBlur?: boolean;
  title?: string;
  className?: string;
  testId?: string;
}

export const TelemetryPill: React.FC<TelemetryPillProps> = ({
  bodyState = "open",
  distanceLabel,
  isRemote = false,
  remoteLabel = "REMOTO",
  surfaceMode = "cinema",
  noBlur = false,
  title,
  className = "",
  testId = "distance-telemetry-pill",
}) => {
  const isCinema = surfaceMode === "cinema";
  const blurClasses = noBlur ? "" : "backdrop-blur-md backdrop-saturate-150";

  const surfaceClasses = isCinema
    ? isRemote
      ? "cinema-satin-pill !bg-[#1A1513]/85 text-[#F79480] ring-1 ring-inset ring-[#EC6B56]/30"
      : "cinema-satin-pill text-[#F5F0EA] ring-1 ring-inset ring-white/[0.12]"
    : isRemote
    ? "liquid-glass-pill text-[var(--vessel-accent-ink)] ring-1 ring-inset ring-electricViolet/25"
    : "liquid-glass-pill text-glass-secondary ring-1 ring-inset ring-glass-rim";

  return (
    <div
      data-testid={testId}
      data-cinema-surface={isCinema ? "true" : undefined}
      onClick={(e) => e.stopPropagation()}
      title={title}
      className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full shadow-sm font-sans text-[11px] font-semibold tabular-nums tracking-[-0.01em] border-0 cursor-default select-none transition-all whitespace-nowrap flex-shrink-0 ${surfaceClasses} ${blurClasses} ${className}`.trim()}
    >
      {/* Body State indicator dot */}
      <span
        aria-hidden="true"
        className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
          bodyState === "open"
            ? "bg-mintNeon animate-pulse"
            : bodyState === "occupied"
            ? "bg-bloodNeon"
            : "bg-glass-muted"
        }`}
      />

      {/* Vector Satellite icon for out-of-range profiles (>1km) */}
      {isRemote && <Satellite className="w-3 h-3 shrink-0" aria-hidden="true" />}

      {/* S2 discretized distance telemetry */}
      <span>{distanceLabel}</span>

      {/* Remote signal tag */}
      {isRemote && (
        <span className="text-[9.5px] font-semibold text-electricViolet-glow ml-0.5">
          {remoteLabel}
        </span>
      )}
    </div>
  );
};
