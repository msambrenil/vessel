"use client";

import React from "react";
import { Ghost, HeartHandshake, Zap } from "lucide-react";
import { useAuth, useSettings } from "@/context/VesselContext";
import { IdentityVerificationCard } from "../IdentityVerificationCard";
import { pickLang } from "@/lib/i18n/translations";
import {
  BrutalistSwitch,
  InfoMetricTile,
  SectionHeroHeader,
  StealthCard,
  TacticalBadge,
} from "@/components/ui";

export const ReputationTab: React.FC = () => {
  const { myProfile, toggleNoGhostMode } = useAuth();
  const { t, language } = useSettings();

  const noGhostLabel =
    t?.account?.noGhostMode ||
    pickLang(
      language,
      "Modo Cero Plantones",
      "No-Ghost Mode",
      "Modo Zero Bolo"
    );
  const noGhostDefault =
    t?.account?.noGhostDefault ||
    pickLang(language, "Activo", "Active", "Ativo");
  const noGhostDesc =
    t?.account?.noGhostDesc ||
    pickLang(
      language,
      "Cerrá conversaciones con respeto y sin ghosting para sostener tu reputación.",
      "Close chats respectfully without ghosting to protect your reputation.",
      "Encerre conversas numa boa e sem dar sumiço para manter sua boa reputação."
    );

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Tarjeta de Verificación de Identidad Digital */}
      <div id="identity-verification-section">
        <IdentityVerificationCard />
      </div>

      {/* Tarjeta de Cultura del Respeto & Protocolo Anti-Ghost */}
      <StealthCard
        tone="card"
        padding="md"
        radius="lg"
        elevated={false}
        testId="reputation-karma-card"
        className="space-y-4 text-glass-primary"
      >
        <SectionHeroHeader
          compact
          variant="mint"
          title={pickLang(
            language,
            "Karma y Cero plantones",
            "Respect Culture & Anti-Ghost",
            "Karma e Zero Bolo"
          )}
          tag={`${myProfile.respectScore || 98}% ${pickLang(
            language,
            "respeto",
            "karma",
            "respeito"
          )}`}
          subtitle={pickLang(
            language,
            "Sumás visibilidad y confianza cerrando chats con buena onda",
            "Earn visibility and trust points by closing chats politely",
            "Ganhe destaque e confiança respondendo e combinando com clareza"
          )}
          icon={<Ghost className="w-5 h-5" />}
        />

        <StealthCard tone="deep" padding="sm" radius="md" elevated={false}>
          <BrutalistSwitch
            checked={Boolean(myProfile.noGhostMode)}
            onChange={() => toggleNoGhostMode()}
            variant="emerald"
            label={
              <span className="flex items-center gap-2 flex-wrap">
                <span>{noGhostLabel}</span>
                <TacticalBadge variant="emerald" size="xs">
                  {noGhostDefault}
                </TacticalBadge>
              </span>
            }
            description={noGhostDesc}
            aria-label={noGhostLabel}
          />
        </StealthCard>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <InfoMetricTile
            icon={<Zap className="w-4 h-4" />}
            label={
              t?.account?.radarBoost ||
              pickLang(
                language,
                "Visibilidad en radar",
                "Radar visibility",
                "Visibilidade no radar"
              )
            }
            value={
              t?.account?.boostActive ||
              pickLang(
                language,
                "Prioridad activa",
                "Priority active",
                "Prioridade ativa"
              )
            }
            tone="violet"
          />

          <InfoMetricTile
            icon={<HeartHandshake className="w-4 h-4" />}
            label={
              t?.account?.badgeVisible ||
              pickLang(
                language,
                "Sello de confianza",
                "Trust badge",
                "Selo de confiança"
              )
            }
            value={
              t?.account?.badgeVisibleSub ||
              pickLang(
                language,
                "Visible en tu perfil",
                "Shown on profile",
                "Visível no seu perfil"
              )
            }
            tone="emerald"
          />
        </div>
      </StealthCard>
    </div>
  );
};
