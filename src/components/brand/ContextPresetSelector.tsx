"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { ContextPreset, SupportedLanguage } from "@/types/vessel";
import { Home, EyeOff, Briefcase, Sparkles, ChevronDown, Check } from "lucide-react";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";

export interface ContextPresetSelectorProps {
  contextPreset: ContextPreset;
  onSelectContext: (preset: ContextPreset) => void;
  language: SupportedLanguage;
}

interface ContextOption {
  id: ContextPreset;
  label: string;
  badge: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  accentColor: string;
  borderColor: string;
  bgLight: string;
}

export const ContextPresetSelector: React.FC<ContextPresetSelectorProps> = ({
  contextPreset,
  onSelectContext,
  language,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const options: ContextOption[] = React.useMemo(() => [
    {
      id: "home",
      label: language === "es" ? "Casa" : "Home",
      badge: language === "es" ? "ABIERTO" : "OPEN",
      description: language === "es"
        ? "Señal y fotos al 100% de visibilidad."
        : "Full visibility for photos and signal.",
      icon: Home,
      accentColor: "text-mintNeon",
      borderColor: "border-mintNeon/40",
      bgLight: "bg-mintNeon/10",
    },
    {
      id: "street",
      label: language === "es" ? "Calle" : "Street",
      badge: language === "es" ? "DISCRETO" : "DISCREET",
      description: language === "es"
        ? "Siluetas monocromáticas y textos bajo Hold-to-Reveal."
        : "Monochrome silhouettes and Hold-to-Reveal text.",
      icon: EyeOff,
      accentColor: "text-amber-400",
      borderColor: "border-amber-400/40",
      bgLight: "bg-amber-400/10",
    },
    {
      id: "work",
      label: language === "es" ? "Trabajo" : "Work",
      badge: language === "es" ? "CAMALEÓN" : "STEALTH",
      description: language === "es"
        ? "Modo sigilo y camuflaje instantáneo para oficina."
        : "Instant disguise and stealth mode for work.",
      icon: Briefcase,
      accentColor: "text-neutral-300",
      borderColor: "border-neutral-500/40",
      bgLight: "bg-neutral-800/40",
    },
    {
      id: "party",
      label: language === "es" ? "Fiesta" : "Party",
      badge: language === "es" ? "NOCHE" : "NIGHT",
      description: language === "es"
        ? "Radar ampliado, acentos neón y acceso veloz a QR."
        : "Expanded radar, neon accents and fast QR access.",
      icon: Sparkles,
      accentColor: "text-electricViolet-glow",
      borderColor: "border-electricViolet/50",
      bgLight: "bg-electricViolet/15",
    },
  ], [language]);

  const activeOption = options.find((o) => o.id === contextPreset) || options[0];
  const ActiveIcon = activeOption.icon;

  const handleSelect = useCallback(
    (preset: ContextPreset) => {
      onSelectContext(preset);
      setIsOpen(false);
    },
    [onSelectContext]
  );

  // Cierre por click exterior y Escape
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        popoverRef.current &&
        !popoverRef.current.contains(target) &&
        triggerRef.current &&
        !triggerRef.current.contains(target)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const renderPopover = () => {
    if (!isOpen || !isMounted || typeof document === "undefined") return null;

    return createPortal(
      <>
        {/* Backdrop táctil con z-[998] */}
        <div
          style={{ zIndex: 9998 }}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />

        {/* Popover / Sheet flotante centrado ergonómico z-[999] */}
        <div
          ref={popoverRef}
          role="menu"
          aria-label={language === "es" ? "Selector de Contexto y Privacidad" : "Context and Privacy Selector"}
          data-testid="context-preset-popover"
          style={{ zIndex: 9999 }}
          className="fixed inset-x-0 bottom-0 sm:bottom-auto sm:top-16 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 w-full sm:w-[420px] rounded-t-3xl sm:rounded-2xl bg-obsidian-surface/98 backdrop-blur-2xl border-t sm:border border-white/20 shadow-[0_-16px_50px_rgba(0,0,0,0.98)] p-4 pb-[calc(5rem+env(safe-area-inset-bottom,24px))] sm:p-4 sm:pb-4 max-h-[90dvh] overflow-y-auto overscroll-contain animate-in slide-in-from-bottom duration-200 sm:zoom-in-95 select-none"
        >
          {/* Drag handle en mobile */}
          <div
            onClick={() => setIsOpen(false)}
            className="w-12 h-1.5 bg-neutral-600 hover:bg-neutral-500 rounded-full mx-auto mb-3 sm:hidden cursor-pointer"
          />

          {/* Header del selector */}
          <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-white/10">
            <span className="font-mono text-xs font-black uppercase tracking-wider text-white">
              {language === "es" ? "Preset de Contexto & Privacidad" : "Context & Privacy Preset"}
            </span>
            <span className="text-[10px] font-mono text-electricViolet-glow font-bold bg-electricViolet/10 border border-electricViolet/30 px-2 py-0.5 rounded-full">
              1-TAP
            </span>
          </div>

          {/* Opciones */}
          <div className="space-y-1.5">
            {options.map((opt) => {
              const isSelected = opt.id === contextPreset;
              const IconComp = opt.icon;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelect(opt.id)}
                  className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    isSelected
                      ? `${opt.borderColor} ${opt.bgLight} shadow-sm ring-1 ring-white/10`
                      : "bg-white/5 border-white/5 hover:border-white/15 hover:bg-white/10 text-neutral-300"
                  }`}
                  data-testid={`context-preset-option-${opt.id}`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        isSelected ? `${opt.bgLight} ${opt.accentColor}` : "bg-white/5 text-neutral-400"
                      }`}
                    >
                      <IconComp className="w-4 h-4" />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-xs font-black uppercase text-white truncate">
                          {opt.label}
                        </span>
                        <span
                          className={`text-[9px] font-mono font-bold px-1.5 py-0.2 rounded-full border ${
                            isSelected
                              ? `${opt.borderColor} ${opt.accentColor}`
                              : "border-white/10 text-neutral-500"
                          }`}
                        >
                          {opt.badge}
                        </span>
                      </div>
                      <span className="text-[10px] text-neutral-400 truncate">
                        {opt.description}
                      </span>
                    </div>
                  </div>

                  {isSelected && (
                    <Check className={`w-4 h-4 ${opt.accentColor} flex-shrink-0 ml-2`} />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </>,
      document.body
    );
  };

  return (
    <div className="relative flex items-center">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => {
          audioEngine.playSubBass(60, 0.1);
          setIsOpen((prev) => !prev);
        }}
        data-testid="context-preset-trigger"
        className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1 min-h-[36px] sm:min-h-[38px] rounded-full border transition-all cursor-pointer select-none active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electricViolet shadow-xs ${
          isOpen
            ? "bg-white/15 border-electricViolet shadow-violet-soft text-white"
            : "bg-white/5 border-white/10 hover:border-white/20 hover:bg-white/10 text-neutral-200 hover:text-white"
        }`}
        title={`${language === "es" ? "Contexto" : "Context"}: ${activeOption.label} (${activeOption.badge}) • ${activeOption.description}`}
        aria-label={`${language === "es" ? "Contexto actual" : "Current context"}: ${activeOption.label}.`}
        aria-haspopup="menu"
        aria-expanded={isOpen}
      >
        <ActiveIcon className={`w-3.5 h-3.5 ${activeOption.accentColor} flex-shrink-0 drop-shadow-[0_0_6px_rgba(255,255,255,0.2)]`} />
        <span className="font-mono text-[10px] sm:text-[11px] font-black uppercase tracking-wider whitespace-nowrap">
          {activeOption.label}
        </span>
        <ChevronDown
          className={`w-3 h-3 text-neutral-400 transition-transform duration-200 flex-shrink-0 ${
            isOpen ? "rotate-180 text-white" : ""
          }`}
        />
      </button>

      {renderPopover()}
    </div>
  );
};
