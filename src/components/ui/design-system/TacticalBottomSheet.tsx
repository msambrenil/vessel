"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { ChevronUp, X } from "lucide-react";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { BrutalistButton } from "../BrutalistButton";
import { lockBodyScroll, unlockBodyScroll } from "../BrutalistModal";
import {
  VESSEL_TOKENS,
  updateInteractiveSpecularPointer,
} from "./tokens";

export interface TacticalBottomSheetProps {
  children: React.ReactNode;
  peekContent?: React.ReactNode;
  isExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  title?: string;
  badge?: React.ReactNode;
  className?: string;
  testId?: string;
  fullscreen?: boolean;
  footer?: React.ReactNode;
  hidePeekBar?: boolean;
}

export const TacticalBottomSheet: React.FC<TacticalBottomSheetProps> = ({
  children,
  peekContent,
  isExpanded: controlledExpanded,
  onExpandedChange,
  title = "Filtros & Sintonías",
  badge,
  className = "",
  testId = "tactical-bottom-sheet",
  fullscreen = true,
  footer,
  hidePeekBar = false,
}) => {
  const [internalExpanded, setInternalExpanded] = useState<boolean>(false);
  const isExpanded =
    controlledExpanded !== undefined ? controlledExpanded : internalExpanded;

  const setExpanded = useCallback(
    (nextState: boolean) => {
      audioEngine.playSubBass(nextState ? 65 : 55, 0.1);
      if (onExpandedChange) {
        onExpandedChange(nextState);
      } else {
        setInternalExpanded(nextState);
      }
    },
    [onExpandedChange]
  );

  useEffect(() => {
    if (!isExpanded) return;

    lockBodyScroll();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setExpanded(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      unlockBodyScroll();
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isExpanded, setExpanded]);

  const peekTouchStartYRef = useRef<number | null>(null);
  const handleTouchStartYRef = useRef<number | null>(null);

  const handlePeekTouchStart = (e: React.TouchEvent) => {
    peekTouchStartYRef.current = e.touches[0].clientY;
  };

  const handlePeekTouchEnd = (e: React.TouchEvent) => {
    if (peekTouchStartYRef.current === null) return;
    const deltaY = e.changedTouches[0].clientY - peekTouchStartYRef.current;
    peekTouchStartYRef.current = null;
    if (deltaY < -35 && !isExpanded) {
      setExpanded(true);
    }
  };

  const handleHandleTouchStart = (e: React.TouchEvent) => {
    handleTouchStartYRef.current = e.touches[0].clientY;
  };

  const handleHandleTouchEnd = (e: React.TouchEvent) => {
    if (handleTouchStartYRef.current === null) return;
    const deltaY = e.changedTouches[0].clientY - handleTouchStartYRef.current;
    handleTouchStartYRef.current = null;
    if (deltaY > 35 && isExpanded) {
      setExpanded(false);
    }
  };

  return (
    <>
      {isExpanded && (
        <div
          data-testid="bottom-sheet-backdrop"
          onClick={() => setExpanded(false)}
          aria-hidden="true"
          className="fixed inset-0 bg-[var(--vessel-scrim-backdrop)] backdrop-blur-sm z-[58] transition-opacity duration-300 animate-in fade-in"
        />
      )}

      <div
        data-testid={testId}
        role={isExpanded ? "dialog" : "region"}
        aria-modal={isExpanded ? "true" : undefined}
        aria-label="Panel Táctico de Exploración y Filtros"
        aria-expanded={isExpanded}
        className={`fixed left-0 right-0 max-w-4xl mx-auto text-glass-primary transform-gpu transition-[transform,opacity] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
          isExpanded
            ? fullscreen
              ? `inset-0 h-[100dvh] max-h-[100dvh] rounded-none sm:rounded-[28px] sm:top-auto sm:h-auto sm:max-h-[92dvh] sm:bottom-4 border-0 ${VESSEL_TOKENS.materials.sheet} flex flex-col z-[60] overflow-hidden translate-y-0 opacity-100 animate-in fade-in slide-in-from-bottom-4 duration-200`
              : `bottom-0 ${VESSEL_TOKENS.radii.sheetTop} sm:rounded-[28px] sm:bottom-4 border-0 ${VESSEL_TOKENS.materials.sheet} flex flex-col z-[60] overflow-hidden translate-y-0 opacity-100 animate-in fade-in slide-in-from-bottom-4 duration-200`
            : hidePeekBar
            ? "bottom-0 pointer-events-none opacity-0 translate-y-6 invisible"
            : "bottom-[calc(76px+env(safe-area-inset-bottom,0px))] sm:bottom-[82px] px-3 sm:px-4 pointer-events-none z-38"
        } ${className}`.trim()}
        style={
          isExpanded && !fullscreen
            ? {
                maxHeight:
                  "min(88dvh, calc(100dvh - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px) - 2rem))",
              }
            : undefined
        }
      >
        {/* PEEK MODE */}
        {!isExpanded && !hidePeekBar && (
          <div
            data-testid="bottom-sheet-peek-bar"
            onClick={() => setExpanded(true)}
            onPointerMove={updateInteractiveSpecularPointer}
            onTouchStart={handlePeekTouchStart}
            onTouchEnd={handlePeekTouchEnd}
            className={`relative pointer-events-auto w-full min-h-[44px] ${VESSEL_TOKENS.materials.chrome} ${VESSEL_TOKENS.materials.interactive} hover:bg-obsidian-hover/65 border-0 ${VESSEL_TOKENS.radii.card} px-4 py-2.5 cursor-pointer transition-all duration-200 active:scale-[0.985] select-none group flex items-center`}
          >
            {peekContent ? (
              <div className="w-full">{peekContent}</div>
            ) : (
              <div className="w-full flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-2 h-2 rounded-full bg-electricViolet animate-ping flex-shrink-0" />
                  <span className="text-xs font-sans font-semibold tracking-[-0.01em] text-glass-primary truncate">
                    {title}
                  </span>
                  {badge}
                </div>
                <div className="flex items-center gap-1 text-xs font-sans font-medium text-glass-muted group-hover:text-electricViolet-glow transition-colors flex-shrink-0">
                  <span>Explorar</span>
                  <ChevronUp className="w-4 h-4" aria-hidden="true" />
                </div>
              </div>
            )}
          </div>
        )}

        {/* EXPANDED MODE */}
        <div
          className={
            isExpanded
              ? "flex flex-col flex-1 min-h-0 overflow-hidden"
              : "hidden"
          }
        >
          <div
            data-testid="bottom-sheet-drag-handle"
            onTouchStart={handleHandleTouchStart}
            onTouchEnd={handleHandleTouchEnd}
            className={`px-4 flex flex-col items-center justify-center select-none border-0 ${VESSEL_TOKENS.materials.stickyBar} sticky top-0 z-20 shrink-0 touch-none sm:rounded-t-[28px] ${
              fullscreen
                ? "pt-[max(env(safe-area-inset-top,0px),0.75rem)] pb-2"
                : "pt-2.5 pb-2"
            }`}
          >
            <div
              onClick={() => setExpanded(false)}
              className="w-10 h-1 rounded-full bg-glass-muted/35 hover:bg-glass-muted/55 transition-colors mb-2 cursor-pointer py-2 -my-1"
              title="Arrastrar o tocar para colapsar"
            />
            <div className="w-full flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-sm sm:text-base font-sans font-bold tracking-[-0.015em] text-glass-primary truncate">
                  {title}
                </span>
                {badge}
              </div>
              <BrutalistButton
                variant="ghost"
                size="icon"
                soundEffect="none"
                data-testid="bottom-sheet-collapse-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  setExpanded(false);
                }}
                aria-label="Colapsar panel de filtros"
                className="text-glass-muted hover:text-glass-primary shrink-0"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </BrutalistButton>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto overscroll-contain overflow-x-hidden p-3 sm:p-5 space-y-4 pb-16 no-scrollbar">
            {children}
          </div>

          {footer && (
            <div className={`sticky bottom-0 shrink-0 ${VESSEL_TOKENS.materials.stickyBar} border-0 p-3 sm:p-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] z-20 sm:rounded-b-[28px]`}>
              {footer}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export type StealthBottomSheetProps = TacticalBottomSheetProps;
export type BottomSheetProps = TacticalBottomSheetProps;
export const StealthBottomSheet = TacticalBottomSheet;
export const BottomSheet = TacticalBottomSheet;
