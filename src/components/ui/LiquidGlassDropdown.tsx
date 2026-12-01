"use client";

import React, {
  useState,
  useRef,
  useEffect,
  useId,
  useCallback,
  useMemo,
} from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, Search } from "lucide-react";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  VESSEL_TOKENS,
  updateInteractiveSpecularPointer,
} from "./design-system/tokens";

export interface LiquidGlassDropdownOption {
  value: string;
  label: string;
  description?: string;
  badge?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  destructive?: boolean;
}

export interface LiquidGlassDropdownProps {
  value: string;
  onChange: (value: string) => void;
  options: LiquidGlassDropdownOption[];
  label?: string;
  placeholder?: string;
  helperText?: string;
  error?: string;
  disabled?: boolean;
  searchable?: boolean;
  searchPlaceholder?: string;
  align?: "start" | "end" | "center";
  size?: "sm" | "md";
  variant?: "well" | "pill" | "glass";
  name?: string;
  id?: string;
  "aria-label"?: string;
  icon?: React.ReactNode;
  className?: string;
  containerClassName?: string;
  triggerClassName?: string;
}

interface FloatingPosition {
  top?: number;
  bottom?: number;
  left: number;
  width: number;
  openUpward: boolean;
}

export const LiquidGlassDropdown: React.FC<LiquidGlassDropdownProps> = ({
  value,
  onChange,
  options,
  label,
  placeholder = "Seleccionar...",
  helperText,
  error,
  disabled = false,
  searchable = false,
  searchPlaceholder = "Filtrar opciones...",
  align = "start",
  size = "md",
  variant = "well",
  name,
  id,
  "aria-label": ariaLabel,
  icon,
  className = "",
  containerClassName = "",
  triggerClassName = "",
}) => {
  const generatedId = useId();
  const triggerId = id || `lg-select-${generatedId}`;
  const listboxId = `${triggerId}-listbox`;
  const labelId = label ? `${triggerId}-label` : undefined;

  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const [position, setPosition] = useState<FloatingPosition>({
    top: 0,
    left: 12,
    width: 240,
    openUpward: false,
  });

  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === value),
    [options, value]
  );

  const filteredOptions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        opt.description?.toLowerCase().includes(q)
    );
  }, [options, searchQuery]);

  const computePosition = useCallback(() => {
    if (typeof window === "undefined" || !triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const desiredWidth = Math.min(Math.max(rect.width, 210), vw - 24);

    let left = rect.left;
    if (align === "end") {
      left = rect.right - desiredWidth;
    } else if (align === "center") {
      left = rect.left + rect.width / 2 - desiredWidth / 2;
    }
    left = Math.max(12, Math.min(left, vw - desiredWidth - 12));

    const spaceBelow = vh - rect.bottom - 16;
    const spaceAbove = rect.top - 16;
    const openUpward = spaceBelow < 220 && spaceAbove > spaceBelow;

    if (openUpward) {
      setPosition({
        bottom: vh - rect.top + 6,
        left,
        width: desiredWidth,
        openUpward: true,
      });
    } else {
      setPosition({
        top: rect.bottom + 6,
        left,
        width: desiredWidth,
        openUpward: false,
      });
    }
  }, [align]);

  const openMenu = useCallback(() => {
    if (disabled) return;
    computePosition();
    const currentIdx = options.findIndex(
      (o) => o.value === value && !o.disabled
    );
    const firstEnabled = options.findIndex((o) => !o.disabled);
    setActiveIndex(currentIdx >= 0 ? currentIdx : firstEnabled);
    setSearchQuery("");
    setIsOpen(true);
    audioEngine.playPulse?.();
  }, [disabled, computePosition, options, value]);

  const closeMenu = useCallback((restoreFocus = false) => {
    setIsOpen(false);
    setSearchQuery("");
    if (restoreFocus) {
      requestAnimationFrame(() => triggerRef.current?.focus());
    }
  }, []);

  const selectOption = useCallback(
    (opt: LiquidGlassDropdownOption) => {
      if (opt.disabled) return;
      onChange(opt.value);
      audioEngine.playPulse?.();
      closeMenu(true);
    },
    [onChange, closeMenu]
  );

  useEffect(() => {
    if (!isOpen) return;
    computePosition();

    if (searchable) {
      requestAnimationFrame(() => searchInputRef.current?.focus());
    }

    const handleOutside = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (
        target &&
        !triggerRef.current?.contains(target) &&
        !panelRef.current?.contains(target)
      ) {
        closeMenu(false);
      }
    };

    const handleViewportUpdate = () => computePosition();

    window.addEventListener("pointerdown", handleOutside);
    window.addEventListener("resize", handleViewportUpdate);
    window.addEventListener("scroll", handleViewportUpdate, true);
    return () => {
      window.removeEventListener("pointerdown", handleOutside);
      window.removeEventListener("resize", handleViewportUpdate);
      window.removeEventListener("scroll", handleViewportUpdate, true);
    };
  }, [isOpen, searchable, computePosition, closeMenu]);

  const moveHighlight = useCallback(
    (delta: number) => {
      if (filteredOptions.length === 0) return;
      let idx = activeIndex;
      for (let step = 0; step < filteredOptions.length; step++) {
        idx = (idx + delta + filteredOptions.length) % filteredOptions.length;
        if (!filteredOptions[idx]?.disabled) {
          setActiveIndex(idx);
          return;
        }
      }
    },
    [filteredOptions, activeIndex]
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;

    if (!isOpen) {
      if (
        e.key === "ArrowDown" ||
        e.key === "ArrowUp" ||
        e.key === "Enter" ||
        e.key === " "
      ) {
        e.preventDefault();
        openMenu();
      }
      return;
    }

    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      closeMenu(true);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      moveHighlight(1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      moveHighlight(-1);
    } else if (e.key === "Home") {
      e.preventDefault();
      const first = filteredOptions.findIndex((o) => !o.disabled);
      if (first >= 0) setActiveIndex(first);
    } else if (e.key === "End") {
      e.preventDefault();
      for (let i = filteredOptions.length - 1; i >= 0; i--) {
        if (!filteredOptions[i]?.disabled) {
          setActiveIndex(i);
          break;
        }
      }
    } else if (e.key === "Enter" || (e.key === " " && !searchable)) {
      e.preventDefault();
      const candidate = filteredOptions[activeIndex];
      if (candidate && !candidate.disabled) {
        selectOption(candidate);
      }
    } else if (e.key === "Tab") {
      closeMenu(false);
    }
  };

  const variantClasses =
    variant === "pill"
      ? "liquid-glass-pill rounded-full px-3.5"
      : variant === "glass"
        ? "liquid-glass-pill rounded-[14px] px-3.5"
        : "satin-well-input rounded-[14px] px-3.5";

  const sizeClasses =
    size === "sm"
      ? "min-h-[38px] py-1.5 text-sm"
      : "min-h-[44px] py-2.5 text-base sm:text-sm";

  return (
    <div className={`w-full space-y-1.5 ${containerClassName || className}`.trim()}>
      {label && (
        <label
          id={labelId}
          htmlFor={triggerId}
          className="text-xs font-sans font-medium text-glass-secondary tracking-[-0.01em] flex items-center gap-1.5"
        >
          {icon && (
            <span className="shrink-0" aria-hidden="true">
              {icon}
            </span>
          )}
          <span>{label}</span>
        </label>
      )}

      {name && <input type="hidden" name={name} value={value} />}

      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={isOpen ? listboxId : undefined}
        aria-labelledby={labelId}
        aria-label={!labelId ? ariaLabel || placeholder : undefined}
        onClick={() => (isOpen ? closeMenu(false) : openMenu())}
        onKeyDown={handleKeyDown}
        onPointerMove={updateInteractiveSpecularPointer}
        className={`w-full flex items-center justify-between gap-2 text-left font-sans font-medium text-glass-primary liquid-glass-interactive transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/45 disabled:opacity-40 disabled:pointer-events-none cursor-pointer ${variantClasses} ${sizeClasses} ${
          error ? "ring-1 ring-bloodNeon/60" : ""
        } ${triggerClassName}`}
      >
        <span className="flex items-center gap-2 min-w-0 truncate">
          {selectedOption?.icon && (
            <span className="shrink-0 text-glass-secondary" aria-hidden="true">
              {selectedOption.icon}
            </span>
          )}
          <span
            className={`truncate ${
              selectedOption ? "text-glass-primary" : "text-glass-muted"
            }`}
          >
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>
        <ChevronDown
          aria-hidden="true"
          className={`w-4 h-4 shrink-0 text-glass-muted transition-transform duration-200 ${
            isOpen ? "rotate-180 text-[var(--vessel-accent-ink)]" : ""
          }`}
        />
      </button>

      {error && (
        <p role="alert" className="text-xs font-sans text-rose-400">
          {error}
        </p>
      )}
      {helperText && !error && (
        <p className="text-xs font-sans text-glass-muted leading-relaxed">
          {helperText}
        </p>
      )}

      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {isOpen && (
              <motion.div
                ref={panelRef}
                initial={{
                  opacity: 0,
                  scale: 0.94,
                  y: position.openUpward ? 8 : -8,
                }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{
                  opacity: 0,
                  scale: 0.95,
                  y: position.openUpward ? 6 : -6,
                }}
                transition={VESSEL_TOKENS.motion.morphDropletSpring}
                onKeyDown={handleKeyDown}
                style={{
                  position: "fixed",
                  top: position.top,
                  bottom: position.bottom,
                  left: position.left,
                  width: position.width,
                  transformOrigin: position.openUpward
                    ? "bottom center"
                    : "top center",
                  zIndex: VESSEL_TOKENS.zIndex.toastNotification,
                }}
                className="liquid-glass-sheet rounded-[18px] p-1.5 overflow-hidden transform-gpu"
              >
                {searchable && (
                  <div className="px-1.5 pb-1.5 mb-1 border-b border-glass-rim">
                    <div className="relative flex items-center">
                      <Search
                        aria-hidden="true"
                        className="w-3.5 h-3.5 text-glass-muted absolute left-2.5 pointer-events-none"
                      />
                      <input
                        ref={searchInputRef}
                        type="text"
                        value={searchQuery}
                        onChange={(e) => {
                          setSearchQuery(e.target.value);
                          setActiveIndex(0);
                        }}
                        placeholder={searchPlaceholder}
                        className="w-full min-h-[36px] pl-8 pr-2.5 py-1.5 rounded-[10px] satin-well-input text-base sm:text-xs font-sans text-glass-primary placeholder:text-glass-muted focus:outline-none focus:ring-1 focus:ring-primary/45"
                      />
                    </div>
                  </div>
                )}

                <div
                  id={listboxId}
                  role="listbox"
                  aria-labelledby={labelId}
                  aria-label={!labelId ? ariaLabel || placeholder : undefined}
                  className="max-h-[min(52dvh,280px)] overflow-y-auto overscroll-contain space-y-0.5 pr-0.5"
                >
                  {filteredOptions.length === 0 ? (
                    <div className="px-3 py-3 text-center text-xs font-sans text-glass-muted">
                      Sin opciones disponibles
                    </div>
                  ) : (
                    filteredOptions.map((opt, idx) => {
                      const isSelected = opt.value === value;
                      const isHighlighted = idx === activeIndex;

                      return (
                        <div
                          key={opt.value}
                          role="option"
                          aria-selected={isSelected}
                          aria-disabled={opt.disabled || undefined}
                          onMouseEnter={() => {
                            if (!opt.disabled) setActiveIndex(idx);
                          }}
                          onClick={() => selectOption(opt)}
                          className={`relative flex items-center justify-between gap-2.5 min-h-[42px] px-3 py-2 rounded-[12px] text-sm font-sans select-none transition-colors ${
                            opt.disabled
                              ? "opacity-40 pointer-events-none"
                              : "cursor-pointer"
                          } ${
                            opt.destructive
                              ? "text-rose-500"
                              : isSelected
                                ? "text-glass-primary font-semibold"
                                : "text-glass-secondary"
                          }`}
                        >
                          {isHighlighted && !opt.disabled && (
                            <motion.span
                              layoutId={`${listboxId}-active-lens`}
                              transition={VESSEL_TOKENS.motion.lensLiquidSpring}
                              aria-hidden="true"
                              className={`absolute inset-0 rounded-[12px] -z-10 ${
                                isSelected
                                  ? "liquid-glass-lens-violet"
                                  : "liquid-glass-lens"
                              }`}
                            />
                          )}

                          <span className="flex items-center gap-2.5 min-w-0">
                            {opt.icon && (
                              <span
                                className="shrink-0 text-glass-secondary"
                                aria-hidden="true"
                              >
                                {opt.icon}
                              </span>
                            )}
                            <span className="flex flex-col min-w-0">
                              <span className="truncate leading-tight">
                                {opt.label}
                              </span>
                              {opt.description && (
                                <span className="text-[11px] text-glass-muted truncate mt-0.5">
                                  {opt.description}
                                </span>
                              )}
                            </span>
                          </span>

                          <span className="flex items-center gap-1.5 shrink-0">
                            {opt.badge && (
                              <span className="px-1.5 py-0.5 rounded-full text-[10px] font-sans tabular-nums font-semibold liquid-glass-pill text-glass-secondary">
                                {opt.badge}
                              </span>
                            )}
                            {isSelected && (
                              <Check
                                aria-hidden="true"
                                className="w-4 h-4 text-[var(--vessel-accent-ink)] shrink-0"
                              />
                            )}
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
};
