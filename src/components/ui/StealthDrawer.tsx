"use client";

import React, { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { BrutalistButton } from "./BrutalistButton";
import { lockBodyScroll, unlockBodyScroll } from "./BrutalistModal";
import { VESSEL_TOKENS } from "./design-system/tokens";

export type StealthDrawerSide = "right" | "left" | "bottom";

export interface StealthDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  side?: StealthDrawerSide;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  icon?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  customHeader?: React.ReactNode;
  hideCloseButton?: boolean;
  closeButtonAriaLabel?: string;
  ariaLabel?: string;
  widthClassName?: string;
  className?: string;
  headerClassName?: string;
  contentClassName?: string;
  noBodyPadding?: boolean;
  modalId?: string;
  testId?: string;
  cinemaSurface?: boolean;
}

export const StealthDrawer: React.FC<StealthDrawerProps> = ({
  isOpen,
  onClose,
  side = "right",
  title,
  subtitle,
  icon,
  children,
  footer,
  customHeader,
  hideCloseButton = false,
  closeButtonAriaLabel = "Cerrar panel",
  ariaLabel,
  widthClassName = "w-full max-w-md sm:max-w-lg",
  className = "",
  headerClassName = "",
  contentClassName = "",
  noBodyPadding = false,
  modalId,
  testId = "stealth-drawer",
  cinemaSurface = false,
}) => {
  const drawerRef = useRef<HTMLDivElement>(null);
  const previousActiveElement = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  const reactId = React.useId();
  const titleId = `${reactId}-title`;
  const subtitleId = `${reactId}-subtitle`;
  const resolvedModalId = modalId || `drawer_${reactId}`;

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;

    if (typeof document !== "undefined") {
      previousActiveElement.current = document.activeElement as HTMLElement;
    }

    lockBodyScroll();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onCloseRef.current();
        return;
      }

      if (e.key === "Tab" && drawerRef.current) {
        const focusable = drawerRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );

        if (focusable.length === 0) return;

        const firstElement = focusable[0];
        const lastElement = focusable[focusable.length - 1];

        if (e.shiftKey) {
          if (
            document.activeElement === firstElement ||
            !drawerRef.current.contains(document.activeElement)
          ) {
            e.preventDefault();
            lastElement.focus();
          }
        } else {
          if (
            document.activeElement === lastElement ||
            !drawerRef.current.contains(document.activeElement)
          ) {
            e.preventDefault();
            firstElement.focus();
          }
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    const timer = setTimeout(() => {
      drawerRef.current?.focus({ preventScroll: true });
    }, 30);

    return () => {
      clearTimeout(timer);
      unlockBodyScroll();
      window.removeEventListener("keydown", handleKeyDown);
      if (
        previousActiveElement.current &&
        typeof previousActiveElement.current.focus === "function"
      ) {
        previousActiveElement.current.focus();
      }
    };
  }, [isOpen]);

  const dragTouchStartRef = useRef<{ x: number; y: number } | null>(null);

  const handleDragTouchStart = (e: React.TouchEvent) => {
    dragTouchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    };
  };

  const handleDragTouchEnd = (e: React.TouchEvent) => {
    if (dragTouchStartRef.current === null) return;
    const deltaX = e.changedTouches[0].clientX - dragTouchStartRef.current.x;
    const deltaY = e.changedTouches[0].clientY - dragTouchStartRef.current.y;
    dragTouchStartRef.current = null;

    if (side === "bottom" && deltaY > 40) {
      onClose();
    } else if (side === "left" && deltaX < -55 && Math.abs(deltaX) > Math.abs(deltaY)) {
      onClose();
    } else if (side === "right" && deltaX > 55 && Math.abs(deltaX) > Math.abs(deltaY)) {
      onClose();
    }
  };

  if (!isOpen || typeof document === "undefined") return null;

  const isBottom = side === "bottom";

  const backdropLayoutClass =
    side === "left"
      ? "justify-start items-stretch"
      : side === "bottom"
      ? "flex-col justify-end items-center"
      : "justify-end items-stretch";

  const panelShapeClass = isBottom
    ? `w-full max-w-2xl ${VESSEL_TOKENS.radii.sheetTop} ${VESSEL_TOKENS.materials.sheet} animate-in slide-in-from-bottom duration-200`
    : side === "left"
    ? `h-[100dvh] max-h-[100dvh] ${widthClassName} ${VESSEL_TOKENS.materials.sheet} animate-in slide-in-from-left duration-200`
    : `h-[100dvh] max-h-[100dvh] ${widthClassName} ${VESSEL_TOKENS.materials.sheet} animate-in slide-in-from-right duration-200`;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? titleId : undefined}
      aria-describedby={subtitle ? subtitleId : undefined}
      aria-label={!title ? ariaLabel || "Panel lateral" : undefined}
      data-testid={testId}
      data-modal-id={resolvedModalId}
      data-cinema-surface={cinemaSurface ? "true" : undefined}
      className={`fixed inset-0 z-[70] flex ${backdropLayoutClass} bg-[var(--vessel-scrim-backdrop)] backdrop-blur-sm select-none overflow-hidden overscroll-none animate-in fade-in duration-200`}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={drawerRef}
        tabIndex={-1}
        onTouchStart={!isBottom ? handleDragTouchStart : undefined}
        onTouchEnd={!isBottom ? handleDragTouchEnd : undefined}
        className={`relative border-0 text-glass-primary flex flex-col overflow-hidden outline-none shrink-0 ${panelShapeClass} ${className}`.trim()}
        style={
          isBottom
            ? {
                maxHeight:
                  "min(88dvh, calc(100dvh - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px) - 2rem))",
              }
            : undefined
        }
        onClick={(e) => e.stopPropagation()}
      >
        {isBottom && (
          <button
            type="button"
            onTouchStart={handleDragTouchStart}
            onTouchEnd={handleDragTouchEnd}
            onClick={onClose}
            className="w-full pt-2.5 pb-1 px-4 flex flex-col items-center justify-center cursor-pointer select-none shrink-0 touch-none active:opacity-75 bg-transparent border-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
            aria-label="Deslizar hacia abajo o presionar para cerrar"
          >
            <div className="w-10 h-1 bg-glass-muted/35 hover:bg-glass-muted/55 rounded-full transition-colors" />
          </button>
        )}

        {customHeader ? (
          <div
            className={`sticky top-0 shrink-0 z-20 ${VESSEL_TOKENS.materials.stickyBar} border-0 ${
              !isBottom ? "pt-[env(safe-area-inset-top,0px)]" : ""
            }`}
          >
            {customHeader}
          </div>
        ) : title || !hideCloseButton ? (
          <div
            className={`sticky top-0 shrink-0 z-20 ${VESSEL_TOKENS.materials.stickyBar} border-0 p-4 ${
              !isBottom ? "pt-[max(env(safe-area-inset-top,0px),1rem)]" : ""
            } flex items-center justify-between gap-3 ${headerClassName}`.trim()}
          >
            <div className="flex items-center gap-3 min-w-0">
              {icon && (
                <div
                  className={`w-10 h-10 ${VESSEL_TOKENS.radii.control} ${VESSEL_TOKENS.materials.pill} border-0 flex items-center justify-center shrink-0 text-lg text-glass-primary`}
                >
                  {icon}
                </div>
              )}
              <div className="min-w-0">
                {title && (
                  <h2
                    id={titleId}
                    className="text-base font-sans font-bold tracking-[-0.015em] text-glass-primary truncate"
                  >
                    {title}
                  </h2>
                )}
                {subtitle && (
                  <p
                    id={subtitleId}
                    className="text-xs font-sans text-glass-muted truncate"
                  >
                    {subtitle}
                  </p>
                )}
              </div>
            </div>

            {!hideCloseButton && (
              <BrutalistButton
                variant="ghost"
                size="icon"
                onClick={onClose}
                aria-label={closeButtonAriaLabel}
                className="text-glass-muted hover:text-glass-primary shrink-0 min-w-[44px] min-h-[44px]"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </BrutalistButton>
            )}
          </div>
        ) : null}

        <div
          className={`${
            noBodyPadding ? "p-0" : "p-4 sm:p-5"
          } flex-1 min-h-0 overflow-y-auto overscroll-contain ${
            !footer
              ? "pb-[max(1.25rem,calc(1rem+env(safe-area-inset-bottom,0px)))]"
              : ""
          } ${contentClassName}`.trim()}
        >
          {children}
        </div>

        {footer && (
          <div className={`sticky bottom-0 shrink-0 z-20 border-0 ${VESSEL_TOKENS.materials.stickyBar} p-4 pb-[max(1rem,calc(0.75rem+env(safe-area-inset-bottom,0px)))]`}>
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};

export type DrawerProps = StealthDrawerProps;
export const Drawer = StealthDrawer;
