"use client";

import React from "react";
import { ChevronDown } from "lucide-react";
import { twMerge } from "tailwind-merge";

export type DisclosurePanelTone = "neutral" | "violet" | "warning" | "danger";

export interface DisclosurePanelProps {
  /** Primary trigger label rendered inside the native `<summary>` row */
  summary: React.ReactNode;
  /** Optional leading icon aligned inside `<summary>` */
  icon?: React.ReactNode;
  /** Optional trailing status badge or count */
  badge?: React.ReactNode;
  /** Semantic surface tone adapting across Dual Appearance (Dark/Light) */
  tone?: DisclosurePanelTone;
  /** Initial open state for the native `<details>` element */
  defaultOpen?: boolean;
  /** Collapsible panel body */
  children: React.ReactNode;
  className?: string;
  testId?: string;
}

const TONE_STYLES: Record<DisclosurePanelTone, { shell: string; summary: string; chevron: string; divider: string }> = {
  neutral: {
    shell:
      "bg-[var(--vessel-satin-well-bg)] ring-1 ring-inset ring-black/10 dark:ring-white/10 text-glass-primary",
    summary: "hover:bg-obsidian-hover text-glass-primary",
    chevron: "text-glass-muted",
    divider: "border-t border-[color-mix(in_srgb,currentColor_12%,transparent)]",
  },
  violet: {
    shell:
      "bg-electricViolet/[0.08] ring-1 ring-inset ring-electricViolet/20 text-glass-primary",
    summary: "hover:bg-electricViolet/12 text-[var(--vessel-accent-ink)]",
    chevron: "text-[var(--vessel-accent-ink)]",
    divider: "border-t border-electricViolet/15",
  },
  warning: {
    shell:
      "bg-amber-500/[0.08] ring-1 ring-inset ring-amber-500/25 text-glass-primary",
    summary: "hover:bg-amber-500/12 text-[var(--vessel-amber-ink)]",
    chevron: "text-[var(--vessel-amber-ink)]",
    divider: "border-t border-amber-500/20",
  },
  danger: {
    shell:
      "bg-bloodNeon/[0.08] ring-1 ring-inset ring-bloodNeon/25 text-glass-primary",
    summary: "hover:bg-bloodNeon/12 text-[var(--vessel-crimson-ink)]",
    chevron: "text-[var(--vessel-crimson-ink)]",
    divider: "border-t border-bloodNeon/20",
  },
};

/**
 * Accessible CSS-first progressive disclosure container built on native `<details>`/`<summary>`.
 * Provides >=44px touch target, Apple Liquid Glass dual-theme surfaces, and smooth chevron rotation.
 */
export function DisclosurePanel({
  summary,
  icon,
  badge,
  tone = "neutral",
  defaultOpen = false,
  children,
  className,
  testId,
}: DisclosurePanelProps) {
  const styles = TONE_STYLES[tone];

  return (
    <details
      open={defaultOpen || undefined}
      data-testid={testId}
      className={twMerge(
        "m3e-disclosure rounded-2xl border-0 backdrop-blur-md transition-colors",
        styles.shell,
        className
      )}
    >
      <summary
        className={twMerge(
          "flex min-h-[44px] w-full select-none items-center justify-between gap-2.5 px-3.5 py-2.5 text-left text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-electricViolet",
          styles.summary
        )}
      >
        <span className="flex min-w-0 items-center gap-2">
          {icon ? <span className="shrink-0">{icon}</span> : null}
          <span className="truncate">{summary}</span>
        </span>
        <span className="flex shrink-0 items-center gap-2">
          {badge}
          <ChevronDown className={twMerge("m3e-disclosure-chevron h-4 w-4", styles.chevron)} aria-hidden="true" />
        </span>
      </summary>
      <div className={twMerge("px-3.5 py-3 text-xs leading-relaxed", styles.divider)}>{children}</div>
    </details>
  );
}
