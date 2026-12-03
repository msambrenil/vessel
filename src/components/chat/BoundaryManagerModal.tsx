"use client";

import React, { useState } from "react";
import {
  useChat,
  useRadarMatrix,
  useSettings,
  createFallbackProfile,
} from "@/context/VesselContext";
import {
  ShieldCheck,
  VolumeX,
  HeartHandshake,
  Ban,
  Check,
  RotateCcw,
  Flag,
} from "lucide-react";
import { ReportUserSheet } from "@/components/safety/ReportUserSheet";
import {
  BrutalistButton,
  BrutalistModal,
  StealthCard,
  StealthChoiceChip,
  TacticalBadge,
} from "@/components/ui";
import { KIND_CLOSURE_MESSAGES } from "@/data/energyCatalog";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { pickLang } from "@/lib/i18n/localize";
import type { SupportedLanguage } from "@/types/vessel";

interface BoundaryManagerModalProps {
  profileId: string;
  onClose: () => void;
  embedded?: boolean;
  onOpenReport?: () => void;
}

const PROTOCOL_NAMES: Record<SupportedLanguage, Record<string, string>> = {
  es: {
    polite_archive: "Despedida con buena onda",
    cooldown: "Chat silenciado",
    stealth_fade: "Chat silenciado",
    hard_boundary: "Bloqueado",
    custom: "Límite activo",
  },
  en: {
    polite_archive: "Kind Closure",
    cooldown: "Muted Chat",
    stealth_fade: "Muted Chat",
    hard_boundary: "Blocked",
    custom: "Active Boundary",
  },
  pt: {
    polite_archive: "Despedida numa boa",
    cooldown: "Conversa silenciada",
    stealth_fade: "Conversa silenciada",
    hard_boundary: "Bloqueado",
    custom: "Limite ativo",
  },
};

const CHAT_STATUS_NAMES: Record<SupportedLanguage, Record<string, string>> = {
  es: {
    active: "Activo",
    muted: "Silenciado",
    readonly: "Solo Lectura",
    disconnected: "Desconectado",
  },
  en: {
    active: "Active",
    muted: "Muted",
    readonly: "Read-Only",
    disconnected: "Disconnected",
  },
  pt: {
    active: "Ativo",
    muted: "Silenciado",
    readonly: "Somente leitura",
    disconnected: "Desconectado",
  },
};

const RADAR_VISIBILITY_NAMES: Record<
  SupportedLanguage,
  Record<string, string>
> = {
  es: {
    normal: "Normal",
    attenuated: "Atenuado",
    hidden: "Invisible",
  },
  en: {
    normal: "Normal",
    attenuated: "Attenuated",
    hidden: "Hidden",
  },
  pt: {
    normal: "Normal",
    attenuated: "Atenuado",
    hidden: "Invisível",
  },
};

