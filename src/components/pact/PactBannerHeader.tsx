"use client";

import React, { useState } from "react";
import { Eye, EyeOff, Navigation } from "lucide-react";
import {
  usePact,
  useSettings,
  useCircleOptional,
} from "@/context/VesselContext";
import { useLogisticsOptional } from "@/context/domains/LogisticsContext";
import { useRadarMatrixOptional } from "@/context/domains/RadarMatrixContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { StealthButton, StealthBadge } from "@/components/ui";

interface PactBannerHeaderProps {
  chatId: string;
  partnerId: string;
}

export const PactBannerHeader: React.FC<PactBannerHeaderProps> = ({
  chatId,
  partnerId,
}) => {
  const { getPactByChatId, openPactSheet, completePact } = usePact();
  const circleCtx = useCircleOptional();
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
  };

  const exitLabels: Record<string, string> = {
    fast_encounter: language === "es" ? "⏱️ Sin sobremesa" : "⏱️ Fast Exit",
    chill_cuddle: language === "es" ? "🫂 Ducha & charla" : "🫂 Chill Cuddle",
    sleepover: language === "es" ? "🌙 Pasar la noche" : "🌙 Sleepover",
  };

  const handleFinish = () => {
    audioEngine.playSubBass(50, 0.3);
    audioEngine.triggerTacticalPulse();
    completePact(pact.id, "Encuentro concluido con respeto mutuo.");
    setIsFinishing(false);
  };

  return (
    <div
      data-testid="pact-banner-header"
      className="w-full px-3 py-1.5 liquid-glass-sheet border-y border-glass-edge flex items-center justify-between gap-2.5 text-xs z-10 shadow-card shrink-0 text-glass-primary overflow-x-auto no-scrollbar"
    >
      {/* Left: Status, Exit Protocol & Rendezvous PIN */}
      <div className="flex items-center gap-2 shrink-0">
        <StealthBadge
          variant={isAccepted ? "emerald" : "violet"}
          size="xs"
          pulse
        >
          {isAccepted
            ? language === "es"
              ? "PACTO ACTIVO"
              : "PACT ACTIVE"
            : language === "es"
            ? "PACTO PROPUESTO"
            : "PACT PROPOSED"}
        </StealthBadge>

        <span className="text-neutral-500 text-[10px]" aria-hidden="true">
          •
        </span>

        {/* Agreed Exit Protocol */}
        <span className="text-xs font-sans font-medium text-electricViolet-glow truncate">
          {exitLabels[pact.exitProtocol] || pact.exitProtocol}
        </span>

        {/* Rendezvous 4-digit PIN */}
        {isAccepted && pact.rendezvousPin && (
          <>
            <span className="text-neutral-500 text-[10px]" aria-hidden="true">
              •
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
              className="px-2 py-0.5 min-h-[32px] rounded-full bg-mintNeon/15 hover:bg-mintNeon/25 text-emerald-300 text-[11px]"
            >
              <span className="font-sans font-semibold">PIN:</span>
              <span className="font-mono font-bold tracking-widest">
                {showPin ? pact.rendezvousPin : "••••"}
              </span>
              {showPin ? (
                <EyeOff className="w-3 h-3 opacity-70" aria-hidden="true" />
              ) : (
                <Eye className="w-3 h-3 opacity-70" aria-hidden="true" />
              )}
            </StealthButton>
          </>
        )}
      </div>

      {/* Right: Tactical Actions */}
      <div className="flex items-center gap-1.5 shrink-0">
        {isFinishing ? (
          <div className="flex items-center gap-1 bg-obsidian-card border-0 rounded-[14px] p-1">
            <StealthButton
              type="button"
              variant="mint"
              size="compact"
              soundEffect="none"
              onClick={handleFinish}
              className="px-2.5 py-1 text-[11px]"
            >
              Confirmar fin
            </StealthButton>
            <StealthButton
              type="button"
              variant="ghost"
              size="compact"
              soundEffect="none"
              onClick={() => setIsFinishing(false)}
              className="px-2 py-1 text-[11px]"
            >
              Volver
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
                openPactSheet(chatId, partnerId);
              }}
              className="bg-electricViolet/20 hover:bg-electricViolet/30 text-electricViolet-glow"
            >
              {isAccepted ? "Ver pacto" : "Revisar"}
            </StealthButton>

            {isAccepted && (
              <>
                <StealthButton
                  type="button"
                  variant="subtle"
                  size="compact"
                  soundEffect="none"
                  onClick={handleOpenEnRoute}
                  className="bg-mintNeon/20 hover:bg-mintNeon/30 text-emerald-300"
                  title={
                    language === "es"
                      ? "Compartir ruta segura o estimar llegada"
                      : "Share safe route or estimate arrival"
                  }
                >
                  <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{language === "es" ? "En camino" : "En route"}</span>
                </StealthButton>

                <StealthButton
                  type="button"
                  variant="ghost"
                  size="compact"
                  soundEffect="none"
                  onClick={() => setIsFinishing(true)}
                  className="text-neutral-400 hover:text-bloodNeon"
                >
                  Terminar
                </StealthButton>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
};
