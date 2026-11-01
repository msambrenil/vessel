"use client";

import React from "react";
import { VesselProfile } from "@/types/vessel";
import { useSettings, useRadarMatrix, useDiary, useLogistics } from "@/context/VesselContext";
import {
  Navigation,
  BookOpen,
  ExternalLink,
  Zap,
  Home,
} from "lucide-react";
import { VerificationBadge } from "@/components/auth/VerificationBadge";
import { AntiGhostBadge } from "@/components/auth/AntiGhostBadge";
import { DOSSIER_VERDICT_CONFIG } from "@/data/dossierCatalog";
import { getRoleDisplayLabel } from "@/data/roleActionCatalog";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  BrutalistButton,
  StealthCard,
  StealthDrawer,
} from "@/components/ui";

interface ChatProfileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  profile: VesselProfile;
  onOpenRendezvousSheet: () => void;
}

export const ChatProfileDrawer: React.FC<ChatProfileDrawerProps> = ({
  isOpen,
  onClose,
  profile,
  onOpenRendezvousSheet,
}) => {
  const { language, formatDist, t } = useSettings();
  const { setSelectedProfile } = useRadarMatrix();
  const { getProfileDossier, openCreateDiaryModal } = useDiary();
  const { openEnRouteModal } = useLogistics();

  const dossier = getProfileDossier ? getProfileDossier(profile.id) : null;

  return (
    <StealthDrawer
      isOpen={isOpen}
      onClose={onClose}
      side="right"
      widthClassName="w-full max-w-sm"
      title={
        <span className="inline-flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-electricViolet animate-pulse shadow-violet-soft shrink-0" />
          <span className="font-mono text-xs font-black uppercase tracking-wider text-glass-primary">
            {t.chat.tacticalDossierTitle || (language === "es" ? "Ficha del chongo" : "Dossier & Bio")}
          </span>
        </span>
      }
      closeButtonAriaLabel={language === "es" ? "Cerrar ficha" : "Close"}
      ariaLabel={language === "es" ? `Ficha de ${profile.codename}` : `Bio of ${profile.codename}`}
      testId="chat-profile-drawer"
      contentClassName="space-y-4"
    >
      {/* Foto Principal — Cinema Surface Isolation (4:5 portrait) */}
      <div
        data-cinema-surface="true"
        onClick={() => {
          audioEngine.playPulse();
          setSelectedProfile(profile);
        }}
        className="relative rounded-2xl overflow-hidden aspect-[4/5] border-0 transition-all cursor-pointer group shadow-card-elevation bg-[#060608]"
        title={language === "es" ? "Tocá para ver perfil y fotos completas" : "Tap to view full profile"}
      >
        {profile.avatarUrl ? (
          <img
            src={profile.avatarUrl}
            alt={profile.codename}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            crossOrigin="anonymous"
            className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 ${
              profile.isFogMode ? "filter blur-[4px] scale-105" : ""
            }`}
            onError={(e) => {
              e.currentTarget.style.display = "none";
              const fallback = e.currentTarget.nextElementSibling as HTMLElement;
              if (fallback) fallback.style.display = "flex";
            }}
          />
        ) : null}
        <div
          className={`w-full h-full flex items-center justify-center font-mono font-black text-2xl bg-purple-950/80 text-electricViolet-glow ${
            profile.avatarUrl ? "hidden" : "flex"
          }`}
        >
          {(profile.codename || "??").slice(0, 2).toUpperCase()}
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent pointer-events-none" />

        <div className="absolute bottom-3 inset-x-3 text-left">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-base font-black text-white leading-tight">
              {dossier?.customAlias || profile.codename}
            </span>
            {profile.showAge && (
              <span className="text-xs font-mono text-neutral-300">
                · {profile.age}
              </span>
            )}
          </div>
          <div className="text-[11px] font-mono text-electricViolet-glow font-bold pt-0.5">
            {getRoleDisplayLabel(profile.role, language)} · {formatDist(profile.distanceMeters)}
          </div>
          {profile.hosting && (
            <div className="text-[10px] text-neutral-300 font-mono pt-0.5 flex items-center gap-1">
              <Home className="w-3 h-3 text-emerald-400 shrink-0" />
              <span>{profile.hosting}</span>
            </div>
          )}
        </div>
      </div>

      {/* Badges de Confianza y Respeto (Dual-Appearance Liquid Glass) */}
      <StealthCard tone="glass" padding="sm" radius="lg" elevated={false} className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-xs font-bold text-glass-primary block">
            {language === "es" ? "Puntaje de Respeto" : "Respect Score"}
          </span>
          <span className="font-mono font-bold text-mintNeon">
            {profile.respectScore || 98}%
          </span>
        </div>
        <div className="w-full bg-concrete/70 h-1.5 rounded-full overflow-hidden">
          <div
            className="bg-mintNeon h-full rounded-full transition-all"
            style={{ width: `${profile.respectScore || 98}%` }}
          />
        </div>

        <div className="flex items-center gap-1.5 flex-wrap pt-1">
          {profile.verification?.isVerified && (
            <VerificationBadge verification={profile.verification} size="xs" showLabel />
          )}
          {profile.isAntiGhost && (
            <AntiGhostBadge
              respectScore={profile.respectScore}
              responseRateMinutes={profile.responseRateMinutes}
              size="xs"
              showLabel
            />
          )}
          {dossier?.rating && DOSSIER_VERDICT_CONFIG[dossier.rating] && (
            <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-md flex items-center gap-1 border-0 shadow-xs ${DOSSIER_VERDICT_CONFIG[dossier.rating].badgeColor}`}>
              <span>{DOSSIER_VERDICT_CONFIG[dossier.rating].icon}</span>
              <span>{DOSSIER_VERDICT_CONFIG[dossier.rating].shortTag[language]}</span>
            </span>
          )}
        </div>
      </StealthCard>

      {/* Suite de Acciones Rápidas */}
      <div className="space-y-1.5 pt-1">
        <span className="text-[10px] font-mono font-bold text-glass-muted uppercase tracking-wider block px-1">
          {t.chat.meetupSafetyTitle || (language === "es" ? "Encuentro y Cuidado" : "Meetup & Safety")}
        </span>

        {/* Coordinar Encuentro */}
        <BrutalistButton
          type="button"
          variant="tactical"
          onClick={() => {
            audioEngine.playPulse();
            onOpenRendezvousSheet();
            onClose();
          }}
          className="w-full flex items-center justify-between p-2.5 !rounded-xl text-xs font-mono font-bold transition-all cursor-pointer active:scale-98 text-left h-auto"
        >
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-electricViolet-glow" />
            <span className="text-[11px]">{t.chat.planMeetupBtn || (language === "es" ? "Coordinar Encuentro" : "Plan Meetup")}</span>
          </div>
          <span className="text-[9px] text-electricViolet-glow">{t.chat.planMeetupSub || (language === "es" ? "Todo en 1" : "All-in-1")}</span>
        </BrutalistButton>

        {/* Estoy yendo */}
        <BrutalistButton
          type="button"
          variant="glass"
          onClick={() => {
            audioEngine.playPulse();
            openEnRouteModal(profile);
          }}
          className="w-full flex items-center justify-between p-2.5 !rounded-xl text-glass-primary text-xs font-mono font-bold transition-all cursor-pointer active:scale-98 text-left h-auto"
        >
          <div className="flex items-center gap-2">
            <Navigation className="w-4 h-4 text-cyan-400" />
            <span className="text-[11px]">{t.chat.imOnMyWayBtn || (language === "es" ? "Estoy yendo" : "I'm on my way")}</span>
          </div>
          <span className="text-[9px] text-glass-muted">{t.chat.imOnMyWaySub || (language === "es" ? "En viaje" : "En route")}</span>
        </BrutalistButton>

        {/* Guardar Nota Privada */}
        <BrutalistButton
          type="button"
          variant="glass"
          onClick={() => {
            audioEngine.playPulse();
            openCreateDiaryModal(profile.id);
          }}
          className="w-full flex items-center justify-between p-2.5 !rounded-xl text-glass-primary text-xs font-mono font-bold transition-all cursor-pointer active:scale-98 text-left h-auto"
        >
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-electricViolet-glow" />
            <span className="text-[11px]">{t.chat.privateNoteBtn || (language === "es" ? "Guardar Nota Privada" : "Save Private Note")}</span>
          </div>
          <span className="text-[9px] text-glass-muted">{t.chat.privateNoteSub || (language === "es" ? "Solo vos" : "Private")}</span>
        </BrutalistButton>

        {/* Botón Ver Perfil Completo */}
        <BrutalistButton
          type="button"
          variant="glass-prominent"
          onClick={() => {
            audioEngine.playPulse();
            setSelectedProfile(profile);
          }}
          className="w-full py-2.5 px-3 !rounded-xl uppercase transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-98 mt-2 h-auto text-xs font-mono font-bold"
        >
          <span>{t.chat.viewFullProfileCta || (language === "es" ? "Ver perfil y fotos" : "View full profile")}</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </BrutalistButton>
      </div>
    </StealthDrawer>
  );
};
