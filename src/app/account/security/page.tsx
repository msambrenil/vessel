"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, Lock, Award } from "lucide-react";
import { SubrouteGlassHeader } from "@/components/ui";
import { BoundariesTab } from "@/components/account/tabs/BoundariesTab";
import { ReputationTab } from "@/components/account/tabs/ReputationTab";
import { SegmentedTabGroup, SegmentedTabItem } from "@/components/ui";
import { useSettings } from "@/context/VesselContext";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";

type SafetySubTab = "karma_reputation" | "boundaries_privacy";

export default function AccountSecurityPage() {
  const router = useRouter();
  const { language } = useSettings();
  const [activeTab, setActiveTab] = useState<SafetySubTab>("karma_reputation");

  const handleBack = () => {
    safeStartViewTransition(() => {
      router.push("/account");
    });
  };

  const tabs: SegmentedTabItem<SafetySubTab>[] = [
    {
      id: "karma_reputation",
      label: language === "es" ? "Karma & Verificación" : "Karma & Identity",
      icon: <Award className="w-3.5 h-3.5" />,
    },
    {
      id: "boundaries_privacy",
      label: language === "es" ? "Límites & Privacidad" : "Boundaries & Privacy",
      icon: <Lock className="w-3.5 h-3.5" />,
    },
  ];

  return (
    <div className="w-full flex-1 flex flex-col min-h-[100dvh] bg-transparent text-glass-primary">
      <SubrouteGlassHeader
        onBack={handleBack}
        backLabel={language === "es" ? "Mi Perfil" : "Profile"}
        backAriaLabel={language === "es" ? "Volver a Mi Perfil" : "Back to My Profile"}
        icon={<ShieldCheck className="w-4 h-4 text-emerald-400" />}
        title={language === "es" ? "Blindaje & Privacidad" : "Safety & Privacy"}
        subtitle={language === "es" ? "Karma, verificación y límites tácticos" : "Karma, identity and tactical boundaries"}
        bottomSlot={
          <div className="pt-1">
            <SegmentedTabGroup
              tabs={tabs}
              activeTab={activeTab}
              onChange={setActiveTab}
              ariaLabel="Secciones de Seguridad"
              testId="safety-tabs"
            />
          </div>
        }
      />

      {/* Contenido Principal */}
      <main className="flex-1 overflow-y-auto px-3.5 sm:px-6 py-4 space-y-4 custom-scrollbar pb-24 max-w-5xl w-full mx-auto">
        {activeTab === "karma_reputation" && <ReputationTab />}
        {activeTab === "boundaries_privacy" && <BoundariesTab />}
      </main>
    </div>
  );
}
