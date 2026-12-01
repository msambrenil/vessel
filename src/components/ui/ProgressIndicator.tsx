"use client";

import React from "react";

export interface ProgressIndicatorProps {
  value?: number; // 0..100; omit for indeterminate mode
  label?: string;
  tone?: "violet" | "emerald" | "amber" | "crimson";
  size?: "sm" | "md";
  className?: string;
}

/**
 * M3 Expressive Linear Progress Indicator featuring Non-Text Contrast (NTC)
 * physical end-stop dot on the inactive track.
 */
export const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({
  value,
  label,
  tone = "violet",
  size = "md",
  className = "",
}) => {
  const isDeterminate = typeof value === "number" && !Number.isNaN(value);
  const clamped = isDeterminate ? Math.min(Math.max(value, 0), 100) : undefined;

  const fillTone = {
    violet: "bg-electricViolet",
    emerald: "bg-emerald-500",
    amber: "bg-amber-500",
    crimson: "bg-bloodNeon",
  }[tone];

  const heightCls = size === "sm" ? "h-1.5" : "h-2.5";

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={isDeterminate ? 0 : undefined}
      aria-valuemax={isDeterminate ? 100 : undefined}
      aria-valuenow={isDeterminate ? Math.round(clamped!) : undefined}
      className={`relative w-full ${heightCls} rounded-full satin-well-input overflow-hidden flex items-center ${className}`.trim()}
    >
      {isDeterminate ? (
        <div
          style={{ width: `${clamped}%` }}
          className={`h-full rounded-full ${fillTone} transition-[width] duration-300 ease-[var(--ease-m3e-default-effects)]`}
        />
      ) : (
        <div
          className={`h-full w-2/5 rounded-full ${fillTone} animate-tactical-shimmer`}
        />
      )}
      {/* Accessible NTC Physical End-Stop Dot */}
      <span
        aria-hidden="true"
        className={`absolute right-1 top-1/2 -translate-y-1/2 w-1 h-1 rounded-full opacity-75 ${fillTone}`}
      />
    </div>
  );
};
