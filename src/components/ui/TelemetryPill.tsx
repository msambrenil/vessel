"use client";

import React from "react";
import { Clock, Satellite, Zap } from "lucide-react";
import { BodyState } from "@/types/vessel";

export type TelemetryPillStatusMode = "default" | "ready" | "live";

export interface TelemetryPillProps {
  bodyState?: BodyState;
  distanceLabel: string;
  statusMode?: TelemetryPillStatusMode;
  statusLabel?: string;
  isRemote?: boolean;
  remoteLabel?: string;
  surfaceMode?: "cinema" | "adaptive";
  /** Omit backdrop-filter on dense grids (e.g. ProfileCard) to preserve the 1-shader-per-card GPU budget */
  noBlur?: boolean;
  title?: string;
  ariaLabel?: string;
  className?: string;
  testId?: string;
}

export const TelemetryPill: React.FC<TelemetryPillProps> = ({
  bodyState = "open",
  distanceLabel,
  statusMode = "default",
  statusLabel,
  isRemote = false,
  remoteLabel = "REMOTO",
  surfaceMode = "cinema",
  noBlur = false,
  title,
  ariaLabel,
  className = "",
  testId = "distance-telemetry-pill",
}) => {
  const isCinema = surfaceMode === "cinema";
  const blurClasses = noBlur ? "" : "backdrop-blur-md backdrop-saturate-150";
  const hasUnifiedStatus = statusMode !== "default" && Boolean(statusLabel);

  const surfaceClasses =
    statusMode === "ready"
      ? "bg-[#E05A47]/92 text-white ring-1 ring-inset ring-white/25"
      : statusMode === "live"
      ? isCinema
        ? "!bg-[#2A1E24]/90 text-[#FFD2C8] ring-1 ring-inset ring-[#EC6B56]/40"
        : "liquid-glass-pill text-[var(--vessel-accent-ink)] ring-1 ring-inset ring-electricViolet/30"
      : isCinema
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
      aria-label={ariaLabel}
      className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full shadow-sm font-sans text-[11px] font-semibold tabular-nums tracking-[-0.01em] border-0 cursor-default select-none transition-all whitespace-nowrap flex-shrink-0 ${surfaceClasses} ${blurClasses} ${className}`.trim()}
    >
      {hasUnifiedStatus ? (
        <>
          {statusMode === "ready" ? (
            <Zap className="w-2.5 h-2.5 fill-current shrink-0" aria-hidden="true" />
          ) : (
            <Clock
              className={`w-2.5 h-2.5 shrink-0 ${
                isCinema ? "text-[#FF8D7A]" : "text-[var(--vessel-accent-ink)]"
              }`}
              aria-hidden="true"
            />
          )}
          <span>{statusLabel}</span>
          <span aria-hidden="true" className="opacity-70">
            ·
          </span>
        </>
      ) : (
        /* Body State indicator dot */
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
      )}

      {/* Vector Satellite icon for out-of-range profiles */}
      {isRemote && <Satellite className="w-3 h-3 shrink-0" aria-hidden="true" />}

      {/* S2 discretized distance telemetry */}
      <span>{distanceLabel}</span>

      {/* Remote signal tag */}
      {isRemote && (
        <span
          className={`text-[9.5px] font-semibold ml-0.5 ${
            statusMode === "ready" ? "text-white/90" : "text-electricViolet-glow"
          }`}
        >
          {remoteLabel}
        </span>
      )}
    </div>
  );
};
