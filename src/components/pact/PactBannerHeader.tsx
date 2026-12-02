"use client";

import React, { useState } from "react";
import { useRouter } from "@/lib/navigation/router";
import {
  Navigation,
  Clock,
  HeartHandshake,
  Moon,
  Lock,
  CheckCircle2,
  X,
} from "lucide-react";
import { usePact, useSettings, useAuth } from "@/context/VesselContext";
import { useLogisticsOptional } from "@/context/domains/LogisticsContext";
import { useRadarMatrixOptional } from "@/context/domains/RadarMatrixContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import { pickLang } from "@/lib/i18n/localize";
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
  const { currentUserUid } = useAuth();
  const {
    getPactByChatId,
    closePactSheet,
    confirmPact,
    revealPrivateAddress,
    completePact,
    cancelPact,
  } = usePact();
  const logistics = useLogisticsOptional();
  const radar = useRadarMatrixOptional();
  const { language } = useSettings();
  const [isFinishing, setIsFinishing] = useState(false);

  const pact = getPactByChatId(partnerId || chatId);

  if (
    !pact ||
    pact.status === "completed" ||
    pact.status === "cancelled" ||
    pact.status === "expired"
  ) {
    return null;
  }

  const currentUserId = currentUserUid || "my_profile_user";
  const isProposed = pact.status === "proposed" || pact.status === "draft";
  const isConfirmed =
    pact.status === "confirmed" ||
    pact.status === "accepted" ||
    pact.status === "in_progress";
  const isProposer = Boolean(
    pact.proposerUid ? pact.proposerUid === currentUserId : pact.partyA?.userId === currentUserId
  );
  const isHost = Boolean(
    pact.hostLocation?.hostUserId === currentUserId || pact.placeType === "host_me"
  );
  const hasPrivateAddr = Boolean(
    (pact.privateAddress || pact.hostLocation?.addressPhase2)?.trim()
  );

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
    fast_encounter: pickLang(language, "Directo", "Direct", "Direto"),
    chill_cuddle: pickLang(language, "Tranquilo / charla", "Chill & chat", "De boa / papo"),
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
        "Encuentro concretado con respeto mutuo.",
        "Encounter completed with mutual respect.",
        "Encontro concluído com respeito mútuo."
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
        <div className="flex items-center gap-2 shrink-0">
          <StealthBadge
            variant={isConfirmed ? "emerald" : "amber"}
            size="xs"
            pulse
          >
            {isConfirmed
              ? pickLang(language, "Encuentro confirmado", "Meetup confirmed", "Encontro confirmado")
              : isProposer
              ? pickLang(language, "Propuesta enviada", "Proposal sent", "Proposta enviada")
              : pickLang(language, "Te propusieron encuentro", "Meetup proposed", "Proposta recebida")}
          </StealthBadge>

          {pact.whenLabel && (
            <>
              <span className="text-glass-muted text-xs" aria-hidden="true">
                ·
              </span>
              <span className="text-xs font-sans font-semibold text-glass-primary">
                {pact.whenLabel}
              </span>
            </>
          )}

          <span className="text-glass-muted text-xs" aria-hidden="true">
            ·
          </span>

          <span className="inline-flex items-center gap-1 text-xs font-sans font-semibold text-[var(--vessel-accent-ink)] truncate">
            <ExitIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{exitLabels[pact.exitProtocol] || pact.exitProtocol}</span>
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {isProposed && !isProposer ? (
            <>
              <StealthButton
                type="button"
                variant="primary"
                size="compact"
                onClick={() => {
                  audioEngine.playSuccess();
                  confirmPact(pact.id);
                }}
              >
                {pickLang(language, "Aceptar", "Accept", "Aceitar")}
              </StealthButton>
              <StealthButton
                type="button"
                variant="ghost"
                size="compact"
                onClick={() => cancelPact(pact.id)}
                className="text-glass-muted hover:text-bloodNeon"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{pickLang(language, "Rechazar", "Decline", "Recusar")}</span>
              </StealthButton>
            </>
          ) : isFinishing ? (
            <div className="flex items-center gap-1.5 satin-well-input rounded-2xl p-1">
              <StealthButton
                type="button"
                variant="mint"
                size="compact"
                soundEffect="none"
                onClick={handleFinish}
                className="px-2.5 text-xs"
              >
                {pickLang(language, "Sí, ya nos vimos", "Yes, we met", "Sim, já nos vimos")}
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
                {isConfirmed
                  ? pickLang(language, "Editar", "Edit", "Editar")
                  : pickLang(language, "Revisar", "Review", "Revisar")}
              </StealthButton>

              {isConfirmed && (
                <>
                  {isHost && hasPrivateAddr && !pact.isPrivateAddressRevealed && (
                    <StealthButton
                      type="button"
                      variant="mint"
                      size="compact"
                      onClick={() => revealPrivateAddress(pact.id)}
                      className="text-xs"
                    >
                      <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{pickLang(language, "Revelar dir.", "Reveal addr.", "Revelar end.")}</span>
                    </StealthButton>
                  )}

                  <StealthButton
                    type="button"
                    variant="subtle"
                    size="compact"
                    soundEffect="none"
                    onClick={handleOpenEnRoute}
                    className="bg-emerald-500/14 hover:bg-emerald-500/22 text-[var(--vessel-sage-ink)]"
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
                    className="text-[var(--vessel-sage-ink)] hover:bg-emerald-500/14"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{pickLang(language, "Ya nos vimos", "We met", "Já nos vimos")}</span>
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
