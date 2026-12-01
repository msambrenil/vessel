"use client";

import React, { useEffect } from "react";
import { ChevronLeft, X } from "lucide-react";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { GlassEffectContainer } from "./GlassEffectContainer";
import {
  VESSEL_TOKENS,
  updateInteractiveSpecularPointer,
} from "./design-system/tokens";

export interface SubrouteGlassHeaderProps {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  icon?: React.ReactNode;
  onBack: () => void;
  backLabel?: string;
  backAriaLabel?: string;
  hideDesktopBack?: boolean;
  closeAriaLabel?: string;
  enableEscapeClose?: boolean;
  floatingDesktop?: boolean;
  rightAction?: React.ReactNode;
  bottomSlot?: React.ReactNode;
  maxWidthClassName?: string;
  sticky?: boolean;
  soundEffect?: "pulse" | "none";
  className?: string;
  testId?: string;
}

export const SubrouteGlassHeader: React.FC<SubrouteGlassHeaderProps> = ({
  title,
  subtitle,
  icon,
  onBack,
  backLabel,
  backAriaLabel = "Volver",
  hideDesktopBack = true,
  closeAriaLabel = "Cerrar",
  enableEscapeClose = true,
  floatingDesktop = true,
  rightAction,
  bottomSlot,
  maxWidthClassName = "max-w-[2200px]",
  sticky = true,
  soundEffect = "pulse",
  className = "",
  testId = "subroute-glass-header",
}) => {
  const handleBackClick = React.useCallback(() => {
    if (soundEffect === "pulse") {
      audioEngine.playPulse?.();
    }
    onBack();
  }, [onBack, soundEffect]);

  useEffect(() => {
    if (!enableEscapeClose || typeof window === "undefined") return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (document.querySelector('[role="dialog"]')) return;
      handleBackClick();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [enableEscapeClose, handleBackClick]);

  const floatingDesktopClass = floatingDesktop
    ? "lg:rounded-[24px] lg:mx-4 lg:mt-4 lg:w-auto lg:ring-1 lg:ring-inset lg:ring-glass-rim/55 lg:shadow-[var(--vessel-glass-chrome-shadow)]"
    : "";

  return (
    <header
      data-testid={testId}
      className={`${
        sticky
          ? floatingDesktop
            ? "sticky top-0 lg:top-4 z-[45]"
            : "sticky top-0 z-[45]"
          : "relative z-20"
      } w-full ${VESSEL_TOKENS.materials.stickyBar} ${floatingDesktopClass} select-none px-3.5 sm:px-6 lg:px-6 pt-[max(env(safe-area-inset-top,0px),0.625rem)] pb-2.5 transition-all duration-200 ${className}`.trim()}
    >
      <div className={`w-full ${maxWidthClassName} mx-auto`}>
        <GlassEffectContainer
          namespace="subroute-header"
          spacing={8}
          className="grid grid-cols-[minmax(0,auto)_1fr_minmax(44px,auto)] lg:grid-cols-[auto_1fr_auto] items-center gap-2 min-h-[44px]"
        >
          <div className="flex items-center justify-start">
            <button
              type="button"
              onClick={handleBackClick}
              onPointerMove={updateInteractiveSpecularPointer}
              aria-label={backAriaLabel}
              className={`relative inline-flex items-center justify-center gap-1.5 min-h-[38px] min-w-[40px] ${
                backLabel ? "pl-2 pr-3.5" : "px-2"
              } rounded-full ${VESSEL_TOKENS.materials.pill} ${VESSEL_TOKENS.materials.interactive} ${VESSEL_TOKENS.touch.hitSlopY} text-glass-primary hover:bg-obsidian-hover/65 ${VESSEL_TOKENS.motion.pulseTactile} transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                hideDesktopBack ? "lg:hidden" : ""
              }`}
            >
              <ChevronLeft className="w-5 h-5 stroke-[2.25] shrink-0" />
              {backLabel && (
                <span className="hidden sm:inline text-xs font-sans font-semibold tracking-[-0.01em] text-glass-primary">
                  {backLabel}
                </span>
              )}
            </button>
          </div>

          <div className="flex flex-col items-center lg:items-start justify-center min-w-0 text-center lg:text-left px-1">
            <div className="flex items-center justify-center lg:justify-start gap-2 min-w-0 max-w-full">
              {icon && (
                <span className="shrink-0 text-electricViolet-glow flex items-center justify-center">
                  {icon}
                </span>
              )}
              <h1 className="text-sm sm:text-base font-sans font-bold tracking-[-0.015em] text-glass-primary truncate">
                {title}
              </h1>
            </div>
            {subtitle && (
              <p className="text-[11px] font-sans font-medium tracking-[-0.01em] text-glass-muted truncate max-w-full mt-0.5">
                {subtitle}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-1.5">
            {rightAction}
            {hideDesktopBack && (
              <button
                type="button"
                onClick={handleBackClick}
                onPointerMove={updateInteractiveSpecularPointer}
                aria-label={closeAriaLabel}
                title={`${closeAriaLabel} (Esc)`}
                data-testid="desktop-window-close-btn"
                className={`hidden lg:inline-flex items-center justify-center w-9 h-9 rounded-full ${VESSEL_TOKENS.materials.pill} ${VESSEL_TOKENS.materials.interactive} text-glass-secondary hover:text-glass-primary hover:bg-obsidian-hover/65 ${VESSEL_TOKENS.motion.pulseTactile} transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary`}
              >
                <X className="w-4 h-4 stroke-[2.25]" aria-hidden="true" />
              </button>
            )}
          </div>
        </GlassEffectContainer>

        {bottomSlot && <div className="mt-2.5">{bottomSlot}</div>}
      </div>
    </header>
  );
};

export type StealthSubrouteHeaderProps = SubrouteGlassHeaderProps;
export const StealthSubrouteHeader = SubrouteGlassHeader;
