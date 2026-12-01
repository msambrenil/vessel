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
      style={{ ["--slider-pct" as string]: `${percentage}%` }}
      className={`m3e-slider relative w-full min-h-[44px] flex items-center select-none ${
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

      {/* M3E Physical-Gap Track (Active Segment + 6px Gap + Inactive Track w/ 4px NTC End Stop) */}
      <div
        aria-hidden="true"
        className="m3e-slider-active bg-gradient-to-r from-electricViolet-dim via-electricViolet to-electricViolet shadow-[0_0_10px_rgba(224,90,71,0.28)] pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="m3e-slider-inactive pointer-events-none"
      />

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
                  isFilled ? "bg-white/85" : "bg-glass-muted/40"
                }`}
              />
            );
          })}
        </div>
      )}

      {/* M3E 4x36/44px Physical Handle */}
      <div
        aria-hidden="true"
        className="m3e-slider-thumb bg-electricViolet shadow-[0_2px_10px_rgba(224,90,71,0.42)] z-10 peer-focus-visible:ring-2 peer-focus-visible:ring-electricViolet peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-obsidian"
      />
    </div>
  );
};
