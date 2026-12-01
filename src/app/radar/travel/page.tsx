"use client";

import React, { useCallback } from "react";
import { Plane } from "lucide-react";
import { useRouter } from "@/lib/navigation/router";
import { useSettings } from "@/context/VesselContext";
import { TravelModeModal } from "@/components/radar/TravelModeModal";
import { AlertBanner, BrutalistButton, SubrouteGlassHeader } from "@/components/ui";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import { pickLang } from "@/lib/i18n/localize";

export default function RadarTravelPage() {
  const router = useRouter();
  const settings = useSettings();
  const language = settings?.language ?? "es";
  const travelModeEnabled = settings?.featureFlags?.travelModeEnabled !== false;

  const handleClose = useCallback(() => {
    safeStartViewTransition(() => {
      router.push("/radar");
    });
  }, [router]);

  if (!travelModeEnabled) {
    return (
      <div className="w-full h-full min-h-[100dvh] flex flex-col bg-glass-canvas text-glass-primary">
        <SubrouteGlassHeader
          title={pickLang(language, "Modo Viajero", "Travel Mode", "Modo Viajante")}
          subtitle={pickLang(
            language,
            "Módulo administrado desde Consola",
            "Managed from Admin Console",
            "Gerenciado pelo Painel"
          )}
          onBack={handleClose}
          maxWidthClassName="max-w-[2200px]"
        />
        <div className="w-full max-w-[2200px] mx-auto px-4 py-6">
          <AlertBanner
            tone="warning"
            testId="travel-mode-disabled-banner"
            icon={<Plane className="w-4 h-4" aria-hidden="true" />}
            title={pickLang(
              language,
              "Modo Viajero pausado temporalmente",
              "Travel Mode temporarily paused",
              "Modo Viajante pausado temporariamente"
            )}
            description={pickLang(
              language,
              "Esta función se activa progresivamente según la densidad de usuarios por ciudad.",
              "This feature rolls out progressively based on active density per city.",
              "Este recurso é ativado conforme a densidade ativa por cidade."
            )}
            actions={
              <BrutalistButton
                type="button"
                variant="primary"
                size="compact"
                onClick={handleClose}
              >
                {pickLang(language, "Volver al Radar", "Back to Radar", "Voltar ao Radar")}
              </BrutalistButton>
            }
          />
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full min-h-[100dvh] flex flex-col bg-glass-canvas text-glass-primary">
      <TravelModeModal embedded={true} onClose={handleClose} />
    </div>
  );
}
