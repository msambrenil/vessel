"use client";

import React, { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  VESSEL_TOKENS,
  updateInteractiveSpecularPointer,
} from "./design-system/tokens";

export type TacticalLockVariant = "default" | "violet" | "blood" | "emerald";
export type TacticalLockSize = "sm" | "md" | "lg" | "xl";

export interface TacticalMorphingLockProps {
  isLocked: boolean;
  onToggle?: (locked: boolean) => void;
  size?: TacticalLockSize;
  variant?: TacticalLockVariant;
  asButton?: boolean;
  disabled?: boolean;
  className?: string;
  label?: string;
  soundEffect?: boolean;
  "aria-label"?: string;
  lockedAriaLabel?: string;
  unlockedAriaLabel?: string;
}

const sizeConfig: Record<
  TacticalLockSize,
  {
    iconSize: number;
    strokeWidth: number;
    containerSize: string;
  }
> = {
  sm: { iconSize: 16, strokeWidth: 2.2, containerSize: "w-8 h-8" },
  md: { iconSize: 20, strokeWidth: 2.2, containerSize: "w-11 h-11" },
  lg: { iconSize: 26, strokeWidth: 2, containerSize: "w-13 h-13" },
  xl: { iconSize: 34, strokeWidth: 1.8, containerSize: "w-16 h-16" },
};

const variantColors: Record<
  TacticalLockVariant,
  {
    lockedColor: string;
    unlockedColor: string;
    lockedGlow: string;
    unlockedGlow: string;
    buttonBg: string;
  }
> = {
  default: {
    lockedColor: "var(--vessel-text-muted)",
    unlockedColor: VESSEL_TOKENS.colors.electricViolet,
    lockedGlow: "rgba(150, 150, 168, 0.22)",
    unlockedGlow: "rgba(139, 92, 246, 0.5)",
    buttonBg: "liquid-glass-pill bg-obsidian-card/80 hover:bg-obsidian-hover/90 ring-1 ring-inset ring-glass-rim",
  },
  violet: {
    lockedColor: "var(--vessel-text-muted)",
    unlockedColor: VESSEL_TOKENS.colors.electricViolet,
    lockedGlow: "rgba(150, 150, 168, 0.22)",
    unlockedGlow: "rgba(139, 92, 246, 0.55)",
    buttonBg: "liquid-glass-pill bg-electricViolet/15 hover:bg-electricViolet/25 ring-1 ring-inset ring-electricViolet/30",
  },
  blood: {
    lockedColor: VESSEL_TOKENS.colors.bloodNeon,
    unlockedColor: VESSEL_TOKENS.colors.mintNeonGlow,
    lockedGlow: "rgba(244, 63, 94, 0.55)",
    unlockedGlow: "rgba(52, 211, 153, 0.55)",
    buttonBg: "liquid-glass-pill bg-bloodNeon/15 hover:bg-bloodNeon/25 ring-1 ring-inset ring-bloodNeon/30",
  },
  emerald: {
    lockedColor: VESSEL_TOKENS.colors.obsidianMuted,
    unlockedColor: VESSEL_TOKENS.colors.mintNeon,
    lockedGlow: "rgba(163, 163, 163, 0.2)",
    unlockedGlow: "rgba(16, 185, 129, 0.55)",
    buttonBg: "liquid-glass-pill bg-mintNeon/15 hover:bg-mintNeon/25 ring-1 ring-inset ring-mintNeon/30",
  },
};

/**
 * TacticalMorphingLock — Spring-animated lock icon & control primitive.
 * Synchronizes shackle rotation with SubBassAudioEngine feedback and guarantees >=44x44px touch ergonomics.
 */
export const TacticalMorphingLock: React.FC<TacticalMorphingLockProps> = ({
  isLocked,
  onToggle,
  size = "md",
  variant = "default",
  asButton = false,
  disabled = false,
  className = "",
  label,
  soundEffect = true,
  "aria-label": ariaLabel,
  lockedAriaLabel,
  unlockedAriaLabel,
}) => {
  const prevLockedRef = useRef(isLocked);
  const cfg = sizeConfig[size];
  const colors = variantColors[variant];

  useEffect(() => {
    if (soundEffect && prevLockedRef.current !== isLocked) {
      if (isLocked) {
        audioEngine.playPulse();
      } else {
        audioEngine.playVaultUnlock();
      }
    }
    prevLockedRef.current = isLocked;
  }, [isLocked, soundEffect]);

  const handleToggle = () => {
    if (disabled || !onToggle) return;
    onToggle(!isLocked);
  };

  const lockColor = isLocked ? colors.lockedColor : colors.unlockedColor;
  const glow = isLocked ? colors.lockedGlow : colors.unlockedGlow;

  const svgContent = (
    <motion.svg
      width={cfg.iconSize}
      height={cfg.iconSize}
      viewBox="0 0 24 24"
      fill="none"
      stroke={lockColor}
      strokeWidth={cfg.strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{
        filter: `drop-shadow(0 0 8px ${glow})`,
      }}
      animate={{
        scale: isLocked ? [1, 0.88, 1.1, 1] : [1, 1.18, 1],
      }}
      transition={{
        duration: 0.5,
        ease: [0.16, 1, 0.3, 1],
      }}
      className="overflow-visible select-none transition-all duration-500 shrink-0"
      aria-hidden="true"
    >
      <motion.path
        d="M7 11V7a5 5 0 0 1 10 0v4"
        initial={false}
        animate={{
          y: isLocked ? 0 : -4.5,
          rotate: isLocked ? 0 : 35,
          transformOrigin: "17px 7px",
        }}
        transition={{
          type: "spring",
          stiffness: 140,
          damping: 15,
          mass: 1,
        }}
      />

      <rect x="3" y="11" width="18" height="11" rx="3" ry="3" />

      <motion.circle
        cx="12"
        cy="16.5"
        r="1.5"
        fill={isLocked ? lockColor : "currentColor"}
        animate={{
          scale: isLocked ? 1 : 1.4,
          opacity: isLocked ? 0.8 : 1,
        }}
        transition={{ duration: 0.4 }}
      />
    </motion.svg>
  );

  if (asButton || onToggle) {
    const dimensionsClass = label
      ? "min-h-[44px] min-w-[44px] px-3.5 py-2"
      : cfg.containerSize;
    const hitSlopClass =
      size === "sm" && !label ? VESSEL_TOKENS.touch.hitSlop : "";

    const resolvedAriaLabel =
      ariaLabel ||
      label ||
      (isLocked
        ? lockedAriaLabel || "Desbloquear acceso"
        : unlockedAriaLabel || "Bloquear acceso");

    return (
      <button
        type="button"
        aria-pressed={isLocked}
        aria-label={resolvedAriaLabel}
        disabled={disabled}
        onClick={handleToggle}
        onPointerMove={updateInteractiveSpecularPointer}
        className={`relative inline-flex items-center justify-center gap-2 ${VESSEL_TOKENS.radii.control} ${VESSEL_TOKENS.materials.interactive} border-0 transition-all duration-300 cursor-pointer select-none touch-manipulation active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian disabled:opacity-40 disabled:cursor-not-allowed ${dimensionsClass} ${hitSlopClass} ${colors.buttonBg} ${className}`.trim()}
      >
        {svgContent}
        {label && (
          <span className="text-xs font-sans font-semibold tracking-[-0.01em] text-glass-primary">
            {label}
          </span>
        )}
      </button>
    );
  }

  return (
    <div
      className={`inline-flex items-center justify-center ${className}`.trim()}
      aria-hidden="true"
    >
      {svgContent}
    </div>
  );
};
