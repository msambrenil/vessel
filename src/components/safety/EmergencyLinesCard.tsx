"use client";

import React from "react";
import { HeartPulse, PhoneCall } from "lucide-react";
import {
  ActionLinkTile,
  SectionHeroHeader,
  StealthCard,
} from "@/components/ui";
import { pickLang } from "@/lib/i18n/translations";
import type { SupportedLanguage } from "@/types/vessel";

export interface EmergencyLinesCardProps {
  language: SupportedLanguage;
  className?: string;
}

/**
 * Shared official emergency and sexual health helplines card used across
 * `/account/security` and `/safety`, powered strictly by UI library primitives.
 */
export const EmergencyLinesCard: React.FC<EmergencyLinesCardProps> = ({
  language,
  className = "",
}) => {
  return (
    <StealthCard
      tone="card"
      padding="md"
      radius="lg"
      elevated={false}
      testId="emergency-lines-card"
      className={`space-y-3.5 ${className}`.trim()}
    >
      <SectionHeroHeader
        compact
        variant="blood"
        icon={<PhoneCall className="w-4 h-4" />}
        title={pickLang(
          language,
          "Asistencia y Emergencias (Argentina)",
          "Emergency & Sexual Health Lines",
          "Assistência e Emergências"
        )}
        subtitle={pickLang(
          language,
          "Atención médica confidencial, gratuita y protegida por secreto profesional",
          "Confidential, free medical assistance protected by medical privacy laws",
          "Atendimento médico sigiloso, gratuito e protegido por sigilo profissional"
        )}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <ActionLinkTile
          href="tel:107"
          tone="crimson"
          prominent
          testId="safety-emergency-107-link"
          icon={<PhoneCall className="w-4 h-4" />}
          title={pickLang(
            language,
            "Emergencias Médicas (107 / 911)",
            "Medical Emergency (107 / 911)",
            "Emergência Médica (192 / 107)"
          )}
          subtitle={pickLang(
            language,
            "SAME y urgencias médicas 24 hs",
            "24/7 emergency medical services",
            "SAMU e urgências médicas 24h"
          )}
        />

        <ActionLinkTile
          href="tel:08002223444"
          tone="emerald"
          testId="safety-sexual-health-line-link"
          icon={<HeartPulse className="w-4 h-4" />}
          title={pickLang(
            language,
            "Salud Sexual (0800-222-3444)",
            "Sexual Health (0800-222-3444)",
            "Saúde Sexual (0800-222-3444 / 136)"
          )}
          subtitle={pickLang(
            language,
            "Línea nacional gratuita y confidencial",
            "Free & confidential national line",
            "Linha nacional gratuita e sigilosa"
          )}
        />
      </div>
    </StealthCard>
  );
};
