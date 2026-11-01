"use client";

import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { X, ChevronLeft } from "lucide-react";
import { BrutalistButton } from "./BrutalistButton";
import { VESSEL_TOKENS } from "./design-system/tokens";

// Reference-counted body scroll lock (prevents leaks when nesting modals/sheets/drawers)
let activeModalLockCount = 0;

export const lockBodyScroll = () => {
  activeModalLockCount++;
  if (typeof document !== "undefined" && activeModalLockCount === 1) {
    document.body.style.overflow = "hidden";
    document.documentElement.style.overscrollBehavior = "none";
  }
};

export const unlockBodyScroll = () => {
  activeModalLockCount = Math.max(0, activeModalLockCount - 1);
  if (typeof document !== "undefined" && activeModalLockCount === 0) {
    document.body.style.overflow = "";
    document.documentElement.style.overscrollBehavior = "";
  }
};

export interface BrutalistModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  icon?: React.ReactNode;
  children: React.ReactNode;
  maxWidth?: "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "full";
  className?: string;
  headerClassName?: string;
  contentClassName?: string;
  hideCloseButton?: boolean;
  customHeader?: React.ReactNode;
  footer?: React.ReactNode;
  variant?: "standard" | "fullscreen" | "embedded";
  embedded?: boolean;
  ariaLabel?: string;
  closeButtonAriaLabel?: string;
  testId?: string;
  noBodyPadding?: boolean;
  scrollable?: boolean;
  cinemaSurface?: boolean;
}

