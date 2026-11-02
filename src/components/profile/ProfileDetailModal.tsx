"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { VesselProfile } from "@/types/vessel";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import {
  useRadarMatrix,
  useChat,
  useDiary,
  useLogistics,
  useAuth,
  useSettings,
  usePact,
} from "@/context/VesselContext";

import { hasHostingCapability } from "@/lib/geo/mobility";
import { PrivateVault } from "./PrivateVault";
import { TestimonialsSection } from "./TestimonialsSection";
import {
  X,
  Lock,
  ShieldCheck,
  ShieldAlert,
  Volume2,
  Play,
  Pause,
  MessageSquare,
  ChevronLeft,
  ChevronRight,
  Car,
  Home,
  EyeOff,
  CheckCircle2,
  User,
  BookOpen,
  Edit3,
  Flame,
  Zap,
  Camera,
  Star,
} from "lucide-react";
import { VerificationBadge } from "@/components/auth/VerificationBadge";
import { AntiGhostBadge } from "@/components/auth/AntiGhostBadge";
import { ENERGY_VIBE_CATALOG } from "@/data/energyCatalog";
import { BoundaryManagerModal } from "@/components/chat/BoundaryManagerModal";
import { getRoleDisplayLabel, getRoleActionMeta } from "@/data/roleActionCatalog";
import { ProfileDossierSection } from "./ProfileDossierSection";
import { ProfileGlanceHero } from "./ProfileGlanceHero";
import { HostCardBadge } from "@/components/logistics/HostCardBadge";
import { VoiceVibePlayer } from "@/components/profile/VoiceVibePlayer";
import { ExitProtocolBadge } from "@/components/profile/ExitProtocolBadge";
import { SubstanceAtmosphereBadge } from "@/components/profile/SubstanceAtmosphereBadge";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { FREE_TIER_LIMITS } from "@/lib/business/freeTierLimits";
import {
  BrutalistButton,
  GlassEffectUnion,
  SegmentedTabGroup,
  TacticalBadge,
} from "@/components/ui";

import {
  getAllKinks,
  getKinkLocalizedLabel,
  getYoSoyLocalizedLabel,
} from "@/lib/kinks/kinkAdminService";

interface ProfileDetailModalProps {
  profile: VesselProfile;
  onClose: () => void;
  onOpenChat: (profileId: string) => void;
}

