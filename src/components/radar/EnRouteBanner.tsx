"use client";

import React from "react";
import { useRouter } from "@/lib/navigation/router";
import { MapPin } from "lucide-react";
import { useLogistics, useSettings } from "@/context/VesselContext";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import { BrutalistButton, StealthCard, TacticalBadge } from "@/components/ui";

export const EnRouteBanner: React.FC = () => {
  const router = useRouter();
  const { enRouteState, arrivedEnRoute } = useLogistics();
  const { t } = useSettings();

  if (!enRouteState.isActive) return null;

  return (
    <StealthCard
      tone="glass"
      padding="sm"
      radius="lg"
      className="w-full flex items-center justify-between gap-2.5 shadow-card z-30 select-none text-glass-primary"
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <TacticalBadge variant="violet" size="xs" pulse>
          {t.tacticalSuite.enRoute.onMyWay}
        </TacticalBadge>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="font-sans text-xs font-bold text-glass-primary tabular-nums">
              ~{enRouteState.etaMinutes} min
            </span>
          </div>
          <p className="text-[11px] font-sans text-glass-secondary truncate max-w-[180px] sm:max-w-[260px]">
            Hacia {enRouteState.targetCodename || "Encuentro"}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
        <BrutalistButton
          type="button"
          variant="primary"
          size="compact"
          soundEffect="pulse"
          onClick={arrivedEnRoute}
          className="min-h-[44px] !px-3.5 !py-1.5 text-xs font-sans font-semibold !rounded-xl shadow-violet-soft flex items-center gap-1.5"
        >
          <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{enRouteState.isArrived ? "¡En la puerta!" : "Llegué"}</span>
        </BrutalistButton>
        <BrutalistButton
          type="button"
          variant="ghost"
          size="compact"
          soundEffect="none"
          onClick={() => {
            safeStartViewTransition(() => {
              router.push(`/chat/${enRouteState.targetProfileId || "active"}/en-route`);
            });
          }}
          className="min-h-[44px] !px-3 !py-1.5 text-xs font-sans font-semibold !rounded-xl satin-well-input text-glass-secondary hover:text-glass-primary border-none"
        >
          Ver
        </BrutalistButton>
      </div>
    </StealthCard>
  );
};
