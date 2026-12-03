"use client";

import React from "react";
import {
  ShieldCheck,
  ShieldAlert,
  Trash2,
  SlidersHorizontal,
  RotateCcw,
  StickyNote,
  MessageSquareHeart,
  Flag,
} from "lucide-react";
import { VesselProfile, UserBoundarySetting } from "@/types/vessel";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { pickLang } from "@/lib/i18n/localize";
import {
  GlassEffectContainer,
  StealthBadge,
  StealthModal,
  TacticalMenuItem,
} from "@/components/ui";

interface ChatTacticalMenuProps {
  isOpen: boolean;
  onClose: () => void;
  profile: VesselProfile;
  dossierAlias?: string;
  language: string;
  onOpenKindClosure?: () => void;
  onOpenBoundaryModal: () => void;
  onOpenReport?: () => void;
  activeBoundary?: UserBoundarySetting | null;
  currentRetention?: "persistent" | "ephemeral";
  onToggleRetention?: () => void;
  onOpenDossier?: () => void;
  onOpenFullProfile?: () => void;
  hasPrivateNote?: boolean;
  onOpenPrivateNote?: () => void;
  onOpenCreateDiary?: () => void;
  onOpenEnRoute?: () => void;
  onReactivateUser?: () => void;
  isEncounterValidated?: boolean;
  canLeaveTestimonial?: boolean;
  testimonialFromPact?: boolean;
  onOpenTestimonial?: () => void;
  onValidateEncounter?: () => void;
  hasMessages: boolean;
  onClearMessages: () => void;
}

