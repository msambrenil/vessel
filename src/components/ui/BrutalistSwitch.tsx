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
 * Uses pure CSS transitions (--spring-m3e-spatial / --ease-m3e-fast-spatial for
 * 3-state thumb travel/morph & --ease-m3e-fast-effects for track color) inside
 * a >=44x44px hit target.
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
  const effectiveIcon = icon === "none" && variant === "theme" ? "theme" : icon;
  const hasIcon = effectiveIcon !== "none";

  const config = {
    sm: {
      trackW: hasLabels ? 86 : 48,
      trackH: 28,
      pad: 3,
      thumbOff: hasIcon ? 20 : 14,
      thumbOn: 22,
      thumbPressW: 25,
      thumbPressH: 22,
      iconClass: "w-3 h-3",
      labelTypography: "text-[10px]",
    },
    md: {
      trackW: hasLabels ? 104 : 56,
      trackH: 32,
      pad: 4,
      thumbOff: hasIcon ? 22 : 16,
      thumbOn: 24,
      thumbPressW: 28,
      thumbPressH: 24,
      iconClass: "w-3.5 h-3.5",
      labelTypography: "text-xs",
    },
    lg: {
      trackW: 116,
      trackH: 42,
      pad: 4,
      thumbOff: hasIcon ? 30 : 24,
      thumbOn: 34,
      thumbPressW: 38,
      thumbPressH: 34,
      iconClass: "w-4 h-4",
      labelTypography: "text-sm",
    },
  }[size];

  const resolvedOnTrackLabel =
    onTrackLabel ?? (variant === "theme" || effectiveIcon === "theme" ? "Dark" : "ON");
  const resolvedOffTrackLabel =
    offTrackLabel ?? (variant === "theme" || effectiveIcon === "theme" ? "Light" : "OFF");

  const variantStyles = {
    theme: {
      ring: "focus-visible:ring-electricViolet",
      thumbChecked: "!bg-electricViolet !text-white shadow-[0_3px_10px_rgba(224,90,71,0.38)]",
      thumbUnchecked: "!bg-glass-card !text-[var(--vessel-amber-ink)] ring-1 ring-inset ring-glass-rim",
    },
    violet: {
      ring: "focus-visible:ring-electricViolet",
      thumbChecked: "text-[#B83B2A]",
      thumbUnchecked: "",
    },
    emerald: {
      ring: "focus-visible:ring-emerald-400",
      thumbChecked: "text-[#1B5E42]",
      thumbUnchecked: "",
    },
    blood: {
      ring: "focus-visible:ring-bloodNeon",
      thumbChecked: "text-[#B22A30]",
      thumbUnchecked: "",
    },
    amber: {
      ring: "focus-visible:ring-amber-400",
      thumbChecked: "text-[#8F4F0E]",
      thumbUnchecked: "",
    },
  }[variant];

  const renderThumbIcon = () => {
    if (!hasIcon) return null;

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
        <Minus aria-hidden="true" className={`${config.iconClass} stroke-[2.5]`} />
      );
    }

    return null;
  };

  const handleButtonClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    handleToggle(e);
  };

  const switchTrackVars = {
    width: `${config.trackW}px`,
    height: `${config.trackH}px`,
    "--sw-track-w": `${config.trackW}px`,
    "--sw-track-h": `${config.trackH}px`,
    "--sw-pad": `${config.pad}px`,
    "--sw-thumb-off": `${config.thumbOff}px`,
    "--sw-thumb-on": `${config.thumbOn}px`,
    "--sw-thumb-press-w": `${config.thumbPressW}px`,
    "--sw-thumb-press-h": `${config.thumbPressH}px`,
  } as React.CSSProperties;

  const iconNode = renderThumbIcon();

  const switchButton = (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      data-state={checked ? "checked" : "unchecked"}
      data-variant={variant}
      data-has-icon={hasIcon ? "true" : "false"}
      aria-label={ariaLabel || (typeof label === "string" ? label : undefined)}
      disabled={disabled}
      aria-disabled={disabled}
      onClick={handleButtonClick}
      onKeyDown={handleKeyDown}
      style={switchTrackVars}
      className={`group/switch m3e-switch-track relative inline-flex items-center overflow-visible rounded-full border-0 cursor-pointer flex-shrink-0 select-none touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian disabled:opacity-40 disabled:cursor-not-allowed ${
        VESSEL_TOKENS.touch.hitSlop
      } ${variantStyles.ring}`}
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
            className={`absolute right-3 select-none font-sans font-semibold tracking-tight pointer-events-none truncate transition-opacity duration-150 text-glass-primary ${config.labelTypography} ${
              !checked ? "opacity-100" : "opacity-0"
            }`}
          >
            {resolvedOffTrackLabel}
          </span>
        </>
      )}

      <span
        aria-hidden="true"
        className={`m3e-switch-thumb absolute pointer-events-none rounded-full flex items-center justify-center z-10 select-none ${
          checked ? variantStyles.thumbChecked : variantStyles.thumbUnchecked
        }`}
      >
        {iconNode && (
          <span
            key={checked ? "on" : "off"}
            className="m3e-switch-icon inline-flex items-center justify-center"
          >
            {iconNode}
          </span>
        )}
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
