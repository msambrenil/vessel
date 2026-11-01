"use client";

import React from "react";
import { ChevronDown } from "lucide-react";
import { LiquidGlassDropdown } from "./LiquidGlassDropdown";
import { VESSEL_TOKENS } from "./design-system/tokens";

export interface BrutalistSelectOption {
  value: string;
  label: string;
  description?: string;
  icon?: React.ReactNode;
}

export interface BrutalistSelectProps
  extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "onChange"> {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  options: BrutalistSelectOption[];
  placeholder?: string;
  error?: string;
  icon?: React.ReactNode;
  containerClassName?: string;
  renderMode?: "native" | "glass";
  searchable?: boolean;
}

export const BrutalistSelect = React.forwardRef<
  HTMLSelectElement,
  BrutalistSelectProps
>(
  (
    {
      label,
      value,
      onChange,
      options,
      placeholder,
      error,
      icon,
      className = "",
      containerClassName = "",
      disabled = false,
      id,
      renderMode = "native",
      searchable = false,
      ...rest
    },
    ref
  ) => {
    const reactId = React.useId();
    const generatedId = id || reactId;
    const errorId = `${generatedId}-error`;

    if (renderMode === "glass") {
      return (
        <LiquidGlassDropdown
          id={generatedId}
          name={rest.name}
          label={label}
          value={value}
          onChange={onChange}
          options={options}
          placeholder={placeholder}
          error={error}
          icon={icon}
          disabled={disabled}
          searchable={searchable}
          className={className}
          containerClassName={containerClassName}
          aria-label={rest["aria-label"]}
        />
      );
    }

    return (
      <div className={`space-y-1.5 ${containerClassName}`.trim()}>
        {label && (
          <label
            htmlFor={generatedId}
            className="text-xs font-sans font-medium tracking-[-0.01em] text-glass-secondary flex items-center gap-1.5"
          >
            {icon && (
              <span className="flex-shrink-0" aria-hidden="true">
                {icon}
              </span>
            )}
            <span>{label}</span>
          </label>
        )}

        <div className="relative">
          <select
            ref={ref}
            id={generatedId}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            disabled={disabled}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            className={`vessel-base-select w-full min-h-[44px] ${VESSEL_TOKENS.materials.satinWell} bg-obsidian-card/80 hover:bg-obsidian-hover/80 border-0 ${
              VESSEL_TOKENS.radii.control
            } text-glass-primary text-base sm:text-sm font-sans font-medium tracking-[-0.01em] px-3.5 py-2.5 pr-10 appearance-none transition-all duration-150 cursor-pointer touch-manipulation focus-visible:outline-none focus:outline-none disabled:opacity-40 disabled:cursor-not-allowed ${
              error
                ? "ring-2 ring-bloodNeon/60 text-bloodNeon focus-visible:ring-2 focus-visible:ring-bloodNeon"
                : "focus-visible:ring-2 focus-visible:ring-primary/80 focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian"
            } ${className}`.trim()}
            {...rest}
          >
            {placeholder && (
              <option
                value=""
                className="bg-obsidian-surface text-glass-muted font-sans"
              >
                {placeholder}
              </option>
            )}
            {options.map((opt) => (
              <option
                key={opt.value}
                value={opt.value}
                className="bg-obsidian-surface text-glass-primary font-sans py-1"
              >
                {opt.label}
              </option>
            ))}
          </select>

          <ChevronDown
            aria-hidden="true"
            className="w-4 h-4 text-glass-muted absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none transition-transform"
          />
        </div>

        {error && (
          <p
            id={errorId}
            role="alert"
            className="text-xs font-sans font-medium text-bloodNeon"
          >
            {error}
          </p>
        )}
      </div>
    );
  }
);

BrutalistSelect.displayName = "BrutalistSelect";

export type StealthSelectOption = BrutalistSelectOption;
export type StealthSelectProps = BrutalistSelectProps;
export type SelectProps = BrutalistSelectProps;
export const StealthSelect = BrutalistSelect;
export const Select = BrutalistSelect;