export const ChatTacticalMenu: React.FC<ChatTacticalMenuProps> = ({
  isOpen,
  onClose,
  profile,
  dossierAlias,
  language,
  onOpenBoundaryModal,
  onOpenReport,
  activeBoundary,
  hasPrivateNote = false,
  onOpenPrivateNote,
  onReactivateUser,
  canLeaveTestimonial = false,
  testimonialFromPact = false,
  onOpenTestimonial,
  hasMessages,
  onClearMessages,
}) => {
  return (
    <StealthModal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="md"
      title={
        <span className="inline-flex items-center gap-2 min-w-0">
          <span className="truncate">
            {pickLang(
              language,
              `Opciones con ${dossierAlias || profile.codename}`,
              `Options with ${dossierAlias || profile.codename}`,
              `Opções com ${dossierAlias || profile.codename}`
            )}
          </span>
          <StealthBadge variant="violet" size="xs" className="shrink-0">
            Vessel
          </StealthBadge>
        </span>
      }
      subtitle={pickLang(
        language,
        "Acciones rápidas de perfil, privacidad y cierre",
        "Quick profile, privacy, and closure actions",
        "Ações rápidas de perfil, privacidade e encerramento"
      )}
      icon={
        <SlidersHorizontal
          className="w-4 h-4 text-[var(--vessel-accent-ink)]"
          aria-hidden="true"
        />
      }
      closeButtonAriaLabel={pickLang(
        language,
        "Cerrar menú de opciones",
        "Close options menu",
        "Fechar menu de opções"
      )}
      ariaLabel={pickLang(
        language,
        `Opciones del chat con ${profile.codename}`,
        `Chat options with ${profile.codename}`,
        `Opções do chat com ${profile.codename}`
      )}
    >
      <GlassEffectContainer
        namespace="chat-tactical-menu"
        spacing={8}
        role="menu"
        aria-orientation="vertical"
        className="w-full flex flex-col gap-4"
      >
        {/* Nota privada & Testimonios */}
        {(onOpenPrivateNote || onOpenTestimonial) && (
          <div className="space-y-2">
            {onOpenPrivateNote && (
              <TacticalMenuItem
                icon={<StickyNote className="w-4 h-4" />}
                iconBgClass="bg-amber-500/15 text-[var(--vessel-amber-ink)]"
                title={
                  hasPrivateNote
                    ? pickLang(language, "Editar nota privada", "Edit private note", "Editar nota privada")
                    : pickLang(language, "Nota privada", "Private note", "Nota privada")
                }
                subtitle={pickLang(
                  language,
                  "Solo vos · Apodo o recordatorio",
                  "Only you · Alias or reminder",
                  "Só você · Apelido ou lembrete"
                )}
                badge={
                  hasPrivateNote
                    ? pickLang(language, "Guardada", "Saved", "Salva")
                    : undefined
                }
                badgeVariant="amber"
                soundEffect="none"
                onClick={() => {
                  audioEngine.playPulse();
                  onClose();
                  onOpenPrivateNote();
                }}
                className="p-2.5 rounded-[16px] satin-surface-card hover:bg-obsidian-hover/70 border-0"
              />
            )}

            {onOpenTestimonial && (
              <TacticalMenuItem
                icon={<MessageSquareHeart className="w-4 h-4" />}
                iconBgClass={
                  canLeaveTestimonial
                    ? "bg-electricViolet/18 text-[var(--vessel-accent-ink)]"
                    : "bg-concrete/30 text-glass-muted"
                }
                title={pickLang(language, "Dejar testimonio", "Write testimonial", "Deixar depoimento")}
                subtitle={
                  canLeaveTestimonial
                    ? pickLang(
                        language,
                        "Doble consentimiento · Solo se publica si lo aprueba",
                        "Double consent · Published only if approved",
                        "Duplo consentimento · Só publica se aprovar"
                      )
                    : pickLang(
                        language,
                        "Chateá mutuamente o concretá un pacto para habilitarlo",
                        "Chat mutually or complete a pact to unlock",
                        "Converse mutuamente ou conclua um pacto para liberar"
                      )
                }
                badge={
                  canLeaveTestimonial
                    ? testimonialFromPact
                      ? pickLang(language, "Encuentro pactado", "Pact verified", "Encontro pactado")
                      : pickLang(language, "Habilitado", "Unlocked", "Liberado")
                    : undefined
                }
                badgeVariant={testimonialFromPact ? "emerald" : "violet"}
                disabled={!canLeaveTestimonial}
                soundEffect="none"
                onClick={() => {
                  if (!canLeaveTestimonial) return;
                  audioEngine.playPulse();
                  onClose();
                  onOpenTestimonial();
                }}
                className={`p-2.5 rounded-[16px] satin-surface-card hover:bg-obsidian-hover/70 border-0 ${
                  !canLeaveTestimonial ? "opacity-60" : ""
                }`}
              />
            )}
          </div>
        )}

        {/* Cuidado, Despedida & Límites */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 px-1">
            <ShieldCheck
              className="w-3.5 h-3.5 text-[var(--vessel-sage-ink)] shrink-0"
              aria-hidden="true"
            />
            <span className="text-xs font-sans font-semibold text-glass-secondary">
              {pickLang(
                language,
                "Tu cuidado y tus tiempos",
                "Your safety & boundaries",
                "Seu cuidado e seu ritmo"
              )}
            </span>
          </div>

          <TacticalMenuItem
            icon={<ShieldAlert className="w-4 h-4" />}
            iconBgClass="bg-electricViolet/15 text-[var(--vessel-accent-ink)]"
            title={pickLang(
              language,
              "Despedirse, pausar o bloquear",
              "Say goodbye, pause or block",
              "Despedir-se, pausar ou bloquear"
            )}
            subtitle={pickLang(
              language,
              "Enviá despedida con buena onda (+5 Respeto), silenciá la charla o bloqueá.",
              "Send a kind goodbye (+5 Respect), mute notifications, or block.",
              "Envie despedida numa boa (+5 Respeito), silencie ou bloqueie."
            )}
            badge={activeBoundary?.chatStatus}
            badgeVariant="purple"
            soundEffect="none"
            onClick={() => {
              audioEngine.playPulse();
              onClose();
              onOpenBoundaryModal();
            }}
            className="p-2.5 rounded-[16px] bg-electricViolet/10 hover:bg-electricViolet/16 ring-1 ring-inset ring-electricViolet/20 border-0"
          />

          {onOpenReport && (
            <TacticalMenuItem
              icon={<Flag className="w-4 h-4" />}
              iconBgClass="bg-bloodNeon/16 text-bloodNeon"
              title={pickLang(
                language,
                `Reportar a ${dossierAlias || profile.codename}`,
                `Report ${dossierAlias || profile.codename}`,
                `Denunciar ${dossierAlias || profile.codename}`
              )}
              subtitle={pickLang(
                language,
                "Denunciar acoso, perfil falso o contenido sin consentimiento",
                "Report harassment, fake profile, or non-consensual content",
                "Denunciar assédio, perfil falso ou conteúdo sem consentimento"
              )}
              soundEffect="none"
              onClick={() => {
                audioEngine.playPulse();
                onClose();
                onOpenReport();
              }}
              className="p-2.5 rounded-[16px] bg-bloodNeon/10 hover:bg-bloodNeon/16 ring-1 ring-inset ring-bloodNeon/20 border-0"
            />
          )}

          {activeBoundary && activeBoundary.protocol && onReactivateUser && (
            <TacticalMenuItem
              icon={<RotateCcw className="w-4 h-4" />}
              iconBgClass="bg-emerald-500/18 text-[var(--vessel-sage-ink)]"
              title={pickLang(language, "Reactivar usuario", "Reactivate user", "Reativar usuário")}
              subtitle={pickLang(
                language,
                "Restablecer conexión y quitar restricciones",
                "Restore connection and remove limits",
                "Restabelecer conexão e remover restrições"
              )}
              badge={pickLang(language, "Restablecer", "Restore", "Restaurar")}
              badgeVariant="emerald"
              soundEffect="pulse"
              onClick={() => {
                audioEngine.playSuccess();
                onClose();
                onReactivateUser();
              }}
              className="p-2.5 rounded-[16px] bg-emerald-500/12 hover:bg-emerald-500/20 ring-1 ring-inset ring-emerald-500/25 border-0"
            />
          )}
        </div>

        {/* Vaciar mensajes */}
        {hasMessages && (
          <div className="space-y-2">
            <TacticalMenuItem
              icon={<Trash2 className="w-4 h-4" />}
              iconBgClass="bg-bloodNeon/16 text-bloodNeon"
              title={pickLang(language, "Borrar mensajes", "Clear messages", "Apagar mensagens")}
              subtitle={pickLang(
                language,
                "Vaciar historial de esta charla en este dispositivo",
                "Empty this chat history on your device",
                "Limpar histórico desta conversa neste aparelho"
              )}
              soundEffect="none"
              onClick={() => {
                onClose();
                onClearMessages();
              }}
              className="p-2.5 rounded-[16px] bg-bloodNeon/10 hover:bg-bloodNeon/16 ring-1 ring-inset ring-bloodNeon/20 border-0"
            />
          </div>
        )}
      </GlassEffectContainer>
    </StealthModal>
  );
};
