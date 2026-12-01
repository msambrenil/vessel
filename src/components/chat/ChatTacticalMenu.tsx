"use client";

import React from "react";
import {
  ShieldCheck,
  HeartHandshake,
  ShieldAlert,
  Trash2,
  User,
  SlidersHorizontal,
  Navigation,
  RotateCcw,
  StickyNote,
} from "lucide-react";
import { VesselProfile, UserBoundarySetting } from "@/types/vessel";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { pickLang } from "@/lib/i18n/translations";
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
  onOpenKindClosure: () => void;
  onOpenBoundaryModal: () => void;
  activeBoundary?: UserBoundarySetting | null;
  currentRetention?: "persistent" | "ephemeral";
  onToggleRetention?: () => void;
  onOpenDossier?: () => void;
  onOpenFullProfile: () => void;
  hasPrivateNote?: boolean;
  onOpenPrivateNote?: () => void;
  onOpenCreateDiary?: () => void;
  onOpenEnRoute?: () => void;
  onReactivateUser?: () => void;
  isEncounterValidated?: boolean;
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
  onOpenKindClosure,
  onOpenBoundaryModal,
  activeBoundary,
  onOpenFullProfile,
  hasPrivateNote = false,
  onOpenPrivateNote,
  onOpenEnRoute,
  onReactivateUser,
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
        {/* Perfil & Logística */}
        <div className="grid grid-cols-2 gap-2">
          <TacticalMenuItem
            icon={<User className="w-4 h-4" />}
            iconBgClass="bg-electricViolet/15 text-[var(--vessel-accent-ink)]"
            title={pickLang(language, "Ver perfil", "View profile", "Ver perfil")}
            subtitle={pickLang(language, "Bio y fotos", "Photos & bio", "Bio e fotos")}
            soundEffect="none"
            onClick={() => {
              audioEngine.playPulse();
              onClose();
              onOpenFullProfile();
            }}
            className={`p-2.5 rounded-[16px] satin-surface-card hover:bg-obsidian-hover/70 border-0 ${
              onOpenEnRoute ? "" : "col-span-2"
            }`}
          />

          {onOpenEnRoute && (
            <TacticalMenuItem
              icon={<Navigation className="w-4 h-4" />}
              iconBgClass="bg-sky-500/15 text-sky-600 dark:text-sky-400"
              title={pickLang(language, "Estoy yendo", "I'm on my way", "Estou indo")}
              subtitle={pickLang(language, "Avisar llegada", "En route", "Avisar chegada")}
              soundEffect="none"
              onClick={() => {
                audioEngine.playPulse();
                onClose();
                onOpenEnRoute();
              }}
              className="p-2.5 rounded-[16px] satin-surface-card hover:bg-obsidian-hover/70 border-0"
            />
          )}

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
              className={`p-2.5 rounded-[16px] satin-surface-card hover:bg-obsidian-hover/70 border-0 ${
                onOpenEnRoute ? "col-span-2" : ""
              }`}
            />
          )}
        </div>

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
            icon={<HeartHandshake className="w-4 h-4" />}
            iconBgClass="bg-emerald-500/15 text-[var(--vessel-sage-ink)]"
            title={pickLang(
              language,
              "Despedirse con buena onda",
              "Say goodbye politely",
              "Despedir-se na boa"
            )}
            subtitle={pickLang(
              language,
              "Elegí un mensaje amable para decir que hoy no pinta, sin clavar visto.",
              "Pick a kind message to pass politely without ghosting.",
              "Escolha uma mensagem educada para dizer que hoje não rola, sem dar vácuo."
            )}
            badge={pickLang(language, "+5 Respeto", "+5 Respect", "+5 Respeito")}
            badgeVariant="emerald"
            soundEffect="none"
            onClick={() => {
              audioEngine.playPulse();
              onClose();
              onOpenKindClosure();
            }}
            className="p-2.5 rounded-[16px] bg-emerald-500/10 hover:bg-emerald-500/16 ring-1 ring-inset ring-emerald-500/20 border-0"
          />

          <TacticalMenuItem
            icon={<ShieldAlert className="w-4 h-4" />}
            iconBgClass="bg-electricViolet/15 text-[var(--vessel-accent-ink)]"
            title={pickLang(
              language,
              "Silenciar, pausar o bloquear",
              "Mute, pause or block",
              "Silenciar, pausar ou bloquear"
            )}
            subtitle={pickLang(
              language,
              "Poné la charla en pausa, ocultate de su radar o cortá el contacto.",
              "Mute notifications, pause this chat, or hide from their radar.",
              "Pause a conversa, oculte seu perfil ou corte o contato."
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
