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
      ? "cinema-satin-pill !bg-[#0A0814]/82 text-purple-300 ring-1 ring-inset ring-purple-500/25"
      : "cinema-satin-pill text-neutral-200 ring-1 ring-inset ring-white/[0.10]"
    : isRemote
    ? "liquid-glass-pill text-electricViolet-glow ring-1 ring-inset ring-electricViolet/25"
    : "liquid-glass-pill text-glass-secondary ring-1 ring-inset ring-glass-rim";

  return (
    <div
      data-testid={testId}
      data-cinema-surface={isCinema ? "true" : undefined}
      onClick={(e) => e.stopPropagation()}
      title={title}
      className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full shadow-sm font-mono text-[10px] font-semibold tracking-[0.02em] border-0 cursor-default select-none transition-all whitespace-nowrap flex-shrink-0 ${surfaceClasses} ${blurClasses} ${className}`.trim()}
    >
      {/* Body State indicator dot */}
      <span
        aria-hidden="true"
        className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
          bodyState === "open"
            ? "bg-mintNeon shadow-mint-glow animate-pulse"
            : bodyState === "occupied"
            ? "bg-bloodNeon shadow-blood-glow"
            : "bg-purple-400"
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
