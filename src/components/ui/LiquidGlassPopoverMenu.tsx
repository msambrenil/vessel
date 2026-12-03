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
import { Check } from "lucide-react";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { VESSEL_TOKENS } from "./design-system/tokens";

export type LiquidGlassPopoverItemTone =
  | "default"
  | "sky"
  | "emerald"
  | "amber"
  | "violet"
  | "danger";

export interface LiquidGlassPopoverItem {
  id: string;
  label: string;
  subtitle?: string;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
  tone?: LiquidGlassPopoverItemTone;
  active?: boolean;
  disabled?: boolean;
  destructive?: boolean;
  onSelect: () => void;
}

export interface LiquidGlassPopoverSection {
  id?: string;
  title?: string;
  items: LiquidGlassPopoverItem[];
}

export interface LiquidGlassPopoverMenuProps {
  /** Trigger render function receiving accessible attributes and ref */
  renderTrigger: (props: {
    ref: React.RefObject<HTMLButtonElement | null>;
    isOpen: boolean;
    toggle: () => void;
    ariaProps: {
      "aria-haspopup": "menu";
      "aria-expanded": boolean;
      "aria-controls"?: string;
    };
  }) => React.ReactNode;
  sections: LiquidGlassPopoverSection[];
  headerSlot?: React.ReactNode;
  footerSlot?: React.ReactNode;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  align?: "start" | "end" | "center";
  width?: number;
  "aria-label"?: string;
  className?: string;
}

interface MenuCoords {
  top?: number;
  bottom?: number;
  left: number;
  width: number;
  origin: string;
  openUpward: boolean;
}

