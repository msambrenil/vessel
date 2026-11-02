"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Users, Building2, Sparkles, Flame } from "lucide-react";
import {
  useNocheViva,
  useSettings,
} from "@/context/VesselContext";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import { UserPlansFeed } from "./UserPlansFeed";
import { PlanCreatorSheet } from "./PlanCreatorSheet";
import { PlacesGrid } from "@/components/matrix/PlacesGrid";
import { CityPulseHeatMap } from "./CityPulseHeatMap";
import {
  SegmentedTabGroup,
  type SegmentedTabItem,
} from "@/components/ui";

type NocheVivaTab = "venues" | "heatmap" | "plans";

export const NightlifeView: React.FC = () => {
  const router = useRouter();
  const { isPlanCreatorOpen } = useNocheViva();
  const { language } = useSettings();

  const [activeTab, setActiveTab] = useState<NocheVivaTab>("venues");

  const tabs: SegmentedTabItem<NocheVivaTab>[] = [
    {
      id: "venues",
      label: language === "es" ? "Boliches & joda" : "Spots & parties",
      icon: <Building2 className="w-3.5 h-3.5" />,
      accentClass: "text-electricViolet font-semibold",
    },
    {
      id: "heatmap",
      label: language === "es" ? "Mapa de calor" : "City Heatmap",
      icon: <Flame className="w-3.5 h-3.5" />,
      accentClass: "text-electricViolet font-semibold",
    },
    {
      id: "plans",
      label: language === "es" ? "Planes espontáneos" : "Spontaneous plans",
      icon: <Users className="w-3.5 h-3.5" />,
      accentClass: "text-electricViolet font-semibold",
    },
  ];

  return (
    <div className="w-full flex-1 flex flex-col min-h-0 bg-transparent text-glass-primary">
      {/* Header Visual de Noche Viva */}
      <div className="px-3 sm:px-4 pt-3 pb-2 flex flex-col gap-1 shrink-0">
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-[10px] bg-bloodNeon/15 text-bloodNeon" aria-hidden="true">
            <Sparkles className="w-4 h-4" />
          </span>
          <h1 className="text-base sm:text-lg font-bold font-sans tracking-[-0.01em] text-glass-primary">
            {language === "es" ? "Noche Viva" : "Vessel Nightlife"}
          </h1>
        </div>
        <p className="text-xs text-glass-secondary font-sans">
          {language === "es"
            ? "Boliches, saunas, fiestas, planes espontáneos y circuito de la noche queer."
            : "Clubs, saunas, parties, spontaneous plans, and queer nightlife circuit."}
        </p>
      </div>

      {/* Tabs segmentadas */}
      <div className="px-3 sm:px-4 py-2 shrink-0">
        <SegmentedTabGroup
          tabs={tabs}
          activeTab={activeTab}
          onChange={setActiveTab}
          ariaLabel="Secciones de Noche Viva"
          testId="nightlife-page-tabs"
        />
      </div>

      {/* Contenido de la pestaña activa (flujo nativo de documento sin scroll anidado) */}
      <div
        className={`flex-1 pb-24 ${
          activeTab === "venues" ? "px-0" : "px-3 sm:px-4"
        }`}
      >
        {activeTab === "venues" && (
          <PlacesGrid
            hideNightlifeButton={true}
          />
        )}

        {activeTab === "heatmap" && <CityPulseHeatMap />}

        {activeTab === "plans" && <UserPlansFeed />}
      </div>

      {isPlanCreatorOpen && <PlanCreatorSheet />}
    </div>
  );
};
