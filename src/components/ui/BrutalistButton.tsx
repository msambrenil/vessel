"use client";

import React, { useEffect, useRef } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { twMerge } from "tailwind-merge";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  VESSEL_TOKENS,
  updateInteractiveSpecularPointer,
} from "./design-system/tokens";

export type BrutalistButtonVariant =
  | "primary"
  | "danger"
  | "crimson"
  | "secondary"
  | "subtle"
  | "ghost"
  | "outline"
  | "mint"
  | "amber"
  | "tactical"
  | "favorite"
  | "surface"
  | "glass"
  | "glass-prominent";

export type BrutalistButtonSize =
  | "default"
  | "sm"
  | "md"
  | "lg"
  | "xs"
  | "icon"
  | "compact"
  | "compact-icon";

export interface BrutalistButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: BrutalistButtonVariant;
  size?: BrutalistButtonSize;
  soundEffect?: "pulse" | "subbass" | "vault" | "none";
  isLoading?: boolean;
  isSaving?: boolean;
  isSuccess?: boolean;
  savingText?: string;
  successText?: string;
}

export const BrutalistButton = React.forwardRef<
  HTMLButtonElement,
  BrutalistButtonProps
>(
  (
    {
      variant = "primary",
      size = "default",
      soundEffect = "pulse",
      isLoading = false,
      isSaving = false,
      isSuccess = false,
      savingText = "Guardando...",
      successText = "¡Guardado!",
      disabled = false,
      onClick,
      onPointerMove,
      className = "",
      children,
      type = "button",
      ...props
    },
    ref
  ) => {
    const prevSuccessRef = useRef(false);

    useEffect(() => {
      if (isSuccess && !prevSuccessRef.current) {
        audioEngine.playSuccess?.();
      }
      prevSuccessRef.current = isSuccess;
    }, [isSuccess]);

    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      if (disabled || isLoading || isSaving) return;

      if (soundEffect === "pulse") {
        audioEngine.playPulse?.();
      } else if (soundEffect === "subbass") {
        audioEngine.playSubBass?.(75);
      } else if (soundEffect === "vault") {
        audioEngine.playVaultUnlock?.();
      }

      onClick?.(e);
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
      if (!disabled) {
        updateInteractiveSpecularPointer(e);
      }
      onPointerMove?.(e);
    };

    const isSurface = variant === "surface";
    const isPositionOverridden = className.includes("absolute") || className.includes("fixed");

    const interactiveBase = `${isPositionOverridden ? "" : "relative "}${VESSEL_TOKENS.materials.interactive} transition-all duration-200 cursor-pointer select-none touch-manipulation active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian disabled:opacity-40 disabled:saturate-[0.38] disabled:cursor-not-allowed disabled:active:scale-100 border-0`;

    const layoutBase = isSurface
      ? `text-left ${VESSEL_TOKENS.radii.card} font-sans`
      : `inline-flex items-center justify-center ${VESSEL_TOKENS.radii.control} active:rounded-[10px] font-sans font-semibold tracking-[-0.01em]`;

    const variantClasses: Record<BrutalistButtonVariant, string> = {
      primary:
        "bg-electricViolet text-white hover:bg-electricViolet-glow hover:brightness-105 hover:shadow-[0_8px_22px_rgba(224,90,71,0.32)] active:bg-electricViolet-dim focus-visible:ring-electricViolet border-0 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.26),0_6px_18px_-4px_rgba(224,90,71,0.34)]",
      danger:
        "bg-bloodNeon text-white hover:bg-bloodNeon-glow hover:brightness-105 hover:shadow-[0_8px_22px_rgba(214,61,66,0.32)] active:bg-bloodNeon-dim focus-visible:ring-bloodNeon border-0 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.26),0_6px_18px_-4px_rgba(214,61,66,0.34)]",
      crimson:
        "bg-bloodNeon text-white hover:bg-bloodNeon-glow hover:brightness-105 hover:shadow-[0_8px_22px_rgba(214,61,66,0.32)] active:bg-bloodNeon-dim focus-visible:ring-bloodNeon border-0 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.26),0_6px_18px_-4px_rgba(214,61,66,0.34)]",
      secondary:
        `${VESSEL_TOKENS.materials.satinCard} text-glass-primary hover:bg-obsidian-hover/85 active:bg-obsidian-card focus-visible:ring-primary border-0`,
      subtle:
        "bg-obsidian-hover/60 text-glass-secondary hover:bg-obsidian-hover hover:text-glass-primary active:bg-obsidian-hover/40 focus-visible:ring-primary border-0",
      ghost:
        "bg-transparent text-glass-muted hover:text-glass-primary hover:bg-obsidian-hover/55 active:bg-obsidian-hover/35 focus-visible:ring-primary border-0",
      outline:
        "bg-transparent text-glass-secondary hover:text-glass-primary hover:bg-obsidian-hover/50 active:bg-obsidian-hover/30 ring-1 ring-inset ring-glass-rim focus-visible:ring-primary border-0",
      mint:
        "bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white focus-visible:ring-emerald-400 font-semibold border-0 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.26),0_6px_18px_-4px_rgba(46,125,91,0.30)]",
      amber:
        "bg-amber-600 hover:bg-amber-500 active:bg-amber-700 text-white focus-visible:ring-amber-400 font-semibold border-0 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.26),0_6px_18px_-4px_rgba(196,116,36,0.30)]",
      tactical:
        "bg-obsidian-hover hover:bg-concrete active:bg-obsidian-card text-glass-primary shadow-card-elevation focus-visible:ring-primary border-0",
      favorite:
        `${VESSEL_TOKENS.materials.pill} text-glass-secondary hover:text-[var(--vessel-amber-ink)] focus-visible:ring-amber-400 aria-pressed:bg-amber-500/18 aria-pressed:text-[var(--vessel-amber-ink)] border-0`,
      surface:
        "bg-transparent text-inherit focus-visible:ring-primary border-0",
      glass:
        `${VESSEL_TOKENS.materials.pill} text-glass-primary hover:bg-obsidian-hover/65 active:bg-obsidian-hover/40 focus-visible:ring-primary border-0`,
      "glass-prominent":
        `${VESSEL_TOKENS.materials.prominent} text-white hover:brightness-105 active:brightness-95 focus-visible:ring-electricViolet border-0`,
    };

    const sizeClasses: Record<BrutalistButtonSize, string> = {
      default: "min-h-[44px] px-4 py-2.5 text-sm gap-2",
      md: "min-h-[44px] px-4 py-2.5 text-sm gap-2",
      sm: `min-h-[36px] px-3 py-1.5 text-xs gap-1.5 ${VESSEL_TOKENS.touch.hitSlop}`,
      xs: `min-h-[32px] px-2.5 py-1 text-[11px] gap-1 ${VESSEL_TOKENS.touch.hitSlop}`,
      lg: "min-h-[50px] px-6 py-3 text-base gap-2.5",
      icon: "w-11 h-11 min-w-[44px] min-h-[44px] p-0 flex items-center justify-center text-sm",
      compact: `min-h-[36px] px-3 py-1.5 text-xs gap-1.5 ${VESSEL_TOKENS.touch.hitSlop}`,
      "compact-icon": `w-9 h-9 min-w-0 min-h-0 p-0 flex items-center justify-center text-xs ${VESSEL_TOKENS.touch.hitSlop}`,
    };

    const resolvedSizeClass =
      isSurface && size === "default" ? "min-h-[44px]" : sizeClasses[size];

    const savingClasses = isSaving
      ? "!bg-electricViolet/90 !border-0 shadow-violet-soft cursor-wait transition-all duration-500 ease-out"
      : "";
    const successClasses = isSuccess
      ? "!bg-mintNeon !text-white !border-0 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.3),0_4px_16px_rgba(16,185,129,0.4)] font-semibold transition-all duration-500 ease-out"
      : "";

    const combinedClasses = twMerge(
      `${interactiveBase} ${layoutBase} ${variantClasses[variant]} ${resolvedSizeClass} ${savingClasses} ${successClasses} ${className}`.trim()
    );

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isLoading || isSaving}
        aria-busy={isLoading || isSaving ? "true" : undefined}
        onClick={handleClick}
        onPointerMove={handlePointerMove}
        className={combinedClasses}
        {...props}
      >
        {(isSaving || isSuccess) && (
          <span
            className="absolute inset-0 overflow-hidden rounded-[inherit] pointer-events-none"
            aria-hidden="true"
          >
            {isSaving && (
              <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-tactical-shimmer" />
            )}
            {isSuccess && (
              <span className="absolute inset-0 bg-white/35 animate-out fade-out duration-500" />
            )}
          </span>
        )}

        {isSuccess ? (
          <span className="relative z-10 inline-flex items-center gap-1.5 animate-in zoom-in-90 duration-300">
            <CheckCircle2
              className="w-4 h-4 stroke-[2.5] text-white animate-success-pop"
              aria-hidden="true"
            />
            <span>{successText}</span>
          </span>
        ) : isSaving ? (
          <span className="relative z-10 inline-flex items-center gap-1.5 animate-in fade-in duration-300">
            <Loader2
              className="w-4 h-4 animate-spin text-white"
              aria-hidden="true"
            />
            <span>{savingText}</span>
          </span>
        ) : isLoading ? (
          <span className="relative z-10 inline-flex items-center gap-2">
            <span
              className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin"
              aria-hidden="true"
            />
            <span>{children}</span>
          </span>
        ) : (
          children
        )}
      </button>
    );
  }
);

BrutalistButton.displayName = "BrutalistButton";

export type StealthButtonVariant = BrutalistButtonVariant;
export type StealthButtonSize = BrutalistButtonSize;
export type StealthButtonProps = BrutalistButtonProps;
export type ButtonProps = BrutalistButtonProps;
export const StealthButton = BrutalistButton;
export const Button = BrutalistButton;
