"use client";

import React from "react";
import { ChevronLeft } from "lucide-react";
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
  rightAction,
  bottomSlot,
  maxWidthClassName = "max-w-5xl",
  sticky = true,
  soundEffect = "pulse",
  className = "",
  testId = "subroute-glass-header",
}) => {
  const handleBackClick = () => {
    if (soundEffect === "pulse") {
      audioEngine.playPulse?.();
    }
    onBack();
  };

  return (
    <header
      data-testid={testId}
      className={`${
        sticky ? "sticky top-0 z-[45]" : "relative z-20"
      } w-full ${VESSEL_TOKENS.materials.stickyBar} select-none px-3.5 sm:px-6 pt-[max(env(safe-area-inset-top,0px),0.625rem)] pb-2.5 transition-all duration-200 ${className}`.trim()}
    >
      <div className={`w-full ${maxWidthClassName} mx-auto`}>
        <GlassEffectContainer
          namespace="subroute-header"
          spacing={8}
          className="grid grid-cols-[minmax(44px,auto)_1fr_minmax(44px,auto)] items-center gap-2 min-h-[44px]"
        >
          <div className="flex items-center justify-start">
            <button
              type="button"
              onClick={handleBackClick}
              onPointerMove={updateInteractiveSpecularPointer}
              aria-label={backAriaLabel}
              className={`relative inline-flex items-center justify-center gap-1.5 min-h-[38px] min-w-[40px] ${
                backLabel ? "pl-2 pr-3.5" : "px-2"
              } rounded-full ${VESSEL_TOKENS.materials.pill} ${VESSEL_TOKENS.materials.interactive} ${VESSEL_TOKENS.touch.hitSlopY} text-glass-primary hover:bg-obsidian-hover/65 ${VESSEL_TOKENS.motion.pulseTactile} transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary`}
            >
              <ChevronLeft className="w-5 h-5 stroke-[2.25] shrink-0" />
              {backLabel && (
                <span className="hidden sm:inline text-xs font-sans font-semibold tracking-[-0.01em] text-glass-primary">
                  {backLabel}
                </span>
              )}
            </button>
          </div>

          <div className="flex flex-col items-center justify-center min-w-0 text-center px-1">
            <div className="flex items-center justify-center gap-2 min-w-0 max-w-full">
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
          </div>
        </GlassEffectContainer>

        {bottomSlot && <div className="mt-2.5">{bottomSlot}</div>}
      </div>
    </header>
  );
};

export type StealthSubrouteHeaderProps = SubrouteGlassHeaderProps;
export const StealthSubrouteHeader = SubrouteGlassHeader;
