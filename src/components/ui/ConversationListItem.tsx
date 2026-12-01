"use client";

import React from "react";
import { ChevronRight } from "lucide-react";

export interface ConversationListItemProps {
  id: string;
  title: string;
  avatar: React.ReactNode;
  badges?: React.ReactNode;
  snippet: React.ReactNode;
  timestamp?: string;
  unreadCount?: number;
  metaFooter?: React.ReactNode;
  isUnread?: boolean;
  isActive?: boolean;
  openAriaLabel: string;
  onOpen: () => void;
  className?: string;
}

/**
 * Reusable Dual-Theme conversation row primitive.
 * Keeps avatar trigger outside the main button so nested buttons never occur.
 */
export const ConversationListItem: React.FC<ConversationListItemProps> = ({
  id,
  title,
  avatar,
  badges,
  snippet,
  timestamp,
  unreadCount = 0,
  metaFooter,
  isUnread = false,
  isActive = false,
  openAriaLabel,
  onOpen,
  className = "",
}) => {
  const surfaceClasses = isActive
    ? "satin-surface-card bg-electricViolet/12 ring-1 ring-inset ring-electricViolet/40 shadow-violet-soft"
    : isUnread
    ? "satin-surface-card bg-electricViolet/[0.06] ring-1 ring-inset ring-electricViolet/20 hover:bg-obsidian-hover/90 shadow-card"
    : "satin-surface-card hover:bg-obsidian-hover/85";

  return (
    <div
      data-conversation-id={id}
      className={`group flex items-center gap-2.5 px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-[16px] min-h-[54px] transition-all duration-200 border-0 ${surfaceClasses} ${className}`.trim()}
    >
      <div className="shrink-0 relative">{avatar}</div>

      <button
        type="button"
        onClick={onOpen}
        aria-label={openAriaLabel}
        className="flex-1 min-w-0 flex items-center justify-between gap-2.5 text-left cursor-pointer border-0 bg-transparent p-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian rounded-xl touch-manipulation"
      >
        <div className="flex-1 min-w-0 space-y-0.5">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span
              className={`font-sans tracking-[-0.015em] text-sm truncate ${
                isUnread
                  ? "font-bold text-glass-primary"
                  : "font-semibold text-glass-primary"
              }`}
            >
              {title}
            </span>
            {badges}
          </div>

          <div
            className={`text-xs font-sans truncate flex items-center gap-1.5 ${
              isUnread ? "text-glass-primary font-medium" : "text-glass-secondary"
            }`}
          >
            {snippet}
          </div>

          {metaFooter && (
            <div className="pt-0.5 flex items-center gap-1.5 flex-wrap">
              {metaFooter}
            </div>
          )}
        </div>

        <div className="shrink-0 flex items-center gap-2 self-center">
          <div className="flex flex-col items-end gap-1">
            {timestamp && (
              <span
                className={`text-[11px] font-sans tabular-nums ${
                  isUnread
                    ? "text-[var(--vessel-accent-ink)] font-semibold"
                    : "text-glass-muted font-medium"
                }`}
              >
                {timestamp}
              </span>
            )}
            {unreadCount > 0 && (
              <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-electricViolet text-white text-[11px] font-sans font-bold tabular-nums inline-flex items-center justify-center shadow-violet-soft">
                {unreadCount}
              </span>
            )}
          </div>
          <ChevronRight
            className="w-4 h-4 text-glass-muted opacity-45 group-hover:opacity-90 group-hover:translate-x-0.5 transition-all shrink-0"
            aria-hidden="true"
          />
        </div>
      </button>
    </div>
  );
};
