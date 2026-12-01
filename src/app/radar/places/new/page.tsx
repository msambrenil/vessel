"use client";

import React, { useCallback } from "react";
import { useRouter } from "@/lib/navigation/router";
import { MapPin } from "lucide-react";
import { ProposePlaceForm } from "@/components/radar/ProposePlaceForm";
import { useSettings } from "@/context/VesselContext";
import { BrutalistButton, EmptyState } from "@/components/ui";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import { pickLang } from "@/lib/i18n/translations";

export default function NewTacticalPlacePage() {
  const router = useRouter();
  const { featureFlags, language } = useSettings();

  const handleClose = useCallback(() => {
    safeStartViewTransition(() => {
      router.push("/radar");
    });
  }, [router]);

  if (!featureFlags?.nocheVivaEnabled) {
    return (
      <div className="w-full h-full min-h-[100dvh] flex items-center justify-center px-4 py-12 bg-glass-canvas text-glass-primary">
        <EmptyState
          icon={<MapPin className="w-6 h-6" aria-hidden="true" />}
          iconTone="violet"
          title={pickLang(
            language,
            "Lugares y Noche Viva desactivados",
            "Places & Nightlife disabled",
            "Locais e Vida Noturna desativados"
          )}
          description={pickLang(
            language,
            "Podrás proponer nuevos espacios cuando Noche Viva esté activa en tu ciudad.",
            "Proposing places is available when Nightlife is active in your city.",
            "Você poderá sugerir novos locais quando Vida Noturna estiver ativa na sua cidade."
          )}
          actions={
            <BrutalistButton variant="primary" size="md" onClick={handleClose}>
              {pickLang(
                language,
                "Volver al Radar",
                "Back to Radar",
                "Voltar ao Radar"
              )}
            </BrutalistButton>
          }
        />
      </div>
    );
  }

  return (
    <div className="w-full h-full min-h-[100dvh] flex flex-col bg-transparent text-glass-primary">
      <ProposePlaceForm embedded={true} onClose={handleClose} />
    </div>
  );
}
