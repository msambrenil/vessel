"use client";

import React from "react";
import { Sparkles, Zap, Lock, ArrowRight, ShieldCheck, Eye, Satellite } from "lucide-react";
import { useSettings } from "@/context/VesselContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { pickLang } from "@/lib/i18n/translations";
import {
  BrutalistButton,
  StealthCard,
  TacticalBadge,
  VESSEL_TOKENS,
} from "@/components/ui";

interface MatrixUnlimitedPromoCardProps {
  totalProfilesCount?: number;
}

export const MatrixUnlimitedPromoCard: React.FC<MatrixUnlimitedPromoCardProps> = ({
  totalProfilesCount = 110,
}) => {
  const { language, openUnlimitedModal } = useSettings();

  const handleCtaClick = () => {
    audioEngine.playSubBass(60);
    openUnlimitedModal();
  };

  const remainingCount = Math.max(0, totalProfilesCount - 99);

  return (
    <StealthCard
      tone="glass"
      padding="md"
      radius="lg"
      testId="matrix-unlimited-promo-card"
      className="col-span-full my-2.5 sm:my-3.5 relative overflow-hidden ring-1 ring-inset ring-electricViolet/25 text-glass-primary"
    >
      {/* Luz ambiental cálida en esquina */}
      <div
        className="absolute -top-12 -right-12 w-36 h-36 bg-electricViolet/12 rounded-full blur-3xl pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute -bottom-10 -left-10 w-32 h-32 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        {/* Lado Izquierdo: Badges, Título y Descripción */}
        <div className="space-y-2 max-w-xl">
          <div className="flex items-center gap-2 flex-wrap">
            <TacticalBadge
              variant="violet"
              size="sm"
              icon={<Sparkles className="w-3 h-3" aria-hidden="true" />}
            >
              Vessel Unlimited
            </TacticalBadge>

            <TacticalBadge
              variant="blood"
              size="sm"
              icon={<Lock className="w-2.5 h-2.5" aria-hidden="true" />}
            >
              {pickLang(
                language,
                "Límite gratuito: 99 personas",
                "Free limit: 99 people",
                "Limite gratuito: 99 pessoas"
              )}
            </TacticalBadge>

            {remainingCount > 0 && (
              <TacticalBadge
                variant="neutral"
                size="sm"
                icon={
                  <Eye
                    className="w-2.5 h-2.5 text-[var(--vessel-accent-ink)]"
                    aria-hidden="true"
                  />
                }
              >
                {pickLang(
                  language,
                  `+${remainingCount} personas más adelante`,
                  `+${remainingCount} more people ahead`,
                  `+${remainingCount} pessoas adiante`
                )}
              </TacticalBadge>
            )}
          </div>

          <div className="space-y-1">
            <h3 className="text-base sm:text-lg font-bold text-glass-primary tracking-tight font-sans m3e-text-balance">
              {pickLang(
                language,
                "Desbloqueá toda la matriz",
                "Unlock the full matrix",
                "Desbloqueie todo o radar"
              )}
            </h3>
            <p className="text-xs sm:text-[13px] text-glass-secondary font-sans leading-relaxed m3e-text-pretty">
              {pickLang(
                language,
                "Alcanzaste el límite de las primeras 99 personas del radar libre. Para acceder a los perfiles restantes, álbumes ilimitados y chat satelital inmediato sin esperas, activá tu membresía.",
                "You reached the 99 people free radar threshold. To view remaining profiles, unlimited albums, and instant satellite chat without waiting, activate your membership.",
                "Você atingiu o limite das primeiras 99 pessoas do radar gratuito. Para ver os demais perfis, álbuns ilimitados e chat imediato, ative sua assinatura."
              )}
            </p>
          </div>

          {/* Micro-beneficios */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 pt-1 text-[11px] font-sans font-medium text-glass-secondary">
            <div className="flex items-center gap-1.5 satin-well-input border-none rounded-lg px-2.5 py-1.5">
              <Zap className="w-3 h-3 text-[var(--vessel-accent-ink)] flex-shrink-0" aria-hidden="true" />
              <span className="truncate">
                {pickLang(language, "Perfiles 100+ desbloqueados", "100+ profiles unlocked", "Perfis 100+ liberados")}
              </span>
            </div>
            <div className="flex items-center gap-1.5 satin-well-input border-none rounded-lg px-2.5 py-1.5">
              <ShieldCheck className="w-3 h-3 text-[var(--vessel-sage-ink)] flex-shrink-0" aria-hidden="true" />
              <span className="truncate">
                {pickLang(language, "Álbumes y bóvedas ilimitadas", "Unlimited vaults & albums", "Álbuns e cofres ilimitados")}
              </span>
            </div>
            <div className="flex items-center gap-1.5 satin-well-input border-none rounded-lg px-2.5 py-1.5">
              <Satellite className="w-3 h-3 text-[var(--vessel-accent-ink)] flex-shrink-0" aria-hidden="true" />
              <span className="truncate">
                {pickLang(language, "Chat a distancia > 10 km", "Remote chat > 10 km", "Chat à distância > 10 km")}
              </span>
            </div>
          </div>
        </div>

        {/* Lado Derecho: Botón CTA Ergonómico de 1-Tap */}
        <div className="w-full md:w-auto flex-shrink-0 pt-2 md:pt-0">
          <BrutalistButton
            type="button"
            variant="primary"
            data-testid="matrix-promo-unlock-btn"
            onClick={handleCtaClick}
            className={`w-full md:w-auto px-5 py-3.5 min-h-[46px] rounded-xl font-sans font-semibold text-xs shadow-violet-soft flex items-center justify-center gap-2 cursor-pointer transition-all ${VESSEL_TOKENS.motion.pulseTactile}`}
          >
            <span>
              {pickLang(language, "Desbloquear matriz", "Unlock full matrix", "Desbloquear tudo")}
            </span>
            <ArrowRight className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
          </BrutalistButton>
        </div>
      </div>
    </StealthCard>
  );
};
