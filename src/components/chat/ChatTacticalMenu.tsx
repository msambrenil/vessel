"use client";

import React from "react";
import {
  ShieldCheck,
  HeartHandshake,
  ShieldAlert,
  Save,
  Lock,
  CheckCircle2,
  MessageSquareHeart,
  Trash2,
  ClipboardList,
  User,
  BookOpen,
  SlidersHorizontal,
  Navigation,
  Calendar,
  RotateCcw,
} from "lucide-react";
import { VesselProfile, UserBoundarySetting } from "@/types/vessel";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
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
  currentRetention: "persistent" | "ephemeral";
  onToggleRetention: () => void;
  onOpenDossier?: () => void;
  onOpenFullProfile: () => void;
  onOpenPrivateNote?: () => void;
  onOpenCreateDiary: () => void;
  onOpenEnRoute?: () => void;
  onReactivateUser?: () => void;
  isEncounterValidated?: boolean;
  onOpenTestimonial: () => void;
  onValidateEncounter: () => void;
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
  currentRetention,
  onToggleRetention,
  onOpenDossier,
  onOpenFullProfile,
  onOpenPrivateNote,
  onOpenCreateDiary,
  onOpenEnRoute,
  onReactivateUser,
  isEncounterValidated,
  onOpenTestimonial,
  onValidateEncounter,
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
            {language === "es"
              ? `Opciones con ${dossierAlias || profile.codename}`
              : `Options with ${dossierAlias || profile.codename}`}
          </span>
          <StealthBadge variant="violet" size="xs" className="shrink-0">
            Vessel
          </StealthBadge>
        </span>
      }
      subtitle={
        language === "es"
          ? "Coordiná para verse, cuidá tu seguridad o manejá este chat"
          : "Plan a meetup, stay safe, or manage this conversation"
      }
      icon={<SlidersHorizontal className="w-4 h-4 text-electricViolet-glow" />}
      closeButtonAriaLabel={
        language === "es" ? "Cerrar menú de opciones" : "Close options menu"
      }
      ariaLabel={
        language === "es"
          ? `Opciones del chat con ${profile.codename}`
          : `Chat options with ${profile.codename}`
      }
    >
      <GlassEffectContainer
        namespace="chat-tactical-menu"
        spacing={8}
        role="menu"
        aria-orientation="vertical"
        className="w-full flex flex-col gap-4"
      >
        {/* Group 1: Safety & Boundaries */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 px-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="text-xs font-sans font-semibold text-glass-secondary">
              {language === "es"
                ? "Tu cuidado y tus tiempos"
                : "Your safety & boundaries"}
            </span>
          </div>

          <TacticalMenuItem
            icon={<HeartHandshake className="w-4 h-4" />}
            iconBgClass="bg-emerald-500/18 text-emerald-400"
            title={
              language === "es"
                ? "Despedirse con buena onda"
                : "Say goodbye politely"
            }
            subtitle={
              language === "es"
                ? "Elegí un mensaje amable para decir que hoy no pinta, sin clavar visto."
                : "Pick a ready-made kind message to pass politely without ghosting."
            }
            badge="+5 Respeto"
            badgeVariant="emerald"
            soundEffect="none"
            onClick={() => {
              audioEngine.playPulse();
              onClose();
              onOpenKindClosure();
            }}
            className="p-2.5 rounded-[16px] bg-emerald-500/10 hover:bg-emerald-500/18 ring-1 ring-inset ring-emerald-500/20 border-0"
          />

          <TacticalMenuItem
            icon={<ShieldAlert className="w-4 h-4" />}
            iconBgClass="bg-electricViolet/18 text-electricViolet-glow"
            title={
              language === "es"
                ? "Silenciar, pausar o bloquear"
                : "Mute, pause or block"
            }
            subtitle={
              language === "es"
                ? "Poné la charla en pausa, ocultate de su radar o cortá el contacto."
                : "Mute notifications, pause this chat, or hide from their radar."
            }
            badge={activeBoundary?.chatStatus}
            badgeVariant="purple"
            soundEffect="none"
            onClick={() => {
              audioEngine.playPulse();
              onClose();
              onOpenBoundaryModal();
            }}
            className="p-2.5 rounded-[16px] bg-electricViolet/10 hover:bg-electricViolet/18 ring-1 ring-inset ring-electricViolet/20 border-0"
          />

          {activeBoundary && activeBoundary.protocol && onReactivateUser && (
            <TacticalMenuItem
              icon={<RotateCcw className="w-4 h-4 text-emerald-400" />}
              iconBgClass="bg-emerald-500/20 text-emerald-400"
              title={language === "es" ? "Reactivar usuario" : "Reactivate user"}
              subtitle={
                language === "es"
                  ? "Restablecer conexión y quitar restricciones"
                  : "Restore connection and remove limits"
              }
              badge={language === "es" ? "RESTABLECER" : "RESTORE"}
              badgeVariant="emerald"
              soundEffect="pulse"
              onClick={() => {
                audioEngine.playSuccess();
                onClose();
                onReactivateUser();
              }}
              className="p-2.5 rounded-[16px] bg-emerald-500/12 hover:bg-emerald-500/22 ring-1 ring-inset ring-emerald-500/25 border-0"
            />
          )}

          <TacticalMenuItem
            icon={
              currentRetention === "persistent" ? (
                <Save className="w-4 h-4" />
              ) : (
                <Lock className="w-4 h-4" />
              )
            }
            iconBgClass="bg-electricViolet/18 text-electricViolet-glow"
            title={
              currentRetention === "persistent"
                ? language === "es"
                  ? "Historial guardado en este teléfono"
                  : "Chat saved on device"
                : language === "es"
                ? "Chat efímero (auto-borrado)"
                : "Ephemeral chat (auto-burn)"
            }
            subtitle={
              currentRetention === "persistent"
                ? language === "es"
                  ? "Tocá para cambiar a efímero y que no guarde historial."
                  : "Tap to switch to auto-burn ephemeral mode."
                : language === "es"
                ? "Tocá para guardar mensajes en almacenamiento local seguro."
                : "Tap to save chat history locally."
            }
            badge={
              currentRetention === "persistent"
                ? language === "es"
                  ? "Guardado"
                  : "Saved"
                : language === "es"
                ? "Efímero"
                : "Burn"
            }
            badgeVariant={
              currentRetention === "persistent" ? "emerald" : "violet"
            }
            soundEffect="pulse"
            onClick={onToggleRetention}
            className="p-2.5 rounded-[16px] satin-surface-card hover:bg-obsidian-hover/70 border-0"
          />
        </div>

        {/* Group 2: Profile, Notes & History */}
        <div className="space-y-2 pt-1">
          <div className="flex items-center gap-1.5 px-1">
            <User className="w-3.5 h-3.5 text-electricViolet-glow shrink-0" />
            <span className="text-xs font-sans font-semibold text-glass-secondary">
              {language === "es"
                ? `Sobre ${dossierAlias || profile.codename}`
                : `About ${dossierAlias || profile.codename}`}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <TacticalMenuItem
              icon={<User className="w-4 h-4" />}
              iconBgClass="bg-electricViolet/18 text-electricViolet-glow"
              title={language === "es" ? "Ver perfil" : "View profile"}
              subtitle={language === "es" ? "Bio y fotos" : "Photos & bio"}
              soundEffect="none"
              onClick={() => {
                audioEngine.playPulse();
                onClose();
                onOpenFullProfile();
              }}
              className="p-2.5 rounded-[16px] satin-surface-card hover:bg-obsidian-hover/70 border-0"
            />

            <TacticalMenuItem
              icon={<BookOpen className="w-4 h-4" />}
              iconBgClass="satin-well-input text-glass-secondary"
              title={language === "es" ? "Nota privada" : "Private note"}
              subtitle={language === "es" ? "Solo vos" : "Only you"}
              soundEffect="none"
              onClick={() => {
                audioEngine.playPulse();
                onClose();
                if (onOpenPrivateNote) {
                  onOpenPrivateNote();
                } else {
                  onOpenCreateDiary();
                }
              }}
              className="p-2.5 rounded-[16px] satin-surface-card hover:bg-obsidian-hover/70 border-0"
            />

            <TacticalMenuItem
              icon={<Calendar className="w-4 h-4" />}
              iconBgClass="bg-electricViolet/18 text-electricViolet-glow"
              title={language === "es" ? "Agendar salida" : "Schedule date"}
              subtitle={language === "es" ? "En tu agenda" : "In your calendar"}
              soundEffect="none"
              onClick={() => {
                audioEngine.playPulse();
                onClose();
                onOpenCreateDiary();
              }}
              className="p-2.5 rounded-[16px] satin-surface-card hover:bg-obsidian-hover/70 border-0"
            />

            {onOpenEnRoute && (
              <TacticalMenuItem
                icon={<Navigation className="w-4 h-4" />}
                iconBgClass="bg-cyan-500/18 text-cyan-400"
                title={language === "es" ? "Estoy yendo" : "I'm on my way"}
                subtitle={language === "es" ? "Avisar en camino" : "En route"}
                soundEffect="none"
                onClick={() => {
                  audioEngine.playPulse();
                  onClose();
                  onOpenEnRoute();
                }}
                className="p-2.5 rounded-[16px] satin-surface-card hover:bg-obsidian-hover/70 border-0"
              />
            )}

            {isEncounterValidated ? (
              <TacticalMenuItem
                icon={<MessageSquareHeart className="w-4 h-4" />}
                iconBgClass="bg-electricViolet/18 text-electricViolet-glow"
                title={language === "es" ? "Dejar reseña" : "Leave review"}
                subtitle={language === "es" ? "Contar qué tal" : "Share review"}
                soundEffect="none"
                onClick={() => {
                  audioEngine.playPulse();
                  onClose();
                  onOpenTestimonial();
                }}
                className="p-2.5 rounded-[16px] bg-electricViolet/12 hover:bg-electricViolet/22 ring-1 ring-inset ring-electricViolet/20 border-0"
              />
            ) : (
              <TacticalMenuItem
                icon={<CheckCircle2 className="w-4 h-4" />}
                iconBgClass="bg-emerald-500/18 text-mintNeon"
                title={language === "es" ? "Nos vimos" : "We met"}
                subtitle={language === "es" ? "Confirmar cita" : "Confirm date"}
                soundEffect="none"
                onClick={() => {
                  audioEngine.playSuccess();
                  onClose();
                  onValidateEncounter();
                }}
                className="p-2.5 rounded-[16px] satin-surface-card hover:bg-obsidian-hover/70 border-0"
              />
            )}

            {hasMessages && (
              <TacticalMenuItem
                icon={<Trash2 className="w-4 h-4" />}
                iconBgClass="bg-bloodNeon/18 text-bloodNeon"
                title={
                  language === "es" ? "Borrar mensajes" : "Clear messages"
                }
                subtitle={
                  language === "es"
                    ? "Vaciar historial de esta charla"
                    : "Empty this chat history"
                }
                soundEffect="none"
                onClick={() => {
                  onClose();
                  onClearMessages();
                }}
                className="col-span-2 p-2.5 rounded-[16px] bg-bloodNeon/10 hover:bg-bloodNeon/18 ring-1 ring-inset ring-bloodNeon/20 border-0"
              />
            )}
          </div>
        </div>
      </GlassEffectContainer>
    </StealthModal>
  );
};
