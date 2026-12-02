"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Flame,
  Zap,
  MessageSquare,
  CalendarPlus,
  Clock,
  Home,
  Car,
  ShieldCheck,
  HeartHandshake,
  Moon,
  X,
  Sparkles,
} from "lucide-react";
import { ExitProtocol, SupportedLanguage, VesselProfile } from "@/types/vessel";
import { VerificationBadge } from "@/components/auth/VerificationBadge";
import { getRoleDisplayLabel } from "@/data/roleActionCatalog";
import {
  formatRelativePulseTime,
  hasHostingCapability,
} from "@/lib/calendar/dateLocale";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  getAvailableNowRemainingMinutes,
  isProfileAvailableNow,
} from "@/lib/presence/availability";
import { BrutalistButton, TacticalBadge, StealthCard, ResponsiveImage } from "@/components/ui";
import { resolveProfilePhotoCandidates } from "@/lib/images/avatarFallback";
import { pickLang } from "@/lib/i18n/localize";
import type { TranslationType } from "@/lib/i18n/types";

export interface PulseCardProps {
  profile: VesselProfile;
  mode: "mutual" | "received" | "sent";
  timestamp?: string;
  isRead?: boolean;
  isMutual: boolean;
  isReencounter?: boolean;
  reencounterNote?: string;
  isPriority?: boolean;
  pulseNote?: string;
  pulseId?: string;
  language: SupportedLanguage;
  t: TranslationType;
  formatDist: (meters: number) => string;
  onSelectProfile: (profile: VesselProfile) => void;
  onReturnPulse?: (profileId: string) => void;
  onOpenChat: (profileId: string) => void;
  onScheduleEncounter: (profileId: string) => void;
  onDismissPulse?: (pulseId: string) => void;
}

