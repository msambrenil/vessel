"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Sliders } from "lucide-react";
import { SubrouteGlassHeader } from "@/components/ui";
import { AppSettingsSection } from "@/components/account/AppSettingsSection";
import { useSettings } from "@/context/VesselContext";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";

export default function AccountSettingsPage() {
  const router = useRouter();
  const { language } = useSettings();

  const handleBack = () => {
    safeStartViewTransition(() => {
      router.push("/account");
    });
  };

  return (
    <div className="w-full flex-1 flex flex-col min-h-[100dvh] bg-transparent text-glass-primary">
      <SubrouteGlassHeader
        onBack={handleBack}
        backLabel={language === "es" ? "Mi Perfil" : "Profile"}
        backAriaLabel={language === "es" ? "Volver a Mi Perfil" : "Back to My Profile"}
        icon={<Sliders className="w-4 h-4" />}
        title={language === "es" ? "Ajustes del Sistema" : "App Settings"}
      />

      <main className="flex-1 overflow-y-auto px-3.5 sm:px-6 py-4 space-y-4 custom-scrollbar pb-24 max-w-5xl w-full mx-auto">
        <AppSettingsSection />
      </main>
    </div>
  );
}
