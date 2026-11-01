"use client";

import React from "react";
import { X } from "lucide-react";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  VESSEL_TOKENS,
  updateInteractiveSpecularPointer,
} from "./design-system/tokens";

export type FilterPillVariant =
  | "default"
  | "violet"
  | "purple"
  | "amber"
  | "emerald"
  | "cyan"
  | "blood";

export interface FilterPillProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onClick"> {
  label: string;
  icon?: React.ReactNode;
  active?: boolean;
  count?: number;
  size?: "sm" | "md" | "default";
  variant?: FilterPillVariant;
  onClick?: () => void;
  onClear?: () => void;
  soundEffect?: boolean;
  testId?: string;
}

export const FilterPill: React.FC<FilterPillProps> = ({
  label,
  icon,
  active = false,
  count,
  size = "default",
  variant = "default",
  onClick,
  onClear,
  soundEffect = true,
  disabled = false,
  className = "",
  title,
  testId,
  ...props
}) => {
  const handleClick = () => {
    if (disabled) return;
    if (soundEffect) {
      audioEngine.playPulse();
    }
    onClick?.();
  };

  const handleClear = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (soundEffect) {
      audioEngine.playPulse();
    }
    onClear?.();
  };

  const activeStyles: Record<FilterPillVariant, string> = {
    default:
      "bg-electricViolet text-white font-semibold shadow-[inset_0_1px_0_0_rgba(255,255,255,0.28),0_4px_16px_rgba(139,92,246,0.35)] border-0",
    violet:
      "bg-electricViolet text-white font-semibold shadow-[inset_0_1px_0_0_rgba(255,255,255,0.28),0_4px_16px_rgba(139,92,246,0.35)] border-0",
    purple:
      "bg-electricViolet text-white font-semibold shadow-[inset_0_1px_0_0_rgba(255,255,255,0.28),0_4px_16px_rgba(139,92,246,0.35)] border-0",
    amber:
      "bg-amber-600 text-white font-semibold shadow-[inset_0_1px_0_0_rgba(255,255,255,0.28),0_4px_16px_rgba(245,158,11,0.35)] border-0",
    emerald:
      "bg-emerald-600 text-white font-semibold shadow-[inset_0_1px_0_0_rgba(255,255,255,0.28),0_4px_16px_rgba(16,185,129,0.35)] border-0",
    cyan:
      "bg-cyan-600 text-white font-semibold shadow-[inset_0_1px_0_0_rgba(255,255,255,0.28),0_4px_16px_rgba(8,145,178,0.35)] border-0",
    blood:
      "bg-bloodNeon text-white font-semibold shadow-[inset_0_1px_0_0_rgba(255,255,255,0.28),0_4px_16px_rgba(244,63,94,0.35)] border-0",
  };

  const idleStyles = `${VESSEL_TOKENS.materials.pill} text-glass-secondary font-medium hover:text-glass-primary border-0 transition-colors`;

  const sizeClasses = {
    sm: "min-h-[36px] px-3 py-1 text-xs gap-1.5",
    md: "min-h-[44px] sm:min-h-9 px-3.5 py-1.5 text-xs sm:text-sm gap-1.5",
    default: "min-h-[44px] sm:min-h-9 px-3.5 py-1.5 text-xs sm:text-sm gap-1.5",
  };

  const resolvedTestId =
    testId ||
    ((props as Record<string, unknown>)["data-testid"] as string | undefined);

  if (active && onClear) {
    return (
      <div
        className={`relative inline-flex items-center ${sizeClasses[size]} rounded-full font-sans tracking-[-0.01em] transition-all duration-150 shrink-0 select-none touch-manipulation ${activeStyles[variant]} ${className}`.trim()}
      >
        <button
          type="button"
          onClick={handleClick}
          onPointerMove={updateInteractiveSpecularPointer}
          aria-pressed={active}
          disabled={disabled}
          title={title}
          data-testid={resolvedTestId}
          className={`relative pl-1 pr-2 py-1 min-h-[36px] flex items-center gap-1.5 cursor-pointer rounded-l-full border-0 ${VESSEL_TOKENS.materials.interactive} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary active:scale-[0.97] disabled:opacity-40 disabled:cursor-not-allowed ${
            size === "sm" ? VESSEL_TOKENS.touch.hitSlopY : ""
          }`}
          {...props}
        >
          {icon && (
            <span className="shrink-0 leading-none" aria-hidden="true">
              {icon}
            </span>
          )}
          <span className="whitespace-nowrap truncate">{label}</span>
          {typeof count === "number" && count > 0 && (
            <span className="text-[11px] px-1.5 py-0.5 rounded-full font-mono shrink-0 bg-black/25 text-white font-semibold shadow-xs">
              {count}
            </span>
          )}
        </button>
        <span
          aria-hidden="true"
          className="w-[0.5px] h-4 bg-white/30 shrink-0 pointer-events-none"
        />
        <button
          type="button"
          onClick={handleClear}
          aria-label={`Limpiar ${label}`}
          title={`Limpiar ${label}`}
          className={`relative pr-1 pl-1.5 py-1 min-h-[36px] min-w-[32px] rounded-r-full border-0 hover:bg-black/20 text-white/90 hover:text-white cursor-pointer flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary active:scale-[0.97] ${
            size === "sm" ? VESSEL_TOKENS.touch.hitSlopY : ""
          }`}
        >
          <X className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      onPointerMove={updateInteractiveSpecularPointer}
      aria-pressed={active}
      disabled={disabled}
      title={title}
      data-testid={resolvedTestId}
      className={`relative rounded-full font-sans tracking-[-0.01em] flex items-center transition-all duration-150 shrink-0 cursor-pointer border-0 select-none touch-manipulation ${VESSEL_TOKENS.materials.interactive} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary active:scale-[0.97] disabled:opacity-40 disabled:cursor-not-allowed ${
        sizeClasses[size]
      } ${size === "sm" ? VESSEL_TOKENS.touch.hitSlopY : ""} ${
        active ? activeStyles[variant] : idleStyles
      } ${className}`.trim()}
      {...props}
    >
      {icon && (
        <span className="shrink-0 leading-none" aria-hidden="true">
          {icon}
        </span>
      )}
      <span className="whitespace-nowrap truncate">{label}</span>
      {typeof count === "number" && count > 0 && (
        <span
          className={`text-[11px] px-1.5 py-0.5 rounded-full font-mono shrink-0 ${
            active
              ? "bg-black/25 text-white font-semibold"
              : "bg-obsidian-surface text-glass-muted"
          }`}
        >
          {count}
        </span>
      )}
    </button>
  );
};