export const BoundaryManagerModal: React.FC<BoundaryManagerModalProps> = ({
  profileId,
  onClose,
  embedded,
  onOpenReport,
}) => {
  const {
    getBoundaryForProfile,
    applyBoundaryProtocol,
    removeBoundaryProtocol,
  } = useChat();
  const { profiles, getProfileById } = useRadarMatrix();
  const { t, language } = useSettings();
  const lang: SupportedLanguage =
    language === "pt" ? "pt" : language === "en" ? "en" : "es";

  const profile =
    (getProfileById ? getProfileById(profileId) : undefined) ||
    profiles.find((p) => p.id === profileId) ||
    createFallbackProfile(profileId);
  const existingBoundary = getBoundaryForProfile(profileId);

  const closureOptions = KIND_CLOSURE_MESSAGES.slice(0, 3);
  const [selectedClosureMessage, setSelectedClosureMessage] = useState<string>(
    closureOptions[0]?.text || ""
  );
  const [appliedAction, setAppliedAction] = useState<string | null>(null);
  const [isReportSheetOpen, setIsReportSheetOpen] = useState(false);

  const triggerDone = (label: string) => {
    setAppliedAction(label);
    setTimeout(() => {
      setAppliedAction(null);
      onClose();
    }, 900);
  };

  const handleMute = () => {
    audioEngine.playPulse();
    applyBoundaryProtocol(profileId, {
      protocol: "cooldown",
      chatStatus: "muted",
      publicAlbumsVisible: true,
      privateVaultRevoked: false,
      radarVisibility: "normal",
      reason: pickLang(
        lang,
        "Chat silenciado",
        "Muted chat notifications",
        "Notificações silenciadas"
      ),
    });
    triggerDone("mute");
  };

  const handleKindClosure = () => {
    audioEngine.playSuccess();
    applyBoundaryProtocol(profileId, {
      protocol: "polite_archive",
      chatStatus: "readonly",
      publicAlbumsVisible: true,
      privateVaultRevoked: true,
      radarVisibility: "attenuated",
      kindClosureMessageSent: selectedClosureMessage,
      reason: pickLang(
        lang,
        "Despedida con buena onda",
        "Kind closure",
        "Despedida numa boa"
      ),
    });
    triggerDone("closure");
  };

  const handleBlock = () => {
    audioEngine.playSubBass(45, 0.25);
    applyBoundaryProtocol(profileId, {
      protocol: "hard_boundary",
      chatStatus: "disconnected",
      publicAlbumsVisible: false,
      privateVaultRevoked: true,
      radarVisibility: "hidden",
      reason: pickLang(
        lang,
        "Usuario bloqueado",
        "Blocked user",
        "Usuário bloqueado"
      ),
    });
    triggerDone("block");
  };

  const handleRestoreConnection = () => {
    audioEngine.playPulse();
    removeBoundaryProtocol(profileId);
    triggerDone("restore");
  };

  return (
    <BrutalistModal
      isOpen={true}
      onClose={onClose}
      embedded={embedded}
      title={
        t.boundaries?.modalTitle ||
        pickLang(lang, "Límites del Chat", "Chat Boundaries", "Limites da Conversa")
      }
      subtitle={profile?.codename || profileId}
      icon={
        <ShieldCheck className="w-5 h-5 text-[var(--vessel-sage-ink)] stroke-[2.3]" />
      }
      maxWidth="lg"
      testId="boundary-manager-modal"
      closeButtonAriaLabel={pickLang(
        lang,
        "Cerrar gestión de límites",
        "Close boundary manager modal",
        "Fechar gerenciamento de limites"
      )}
    >
      <div className="space-y-3.5 pb-4">
        {existingBoundary && existingBoundary.protocol && (
          <StealthCard
            tone="emerald"
            padding="sm"
            radius="lg"
            elevated={false}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="space-y-0.5 min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-sans font-bold text-[var(--vessel-sage-ink)]">
                <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {pickLang(
                    lang,
                    "Protocolo Activo:",
                    "Active Protocol:",
                    "Protocolo Ativo:"
                  )}{" "}
                  {PROTOCOL_NAMES[lang][existingBoundary.protocol] ||
                    existingBoundary.protocol}
                </span>
              </div>
              <span className="text-xs font-sans text-glass-secondary block truncate">
                {pickLang(lang, "Chat:", "Chat:", "Conversa:")}{" "}
                {CHAT_STATUS_NAMES[lang][existingBoundary.chatStatus] ||
                  existingBoundary.chatStatus}{" "}
                • Radar:{" "}
                {RADAR_VISIBILITY_NAMES[lang][
                  existingBoundary.radarVisibility
                ] || existingBoundary.radarVisibility}
              </span>
            </div>

            <BrutalistButton
              type="button"
              variant="mint"
              size="compact"
              onClick={handleRestoreConnection}
              disabled={Boolean(appliedAction)}
              aria-label={
                t.boundaries?.restoreBtn ||
                pickLang(
                  lang,
                  "Restaurar conexión",
                  "Restore connection",
                  "Restaurar conexão"
                )
              }
              className="min-h-[44px] w-full sm:w-auto shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5 stroke-[2.3]" aria-hidden="true" />
              <span>
                {pickLang(
                  lang,
                  "Restaurar conexión",
                  "Restore connection",
                  "Restaurar conexão"
                )}
              </span>
            </BrutalistButton>
          </StealthCard>
        )}

        <p className="text-xs font-sans text-glass-secondary leading-relaxed">
          {pickLang(
            lang,
            "Elegí una acción clara en 1 toque para manejar esta charla.",
            "Choose a clear 1-tap action for this conversation.",
            "Escolha uma ação direta em 1 toque para gerenciar esta conversa."
          )}
        </p>

        {/* 1. SILENCIAR */}
        <StealthCard
          tone="card"
          padding="md"
          radius="xl"
          elevated={false}
          className="space-y-3"
        >
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl satin-well-input text-glass-primary flex items-center justify-center shrink-0">
              <VolumeX className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1 space-y-0.5">
              <h3 className="text-sm font-sans font-bold text-glass-primary">
                {pickLang(lang, "Silenciar", "Mute notifications", "Silenciar")}
              </h3>
              <p className="text-xs font-sans text-glass-secondary leading-relaxed">
                {pickLang(
                  lang,
                  "Apaga avisos y vibración de este hilo sin cerrar la charla ni desaparecer.",
                  "Silence pings and vibration without closing the chat or hiding your profile.",
                  "Desativa avisos e vibração desta conversa sem encerrar o chat nem sumir."
                )}
              </p>
            </div>
          </div>

          <BrutalistButton
            type="button"
            variant="secondary"
            size="default"
            onClick={handleMute}
            disabled={Boolean(appliedAction)}
            className="w-full min-h-[44px]"
          >
            {appliedAction === "mute" ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>
                  {pickLang(lang, "Chat silenciado", "Muted", "Silenciado")}
                </span>
              </>
            ) : (
              <span>
                {pickLang(lang, "Silenciar", "Mute chat", "Silenciar conversa")}
              </span>
            )}
          </BrutalistButton>
        </StealthCard>

        {/* 2. DESPEDIRSE CON BUENA ONDA */}
        <StealthCard
          tone="violet"
          padding="md"
          radius="xl"
          elevated={false}
          className="space-y-3"
        >
          <div className="flex items-start justify-between gap-2.5">
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-electricViolet/15 text-[var(--vessel-accent-ink)] flex items-center justify-center shrink-0">
                <HeartHandshake className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="min-w-0 space-y-0.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-sm font-sans font-bold text-glass-primary">
                    {pickLang(
                      lang,
                      "Despedirse con buena onda",
                      "Kind closure",
                      "Despedida numa boa"
                    )}
                  </h3>
                  <TacticalBadge variant="emerald" size="xs">
                    {pickLang(lang, "+5 Respeto", "+5 Respect", "+5 Respeito")}
                  </TacticalBadge>
                </div>
                <p className="text-xs font-sans text-glass-secondary leading-relaxed">
                  {pickLang(
                    lang,
                    "Mandá un mensaje breve con respeto y cerrá el hilo en modo solo lectura.",
                    "Send a respectful note, archive the chat as read-only, and keep zero bad vibes.",
                    "Envie uma mensagem educada e encerre o chat em modo leitura, sem climão."
                  )}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {closureOptions.map((msg) => (
              <StealthChoiceChip
                key={msg.id}
                label={msg.title}
                selected={selectedClosureMessage === msg.text}
                variant="violet"
                activeStyle="tinted"
                size="sm"
                onClick={() => setSelectedClosureMessage(msg.text)}
              />
            ))}
          </div>

          {selectedClosureMessage && (
            <p className="text-xs font-sans text-glass-secondary satin-well-input px-3 py-2 rounded-xl italic leading-relaxed">
              “{selectedClosureMessage}”
            </p>
          )}

          <BrutalistButton
            type="button"
            variant="primary"
            size="default"
            onClick={handleKindClosure}
            disabled={Boolean(appliedAction)}
            className="w-full min-h-[44px]"
          >
            {appliedAction === "closure" ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>
                  {pickLang(
                    lang,
                    "Despedida enviada",
                    "Closure sent",
                    "Despedida enviada"
                  )}
                </span>
              </>
            ) : (
              <span>
                {pickLang(
                  lang,
                  "Despedirse con buena onda",
                  "Send kind closure",
                  "Enviar despedida numa boa"
                )}
              </span>
            )}
          </BrutalistButton>
        </StealthCard>

        {/* 3. BLOQUEAR */}
        <StealthCard
          tone="crimson"
          padding="md"
          radius="xl"
          elevated={false}
          className="space-y-3"
        >
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-bloodNeon/15 text-bloodNeon flex items-center justify-center shrink-0">
              <Ban className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1 space-y-0.5">
              <h3 className="text-sm font-sans font-bold text-glass-primary">
                {pickLang(lang, "Bloquear", "Block", "Bloquear")}
              </h3>
              <p className="text-xs font-sans text-glass-secondary leading-relaxed">
                {pickLang(
                  lang,
                  "Corta el chat al instante, revoca álbumes privados y oculta el perfil del radar.",
                  "Disconnect chat immediately, revoke private albums, and hide from radar.",
                  "Encerra a conversa na hora, revoga álbuns privados e oculta do radar."
                )}
              </p>
            </div>
          </div>

          <BrutalistButton
            type="button"
            variant="danger"
            size="default"
            onClick={handleBlock}
            disabled={Boolean(appliedAction)}
            className="w-full min-h-[44px]"
          >
            {appliedAction === "block" ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>
                  {pickLang(
                    lang,
                    "Perfil bloqueado",
                    "Blocked",
                    "Perfil bloqueado"
                  )}
                </span>
              </>
            ) : (
              <span>
                {pickLang(
                  lang,
                  "Bloquear",
                  "Block profile",
                  "Bloquear perfil"
                )}
              </span>
            )}
          </BrutalistButton>

          <BrutalistButton
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              if (onOpenReport) {
                onOpenReport();
              } else {
                setIsReportSheetOpen(true);
              }
            }}
            disabled={Boolean(appliedAction)}
            data-testid="boundary-report-user-btn"
            className="w-full min-h-[44px] text-[var(--vessel-crimson-ink)] hover:bg-bloodNeon/10"
          >
            <Flag className="w-4 h-4" aria-hidden="true" />
            <span>
              {pickLang(
                lang,
                "¿Incumple las normas? Reportar usuario",
                "Breaking the rules? Report user",
                "Quebrou as regras? Denunciar usuário"
              )}
            </span>
          </BrutalistButton>
        </StealthCard>
      </div>

      {!onOpenReport && (
        <ReportUserSheet
          isOpen={isReportSheetOpen}
          onClose={() => setIsReportSheetOpen(false)}
          targetId={profileId}
          targetName={profile?.codename || profileId}
          targetAvatar={profile?.avatarUrl}
          targetType="user"
          source="boundary"
        />
      )}
    </BrutalistModal>
  );
};
