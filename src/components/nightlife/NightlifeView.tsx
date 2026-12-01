"use client";

import React, { useMemo, useState } from "react";
import { Flame, MapPin, Sparkles, Users } from "lucide-react";
import { useNocheViva, useLogistics } from "@/context/VesselContext";
import {
  SubrouteGlassHeader,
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
    <div className="flex w-full flex-1 flex-col min-h-[100dvh] bg-transparent text-glass-primary">
      <SubrouteGlassHeader
        icon={
          <Flame
            className="h-4 w-4 text-[var(--vessel-crimson-ink)]"
            aria-hidden="true"
          />
        }
        tag="Escena nocturna"
        title="Noche Viva"
        subtitle="Salidas verificadas, pulso barrial en vivo y planes espontáneos cerca tuyo."
        bottomSlot={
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
        }
      />

      <div className="flex-1 w-full max-w-[2200px] mx-auto px-3.5 sm:px-6 lg:px-8 py-4 pb-28 flex flex-col gap-4">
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
    </div>
  );
};
