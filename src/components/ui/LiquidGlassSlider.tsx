"use client";

import React from "react";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";

export interface LiquidGlassSliderProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "onChange"> {
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (value: number) => void;
  showStepTicks?: boolean;
  soundOnStep?: boolean;
  className?: string;
}

export const LiquidGlassSlider: React.FC<LiquidGlassSliderProps> = ({
  min,
  max,
  step = 1,
  value,
  onChange,
  showStepTicks = false,
  soundOnStep = true,
  disabled = false,
  className = "",
  ...rest
}) => {
  const safeRange = Math.max(max - min, 1);
  const clampedValue = Math.min(Math.max(value, min), max);
  const percentage = ((clampedValue - min) / safeRange) * 100;

  const stepCount = showStepTicks ? Math.floor(safeRange / step) + 1 : 0;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextValue = Number(e.target.value);
    if (soundOnStep && nextValue !== value) {
      audioEngine.playPulse();
    }
    onChange(nextValue);
  };

  return (
    <div
      className={`relative w-full min-h-[44px] flex items-center select-none ${
        disabled ? "liquid-glass-disabled" : ""
      } ${className}`.trim()}
    >
      {/* Native Accessible Range Input Covering Full 44px Ergonomic Touch Zone */}
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={clampedValue}
        disabled={disabled}
        onChange={handleChange}
        className="peer absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed z-20 m-0"
        {...rest}
      />

      {/* Recessed Dual-Theme Satin Track */}
      <div
        aria-hidden="true"
        className="relative w-full h-2.5 rounded-full satin-well-input overflow-hidden pointer-events-none"
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-electricViolet-dim via-electricViolet to-electricViolet-glow shadow-[0_0_12px_rgba(139,92,246,0.5)] transition-[width] duration-100 ease-out"
          style={{ width: `${percentage}%` }}
        />
      </div>

      {/* Optional Discrete Step Dots */}
      {showStepTicks && stepCount > 1 && stepCount <= 12 && (
        <div
          aria-hidden="true"
          className="absolute inset-x-1.5 flex items-center justify-between pointer-events-none z-10"
        >
          {Array.from({ length: stepCount }).map((_, idx) => {
            const tickVal = min + idx * step;
            const isFilled = tickVal <= clampedValue;
            return (
              <span
                key={tickVal}
                className={`w-1.5 h-1.5 rounded-full transition-colors ${
                  isFilled ? "bg-white/80" : "bg-glass-muted/40"
                }`}
              />
            );
          })}
        </div>
      )}

      {/* Refractive Liquid Glass Thumb (26px visual, 44px touch via peer input) */}
      <div
        aria-hidden="true"
        style={{ left: `calc(${percentage}% - ${(percentage / 100) * 26}px)` }}
        className="absolute top-1/2 -translate-y-1/2 w-[26px] h-[26px] rounded-full liquid-glass-lens pointer-events-none z-10 flex items-center justify-center transition-transform duration-150 ease-out peer-active:scale-115 peer-focus-visible:ring-2 peer-focus-visible:ring-electricViolet peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-obsidian"
      >
        <span className="w-2.5 h-2.5 rounded-full bg-electricViolet shadow-[0_0_8px_rgba(139,92,246,0.65)]" />
      </div>
    </div>
  );
};
