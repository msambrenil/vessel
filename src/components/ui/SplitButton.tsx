"use client";

import React, { useId, useState, useRef, useEffect } from "react";
import { ChevronDown } from "lucide-react";
import { BrutalistButton, BrutalistButtonProps } from "./BrutalistButton";
import { VESSEL_TOKENS } from "./design-system/tokens";

export interface SplitButtonAction {
  id: string;
  label: string;
  icon?: React.ReactNode;
  onClick: () => void;
  danger?: boolean;
  disabled?: boolean;
}

export interface SplitButtonProps {
  label: React.ReactNode;
  icon?: React.ReactNode;
  onPrimaryClick: () => void;
  actions: SplitButtonAction[];
  variant?: BrutalistButtonProps["variant"];
  size?: "sm" | "default";
  disabled?: boolean;
  menuAriaLabel?: string;
  className?: string;
}

/**
 * M3 Expressive SplitButton: primary capsule-left action + trailing 180deg rotating
 * menu trigger separated by a 2px optical gap.
 */
export const SplitButton: React.FC<SplitButtonProps> = ({
  label,
  icon,
  onPrimaryClick,
  actions,
  variant = "primary",
  size = "default",
  disabled = false,
  menuAriaLabel = "Más acciones",
  className = "",
}) => {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [open]);

  const hClass = size === "sm" ? "min-h-9" : "min-h-[44px]";

  return (
    <div ref={containerRef} className={`relative inline-flex items-stretch gap-0.5 ${className}`.trim()}>
      <BrutalistButton
        type="button"
        variant={variant}
        size={size}
        disabled={disabled}
        onClick={onPrimaryClick}
        className={`${hClass} rounded-l-full rounded-r-md pr-3.5`.trim()}
      >
        {icon && <span className="inline-flex shrink-0" aria-hidden="true">{icon}</span>}
        <span>{label}</span>
      </BrutalistButton>

      <BrutalistButton
        type="button"
        variant={variant}
        size={size}
        disabled={disabled || actions.length === 0}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={menuAriaLabel}
        onClick={() => setOpen((prev) => !prev)}
        className={`${hClass} min-w-[44px] px-2.5 rounded-r-full rounded-l-md`.trim()}
      >
        <ChevronDown
          aria-hidden="true"
          className={`w-4 h-4 transition-transform duration-300 ease-[var(--ease-m3e-fast-spatial)] ${
            open ? "rotate-180" : "rotate-0"
          }`}
        />
      </BrutalistButton>

      {open && (
        <div
          id={menuId}
          role="menu"
          className={`m3e-reveal absolute right-0 top-full mt-2 min-w-52 p-1.5 rounded-2xl ${VESSEL_TOKENS.materials.sheet} z-50 flex flex-col gap-1`}
        >
          {actions.map((act) => (
            <button
              key={act.id}
              type="button"
              role="menuitem"
              disabled={act.disabled}
              onClick={() => {
                setOpen(false);
                act.onClick();
              }}
              className={`w-full min-h-[44px] px-3 py-2 rounded-xl text-left text-xs sm:text-sm font-sans font-medium flex items-center gap-2.5 transition-colors border-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                act.danger
                  ? "text-bloodNeon hover:bg-bloodNeon/15"
                  : "text-glass-primary hover:bg-obsidian-hover/65"
              }`}
            >
              {act.icon && <span className="inline-flex shrink-0" aria-hidden="true">{act.icon}</span>}
              <span className="truncate">{act.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
