"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Zap } from "lucide-react";
import { SubrouteGlassHeader } from "@/components/ui";
import { BioTab } from "@/components/account/tabs/BioTab";
import { useSettings } from "@/context/VesselContext";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";

export default function AccountVibePage() {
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
        icon={<Zap className="w-4 h-4 text-electricViolet-glow" />}
        title={language === "es" ? "La Onda, Rol & Físico" : "Vibe, Role & Body"}
        subtitle={language === "es" ? "Identidad corporal y posicionamiento táctico" : "Body identity and tactical role"}
      />

      {/* Contenido Principal */}
      <main className="flex-1 overflow-y-auto px-3.5 sm:px-6 py-4 space-y-4 custom-scrollbar pb-24 max-w-5xl w-full mx-auto">
        <BioTab />
      </main>
    </div>
  );
}
