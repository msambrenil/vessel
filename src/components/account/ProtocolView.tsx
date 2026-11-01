"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import {
  useAuth,
  useLogistics,
  useDiary,
  useRadarMatrix,
  useChat,
  useSettings,
} from "@/context/VesselContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { VerificationBadge } from "@/components/auth/VerificationBadge";
import { AntiGhostBadge } from "@/components/auth/AntiGhostBadge";
import { hasHostingCapability } from "@/lib/geo/mobility";
import { CoverPhotoSelectorModal } from "./CoverPhotoSelectorModal";
import {
  SectionHeroHeader,
  BrutalistSwitch,
  TacticalBadge,
  BrutalistButton,
  StealthCard,
  StealthChoiceChip,
  VESSEL_TOKENS,
} from "@/components/ui";
import {
  checkCodenameAvailability,
  claimCodename,
  releaseCodename,
} from "@/lib/firebase/identityDeduplicationService";
import {
  PROFILE_INTENTIONS_CATALOG,
  isIntentionActive,
} from "@/data/intentCatalog";
import {
  Check,
  User,
  Camera,
  X,
  EyeOff,
  CheckCircle2,
  FolderLock,
  ShieldCheck,
  Flame,
  AlertTriangle,
  Mic,
  Trash2,
  Pencil,
  Sliders,
  Zap,
  Home,
  Car,
  Users,
  ChevronRight,
  Eye,
  Sparkles,
  QrCode,
} from "lucide-react";
import { VoiceVibePlayer } from "@/components/profile/VoiceVibePlayer";
import { getRoleDisplayLabel } from "@/data/roleActionCatalog";

export type ProtocolMacroTab = "public" | "vaults" | "logistics" | "security";

