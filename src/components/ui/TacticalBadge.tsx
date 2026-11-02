"use client";

import React from "react";

export type TacticalBadgeVariant =
  | "violet"
  | "amber"
  | "blood"
  | "danger"
  | "emerald"
  | "purple"
  | "gold"
  | "cyan"
  | "pink"
  | "neutral";

export type TacticalBadgeSize = "xs" | "sm" | "default" | "lg";

export interface TacticalBadgeProps
  extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: TacticalBadgeVariant;
  size?: TacticalBadgeSize;
  pulse?: boolean;
  icon?: React.ReactNode;
  mono?: boolean;
  glass?: boolean;
}

export const TacticalBadge: React.FC<TacticalBadgeProps> = ({
  variant = "neutral",
  size = "default",
  pulse = false,
  icon,
  mono = false,
  glass = false,
  className = "",
  children,
  ...props
}) => {
  const fontClasses = mono
    ? "font-mono font-semibold tracking-[0.02em]"
    : "font-sans font-semibold tracking-[-0.01em]";

  const baseClasses = `inline-flex items-center ${fontClasses} rounded-full border-0 select-none transition-all whitespace-nowrap flex-shrink-0 ${
    glass ? "liquid-glass-pill backdrop-blur-md backdrop-saturate-150 shadow-sm" : ""
  }`;

  const variantClasses: Record<TacticalBadgeVariant, string> = {
    violet: "bg-electricViolet/15 text-electricViolet-glow ring-1 ring-inset ring-electricViolet/25",
    amber: "bg-amber-500/15 text-champagneGold ring-1 ring-inset ring-amber-500/25",
    gold: "bg-amber-500/15 text-champagneGold ring-1 ring-inset ring-amber-500/25",
    blood: "bg-bloodNeon/15 text-bloodNeon ring-1 ring-inset ring-bloodNeon/25",
    danger: "bg-bloodNeon text-white ring-1 ring-inset ring-white/20",
    emerald: "bg-emerald-500/15 text-emerald-400 ring-1 ring-inset ring-emerald-500/25",
    purple: "bg-purple-500/15 text-purple-300 ring-1 ring-inset ring-purple-500/25",
    cyan: "bg-cyan-500/15 text-cyan-300 ring-1 ring-inset ring-cyan-500/25",
    pink: "bg-pink-500/15 text-pink-300 ring-1 ring-inset ring-pink-500/25",
    neutral: "bg-obsidian-hover text-neutral-300 ring-1 ring-inset ring-glass-rim",
  };

  const sizeClasses: Record<TacticalBadgeSize, string> = {
    xs: "text-[10px] px-2 py-0.5 gap-1",
    sm: "text-[11px] px-2.5 py-0.5 gap-1",
    default: "text-xs px-2.5 py-1 gap-1.5",
    lg: "text-xs sm:text-sm px-3 py-1.5 gap-2",
  };

  const pulseColorMap: Record<TacticalBadgeVariant, string> = {
    violet: "bg-electricViolet",
    amber: "bg-champagneGold",
    gold: "bg-champagneGold",
    blood: "bg-bloodNeon",
    danger: "bg-white",
    emerald: "bg-emerald-400",
    purple: "bg-purple-400",
    cyan: "bg-cyan-400",
    pink: "bg-pink-400",
    neutral: "bg-neutral-400",
  };

  return (
    <span
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`.trim()}
      {...props}
    >
      {pulse && (
        <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
          <span
            className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${pulseColorMap[variant]}`}
          />
          <span
            className={`relative inline-flex rounded-full h-1.5 w-1.5 ${pulseColorMap[variant]}`}
          />
        </span>
      )}
      {icon && (
        <span className="inline-flex shrink-0" aria-hidden="true">
          {icon}
        </span>
      )}
      {children}
    </span>
  );
};

export type StealthBadgeVariant = TacticalBadgeVariant;
export type StealthBadgeSize = TacticalBadgeSize;
export type StealthBadgeProps = TacticalBadgeProps;
export type BadgeProps = TacticalBadgeProps;
export const StealthBadge = TacticalBadge;
export const Badge = TacticalBadge;
