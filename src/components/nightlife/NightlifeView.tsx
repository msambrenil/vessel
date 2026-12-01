"use client";

import React, { useMemo, useState } from "react";
import { Flame, MapPin, Sparkles, Users } from "lucide-react";
import { useNocheViva, useLogistics } from "@/context/VesselContext";
import {
  SectionHeroHeader,
  SegmentedTabGroup,
  SegmentedTabItem,
} from "@/components/ui";
import { PlacesGrid } from "@/components/matrix/PlacesGrid";
import { CityPulseHeatMap } from "./CityPulseHeatMap";
import { UserPlansFeed } from "./UserPlansFeed";
import { PlanCreatorSheet } from "./PlanCreatorSheet";

export type NightlifeTab = "events" | "heatmap" | "plans";

export const NightlifeView: React.FC = () => {
  const { userPlans, isPlanCreatorOpen, heatZones } = useNocheViva();
  const { nightlifeEvents } = useLogistics();
  const [activeTab, setActiveTab] = useState<NightlifeTab>("events");

  const safePlans = useMemo(
    () => (Array.isArray(userPlans) ? userPlans : []),
    [userPlans]
  );

  const openPlansCount = useMemo(
    () => safePlans.filter((plan) => plan.status !== "full").length,
    [safePlans]
  );

  const blazingZonesCount = useMemo(
    () =>
      Array.isArray(heatZones)
        ? heatZones.filter((z) => z.intensity === "blazing").length
        : 0,
    [heatZones]
  );

  const tabs: SegmentedTabItem[] = useMemo(
    () => [
      {
        id: "events",
        label: "Boliches & joda",
        icon: <Sparkles className="h-4 w-4" />,
        badge:
          Array.isArray(nightlifeEvents) && nightlifeEvents.length > 0
            ? nightlifeEvents.length
            : undefined,
      },
      {
        id: "heatmap",
        label: "Mapa de calor",
        icon: <MapPin className="h-4 w-4" />,
        badge: blazingZonesCount > 0 ? blazingZonesCount : undefined,
      },
      {
        id: "plans",
        label: "Planes espontáneos",
        icon: <Users className="h-4 w-4" />,
        badge: openPlansCount > 0 ? openPlansCount : undefined,
      },
    ],
    [nightlifeEvents, blazingZonesCount, openPlansCount]
  );

  return (
    <div className="flex w-full flex-col gap-3 px-2 pb-28 pt-2 sm:px-4">
      <SectionHeroHeader
        compact
        variant="blood"
        icon={<Flame className="h-4 w-4 text-[var(--vessel-crimson-ink)]" />}
        tag="Escena nocturna"
        title="Noche Viva"
        subtitle="Salidas verificadas, pulso barrial en vivo y planes espontáneos cerca tuyo."
      />

      <div className="sticky top-[calc(env(safe-area-inset-top,0px)+0.5rem)] z-30">
        <SegmentedTabGroup
          idPrefix="nightlife"
          tabs={tabs}
          activeTab={activeTab}
          onChange={(tabId) => setActiveTab(tabId as NightlifeTab)}
          size="sm"
          variant="glass"
          ariaLabel="Secciones de Noche Viva"
          testId="nightlife-tabs"
        />
      </div>

      {activeTab === "events" && (
        <section
          role="tabpanel"
          id="nightlife-panel-events"
          aria-labelledby="nightlife-tab-events"
          className="flex flex-col gap-4 pt-1"
        >
          <PlacesGrid hideStickyHeader />
        </section>
      )}

      {activeTab === "heatmap" && (
        <section
          role="tabpanel"
          id="nightlife-panel-heatmap"
          aria-labelledby="nightlife-tab-heatmap"
          className="flex flex-col gap-4 pt-1"
        >
          <CityPulseHeatMap onOpenZonePlans={() => setActiveTab("plans")} />
        </section>
      )}

      {activeTab === "plans" && (
        <section
          role="tabpanel"
          id="nightlife-panel-plans"
          aria-labelledby="nightlife-tab-plans"
          className="flex flex-col gap-4 pt-1"
        >
          <UserPlansFeed />
        </section>
      )}

      {isPlanCreatorOpen && <PlanCreatorSheet />}
    </div>
  );
};
