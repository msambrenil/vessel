"use client";

import React from "react";
import { useRouter } from "@/lib/navigation/router";
import { Sliders } from "lucide-react";
import { SubrouteGlassHeader } from "@/components/ui";
import { AppSettingsSection } from "@/components/account/AppSettingsSection";
import { useSettings } from "@/context/VesselContext";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import { pickLang } from "@/lib/i18n/localize";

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
        backLabel={pickLang(language, "Mi Perfil", "Profile", "Perfil")}
        backAriaLabel={pickLang(
          language,
          "Volver a Mi Perfil",
          "Back to My Profile",
          "Voltar ao Perfil"
        )}
        closeAriaLabel={pickLang(
          language,
          "Cerrar Ajustes",
          "Close Settings",
          "Fechar Ajustes"
        )}
        icon={<Sliders className="w-4 h-4" />}
        title={pickLang(
          language,
          "Ajustes",
          "Settings",
          "Ajustes"
        )}
        subtitle={pickLang(
          language,
          "Apariencia, privacidad, sonido y cuenta",
          "Appearance, privacy, sound and account",
          "Aparência, privacidade, som e conta"
        )}
      />

      <main className="flex-1 px-3.5 sm:px-6 lg:px-8 py-4 space-y-4 vessel-pb-dock lg:pb-10 max-w-[2200px] w-full mx-auto">
        <AppSettingsSection />
      </main>
    </div>
  );
}
