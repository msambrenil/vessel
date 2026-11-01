"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { ContextPreset, SupportedLanguage } from "@/types/vessel";
import { Home, EyeOff, Briefcase, Sparkles, ChevronDown, Check } from "lucide-react";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  GlassEffectContainer,
  StealthBadge,
  StealthBadgeVariant,
  StealthButton,
  StealthCard,
  VESSEL_TOKENS,
} from "@/components/ui";

export interface ContextPresetSelectorProps {
  contextPreset: ContextPreset;
  onSelectContext: (preset: ContextPreset) => void;
  language: SupportedLanguage;
}

interface ContextOption {
  id: ContextPreset;
  label: string;
  badge: string;
  badgeVariant: StealthBadgeVariant;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  accentColor: string;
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

  const options: ContextOption[] = React.useMemo(
    () => [
      {
        id: "home",
        label: language === "es" ? "Casa" : "Home",
        badge: language === "es" ? "Abierto" : "Open",
        badgeVariant: "emerald",
        description:
          language === "es"
            ? "Señal y fotos al 100% de visibilidad."
            : "Full visibility for photos and signal.",
        icon: Home,
        accentColor: "text-mintNeon",
        bgLight: "bg-mintNeon/15",
      },
      {
        id: "street",
        label: language === "es" ? "Calle" : "Street",
        badge: language === "es" ? "Discreto" : "Discreet",
        badgeVariant: "amber",
        description:
          language === "es"
            ? "Siluetas monocromáticas y textos bajo Hold-to-Reveal."
            : "Monochrome silhouettes and Hold-to-Reveal text.",
        icon: EyeOff,
        accentColor: "text-amber-400",
        bgLight: "bg-amber-500/15",
      },
      {
        id: "work",
        label: language === "es" ? "Trabajo" : "Work",
        badge: language === "es" ? "Camaleón" : "Stealth",
        badgeVariant: "neutral",
        description:
          language === "es"
            ? "Modo sigilo y camuflaje instantáneo para oficina."
            : "Instant disguise and stealth mode for work.",
        icon: Briefcase,
        accentColor: "text-glass-secondary",
        bgLight: "bg-obsidian-hover/75",
      },
      {
        id: "party",
        label: language === "es" ? "Fiesta" : "Party",
        badge: language === "es" ? "Noche" : "Night",
        badgeVariant: "violet",
        description:
          language === "es"
            ? "Radar ampliado, acentos neón y acceso veloz a QR."
            : "Expanded radar, neon accents and fast QR access.",
        icon: Sparkles,
        accentColor: "text-electricViolet-glow",
        bgLight: "bg-electricViolet/15",
      },
    ],
    [language]
  );

  const activeOption = options.find((o) => o.id === contextPreset) || options[0];
  const ActiveIcon = activeOption.icon;

