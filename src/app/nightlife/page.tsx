"use client";

import React from "react";
import { lazyComponent } from "@/lib/ui/lazyComponent";
import { useRouter } from "@/lib/navigation/router";
import { Sparkles } from "lucide-react";
import { useSettings } from "@/context/VesselContext";
import { NightlifeSkeleton } from "@/components/nightlife/NightlifeSkeleton";
import { BrutalistButton, EmptyState } from "@/components/ui";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import { pickLang } from "@/lib/i18n/translations";

const NightlifeView = lazyComponent(
  () => import("@/components/nightlife/NightlifeView").then((m) => ({ default: m.NightlifeView })),
  NightlifeSkeleton
);

export default function NightlifePage() {
  const router = useRouter();
  const { featureFlags, language } = useSettings();

  if (!featureFlags?.nocheVivaEnabled) {
    return (
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <EmptyState
          icon={<Sparkles className="w-7 h-7" aria-hidden="true" />}
          iconTone="violet"
          title={pickLang(
            language,
            "Noche Viva estará disponible pronto",
            "Nightlife coming soon",
            "Vida Noturna em breve"
          )}
          description={pickLang(
            language,
            "Este módulo se habilita por ciudad desde administración cuando hay densidad barrial activa.",
            "This module is enabled by city from admin once neighborhood density is active.",
            "Este módulo é ativado por cidade quando há movimento suficiente na região."
          )}
          className="w-full max-w-md"
          actions={
            <BrutalistButton
              variant="primary"
              size="md"
              onClick={() =>
                safeStartViewTransition(() => {
                  router.push("/radar");
                })
              }
              className="min-h-[44px]"
            >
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

  return <NightlifeView />;
}