export const ProfileDetailModal: React.FC<ProfileDetailModalProps> = ({
  profile,
  onClose,
  onOpenChat,
}) => {
  const {
    transmitSignal,
    transmissions,
    setActiveView,
    getMutualKinkMatches,
    hasMutualPulse,
    isFavoriteProfile: isFavProp,
    toggleFavoriteProfile: toggleFavProp,
  } = useRadarMatrix();
  const { sendRendezvousPin, getBoundaryForProfile } = useChat();
  const { openCreateDiaryModal, getProfileDossier } = useDiary();
  const { openVoiceRecorder } = useLogistics();
  const { openLivenessModal } = useAuth();
  const { t, language, isUnlimited, openUnlimitedModal } = useSettings();
  const { openPactSheet } = usePact();
  const router = useRouter();


  const isFavoriteProfile = isFavProp || (() => false);
  const toggleFavoriteProfile = toggleFavProp || (() => {});

  const [currentProfile, setCurrentProfile] = useState<VesselProfile>(profile);
  const [selectedPhotoIdx, setSelectedPhotoIdx] = useState(0);
  const [isBoundaryModalOpen, setIsBoundaryModalOpen] = useState(false);
  type DetailTab = "profile" | "chemistry" | "trust";
  const [activeTab, setActiveTab] = useState<DetailTab>("profile");

  const isDistant = !currentProfile.isCurrentUser && currentProfile.distanceMeters > FREE_TIER_LIMITS.maxFreeRadarDistanceMeters;
  const isLockedByDistance = isDistant && !isUnlimited;
  const isMutualPulseActive =
    !currentProfile.isCurrentUser &&
    (typeof hasMutualPulse === "function"
      ? hasMutualPulse(currentProfile.id)
      : false);
  const canChatDirectly = !isLockedByDistance || isMutualPulseActive;

  const mutualKinks =
    !profile.isCurrentUser && typeof getMutualKinkMatches === "function"
      ? getMutualKinkMatches(profile.kinkMatrix) || []
      : [];

  React.useEffect(() => {
    setCurrentProfile(profile);
  }, [profile]);

  const signalCount = transmissions?.[currentProfile.id] || 0;
  const rawGallery = Array.isArray(currentProfile.galleryUrls)
    ? currentProfile.galleryUrls.filter(Boolean)
    : [];
  const photos =
    rawGallery.length > 0
      ? rawGallery
      : [currentProfile.avatarUrl || "/placeholder-avatar.png"];
  const boundary = getBoundaryForProfile ? getBoundaryForProfile(currentProfile.id) : null;
  const dossier = getProfileDossier ? getProfileDossier(currentProfile.id) : null;
  const roleAction = getRoleActionMeta(currentProfile.role, language, currentProfile.codename);

  const isImmediateHost = hasHostingCapability(currentProfile.mobility);

  const nextPhoto = () => {
    setSelectedPhotoIdx((prev) => (prev + 1) % photos.length);
  };

  const prevPhoto = () => {
    setSelectedPhotoIdx((prev) => (prev - 1 + photos.length) % photos.length);
  };

  const swipeEdgeStartRef = React.useRef<{ x: number; y: number } | null>(null);

  const handleEdgeTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (touch && touch.clientX <= 24) {
      swipeEdgeStartRef.current = { x: touch.clientX, y: touch.clientY };
    } else {
      swipeEdgeStartRef.current = null;
    }
  };

  const handleEdgeTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!swipeEdgeStartRef.current) return;
    const touch = e.changedTouches[0];
    if (touch) {
      const deltaX = touch.clientX - swipeEdgeStartRef.current.x;
      const deltaY = Math.abs(touch.clientY - swipeEdgeStartRef.current.y);
      if (deltaX > 70 && deltaY < 40) {
        onClose();
      }
    }
    swipeEdgeStartRef.current = null;
  };

  return (
    <div
      role="region"
      aria-label={`Detalle del perfil de ${profile.codename}`}
      onTouchStart={handleEdgeTouchStart}
      onTouchEnd={handleEdgeTouchEnd}
      className="w-full h-full max-h-[100dvh] flex flex-col bg-transparent select-none overflow-hidden text-glass-primary"
    >
      <div className="w-full max-w-5xl lg:max-w-6xl mx-auto flex-1 min-h-0 bg-transparent border-0 flex flex-col relative overflow-hidden shadow-2xl">
        
        {/* =========================================================
            HEADER APP-BAR (Liquid Glass Fijo con bisel especular sin bordes de alambre)
            ========================================================= */}
        <header className="flex-shrink-0 z-30 liquid-glass-chrome border-0 shadow-card px-3.5 md:px-6 py-2.5 md:py-3 pt-[max(env(safe-area-inset-top,0px),0.625rem)] md:pt-3 flex items-center justify-between text-glass-primary">
          <BrutalistButton
            variant="ghost"
            size="compact"
            onClick={onClose}
            aria-label="Volver o cerrar detalles del perfil"
            className="p-2 min-w-[44px] min-h-[44px] flex items-center gap-1.5 rounded-full satin-well-input border-none text-glass-primary shadow-sm transition-all"
          >
            <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
            <span className="font-sans text-xs font-semibold tracking-[-0.01em] hidden sm:inline">
              {language === "es" ? "Volver" : "Back"}
            </span>
          </BrutalistButton>

          {/* Identidad Central */}
          <div className="flex items-center gap-2.5 min-w-0 flex-1 justify-center">
            <div className="text-center min-w-0">
              <div className="flex items-center justify-center gap-1.5">
                <span
                  className={`w-2 h-2 rounded-full flex-shrink-0 ${
                    profile.bodyState === "open"
                      ? "bg-mintNeon shadow-mint-glow animate-pulse"
                      : profile.bodyState === "occupied"
                      ? "bg-bloodNeon shadow-blood-glow"
                      : "bg-electricViolet shadow-violet-soft"
                  }`}
                />
                <h2 className="text-xs font-extrabold text-glass-primary uppercase tracking-wider truncate font-mono flex items-center gap-1 justify-center">
                  {dossier?.customAlias ? (
                    <>
                      <span className="text-electricViolet-glow font-bold truncate">{dossier.customAlias}</span>
                      <span className="text-neutral-500 font-normal text-[10px] hidden sm:inline">({profile.codename})</span>
                    </>
                  ) : (
                    profile.codename
                  )}
                </h2>
              </div>
              <div className="text-[10px] text-electricViolet-glow font-mono truncate">
                {profile.discretizedDistance?.displayLabel ||
                  (profile.distanceMeters < 1000
                    ? `${profile.distanceMeters} ${language === "es" ? "m de vos" : "m from you"}`
                    : `${(profile.distanceMeters / 1000).toFixed(1)} km`)}
              </div>
            </div>
          </div>

          {/* Acciones de la Derecha del Header (Full Liquid Glass Capsule) */}
          <GlassEffectUnion
            shape="capsule"
            divided={true}
            interactive={true}
            className="flex items-center p-1 rounded-full shadow-sm"
          >
            {/* Botón Favorito (★) */}
            {!currentProfile.isCurrentUser && (
              <button
                type="button"
                data-testid={`detail-modal-favorite-toggle-${currentProfile.id}`}
                onClick={() => toggleFavoriteProfile(currentProfile.id)}
                aria-label={isFavoriteProfile(currentProfile.id) ? (t.card?.favoriteActive || "Favorito Guardado") : (t.card?.favoriteBtn || "Marcar Favorito")}
                aria-pressed={isFavoriteProfile(currentProfile.id)}
                title={isFavoriteProfile(currentProfile.id) ? (t.card?.favoriteActive || "Favorito Guardado") : (t.card?.favoriteBtn || "Marcar Favorito")}
                className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-electricViolet ${
                  isFavoriteProfile(currentProfile.id)
                    ? "bg-amber-400/20 text-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.35)]"
                    : "text-glass-secondary hover:text-amber-400 hover:bg-white/10"
                }`}
              >
                <Star
                  className={`w-4 h-4 stroke-[2.2] transition-transform ${
                    isFavoriteProfile(currentProfile.id) ? "fill-amber-400 text-amber-400 scale-110" : ""
                  }`}
                />
              </button>
            )}

            {/* Botón Agenda / Libreta Íntima */}
            {!currentProfile.isCurrentUser && (
              <button
                type="button"
                onClick={() => openCreateDiaryModal(currentProfile.id)}
                aria-label="Documentar o agendar encuentro en la Agenda"
                title="Documentar o agendar encuentro en la Agenda"
                className="w-9 h-9 rounded-full flex items-center justify-center text-electricViolet-glow hover:text-white hover:bg-white/10 transition-all duration-200 cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-electricViolet"
              >
                <BookOpen className="w-4 h-4 stroke-[2.2]" />
              </button>
            )}

            {/* Botón Límites y Acuerdos */}
            <button
              type="button"
              onClick={() => setIsBoundaryModalOpen(true)}
              aria-label="Gestionar límites y acuerdos de este perfil"
              title="Gestionar límites y acuerdos de este perfil"
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-electricViolet ${
                boundary
                  ? "bg-electricViolet/25 text-electricViolet-glow shadow-[0_0_10px_rgba(139,92,246,0.35)]"
                  : "text-glass-secondary hover:text-glass-primary hover:bg-white/10"
              }`}
            >
              <ShieldAlert className="w-4 h-4 stroke-[2.2]" />
            </button>
          </GlassEffectUnion>
        </header>

        {/* =========================================================
            CUERPO RESPONSIVO (Móvil: scroll vertical | Desktop: 2 columnas)
            ========================================================= */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain relative scroll-smooth flex flex-col md:flex-row md:overflow-hidden custom-scrollbar">
          
          {/* =========================================================
              COLUMNA IZQUIERDA: HERO VISUAL MODULARIZADO (<3s)
              ========================================================= */}
          <ProfileGlanceHero
            profile={profile}
            photos={photos}
            selectedPhotoIdx={selectedPhotoIdx}
            setSelectedPhotoIdx={setSelectedPhotoIdx}
            prevPhoto={prevPhoto}
            nextPhoto={nextPhoto}
            dossier={dossier}
            language={language}
            t={t}
          />

          {/* =========================================================
              COLUMNA DERECHA: SELECTOR DE 3 PESTAÑAS + CONTENIDO DINÁMICO
              ========================================================= */}
          <div className="w-full md:w-[54%] lg:w-[58%] md:h-full md:overflow-y-auto p-4 md:p-6 space-y-4 pb-52 md:pb-8 custom-scrollbar">
            
            {/* Banner Táctico de Distancia / Sintonía Mutua */}
            {isLockedByDistance && (
              <div
                className={`p-3.5 rounded-2xl border-0 flex flex-col gap-2 satin-surface-card ${
                  isMutualPulseActive
                    ? "bg-emerald-500/15 shadow-[0_0_15px_rgba(16,185,129,0.2)]"
                    : "bg-electricViolet/10 shadow-violet-soft"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-base">{isMutualPulseActive ? "🔥" : "🛰️"}</span>
                    <span className="font-mono text-xs font-black uppercase tracking-wider text-glass-primary">
                      {isMutualPulseActive
                        ? (t.card.mutualPulseBanner || (language === "es" ? "🔥 SINTONÍA MUTUA - ¡Toques recíprocos! Chat libre desbloqueado." : "🔥 MUTUAL VIBE - Reciprocal taps! Free chat unlocked."))
                        : (t.card.distantSignalBanner || "SEÑAL FUERA DE RANGO LOCAL (> 1.0 KM)")}
                    </span>
                  </div>
                  <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded-full satin-well-input border-0 shadow-sm text-electricViolet-glow">
                    {profile.discretizedDistance?.displayLabel || `${(profile.distanceMeters / 1000).toFixed(1)} km`}
                  </span>
                </div>
                <p className="text-[11px] text-glass-secondary leading-relaxed font-sans">
                  {isMutualPulseActive
                    ? (language === "es"
                        ? "Ambos se tiraron un toque. La barrera de distancia queda desactivada para chatear gratis."
                        : "Both sent a pulse. The distance barrier is bypassed for free chatting.")
                    : (t.card.distantSignalDesc || "Mandá un toque para activar onda mutua o chateá ya con VESSEL UNLIMITED.")}
                </p>
                {!isMutualPulseActive && (
                  <BrutalistButton
                    variant="primary"
                    size="sm"
                    onClick={() => openUnlimitedModal()}
                    className="self-start mt-0.5 text-[10.5px] border-0"
                  >
                    {t.card.openUnlimitedChatBtn || (language === "es" ? "Desbloquear Conversación Inmediata ⚡" : "Unlock Instant Chat ⚡")}
                  </BrutalistButton>
                )}
              </div>
            )}

            {/* =========================================================
                SELECTOR DE 3 PESTAÑAS TÁCTICAS (≥44px TOUCH-FIRST)
                ========================================================= */}
            <SegmentedTabGroup<DetailTab>
              testId="profile-detail-tab-group"
              ariaLabel="Pestañas tácticas de detalle de perfil"
              variant="obsidian"
              activeTab={activeTab}
              onChange={(newTab) => {
                audioEngine.playSubBass(70);
                setActiveTab(newTab);
              }}
              className="sticky top-0 z-20 rounded-2xl border-0 p-1 shadow-inner"
              tabs={[
                {
                  id: "profile",
                  testId: "tab-profile-trigger",
                  icon: <User className="w-4 h-4 flex-shrink-0" />,
                  label: <span className="truncate">{t.card?.tabProfile || "Perfil"}</span>,
                  title: t.card?.tabProfile || "Perfil",
                },
                {
                  id: "chemistry",
                  testId: "tab-chemistry-trigger",
                  icon: <Flame className={`w-4 h-4 flex-shrink-0 ${mutualKinks.length > 0 ? "text-bloodNeon fill-current animate-pulse" : ""}`} />,
                  label: (
                    <>
                      <span className="truncate sm:hidden">{language === "es" ? "Química" : "Chemistry"}</span>
                      <span className="truncate hidden sm:inline">{t.card?.tabChemistry || (language === "es" ? "Química & Morbo" : "Chemistry & Kinks")}</span>
                    </>
                  ),
                  badge: mutualKinks.length > 0 ? (
                    <span className="w-2 h-2 rounded-full bg-bloodNeon shadow-blood-glow flex-shrink-0 animate-ping" />
                  ) : undefined,
                  title: t.card?.tabChemistry || "Química & Morbo",
                },
                {
                  id: "trust",
                  testId: "tab-trust-trigger",
                  icon: <ShieldCheck className="w-4 h-4 flex-shrink-0 text-mintNeon" />,
                  label: (
                    <>
                      <span className="truncate sm:hidden">{language === "es" ? "Confianza" : "Trust"}</span>
                      <span className="truncate hidden sm:inline">{t.card?.tabTrust || (language === "es" ? "Confianza & Salud" : "Trust")}</span>
                    </>
                  ),
                  title: t.card?.tabTrust || "Confianza",
                },
              ]}
            />

            {/* =========================================================
                CONTENIDO DINÁMICO DE PESTAÑAS (SEGMENTED DECK)
                ========================================================= */}
            <div className="space-y-4 pt-1">
              {/* -----------------------------------------------------
                  PESTAÑA 1: PERFIL (LO ESENCIAL)
                  ----------------------------------------------------- */}
              {activeTab === "profile" && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  {/* HUD Táctico: Rol, Hospedaje/Movilidad, Identidad & Físico */}
                  <div className="grid grid-cols-2 gap-2.5">
                    {/* Rol / Posición */}
                    <div className="satin-surface-card rounded-2xl p-3 border-0 flex items-center gap-2.5 shadow-card-elevation">
                      <span className="text-xl leading-none select-none flex-shrink-0">
                        {roleAction.icon}
                      </span>
                      <div className="min-w-0">
                        <span className="text-[9px] uppercase font-mono text-glass-muted block font-bold tracking-wider">
                          {language === "es" ? "Rol Corporal" : "Role / Position"}
                        </span>
                        <span className="text-xs font-mono font-black text-electricViolet-glow uppercase truncate block mt-0.5">
                          {getRoleDisplayLabel(profile.role, language)}
                        </span>
                      </div>
                    </div>

                    {/* Modalidad / Hospedaje */}
                    <div className="satin-surface-card rounded-2xl p-3 border-0 flex items-center gap-2.5 shadow-card-elevation">
                      <span className="text-xl leading-none select-none flex-shrink-0">
                        {isImmediateHost ? "🏠" : "🚗"}
                      </span>
                      <div className="min-w-0">
                        <span className="text-[9px] uppercase font-mono text-glass-muted block font-bold tracking-wider">
                          {language === "es" ? "Lugar" : "Hosting"}
                        </span>
                        <span className="text-xs font-mono font-black text-glass-primary uppercase truncate block mt-0.5">
                          {isImmediateHost
                            ? (language === "es" ? "Tiene lugar" : "Has place")
                            : (language === "es" ? "Se mueve" : "Travels")}
                        </span>
                      </div>
                    </div>

                    {/* Yo Soy */}
                    <div className="satin-surface-card rounded-2xl p-3 border-0 flex items-center gap-2.5 shadow-card-elevation">
                      <span className="text-xl leading-none select-none flex-shrink-0">
                        👤
                      </span>
                      <div className="min-w-0">
                        <span className="text-[9px] uppercase font-mono text-glass-muted block font-bold tracking-wider">
                          {language === "es" ? "Yo Soy" : "I Am"}
                        </span>
                        <span className="text-xs font-mono font-black text-glass-primary uppercase truncate block mt-0.5">
                          {getYoSoyLocalizedLabel(profile.yoSoy, t)}
                        </span>
                      </div>
                    </div>

                    {/* Estatura / Peso */}
                    <div className="satin-surface-card rounded-2xl p-3 border-0 flex items-center gap-2.5 shadow-card-elevation">
                      <span className="text-xl leading-none select-none flex-shrink-0">
                        📏
                      </span>
                      <div className="min-w-0">
                        <span className="text-[9px] uppercase font-mono text-glass-muted block font-bold tracking-wider">
                          {language === "es" ? "Físico" : "Body"}
                        </span>
                        <span className="text-xs font-mono font-black text-glass-primary truncate block mt-0.5">
                          {profile.heightCm} cm • {profile.weightKg} kg
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Declaración / Bio */}
                  {profile.statement && (
                    <div className="satin-surface-card rounded-2xl p-4 border-0 space-y-2 shadow-card-elevation">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xs font-bold text-glass-muted uppercase tracking-wider font-mono">
                          {t.card?.aboutMe || (language === "es" ? "Bio / Qué onda" : "Bio")}
                        </h3>
                        {isLockedByDistance && (
                          <span className="text-[8.5px] font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border-0 shadow-sm uppercase font-bold">
                            🔒 CLASIFICADO (+1.0 KM)
                          </span>
                        )}
                      </div>
                      {isLockedByDistance ? (
                        <div className="space-y-1.5 py-1">
                          <p className="text-xs text-glass-muted leading-relaxed font-mono select-none tracking-widest blur-[1px]">
                            ████████████████████ █████████████ ███████████████████████████
                          </p>
                          <p className="text-[11px] text-amber-300/80 font-mono">
                            {language === "es"
                              ? "Biografía y detalles clasificados para perfiles a más de 1.0 km. Desbloqueá con VESSEL UNLIMITED."
                              : "Bio and details classified for profiles beyond 1.0 km. Unlock with VESSEL UNLIMITED."}
                          </p>
                        </div>
                      ) : (
                        <p className="text-xs text-glass-secondary leading-relaxed font-sans">
                          {profile.statement}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Nota de Voz del Perfil */}
                  {(currentProfile.voiceVibe || currentProfile.isCurrentUser) && (
                    <div className="satin-surface-card rounded-2xl p-4 border-0 space-y-3 shadow-card-elevation">
                      <div className="flex items-center justify-between border-0 pb-2">
                        <span className="font-mono text-xs font-bold uppercase tracking-wider text-electricViolet-glow flex items-center gap-1.5">
                          <span>🎙️</span>
                          <span>{language === "es" ? "Nota de Voz del Perfil" : "Voice Note"}</span>
                        </span>
                      </div>

                      {currentProfile.voiceVibe ? (
                        <VoiceVibePlayer voice={currentProfile.voiceVibe} />
                      ) : currentProfile.isCurrentUser ? (
                        <BrutalistButton
                          variant="outline"
                          size="sm"
                          onClick={() => openVoiceRecorder()}
                          className="w-full text-xs font-mono border-0 bg-electricViolet/10 hover:bg-electricViolet/20 text-electricViolet-glow shadow-sm"
                        >
                          <span>🎙️</span>
                          <span>{language === "es" ? "Grabar nota de voz de saludo para tu perfil" : "Record a voice greeting for your profile"}</span>
                        </BrutalistButton>
                      ) : null}
                    </div>
                  )}

                  {/* Banner On-The-Clock (Pinta YA) */}
                  {currentProfile.onTheClock?.isActive && (
                    <div className="p-3.5 rounded-2xl bg-amber-500/15 border-0 text-amber-300 flex items-center justify-between shadow-[0_0_15px_rgba(245,158,11,0.25)] animate-pulse">
                      <div className="flex items-center gap-2.5">
                        <Zap className="w-5 h-5 text-amber-400 fill-current flex-shrink-0" />
                        <div>
                          <div className="text-xs font-mono font-black uppercase">
                            {t.geo?.radarAvailableNow || "⚡ RADAR DISPONIBLE: PINTA YA"}
                          </div>
                          {currentProfile.onTheClock.statusNote && (
                            <div className="text-[11px] text-neutral-300 font-mono">
                              &ldquo;{currentProfile.onTheClock.statusNote}&rdquo;
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-amber-500/20 border-0 font-bold flex-shrink-0 shadow-sm">
                        ACTIVO
                      </div>
                    </div>
                  )}

                  {/* Insignias Compactas de Autenticidad en Perfil */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {profile.verification?.isVerified ? (
                      <div className="satin-surface-card bg-electricViolet/10 border-0 p-3 rounded-2xl flex items-center justify-between shadow-card-elevation">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="p-1.5 rounded-xl bg-electricViolet text-white shadow-violet-soft flex-shrink-0">
                            <ShieldCheck className="w-4 h-4 stroke-[3]" />
                          </div>
                          <div className="min-w-0">
                            <span className="text-xs font-bold text-glass-primary block truncate">
                              {profile.verification.badgeLabel}
                            </span>
                            <span className="text-[9.5px] text-electricViolet-glow font-mono truncate block">
                              {profile.verification.certificateHash}
                            </span>
                          </div>
                        </div>
                        <span className="text-[9px] font-bold bg-electricViolet/15 text-electricViolet-glow border-0 px-2 py-0.5 rounded-full uppercase font-mono flex-shrink-0 shadow-sm">
                          {profile.verification.trustScore}%
                        </span>
                      </div>
                    ) : profile.isCurrentUser ? (
                      <div className="satin-surface-card bg-electricViolet/10 border-0 p-3 rounded-2xl flex items-center justify-between gap-2 shadow-card-elevation">
                        <span className="text-xs font-mono font-bold text-glass-primary uppercase">
                          {language === "es" ? "Verificación 3D" : "3D Face Verification"}
                        </span>
                        <BrutalistButton
                          variant="primary"
                          size="compact"
                          onClick={() => {
                            onClose();
                            openLivenessModal();
                          }}
                          className="text-[10px] uppercase font-bold border-0 shadow-sm"
                        >
                          {language === "es" ? "Verificar" : "Verify"}
                        </BrutalistButton>
                      </div>
                    ) : null}

                    {profile.isAntiGhost && (
                      <div className="satin-surface-card bg-emerald-500/10 border-0 p-3 rounded-2xl flex items-center justify-between shadow-card-elevation">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="p-1.5 rounded-xl bg-mintNeon text-obsidian-deep font-black shadow-mint-glow flex-shrink-0">
                            <CheckCircle2 className="w-4 h-4 stroke-[3]" />
                          </div>
                          <div className="min-w-0">
                            <span className="text-xs font-bold text-glass-primary block truncate">
                              {language === "es" ? "Cero Plantones" : "Anti-Ghost"}
                            </span>
                            <span className="text-[9.5px] text-emerald-500 font-mono truncate block">
                              ~{profile.responseRateMinutes || 3} min resp.
                            </span>
                          </div>
                        </div>
                        <span className="text-[9px] font-bold bg-emerald-500/20 text-emerald-500 border-0 px-2 py-0.5 rounded-full uppercase font-mono flex-shrink-0 shadow-sm">
                          {profile.respectScore || 98}%
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* -----------------------------------------------------
                  PESTAÑA 2: QUÍMICA & MORBO
                  ----------------------------------------------------- */}
              {activeTab === "chemistry" && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  {/* Morbos Mutuos Destacados con Fuego */}
                  {mutualKinks.length > 0 && (
                    <div className="satin-surface-card rounded-2xl p-3.5 border-0 space-y-2 shadow-[0_0_20px_rgba(245,158,11,0.2)]">
                      <div className="flex items-center justify-between border-0 pb-2">
                        <div className="flex items-center gap-1.5">
                          <Flame className="w-4 h-4 text-bloodNeon fill-current animate-pulse" />
                          <h4 className="text-xs font-mono font-bold text-glass-primary uppercase tracking-wider">
                            {language === "es" ? `Morbos Mutuos (${mutualKinks.length})` : `Mutual Kinks (${mutualKinks.length})`}
                          </h4>
                        </div>
                        <span className="text-[9px] font-mono text-amber-500 bg-amber-500/20 px-2 py-0.5 rounded-full border-0 font-bold shadow-sm">
                          MORBO MUTUO 🔥
                        </span>
                      </div>
                      <p className="text-[10px] text-glass-secondary font-mono leading-relaxed">
                        {language === "es"
                          ? "Ambos marcaron estos morbos en privado. Nadie más puede ver esta coincidencia."
                          : "Both marked these kinks privately. Invisible to other users."}
                      </p>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {mutualKinks.map((k) => {
                          const kinkDef = getAllKinks().find((x) => x.id === k.kinkId);
                          const localizedLabel = getKinkLocalizedLabel(k.kinkId, t, kinkDef?.name);
                          return (
                            <span
                              key={k.kinkId}
                              className="px-2.5 py-1 rounded-xl bg-bloodNeon/15 border-0 text-bloodNeon font-mono text-xs font-bold flex items-center gap-1.5 shadow-blood-glow"
                            >
                              <span>🔥</span>
                              <span>{localizedLabel}</span>
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* La onda que busca / Clima & Energía Deseada */}
                  {profile.energyVibes && profile.energyVibes.length > 0 && (
                    <div className="satin-surface-card rounded-2xl p-4 border-0 space-y-2.5 shadow-card-elevation">
                      <h3 className="text-xs font-bold text-glass-muted uppercase tracking-wider flex items-center gap-1.5 font-mono">
                        <span className="text-electricViolet-glow text-xs">⚡</span>
                        <span>{t.card?.energyLabel || (language === "es" ? "La onda que busca" : "Desired Vibe & Energy")}</span>
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {profile.energyVibes.map((vibeId) => {
                          const vibeItem = ENERGY_VIBE_CATALOG.find((v) => v.id === vibeId);
                          if (!vibeItem) return null;
                          return (
                            <div
                              key={vibeId}
                              className={`px-3 py-1.5 rounded-full border-0 text-xs font-bold flex items-center gap-1.5 shadow-sm ${vibeItem.tagColor.replace(/border[^\s]*/g, "")}`}
                            >
                              <span>{vibeItem.emoji}</span>
                              <span>{vibeItem.label}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Intenciones Claras */}
                  {profile.intentions && profile.intentions.length > 0 && (
                    <div className="satin-surface-card rounded-2xl p-4 border-0 space-y-2.5 shadow-card-elevation">
                      <h3 className="text-xs font-bold text-glass-muted uppercase tracking-wider flex items-center gap-1.5 font-mono">
                        <span className="text-electricViolet-glow text-xs">🎯</span>
                        <span>{language === "es" ? "Intenciones" : "Intentions"}</span>
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {profile.intentions.map((intention) => (
                          <span
                            key={intention}
                            className="px-3 py-1.5 rounded-xl bg-electricViolet/10 border-0 text-electricViolet-glow text-xs font-semibold shadow-sm"
                          >
                            {intention}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Después de vernos / Dinámica de Salida */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] uppercase font-mono text-glass-muted block font-bold tracking-wider px-1">
                      {t.card?.exitProtocolHeader || (language === "es" ? "Después de vernos" : "After we meet")}
                    </span>
                    <ExitProtocolBadge
                      protocol={currentProfile.exitProtocol}
                      variant="tactical"
                      onClick={() => setIsBoundaryModalOpen(true)}
                    />
                  </div>

                  {/* Límites & Consentimiento */}
                  {profile.boundaries && profile.boundaries.length > 0 && (
                    <div className="satin-surface-card rounded-2xl p-4 border-0 space-y-2.5 shadow-card-elevation">
                      <h3 className="text-xs font-bold text-glass-muted uppercase tracking-wider flex items-center gap-1.5 font-mono">
                        <ShieldCheck className="w-3.5 h-3.5 text-bloodNeon stroke-[2.5]" />
                        <span>{language === "es" ? "Límites & Respeto" : "Boundaries & Respect"}</span>
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {profile.boundaries.map((b) => (
                          <span
                            key={b}
                            className="px-3 py-1.5 rounded-xl bg-bloodNeon/10 border-0 text-bloodNeon text-xs font-semibold flex items-center gap-1.5 shadow-sm"
                          >
                            <ShieldCheck className="w-3 h-3" />
                            <span>{b}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Catálogo Kink & Morbos Públicos */}
                  {profile.kinks && profile.kinks.length > 0 && (
                    <div className="satin-surface-card rounded-2xl p-4 border-0 space-y-2.5 shadow-card-elevation">
                      <h3 className="text-xs font-bold text-glass-muted uppercase tracking-wider font-mono">
                        {t.card?.kinksDynamics || (language === "es" ? "Morbos y Fetiches" : "Kinks & Desires")}
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {profile.kinks.map((kink) => (
                          <span
                            key={kink}
                            className="px-3 py-1.5 rounded-full bg-bloodNeon/10 border-0 text-bloodNeon text-xs font-semibold shadow-sm"
                          >
                            {getKinkLocalizedLabel(kink, t)}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Atmósfera de Sustancias */}
                  {currentProfile.substanceAtmosphere && (
                    <SubstanceAtmosphereBadge vibe={currentProfile.substanceAtmosphere} />
                  )}
                </div>
              )}

              {/* -----------------------------------------------------
                  PESTAÑA 3: CONFIANZA & LUGAR
                  ----------------------------------------------------- */}
              {activeTab === "trust" && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  {/* Ficha Completa de Hospedaje */}
                  <div className="satin-surface-card rounded-2xl p-4 border-0 space-y-3 shadow-card-elevation">
                    <div className="flex items-center justify-between border-0 pb-2">
                      <h3 className="text-xs font-bold text-glass-muted uppercase tracking-wider flex items-center gap-1.5 font-mono">
                        <span>🏠</span>
                        <span>{language === "es" ? "Disponibilidad de Casa" : "Place & Hosting"}</span>
                      </h3>
                      <span className="text-[10px] font-mono font-bold text-electricViolet-glow px-2 py-0.5 rounded bg-electricViolet/10 border-0 shadow-sm">
                        {isImmediateHost
                          ? (language === "es" ? "TIENE CASA 🏠" : "HAS PLACE 🏠")
                          : (language === "es" ? "VIAJA 🚗" : "TRAVELS 🚗")}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 text-xs">
                      <div className="satin-well-input p-3 rounded-xl border-0 shadow-sm">
                        <span className="text-glass-muted block text-[10px] uppercase font-medium">
                          {language === "es" ? "Modalidad" : "Mobility"}
                        </span>
                        <span className="text-glass-primary font-bold text-sm mt-0.5 block flex items-center gap-1.5 truncate">
                          {isImmediateHost ? (
                            <Home className="w-3.5 h-3.5 text-electricViolet-glow flex-shrink-0" />
                          ) : (
                            <Car className="w-3.5 h-3.5 text-glass-muted flex-shrink-0" />
                          )}
                          <span className="truncate">{profile.mobility}</span>
                        </span>
                      </div>

                      <div className="satin-well-input p-3 rounded-xl border-0 shadow-sm">
                        <span className="text-glass-muted block text-[10px] uppercase font-medium">
                          {language === "es" ? "Distancia Táctica" : "Tactical Distance"}
                        </span>
                        <span className="text-electricViolet-glow font-bold text-sm mt-0.5 block font-mono">
                          {profile.discretizedDistance?.displayLabel ||
                            (profile.distanceMeters < 1000
                              ? `${profile.distanceMeters} m`
                              : `${(profile.distanceMeters / 1000).toFixed(1)} km`)}
                        </span>
                      </div>
                    </div>

                    <HostCardBadge
                      hostCard={currentProfile.hostCard}
                      onClick={() => {
                        if (currentProfile.isCurrentUser) {
                          safeStartViewTransition(() => {
                            router.push("/account/logistics");
                          });
                        } else {
                          setActiveTab("profile");
                        }
                      }}
                    />
                  </div>

                  {/* Salud Preventiva y Estado VIH */}
                  <div className="satin-surface-card border-0 p-4 rounded-2xl flex items-center justify-between shadow-card-elevation">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-xl satin-well-input border-0 shadow-sm text-electricViolet-glow flex-shrink-0">
                        <ShieldCheck className="w-5 h-5 stroke-[2.5]" />
                      </div>
                      <div>
                        <span className="text-[10px] text-glass-muted block uppercase font-medium">
                          {language === "es" ? "Salud Preventiva • VIH" : "Preventive Health • HIV"}
                        </span>
                        <div className="text-xs font-bold text-glass-primary mt-0.5 flex items-center gap-2 flex-wrap">
                          <span>{profile.hivStatus}</span>
                          {/indetectable|I=I/i.test(profile.hivStatus || "") && (
                            <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-purple-950/70 border-0 shadow-sm text-purple-300 font-bold">
                              {language === "es" ? "I=I • Cero riesgo de transmisión" : "U=U • Zero transmission risk"}
                            </span>
                          )}
                          {/prep/i.test(profile.hivStatus || "") && (
                            <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-cyan-950/70 border-0 shadow-sm text-cyan-300 font-bold">
                              {language === "es" ? "Protegido con PrEP" : "Protected with PrEP"}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold font-mono satin-well-input text-glass-secondary px-2.5 py-1 rounded-full uppercase flex-shrink-0 border-0 shadow-sm">
                      {profile.healthStatus?.testedDate || (language === "es" ? "AL DÍA" : "UP TO DATE")}
                    </span>
                  </div>

                  {/* SECCIÓN DE DOSSIER PRIVADO (NOTAS, ALIAS, RANKING & RED FLAGS) */}
                  {!profile.isCurrentUser && (
                    <ProfileDossierSection
                      profileId={profile.id}
                      profileCodename={profile.codename}
                    />
                  )}

                  {/* Referencias de Encuentros Reales (antes Testimonios) */}
                  <TestimonialsSection profile={profile} />

                  {/* Álbum de Nudes / Fotos Privadas */}
                  <PrivateVault
                    items={profile.privateVault || []}
                    profileCodename={profile.codename}
                    isOwner={!!profile.isCurrentUser}
                  />
                </div>
              )}
            </div>
            </div>
        </div>

        {/* =========================================================
            BOTTOM ACTION DOCK (Liquid Glass Dock fijo sin bordes de alambre)
            ========================================================= */}
        <footer className="flex-shrink-0 liquid-glass-dock border-0 shadow-card p-3 md:px-6 md:py-3.5 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] md:pb-3.5 flex items-center gap-2 md:gap-3 z-30 text-glass-primary">
          {profile.isCurrentUser ? (
            <BrutalistButton
              variant="primary"
              size="lg"
              onClick={() => {
                onClose();
                setActiveView("account");
                safeStartViewTransition(() => {
                  router.push("/account");
                });
              }}
              className="flex-1 min-h-[48px]"
            >
              <User className="w-4 h-4" />
              <span>{language === "es" ? "Editar Mi Perfil" : "Edit My Profile"}</span>
            </BrutalistButton>
          ) : (
            <>
              {/* Botón 1: Toque Cinético de Rol (1-Tap Kinetic Reaction Instantáneo) */}
              <BrutalistButton
                variant="tactical"
                size="icon"
                soundEffect="pulse"
                onClick={() => {
                  if (typeof transmitSignal === "function") {
                    transmitSignal(currentProfile.id);
                  }
                }}
                aria-label={`Enviar toque a ${currentProfile.codename}`}
                title={signalCount > 0 ? roleAction.sentLabel : roleAction.tooltipTemplate}
                className={`min-h-[48px] min-w-[48px] rounded-2xl flex-shrink-0 ${
                  signalCount > 0
                    ? "!bg-electricViolet !text-white " + roleAction.glowClass + " scale-105"
                    : ""
                }`}
              >
                <span className="text-lg leading-none select-none">
                  {roleAction.icon}
                </span>
                {signalCount > 0 && (
                  <span className="text-[10px] font-mono font-black ml-0.5">
                    +{signalCount}
                  </span>
                )}
              </BrutalistButton>

              {/* Botón 2: Acción Primaria Contextual (Chat Directo / Coordinar Cita / Desbloqueo Unlimited) */}
              {canChatDirectly ? (
                isMutualPulseActive ? (
                  <BrutalistButton
                    variant="mint"
                    size="lg"
                    onClick={() => {
                      onClose();
                      onOpenChat(currentProfile.id);
                    }}
                    aria-label="Abrir chat efímero"
                    className="flex-1 min-h-[48px]"
                  >
                    <MessageSquare className="w-4 h-4 fill-current" />
                    <span>{t.card.mutualPulseChat || "Chatear · Onda Mutua 🔥"}</span>
                  </BrutalistButton>
                ) : (
                  <div className="flex-1 flex items-center gap-2 min-w-0">
                    <BrutalistButton
                      variant="primary"
                      size="lg"
                      soundEffect="none"
                      onClick={() => {
                        audioEngine.playSubBass(60);
                        openPactSheet(currentProfile.id, currentProfile.id);
                      }}
                      aria-label={language === "es" ? "Pactar encuentro" : "Seal Pact"}
                      className="flex-1 min-h-[48px]"
                    >
                      <Zap className="w-4 h-4 fill-current text-white flex-shrink-0" />
                      <span className="truncate">{language === "es" ? "Pactar encuentro ⚡" : "Seal Pact ⚡"}</span>
                    </BrutalistButton>
                    <BrutalistButton
                      variant="secondary"
                      size="icon"
                      onClick={() => {
                        onClose();
                        onOpenChat(currentProfile.id);
                      }}
                      aria-label="Abrir chat efímero"
                      title={t.card.openChat || "Abrir chat efímero"}
                      className="min-h-[48px] min-w-[48px] rounded-2xl flex-shrink-0"
                    >
                      <MessageSquare className="w-4 h-4 text-electricViolet" />
                    </BrutalistButton>
                  </div>
                )
              ) : (
                <BrutalistButton
                  variant="primary"
                  size="lg"
                  soundEffect="pulse"
                  onClick={() => openUnlimitedModal()}
                  aria-label="Desbloquear chat inmediato con VESSEL UNLIMITED"
                  className="flex-1 min-h-[48px] bg-gradient-to-r from-electricViolet to-purple-600 shadow-[0_0_20px_rgba(139,92,246,0.4)]"
                >
                  <Lock className="w-4 h-4 text-white stroke-[2.5]" />
                  <span>{t.card.openUnlimitedChatBtn || "Desbloquear Chat (VESSEL UNLIMITED)"}</span>
                </BrutalistButton>
              )}
            </>
          )}
        </footer>

        {/* Modal de Gestión de Límites si está activo */}
        {isBoundaryModalOpen && (
          <BoundaryManagerModal
            profileId={currentProfile.id}
            onClose={() => setIsBoundaryModalOpen(false)}
          />
        )}
      </div>
    </div>
  );
};