export const BrutalistModal: React.FC<BrutalistModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  icon,
  children,
  maxWidth = "md",
  className = "",
  headerClassName = "",
  contentClassName = "",
  hideCloseButton = false,
  customHeader,
  footer,
  variant = "standard",
  embedded = false,
  ariaLabel,
  closeButtonAriaLabel = "Cerrar modal",
  testId,
  noBodyPadding = false,
  scrollable = true,
  cinemaSurface = false,
}) => {
  const dialogRef = React.useRef<HTMLDivElement>(null);
  const previousActiveElement = React.useRef<HTMLElement | null>(null);
  const titleId = React.useId();
  const subtitleId = React.useId();
  const onCloseRef = React.useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // Accessible Focus Trap, Restoration, and Escape handler
  useEffect(() => {
    if (!isOpen) return;

    if (typeof document !== "undefined") {
      previousActiveElement.current = document.activeElement as HTMLElement;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onCloseRef.current();
        return;
      }

      if (e.key === "Tab" && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );

        if (focusable.length === 0) return;

        const firstElement = focusable[0];
        const lastElement = focusable[focusable.length - 1];

        if (e.shiftKey) {
          if (
            document.activeElement === firstElement ||
            !dialogRef.current.contains(document.activeElement)
          ) {
            e.preventDefault();
            lastElement.focus();
          }
        } else {
          if (
            document.activeElement === lastElement ||
            !dialogRef.current.contains(document.activeElement)
          ) {
            e.preventDefault();
            firstElement.focus();
          }
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    const timer = setTimeout(() => {
      if (dialogRef.current) {
        dialogRef.current.focus({ preventScroll: true });
      }
    }, 30);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", handleKeyDown);
      if (
        previousActiveElement.current &&
        typeof previousActiveElement.current.focus === "function"
      ) {
        previousActiveElement.current.focus();
      }
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && variant !== "embedded" && !embedded) {
      lockBodyScroll();
      return () => {
        unlockBodyScroll();
      };
    }
  }, [isOpen, variant, embedded]);

  const dragTouchStartYRef = React.useRef<number | null>(null);

  const handleDragTouchStart = (e: React.TouchEvent) => {
    dragTouchStartYRef.current = e.touches[0].clientY;
  };

  const handleDragTouchEnd = (e: React.TouchEvent) => {
    if (dragTouchStartYRef.current === null) return;
    const deltaY = e.changedTouches[0].clientY - dragTouchStartYRef.current;
    dragTouchStartYRef.current = null;
    if (deltaY > 40) {
      onClose();
    }
  };

  if (!isOpen) return null;
  if (typeof document === "undefined" && !embedded && variant !== "embedded") return null;

  const maxWidthClasses = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-lg md:max-w-xl lg:max-w-2xl",
    xl: "max-w-xl md:max-w-2xl lg:max-w-3xl",
    "2xl": "max-w-2xl lg:max-w-3xl",
    "3xl": "max-w-3xl lg:max-w-4xl xl:max-w-5xl",
    "4xl": "max-w-4xl lg:max-w-5xl xl:max-w-6xl",
    full: "max-w-full m-2 sm:m-4",
  }[maxWidth];

  if (variant === "embedded" || embedded) {
    return (
      <div
        ref={dialogRef}
        role="region"
        aria-labelledby={title ? titleId : undefined}
        aria-describedby={subtitle ? subtitleId : undefined}
        data-testid={testId}
        data-cinema-surface={cinemaSurface ? "true" : undefined}
        className={`w-full flex-1 flex flex-col min-h-[100dvh] bg-glass-canvas text-glass-primary select-none outline-none border-0 ${className}`.trim()}
      >
        <div className={`w-full ${maxWidthClasses} mx-auto flex-1 flex flex-col relative`}>
          {customHeader ? (
            <div className="pt-[max(env(safe-area-inset-top,0px),0.75rem)] shrink-0 sticky top-0 z-20">
              {customHeader}
            </div>
          ) : title ? (
            <header
              className={`p-3.5 sm:p-4 pt-[max(env(safe-area-inset-top,0px),0.75rem)] border-0 ${VESSEL_TOKENS.materials.stickyBar} flex items-center justify-between gap-3 shrink-0 sticky top-0 z-20 ${headerClassName}`.trim()}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {!hideCloseButton && (
                  <BrutalistButton
                    variant="ghost"
                    size="compact"
                    onClick={onClose}
                    aria-label={closeButtonAriaLabel}
                    className="p-2 min-w-[44px] min-h-[44px] flex items-center gap-1.5 rounded-full border-0 text-glass-muted hover:text-glass-primary shrink-0"
                  >
                    <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
                  </BrutalistButton>
                )}
                {icon && (
                  <div
                    className={`w-9 h-9 ${VESSEL_TOKENS.radii.control} ${VESSEL_TOKENS.materials.pill} border-0 flex items-center justify-center shrink-0 text-lg text-glass-primary`}
                  >
                    {icon}
                  </div>
                )}
                <div className="min-w-0">
                  <h2
                    id={titleId}
                    className="text-sm sm:text-base font-sans font-bold tracking-[-0.015em] text-glass-primary truncate"
                  >
                    {title}
                  </h2>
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
            </header>
          ) : null}

          <div
            className={`flex-1 ${
              noBodyPadding ? "p-0" : "p-4 sm:p-6"
            } ${
              scrollable ? "overflow-y-auto overscroll-contain custom-scrollbar" : ""
            } ${contentClassName}`.trim()}
          >
            {children}
          </div>

          {footer && (
            <div className={`p-3.5 sm:p-4 pb-[max(1rem,env(safe-area-inset-bottom,0px))] border-0 ${VESSEL_TOKENS.materials.stickyBar} shrink-0 sticky bottom-0 z-20`}>
              {footer}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (variant === "fullscreen") {
    return createPortal(
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-describedby={subtitle ? subtitleId : undefined}
        aria-label={
          !title ? ariaLabel || "Modal de pantalla completa" : undefined
        }
        data-testid={testId}
        data-cinema-surface={cinemaSurface ? "true" : undefined}
        tabIndex={-1}
        className={`fixed inset-0 z-[100] bg-glass-canvas text-glass-primary flex flex-col w-full h-[100dvh] overflow-hidden select-none animate-in fade-in duration-200 outline-none border-0 ${className}`.trim()}
      >
        {customHeader ? (
          <div className="pt-[env(safe-area-inset-top,0px)] shrink-0 sticky top-0 z-20">
            {customHeader}
          </div>
        ) : title ? (
          <div
            className={`p-4 pt-[max(env(safe-area-inset-top,0px),1rem)] border-0 ${VESSEL_TOKENS.materials.stickyBar} flex items-center justify-between gap-3 shrink-0 sticky top-0 z-20 ${headerClassName}`.trim()}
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
                <h2
                  id={titleId}
                  className="text-base font-sans font-bold tracking-[-0.015em] text-glass-primary truncate"
                >
                  {title}
                </h2>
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
          className={`flex-1 min-h-0 overflow-y-auto overscroll-contain ${contentClassName}`.trim()}
        >
          {children}
        </div>

        {footer && (
          <div className={`shrink-0 sticky bottom-0 z-20 border-0 ${VESSEL_TOKENS.materials.stickyBar} p-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))]`}>
            {footer}
          </div>
        )}
      </div>,
      document.body
    );
  }

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? titleId : undefined}
      aria-describedby={subtitle ? subtitleId : undefined}
      aria-label={!title ? ariaLabel || "Diálogo táctico" : undefined}
      data-testid={testId}
      data-cinema-surface={cinemaSurface ? "true" : undefined}
      className="fixed inset-0 z-[70] flex flex-col justify-end sm:justify-center items-center p-0 sm:p-4 bg-[var(--vessel-scrim-backdrop)] backdrop-blur-[3px] animate-in fade-in duration-200 select-none overflow-hidden overscroll-none"
      onClick={onClose}
    >
      <motion.div
        ref={dialogRef}
        tabIndex={-1}
        initial={{ opacity: 0, y: 18, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={VESSEL_TOKENS.motion.sheetLiquidSpring}
        className={`relative w-full ${maxWidthClasses} my-0 sm:my-auto ${VESSEL_TOKENS.materials.sheet} text-glass-primary border-0 rounded-t-[28px] sm:rounded-[24px] flex flex-col overflow-hidden outline-none shrink-0 ${className}`.trim()}
        style={{
          maxHeight:
            "min(88dvh, calc(100dvh - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px) - 2rem))",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile drag handle (swipe-down gesture only; prevents accidental tap-close near header) */}
        <div
          onTouchStart={handleDragTouchStart}
          onTouchEnd={handleDragTouchEnd}
          className="min-h-[24px] pt-2.5 pb-1 px-4 flex flex-col items-center justify-center select-none sm:hidden shrink-0 touch-none"
          aria-hidden="true"
        >
          <div className="w-10 h-1 bg-glass-muted/35 rounded-full" />
        </div>

        {/* Sticky header (uses non-blurred scrim inside already-blurred sheet to preserve 60/120fps) */}
        {customHeader ? (
          <div className="shrink-0 sticky top-0 z-20">{customHeader}</div>
        ) : title ? (
          <div
            className={`p-4 border-0 liquid-sheet-sticky-scrim flex items-center justify-between gap-3 shrink-0 sticky top-0 z-20 ${headerClassName}`.trim()}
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
                <h2
                  id={titleId}
                  className="text-base font-sans font-bold tracking-[-0.015em] text-glass-primary truncate"
                >
                  {title}
                </h2>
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

        {/* Scrollable body */}
        <div
          className={`${noBodyPadding ? "p-0" : "p-4 sm:p-5"} flex-1 min-h-0 ${
            scrollable
              ? "overflow-y-auto overscroll-contain"
              : "flex flex-col overflow-hidden"
          } ${
            !footer && scrollable
              ? "pb-[max(1.25rem,calc(1rem+env(safe-area-inset-bottom,0px)))] sm:pb-5"
              : ""
          } ${contentClassName}`.trim()}
        >
          {children}
        </div>

        {/* Sticky safe-area footer */}
        {footer && (
          <div className="shrink-0 border-0 liquid-sheet-sticky-scrim p-4 pb-[max(1rem,calc(0.75rem+env(safe-area-inset-bottom,0px)))] sticky bottom-0 z-20">
            {footer}
          </div>
        )}
      </motion.div>
    </div>,
    document.body
  );
};

export type StealthModalProps = BrutalistModalProps;
export type ModalProps = BrutalistModalProps;
export const StealthModal = BrutalistModal;
export const Modal = BrutalistModal;
