"use client";

import React, { useState } from "react";
import { useRouter } from "@/lib/navigation/router";
import {
  Eye,
  EyeOff,
  Navigation,
  Clock,
  HeartHandshake,
  Moon,
} from "lucide-react";
import { usePact, useSettings } from "@/context/VesselContext";
import { useLogisticsOptional } from "@/context/domains/LogisticsContext";
import { useRadarMatrixOptional } from "@/context/domains/RadarMatrixContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import { pickLang } from "@/lib/i18n/translations";
import {
  StealthButton,
  StealthBadge,
  HorizontalScrollRail,
} from "@/components/ui";

interface PactBannerHeaderProps {
  chatId: string;
  partnerId: string;
}

export const PactBannerHeader: React.FC<PactBannerHeaderProps> = ({
  chatId,
  partnerId,
}) => {
  const router = useRouter();
  const { getPactByChatId, closePactSheet, completePact } = usePact();
  const logistics = useLogisticsOptional();
  const radar = useRadarMatrixOptional();
  const { language } = useSettings();
  const [showPin, setShowPin] = useState(false);
  const [isFinishing, setIsFinishing] = useState(false);

  const pact = getPactByChatId(chatId);

  if (!pact || pact.status === "completed" || pact.status === "expired") {
    return null;
  }

  const isAccepted =
    pact.status === "accepted" || pact.status === "in_progress";

  const partnerProfile =
    radar?.profiles?.find((p) => p.id === partnerId) ||
    radar?.getProfileById?.(partnerId);

  const handleOpenEnRoute = () => {
    audioEngine.playSubBass(65, 0.2);
    logistics?.openEnRouteModal?.(partnerProfile);
    safeStartViewTransition(() => {
      router.push(`/chat/${partnerId}/en-route`);
    });
  };

  const exitLabels: Record<string, string> = {
    fast_encounter: pickLang(language, "Sin sobremesa", "Fast Exit", "Rápido e direto"),
    chill_cuddle: pickLang(language, "Ducha & charla", "Chill Cuddle", "Banho & papo"),
    sleepover: pickLang(language, "Pasar la noche", "Sleepover", "Passar a noite"),
  };

  const ExitIcon =
    pact.exitProtocol === "fast_encounter"
      ? Clock
      : pact.exitProtocol === "sleepover"
      ? Moon
      : HeartHandshake;

  const handleFinish = () => {
    audioEngine.playSubBass(50, 0.3);
    audioEngine.triggerTacticalPulse();
    completePact(
      pact.id,
      pickLang(
        language,
        "Encuentro concluido con respeto mutuo.",
        "Encounter concluded with mutual respect.",
        "Encontro encerrado com respeito mútuo."
      )
    );
    setIsFinishing(false);
  };

  return (
    <div
      data-testid="pact-banner-header"
      className="w-full px-3 py-2 liquid-glass-sheet border-0 shadow-card shrink-0 text-glass-primary z-10"
    >
      <HorizontalScrollRail className="items-center justify-between gap-2.5 text-xs">
        {/* Left: Status, Exit Protocol & Rendezvous PIN */}
        <div className="flex items-center gap-2 shrink-0">
          <StealthBadge
            variant={isAccepted ? "emerald" : "violet"}
            size="xs"
            pulse
          >
            {isAccepted
              ? pickLang(language, "Encuentro confirmado", "Encounter confirmed", "Encontro confirmado")
              : pickLang(language, "Encuentro pendiente", "Encounter pending", "Encontro pendente")}
          </StealthBadge>

          <span className="text-glass-muted text-xs" aria-hidden="true">
            ·
          </span>

          <span className="inline-flex items-center gap-1 text-xs font-sans font-semibold text-[var(--vessel-accent-ink)] truncate">
            <ExitIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{exitLabels[pact.exitProtocol] || pact.exitProtocol}</span>
          </span>

          {isAccepted && pact.rendezvousPin && (
            <>
              <span className="text-glass-muted text-xs" aria-hidden="true">
                ·
              </span>
              <StealthButton
                type="button"
                variant="subtle"
                size="compact"
                soundEffect="none"
                onClick={() => {
                  audioEngine.playSubBass(70, 0.1);
                  setShowPin(!showPin);
                }}
                className="px-2.5 py-0.5 min-h-[34px] rounded-full bg-emerald-500/14 hover:bg-emerald-500/22 text-[var(--vessel-sage-ink)] text-xs"
              >
                <span className="font-sans font-semibold">PIN:</span>
                <span className="font-sans font-bold tabular-nums tracking-[0.2em]">
                  {showPin ? pact.rendezvousPin : "••••"}
                </span>
                {showPin ? (
                  <EyeOff className="w-3.5 h-3.5 opacity-80" aria-hidden="true" />
                ) : (
                  <Eye className="w-3.5 h-3.5 opacity-80" aria-hidden="true" />
                )}
              </StealthButton>
            </>
          )}
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-1.5 shrink-0">
          {isFinishing ? (
            <div className="flex items-center gap-1.5 satin-well-input rounded-2xl p-1">
              <StealthButton
                type="button"
                variant="mint"
                size="compact"
                soundEffect="none"
                onClick={handleFinish}
                className="px-2.5 text-xs"
              >
                {pickLang(language, "Confirmar fin", "Finish", "Confirmar fim")}
              </StealthButton>
              <StealthButton
                type="button"
                variant="ghost"
                size="compact"
                soundEffect="none"
                onClick={() => setIsFinishing(false)}
                className="px-2 text-xs"
              >
                {pickLang(language, "Volver", "Back", "Voltar")}
              </StealthButton>
            </div>
          ) : (
            <>
              <StealthButton
                type="button"
                variant="subtle"
                size="compact"
                soundEffect="none"
                onClick={() => {
                  audioEngine.playSubBass(60, 0.2);
                  closePactSheet?.();
                  safeStartViewTransition(() => {
                    router.push(`/chat/${partnerId}/pact`);
                  });
                }}
                className="bg-electricViolet/15 hover:bg-electricViolet/24 text-[var(--vessel-accent-ink)]"
              >
                {isAccepted
                  ? pickLang(language, "Ver pacto", "View pact", "Ver pacto")
                  : pickLang(language, "Revisar", "Review", "Revisar")}
              </StealthButton>

              {isAccepted && (
                <>
                  <StealthButton
                    type="button"
                    variant="subtle"
                    size="compact"
                    soundEffect="none"
                    onClick={handleOpenEnRoute}
                    className="bg-emerald-500/14 hover:bg-emerald-500/22 text-[var(--vessel-sage-ink)]"
                    title={pickLang(
                      language,
                      "Compartir ruta segura o estimar llegada",
                      "Share safe route or estimate arrival",
                      "Compartilhar rota segura ou tempo estimado"
                    )}
                  >
                    <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{pickLang(language, "En camino", "En route", "A caminho")}</span>
                  </StealthButton>

                  <StealthButton
                    type="button"
                    variant="ghost"
                    size="compact"
                    soundEffect="none"
                    onClick={() => setIsFinishing(true)}
                    className="text-glass-muted hover:text-bloodNeon"
                  >
                    {pickLang(language, "Terminar", "End", "Encerrar")}
                  </StealthButton>
                </>
              )}
            </>
          )}
        </div>
      </HorizontalScrollRail>
    </div>
  );
};
