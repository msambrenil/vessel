"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Search, X } from "lucide-react";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { VESSEL_TOKENS } from "./design-system/tokens";

export interface TacticalSearchInputProps {
  value: string;
  onChange: (value: string) => void;
  onClear?: () => void;
  placeholder?: string;
  ariaLabel?: string;
  testId?: string;
  className?: string;
  autoFocus?: boolean;
  shape?: "control" | "capsule";
}

export const TacticalSearchInput: React.FC<TacticalSearchInputProps> = ({
  value,
  onChange,
  onClear,
  placeholder = "Buscar...",
  ariaLabel = "Buscar",
  testId,
  className = "",
  autoFocus = false,
  shape = "control",
}) => {
  const handleClear = () => {
    audioEngine.playPulse();
    onChange("");
    onClear?.();
  };

  const radiusClass = shape === "capsule" ? "rounded-full" : VESSEL_TOKENS.radii.control;
  const clearRadiusClass = shape === "capsule" ? "rounded-full" : "rounded-[10px]";

  return (
    <div className={`relative flex-1 min-w-0 ${className}`.trim()}>
      <Search
        aria-hidden="true"
        className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors pointer-events-none ${
          value ? "text-electricViolet-glow" : "text-glass-muted"
        }`}
      />
      <input
        type="text"
        data-testid={testId}
        placeholder={placeholder}
        aria-label={ariaLabel}
        value={value}
        autoFocus={autoFocus}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full min-h-[44px] ${VESSEL_TOKENS.materials.satinWell} bg-obsidian-card/80 hover:bg-obsidian-hover/80 border-0 ${radiusClass} text-glass-primary text-base sm:text-sm font-sans tracking-[-0.01em] pl-10 pr-11 py-2.5 placeholder:text-glass-muted focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian transition-all select-text touch-manipulation`}
      />
      <AnimatePresence initial={false}>
        {value && (
          <motion.button
            key="clear-search-droplet"
            type="button"
            initial={{ opacity: 0, scale: 0.72 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.72 }}
            transition={VESSEL_TOKENS.motion.morphDropletSpring}
            onClick={handleClear}
            aria-label="Limpiar búsqueda"
            className={`absolute right-1 top-1/2 -translate-y-1/2 w-10 h-10 min-w-[40px] min-h-[40px] flex items-center justify-center text-glass-muted hover:text-glass-primary ${clearRadiusClass} hover:bg-obsidian-hover/75 active:bg-obsidian-hover border-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary touch-manipulation active:scale-95`}
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
};

export type StealthSearchInputProps = TacticalSearchInputProps;
export type SearchInputProps = TacticalSearchInputProps;
export const StealthSearchInput = TacticalSearchInput;
export const SearchInput = TacticalSearchInput;
