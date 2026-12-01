"use client";

import React from "react";
import { VESSEL_TOKENS } from "./design-system/tokens";

export interface BrutalistInputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  containerClassName?: string;
  mono?: boolean;
  variant?: "default" | "bare";
  hintPosition?: "top" | "bottom";
}

export const BrutalistInput = React.forwardRef<
  HTMLInputElement,
  BrutalistInputProps
>(
  (
    {
      label,
      error,
      hint,
      leftIcon,
      rightIcon,
      className = "",
      containerClassName = "",
      disabled = false,
      mono = false,
      variant = "default",
      hintPosition = "bottom",
      id,
      ...props
    },
    ref
  ) => {
    const reactId = React.useId();
    const inputId = id || reactId;
    const errorId = `${inputId}-error`;
    const hintId = `${inputId}-hint`;

    const isBare = variant === "bare";
    const surfaceClasses = isBare
      ? "bg-transparent"
      : `${VESSEL_TOKENS.materials.satinWell} bg-obsidian-card/80 hover:bg-obsidian-hover/80`;

    const stateRingClasses = error
      ? "ring-2 ring-bloodNeon/60 focus-visible:ring-2 focus-visible:ring-bloodNeon"
      : isBare
      ? "focus-visible:ring-1 focus-visible:ring-primary/50"
      : "focus-visible:ring-2 focus-visible:ring-primary/80 focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian";

    return (
      <div className={`w-full space-y-1.5 text-left ${containerClassName}`.trim()}>
        {label && (
          <label
            htmlFor={inputId}
            className="block text-xs font-sans font-medium tracking-[-0.01em] text-glass-secondary"
          >
            {label}
          </label>
        )}

        {hint && !error && hintPosition === "top" && (
          <p id={hintId} className="text-xs font-sans text-glass-muted">
            {hint}
          </p>
        )}

        <div className="relative flex items-center">
          {leftIcon && (
            <div
              aria-hidden="true"
              className="absolute left-3.5 flex items-center justify-center text-glass-muted pointer-events-none text-sm"
            >
              {leftIcon}
            </div>
          )}

          <input
            ref={ref}
            id={inputId}
            disabled={disabled}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : hint ? hintId : undefined}
            className={`w-full min-h-[44px] ${surfaceClasses} text-glass-primary placeholder:text-glass-muted ${
              mono
                ? "font-mono tracking-[0.02em]"
                : "font-sans tracking-[-0.01em]"
            } text-base sm:text-sm border-0 ${
              VESSEL_TOKENS.radii.control
            } transition-all duration-150 touch-manipulation ${
              leftIcon ? "pl-10" : isBare ? "pl-2" : "pl-3.5"
            } ${rightIcon ? "pr-10" : isBare ? "pr-2" : "pr-3.5"} py-2.5 ${stateRingClasses} focus-visible:outline-none disabled:opacity-40 disabled:cursor-not-allowed disabled:pointer-events-none ${className}`.trim()}
            {...props}
          />

          {rightIcon && (
            <div className="absolute right-3.5 flex items-center justify-center text-glass-muted text-sm">
              {rightIcon}
            </div>
          )}
        </div>

        {error ? (
          <p
            id={errorId}
            role="alert"
            className="text-xs font-sans font-medium text-bloodNeon"
          >
            {error}
          </p>
        ) : hint && hintPosition === "bottom" ? (
          <p id={hintId} className="text-xs font-sans text-glass-muted">
            {hint}
          </p>
        ) : null}
      </div>
    );
  }
);

BrutalistInput.displayName = "BrutalistInput";

export type StealthInputProps = BrutalistInputProps;
export type InputProps = BrutalistInputProps;
export const StealthInput = BrutalistInput;
export const Input = BrutalistInput;
