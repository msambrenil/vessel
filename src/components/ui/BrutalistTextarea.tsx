"use client";

import React from "react";
import { VESSEL_TOKENS } from "./design-system/tokens";

export interface BrutalistTextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
  showCount?: boolean;
  variant?: "default" | "bare";
  containerClassName?: string;
  autoGrow?: boolean;
  hintPosition?: "top" | "bottom";
}

export const BrutalistTextarea = React.forwardRef<
  HTMLTextAreaElement,
  BrutalistTextareaProps
>(
  (
    {
      label,
      error,
      hint,
      showCount = false,
      maxLength,
      className = "",
      containerClassName = "",
      disabled = false,
      variant = "default",
      autoGrow = false,
      hintPosition = "bottom",
      id,
      value,
      defaultValue,
      rows = 3,
      ...props
    },
    ref
  ) => {
    const reactId = React.useId();
    const textareaId = id || reactId;
    const errorId = `${textareaId}-error`;
    const hintId = `${textareaId}-hint`;

    const currentLength =
      typeof value === "string"
        ? value.length
        : typeof defaultValue === "string"
        ? defaultValue.length
        : 0;

    const isBare = variant === "bare";
    const surfaceClasses = isBare
      ? "bg-transparent p-2"
      : `${VESSEL_TOKENS.materials.satinWell} bg-obsidian-card/80 hover:bg-obsidian-hover/80 p-3`;

    const stateRingClasses = error
      ? "ring-2 ring-bloodNeon/60 focus-visible:ring-2 focus-visible:ring-bloodNeon"
      : isBare
      ? "focus-visible:ring-1 focus-visible:ring-primary/50"
      : "focus-visible:ring-2 focus-visible:ring-primary/80 focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian";

    const showBottomRow = Boolean(
      error || hint || (!label && showCount && maxLength)
    );

    return (
      <div className={`w-full space-y-1.5 text-left ${containerClassName}`.trim()}>
        {label && (
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor={textareaId}
              className="block text-xs font-sans font-medium tracking-[-0.01em] text-glass-secondary"
            >
              {label}
            </label>
            {showCount && maxLength && (
              <span className="text-[11px] font-sans tabular-nums text-glass-muted">
                {currentLength}/{maxLength}
              </span>
            )}
          </div>
        )}

        {hint && !error && hintPosition === "top" && (
          <p id={hintId} className="text-xs font-sans text-glass-muted">
            {hint}
          </p>
        )}

        <div className="relative">
          <textarea
            ref={ref}
            id={textareaId}
            disabled={disabled}
            rows={rows}
            maxLength={maxLength}
            value={value}
            defaultValue={defaultValue}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : hint ? hintId : undefined}
            className={`block w-full ${surfaceClasses} ${
              autoGrow
                ? rows === 1
                  ? "m3e-auto-textarea-single"
                  : "m3e-auto-textarea"
                : ""
            } text-glass-primary placeholder:text-glass-muted font-sans text-base sm:text-sm tracking-[-0.01em] border-0 ${VESSEL_TOKENS.radii.control} transition-all duration-150 leading-relaxed resize-none touch-manipulation ${stateRingClasses} focus-visible:outline-none disabled:opacity-40 disabled:cursor-not-allowed disabled:pointer-events-none ${className}`.trim()}
            {...props}
          />
        </div>

        {showBottomRow && (
          <div className="flex items-center justify-between gap-2 min-h-[16px]">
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
            ) : (
              <span />
            )}

            {!label && showCount && maxLength && (
              <span className="text-[11px] font-sans tabular-nums text-glass-muted ml-auto">
                {currentLength}/{maxLength}
              </span>
            )}
          </div>
        )}
      </div>
    );
  }
);

BrutalistTextarea.displayName = "BrutalistTextarea";

export type StealthTextareaProps = BrutalistTextareaProps;
export type TextareaProps = BrutalistTextareaProps;
export const StealthTextarea = BrutalistTextarea;
export const Textarea = BrutalistTextarea;
