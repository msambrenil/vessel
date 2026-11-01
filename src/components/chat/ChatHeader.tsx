"use client";

import React from "react";
import {
  ChevronLeft,
  MoreVertical,
  Save,
  Lock,
  CheckCircle2,
  Ghost,
  User,
  Zap,
} from "lucide-react";
import { VesselProfile } from "@/types/vessel";
import { StealthBadge, StealthButton, TacticalAvatar, ScrollEdgeGlassMask } from "@/components/ui";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";

interface ChatHeaderProps {
  profile: VesselProfile;
  dossierAlias?: string;
  language: string;
  currentRetention: "persistent" | "ephemeral";
  isTogglingRetention: boolean;
  onToggleRetention: () => void;
  onClose: () => void;
  onOpenProfile?: () => void;
  onOpenDossier?: () => void;
  onOpenRendezvous: () => void;
  onToggleTacticalMenu: () => void;
  isTacticalMenuOpen: boolean;
  hasActiveRendezvous?: boolean;
}

export const ChatHeader: React.FC<ChatHeaderProps> = ({
  profile,
  dossierAlias,
  language,
  currentRetention,
  isTogglingRetention,
  onToggleRetention,
  onClose,
  onOpenProfile,
  onOpenDossier,
  onOpenRendezvous,
  onToggleTacticalMenu,
  isTacticalMenuOpen,
  hasActiveRendezvous,
}) => {
  const handleOpenProfile = onOpenProfile || onOpenDossier || (() => {});
  const formatDist = (meters?: number) => {
    if (meters === undefined || meters === null) return "Cerca";
    if (meters < 1000) return `${Math.round(meters)}m`;
    return `${(meters / 1000).toFixed(1)}km`;
  };

  const getRoleDisplayLabel = (role?: string) => {
    if (!role) return "Versátil";
    switch (role) {
      case "active":
        return language === "es" ? "Activo" : "Top";
      case "passive":
        return language === "es" ? "Pasivo" : "Bottom";
      case "versatile":
        return language === "es" ? "Versátil" : "Vers";
      case "side":
        return "Side";
      default:
        return role;
    }
  };

  return (
    <header
      data-testid="chat-sticky-header"
      className="flex items-center justify-between p-2.5 sm:p-3 pt-[max(env(safe-area-inset-top,0px),0.625rem)] sm:pt-3 liquid-glass-sticky-bar shadow-card-elevation z-20 shrink-0 text-glass-primary relative"
    >
      <ScrollEdgeGlassMask
        edge="top"
        intensity="soft"
        heightClassName="h-10"
        className="absolute top-full inset-x-0 -z-10"
      />
      <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1">
        {/* Back button (44x44px ergonomic target) */}
        <StealthButton
          variant="ghost"
          size="icon"
          onClick={onClose}
          aria-label={language === "es" ? "Volver a mensajes" : "Back to chats"}
          className="-ml-1 flex-shrink-0"
        >
          <ChevronLeft className="w-5 h-5" />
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
            ariaLabel={
              language === "es"
                ? `Ver perfil de ${profile.codename}`
                : `View profile of ${profile.codename}`
            }
          />
        </div>

        {/* Two-line hierarchical identity summary */}
        <div
          onClick={() => {
            audioEngine.playPulse();
            handleOpenProfile();
          }}
          className="min-w-0 flex-1 flex flex-col justify-center cursor-pointer group"
          title={
            language === "es"
              ? `Ver perfil de ${profile.codename}`
              : `View profile of ${profile.codename}`
          }
        >
          {/* Line 1: Identity, Age & Verification */}
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="text-sm sm:text-base font-sans font-bold text-glass-primary tracking-[-0.015em] leading-tight truncate group-hover:text-electricViolet-glow transition-colors">
              {dossierAlias || profile.codename}
            </span>
            {profile.showAge && (
              <span className="text-xs text-glass-secondary font-sans font-medium leading-tight flex-shrink-0">
                · {profile.age}
              </span>
            )}
            {profile.verification?.isVerified && (
              <span
                title="Perfil Verificado 3D Anti-Bot"
                className="inline-flex items-center flex-shrink-0 text-mintNeon"
              >
                <CheckCircle2 className="w-3.5 h-3.5 fill-mintNeon/20" />
              </span>
            )}
            {profile.isAntiGhost && (
              <span
                title={
                  language === "es"
                    ? `Protocolo Cero Ghosteo • ${profile.respectScore || 98}% Respeto`
                    : `Anti-Ghost Protocol • ${profile.respectScore || 98}% Respect`
                }
                className="inline-flex items-center flex-shrink-0 text-emerald-400"
              >
                <Ghost className="w-3 h-3 stroke-[2.4]" />
              </span>
            )}
          </div>

          {/* Line 2: Role • S2 Distance • Hosting */}
          <div className="text-[11px] font-sans text-glass-secondary font-medium flex items-center gap-1.5 min-w-0 truncate leading-tight pt-0.5">
            <span className="text-glass-primary font-semibold truncate">
              {getRoleDisplayLabel(profile.role)}
            </span>
            <span className="text-glass-muted flex-shrink-0">•</span>
            <span className="font-mono text-glass-secondary flex-shrink-0">
              {profile.discretizedDistance?.displayLabel ||
                formatDist(profile.distanceMeters)}
            </span>
            {profile.hosting && (
              <>
                <span className="text-glass-muted flex-shrink-0">•</span>
                <span className="text-glass-secondary truncate">
                  {profile.hosting}
                </span>
              </>
            )}
            {profile.onTheClock?.isActive && (
              <>
                <span className="text-glass-muted flex-shrink-0">•</span>
                <StealthBadge
                  variant="violet"
                  size="xs"
                  pulse
                  icon={<Zap className="w-2.5 h-2.5 fill-current" />}
                  className="flex-shrink-0 !px-1.5 !py-0"
                >
                  Ya
                </StealthBadge>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Quick actions rail */}
      <div className="flex items-center gap-1 sm:gap-1.5 flex-shrink-0">
        {/* Retention / Ephemeral Mode (Desktop) */}
        <StealthButton
          variant="secondary"
          size="compact"
          soundEffect="none"
          onClick={onToggleRetention}
          className={`hidden md:inline-flex ${
            currentRetention === "persistent"
              ? "!bg-emerald-500/15 !text-emerald-400 hover:!bg-emerald-500/25"
              : "!bg-electricViolet/20 !text-electricViolet-glow hover:!bg-electricViolet/30"
          }`}
          title={
            currentRetention === "persistent"
              ? language === "es"
                ? "Historial guardado en el celu"
                : "History saved"
              : language === "es"
              ? "Chat efímero (se borra al salir)"
              : "Ephemeral mode"
          }
        >
          {currentRetention === "persistent" ? (
            <Save
              className={`w-3.5 h-3.5 ${isTogglingRetention ? "animate-spin" : ""}`}
            />
          ) : (
            <Lock
              className={`w-3.5 h-3.5 ${isTogglingRetention ? "animate-spin" : ""}`}
            />
          )}
          <span className="hidden lg:inline">
            {currentRetention === "persistent"
              ? language === "es"
                ? "Guardado"
                : "Saved"
              : language === "es"
              ? "Efímero"
              : "Burn"}
          </span>
        </StealthButton>

        {/* Ver Perfil Completo (Desktop) */}
        <StealthButton
          variant="secondary"
          size="compact"
          onClick={handleOpenProfile}
          aria-label={language === "es" ? "Ver Perfil" : "View Profile"}
          className="hidden md:inline-flex"
          title={
            language === "es"
              ? `Ver perfil completo de ${profile.codename}`
              : `View full profile of ${profile.codename}`
          }
        >
          <User className="w-3.5 h-3.5" />
          <span>
            {language === "es" ? "Ver Perfil" : "View Profile"}
          </span>
        </StealthButton>

        {/* Coordinar Encuentro (Punto Canónico) */}
        <StealthButton
          variant={hasActiveRendezvous ? "danger" : "primary"}
          size="compact"
          onClick={onOpenRendezvous}
          aria-label={
            hasActiveRendezvous
              ? language === "es"
                ? "PIN de encuentro activo"
                : "Active PIN"
              : language === "es"
              ? "Coordinar cita segura"
              : "Plan Meetup"
          }
          className={
            hasActiveRendezvous
              ? "!bg-bloodNeon/20 !text-bloodNeon hover:!bg-bloodNeon/30 shadow-[0_0_12px_rgba(244,63,94,0.3)] animate-pulse"
              : "shadow-violet-soft"
          }
          title={language === "es" ? "Coordinar Encuentro (Sintonía + Lugar + Waypoints)" : "Plan Meetup"}
        >
          <Zap className="w-3.5 h-3.5 fill-current shrink-0" />
          <span className="truncate">
            {hasActiveRendezvous
              ? language === "es"
                ? "PIN Activo"
                : "Active PIN"
              : language === "es"
              ? "Coordinar"
              : "Meetup"}
          </span>
        </StealthButton>

        {/* Tactical More Actions Menu */}
        <StealthButton
          variant={isTacticalMenuOpen ? "primary" : "secondary"}
          size="compact-icon"
          onClick={onToggleTacticalMenu}
          aria-label="Más herramientas tácticas"
          aria-expanded={isTacticalMenuOpen}
          title={language === "es" ? "Más opciones" : "More options"}
        >
          <MoreVertical className="w-4 h-4" />
        </StealthButton>
      </div>
    </header>
  );
};
