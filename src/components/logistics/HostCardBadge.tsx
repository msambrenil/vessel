"use client";

import React from "react";
import {
  Home,
  Car,
  ChevronRight,
} from "lucide-react";
import { HostCardInfo } from "@/types/vessel";
import { useSettings } from "@/context/VesselContext";
import { StealthButton, StealthCard } from "@/components/ui";

interface HostCardBadgeProps {
  hostCard?: HostCardInfo;
  onClick?: () => void;
  compact?: boolean;
}

export const HostCardBadge: React.FC<HostCardBadgeProps> = ({
  hostCard,
  onClick,
  compact = false,
}) => {
  const { t } = useSettings();

  if (!hostCard) return null;

  const hasPlace = hostCard.hasPlace;

  if (compact) {
    return (
      <StealthButton
        type="button"
        variant={hasPlace ? "subtle" : "secondary"}
        size="compact"
        onClick={(e) => {
          e.stopPropagation();
          onClick?.();
        }}
        className={`rounded-full px-2.5 py-1 text-xs font-sans font-semibold ${
          hasPlace
            ? "bg-electricViolet/15 text-[var(--vessel-accent-ink)] hover:bg-electricViolet/25"
            : "satin-well-input text-glass-secondary hover:text-glass-primary"
        }`}
        title={hasPlace ? t.tacticalSuite.hostCard.hasPlace : t.tacticalSuite.hostCard.noPlace}
      >
        <span
          aria-hidden="true"
          className={`w-1.5 h-1.5 rounded-full shrink-0 ${
            hasPlace ? "bg-electricViolet animate-pulse" : "bg-glass-muted"
          }`}
        />
        <span>
          {hasPlace
            ? t.tacticalSuite.hostCard.badgeHasPlace
            : t.tacticalSuite.hostCard.badgeTravels}
        </span>
      </StealthButton>
    );
  }

  return (
    <StealthCard
      as="button"
      type="button"
      tone={hasPlace ? "violet" : "card"}
      padding="sm"
      radius="md"
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
      }}
      className="flex items-center justify-between gap-3"
    >
      <div className="flex items-center gap-3 min-w-0">
        <div
          className={`w-9 h-9 rounded-[10px] flex items-center justify-center shrink-0 ${
            hasPlace
              ? "bg-electricViolet/18 text-[var(--vessel-accent-ink)]"
              : "satin-well-input text-glass-secondary"
          }`}
        >
          {hasPlace ? (
            <Home className="w-4 h-4" aria-hidden="true" />
          ) : (
            <Car className="w-4 h-4" aria-hidden="true" />
          )}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-sans font-semibold tracking-[-0.01em] text-glass-primary">
              {hasPlace
                ? t.tacticalSuite.hostCard.hasPlace
                : t.tacticalSuite.hostCard.noPlace}
            </span>
          </div>
          <p className="text-[11px] font-sans text-glass-secondary truncate max-w-[240px]">
            {hostCard.livingArrangement === "solo" && "Solo • Espacio privado"}
            {hostCard.livingArrangement === "roommates" && "Con compañeros de piso"}
            {hostCard.livingArrangement === "partner_aware" && "Pareja en casa"}
            {hostCard.livingArrangement === "hotel" && "Hotel / Temporal"}
            {hostCard.notes && ` — ${hostCard.notes}`}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 text-xs text-glass-secondary shrink-0">
        <span className="inline-flex items-center gap-0.5 font-sans font-medium text-xs text-glass-muted ml-1">
          <span>Ver ficha</span>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
        </span>
      </div>
    </StealthCard>
  );
};
