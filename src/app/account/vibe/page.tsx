"use client";

import React from "react";
import { useRouter } from "@/lib/navigation/router";
import { Zap } from "lucide-react";
import { SubrouteGlassHeader } from "@/components/ui";
import { BioTab } from "@/components/account/tabs/BioTab";
import { LogisticsTab } from "@/components/account/tabs/LogisticsTab";
import { useSettings } from "@/context/VesselContext";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import { pickLang } from "@/lib/i18n/translations";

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
        backLabel={pickLang(language, "Mi Perfil", "Profile", "Perfil")}
        backAriaLabel={pickLang(
          language,
          "Volver a Mi Perfil",
          "Back to My Profile",
          "Voltar ao Perfil"
        )}
        closeAriaLabel={pickLang(
          language,
          "Cerrar Mi Ficha",
          "Close Profile Card",
          "Fechar Minha Ficha"
        )}
        icon={<Zap className="w-4 h-4 text-electricViolet-glow" />}
        title={pickLang(
          language,
          "Mi Ficha & Lugar",
          "Profile & Hosting",
          "Minha Ficha & Local"
        )}
        subtitle={pickLang(
          language,
          "Rol, físico, descripción, lugar y protocolo de salida",
          "Role, body, bio, hosting and exit protocol",
          "Papel, físico, bio, local e combinado de saída"
        )}
      />

      {/* Contenido Principal — 1 columna mobile, 2 columnas paralelas en desktop */}
      <main className="flex-1 overflow-y-auto px-3.5 sm:px-6 lg:px-8 py-4 custom-scrollbar pb-24 w-full max-w-[2200px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <section className="lg:col-span-7 min-w-0">
            <BioTab />
          </section>
          <section className="lg:col-span-5 min-w-0 lg:sticky lg:top-20">
            <LogisticsTab />
          </section>
        </div>
      </main>
    </div>
  );
}
