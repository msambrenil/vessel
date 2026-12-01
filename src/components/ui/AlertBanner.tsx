"use client";

import React from "react";
import { AlertTriangle, CheckCircle2, Info, ShieldAlert, X } from "lucide-react";

export type AlertBannerTone = "info" | "success" | "warning" | "danger";

export interface AlertBannerProps {
  tone?: AlertBannerTone;
  title?: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  actions?: React.ReactNode;
  onDismiss?: () => void;
  compact?: boolean;
  className?: string;
  testId?: string;
}

/**
 * Dual-Theme Semantic AlertBanner (zero wireframe borders, WCAG contrast compliant).
 */
export const AlertBanner: React.FC<AlertBannerProps> = ({
  tone = "info",
  title,
  description,
  icon,
  actions,
  onDismiss,
  compact = false,
  className = "",
  testId,
}) => {
  const styles = {
    info: {
      container: "bg-electricViolet/12 ring-1 ring-inset ring-electricViolet/35 text-glass-primary",
      iconWrap: "bg-electricViolet/20 text-electricViolet-glow",
      defaultIcon: <Info className="w-4 h-4" aria-hidden="true" />,
      role: "status" as const,
    },
    success: {
      container: "bg-emerald-500/12 ring-1 ring-inset ring-emerald-500/35 text-glass-primary",
      iconWrap: "bg-emerald-500/15 text-[var(--vessel-sage-ink)]",
      defaultIcon: <CheckCircle2 className="w-4 h-4" aria-hidden="true" />,
      role: "status" as const,
    },
    warning: {
      container: "bg-amber-500/12 ring-1 ring-inset ring-amber-500/35 text-glass-primary",
      iconWrap: "bg-amber-500/15 text-[var(--vessel-amber-ink)]",
      defaultIcon: <AlertTriangle className="w-4 h-4" aria-hidden="true" />,
      role: "status" as const,
    },
    danger: {
      container: "bg-bloodNeon/15 ring-1 ring-inset ring-bloodNeon/45 text-glass-primary",
      iconWrap: "bg-bloodNeon/25 text-bloodNeon",
      defaultIcon: <ShieldAlert className="w-4 h-4" aria-hidden="true" />,
      role: "alert" as const,
    },
  }[tone];

  return (
    <div
      role={styles.role}
      data-testid={testId}
      className={`rounded-2xl ${
        compact
          ? "px-3 py-2.5 flex flex-row items-center justify-between gap-2.5"
          : "p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      } ${styles.container} ${className}`.trim()}
    >
      <div className={`flex ${compact ? "items-center gap-2.5" : "items-start gap-3"} min-w-0`}>
        <div
          className={`${compact ? "p-1.5 rounded-lg" : "p-2 rounded-xl"} shrink-0 ${styles.iconWrap}`}
          aria-hidden="true"
        >
          {icon || styles.defaultIcon}
        </div>
        <div className="min-w-0 space-y-0.5 font-sans">
          {title && (
            <div
              className={`${
                compact ? "text-xs" : "text-xs sm:text-sm"
              } font-bold text-glass-primary m3e-text-balance`}
            >
              {title}
            </div>
          )}
          {description && (
            <div
              className={`${
                compact ? "text-[11px] leading-snug" : "text-xs leading-relaxed"
              } text-glass-secondary m3e-text-pretty`}
            >
              {description}
            </div>
          )}
        </div>
      </div>

      {(actions || onDismiss) && (
        <div className="flex items-center gap-2 shrink-0">
          {actions}
          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Cerrar alerta"
              className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-glass-muted hover:text-glass-primary hover:bg-obsidian-hover/50 transition-colors cursor-pointer border-0"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      )}
    </div>
  );
};
