"use client";

import React from "react";
import { motion } from "framer-motion";
import { Eye, EyeOff, Lock, Unlock, Bell, BellOff } from "lucide-react";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { VESSEL_TOKENS } from "./design-system/tokens";

export interface BrutalistSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: React.ReactNode;
  description?: React.ReactNode;
  variant?: "violet" | "emerald" | "blood" | "amber";
  icon?: "eye" | "lock" | "bell" | "none";
  disabled?: boolean;
  size?: "sm" | "md";
  className?: string;
  id?: string;
  "aria-label"?: string;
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
}) => {
  const handleToggle = () => {
    if (disabled) return;
    audioEngine.playPulse();
    onChange(!checked);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      handleToggle();
    }
  };

  const variantColors = {
    violet: {
      activeBg: "bg-electricViolet shadow-[inset_0_1px_0_0_rgba(255,255,255,0.32),0_0_14px_rgba(139,92,246,0.55)]",
      ring: "focus-visible:ring-electricViolet",
      dot: "bg-white text-electricViolet shadow-[0_2px_8px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.95)]",
    },
    emerald: {
      activeBg: "bg-emerald-600 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.32),0_0_14px_rgba(16,185,129,0.55)]",
      ring: "focus-visible:ring-emerald-400",
      dot: "bg-white text-emerald-600 shadow-[0_2px_8px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.95)]",
    },
    blood: {
      activeBg: "bg-bloodNeon shadow-[inset_0_1px_0_0_rgba(255,255,255,0.32),0_0_14px_rgba(244,63,94,0.55)]",
      ring: "focus-visible:ring-bloodNeon",
      dot: "bg-white text-bloodNeon shadow-[0_2px_8px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.95)]",
    },
    amber: {
      activeBg: "bg-amber-600 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.32),0_0_14px_rgba(245,158,11,0.55)]",
      ring: "focus-visible:ring-amber-400",
      dot: "bg-white text-amber-600 shadow-[0_2px_8px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.95)]",
    },
  };

  const selectedVariant = variantColors[variant] || variantColors.violet;

  const isSmall = size === "sm";
  const pillDimensions = isSmall ? "w-10 h-6 p-0.5" : "w-12 h-7 p-1";
  const dotDimensions = "w-5 h-5 group-active/switch:w-6 transition-[width] duration-150";

  const renderThumbIcon = () => {
    if (icon === "eye") {
      return checked ? (
        <Eye
          aria-hidden="true"
          className="w-3 h-3 stroke-[2.5] transition-all duration-300 scale-100 rotate-0"
        />
      ) : (
        <EyeOff
          aria-hidden="true"
          className="w-3 h-3 stroke-[2.5] text-neutral-500 transition-all duration-300 scale-90 -rotate-12"
        />
      );
    }
    if (icon === "lock") {
      return checked ? (
        <Lock
          aria-hidden="true"
          className="w-3 h-3 stroke-[2.5] transition-all duration-300 scale-100 rotate-0"
        />
      ) : (
        <Unlock
          aria-hidden="true"
          className="w-3 h-3 stroke-[2.5] text-neutral-500 transition-all duration-300 scale-90 -rotate-12"
        />
      );
    }
    if (icon === "bell") {
      return checked ? (
        <Bell
          aria-hidden="true"
          className="w-3 h-3 stroke-[2.5] transition-all duration-300 scale-100 rotate-0"
        />
      ) : (
        <BellOff
          aria-hidden="true"
          className="w-3 h-3 stroke-[2.5] text-neutral-500 transition-all duration-300 scale-90 -rotate-12"
        />
      );
    }
    return null;
  };

  const handleButtonClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    handleToggle();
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
      className={`group/switch relative inline-flex items-center ${
        checked ? "justify-end" : "justify-start"
      } rounded-full border-0 transition-colors duration-300 cursor-pointer flex-shrink-0 select-none touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian active:scale-[0.97] disabled:opacity-40 disabled:cursor-not-allowed ${
        VESSEL_TOKENS.touch.hitSlop
      } ${pillDimensions} ${selectedVariant.ring} ${
        checked
          ? selectedVariant.activeBg
          : `bg-concrete ${VESSEL_TOKENS.materials.satinWell} ring-1 ring-inset ring-glass-rim`
      }`}
    >
      <motion.span
        layout
        transition={VESSEL_TOKENS.motion.morphDropletSpring}
        aria-hidden="true"
        className={`pointer-events-none rounded-full flex items-center justify-center ${dotDimensions} ${selectedVariant.dot}`}
      >
        {renderThumbIcon()}
      </motion.span>
    </button>
  );

  if (!label && !description) {
    return (
      <div
        onClick={handleToggle}
        className={`min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer ${className}`.trim()}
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