export const PulseCard: React.FC<PulseCardProps> = ({
  profile,
  mode,
  timestamp,
  isRead = true,
  isMutual,
  isReencounter = false,
  reencounterNote,
  isPriority = false,
  pulseNote,
  pulseId,
  language,
  t,
  formatDist,
  onSelectProfile,
  onReturnPulse,
  onOpenChat,
  onScheduleEncounter,
  onDismissPulse,
}) => {
  const [localReturned, setLocalReturned] = useState(false);

  const candidateImageUrls = useMemo(
    () =>
      resolveProfilePhotoCandidates(
        [profile.avatarUrl, ...(profile.galleryUrls || [])],
        undefined,
        { resizeUnsplashWidth: 400 }
      ),
    [profile.avatarUrl, profile.galleryUrls]
  );

  const candidateKey = candidateImageUrls.join("|");
  const [candidateIndex, setCandidateIndex] = useState(0);

  useEffect(() => {
    setCandidateIndex(0);
  }, [candidateKey]);

  const activePhotoUrl = candidateImageUrls[candidateIndex] ?? "";
  const initials = (profile.codename || "??").trim().slice(0, 2).toUpperCase();

  const isImmediateHost = hasHostingCapability(profile.mobility);
  const relativeTime = formatRelativePulseTime(timestamp, language);
  const isEffectivelyMutual = isMutual || localReturned;

  const handleReturnPulseInPlace = () => {
    audioEngine.playSubBass(60);
    setLocalReturned(true);
    onReturnPulse?.(profile.id);
  };

  const renderExitProtocolBadge = (protocol: ExitProtocol | undefined) => {
    if (!protocol) return null;
    const isFast = protocol === "fast_encounter";
    const isCuddle = protocol === "chill_cuddle";
    const ProtocolIcon = isFast ? Clock : isCuddle ? HeartHandshake : Moon;
    const label = isFast
      ? pickLang(language, "Express", "Fast Exit", "Express")
      : isCuddle
      ? pickLang(language, "Tranqui", "Cuddle", "De boa")
      : pickLang(language, "Pasar noche", "Sleepover", "Passar a noite");

    return (
      <TacticalBadge
        variant="purple"
        size="xs"
        icon={<ProtocolIcon className="w-3 h-3" />}
      >
        {label}
      </TacticalBadge>
    );
  };

  const ringClass =
    !isRead && mode !== "sent"
      ? "ring-1 ring-inset ring-electricViolet/45 bg-electricViolet/[0.05]"
      : isEffectivelyMutual
      ? "ring-1 ring-inset ring-emerald-500/35 bg-emerald-500/[0.04]"
      : "";

  return (
    <StealthCard
      as="article"
      tone="card"
      padding="sm"
      radius="lg"
      elevated={false}
      className={`relative select-none text-glass-primary ${ringClass}`}
    >
      <div className="flex items-start gap-3 min-w-0">
        {/* Column 1: Photo trigger (Cinema isolation preserves photo overlay readability) */}
        <button
          type="button"
          data-cinema-surface="true"
          onClick={() => {
            audioEngine.playPulse();
            onSelectProfile(profile);
          }}
          className={`relative w-20 h-20 sm:w-24 sm:h-24 aspect-square rounded-2xl overflow-hidden shrink-0 cursor-pointer group shadow-card transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary border-0 p-0 ${
            isEffectivelyMutual
              ? "ring-2 ring-emerald-500/50"
              : !isRead && mode !== "sent"
              ? "ring-2 ring-electricViolet/55"
              : ""
          }`}
          aria-label={`${t.pulses?.viewProfile || "Ver perfil"}: ${profile.codename}`}
        >
          {activePhotoUrl ? (
            <ResponsiveImage
              src={activePhotoUrl}
              alt={profile.codename}
              referrerPolicy="no-referrer"
              onError={() => setCandidateIndex((prev) => prev + 1)}
              className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 ${
                profile.isFogMode ? "blur-[5px] scale-105" : ""
              }`}
            />
          ) : (
            <div
              data-testid="pulse-card-avatar-fallback"
              aria-hidden="true"
              className="w-full h-full flex items-center justify-center bg-gradient-to-b from-[#2C2520] via-[#211C18] to-[#171311] text-[#F79480] font-sans font-bold text-lg tracking-[-0.02em]"
            >
              {initials}
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent pointer-events-none" />

          {isEffectivelyMutual ? (
            <TacticalBadge
              variant="emerald"
              size="xs"
              glass
              icon={<Flame className="w-2.5 h-2.5 fill-current" />}
              className="absolute bottom-1.5 right-1.5 !bg-emerald-950/90 !text-emerald-300"
            >
              {pickLang(language, "Onda", "Match", "Sintonia")}
            </TacticalBadge>
          ) : !isRead && mode !== "sent" ? (
            <TacticalBadge
              variant="danger"
              size="xs"
              pulse
              className="absolute top-1.5 left-1.5"
            >
              {pickLang(language, "Nuevo", "New", "Novo")}
            </TacticalBadge>
          ) : null}
        </button>

        {/* Column 2: Scannable Identity + Context + Actions */}
        <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
          {/* Row 1: Codename, Age, Verification, Distance & Time */}
          <div className="flex items-center justify-between gap-2 min-w-0">
            <div className="flex items-center gap-1.5 min-w-0">
              <button
                type="button"
                onClick={() => {
                  audioEngine.playPulse();
                  onSelectProfile(profile);
                }}
                className="text-sm font-sans font-bold text-glass-primary hover:text-[var(--vessel-accent-ink)] transition-colors truncate text-left cursor-pointer focus-visible:outline-none focus-visible:underline border-0 bg-transparent p-0"
              >
                {profile.codename}
              </button>
              {profile.showAge && (
                <span className="text-xs text-glass-muted font-sans tabular-nums shrink-0">
                  · {profile.age}
                </span>
              )}
              {profile.verification?.isVerified && (
                <VerificationBadge
                  verification={profile.verification}
                  size="xs"
                />
              )}
            </div>

            <div className="flex items-center gap-1.5 text-[11px] font-sans tabular-nums shrink-0 text-glass-muted">
              <span className="text-[var(--vessel-accent-ink)] font-semibold">
                {profile.discretizedDistance?.displayLabel ||
                  formatDist(profile.distanceMeters)}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
                {relativeTime}
              </span>
            </div>
          </div>

          {/* Row 2: Key Tactical Badges */}
          <div className="flex flex-wrap items-center gap-1.5">
            {isPriority && (
              <TacticalBadge
                variant="amber"
                size="xs"
                icon={<Sparkles className="w-2.5 h-2.5" />}
              >
                {pickLang(language, "Prioritario", "Priority", "Prioritário")}
              </TacticalBadge>
            )}
            <TacticalBadge variant="neutral" size="xs">
              {getRoleDisplayLabel(profile.role, language)}
            </TacticalBadge>

            <TacticalBadge
              variant={isImmediateHost ? "emerald" : "cyan"}
              size="xs"
              icon={
                isImmediateHost ? (
                  <Home className="w-3 h-3" />
                ) : (
                  <Car className="w-3 h-3" />
                )
              }
            >
              {isImmediateHost
                ? pickLang(language, "Tiene lugar", "Has place", "Tem local")
                : pickLang(language, "Se mueve", "Can travel", "Se desloca")}
            </TacticalBadge>

            {profile.healthStatus?.prep && (
              <TacticalBadge
                variant="emerald"
                size="xs"
                icon={<ShieldCheck className="w-3 h-3" />}
              >
                {pickLang(language, "PrEP Activa", "On PrEP", "PrEP Ativa")}
              </TacticalBadge>
            )}

            {isProfileAvailableNow(profile) && (
              <TacticalBadge
                variant="violet"
                size="xs"
                pulse
                icon={<Zap className="w-3 h-3 fill-current" />}
              >
                {pickLang(language, "Ya", "Now", "Agora")} (
                {getAvailableNowRemainingMinutes(profile) || 45} min)
              </TacticalBadge>
            )}

            {isReencounter && (
              <TacticalBadge
                variant="amber"
                size="xs"
                icon={<Sparkles className="w-3 h-3" />}
              >
                {reencounterNote ||
                  t.pulses?.reencounterBadge ||
                  "Te vi en la pista"}
              </TacticalBadge>
            )}

            {renderExitProtocolBadge(profile.exitProtocol)}
          </div>

          {pulseNote && (
            <p className="text-[11px] font-sans text-glass-secondary italic line-clamp-1">
              “{pulseNote}”
            </p>
          )}

          {/* Mutual notice or review status */}
          {isEffectivelyMutual && (
            <div className="flex items-center gap-1.5 text-xs font-sans text-[var(--vessel-sage-ink)] font-semibold truncate">
              <Flame
                className="w-3.5 h-3.5 shrink-0 fill-current"
                aria-hidden="true"
              />
              <span className="truncate">
                {t.pulses?.mutualSuccessNotice ||
                  "¡Pegaron onda! Chat libre desbloqueado"}
              </span>
            </div>
          )}

          {mode === "received" && !isEffectivelyMutual && (
            <div
              data-testid="pulse-sintonia-review"
              className="flex items-center justify-between gap-2 text-[11px] font-sans text-glass-muted pt-0.5"
            >
              <span className="text-[var(--vessel-accent-ink)] font-semibold inline-flex items-center gap-1">
                <Zap className="w-3 h-3 fill-current" aria-hidden="true" />
                <span>
                  {t.pulses?.proposalTitle || "Onda & Compatibilidad"}
                </span>
              </span>
              <span>
                {t.pulses?.doubleConsentBadge || "Onda mutua previa"}
              </span>
            </div>
          )}

          {profile.statement && !isEffectivelyMutual && (
            <p className="text-xs text-glass-secondary italic truncate font-sans">
              &ldquo;{profile.statement}&rdquo;
            </p>
          )}

          {/* Row 3: Ergonomic Action Buttons */}
          <div className="pt-1 grid grid-cols-2 gap-2">
            {isEffectivelyMutual ? (
              <>
                <BrutalistButton
                  variant="mint"
                  size="sm"
                  soundEffect="pulse"
                  onClick={() => onScheduleEncounter(profile.id)}
                  aria-label={
                    t.pulses?.scheduleEncounterCta || "Agendar Encuentro"
                  }
                  className="w-full min-h-[40px] text-xs"
                >
                  <CalendarPlus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">
                    {t.pulses?.scheduleEncounterCta ||
                      pickLang(language, "Agendar Encuentro", "Schedule Date", "Agendar Encontro")}
                  </span>
                </BrutalistButton>

                <BrutalistButton
                  variant="primary"
                  size="sm"
                  soundEffect="pulse"
                  onClick={() => onOpenChat(profile.id)}
                  aria-label={t.pulses?.openChat || pickLang(language, "Abrir chat", "Open chat", "Abrir chat")}
                  className="w-full min-h-[40px] text-xs"
                >
                  <MessageSquare className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">
                    {t.pulses?.openChat || pickLang(language, "Abrir chat", "Open chat", "Abrir chat")}
                  </span>
                </BrutalistButton>
              </>
            ) : mode === "received" ? (
              <>
                <BrutalistButton
                  variant="secondary"
                  size="sm"
                  soundEffect="pulse"
                  onClick={() => {
                    if (pulseId && onDismissPulse) {
                      onDismissPulse(pulseId);
                    }
                  }}
                  aria-label={t.intents?.declinePolite || pickLang(language, "Paso", "Pass", "Passo")}
                  className="w-full min-h-[40px] text-xs"
                >
                  <X className="w-3.5 h-3.5 text-glass-muted shrink-0" aria-hidden="true" />
                  <span className="truncate">
                    {t.intents?.declinePolite || pickLang(language, "Paso", "Pass", "Passo")}
                  </span>
                </BrutalistButton>

                <BrutalistButton
                  variant="primary"
                  size="sm"
                  soundEffect="subbass"
                  onClick={handleReturnPulseInPlace}
                  aria-label={pickLang(language, "Devolver toque", "Return tap", "Retribuir toque")}
                  className="w-full min-h-[40px] text-xs"
                >
                  <Zap className="w-3.5 h-3.5 fill-current shrink-0" aria-hidden="true" />
                  <span className="truncate">
                    {pickLang(language, "Devolver toque", "Return tap", "Retribuir toque")}
                  </span>
                </BrutalistButton>
              </>
            ) : (
              <>
                <BrutalistButton
                  variant="secondary"
                  size="sm"
                  soundEffect="pulse"
                  onClick={() => onSelectProfile(profile)}
                  className="w-full min-h-[40px] text-xs"
                >
                  <span className="truncate">
                    {t.pulses?.viewProfile || "Ver perfil"}
                  </span>
                </BrutalistButton>

                <BrutalistButton
                  variant="primary"
                  size="sm"
                  soundEffect="pulse"
                  onClick={() => onOpenChat(profile.id)}
                  className="w-full min-h-[40px] text-xs"
                >
                  <MessageSquare className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">
                    {t.pulses?.openChat || "Abrir chat"}
                  </span>
                </BrutalistButton>
              </>
            )}
          </div>
        </div>
      </div>
    </StealthCard>
  );
};
