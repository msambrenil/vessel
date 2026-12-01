"use client";

import React from "react";
import { useRouter } from "@/lib/navigation/router";
import { MessageSquareHeart } from "lucide-react";
import { SubrouteGlassHeader } from "@/components/ui";
import { PendingTestimonialsManager } from "@/components/account/PendingTestimonialsManager";
import { useSettings } from "@/context/VesselContext";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import { pickLang } from "@/lib/i18n/translations";

export default function AccountTestimonialsPage() {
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
          "Cerrar Testimonios",
          "Close Testimonials",
          "Fechar Depoimentos"
        )}
        icon={<MessageSquareHeart className="w-4 h-4 text-electricViolet" />}
        title={pickLang(
          language,
          "Testimonios recibidos",
          "Received Testimonials",
          "Depoimentos recebidos"
        )}
        subtitle={pickLang(
          language,
          "Doble consentimiento · Vos elegís qué se muestra en tu perfil",
          "Double consent · You choose what appears on your profile",
          "Duplo consentimento · Você escolhe o que aparece no perfil"
        )}
      />

      <main className="flex-1 overflow-y-auto px-3.5 sm:px-6 lg:px-8 py-4 space-y-4 custom-scrollbar pb-24 max-w-[1600px] w-full mx-auto">
        <PendingTestimonialsManager />
      </main>
    </div>
  );
}