  const handleSelect = useCallback(
    (preset: ContextPreset) => {
      onSelectContext(preset);
      setIsOpen(false);
    },
    [onSelectContext]
  );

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
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.16 }}
          style={{ zIndex: 9998 }}
          className="fixed inset-0 bg-[var(--vessel-scrim-backdrop)] backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />

        <motion.div
          ref={popoverRef}
          role="menu"
          initial={{ opacity: 0, scale: 0.94, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={VESSEL_TOKENS.motion.sheetLiquidSpring}
          aria-label={
            language === "es"
              ? "Selector de Contexto y Privacidad"
              : "Context and Privacy Selector"
          }
          data-testid="context-preset-popover"
          style={{
            zIndex: 9999,
            maxHeight:
              "min(88dvh, calc(100dvh - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px) - 2rem))",
          }}
          className={`fixed inset-x-0 bottom-0 sm:bottom-auto sm:top-16 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 w-full sm:w-[420px] rounded-t-[28px] sm:rounded-[22px] ${VESSEL_TOKENS.materials.sheet} text-glass-primary border-0 p-4 pb-[calc(5rem+env(safe-area-inset-bottom,24px))] sm:p-4 sm:pb-4 overflow-y-auto overscroll-contain select-none`}
        >
          <div
            onClick={() => setIsOpen(false)}
            className="w-12 h-1.5 bg-current/20 hover:bg-current/35 rounded-full mx-auto mb-3 sm:hidden cursor-pointer"
          />

          <div className="flex items-center justify-between pb-2.5 mb-2.5 border-0">
            <span className="font-sans text-sm font-bold tracking-[-0.015em] text-glass-primary">
              {language === "es"
                ? "Preset de contexto y privacidad"
                : "Context & privacy preset"}
            </span>
            <StealthBadge variant="violet" size="xs" glass>
              1-tap
            </StealthBadge>
          </div>

          <GlassEffectContainer
            namespace="context-preset-menu"
            spacing={8}
            className="w-full flex flex-col gap-1.5"
          >
            {options.map((opt) => {
              const isSelected = opt.id === contextPreset;
              const IconComp = opt.icon;
              return (
                <StealthCard
                  key={opt.id}
                  as="button"
                  tone={isSelected ? "violet" : "glass"}
                  padding="sm"
                  radius="md"
                  elevated={isSelected}
                  onClick={() => handleSelect(opt.id)}
                  data-testid={`context-preset-option-${opt.id}`}
                  className="relative flex items-center justify-between gap-2.5 w-full"
                >
                  {isSelected && (
                    <motion.span
                      layoutId="context-preset-active-lens"
                      transition={VESSEL_TOKENS.motion.lensLiquidSpring}
                      className={`absolute inset-0 rounded-[14px] ${VESSEL_TOKENS.materials.lensViolet} pointer-events-none`}
                    />
                  )}
                  <div className="relative z-10 flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-[10px] flex items-center justify-center flex-shrink-0 border-0 ${
                        isSelected
                          ? `${opt.bgLight} ${opt.accentColor}`
                          : "satin-well-input text-glass-muted"
                      }`}
                    >
                      <IconComp className="w-4 h-4" />
                    </div>
                    <div className="flex flex-col min-w-0 text-left">
                      <div className="flex items-center gap-1.5">
                        <span className="font-sans text-sm font-semibold tracking-[-0.01em] text-glass-primary truncate">
                          {opt.label}
                        </span>
                        <StealthBadge
                          variant={isSelected ? opt.badgeVariant : "neutral"}
                          size="xs"
                          glass
                        >
                          {opt.badge}
                        </StealthBadge>
                      </div>
                      <span className="text-xs font-sans text-glass-muted truncate">
                        {opt.description}
                      </span>
                    </div>
                  </div>

                  {isSelected && (
                    <Check
                      className={`relative z-10 w-4 h-4 ${opt.accentColor} flex-shrink-0 ml-2`}
                      aria-hidden="true"
                    />
                  )}
                </StealthCard>
              );
            })}
          </GlassEffectContainer>
        </motion.div>
      </>,
      document.body
    );
  };

  return (
    <div className="relative flex items-center">
      <StealthButton
        ref={triggerRef}
        type="button"
        variant={isOpen ? "glass-prominent" : "glass"}
        size="compact"
        soundEffect="none"
        onClick={() => {
          audioEngine.playSubBass(60, 0.1);
          setIsOpen((prev) => !prev);
        }}
        data-testid="context-preset-trigger"
        className="!rounded-full !px-2.5 sm:!px-3 min-h-[36px] sm:min-h-[38px]"
        title={`${language === "es" ? "Contexto" : "Context"}: ${activeOption.label} (${activeOption.badge}) • ${activeOption.description}`}
        aria-label={`${language === "es" ? "Contexto actual" : "Current context"}: ${activeOption.label}.`}
        aria-haspopup="menu"
        aria-expanded={isOpen}
      >
        <ActiveIcon
          className={`w-3.5 h-3.5 ${isOpen ? "text-white" : activeOption.accentColor} flex-shrink-0`}
        />
        <span className="font-sans text-xs font-semibold tracking-[-0.01em] whitespace-nowrap">
          {activeOption.label}
        </span>
        <ChevronDown
          className={`w-3 h-3 transition-transform duration-200 flex-shrink-0 ${
            isOpen ? "rotate-180 text-white" : "text-glass-muted"
          }`}
        />
      </StealthButton>

      {renderPopover()}
    </div>
  );
};
