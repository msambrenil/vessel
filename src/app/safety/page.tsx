"use client";

import React, { useCallback } from "react";
import { useRouter } from "@/lib/navigation/router";
import { ExternalLink, HeartPulse } from "lucide-react";
import { useAuth, useDiary, useSettings } from "@/context/VesselContext";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import { BrutalistButton, SubrouteGlassHeader } from "@/components/ui";
import { DiaryHealthSection } from "@/components/diary/DiaryHealthSection";
import { pickLang } from "@/lib/i18n/localize";

export default function SafetyPage() {
  const router = useRouter();
  const { language, t } = useSettings();
  const { myProfile } = useAuth();
  const {
    diaryEntries,
    doxyPepTrackers,
    addDoxyPepTracker,
    toggleHealthReminderResolved,
  } = useDiary();

  const handleBack = useCallback(() => {
    safeStartViewTransition(() => {
      if (typeof window !== "undefined" && window.history.length > 1) {
        router.back();
      } else {
        router.push("/account/security");
      }
    });
  }, [router]);

  const handlePanicExit = useCallback(() => {
    window.location.replace("https://www.google.com");
  }, []);

  const handleOpenExposure = useCallback(() => {
    safeStartViewTransition(() => {
      router.push("/diary/exposure");
    });
  }, [router]);

  return (
    <div className="w-full min-h-[100dvh] bg-transparent text-glass-primary flex flex-col font-sans">
      <SubrouteGlassHeader
        title={pickLang(
          language,
          "Salud Sexual y Prevención",
          "Sexual Health & Prevention",
          "Saúde Sexual e Prevenção"
        )}
        subtitle={pickLang(
          language,
          "Doxy-PEP, control PrEP y aviso anónimo ETS",
          "Doxy-PEP, PrEP tracking, and anonymous STI alerts",
          "Doxy-PEP, controle PrEP e aviso anônimo de IST"
        )}
        onBack={handleBack}
        backLabel={pickLang(language, "Seguridad", "Security", "Segurança")}
        backAriaLabel={pickLang(
          language,
          "Volver a Seguridad",
          "Back to Security",
          "Voltar para Segurança"
        )}
        closeAriaLabel={pickLang(
          language,
          "Cerrar Salud Sexual",
          "Close Sexual Health",
          "Fechar Saúde Sexual"
        )}
        icon={<HeartPulse className="w-4 h-4 text-[var(--vessel-sage-ink)]" />}
        rightAction={
          <BrutalistButton
            variant="danger"
            size="compact"
            onClick={handlePanicExit}
            className="!bg-bloodNeon/15 hover:!bg-bloodNeon/25 !text-bloodNeon text-xs font-semibold flex items-center gap-1.5 rounded-full border-0 min-h-[44px]"
            title={pickLang(
              language,
              "Salida rápida de emergencia",
              "Quick emergency exit",
              "Saída rápida de emergência"
            )}
          >
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">
              {pickLang(
                language,
                "Salida Rápida",
                "Panic Exit",
                "Saída Rápida"
              )}
            </span>
          </BrutalistButton>
        }
      />

      <main className="flex-1 px-3.5 sm:px-6 lg:px-8 py-4 space-y-5 max-w-[2200px] mx-auto w-full vessel-pb-dock lg:pb-10">
        {/* 1. Salud Preventiva: Doxy-PEP (72h), Calendario PrEP (90 días) y Aviso Anónimo ETS */}
        <DiaryHealthSection
          diaryEntries={diaryEntries}
          doxyPepTrackers={doxyPepTrackers}
          addDoxyPepTracker={addDoxyPepTracker}
          toggleHealthReminderResolved={toggleHealthReminderResolved}
          openItsExposureModal={handleOpenExposure}
          myProfile={myProfile}
          language={language}
          t={t}
        />
      </main>
    </div>
  );
}
