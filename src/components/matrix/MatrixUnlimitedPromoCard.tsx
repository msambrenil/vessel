"use client";

import React from "react";
import { Sparkles, Zap, Lock, ArrowRight, ShieldCheck, Eye, Satellite } from "lucide-react";
import { useSettings } from "@/context/VesselContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { pickLang } from "@/lib/i18n/localize";
import { FREE_TIER_LIMITS, SUBSCRIPTION_PRICING } from "@/lib/business/freeTierLimits";
import {
  BrutalistButton,
  StealthCard,
  TacticalBadge,
  VESSEL_TOKENS,
} from "@/components/ui";

interface MatrixUnlimitedPromoCardProps {
  totalProfilesCount?: number;
  unlockedCount?: number;
  mode?: "grid" | "pro_filter";
}

export const MatrixUnlimitedPromoCard: React.FC<MatrixUnlimitedPromoCardProps> = ({
  totalProfilesCount = 60,
  unlockedCount = FREE_TIER_LIMITS.maxFreeProfilesInMatrix,
  mode = "grid",
}) => {
  const { language, openUnlimitedModal } = useSettings();

  const handleCtaClick = () => {
    audioEngine.playSubBass(60);
    openUnlimitedModal();
  };

  const remainingCount = Math.max(0, totalProfilesCount - unlockedCount);
  const isFilterMode = mode === "pro_filter";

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
              {isFilterMode
                ? pickLang(
                    language,
                    `Vista previa de filtro Pro (${unlockedCount} gratis)`,
                    `Pro filter preview (${unlockedCount} free)`,
                    `Prévia de filtro Pro (${unlockedCount} grátis)`
                  )
                : pickLang(
                    language,
                    `Tope inteligente: ${unlockedCount} personas`,
                    `Smart cap: ${unlockedCount} people`,
                    `Limite inteligente: ${unlockedCount} pessoas`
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
                  isFilterMode
                    ? `+${remainingCount} coincidencias más`
                    : `+${remainingCount} personas más en tu ciudad`,
                  isFilterMode
                    ? `+${remainingCount} more matches`
                    : `+${remainingCount} more people nearby`,
                  isFilterMode
                    ? `+${remainingCount} combinações a mais`
                    : `+${remainingCount} pessoas a mais na sua área`
                )}
              </TacticalBadge>
            )}
          </div>

          <div className="space-y-1">
            <h3 className="text-base sm:text-lg font-bold text-glass-primary tracking-tight font-sans m3e-text-balance">
              {isFilterMode
                ? pickLang(
                    language,
                    "Desbloqueá todos los resultados del filtro Pro",
                    "Unlock all Pro filter matches",
                    "Desbloqueie todos os resultados do filtro Pro"
                  )
                : pickLang(
                    language,
                    "Desbloqueá todo el radar en tu ciudad",
                    "Unlock your full city radar",
                    "Desbloqueie todo o radar da sua cidade"
                  )}
            </h3>
            <p className="text-xs sm:text-[13px] text-glass-secondary font-sans leading-relaxed m3e-text-pretty">
              {isFilterMode
                ? pickLang(
                    language,
                    `Tenés vista previa de los primeros ${unlockedCount} perfiles que cumplen este filtro quirúrgico. Activá Unlimited o un Pase Noche ($${SUBSCRIPTION_PRICING.partyPassUsd}) para ver las ${remainingCount > 0 ? remainingCount : "demás"} coincidencias completas.`,
                    `You have a free preview of the first ${unlockedCount} matches for this surgical filter. Unlock Unlimited or a 24h Party Pass ($${SUBSCRIPTION_PRICING.partyPassUsd}) to see all remaining matches.`,
                    `Você tem prévia gratuita dos primeiros ${unlockedCount} perfis para este filtro cirúrgico. Ative Unlimited ou Passe Noite ($${SUBSCRIPTION_PRICING.partyPassUsd}) para ver o restante.`
                  )
                : pickLang(
                    language,
                    `Ya viste ${unlockedCount} personas cercanas gratis. Hay +${remainingCount} perfiles activos más en tu zona: desbloquealos junto con Quién te vio e Incógnito con Unlimited o Pase Noche ($${SUBSCRIPTION_PRICING.partyPassUsd}).`,
                    `You viewed ${unlockedCount} nearby people for free. There are +${remainingCount} more active profiles around you: unlock them plus Profile Views & Incognito with Unlimited or 24h Pass ($${SUBSCRIPTION_PRICING.partyPassUsd}).`,
                    `Você já viu ${unlockedCount} pessoas por perto grátis. Há +${remainingCount} perfis ativos na região: desbloqueie com Unlimited ou Passe Noite ($${SUBSCRIPTION_PRICING.partyPassUsd}).`
                  )}
            </p>
          </div>

          {/* Micro-beneficios */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 pt-1 text-[11px] font-sans font-medium text-glass-secondary">
            <div className="flex items-center gap-1.5 satin-well-input border-none rounded-lg px-2.5 py-1.5">
              <Zap className="w-3 h-3 text-[var(--vessel-accent-ink)] flex-shrink-0" aria-hidden="true" />
              <span className="truncate">
                {pickLang(language, "Radar y filtros sin tope", "Uncapped radar & filters", "Radar e filtros sem limite")}
              </span>
            </div>
            <div className="flex items-center gap-1.5 satin-well-input border-none rounded-lg px-2.5 py-1.5">
              <ShieldCheck className="w-3 h-3 text-[var(--vessel-sage-ink)] flex-shrink-0" aria-hidden="true" />
              <span className="truncate">
                {pickLang(language, "Quién te vio + Incógnito", "Profile views + Incognito", "Quem te viu + Incógnito")}
              </span>
            </div>
            <div className="flex items-center gap-1.5 satin-well-input border-none rounded-lg px-2.5 py-1.5">
              <Satellite className="w-3 h-3 text-[var(--vessel-accent-ink)] flex-shrink-0" aria-hidden="true" />
              <span className="truncate">
                {pickLang(language, `Desde $${SUBSCRIPTION_PRICING.partyPassUsd} Pase 24h`, `From $${SUBSCRIPTION_PRICING.partyPassUsd} 24h Pass`, `Desde $${SUBSCRIPTION_PRICING.partyPassUsd} Passe 24h`)}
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
