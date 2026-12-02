"use client";

import React, { useEffect, useState } from "react";
import { Eye, Lock, MessageSquare, Clock, Sparkles } from "lucide-react";
import { ProfileViewEvent, SupportedLanguage, VesselProfile } from "@/types/vessel";
import { subscribeToProfileViews } from "@/lib/firebase/unlimitedEngagementService";
import { formatRelativePulseTime } from "@/lib/calendar/dateLocale";
import { pickLang } from "@/lib/i18n/localize";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { SUBSCRIPTION_PRICING } from "@/lib/business/freeTierLimits";
import {
  BrutalistButton,
  EmptyState,
  ResponsiveImage,
  StealthCard,
  TacticalBadge,
} from "@/components/ui";

interface ProfileViewsSectionProps {
  currentUserUid: string | null | undefined;
  isUnlimited: boolean;
  language: SupportedLanguage;
  formatDist: (meters: number) => string;
  resolveProfile: (idOrCodename?: string) => VesselProfile | undefined;
  onSelectProfile: (profile: VesselProfile) => void;
  onOpenChat: (profileId: string) => void;
  onOpenUnlimited: () => void;
}

export const ProfileViewsSection: React.FC<ProfileViewsSectionProps> = ({
  currentUserUid,
  isUnlimited,
  language,
  formatDist,
  resolveProfile,
  onSelectProfile,
  onOpenChat,
  onOpenUnlimited,
}) => {
  const [views, setViews] = useState<ProfileViewEvent[]>([]);

  useEffect(() => {
    const unsub = subscribeToProfileViews(currentUserUid || "", (items) => {
      setViews(items);
    });
    return () => unsub();
  }, [currentUserUid]);

  if (views.length === 0) {
    return (
      <EmptyState
        icon={<Eye className="w-7 h-7" aria-hidden="true" />}
        iconTone="violet"
        title={pickLang(
          language,
          "Todavía sin visitas registradas",
          "No profile views recorded yet",
          "Sem visitas registradas ainda"
        )}
        description={pickLang(
          language,
          "Cuando alguien entre a ver tu perfil en el radar, vas a ver el pulso acá.",
          "When someone checks your profile on the radar, it will appear here.",
          "Quando alguém visitar seu perfil no radar, aparecerá aqui."
        )}
      />
    );
  }

  return (
    <div className="space-y-3" data-testid="profile-views-section">
      {/* Banner resumen / CTA Free */}
      <StealthCard
        tone={isUnlimited ? "emerald" : "amber"}
        padding="sm"
        radius="lg"
        elevated={false}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-electricViolet/15 text-[var(--vessel-accent-ink)] flex items-center justify-center shrink-0">
            <Eye className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-sans font-bold text-glass-primary">
              {pickLang(
                language,
                `${views.length} ${views.length === 1 ? "persona miró" : "personas miraron"} tu perfil`,
                `${views.length} ${views.length === 1 ? "person viewed" : "people viewed"} your profile`,
                `${views.length} ${views.length === 1 ? "pessoa visitou" : "pessoas visitaram"} seu perfil`
              )}
            </p>
            <p className="text-[11px] font-sans text-glass-secondary">
              {isUnlimited
                ? pickLang(
                    language,
                    "Membresía activa: acceso completo a quién te visitó.",
                    "Unlimited active: full access to recent profile viewers.",
                    "Assinatura ativa: acesso completo aos visitantes."
                  )
                : pickLang(
                    language,
                    `Desbloqueá quién te miró con Unlimited o Pase Noche ($${SUBSCRIPTION_PRICING.partyPassUsd}).`,
                    `Reveal who viewed you with Unlimited or a 24h Pass ($${SUBSCRIPTION_PRICING.partyPassUsd}).`,
                    `Revele quem visitou você com Unlimited ou Passe Noite ($${SUBSCRIPTION_PRICING.partyPassUsd}).`
                  )}
            </p>
          </div>
        </div>

        {!isUnlimited && (
          <BrutalistButton
            type="button"
            variant="primary"
            size="sm"
            onClick={() => {
              audioEngine.playSubBass(60);
              onOpenUnlimited();
            }}
            data-testid="reveal-profile-views-btn"
            className="shrink-0 min-h-[40px]"
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {pickLang(language, "Ver quién me miró", "Reveal viewers", "Ver visitantes")}
            </span>
          </BrutalistButton>
        )}
      </StealthCard>

      {/* Free: hasta 4 tarjetas difuminadas */}
      {!isUnlimited ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {views.slice(0, 4).map((v) => (
            <StealthCard
              key={v.viewerId}
              tone="card"
              padding="sm"
              radius="lg"
              elevated={false}
              onClick={() => {
                audioEngine.playSubBass(60);
                onOpenUnlimited();
              }}
              className="flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  data-cinema-surface="true"
                  className="w-12 h-12 rounded-2xl overflow-hidden bg-[#1D1916] flex items-center justify-center shrink-0 relative"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-electricViolet/25 via-[#2C2520] to-[#161311] blur-[4px]" />
                  <Lock className="w-4 h-4 text-[#F79480] relative z-10" aria-hidden="true" />
                </div>
                <div className="min-w-0 space-y-1">
                  <div className="h-3.5 w-24 rounded-full bg-glass-secondary/20 blur-[2px]" />
                  <div className="flex items-center gap-1.5 text-[11px] font-sans text-glass-muted tabular-nums">
                    <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span>{formatRelativePulseTime(v.viewedAt, language)}</span>
                  </div>
                </div>
              </div>
              <TacticalBadge variant="amber" size="xs">
                Unlimited
              </TacticalBadge>
            </StealthCard>
          ))}
        </div>
      ) : (
        <div className="space-y-2.5">
          {views.map((v) => {
            const hydrated = resolveProfile(v.viewerId);
            const avatar = hydrated?.avatarUrl || v.viewerAvatarUrl || "";
            const codename = hydrated?.codename || v.viewerCodename;
            const initials = (codename || "??").trim().slice(0, 2).toUpperCase();
            const distLabel =
              hydrated?.discretizedDistance?.displayLabel ||
              (typeof v.distanceMeters === "number" ? formatDist(v.distanceMeters) : null);

            return (
              <StealthCard
                key={v.viewerId}
                tone="card"
                padding="sm"
                radius="lg"
                elevated={false}
                className="flex items-center justify-between gap-3"
              >
                <button
                  type="button"
                  onClick={() => {
                    if (hydrated) {
                      audioEngine.playPulse();
                      onSelectProfile(hydrated);
                    }
                  }}
                  className="flex items-center gap-3 min-w-0 flex-1 text-left bg-transparent border-0 p-0 cursor-pointer"
                >
                  <div
                    data-cinema-surface="true"
                    className="w-14 h-14 rounded-2xl overflow-hidden bg-[#1D1916] shrink-0"
                  >
                    {avatar ? (
                      <ResponsiveImage
                        src={avatar}
                        alt={codename}
                        referrerPolicy="no-referrer"
                        className={`w-full h-full object-cover ${
                          hydrated?.isFogMode || v.viewerIsFogMode ? "blur-[5px] scale-105" : ""
                        }`}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[#F79480] font-sans font-bold text-sm">
                        {initials}
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-sm font-sans font-bold text-glass-primary truncate">
                      {codename}
                    </p>
                    <div className="flex items-center gap-1.5 text-[11px] font-sans text-glass-muted tabular-nums">
                      {distLabel && (
                        <>
                          <span className="text-[var(--vessel-accent-ink)] font-semibold">
                            {distLabel}
                          </span>
                          <span aria-hidden="true">·</span>
                        </>
                      )}
                      <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
                      <span>{formatRelativePulseTime(v.viewedAt, language)}</span>
                    </div>
                  </div>
                </button>

                <BrutalistButton
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    audioEngine.playPulse();
                    onOpenChat(v.viewerId);
                  }}
                  className="shrink-0 min-h-[40px]"
                >
                  <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{pickLang(language, "Chatear", "Chat", "Conversar")}</span>
                </BrutalistButton>
              </StealthCard>
            );
          })}
        </div>
      )}
    </div>
  );
};
