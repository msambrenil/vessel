"use client";

import React, { useCallback } from "react";
import { useRouter } from "@/lib/navigation/router";
import { ExternalLink, HeartPulse } from "lucide-react";
import { useAuth, useDiary, useSettings } from "@/context/VesselContext";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import { BrutalistButton, SubrouteGlassHeader } from "@/components/ui";
import { DiaryHealthSection } from "@/components/diary/DiaryHealthSection";
import { EmergencyLinesCard } from "@/components/safety/EmergencyLinesCard";
import { pickLang } from "@/lib/i18n/translations";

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
          "Salud Sexual y Emergencias",
          "Sexual Health & Emergency",
          "Saúde Sexual e Emergências"
        )}
        subtitle={pickLang(
          language,
          "Doxy-PEP, control PrEP, aviso anónimo ETS y líneas de asistencia",
          "Doxy-PEP, PrEP tracking, anonymous STI alerts, and emergency lines",
          "Doxy-PEP, controle PrEP, aviso anônimo de IST e linhas de apoio"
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

      <main className="flex-1 overflow-y-auto p-4 lg:px-8 space-y-5 max-w-[1280px] mx-auto w-full custom-scrollbar vessel-pb-dock">
        {/* 1. Salud Preventiva: Doxy-PEP (72h), Calendario PrEP (90 días) y Aviso Anónimo ETS */}
        <DiaryHealthSection
          diaryEntries={diaryEntries}
          doxyPepTrackers={doxyPepTrackers}
          addDoxyPepTracker={addDoxyPepTracker}
          toggleHealthReminderResolved={toggleHealthReminderResolved}
          openItsExposureModal={handleOpenExposure}
          myProfile={myProfile}
          defaultGuidelinesOpen
          language={language}
          t={t}
        />

        {/* 2. Líneas Oficiales de Emergencia y Salud Sexual */}
        <EmergencyLinesCard language={language} />
      </main>
    </div>
  );
}