export const LiquidGlassPopoverMenu: React.FC<LiquidGlassPopoverMenuProps> = ({
  renderTrigger,
  sections,
  headerSlot,
  footerSlot,
  isOpen: controlledOpen,
  onOpenChange,
  align = "end",
  width = 272,
  "aria-label": ariaLabel = "Menú de opciones",
  className = "",
}) => {
  const autoId = useId();
  const menuId = `lg-popover-menu-${autoId}`;
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const isOpen =
    controlledOpen !== undefined ? controlledOpen : uncontrolledOpen;

  const setOpen = useCallback(
    (next: boolean) => {
      if (controlledOpen === undefined) {
        setUncontrolledOpen(next);
      }
      onOpenChange?.(next);
    },
    [controlledOpen, onOpenChange]
  );

  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [focusedFlatIndex, setFocusedFlatIndex] = useState<number>(0);
  const [coords, setCoords] = useState<MenuCoords>({
    top: 56,
    left: 16,
    width,
    origin: "top right",
    openUpward: false,
  });

  const flatItems = useMemo(
    () => sections.flatMap((section) => section.items),
    [sections]
  );

  const updateCoords = useCallback(() => {
    if (typeof window === "undefined" || !triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const clampedWidth = Math.min(width, vw - 24);

    let left = rect.left;
    let horizOrigin = "left";
    if (align === "end") {
      left = rect.right - clampedWidth;
      horizOrigin = "right";
    } else if (align === "center") {
      left = rect.left + rect.width / 2 - clampedWidth / 2;
      horizOrigin = "center";
    }
    left = Math.max(12, Math.min(left, vw - clampedWidth - 12));

    const spaceBelow = vh - rect.bottom - 16;
    const spaceAbove = rect.top - 16;
    const openUpward = spaceBelow < 240 && spaceAbove > spaceBelow;

    if (openUpward) {
      setCoords({
        bottom: vh - rect.top + 8,
        left,
        width: clampedWidth,
        origin: `bottom ${horizOrigin}`,
        openUpward: true,
      });
    } else {
      setCoords({
        top: rect.bottom + 8,
        left,
        width: clampedWidth,
        origin: `top ${horizOrigin}`,
        openUpward: false,
      });
    }
  }, [align, width]);

  const toggle = useCallback(() => {
    if (!isOpen) {
      updateCoords();
      const activeIdx = flatItems.findIndex((i) => i.active && !i.disabled);
      const firstEnabled = flatItems.findIndex((i) => !i.disabled);
      setFocusedFlatIndex(
        activeIdx >= 0 ? activeIdx : Math.max(0, firstEnabled)
      );
      audioEngine.playPulse?.();
      setOpen(true);
    } else {
      setOpen(false);
    }
  }, [isOpen, updateCoords, flatItems, setOpen]);

  useEffect(() => {
    if (!isOpen) return;
    updateCoords();

    const focusTimer = requestAnimationFrame(() => {
      itemRefs.current[focusedFlatIndex]?.focus();
    });

    const handleOutside = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (
        target &&
        !triggerRef.current?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    };

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
        requestAnimationFrame(() => triggerRef.current?.focus());
      }
    };

    window.addEventListener("pointerdown", handleOutside);
    window.addEventListener("keydown", handleKey);
    window.addEventListener("resize", updateCoords);
    window.addEventListener("scroll", updateCoords, true);

    return () => {
      cancelAnimationFrame(focusTimer);
      window.removeEventListener("pointerdown", handleOutside);
      window.removeEventListener("keydown", handleKey);
      window.removeEventListener("resize", updateCoords);
      window.removeEventListener("scroll", updateCoords, true);
    };
  }, [isOpen, updateCoords, setOpen, focusedFlatIndex]);

  const moveFocus = (delta: number) => {
    if (flatItems.length === 0) return;
    let next = focusedFlatIndex;
    for (let step = 0; step < flatItems.length; step++) {
      next = (next + delta + flatItems.length) % flatItems.length;
      if (!flatItems[next]?.disabled) {
        setFocusedFlatIndex(next);
        itemRefs.current[next]?.focus();
        return;
      }
    }
  };

  const handleMenuKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      moveFocus(1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      moveFocus(-1);
    } else if (e.key === "Home") {
      e.preventDefault();
      const first = flatItems.findIndex((i) => !i.disabled);
      if (first >= 0) {
        setFocusedFlatIndex(first);
        itemRefs.current[first]?.focus();
      }
    } else if (e.key === "End") {
      e.preventDefault();
      for (let i = flatItems.length - 1; i >= 0; i--) {
        if (!flatItems[i]?.disabled) {
          setFocusedFlatIndex(i);
          itemRefs.current[i]?.focus();
          break;
        }
      }
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  };

  let runningFlatIndex = -1;

  return (
    <>
      {renderTrigger({
        ref: triggerRef,
        isOpen,
        toggle,
        ariaProps: {
          "aria-haspopup": "menu",
          "aria-expanded": isOpen,
          "aria-controls": isOpen ? menuId : undefined,
        },
      })}

      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {isOpen && (
              <motion.div
                ref={menuRef}
                id={menuId}
                role="menu"
                aria-label={ariaLabel}
                onKeyDown={handleMenuKeyDown}
                initial={{
                  opacity: 0,
                  scale: 0.9,
                  y: coords.openUpward ? 10 : -10,
                }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{
                  opacity: 0,
                  scale: 0.92,
                  y: coords.openUpward ? 6 : -6,
                }}
                transition={VESSEL_TOKENS.motion.morphDropletSpring}
                style={{
                  position: "fixed",
                  top: coords.top,
                  bottom: coords.bottom,
                  left: coords.left,
                  width: coords.width,
                  transformOrigin: coords.origin,
                  zIndex: VESSEL_TOKENS.zIndex.toastNotification,
                }}
                className={`liquid-glass-sheet rounded-[22px] p-1.5 overflow-hidden transform-gpu ${className}`}
              >
                {headerSlot && (
                  <div className="px-3 py-2 mb-1 border-b border-glass-rim">
                    {headerSlot}
                  </div>
                )}

                <div className="max-h-[min(70dvh,420px)] overflow-y-auto overscroll-contain space-y-1">
                  {sections.map((section, sIdx) => (
                    <div
                      key={section.id || sIdx}
                      role="group"
                      aria-label={section.title}
                      className={
                        sIdx > 0 ? "pt-1 border-t border-glass-rim" : ""
                      }
                    >
                      {section.title && (
                        <div className="px-3 py-1 text-[11px] font-sans font-semibold text-glass-muted tracking-[-0.01em]">
                          {section.title}
                        </div>
                      )}

                      <div className="space-y-0.5">
                        {section.items.map((item) => {
                          runningFlatIndex += 1;
                          const flatIdx = runningFlatIndex;
                          const isHighlighted = flatIdx === focusedFlatIndex;

                          const resolvedTone: LiquidGlassPopoverItemTone =
                            item.tone || (item.destructive ? "danger" : "default");
                          const usesTonalBadge = resolvedTone !== "default";
                          const tonalBadgeClasses: Record<
                            Exclude<LiquidGlassPopoverItemTone, "default">,
                            string
                          > = {
                            sky: "bg-sky-500/15 text-[var(--vessel-sky-ink)]",
                            emerald: "bg-emerald-500/15 text-[var(--vessel-sage-ink)]",
                            amber: "bg-amber-500/18 text-[var(--vessel-amber-ink)]",
                            violet: "bg-electricViolet/15 text-[var(--vessel-accent-ink)]",
                            danger: "bg-bloodNeon/18 text-bloodNeon",
                          };
                          const labelToneClasses: Record<
                            LiquidGlassPopoverItemTone,
                            string
                          > = {
                            default: item.active
                              ? "text-glass-primary font-semibold"
                              : "text-glass-primary",
                            sky: "text-glass-primary font-medium",
                            emerald: "text-glass-primary font-medium",
                            amber: "text-[var(--vessel-amber-ink)] font-medium",
                            violet: "text-glass-primary font-medium",
                            danger: "text-[var(--vessel-crimson-ink)] font-semibold",
                          };

                          return (
                            <button
                              key={item.id}
                              ref={(el) => {
                                itemRefs.current[flatIdx] = el;
                              }}
                              type="button"
                              role="menuitem"
                              disabled={item.disabled}
                              onMouseEnter={() => {
                                if (!item.disabled) setFocusedFlatIndex(flatIdx);
                              }}
                              onFocus={() => setFocusedFlatIndex(flatIdx)}
                              onClick={() => {
                                if (item.disabled) return;
                                audioEngine.playPulse?.();
                                item.onSelect();
                                setOpen(false);
                              }}
                              className={`relative w-full min-h-[44px] px-3 py-2 rounded-[14px] flex items-center justify-between gap-2.5 text-left transition-colors focus:outline-none disabled:opacity-40 disabled:pointer-events-none cursor-pointer ${
                                labelToneClasses[resolvedTone]
                              }`}
                            >
                              {isHighlighted && !item.disabled && (
                                <motion.span
                                  layoutId={`${menuId}-hover-lens`}
                                  transition={
                                    VESSEL_TOKENS.motion.lensLiquidSpring
                                  }
                                  aria-hidden="true"
                                  className={`absolute inset-0 rounded-[14px] -z-10 ${
                                    item.active
                                      ? "liquid-glass-lens-violet"
                                      : "liquid-glass-lens"
                                  }`}
                                />
                              )}

                              <span className="flex items-center gap-2.5 min-w-0">
                                {item.icon && (
                                  <span
                                    aria-hidden="true"
                                    className={
                                      usesTonalBadge
                                        ? `w-8 h-8 rounded-[10px] flex items-center justify-center shrink-0 ${tonalBadgeClasses[resolvedTone]}`
                                        : `shrink-0 ${
                                            item.active
                                              ? "text-[var(--vessel-accent-ink)]"
                                              : "text-glass-secondary"
                                          }`
                                    }
                                  >
                                    {item.icon}
                                  </span>
                                )}
                                <span className="flex flex-col min-w-0">
                                  <span className="text-sm font-sans leading-tight truncate">
                                    {item.label}
                                  </span>
                                  {item.subtitle && (
                                    <span className="text-[11px] font-sans text-glass-muted leading-snug truncate mt-0.5">
                                      {item.subtitle}
                                    </span>
                                  )}
                                </span>
                              </span>

                              <span className="flex items-center gap-1.5 shrink-0">
                                {item.badge}
                                {item.active && (
                                  <Check
                                    aria-hidden="true"
                                    className="w-4 h-4 text-[var(--vessel-accent-ink)] shrink-0"
                                  />
                                )}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                {footerSlot && (
                  <div className="px-3 py-2 mt-1 border-t border-glass-rim">
                    {footerSlot}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
};