export const ProtocolView: React.FC = () => {
  const router = useRouter();
  const {
    myBodyState,
    myProfile,
    currentUserUid,
    updateMyProfile,
    toggleFogMode,
    isCloudConnected,
  } = useAuth();
  const {
    myHostCard,
    updateMyHostCard,
    myVoiceVibe,
    openVoiceRecorder,
    deleteMyVoiceVibe,
    openDuoModal,
    myDuoLink,
  } = useLogistics();
  const { myReceivedTestimonials } = useDiary();
  const {
    setSelectedProfile,
    myFullProfile,
    myKinkMatrix,
  } = useRadarMatrix();
  const { boundaries: connectionBoundaries } = useChat();
  const {
    userAlbums,
    isSyncingCloud,
    language,
    t,
  } = useSettings();

  const [activeMacroTab, setActiveMacroTab] = useState<ProtocolMacroTab>("public");
  const [isCoverSelectorOpen, setIsCoverSelectorOpen] = useState(false);

  // Estados locales para edición inline de alias en Hero Banner
  const [isEditingName, setIsEditingName] = useState(false);
  const [inlineName, setInlineName] = useState<string>(myProfile.codename || "VESSEL_USER");
  const [inlineNameError, setInlineNameError] = useState<string | null>(null);
  const [isCheckingName, setIsCheckingName] = useState(false);
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  // Nivel de completitud del perfil (0-100%)
  const profileCompleteness = useMemo(() => {
    let score = 25;
    if (myProfile.avatarUrl) score += 25;
    if (myProfile.role) score += 15;
    if (myHostCard?.hasPlace || myProfile.mobility) score += 15;
    if (myVoiceVibe) score += 10;
    if (
      (myProfile.desires && myProfile.desires.length > 0) ||
      (myProfile.intentions && myProfile.intentions.length > 0)
    ) {
      score += 10;
    }
    return Math.min(score, 100);
  }, [myProfile, myHostCard, myVoiceVibe]);

  // Sincronizar codename si cambia externamente
  useEffect(() => {
    if (myProfile.codename) {
      setInlineName(myProfile.codename);
    }
  }, [myProfile.codename]);

  // Permitir que BioTab dispare la edición validada de alias en el Hero
  useEffect(() => {
    const onFocusCodename = () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
      setIsEditingName(true);
      setInlineName(myProfile.codename || "VESSEL_USER");
      setTimeout(() => nameInputRef.current?.focus(), 120);
    };
    window.addEventListener("vessel:edit-codename", onFocusCodename);
    return () => window.removeEventListener("vessel:edit-codename", onFocusCodename);
  }, [myProfile.codename]);

  const handleSaveInlineName = async () => {
    setInlineNameError(null);
    const cleanName = inlineName.trim().toUpperCase();

    if (!cleanName) {
      setInlineNameError(language === "es" ? "El alias no puede estar vacío." : "Alias cannot be empty.");
      return;
    }

    if (cleanName === myProfile.codename) {
      setIsEditingName(false);
      return;
    }

    setIsCheckingName(true);
    const check = await checkCodenameAvailability(cleanName, currentUserUid);
    setIsCheckingName(false);

    if (!check.isAvailable) {
      setInlineNameError(
        check.message || (language === "es" ? "El alias ya se encuentra registrado." : "This alias is already taken.")
      );
      audioEngine.playSubBass(35, 0.4);
      return;
    }

    if (currentUserUid && currentUserUid !== "local-user") {
      if (myProfile.codename) {
        await releaseCodename(myProfile.codename, currentUserUid);
      }
      await claimCodename(cleanName, currentUserUid);
    }

    updateMyProfile({ codename: cleanName });
    setIsEditingName(false);
    audioEngine.playSignalSent();
  };

  // Métricas para los Bento Cards
  const publicAlbumsCount = userAlbums.filter((a) => a.privacy === "public").length;
  const privateAlbumsCount = userAlbums.filter((a) => a.privacy === "private").length;
  const totalPhotosCount = userAlbums.reduce((sum, a) => sum + (a.photos?.length || 0), 0);
  const photoPreviews = userAlbums.flatMap((a) => a.photos || []).map((p) => p.url).slice(0, 3);

  const activeKinksCount = Object.values(myKinkMatrix || {}).filter((v) => v !== "pass").length;
  const activeBoundariesCount = Object.keys(connectionBoundaries || {}).length;

  const livingArrangementLabel = useMemo(() => {
    switch (myHostCard?.livingArrangement) {
      case "solo":
        return language === "es" ? "Solo" : "Alone";
      case "roommates":
        return language === "es" ? "Con amigos" : "Roommates";
      case "partner_aware":
        return language === "es" ? "En pareja" : "Partner";
      case "hotel":
        return language === "es" ? "Hotel" : "Hotel";
      default:
        return language === "es" ? "Por coordinar" : "TBD";
    }
  }, [myHostCard?.livingArrangement, language]);

  const amenitiesCount = Object.values(myHostCard?.amenities || {}).filter(Boolean).length;
  const suppliesCount = Object.values(myHostCard?.supplies || {}).filter(Boolean).length;

  return (
    <div className="flex flex-col flex-1 p-3 sm:p-4 pb-[calc(6.5rem+env(safe-area-inset-bottom,0px))] sm:pb-28 space-y-3.5 select-none bg-transparent text-glass-primary min-h-[100dvh]">
      {/* =========================================================================
          CABECERA HERO SUPERIOR CON ACCIONES RÁPIDAS
          ========================================================================= */}
      <SectionHeroHeader
        title={t.account?.myProfileTitle || (language === "es" ? "MI PERFIL" : "MY PROFILE")}
        tag={
          isSyncingCloud
            ? language === "es"
              ? "SINCRONIZANDO..."
              : "SYNCING..."
            : isCloudConnected
            ? language === "es"
              ? "☁️ NUBE ACTIVA"
              : "☁️ CLOUD SYNCED"
            : language === "es"
            ? "💾 GUARDADO LOCAL"
            : "💾 LOCAL SAVED"
        }
        subtitle={
          language === "es"
            ? "Tu tarjeta viva, fotos, acuerdos de encuentro y blindaje."
            : "Live tactical identity, photos, connection boundaries, and privacy shield."
        }
        variant="violet"
        icon={<User className="w-4 h-4 text-electricViolet-glow" />}
        actions={
          <div className="flex items-center gap-1.5">
            <BrutalistButton
              variant="primary"
              size="compact"
              soundEffect="none"
              onClick={() => {
                audioEngine.playSubBass(65);
                safeStartViewTransition(() => {
                  router.push("/account/qr");
                });
              }}
              title={
                t.qrShare?.triggerTooltip ||
                "Mostrar código QR gigante para compartir tu perfil en segundos"
              }
              aria-label={t.qrShare?.triggerBtn || "Mi QR"}
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>{t.qrShare?.triggerBtn || "Mi QR"}</span>
            </BrutalistButton>
            <BrutalistButton
              variant="secondary"
              size="compact"
              onClick={() => {
                const targetId = currentUserUid || "me";
                setSelectedProfile(myFullProfile);
                safeStartViewTransition(() => {
                  router.push(`/radar/${targetId}`);
                });
              }}
              title={
                language === "es"
                  ? "Previsualizar cómo ven tu tarjeta los demás usuarios"
                  : "Preview how other users see your public card"
              }
            >
              <Eye className="w-3.5 h-3.5 text-electricViolet-glow" />
              <span>{t.account?.previewMyProfileBtn || (language === "es" ? "Cómo me ven" : "Preview Card")}</span>
            </BrutalistButton>
            <BrutalistButton
              variant="secondary"
              size="compact"
              onClick={() => {
                safeStartViewTransition(() => {
                  router.push("/account/settings");
                });
              }}
              title={
                language === "es"
                  ? "Configuración de la App (Audio, nube, backups, cuenta)"
                  : "App Settings (Audio, cloud, backups, account)"
              }
              aria-label={language === "es" ? "Configuración de la App" : "App Settings"}
            >
              <Sliders className="w-3.5 h-3.5 text-glass-secondary" />
              <span className="hidden min-[480px]:inline">{language === "es" ? "Ajustes" : "Settings"}</span>
            </BrutalistButton>
          </div>
        }
      />

      {/* =========================================================================
          1. COMPACT TACTICAL HERO CARD (TARJETA VIVA WYSIWYG)
          ========================================================================= */}
      <div className="satin-surface-card rounded-3xl p-3.5 sm:p-4 border-0 space-y-3 shadow-card-elevation relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-electricViolet/10 rounded-full blur-3xl pointer-events-none" />

        {/* Fila superior: Foto + Identidad + Badges de Confianza */}
        <div className="flex gap-3.5 items-start relative z-10">
          {/* Foto de Perfil con Marco Brutalista */}
          <div className="relative flex-shrink-0" data-cinema-surface="true">
            <div
              role="button"
              tabIndex={0}
              onClick={() => {
                setIsCoverSelectorOpen(true);
                audioEngine.playPulse();
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setIsCoverSelectorOpen(true);
                  audioEngine.playPulse();
                }
              }}
              className="w-20 h-28 sm:w-24 sm:h-32 rounded-2xl bg-neutral-900 overflow-hidden border-0 shadow-violet-soft relative group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electricViolet"
              title={language === "es" ? "Hacé clic para cambiar tu Foto de Portada" : "Click to change your Cover Photo"}
            >
              {myProfile.avatarUrl ? (
                <img
                  src={myProfile.avatarUrl}
                  alt="Avatar de Usuario"
                  decoding="async"
                  className={`w-full h-full object-cover transition-all duration-500 ${
                    myProfile.isFogMode ? "filter blur-[4px] scale-105" : "group-hover:scale-105"
                  }`}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-neutral-900 text-neutral-400">
                  <User className="w-10 h-10" />
                </div>
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent pointer-events-none" />

              {myProfile.isFogMode && (
                <div className="absolute top-1.5 left-1.5 cinema-satin-pill px-2 py-0.5 rounded-full border-0 text-[9px] font-mono font-bold text-electricViolet-glow flex items-center gap-1 shadow-md">
                  <EyeOff className="w-2.5 h-2.5" />
                  <span>{t.account?.fogOn || "Niebla"}</span>
                </div>
              )}

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsCoverSelectorOpen(true);
                  audioEngine.playPulse();
                }}
                className={`absolute bottom-1.5 right-1.5 p-1.5 bg-black/75 hover:bg-electricViolet text-white/90 hover:text-white rounded-lg border-0 transition-all active:scale-95 flex items-center justify-center cursor-pointer min-w-[36px] min-h-[36px] z-10 shadow-md ${VESSEL_TOKENS.touch.hitSlop}`}
                title={language === "es" ? "Cambiar Foto de Portada" : "Change Cover Photo"}
                aria-label={language === "es" ? "Cambiar Foto de Portada" : "Change Cover Photo"}
              >
                <Camera className="w-3.5 h-3.5 stroke-[2.2]" />
              </button>
            </div>
          </div>

          {/* Información de Identidad */}
          <div className="flex-1 min-w-0 space-y-2 pr-1">
            <div>
              {isEditingName ? (
                <div className="space-y-1.5 py-0.5">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <input
                      ref={nameInputRef}
                      type="text"
                      value={inlineName}
                      onChange={(e) => {
                        setInlineName(e.target.value);
                        if (inlineNameError) setInlineNameError(null);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleSaveInlineName();
                        if (e.key === "Escape") {
                          setInlineName(myProfile.codename || "VESSEL_USER");
                          setInlineNameError(null);
                          setIsEditingName(false);
                        }
                      }}
                      placeholder={t.account.codenamePlaceholder}
                      className={`px-2.5 py-1.5 min-h-[44px] rounded-xl satin-well-input border font-mono font-bold text-base sm:text-lg focus:outline-none transition-all w-full max-w-[220px] ${
                        inlineNameError
                          ? "border-bloodNeon text-bloodNeon"
                          : "border-electricViolet shadow-violet-soft text-glass-primary"
                      }`}
                      maxLength={18}
                      autoFocus
                    />
                    <button
                      type="button"
                      disabled={isCheckingName}
                      onClick={handleSaveInlineName}
                      className="px-3 py-2 min-h-[44px] bg-electricViolet text-white rounded-xl hover:bg-electricViolet-glow transition-all active:scale-95 cursor-pointer font-bold text-xs flex items-center gap-1 shadow-violet-soft disabled:opacity-50"
                    >
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                      <span>{isCheckingName ? (language === "es" ? "Validando..." : "Checking...") : (language === "es" ? "Listo" : "Done")}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setInlineName(myProfile.codename || "VESSEL_USER");
                        setInlineNameError(null);
                        setIsEditingName(false);
                      }}
                      className="p-2 min-h-[44px] min-w-[44px] satin-well-input text-glass-secondary hover:text-glass-primary rounded-xl transition-all cursor-pointer flex items-center justify-center"
                      aria-label={language === "es" ? "Cancelar" : "Cancel"}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  {inlineNameError && (
                    <p className="text-[10px] text-bloodNeon font-mono font-bold">
                      ✕ {inlineNameError}
                    </p>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl sm:text-2xl font-mono font-black text-glass-primary tracking-tight flex items-center gap-1.5">
                    <span>{myProfile.codename || "VESSEL_USER"}</span>
                    {myProfile.showAge && (
                      <span className="text-sm sm:text-base font-mono font-bold text-glass-secondary">
                        , {myProfile.age} {language === "es" ? "años" : "yo"}
                      </span>
                    )}
                  </h1>
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditingName(true);
                      setInlineName(myProfile.codename || "VESSEL_USER");
                      audioEngine.playPulse();
                    }}
                    className={`p-1.5 min-h-[36px] min-w-[36px] rounded-lg text-glass-secondary hover:text-electricViolet-glow hover:bg-electricViolet/15 transition-all flex items-center justify-center cursor-pointer active:scale-95 ${VESSEL_TOKENS.touch.hitSlop}`}
                    title={t.account.codenameLabel}
                    aria-label={t.account.codenameLabel}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* Medidor de Completitud Táctica */}
              <div className="space-y-1 py-1">
                <div className="flex items-center justify-between text-[10px] font-mono">
                  <span className="text-glass-secondary">
                    {language === "es" ? "Completitud del Perfil" : "Profile Setup"}
                  </span>
                  <span className="text-electricViolet-glow font-bold">
                    {profileCompleteness}%
                  </span>
                </div>
                <div className="w-full h-1.5 satin-well-input rounded-full overflow-hidden border-0">
                  <div
                    className="h-full bg-gradient-to-r from-electricViolet to-mintNeon rounded-full transition-all duration-500"
                    style={{ width: `${profileCompleteness}%` }}
                  />
                </div>
              </div>

              {/* Punto de Estado táctico & Acceso Rápido a Modo Dúo */}
              <div className="flex items-center justify-between gap-2 flex-wrap pt-0.5">
                <div className="text-xs text-electricViolet-glow font-mono font-bold flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${myBodyState === "open" ? "bg-mintNeon shadow-mint" : "bg-electricViolet"} animate-pulse`} />
                  <span>
                    {myBodyState === "open"
                      ? (language === "es" ? "En línea y con ganas" : "Active Transmission")
                      : (language === "es" ? "Modo Sigilo (Oculto)" : "Stealth Mode (Hidden)")}
                  </span>
                </div>

                {/* Badge Táctico de Modo Dúo de Acceso Directo */}
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playPulse();
                    openDuoModal();
                  }}
                  className={`px-2.5 py-1 min-h-[36px] rounded-full text-[10px] font-mono font-black flex items-center gap-1.5 transition-all cursor-pointer border-0 active:scale-95 ${VESSEL_TOKENS.touch.hitSlop} ${
                    myDuoLink?.isLinked
                      ? "bg-electricViolet text-white shadow-violet-soft"
                      : "satin-surface-card text-glass-secondary hover:text-glass-primary shadow-sm"
                  }`}
                  title={myDuoLink?.isLinked ? `Modo Dúo activo con @${myDuoLink.partnerCodename}` : "Vincular pareja en Modo Dúo"}
                >
                  <Users className="w-3 h-3" />
                  <span>
                    {myDuoLink?.isLinked
                      ? `DÚO: @${myDuoLink.partnerCodename}`
                      : (language === "es" ? "+ MODO DÚO" : "+ DUO MODE")}
                  </span>
                  {myDuoLink?.isLinked && (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  )}
                </button>
              </div>
            </div>

            {/* Badges de Confianza */}
            <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
              {myHostCard?.hasPlace || hasHostingCapability(myProfile.mobility) ? (
                <span className="text-[10px] font-mono font-black text-amber-500 bg-amber-500/15 border-0 px-2 py-0.5 rounded-full flex items-center gap-1 shadow-sm whitespace-nowrap">
                  <Home className="w-3 h-3" />
                  <span>{language === "es" ? "Pongo Casa" : "Can Host"}</span>
                </span>
              ) : (
                <span className="text-[10px] font-mono font-bold text-glass-secondary satin-well-input border-0 px-2 py-0.5 rounded-full flex items-center gap-1 whitespace-nowrap shadow-sm">
                  <Car className="w-3 h-3" />
                  <span>{language === "es" ? "Me muevo" : "Mobile"}</span>
                </span>
              )}
              {myProfile.verification?.isVerified && (
                <VerificationBadge verification={myProfile.verification} size="xs" showLabel />
              )}
              <AntiGhostBadge
                respectScore={myProfile.respectScore || 98}
                responseRateMinutes={3}
                size="xs"
                showLabel
              />
              {myProfile.totalEncountersVerified > 0 && (
                <span
                  className="text-[10px] font-mono font-bold text-mintNeon bg-mintNeon/15 border-0 px-2 py-0.5 rounded-full flex items-center gap-1 shadow-sm whitespace-nowrap"
                  title={`${myProfile.totalEncountersVerified} Encuentros físicos validados`}
                >
                  <CheckCircle2 className="w-3 h-3" />
                  <span>
                    {myProfile.totalEncountersVerified} {language === "es" ? "Verificados" : "Verified"}
                  </span>
                </span>
              )}
            </div>
          </div>
        </div>

        {/* BARRA DE CONTROL RÁPIDO UNIFICADA (MODO NIEBLA + AUDIO 5S) */}
        <div className="satin-surface-card border-0 rounded-2xl shadow-sm flex flex-col sm:flex-row items-stretch">
          {/* Píldora 1: Modo Niebla */}
          <div className="flex-1 px-3 py-2 flex items-center justify-between gap-2.5 min-h-[48px]">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-base flex-shrink-0">🌫️</span>
              <div className="min-w-0">
                <div className="text-xs font-mono font-bold text-glass-primary truncate">
                  {t.account.fogModeTitle}
                </div>
                <span className="text-[10px] font-mono text-glass-secondary block truncate">
                  {myProfile.isFogMode
                    ? t.account.fogModeNearbyWarning
                    : language === "es"
                    ? "Foto nítida (Público)"
                    : "Clear photo (Public)"}
                </span>
              </div>
            </div>

            <BrutalistSwitch
              checked={Boolean(myProfile.isFogMode)}
              onChange={() => {
                toggleFogMode();
              }}
              variant="violet"
              size="sm"
              aria-label={t.account?.fogModeTitle || "Modo Niebla"}
            />
          </div>

          {/* Píldora 2: Audio de Perfil 5s */}
          <div className="flex-1 px-3 py-2 flex items-center justify-between gap-2 min-h-[48px]">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <div className="w-7 h-7 rounded-xl bg-electricViolet/15 border-0 flex items-center justify-center text-electricViolet-glow flex-shrink-0">
                <Mic className="w-3.5 h-3.5" />
              </div>
              {myVoiceVibe ? (
                <div className="flex-1 min-w-0">
                  <VoiceVibePlayer voice={myVoiceVibe} compact />
                </div>
              ) : (
                <div className="min-w-0">
                  <span className="text-xs font-mono font-bold text-glass-primary block truncate">
                    {t.account?.voiceVibeSection || "Audio de Perfil (5s)"}
                  </span>
                  <span className="text-[10px] font-mono text-glass-secondary block truncate">
                    {language === "es" ? "Sin audio grabado" : "No audio recorded"}
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-1.5 flex-shrink-0">
              <button
                type="button"
                onClick={() => {
                  audioEngine.playPulse();
                  openVoiceRecorder();
                }}
                className={`px-2.5 py-1.5 min-h-[38px] rounded-lg bg-electricViolet hover:bg-electricViolet-glow text-white font-mono text-[10px] font-bold shadow-violet-soft transition-all active:scale-95 flex items-center gap-1 cursor-pointer ${VESSEL_TOKENS.touch.hitSlop}`}
              >
                <Mic className="w-3 h-3" />
                <span>
                  {myVoiceVibe
                    ? language === "es"
                      ? "Cambiar"
                      : "Re-record"
                    : language === "es"
                    ? "Grabar"
                    : "Record 5s"}
                </span>
              </button>
              {myVoiceVibe && (
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playError();
                    deleteMyVoiceVibe();
                  }}
                  className={`p-1.5 min-h-[38px] min-w-[38px] rounded-lg bg-bloodNeon/15 hover:bg-bloodNeon/25 border-0 text-bloodNeon flex items-center justify-center transition-colors cursor-pointer shadow-sm ${VESSEL_TOKENS.touch.hitSlop}`}
                  title={language === "es" ? "Eliminar nota de voz" : "Delete voice note"}
                  aria-label={language === "es" ? "Eliminar nota de voz" : "Delete voice note"}
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Aviso de Modo Niebla Activo */}
        {myProfile.isFogMode && (
          <div className="px-3 py-2 rounded-xl bg-electricViolet/15 border-0 flex items-center gap-2 text-[11px] font-mono text-glass-primary animate-fade-in shadow-sm">
            <AlertTriangle className="w-3.5 h-3.5 text-electricViolet-glow flex-shrink-0" />
            <span className="truncate">{t.account.fogModeRankNotice}</span>
          </div>
        )}

        {/* =========================================================================
            BARRA DE ESTADO RÁPIDO // QUICK-STATUS (1-TAP HOY)
            ========================================================================= */}
        <div className="satin-surface-card border-0 rounded-2xl p-3 space-y-2.5 shadow-card-elevation">
          {/* Fila 1: Pongo Casa vs Me Muevo (1-Tap Toggle) */}
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-mono uppercase tracking-wider text-glass-secondary font-bold flex items-center gap-1.5">
              <Home className="w-3.5 h-3.5 text-amber-500" />
              <span>{language === "es" ? "¿LUGAR HOY?" : "HOSTING TODAY?"}</span>
            </span>
            <div className="flex items-center satin-well-input p-0.5 rounded-xl border-0 shadow-inner">
              <button
                type="button"
                onClick={() => {
                  if (!myHostCard?.hasPlace) {
                    audioEngine.playPulse();
                    updateMyHostCard?.({ hasPlace: true });
                    updateMyProfile({ mobility: "Pongo casa 🏠" });
                  }
                }}
                className={`px-2.5 py-1 min-h-[40px] rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-1 cursor-pointer active:scale-95 border-0 ${VESSEL_TOKENS.touch.hitSlop} ${
                  myHostCard?.hasPlace
                    ? "bg-amber-400 text-black shadow-sm font-black"
                    : "text-glass-secondary hover:text-glass-primary"
                }`}
              >
                <Home className="w-3.5 h-3.5" />
                <span>{language === "es" ? "Pongo Casa" : "Can Host"}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (myHostCard?.hasPlace) {
                    audioEngine.playPulse();
                    updateMyHostCard?.({ hasPlace: false });
                    updateMyProfile({ mobility: "Voy a la tuya / Viajo 🚗" });
                  }
                }}
                className={`px-2.5 py-1 min-h-[40px] rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-1 cursor-pointer active:scale-95 border-0 ${VESSEL_TOKENS.touch.hitSlop} ${
                  !myHostCard?.hasPlace
                    ? "bg-electricViolet text-white shadow-violet-soft font-black"
                    : "text-glass-secondary hover:text-glass-primary"
                }`}
              >
                <Car className="w-3.5 h-3.5" />
                <span>{language === "es" ? "Voy Yo" : "Mobile"}</span>
              </button>
            </div>
          </div>

          {/* Fila 2: ¿Qué pinta hoy? (Chips 1-Tap) */}
          <div className="space-y-1.5 pt-1.5 border-0">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase tracking-wider text-glass-secondary font-bold flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-electricViolet-glow" />
                <span>{language === "es" ? "¿QUÉ PINTA HOY?" : "WHAT ARE YOU DOWN FOR?"}</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  audioEngine.playPulse();
                  safeStartViewTransition(() => {
                    router.push("/account/vibe");
                  });
                }}
                className={`text-[10px] font-mono text-electricViolet-glow hover:underline cursor-pointer min-h-[38px] px-1.5 flex items-center ${VESSEL_TOKENS.touch.hitSlop}`}
              >
                {language === "es" ? "+ Ver todas" : "+ View all"}
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {PROFILE_INTENTIONS_CATALOG.map((pill) => {
                const isSelected = isIntentionActive(myProfile.intentions, pill);
                return (
                  <StealthChoiceChip
                    key={pill.id}
                    selected={isSelected}
                    variant="crimson"
                    size="sm"
                    onClick={() => {
                      const current = myProfile.intentions || [];
                      const isCurrentlyActive = isIntentionActive(current, pill);
                      let next: string[];
                      if (isCurrentlyActive) {
                        next = current.filter(
                          (i) =>
                            i !== pill.id &&
                            i !== pill.labelEs &&
                            i !== pill.labelEn &&
                            !pill.matchKeys.some((k) => i.toLowerCase().includes(k))
                        );
                      } else {
                        next = [...current, pill.id];
                      }
                      updateMyProfile({ intentions: next });
                    }}
                    label={
                      <span>
                        {pill.icon}{" "}
                        {language === "es"
                          ? pill.shortLabelEs || pill.labelEs
                          : pill.shortLabelEn || pill.labelEn}
                      </span>
                    }
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          2. BENTO GRID HUB DE 5 MÓDULOS TÁCTICOS (ALTERNATIVA A: 1-TAP EDIT)
          ========================================================================= */}
      <div className="space-y-2 pt-1">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-mono font-bold text-glass-secondary uppercase tracking-wider">
            {language === "es" ? "Módulos de tu Perfil (Tap para editar)" : "Profile Modules (Tap to edit)"}
          </span>
          <span className="text-[10px] font-mono text-electricViolet-glow font-bold">
            1-TAP DRAWERS
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {/* Bento Card 1: Fotos & Álbumes */}
          <StealthCard
            as="button"
            role="tab"
            tone="surface"
            radius="xl"
            aria-label={language === "es" ? "Álbumes & Bóvedas" : "Albums & Vaults"}
            onClick={() => {
              audioEngine.playPulse();
              safeStartViewTransition(() => {
                router.push("/account/photos");
              });
            }}
            className="col-span-1 sm:col-span-2 flex items-center justify-between gap-3 group"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-electricViolet/15 text-electricViolet-glow border-0 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform shadow-sm">
                <FolderLock className="w-6 h-6" />
              </div>
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-xs sm:text-sm font-sans font-bold text-glass-primary tracking-wide group-hover:text-electricViolet-glow transition-colors truncate">
                    {language === "es" ? "Fotos & Bóvedas con Llave" : "Photos & Vaults"}
                  </h3>
                  <TacticalBadge variant="violet" size="sm">
                    {totalPhotosCount} {language === "es" ? "fotos" : "photos"}
                  </TacticalBadge>
                </div>
                <p className="text-[11px] font-sans text-glass-secondary truncate">
                  {publicAlbumsCount} {language === "es" ? "Públicas" : "Public"} • {privateAlbumsCount} {language === "es" ? "Con Llave" : "Locked"}
                </p>
                {/* Miniaturas de Fotos */}
                {photoPreviews.length > 0 && (
                  <div className="flex items-center gap-1.5 pt-0.5" data-cinema-surface="true">
                    {photoPreviews.map((url, i) => (
                      <img
                        key={i}
                        src={url}
                        alt="Preview"
                        decoding="async"
                        className="w-7 h-7 rounded-lg object-cover border-0 shadow-sm"
                      />
                    ))}
                    <span className="text-[10px] font-sans text-glass-secondary pl-1">
                      {language === "es" ? "+ gestionar galería" : "+ manage gallery"}
                    </span>
                  </div>
                )}
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-neutral-500 group-hover:text-electricViolet-glow group-hover:translate-x-0.5 transition-all flex-shrink-0" />
          </StealthCard>

          {/* Bento Card 2: La Onda, Rol & Físico */}
          <StealthCard
            as="button"
            role="tab"
            tone="surface"
            radius="xl"
            aria-label={language === "es" ? "Ficha & Onda" : "Bio & Vibe"}
            onClick={() => {
              audioEngine.playPulse();
              safeStartViewTransition(() => {
                router.push("/account/vibe");
              });
            }}
            className="flex items-center justify-between gap-3 group"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-electricViolet/15 text-electricViolet-glow border-0 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform shadow-sm">
                <Zap className="w-6 h-6" />
              </div>
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-xs sm:text-sm font-sans font-bold text-glass-primary tracking-wide group-hover:text-electricViolet-glow transition-colors truncate">
                    {language === "es" ? "La Onda, Rol & Físico" : "Role & Vibe"}
                  </h3>
                </div>
                <p className="text-[11px] font-sans text-glass-primary font-bold truncate">
                  {myProfile.role ? getRoleDisplayLabel(myProfile.role, language, t) : (language === "es" ? "Definí tu rol" : "Set role")}
                  {myProfile.intentions?.[0] ? ` • ${myProfile.intentions[0]}` : ""}
                </p>
                <p className="text-[10px] font-sans text-glass-secondary truncate">
                  {myProfile.age} {language === "es" ? "años" : "yo"}
                  {myProfile.heightCm ? ` • ${myProfile.heightCm}cm` : ""}
                  {myProfile.yoSoy ? ` • ${myProfile.yoSoy}` : ""}
                </p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-neutral-500 group-hover:text-electricViolet-glow group-hover:translate-x-0.5 transition-all flex-shrink-0" />
          </StealthCard>

          {/* Bento Card 3: Tu Casa & Logística */}
          <StealthCard
            as="button"
            role="tab"
            tone="surface"
            radius="xl"
            aria-label={language === "es" ? "Logística & Casa" : "Logistics & House"}
            onClick={() => {
              audioEngine.playPulse();
              safeStartViewTransition(() => {
                router.push("/account/logistics");
              });
            }}
            className="flex items-center justify-between gap-3 group"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-300 border-0 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform shadow-sm">
                <Home className="w-6 h-6" />
              </div>
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-xs sm:text-sm font-sans font-bold text-glass-primary tracking-wide group-hover:text-amber-300 transition-colors truncate">
                    {language === "es" ? "Tu Casa & Logística" : "Place & Hosting"}
                  </h3>
                  <span className="text-[9px] font-sans font-black px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border-0 shadow-sm">
                    {myHostCard?.hasPlace ? (language === "es" ? "Pongo Casa" : "Host") : (language === "es" ? "Voy Yo" : "Mobile")}
                  </span>
                </div>
                <p className="text-[11px] font-sans text-glass-primary font-bold truncate">
                  {livingArrangementLabel} • {amenitiesCount} {language === "es" ? "comodidades" : "amenities"}
                </p>
                <p className="text-[10px] font-sans text-glass-secondary truncate">
                  {language === "es" ? "Insumos, salida pactada y clima de consumo" : "Supplies, exit protocol & atmosphere"}
                </p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-neutral-500 group-hover:text-amber-300 group-hover:translate-x-0.5 transition-all flex-shrink-0" />
          </StealthCard>

          {/* Bento Card 4: Morbos y Fetiches */}
          <StealthCard
            as="button"
            role="tab"
            tone="surface"
            radius="xl"
            aria-label={language === "es" ? "Morbos y Fetiches" : "Kinks & Desires"}
            onClick={() => {
              audioEngine.playPulse();
              safeStartViewTransition(() => {
                router.push("/account/kinks");
              });
            }}
            className="flex items-center justify-between gap-3 group"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-bloodNeon/15 text-bloodNeon border-0 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform shadow-sm">
                <Flame className="w-6 h-6" />
              </div>
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-xs sm:text-sm font-sans font-bold text-glass-primary tracking-wide group-hover:text-bloodNeon transition-colors truncate">
                    {language === "es" ? "Tus Morbos y Fetiches" : "Kinks & Desires"}
                  </h3>
                  <span className="text-[9px] font-sans font-black px-1.5 py-0.5 rounded-full bg-bloodNeon/20 text-bloodNeon border-0 shadow-sm">
                    {activeKinksCount} {language === "es" ? "activos" : "active"}
                  </span>
                </div>
                <p className="text-[11px] font-sans text-glass-primary font-bold truncate">
                  {language === "es" ? "Coincidencia mutua a ciegas 🔥" : "Blind mutual matching 🔥"}
                </p>
                <p className="text-[10px] font-sans text-glass-secondary truncate">
                  {language === "es" ? "Fetiches y gustos con coincidencia ciega" : "Blind mutual kink matching"}
                </p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-neutral-500 group-hover:text-bloodNeon group-hover:translate-x-0.5 transition-all flex-shrink-0" />
          </StealthCard>

          {/* Bento Card 5: Blindaje & Cuidado */}
          <StealthCard
            as="button"
            role="tab"
            tone="surface"
            radius="xl"
            aria-label={language === "es" ? "Blindaje & Seguridad" : "Safety & Boundaries"}
            onClick={() => {
              audioEngine.playPulse();
              safeStartViewTransition(() => {
                router.push("/account/security");
              });
            }}
            className="flex items-center justify-between gap-3 group"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-mintNeon/15 text-mintNeon border-0 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform shadow-sm">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-xs sm:text-sm font-sans font-bold text-glass-primary tracking-wide group-hover:text-mintNeon transition-colors truncate">
                    {language === "es" ? "Blindaje & Seguridad" : "Safety & Care"}
                  </h3>
                  {myProfile.verification?.isVerified && (
                    <span className="text-[9px] font-sans font-black px-1.5 py-0.5 rounded-full bg-mintNeon/20 text-mintNeon border-0 shadow-sm">
                      ✓ ID
                    </span>
                  )}
                </div>
                <p className="text-[11px] font-sans text-glass-primary font-bold truncate">
                  {myProfile.respectScore || 98}% {language === "es" ? "Karma Anti-Ghost" : "Karma"} • {activeBoundariesCount} {language === "es" ? "límites" : "boundaries"}
                </p>
                <p className="text-[10px] font-sans text-glass-secondary truncate">
                  {language === "es" ? "Salud sexual (PrEP), GPS & Señuelo SOS" : "Sexual health, GPS & SOS"}
                </p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-neutral-500 group-hover:text-mintNeon group-hover:translate-x-0.5 transition-all flex-shrink-0" />
          </StealthCard>

          {/* Bento Card 6: Pase QR de Fiesta */}
          <StealthCard
            as="button"
            tone="surface"
            radius="xl"
            aria-label={language === "es" ? "Pase QR de Fiesta" : "Party QR Pass"}
            onClick={() => {
              audioEngine.playPulse();
              safeStartViewTransition(() => {
                router.push("/account/qr");
              });
            }}
            className="flex items-center justify-between gap-3 group"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-cyan-500/15 text-cyan-300 border-0 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform shadow-sm">
                <QrCode className="w-6 h-6" />
              </div>
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-xs sm:text-sm font-sans font-bold text-glass-primary tracking-wide group-hover:text-cyan-300 transition-colors truncate">
                    {language === "es" ? "Pase QR de Fiesta" : "Party QR Pass"}
                  </h3>
                  <span className="text-[9px] font-sans font-black px-1.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border-0 shadow-sm">
                    1-SEC
                  </span>
                </div>
                <p className="text-[11px] font-sans text-glass-primary font-bold truncate">
                  {language === "es" ? "Pase rápido para la pista" : "Fast QR pass for club floor"}
                </p>
                <p className="text-[10px] font-sans text-glass-secondary truncate">
                  {language === "es" ? "Compartir perfil sin pedir número" : "Share profile instantly"}
                </p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-neutral-500 group-hover:text-cyan-300 group-hover:translate-x-0.5 transition-all flex-shrink-0" />
          </StealthCard>

          {/* Bento Card 7: Ajustes del Sistema */}
          <StealthCard
            as="button"
            tone="surface"
            radius="xl"
            aria-label={language === "es" ? "Ajustes de la App" : "App Settings"}
            onClick={() => {
              audioEngine.playPulse();
              safeStartViewTransition(() => {
                router.push("/account/settings");
              });
            }}
            className="col-span-1 sm:col-span-2 flex items-center justify-between gap-3 group"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-12 h-12 rounded-2xl satin-well-input text-glass-secondary border-0 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform shadow-sm">
                <Sliders className="w-6 h-6" />
              </div>
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-xs sm:text-sm font-sans font-bold text-glass-primary tracking-wide group-hover:text-electricViolet-glow transition-colors truncate">
                    {language === "es" ? "Ajustes del Sistema & Sonido" : "System & Audio Settings"}
                  </h3>
                </div>
                <p className="text-[11px] font-sans text-glass-secondary truncate">
                  {language === "es" ? "Audio sub-bass, idioma, backups cifrados y cuenta" : "Sub-bass audio, language, cloud backup & account"}
                </p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-neutral-500 group-hover:text-glass-primary group-hover:translate-x-0.5 transition-all flex-shrink-0" />
          </StealthCard>
        </div>
      </div>

      {/* =========================================================================
          3. BOTÓN DESTACADO DE PREVISUALIZACIÓN DE TARJETA
          ========================================================================= */}
      <div className="pt-2">
        <BrutalistButton
          variant="secondary"
          size="lg"
          onClick={() => {
            setSelectedProfile(myFullProfile);
          }}
          className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-electricViolet/20 via-electricViolet/30 to-purple-600/20 hover:from-electricViolet/30 hover:to-purple-600/30 font-sans font-bold text-xs sm:text-sm"
        >
          <Eye className="w-4 h-4 text-electricViolet-glow" />
          <span>{language === "es" ? "Previsualizar cómo ven tu tarjeta los demás" : "Preview your public profile card"}</span>
        </BrutalistButton>
      </div>

      {/* Modal de Selección / Subida de Foto de Portada */}
      {isCoverSelectorOpen && (
        <CoverPhotoSelectorModal
          onClose={() => setIsCoverSelectorOpen(false)}
          onGoToAlbums={() => {
            setIsCoverSelectorOpen(false);
            audioEngine.playPulse();
            safeStartViewTransition(() => {
              router.push("/account/photos");
            });
          }}
        />
      )}
    </div>
  );
};
