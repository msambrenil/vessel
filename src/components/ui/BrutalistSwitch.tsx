"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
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
  const [isPressed, setIsPressed] = useState(false);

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

  // Geometry configuration for Liquid Glass Orb & Capsule Track
  // Conic & concentric: capsule cap radius R = H / 2.
  // The glass droplet sphere has diameter D > H, and its center aligns with (R, R) at Left and (W - R, R) at Right.
  // Overflows symmetrically by delta = (D/2) - (H/2) on top, bottom, and outer edges.
  const hasLabels = showTrackLabels ?? (size === "lg");

  const config = {
    sm: {
      trackW: hasLabels ? 86 : 52,
      trackH: 26,
      thumbSize: 32,
      delta: 3, // (32 - 26) / 2 = 3px overflow
      travel: (hasLabels ? 86 : 52) - 26,
      iconClass: "w-3.5 h-3.5",
      labelTypography: "text-[10px]",
    },
    md: {
      trackW: hasLabels ? 104 : 66,
      trackH: 34,
      thumbSize: 42,
      delta: 4, // (42 - 34) / 2 = 4px overflow
      travel: (hasLabels ? 104 : 66) - 34,
      iconClass: "w-4 h-4",
      labelTypography: "text-xs",
    },
    lg: {
      trackW: 116,
      trackH: 44,
      thumbSize: 56,
      delta: 6, // (56 - 44) / 2 = 6px overflow
      travel: 116 - 44, // 72px
      iconClass: "w-5 h-5",
      labelTypography: "text-sm",
    },
  }[size];

  const effectiveIcon = icon === "none" && variant === "theme" ? "theme" : icon;

  const resolvedOnTrackLabel =
    onTrackLabel ?? (variant === "theme" || effectiveIcon === "theme" ? "Dark" : "ON");
  const resolvedOffTrackLabel =
    offTrackLabel ?? (variant === "theme" || effectiveIcon === "theme" ? "Light" : "OFF");

  const allVariantStyles = {
    theme: {
      activeBg:
        "bg-[#14161f] text-slate-200 shadow-[inset_0_2px_4px_rgba(0,0,0,0.8),inset_0_-1px_1px_rgba(255,255,255,0.08),0_1px_2px_rgba(0,0,0,0.4)] border border-white/10 ring-1 ring-white/5",
      inactiveBg:
        "bg-slate-200/90 dark:bg-white/90 text-slate-800 dark:text-slate-700 shadow-[inset_0_2px_4px_rgba(0,0,0,0.1),0_2px_8px_rgba(0,0,0,0.06)] border border-slate-300 dark:border-white/70 ring-1 ring-black/5",
      ring: "focus-visible:ring-electricViolet",
      thumbBaseChecked:
        "bg-gradient-to-br from-white/20 via-white/5 to-black/45 border-white/25 text-white",
      thumbBaseUnchecked:
        "bg-gradient-to-br from-white via-white/95 to-slate-100 border-slate-300/80 shadow-[0_4px_12px_rgba(0,0,0,0.12),inset_0_1.5px_2px_rgba(255,255,255,1)]",
      activeIconColor: "text-white fill-white drop-shadow-[0_0_8px_rgba(255,255,255,0.95)]",
      inactiveIconColor: "text-amber-500 fill-amber-400/20 drop-shadow-[0_0_6px_rgba(245,158,11,0.6)]",
      activeBeadColor: "bg-white shadow-[0_0_8px_rgba(255,255,255,0.95)]",
      inactiveBeadColor: "bg-slate-500 dark:bg-white/40",
    },
    violet: {
      activeBg:
        "bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 text-white shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.4),0_0_22px_rgba(139,92,246,0.6),inset_0_-1px_1px_rgba(0,0,0,0.3)] border border-violet-400/40",
      inactiveBg:
        "bg-slate-200/90 dark:bg-[#161720] text-slate-800 dark:text-neutral-400 shadow-[inset_0_2px_4px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_2px_4px_rgba(0,0,0,0.7),inset_0_-1px_1px_rgba(255,255,255,0.07)] border border-slate-300 dark:border-white/8",
      ring: "focus-visible:ring-electricViolet",
      thumbBaseChecked:
        "bg-gradient-to-br from-white via-white/95 to-slate-100 dark:from-white dark:via-slate-100 dark:to-slate-200 border-white/70 shadow-[0_6px_16px_rgba(0,0,0,0.35),inset_0_1.5px_2px_rgba(255,255,255,1)]",
      thumbBaseUnchecked:
        "bg-gradient-to-br from-white via-white/95 to-slate-100 dark:from-white/20 dark:via-white/5 dark:to-black/40 border-slate-300 dark:border-white/20 shadow-[0_4px_12px_rgba(0,0,0,0.12),inset_0_1.5px_2px_rgba(255,255,255,1)]",
      activeIconColor: "text-violet-700 dark:text-violet-600 drop-shadow-[0_0_6px_rgba(139,92,246,0.4)]",
      inactiveIconColor: "text-slate-700 dark:text-slate-300",
      activeBeadColor: "bg-violet-600 dark:bg-violet-600 shadow-[0_0_8px_rgba(139,92,246,0.9)]",
      inactiveBeadColor: "bg-slate-500 dark:bg-white/40",
    },
    emerald: {
      activeBg:
        "bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 text-white shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.4),0_0_22px_rgba(16,185,129,0.6),inset_0_-1px_1px_rgba(0,0,0,0.3)] border border-emerald-400/40",
      inactiveBg:
        "bg-slate-200/90 dark:bg-[#161720] text-slate-800 dark:text-neutral-400 shadow-[inset_0_2px_4px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_2px_4px_rgba(0,0,0,0.7),inset_0_-1px_1px_rgba(255,255,255,0.07)] border border-slate-300 dark:border-white/8",
      ring: "focus-visible:ring-emerald-400",
      thumbBaseChecked:
        "bg-gradient-to-br from-white via-white/95 to-slate-100 dark:from-white dark:via-slate-100 dark:to-slate-200 border-white/70 shadow-[0_6px_16px_rgba(0,0,0,0.35),inset_0_1.5px_2px_rgba(255,255,255,1)]",
      thumbBaseUnchecked:
        "bg-gradient-to-br from-white via-white/95 to-slate-100 dark:from-white/20 dark:via-white/5 dark:to-black/40 border-slate-300 dark:border-white/20 shadow-[0_4px_12px_rgba(0,0,0,0.12),inset_0_1.5px_2px_rgba(255,255,255,1)]",
      activeIconColor: "text-emerald-700 dark:text-emerald-600 drop-shadow-[0_0_6px_rgba(16,185,129,0.4)]",
      inactiveIconColor: "text-slate-700 dark:text-slate-300",
      activeBeadColor: "bg-emerald-600 dark:bg-emerald-600 shadow-[0_0_8px_rgba(16,185,129,0.9)]",
      inactiveBeadColor: "bg-slate-500 dark:bg-white/40",
    },
    blood: {
      activeBg:
        "bg-gradient-to-r from-rose-600 via-pink-600 to-rose-500 text-white shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.4),0_0_22px_rgba(244,63,94,0.6),inset_0_-1px_1px_rgba(0,0,0,0.3)] border border-rose-400/40",
      inactiveBg:
        "bg-slate-200/90 dark:bg-[#161720] text-slate-800 dark:text-neutral-400 shadow-[inset_0_2px_4px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_2px_4px_rgba(0,0,0,0.7),inset_0_-1px_1px_rgba(255,255,255,0.07)] border border-slate-300 dark:border-white/8",
      ring: "focus-visible:ring-bloodNeon",
      thumbBaseChecked:
        "bg-gradient-to-br from-white via-white/95 to-slate-100 dark:from-white dark:via-slate-100 dark:to-slate-200 border-white/70 shadow-[0_6px_16px_rgba(0,0,0,0.35),inset_0_1.5px_2px_rgba(255,255,255,1)]",
      thumbBaseUnchecked:
        "bg-gradient-to-br from-white via-white/95 to-slate-100 dark:from-white/20 dark:via-white/5 dark:to-black/40 border-slate-300 dark:border-white/20 shadow-[0_4px_12px_rgba(0,0,0,0.12),inset_0_1.5px_2px_rgba(255,255,255,1)]",
      activeIconColor: "text-rose-700 dark:text-rose-600 drop-shadow-[0_0_6px_rgba(244,63,94,0.4)]",
      inactiveIconColor: "text-slate-700 dark:text-slate-300",
      activeBeadColor: "bg-rose-600 dark:bg-rose-600 shadow-[0_0_8px_rgba(244,63,94,0.9)]",
      inactiveBeadColor: "bg-slate-500 dark:bg-white/40",
    },
    amber: {
      activeBg:
        "bg-gradient-to-r from-amber-600 via-yellow-600 to-amber-500 text-white shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.4),0_0_22px_rgba(245,158,11,0.6),inset_0_-1px_1px_rgba(0,0,0,0.3)] border border-amber-400/40",
      inactiveBg:
        "bg-slate-200/90 dark:bg-[#161720] text-slate-800 dark:text-neutral-400 shadow-[inset_0_2px_4px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_2px_4px_rgba(0,0,0,0.7),inset_0_-1px_1px_rgba(255,255,255,0.07)] border border-slate-300 dark:border-white/8",
      ring: "focus-visible:ring-amber-400",
      thumbBaseChecked:
        "bg-gradient-to-br from-white via-white/95 to-slate-100 dark:from-white dark:via-slate-100 dark:to-slate-200 border-white/70 shadow-[0_6px_16px_rgba(0,0,0,0.35),inset_0_1.5px_2px_rgba(255,255,255,1)]",
      thumbBaseUnchecked:
        "bg-gradient-to-br from-white via-white/95 to-slate-100 dark:from-white/20 dark:via-white/5 dark:to-black/40 border-slate-300 dark:border-white/20 shadow-[0_4px_12px_rgba(0,0,0,0.12),inset_0_1.5px_2px_rgba(255,255,255,1)]",
      activeIconColor: "text-amber-700 dark:text-amber-600 drop-shadow-[0_0_6px_rgba(245,158,11,0.4)]",
      inactiveIconColor: "text-slate-700 dark:text-slate-300",
      activeBeadColor: "bg-amber-600 dark:bg-amber-600 shadow-[0_0_8px_rgba(245,158,11,0.9)]",
      inactiveBeadColor: "bg-slate-500 dark:bg-white/40",
    },
  };

  const variantStyles = allVariantStyles[variant] || allVariantStyles.violet;

  const renderThumbIcon = () => {
    if (effectiveIcon === "theme") {
      return (
        <AnimatePresence mode="wait" initial={false}>
          {checked ? (
            <motion.div
              key="moon"
              initial={{ opacity: 0, scale: 0.6, rotate: -25 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.6, rotate: 25 }}
              transition={{ duration: 0.22 }}
              className="relative z-10 flex items-center justify-center text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.95)]"
            >
              <Moon className={`${config.iconClass} fill-white stroke-[2]`} />
            </motion.div>
          ) : (
            <motion.div
              key="sun"
              initial={{ opacity: 0, scale: 0.6, rotate: 25 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.6, rotate: -25 }}
              transition={{ duration: 0.22 }}
              className="relative z-10 flex items-center justify-center text-amber-500 fill-amber-400/20 drop-shadow-[0_0_6px_rgba(245,158,11,0.6)]"
            >
              <Sun className={`${config.iconClass} stroke-[2.5]`} />
            </motion.div>
          )}
        </AnimatePresence>
      );
    }

    if (effectiveIcon === "eye") {
      return checked ? (
        <Eye
          aria-hidden="true"
          className={`${config.iconClass} stroke-[2.5] ${variantStyles.activeIconColor} transition-all duration-300 scale-100 rotate-0`}
        />
      ) : (
        <EyeOff
          aria-hidden="true"
          className={`${config.iconClass} stroke-[2.5] ${variantStyles.inactiveIconColor} transition-all duration-300 scale-90 -rotate-12`}
        />
      );
    }

    if (effectiveIcon === "lock") {
      return checked ? (
        <Lock
          aria-hidden="true"
          className={`${config.iconClass} stroke-[2.5] ${variantStyles.activeIconColor} transition-all duration-300 scale-100 rotate-0`}
        />
      ) : (
        <Unlock
          aria-hidden="true"
          className={`${config.iconClass} stroke-[2.5] ${variantStyles.inactiveIconColor} transition-all duration-300 scale-90 -rotate-12`}
        />
      );
    }

    if (effectiveIcon === "bell") {
      return checked ? (
        <Bell
          aria-hidden="true"
          className={`${config.iconClass} stroke-[2.5] ${variantStyles.activeIconColor} transition-all duration-300 scale-100 rotate-0`}
        />
      ) : (
        <BellOff
          aria-hidden="true"
          className={`${config.iconClass} stroke-[2.5] ${variantStyles.inactiveIconColor} transition-all duration-300 scale-90 -rotate-12`}
        />
      );
    }

    if (effectiveIcon === "check") {
      return checked ? (
        <Check
          aria-hidden="true"
          className={`${config.iconClass} stroke-[3] ${variantStyles.activeIconColor} transition-all duration-300 scale-100`}
        />
      ) : (
        <Minus
          aria-hidden="true"
          className={`${config.iconClass} stroke-[2.5] ${variantStyles.inactiveIconColor} transition-all duration-300 scale-90`}
        />
      );
    }

    // Default: glowing glass bead indicator
    return (
      <span
        aria-hidden="true"
        className={`rounded-full transition-all duration-300 ${
          checked
            ? `w-2.5 h-2.5 ${variantStyles.activeBeadColor}`
            : `w-2 h-2 ${variantStyles.inactiveBeadColor}`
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
      aria-label={ariaLabel || (typeof label === "string" ? label : undefined)}
      disabled={disabled}
      aria-disabled={disabled}
      onClick={handleButtonClick}
      onKeyDown={handleKeyDown}
      onMouseDown={() => setIsPressed(true)}
      onMouseUp={() => setIsPressed(false)}
      onMouseLeave={() => setIsPressed(false)}
      onTouchStart={() => setIsPressed(true)}
      onTouchEnd={() => setIsPressed(false)}
      style={{
        width: `${config.trackW}px`,
        height: `${config.trackH}px`,
      }}
      className={`group/switch relative inline-flex items-center overflow-visible rounded-full border transition-colors duration-300 cursor-pointer flex-shrink-0 select-none touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian disabled:opacity-40 disabled:cursor-not-allowed ${
        VESSEL_TOKENS.touch.hitSlop
      } ${variantStyles.ring} ${
        checked ? variantStyles.activeBg : variantStyles.inactiveBg
      }`}
    >
      {/* Track Internal Text Labels (Smooth Crossfade as glass droplet travels) */}
      {hasLabels && (
        <>
          <motion.span
            initial={false}
            animate={{
              opacity: checked ? 1 : 0,
              x: checked ? 0 : -8,
            }}
            transition={{ duration: 0.22 }}
            className={`absolute left-3.5 select-none font-sans font-semibold tracking-tight pointer-events-none truncate text-white dark:text-slate-100 ${config.labelTypography}`}
          >
            {resolvedOnTrackLabel}
          </motion.span>
          <motion.span
            initial={false}
            animate={{
              opacity: !checked ? 1 : 0,
              x: !checked ? 0 : 8,
            }}
            transition={{ duration: 0.22 }}
            className={`absolute right-3.5 select-none font-sans font-semibold tracking-tight pointer-events-none truncate text-slate-800 dark:text-slate-200 ${config.labelTypography}`}
          >
            {resolvedOffTrackLabel}
          </motion.span>
        </>
      )}

      {/* Floating 3D Liquid Glass Orb (Droplet Lens Thumb) */}
      <motion.span
        initial={false}
        animate={{
          x: checked ? config.travel : 0,
          scaleX: isPressed ? 1.09 : 1,
          scaleY: isPressed ? 0.93 : 1,
        }}
        transition={VESSEL_TOKENS.motion.lensLiquidSpring}
        style={{
          top: -config.delta,
          left: -config.delta,
          width: `${config.thumbSize}px`,
          height: `${config.thumbSize}px`,
        }}
        aria-hidden="true"
        className={`absolute pointer-events-none rounded-full flex items-center justify-center z-10 select-none backdrop-blur-md shadow-[0_8px_20px_-2px_rgba(0,0,0,0.45),0_3px_8px_-1px_rgba(0,0,0,0.32),inset_0_2px_3px_0_rgba(255,255,255,0.75),inset_0_-2px_3px_0_rgba(0,0,0,0.38)] border transition-all duration-300 ${
          checked ? variantStyles.thumbBaseChecked : variantStyles.thumbBaseUnchecked
        }`}
      >
        {/* Specular Glare Meniscus (Top Highlight Arc) */}
        <span className="absolute top-[2px] left-[15%] right-[15%] h-[38%] rounded-full bg-gradient-to-b from-white/85 via-white/40 to-transparent pointer-events-none opacity-90" />

        {/* Caustic Bounce Reflection (Bottom Rim Highlight Arc) */}
        <span className="absolute bottom-[2px] left-[20%] right-[20%] h-[24%] rounded-full bg-gradient-to-t from-white/40 via-white/10 to-transparent pointer-events-none opacity-75" />

        {/* Center Emissive Glow behind Icon */}
        <span className="absolute inset-0 m-auto w-6 h-6 rounded-full bg-white/25 blur-[5px] pointer-events-none" />

        {/* Glowing Central Icon or State Bead */}
        {renderThumbIcon()}
      </motion.span>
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
          <span className="text-xs font-sans text-glass-muted group-hover:text-glass-secondary transition-colors">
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

/**
 * LiquidGlassThemeToggle — Standalone Hero Switch faithful to the video
 * Toggles smoothly between Light and Dark mode with liquid glass optics,
 * Sun and Moon glowing icons, and animated internal track labels.
 */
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
