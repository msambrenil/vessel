"use client";

import React from "react";
import { twMerge } from "tailwind-merge";

export interface AdminPageHeaderProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}

/**
 * Cabecera modular estándar Clean Sans-Serif (Apariencia Dual) para sub-vistas de Administración.
 */
export const AdminPageHeader: React.FC<AdminPageHeaderProps> = ({
  title,
  subtitle,
  icon,
  badge,
  actions,
  className,
}) => {
  return (
    <div
      className={twMerge(
        "flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 font-sans",
        className
      )}
    >
      <div className="flex items-start sm:items-center gap-3 min-w-0">
        {icon && (
          <div
            className="w-10 h-10 rounded-2xl satin-well-input flex items-center justify-center text-[var(--vessel-accent-ink)] shrink-0"
            aria-hidden="true"
          >
            {icon}
          </div>
        )}
        <div className="min-w-0 space-y-0.5">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-base sm:text-lg font-bold tracking-tight text-glass-primary truncate">
              {title}
            </h2>
            {badge}
          </div>
          {subtitle && (
            <p className="text-xs sm:text-sm text-glass-secondary leading-relaxed m3e-text-pretty">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {actions && (
        <div className="flex items-center gap-2 flex-wrap shrink-0">
          {actions}
        </div>
      )}
    </div>
  );
};
