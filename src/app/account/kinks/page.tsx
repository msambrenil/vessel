"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Flame } from "lucide-react";
import { SubrouteGlassHeader } from "@/components/ui";
import { KinksTab } from "@/components/account/tabs/KinksTab";
import { useSettings } from "@/context/VesselContext";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";

export default function AccountKinksPage() {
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
        icon={<Flame className="w-4 h-4 text-bloodNeon" />}
        title={language === "es" ? "Morbos & Fetiches Mutuos" : "Kinks & Desires"}
        subtitle={language === "es" ? "Matriz ciega de afinidad sin exposición previa" : "Blind affinity matrix without prior exposure"}
      />

      {/* Contenido Principal */}
      <main className="flex-1 overflow-y-auto px-3.5 sm:px-6 py-4 space-y-4 custom-scrollbar pb-24 max-w-5xl w-full mx-auto">
        <KinksTab />
      </main>
    </div>
  );
}
