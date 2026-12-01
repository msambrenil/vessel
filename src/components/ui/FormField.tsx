"use client";

import React from "react";

export interface FormFieldProps {
  label?: React.ReactNode;
  htmlFor?: string;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  counter?: string;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
}

/**
 * Declarative FormField wrapper placing format hints above controls so mobile
 * virtual keyboards and autofill overlays never obscure instructions.
 */
export const FormField: React.FC<FormFieldProps> = ({
  label,
  htmlFor,
  hint,
  error,
  counter,
  required = false,
  className = "",
  children,
}) => {
  return (
    <div className={`w-full space-y-1.5 text-left ${className}`.trim()}>
      {(label || counter) && (
        <div className="flex items-center justify-between gap-2">
          {label ? (
            <label
              htmlFor={htmlFor}
              className="text-xs font-sans font-semibold text-glass-secondary inline-flex items-center gap-1"
            >
              <span>{label}</span>
              {required && (
                <span className="text-bloodNeon" aria-hidden="true">
                  *
                </span>
              )}
            </label>
          ) : (
            <span />
          )}
          {counter && (
            <span className="text-[11px] font-sans text-glass-muted tabular-nums">
              {counter}
            </span>
          )}
        </div>
      )}

      {hint && !error && (
        <p className="text-xs font-sans text-glass-muted m3e-text-pretty">
          {hint}
        </p>
      )}

      {children}

      {error && (
        <p role="alert" className="text-xs font-sans font-medium text-bloodNeon">
          {error}
        </p>
      )}
    </div>
  );
};
