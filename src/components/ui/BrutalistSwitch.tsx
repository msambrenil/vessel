"use client";

import React from "react";
import { Eye, EyeOff, Lock, Unlock, Bell, BellOff, Sun, Moon, Check, Minus } from "lucide-react";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { VESSEL_TOKENS } from "./design-system/tokens";

export interface BrutalistSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: React.ReactNode;
  description?: React.ReactNode;
  variant?: "violet" | "emerald" | "blood" | "amber" | "theme";
  icon?: "eye" | "lock" | "bell" | "theme" | "check" | "none";
  disabled?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
  id?: string;
  "aria-label"?: string;
  showTrackLabels?: boolean;
  onTrackLabel?: string;
  offTrackLabel?: string;
}

/**
 * M3 Expressive 3-State Switch (CSS-First, Zero Framer Motion, Dual Appearance).
 * Uses pure CSS transitions (--ease-m3e-fast-spatial for thumb travel/morph &
 * --ease-m3e-fast-effects for track color) inside a >=44x44px hit target.
 */
export const BrutalistSwitch: React.FC<BrutalistSwitchProps> = ({
  checked,
  onChange,
  label,
  description,
  variant = "violet",
  icon = "none",
  disabled = false,
  size = "md",
  className = "",
  id,
  "aria-label": ariaLabel,
  showTrackLabels,
  onTrackLabel,
  offTrackLabel,
}) => {
  const handleToggle = (e?: React.MouseEvent | React.KeyboardEvent) => {
    e?.stopPropagation?.();
    if (disabled) return;
    try {
      audioEngine.playPulse();
    } catch {}
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      try {
        navigator.vibrate(10);
      } catch {}
    }
    onChange(!checked);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      handleToggle(e);
    }
  };

  const hasLabels = showTrackLabels ?? size === "lg";

  const config = {
    sm: {
      trackW: hasLabels ? 86 : 52,
      trackH: 28,
      thumbSize: 24,
      pad: 2,
      travel: (hasLabels ? 86 : 52) - 24 - 4,
      iconClass: "w-3.5 h-3.5",
      labelTypography: "text-[10px]",
    },
    md: {
      trackW: hasLabels ? 104 : 56,
      trackH: 32,
      thumbSize: 26,
      pad: 3,
      travel: (hasLabels ? 104 : 56) - 26 - 6,
      iconClass: "w-4 h-4",
      labelTypography: "text-xs",
    },
    lg: {
      trackW: 116,
      trackH: 42,
      thumbSize: 36,
      pad: 3,
      travel: 116 - 36 - 6,
      iconClass: "w-4 h-4",
      labelTypography: "text-sm",
    },
  }[size];

  const effectiveIcon = icon === "none" && variant === "theme" ? "theme" : icon;
  const resolvedOnTrackLabel =
    onTrackLabel ?? (variant === "theme" || effectiveIcon === "theme" ? "Dark" : "ON");
  const resolvedOffTrackLabel =
    offTrackLabel ?? (variant === "theme" || effectiveIcon === "theme" ? "Light" : "OFF");

  const variantStyles = {
    theme: {
      activeBg:
        "bg-obsidian-surface text-glass-primary shadow-[inset_0_1px_0_0_var(--vessel-specular-top),0_4px_14px_rgba(224,90,71,0.20)] ring-1 ring-inset ring-electricViolet/40",
      inactiveBg:
        "satin-well-input text-glass-primary ring-1 ring-inset ring-glass-rim",
      ring: "focus-visible:ring-electricViolet",
      thumbChecked: "bg-electricViolet text-white shadow-[0_3px_10px_rgba(224,90,71,0.34)]",
      thumbUnchecked: "bg-glass-card text-[var(--vessel-amber-ink)] ring-1 ring-inset ring-glass-rim shadow-sm",
      activeBead: "bg-white",
      inactiveBead: "bg-glass-muted",
    },
    violet: {
      activeBg:
        "bg-electricViolet text-white shadow-[inset_0_1px_0_0_rgba(255,255,255,0.28),0_4px_14px_rgba(224,90,71,0.28)]",
      inactiveBg: "satin-well-input text-glass-secondary ring-1 ring-inset ring-glass-rim",
      ring: "focus-visible:ring-electricViolet",
      thumbChecked: "bg-white text-electricViolet-dim shadow-sm",
      thumbUnchecked: "bg-glass-muted/35 text-glass-primary shadow-sm",
      activeBead: "bg-electricViolet",
      inactiveBead: "bg-glass-secondary",
    },
    emerald: {
      activeBg:
        "bg-emerald-600 text-white shadow-[inset_0_1px_0_0_rgba(255,255,255,0.28),0_4px_14px_rgba(46,125,91,0.28)]",
      inactiveBg: "satin-well-input text-glass-secondary ring-1 ring-inset ring-glass-rim",
      ring: "focus-visible:ring-emerald-400",
      thumbChecked: "bg-white text-emerald-700 shadow-sm",
      thumbUnchecked: "bg-glass-muted/35 text-glass-primary shadow-sm",
      activeBead: "bg-emerald-600",
      inactiveBead: "bg-glass-secondary",
    },
    blood: {
      activeBg:
        "bg-bloodNeon text-white shadow-[inset_0_1px_0_0_rgba(255,255,255,0.28),0_4px_14px_rgba(214,61,66,0.28)]",
      inactiveBg: "satin-well-input text-glass-secondary ring-1 ring-inset ring-glass-rim",
      ring: "focus-visible:ring-bloodNeon",
      thumbChecked: "bg-white text-bloodNeon-dim shadow-sm",
      thumbUnchecked: "bg-glass-muted/35 text-glass-primary shadow-sm",
      activeBead: "bg-bloodNeon",
      inactiveBead: "bg-glass-secondary",
    },
    amber: {
      activeBg:
        "bg-amber-600 text-white shadow-[inset_0_1px_0_0_rgba(255,255,255,0.28),0_4px_14px_rgba(196,116,36,0.28)]",
      inactiveBg: "satin-well-input text-glass-secondary ring-1 ring-inset ring-glass-rim",
      ring: "focus-visible:ring-amber-400",
      thumbChecked: "bg-white text-amber-700 shadow-sm",
      thumbUnchecked: "bg-glass-muted/35 text-glass-primary shadow-sm",
      activeBead: "bg-amber-600",
      inactiveBead: "bg-glass-secondary",
    },
  }[variant];

  const renderThumbIcon = () => {
    if (effectiveIcon === "theme") {
      return checked ? (
        <Moon aria-hidden="true" className={`${config.iconClass} fill-current stroke-[2]`} />
      ) : (
        <Sun aria-hidden="true" className={`${config.iconClass} stroke-[2.25]`} />
      );
    }

    if (effectiveIcon === "eye") {
      return checked ? (
        <Eye aria-hidden="true" className={`${config.iconClass} stroke-[2.25]`} />
      ) : (
        <EyeOff aria-hidden="true" className={`${config.iconClass} stroke-[2.25]`} />
      );
    }

    if (effectiveIcon === "lock") {
      return checked ? (
        <Lock aria-hidden="true" className={`${config.iconClass} stroke-[2.25]`} />
      ) : (
        <Unlock aria-hidden="true" className={`${config.iconClass} stroke-[2.25]`} />
      );
    }

    if (effectiveIcon === "bell") {
      return checked ? (
        <Bell aria-hidden="true" className={`${config.iconClass} stroke-[2.25]`} />
      ) : (
        <BellOff aria-hidden="true" className={`${config.iconClass} stroke-[2.25]`} />
      );
    }

    if (effectiveIcon === "check") {
      return checked ? (
        <Check aria-hidden="true" className={`${config.iconClass} stroke-[3]`} />
      ) : (
        <Minus aria-hidden="true" className={`${config.iconClass} stroke-[2.25]`} />
      );
    }

    return (
      <span
        aria-hidden="true"
        className={`rounded-full transition-all duration-150 ${
          checked ? `w-2 h-2 ${variantStyles.activeBead}` : `w-1.5 h-1.5 ${variantStyles.inactiveBead}`
        }`}
      />
    );
  };

  const handleButtonClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    handleToggle(e);
  };

  const switchButton = (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      data-state={checked ? "checked" : "unchecked"}
      aria-label={ariaLabel || (typeof label === "string" ? label : undefined)}
      disabled={disabled}
      aria-disabled={disabled}
      onClick={handleButtonClick}
      onKeyDown={handleKeyDown}
      style={{
        width: `${config.trackW}px`,
        height: `${config.trackH}px`,
      }}
      className={`group/switch m3e-switch-track relative inline-flex items-center overflow-visible rounded-full border-0 cursor-pointer flex-shrink-0 select-none touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian disabled:opacity-40 disabled:cursor-not-allowed ${
        VESSEL_TOKENS.touch.hitSlop
      } ${variantStyles.ring} ${
        checked ? variantStyles.activeBg : variantStyles.inactiveBg
      }`}
    >
      {hasLabels && (
        <>
          <span
            aria-hidden="true"
            className={`absolute left-3 select-none font-sans font-semibold tracking-tight pointer-events-none truncate transition-opacity duration-150 text-white ${config.labelTypography} ${
              checked ? "opacity-100" : "opacity-0"
            }`}
          >
            {resolvedOnTrackLabel}
          </span>
          <span
            aria-hidden="true"
            className={`absolute right-3 select-none font-sans font-semibold tracking-tight pointer-events-none truncate transition-opacity duration-150 text-glass-secondary ${config.labelTypography} ${
              !checked ? "opacity-100" : "opacity-0"
            }`}
          >
            {resolvedOffTrackLabel}
          </span>
        </>
      )}

      <span
        aria-hidden="true"
        style={{
          top: config.pad,
          left: config.pad,
          width: `${config.thumbSize}px`,
          height: `${config.thumbSize}px`,
          transform: `translateX(${checked ? config.travel : 0}px)`,
        }}
        className={`m3e-switch-thumb absolute pointer-events-none rounded-full flex items-center justify-center z-10 select-none group-active/switch:scale-110 ${
          checked ? variantStyles.thumbChecked : variantStyles.thumbUnchecked
        }`}
      >
        {renderThumbIcon()}
      </span>
    </button>
  );

  if (!label && !description) {
    return (
      <div
        className={`min-w-[44px] min-h-[44px] flex items-center justify-center ${className}`.trim()}
      >
        {switchButton}
      </div>
    );
  }

  return (
    <div
      onClick={handleToggle}
      className={`flex items-center justify-between gap-3 min-h-[44px] cursor-pointer select-none group ${
        disabled ? "opacity-50 cursor-not-allowed" : ""
      } ${className}`.trim()}
    >
      <div className="flex flex-col min-w-0 pr-1">
        {label && (
          <span className="text-sm font-sans font-medium tracking-[-0.01em] text-glass-primary transition-colors">
            {label}
          </span>
        )}
        {description && (
          <span className="text-xs font-sans text-glass-muted group-hover:text-glass-secondary transition-colors m3e-text-pretty">
            {description}
          </span>
        )}
      </div>
      <div className="min-w-[44px] min-h-[44px] flex items-center justify-end">
        {switchButton}
      </div>
    </div>
  );
};

export type StealthSwitchProps = BrutalistSwitchProps;
export type SwitchProps = BrutalistSwitchProps;
export const StealthSwitch = BrutalistSwitch;
export const Switch = BrutalistSwitch;

export interface LiquidGlassThemeToggleProps {
  appearance?: "dark" | "light" | "system";
  resolvedTheme?: "dark" | "light";
  onChange: (theme: "dark" | "light") => void;
  className?: string;
  size?: "sm" | "md" | "lg";
  onLabel?: string;
  offLabel?: string;
}

export const LiquidGlassThemeToggle: React.FC<LiquidGlassThemeToggleProps> = ({
  appearance = "dark",
  resolvedTheme,
  onChange,
  className = "",
  size = "lg",
  onLabel = "Dark",
  offLabel = "Light",
}) => {
  const isDark = (resolvedTheme || appearance) === "dark";

  return (
    <BrutalistSwitch
      checked={isDark}
      onChange={(checked) => onChange(checked ? "dark" : "light")}
      variant="theme"
      icon="theme"
      size={size}
      showTrackLabels={true}
      onTrackLabel={onLabel}
      offTrackLabel={offLabel}
      aria-label="Toggle Light / Dark mode"
      className={className}
    />
  );
};
