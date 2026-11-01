"use client";

import React from "react";
import {
  Home,
  Car,
  ShowerHead,
  Sparkles,
  ArrowUpDown,
  Droplets,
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
            ? "bg-electricViolet/15 text-electricViolet-glow hover:bg-electricViolet/25"
            : "bg-obsidian-card text-neutral-300 hover:bg-obsidian-hover hover:text-white"
        }`}
        title={hasPlace ? t.tacticalSuite.hostCard.hasPlace : t.tacticalSuite.hostCard.noPlace}
      >
        <span
          aria-hidden="true"
          className={`w-1.5 h-1.5 rounded-full shrink-0 ${
            hasPlace ? "bg-electricViolet animate-pulse" : "bg-neutral-500"
          }`}
        />
        <span>
          {hasPlace
            ? t.tacticalSuite.hostCard.badgeHasPlace
            : t.tacticalSuite.hostCard.badgeTravels}
        </span>
        {hostCard.amenities?.showerReady && (
          <ShowerHead
            className="w-3.5 h-3.5 text-electricViolet-glow shrink-0"
            aria-label="Ducha lista"
          />
        )}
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
              ? "bg-electricViolet/20 text-electricViolet-glow"
              : "bg-obsidian-hover text-neutral-400"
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
            <span
              className={`text-xs font-sans font-semibold tracking-[-0.01em] ${
                hasPlace ? "text-white" : "text-neutral-200"
              }`}
            >
              {hasPlace
                ? t.tacticalSuite.hostCard.hasPlace
                : t.tacticalSuite.hostCard.noPlace}
            </span>
          </div>
          <p className="text-[11px] font-sans text-neutral-400 truncate max-w-[200px]">
            {hostCard.livingArrangement === "solo" && "Solo • Espacio privado"}
            {hostCard.livingArrangement === "roommates" && "Con compañeros de piso"}
            {hostCard.livingArrangement === "partner_aware" && "Pareja en casa"}
            {hostCard.livingArrangement === "hotel" && "Hotel / Temporal"}
            {hostCard.notes && ` — ${hostCard.notes}`}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 text-xs text-neutral-300 shrink-0">
        {hostCard.amenities?.showerReady && (
          <span title="Ducha lista">
            <ShowerHead className="w-3.5 h-3.5 text-electricViolet-glow" aria-hidden="true" />
          </span>
        )}
        {hostCard.amenities?.cleanTowels && (
          <span title="Toallas limpias">
            <Sparkles className="w-3.5 h-3.5 text-neutral-300" aria-hidden="true" />
          </span>
        )}
        {hostCard.amenities?.elevator && (
          <span title="Ascensor">
            <ArrowUpDown className="w-3.5 h-3.5 text-neutral-300" aria-hidden="true" />
          </span>
        )}
        {hostCard.supplies?.lube && (
          <span title="Lube listo">
            <Droplets className="w-3.5 h-3.5 text-cyan-300" aria-hidden="true" />
          </span>
        )}
        <span className="inline-flex items-center gap-0.5 font-sans font-medium text-xs text-neutral-400 ml-1">
          <span>Ver ficha</span>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
        </span>
      </div>
    </StealthCard>
  );
};
