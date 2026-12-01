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
  cinema?: boolean;
}

export const TacticalBadge: React.FC<TacticalBadgeProps> = ({
  variant = "neutral",
  size = "default",
  pulse = false,
  icon,
  mono = false,
  glass = false,
  cinema = false,
  className = "",
  children,
  ...props
}) => {
  const fontClasses = mono
    ? "font-mono font-semibold tracking-[0.02em]"
    : "font-sans font-semibold tabular-nums tracking-[-0.01em]";

  const baseClasses = `m3e-text-trim inline-flex items-center ${fontClasses} rounded-full border-0 select-none transition-all whitespace-nowrap flex-shrink-0 ${
    glass ? "liquid-glass-pill backdrop-blur-md backdrop-saturate-150 shadow-sm" : ""
  }`;

  const variantClasses: Record<TacticalBadgeVariant, string> = {
    violet: "bg-electricViolet/14 text-[var(--vessel-accent-ink)] ring-1 ring-inset ring-electricViolet/25",
    amber: "bg-amber-500/14 text-[var(--vessel-amber-ink)] ring-1 ring-inset ring-amber-500/25",
    gold: "bg-amber-500/14 text-[var(--vessel-amber-ink)] ring-1 ring-inset ring-amber-500/25",
    blood: "bg-bloodNeon/14 text-bloodNeon ring-1 ring-inset ring-bloodNeon/25",
    danger: "bg-bloodNeon text-white ring-1 ring-inset ring-white/20",
    emerald: "bg-emerald-500/14 text-[var(--vessel-sage-ink)] ring-1 ring-inset ring-emerald-500/25",
    purple: "bg-electricViolet/14 text-[var(--vessel-accent-ink)] ring-1 ring-inset ring-electricViolet/25",
    cyan: "bg-sky-500/14 text-sky-700 dark:text-sky-300 ring-1 ring-inset ring-sky-500/25",
    pink: "bg-rose-500/14 text-rose-700 dark:text-rose-300 ring-1 ring-inset ring-rose-500/25",
    neutral: "bg-obsidian-hover text-glass-secondary ring-1 ring-inset ring-glass-rim",
  };

  const cinemaVariantClasses: Record<TacticalBadgeVariant, string> = {
    violet: "bg-[#14110F]/86 text-[#FF9E8C] ring-1 ring-inset ring-[#EC6B56]/40 shadow-sm",
    purple: "bg-[#14110F]/86 text-[#FF9E8C] ring-1 ring-inset ring-[#EC6B56]/40 shadow-sm",
    amber: "bg-[#14110F]/86 text-[#F3B56B] ring-1 ring-inset ring-[#E59A46]/35 shadow-sm",
    gold: "bg-[#14110F]/86 text-[#F3B56B] ring-1 ring-inset ring-[#E59A46]/35 shadow-sm",
    blood: "bg-[#14110F]/86 text-[#FF8589] ring-1 ring-inset ring-[#F0565B]/45 shadow-sm",
    danger: "bg-bloodNeon text-white ring-1 ring-inset ring-white/20 shadow-sm",
    emerald: "bg-[#14110F]/86 text-[#74DBA9] ring-1 ring-inset ring-[#52C48E]/35 shadow-sm",
    cyan: "bg-[#14110F]/86 text-[#F5F0EA] ring-1 ring-inset ring-white/15 shadow-sm",
    pink: "bg-[#14110F]/86 text-[#F5F0EA] ring-1 ring-inset ring-white/15 shadow-sm",
    neutral: "bg-[#14110F]/86 text-[#F5F0EA] ring-1 ring-inset ring-white/15 shadow-sm",
  };

  const resolvedVariantClass = cinema
    ? cinemaVariantClasses[variant]
    : variantClasses[variant];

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
    emerald: "bg-mintNeon",
    purple: "bg-electricViolet",
    cyan: "bg-sky-500",
    pink: "bg-rose-500",
    neutral: "bg-glass-muted",
  };

  return (
    <span
      className={`${baseClasses} ${resolvedVariantClass} ${sizeClasses[size]} ${className}`.trim()}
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
