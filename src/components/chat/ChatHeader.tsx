"use client";

import React from "react";
import {
  ChevronLeft,
  MoreVertical,
  CheckCircle2,
  Ghost,
  User,
  Zap,
  StickyNote,
  X,
} from "lucide-react";
import { SupportedLanguage, VesselProfile } from "@/types/vessel";
import {
  StealthButton,
  TacticalAvatar,
  ScrollEdgeGlassMask,
  GlassEffectUnion,
} from "@/components/ui";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { pickLang } from "@/lib/i18n/translations";

interface ChatHeaderProps {
  profile: VesselProfile;
  dossierAlias?: string;
  language: SupportedLanguage | string;
  currentRetention?: "persistent" | "ephemeral";
  isTogglingRetention?: boolean;
  onToggleRetention?: () => void;
  onClose: () => void;
  onOpenProfile?: () => void;
  onOpenDossier?: () => void;
  hasPrivateNote?: boolean;
  onOpenPrivateNote?: () => void;
  onOpenRendezvous: () => void;
  onToggleTacticalMenu: () => void;
  isTacticalMenuOpen: boolean;
  hasActiveRendezvous?: boolean;
}

export const ChatHeader: React.FC<ChatHeaderProps> = ({
  profile,
  dossierAlias,
  language,
  onClose,
  onOpenProfile,
  onOpenDossier,
  hasPrivateNote = false,
  onOpenPrivateNote,
  onOpenRendezvous,
  onToggleTacticalMenu,
  isTacticalMenuOpen,
  hasActiveRendezvous,
}) => {
  const handleOpenProfile = onOpenProfile || onOpenDossier || (() => {});
  const formatDist = (meters?: number) => {
    if (meters === undefined || meters === null)
      return pickLang(language, "Cerca", "Nearby", "Perto");
    if (meters < 1000) return `${Math.round(meters)}m`;
    return `${(meters / 1000).toFixed(1)}km`;
  };

  const getRoleDisplayLabel = (role?: string) => {
    if (!role) return "Versátil";
    switch (role) {
      case "active":
        return pickLang(language, "Activo", "Top", "Ativo");
      case "passive":
        return pickLang(language, "Pasivo", "Bottom", "Passivo");
      case "versatile":
        return pickLang(language, "Versátil", "Vers", "Versátil");
      case "side":
        return "Side";
      default:
        return role;
    }
  };

  return (
    <header
      data-testid="chat-sticky-header"
      className="flex items-center justify-between gap-2 p-2.5 sm:p-3 lg:px-4 pt-[max(env(safe-area-inset-top,0px),0.625rem)] sm:pt-3 liquid-glass-sticky-bar shadow-card-elevation z-20 shrink-0 text-glass-primary relative"
    >
      <ScrollEdgeGlassMask
        edge="top"
        intensity="soft"
        heightClassName="h-10"
        className="absolute top-full inset-x-0 -z-10"
      />
      <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1">
        {/* Back button (Mobile only; Desktop uses right close X / Esc) */}
        <StealthButton
          variant="ghost"
          size="icon"
          onClick={onClose}
          aria-label={pickLang(
            language,
            "Volver a mensajes",
            "Back to chats",
            "Voltar às conversas"
          )}
          className="-ml-1 flex-shrink-0 lg:hidden"
        >
          <ChevronLeft className="w-5 h-5" aria-hidden="true" />
        </StealthButton>

        {/* Integrated tactical avatar */}
        <div className="relative flex-shrink-0">
          <TacticalAvatar
            src={profile.avatarUrl}
            alt={profile.codename}
            codename={profile.codename}
            size="sm"
            borderVariant={
              profile.bodyState === "open"
                ? "emerald"
                : profile.bodyState === "occupied"
                ? "blood"
                : "violet"
            }
            isFogMode={profile.isFogMode}
            onClick={handleOpenProfile}
            soundEffect="pulse"
            ariaLabel={pickLang(
              language,
              `Ver perfil de ${profile.codename}`,
              `View profile of ${profile.codename}`,
              `Ver perfil de ${profile.codename}`
            )}
          />
        </div>

        {/* Semantic Two-line Identity Summary Button */}
        <button
          type="button"
          onClick={() => {
            audioEngine.playPulse();
            handleOpenProfile();
          }}
          className="min-w-0 flex-1 flex flex-col justify-center text-left cursor-pointer group border-0 bg-transparent p-0.5 -m-0.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary touch-manipulation"
          aria-label={pickLang(
            language,
            `Abrir ficha de ${dossierAlias || profile.codename}`,
            `Open profile of ${dossierAlias || profile.codename}`,
            `Abrir perfil de ${dossierAlias || profile.codename}`
          )}
          title={pickLang(
            language,
            `Ver perfil de ${profile.codename}`,
            `View profile of ${profile.codename}`,
            `Ver perfil de ${profile.codename}`
          )}
        >
          <div className="flex items-center gap-1.5 min-w-0 w-full">
            <span className="text-sm sm:text-base font-sans font-bold text-glass-primary tracking-[-0.015em] leading-tight truncate group-hover:text-[var(--vessel-accent-ink)] transition-colors">
              {dossierAlias || profile.codename}
            </span>
            {profile.showAge && (
              <span className="text-xs text-glass-secondary font-sans tabular-nums font-medium leading-tight flex-shrink-0">
                · {profile.age}
              </span>
            )}
            {profile.verification?.isVerified && (
              <span
                title={pickLang(
                  language,
                  "Perfil verificado anti-bot",
                  "Verified profile",
                  "Perfil verificado"
                )}
                className="inline-flex items-center flex-shrink-0 text-[var(--vessel-sage-ink)]"
              >
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            )}
            {profile.isAntiGhost && (
              <span
                title={pickLang(
                  language,
                  `Protocolo Cero Ghosteo · ${profile.respectScore || 98}% Respeto`,
                  `Anti-Ghost Protocol · ${profile.respectScore || 98}% Respect`,
                  `Protocolo Zero Bolo · ${profile.respectScore || 98}% Respeito`
                )}
                className="inline-flex items-center flex-shrink-0 text-[var(--vessel-sage-ink)]"
              >
                <Ghost className="w-3.5 h-3.5 stroke-[2.2]" aria-hidden="true" />
              </span>
            )}
          </div>

          <div className="text-[11px] font-sans text-glass-secondary font-medium flex items-center gap-1.5 min-w-0 truncate leading-tight pt-0.5">
            <span className="text-glass-primary font-semibold flex-shrink-0">
              {getRoleDisplayLabel(profile.role)}
            </span>
            <span className="text-glass-muted flex-shrink-0" aria-hidden="true">
              ·
            </span>
            <span className="font-sans tabular-nums text-glass-secondary flex-shrink-0">
              {profile.discretizedDistance?.displayLabel ||
                formatDist(profile.distanceMeters)}
            </span>
          </div>
        </button>
      </div>

      {/* Grouped Quick Actions Rail (Liquid Morph GlassEffectUnion) */}
      <div className="flex items-center gap-1.5 flex-shrink-0">
        <GlassEffectUnion
          unionId="chat-header-actions"
          material="satin"
          divided={false}
          shape="control"
          className="flex items-center gap-1 p-0.5 flex-shrink-0"
        >
          {/* Desktop-only quick controls */}
          <div className="hidden md:flex items-center gap-1 flex-shrink-0">
            <StealthButton
              variant="secondary"
              size="compact"
              onClick={handleOpenProfile}
              aria-label={pickLang(
                language,
                "Ver Perfil",
                "View Profile",
                "Ver Perfil"
              )}
              title={pickLang(
                language,
                `Ver perfil completo de ${profile.codename}`,
                `View full profile of ${profile.codename}`,
                `Ver perfil completo de ${profile.codename}`
              )}
            >
              <User className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {pickLang(language, "Ver Perfil", "View Profile", "Ver Perfil")}
              </span>
            </StealthButton>
          </div>

          {/* Coordinate Encounter (Primary CTA) */}
          <StealthButton
            variant={hasActiveRendezvous ? "danger" : "primary"}
            size="compact"
            onClick={onOpenRendezvous}
            aria-label={
              hasActiveRendezvous
                ? pickLang(
                    language,
                    "PIN de encuentro activo",
                    "Active PIN",
                    "PIN de encontro ativo"
                  )
                : pickLang(
                    language,
                    "Coordinar cita segura",
                    "Plan Meetup",
                    "Combinar encontro"
                  )
            }
            className={
              hasActiveRendezvous
                ? "!bg-bloodNeon/18 !text-bloodNeon hover:!bg-bloodNeon/26 animate-pulse"
                : "shadow-violet-soft"
            }
            title={pickLang(
              language,
              "Coordinar Encuentro (Sintonía + Lugar + Waypoints)",
              "Plan Meetup",
              "Combinar Encontro"
            )}
          >
            <Zap className="w-3.5 h-3.5 fill-current shrink-0" aria-hidden="true" />
            <span className="truncate">
              {hasActiveRendezvous
                ? pickLang(language, "PIN Activo", "Active PIN", "PIN Ativo")
                : pickLang(language, "Coordinar", "Meetup", "Combinar")}
            </span>
          </StealthButton>

          {/* Desktop quick private note shortcut */}
          {onOpenPrivateNote && (
            <StealthButton
              variant="secondary"
              size="compact-icon"
              data-testid="chat-header-private-note-btn"
              onClick={onOpenPrivateNote}
              aria-label={
                hasPrivateNote
                  ? pickLang(
                      language,
                      "Editar nota privada",
                      "Edit private note",
                      "Editar nota privada"
                    )
                  : pickLang(
                      language,
                      "Nota privada",
                      "Private note",
                      "Nota privada"
                    )
              }
              title={
                hasPrivateNote
                  ? pickLang(
                      language,
                      "Editar nota privada",
                      "Edit private note",
                      "Editar nota privada"
                    )
                  : pickLang(
                      language,
                      "Agregar nota privada",
                      "Add private note",
                      "Adicionar nota privada"
                    )
              }
              className={`hidden sm:inline-flex relative ${
                hasPrivateNote ? "!text-[var(--vessel-amber-ink)]" : ""
              }`}
            >
              <StickyNote className="w-4 h-4" aria-hidden="true" />
              {hasPrivateNote && (
                <span
                  className="w-1.5 h-1.5 rounded-full bg-amber-400 absolute top-1.5 right-1.5"
                  aria-hidden="true"
                />
              )}
            </StealthButton>
          )}

          {/* Tactical More Actions Menu */}
          <StealthButton
            variant={isTacticalMenuOpen ? "primary" : "secondary"}
            size="compact-icon"
            onClick={onToggleTacticalMenu}
            aria-label={pickLang(
              language,
              "Más herramientas tácticas",
              "More options",
              "Mais opções"
            )}
            aria-expanded={isTacticalMenuOpen}
            title={pickLang(
              language,
              "Más opciones",
              "More options",
              "Mais opções"
            )}
          >
            <MoreVertical className="w-4 h-4" aria-hidden="true" />
          </StealthButton>
        </GlassEffectUnion>

        {/* Desktop Close X (replaces left Back on lg+) */}
        <StealthButton
          variant="ghost"
          size="compact-icon"
          onClick={onClose}
          data-testid="chat-desktop-close-btn"
          aria-label={pickLang(
            language,
            "Cerrar chat",
            "Close chat",
            "Fechar conversa"
          )}
          title={`${pickLang(
            language,
            "Cerrar",
            "Close",
            "Fechar"
          )} (Esc)`}
          className="hidden lg:inline-flex !w-9 !h-9 rounded-full"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </StealthButton>
      </div>
    </header>
  );
};
