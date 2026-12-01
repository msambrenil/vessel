"use client";

import React, { useId } from "react";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";

export interface CheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "onChange"> {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: React.ReactNode;
  description?: React.ReactNode;
  containerClassName?: string;
}

/**
 * M3 Expressive Self-Drawing Checkbox (CSS-First SVG stroke-dashoffset, >=44x44px hit area).
 */
export const Checkbox: React.FC<CheckboxProps> = ({
  checked,
  onChange,
  label,
  description,
  disabled = false,
  id,
  className = "",
  containerClassName = "",
  ...rest
}) => {
  const reactId = useId();
  const checkboxId = id || reactId;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (disabled) return;
    audioEngine.playPulse();
    onChange(e.target.checked);
  };

  return (
    <label
      htmlFor={checkboxId}
      data-state={checked ? "checked" : "unchecked"}
      className={`m3e-checkbox group inline-flex items-center gap-2.5 min-h-[44px] cursor-pointer select-none touch-manipulation ${
        disabled ? "opacity-45 cursor-not-allowed pointer-events-none" : ""
      } ${containerClassName}`.trim()}
    >
      <span className="relative w-11 h-11 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full group-hover:bg-obsidian-hover/45 transition-colors">
        <input
          id={checkboxId}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={handleChange}
          className={`peer sr-only ${className}`.trim()}
          {...rest}
        />
        <span
          aria-hidden="true"
          className={`w-5 h-5 rounded-[6px] flex items-center justify-center transition-colors duration-150 peer-focus-visible:ring-2 peer-focus-visible:ring-electricViolet peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-obsidian ${
            checked
              ? "bg-electricViolet text-white shadow-[0_2px_8px_rgba(224,90,71,0.30)]"
              : "satin-well-input ring-1 ring-inset ring-glass-rim text-transparent"
          }`}
        >
          <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-none stroke-current" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12.5l4.5 4.5L19 7" className="m3e-checkbox-path" />
          </svg>
        </span>
      </span>

      {(label || description) && (
        <span className="flex flex-col min-w-0">
          {label && (
            <span className="text-sm font-sans font-medium text-glass-primary">
              {label}
            </span>
          )}
          {description && (
            <span className="text-xs font-sans text-glass-muted m3e-text-pretty">
              {description}
            </span>
          )}
        </span>
      )}
    </label>
  );
};
