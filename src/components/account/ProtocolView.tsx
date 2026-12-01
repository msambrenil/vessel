"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import { useRouter } from "@/lib/navigation/router";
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
import { LegalCommunityFooter } from "@/components/legal/LegalCommunityFooter";
import {
  SubrouteGlassHeader,
  BrutalistSwitch,
  TacticalBadge,
  BrutalistButton,
  BrutalistInput,
  GlassEffectUnion,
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
  MessageSquareHeart,
  Crown,
} from "lucide-react";
import { VoiceVibePlayer } from "@/components/profile/VoiceVibePlayer";
import { getRoleDisplayLabel } from "@/data/roleActionCatalog";
import { pickLang } from "@/lib/i18n/localize";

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
  const settings = useSettings();
  const {
    userAlbums,
    isSyncingCloud,
    language,
    t,
    featureFlags,
  } = settings;
  const isUnlimited = Boolean(
    settings?.isUnlimited || settings?.weekendPass?.isActive
  );
  const duoModeEnabled = Boolean(featureFlags?.duoModeEnabled);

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
      setInlineNameError(
        pickLang(language, "El alias no puede estar vacío.", "Alias cannot be empty.", "O apelido não pode ficar vazio.")
      );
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
        check.message ||
          pickLang(language, "El alias ya se encuentra registrado.", "This alias is already taken.", "Esse apelido já está em uso.")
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
  const pendingTestimonialsCount = (myReceivedTestimonials || []).filter(
    (item) => item.status === "pending"
  ).length;
  const publicTestimonialsCount = (myReceivedTestimonials || []).filter(
    (item) => item.status === "approved"
  ).length;

  const livingArrangementLabel = useMemo(() => {
    switch (myHostCard?.livingArrangement) {
      case "solo":
        return pickLang(language, "Solo", "Alone", "Sozinho");
      case "roommates":
        return pickLang(language, "Con amigos", "Roommates", "Com amigos");
      case "partner_aware":
        return pickLang(language, "En pareja", "Partner", "Com parceiro");
      case "hotel":
        return "Hotel";
      default:
        return pickLang(language, "Por coordinar", "TBD", "A combinar");
    }
  }, [myHostCard?.livingArrangement, language]);

  const amenitiesCount = Object.values(myHostCard?.amenities || {}).filter(Boolean).length;

  return (
    <div className="flex flex-col flex-1 min-h-[100dvh] w-full select-none bg-transparent text-glass-primary">
      {/* =========================================================================
          CABECERA GLASS UNIFICADA CON ACCIONES RÁPIDAS
          ========================================================================= */}
      <SubrouteGlassHeader
        title={t.account?.myProfileTitle || pickLang(language, "Mi perfil", "My profile", "Meu perfil")}
        tag={
          isSyncingCloud
            ? pickLang(language, "SINCRONIZANDO...", "SYNCING...", "SINCRONIZANDO...")
            : isCloudConnected
            ? pickLang(language, "Nube activa", "Cloud active", "Nuvem ativa")
            : pickLang(language, "Guardado local", "Local saved", "Salvo localmente")
        }
        subtitle={pickLang(
          language,
          "Tu tarjeta viva, fotos, acuerdos de encuentro y blindaje.",
          "Live tactical identity, photos, connection boundaries, and privacy shield.",
          "Seu perfil ao vivo, fotos, combinados de encontro e proteção."
        )}
        icon={<User className="w-4 h-4 text-electricViolet-glow" aria-hidden="true" />}
        rightAction={
          <GlassEffectUnion
            unionId="account-header-actions"
            divided={true}
            shape="capsule"
            material="satin"
            className="p-0.5"
          >
            <BrutalistButton
              variant="ghost"
              size="compact"
              onClick={() => {
                const targetId = currentUserUid || "me";
                setSelectedProfile(myFullProfile);
                safeStartViewTransition(() => {
                  router.push(`/radar/${targetId}`);
                });
              }}
              title={pickLang(
                language,
                "Previsualizar cómo ven tu tarjeta los demás usuarios",
                "Preview how other users see your public card",
                "Visualizar como os outros veem seu perfil"
              )}
              className="!rounded-full text-glass-primary hover:text-electricViolet-glow px-3"
            >
              <Eye className="w-3.5 h-3.5 text-electricViolet-glow" />
              <span>{t.account?.previewMyProfileBtn || pickLang(language, "Cómo me ven", "Preview Card", "Como me veem")}</span>
            </BrutalistButton>
            <BrutalistButton
              variant="ghost"
              size="compact"
              onClick={() => {
                safeStartViewTransition(() => {
                  router.push("/account/settings");
                });
              }}
              title={pickLang(
                language,
                "Configuración de la App (Audio, nube, backups, cuenta)",
                "App Settings (Audio, cloud, backups, account)",
                "Configurações do App (Áudio, nuvem, backups, conta)"
              )}
              aria-label={pickLang(language, "Configuración de la App", "App Settings", "Configurações do App")}
              className="!rounded-full text-glass-secondary hover:text-glass-primary px-2.5"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span className="hidden min-[480px]:inline">{pickLang(language, "Ajustes", "Settings", "Ajustes")}</span>
            </BrutalistButton>
          </GlassEffectUnion>
        }
      />

      <div className="flex-1 w-full max-w-[2200px] mx-auto px-3.5 sm:px-6 lg:px-8 py-4 pb-[calc(6.5rem+env(safe-area-inset-bottom,0px))] lg:pb-10 space-y-5">
      {/* =========================================================================
          GRID ADAPTATIVO DESKTOP: COLUMNA IZQUIERDA (TARJETA VIVA) + DERECHA (5 BENTO CARDS)
          ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
        <div className="@container lg:col-span-5 xl:col-span-4 lg:sticky lg:top-20 satin-surface-card rounded-3xl p-3.5 sm:p-4 border-0 space-y-3 shadow-card-elevation relative overflow-hidden">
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
              className="w-20 h-28 sm:w-24 sm:h-32 rounded-2xl bg-obsidian-deep overflow-hidden border-0 shadow-violet-soft relative group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electricViolet"
              title={pickLang(language, "Hacé clic para cambiar tu Foto de Portada", "Click to change your Cover Photo", "Toque para trocar sua Foto de Capa")}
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
                <div className="w-full h-full flex items-center justify-center bg-obsidian-deep text-[#B5AAA0]">
                  <User className="w-10 h-10" />
                </div>
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent pointer-events-none" />

              {myProfile.isFogMode && (
                <BrutalistButton
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleFogMode();
                  }}
                  className={`!absolute top-1.5 left-1.5 cinema-satin-pill !px-2 !py-0.5 !min-h-0 !rounded-full border-0 text-[9px] font-mono font-bold text-electricViolet-glow flex items-center gap-1 shadow-md cursor-pointer hover:scale-105 active:scale-95 transition-transform z-10 ${VESSEL_TOKENS.touch.hitSlop}`}
                  title={pickLang(language, "Modo Niebla activo. Hacé clic para desactivar", "Fog Mode active. Click to disable", "Modo Neblina ativo. Toque para desativar")}
                >
                  <EyeOff className="w-2.5 h-2.5" />
                  <span>{t.account?.fogOn || pickLang(language, "Niebla", "Fog", "Neblina")}</span>
                </BrutalistButton>
              )}

              <BrutalistButton
                type="button"
                variant="ghost"
                size="compact-icon"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsCoverSelectorOpen(true);
                  audioEngine.playPulse();
                }}
                className={`!absolute bottom-1.5 right-1.5 !p-1.5 !bg-black/75 hover:!bg-electricViolet text-white/90 hover:text-white !rounded-lg border-0 transition-all active:scale-95 flex items-center justify-center cursor-pointer !min-w-[36px] !min-h-[36px] z-10 shadow-md ${VESSEL_TOKENS.touch.hitSlop}`}
                title={pickLang(language, "Cambiar Foto de Portada", "Change Cover Photo", "Trocar Foto de Capa")}
                aria-label={pickLang(language, "Cambiar Foto de Portada", "Change Cover Photo", "Trocar Foto de Capa")}
              >
                <Camera className="w-3.5 h-3.5 stroke-[2.2]" />
              </BrutalistButton>
            </div>
          </div>

          {/* Información de Identidad */}
          <div className="flex-1 min-w-0 space-y-2 pr-1">
            <div>
              {isEditingName ? (
                <div className="space-y-1.5 py-0.5">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <BrutalistInput
                      ref={nameInputRef}
                      type="text"
                      value={inlineName}
                      error={inlineNameError || undefined}
                      aria-label={pickLang(language, "Alias público", "Public codename", "Apelido público")}
                      onChange={(e) => {
                        setInlineName(e.target.value);
                        if (inlineNameError) setInlineNameError(null);
                      }}
                      onKeyDown={(e) => {
                        if (e.nativeEvent.isComposing || e.keyCode === 229) return;
                        if (e.key === "Enter") handleSaveInlineName();
                        if (e.key === "Escape") {
                          setInlineName(myProfile.codename || "VESSEL_USER");
                          setInlineNameError(null);
                          setIsEditingName(false);
                        }
                      }}
                      placeholder={t.account.codenamePlaceholder}
                      containerClassName="max-w-[220px]"
                      className="font-bold text-base sm:text-lg"
                      maxLength={18}
                      autoFocus
                    />
                    <BrutalistButton
                      type="button"
                      variant="primary"
                      size="default"
                      disabled={isCheckingName}
                      onClick={handleSaveInlineName}
                      className="px-3 text-xs"
                    >
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                      <span>
                        {isCheckingName
                          ? pickLang(language, "Validando...", "Checking...", "Validando...")
                          : pickLang(language, "Listo", "Done", "Pronto")}
                      </span>
                    </BrutalistButton>
                    <BrutalistButton
                      type="button"
                      variant="secondary"
                      size="icon"
                      onClick={() => {
                        setInlineName(myProfile.codename || "VESSEL_USER");
                        setInlineNameError(null);
                        setIsEditingName(false);
                      }}
                      aria-label={pickLang(language, "Cancelar", "Cancel", "Cancelar")}
                    >
                      <X className="w-4 h-4" />
                    </BrutalistButton>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 flex-wrap min-w-0">
                  <h1 className="text-xl sm:text-2xl font-mono font-black text-glass-primary tracking-tight flex flex-wrap items-baseline gap-x-1.5 min-w-0 break-words">
                    <span>{myProfile.codename || "VESSEL_USER"}</span>
                    {myProfile.showAge && (
                      <span className="text-sm sm:text-base font-mono font-bold text-glass-secondary">
                        , {myProfile.age} {pickLang(language, "años", "yo", "anos")}
                      </span>
                    )}
                  </h1>
                  <BrutalistButton
                    type="button"
                    variant="ghost"
                    size="compact-icon"
                    onClick={() => {
                      setIsEditingName(true);
                      setInlineName(myProfile.codename || "VESSEL_USER");
                      audioEngine.playPulse();
                    }}
                    className={`!p-1.5 !min-h-[36px] !min-w-[36px] !rounded-lg text-glass-secondary hover:text-electricViolet-glow hover:bg-electricViolet/15 transition-all flex items-center justify-center cursor-pointer active:scale-95 ${VESSEL_TOKENS.touch.hitSlop}`}
                    title={t.account.codenameLabel}
                    aria-label={t.account.codenameLabel}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </BrutalistButton>
                </div>
              )}

              {/* Medidor de Completitud Táctica */}
              <div className="space-y-1 py-1">
                <div className="flex items-center justify-between text-[10px] font-mono">
                  <span className="text-glass-secondary">
                    {pickLang(language, "Completitud del Perfil", "Profile Setup", "Preenchimento do Perfil")}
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
                      ? pickLang(language, "En línea y con ganas", "Active Transmission", "Online e disponível")
                      : pickLang(language, "Modo Sigilo (Oculto)", "Stealth Mode (Hidden)", "Modo Discreto (Oculto)")}
                  </span>
                </div>

                {/* Badge Táctico de Modo Dúo (solo si duoModeEnabled está activo) */}
                {duoModeEnabled && myDuoLink?.isLinked && (
                  <BrutalistButton
                    type="button"
                    variant="primary"
                    size="xs"
                    onClick={() => {
                      audioEngine.playPulse();
                      openDuoModal();
                    }}
                    className={`!px-2.5 !py-1 !min-h-[36px] !rounded-full text-[11px] font-mono font-black flex items-center gap-1.5 ${VESSEL_TOKENS.touch.hitSlop}`}
                    title={`Modo Dúo activo con @${myDuoLink.partnerCodename}`}
                  >
                    <Users className="w-3 h-3" />
                    <span>{`DÚO: @${myDuoLink.partnerCodename}`}</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  </BrutalistButton>
                )}
              </div>
            </div>

            {/* Badges de Confianza */}
            <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
              {myHostCard?.hasPlace || hasHostingCapability(myProfile.mobility) ? (
                <span className="text-[10px] font-mono font-black text-amber-500 bg-amber-500/15 border-0 px-2 py-0.5 rounded-full flex items-center gap-1 shadow-sm whitespace-nowrap">
                  <Home className="w-3 h-3" />
                  <span>{pickLang(language, "Pongo Casa", "Can Host", "Tenho Local")}</span>
                </span>
              ) : (
                <span className="text-[10px] font-mono font-bold text-glass-secondary satin-well-input border-0 px-2 py-0.5 rounded-full flex items-center gap-1 whitespace-nowrap shadow-sm">
                  <Car className="w-3 h-3" />
                  <span>{pickLang(language, "Me muevo", "Mobile", "Me desloco")}</span>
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
                  title={`${myProfile.totalEncountersVerified} ${pickLang(language, "Encuentros físicos validados", "Verified real meetups", "Encontros físicos validados")}`}
                >
                  <CheckCircle2 className="w-3 h-3" />
                  <span>
                    {myProfile.totalEncountersVerified} {pickLang(language, "Verificados", "Verified", "Verificados")}
                  </span>
                </span>
              )}
            </div>
          </div>
        </div>

        {/* BARRA DE CONTROL RÁPIDO UNIFICADA (MODO NIEBLA + AUDIO 5S) */}
        <div
          data-testid="account-quick-controls-bar"
          className="satin-surface-card border-0 rounded-2xl shadow-sm flex flex-col @[540px]:flex-row divide-y @[540px]:divide-y-0 @[540px]:divide-x divide-glass-rim/40 items-stretch overflow-hidden"
        >
          {/* Píldora 1: Modo Niebla (1-Tap Toggle sin ventanas secundarias) */}
          <div
            role="button"
            tabIndex={0}
            onClick={() => {
              toggleFogMode(!myProfile.isFogMode);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                toggleFogMode(!myProfile.isFogMode);
              }
            }}
            className="flex-1 min-w-0 px-3 py-2.5 flex items-center justify-between gap-2.5 min-h-[48px] cursor-pointer hover:bg-glass-hover/50 transition-colors select-none"
          >
            <div className="flex items-center gap-2 min-w-0">
              <EyeOff className="w-4 h-4 text-electricViolet-glow flex-shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <div className="text-xs font-mono font-bold text-glass-primary truncate">
                  {t.account.fogModeTitle}
                </div>
                <span className="text-[10px] font-mono text-glass-secondary block truncate">
                  {myProfile.isFogMode
                    ? t.account.fogModeNearbyWarning
                    : pickLang(language, "Foto nítida (Público)", "Clear photo (Public)", "Foto nítida (Público)")}
                </span>
              </div>
            </div>

            <div onClick={(e) => e.stopPropagation()} className="shrink-0">
              <BrutalistSwitch
                checked={Boolean(myProfile.isFogMode)}
                onChange={(nextVal) => {
                  toggleFogMode(nextVal);
                }}
                variant="violet"
                size="sm"
                aria-label={t.account?.fogModeTitle || "Modo Niebla"}
              />
            </div>
          </div>

          {/* Píldora 2: Audio de Perfil 5s */}
          <div className="flex-1 min-w-0 px-3 py-2.5 flex items-center justify-between gap-2 min-h-[48px]">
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
                    {pickLang(language, "Sin audio grabado", "No audio recorded", "Sem áudio gravado")}
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-1.5 flex-shrink-0">
              <BrutalistButton
                type="button"
                variant="primary"
                size="xs"
                onClick={() => {
                  audioEngine.playPulse();
                  openVoiceRecorder();
                }}
                className={`!px-2.5 !py-1.5 !min-h-[38px] !rounded-lg font-mono text-[10px] font-bold flex items-center gap-1 ${VESSEL_TOKENS.touch.hitSlop}`}
              >
                <Mic className="w-3 h-3" />
                <span>
                  {myVoiceVibe
                    ? pickLang(language, "Cambiar", "Re-record", "Trocar")
                    : pickLang(language, "Grabar", "Record 5s", "Gravar")}
                </span>
              </BrutalistButton>
              {myVoiceVibe && (
                <BrutalistButton
                  type="button"
                  variant="danger"
                  size="compact-icon"
                  onClick={() => {
                    audioEngine.playError();
                    deleteMyVoiceVibe();
                  }}
                  className={`!p-1.5 !min-h-[38px] !min-w-[38px] !rounded-lg !bg-bloodNeon/15 hover:!bg-bloodNeon/25 border-0 !text-bloodNeon flex items-center justify-center ${VESSEL_TOKENS.touch.hitSlop}`}
                  title={pickLang(language, "Eliminar nota de voz", "Delete voice note", "Excluir áudio")}
                  aria-label={pickLang(language, "Eliminar nota de voz", "Delete voice note", "Excluir áudio")}
                >
                  <Trash2 className="w-3 h-3" />
                </BrutalistButton>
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
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[10px] font-mono uppercase tracking-wider text-glass-secondary font-bold flex items-center gap-1.5 shrink-0">
              <Home className="w-3.5 h-3.5 text-amber-500" />
              <span>{pickLang(language, "¿LUGAR HOY?", "HOSTING TODAY?", "LOCAL HOJE?")}</span>
            </span>
            <div className="flex items-center flex-wrap satin-well-input p-0.5 rounded-xl border-0 shadow-inner max-w-full">
              <BrutalistButton
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  audioEngine.playPulse();
                  updateMyHostCard?.({ hasPlace: true });
                  updateMyProfile({ mobility: "Pongo casa 🏠" });
                }}
                className={`relative !px-2.5 !py-1 !min-h-[40px] !rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-1 border-0 ${
                  Boolean(myHostCard?.hasPlace)
                    ? "!bg-amber-400 !text-black shadow-sm font-black"
                    : "text-glass-secondary hover:text-glass-primary"
                }`}
              >
                <Home className="w-3.5 h-3.5" />
                <span>{pickLang(language, "Pongo Casa", "Can Host", "Tenho Local")}</span>
              </BrutalistButton>
              <BrutalistButton
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  audioEngine.playPulse();
                  updateMyHostCard?.({ hasPlace: false });
                  updateMyProfile({ mobility: "Voy a la tuya / Viajo 🚗" });
                }}
                className={`relative !px-2.5 !py-1 !min-h-[40px] !rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-1 border-0 ${
                  !Boolean(myHostCard?.hasPlace)
                    ? "!bg-electricViolet !text-white shadow-violet-soft font-black"
                    : "text-glass-secondary hover:text-glass-primary"
                }`}
              >
                <Car className="w-3.5 h-3.5" />
                <span>{pickLang(language, "Voy Yo", "Mobile", "Vou até Você")}</span>
              </BrutalistButton>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          2. BENTO GRID HUB DE 5 MÓDULOS TÁCTICOS
          ========================================================================= */}
      <div className="lg:col-span-7 xl:col-span-8 space-y-3">
        {/* Tarjeta destacada de Suscripción y Planes */}
        <StealthCard
          as="button"
          type="button"
          testId="account-membership-card"
          tone={isUnlimited ? "emerald" : "amber"}
          padding="md"
          radius="xl"
          onClick={() => {
            audioEngine.playPulse();
            safeStartViewTransition(() => {
              router.push("/upgrade");
            });
          }}
          className="w-full flex items-center justify-between gap-3.5 text-left group"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform shadow-sm ${
                isUnlimited
                  ? "bg-mintNeon/18 text-[var(--vessel-sage-ink)]"
                  : "bg-champagneGold/18 text-[var(--vessel-amber-ink)]"
              }`}
            >
              <Crown className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="min-w-0 space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-xs sm:text-sm font-sans font-bold text-glass-primary tracking-wide truncate">
                  {isUnlimited
                    ? pickLang(
                        language,
                        "Vessel Unlimited Activo",
                        "Vessel Unlimited Active",
                        "Vessel Unlimited Ativo"
                      )
                    : pickLang(
                        language,
                        "Pasate a Vessel Unlimited",
                        "Upgrade to Vessel Unlimited",
                        "Assine o Vessel Unlimited"
                      )}
                </h3>
                <TacticalBadge
                  variant={isUnlimited ? "emerald" : "amber"}
                  size="xs"
                >
                  {isUnlimited
                    ? pickLang(language, "ILIMITADO", "UNLIMITED", "ILIMITADO")
                    : pickLang(language, "PLAN GRATUITO", "FREE PLAN", "PLANO GRATUITO")}
                </TacticalBadge>
              </div>
              <p className="text-[11px] font-sans text-glass-secondary truncate">
                {isUnlimited
                  ? pickLang(
                      language,
                      "Tenés álbumes, bóvedas, Modo Viajero y alcance total.",
                      "Full access to albums, vaults, Travel Mode & wide reach.",
                      "Acesso total a álbuns, cofres, Modo Viajante e alcance amplo."
                    )
                  : pickLang(
                      language,
                      "Álbumes y bóvedas ilimitadas, chat >10 km y pases flexibles desde $0.99.",
                      "Unlimited albums & vaults, >10 km chat & flexible passes from $0.99.",
                      "Álbuns e cofres ilimitados, chat >10 km e passes a partir de $0.99."
                    )}
              </p>
            </div>
          </div>

          <span
            className={`shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-sans font-bold transition-colors ${
              isUnlimited
                ? "bg-mintNeon/18 text-[var(--vessel-sage-ink)]"
                : "bg-champagneGold/22 text-[var(--vessel-amber-ink)]"
            }`}
          >
            <span>
              {isUnlimited
                ? pickLang(language, "Mi plan", "My plan", "Meu plano")
                : pickLang(language, "Ver planes", "View plans", "Ver planos")}
            </span>
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </span>
        </StealthCard>

        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-sans font-semibold text-glass-secondary tracking-[-0.01em]">
            {pickLang(language, "Módulos de tu perfil", "Profile modules", "Módulos do seu perfil")}
          </span>
        </div>

        <div
          role="tablist"
          aria-label={pickLang(language, "Módulos de configuración del perfil", "Profile configuration modules", "Módulos de configuração do perfil")}
          className="grid grid-cols-1 sm:grid-cols-2 gap-3"
        >
          {/* Bento Card 1: Fotos & Álbumes */}
          <StealthCard
            as="button"
            role="tab"
            tone="surface"
            radius="xl"
            aria-label={pickLang(language, "Álbumes & Bóvedas", "Albums & Vaults", "Álbuns & Cofres")}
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
                    {pickLang(language, "Fotos & Bóvedas con Llave", "Photos & Vaults", "Fotos & Cofres com Chave")}
                  </h3>
                  <TacticalBadge variant="violet" size="sm">
                    {totalPhotosCount} {pickLang(language, "fotos", "photos", "fotos")}
                  </TacticalBadge>
                </div>
                <p className="text-[11px] font-sans text-glass-secondary truncate">
                  {publicAlbumsCount} {pickLang(language, "Públicas", "Public", "Públicos")} • {privateAlbumsCount} {pickLang(language, "Con Llave", "Locked", "Com Chave")}
                </p>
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
                    <span className="text-[11px] font-sans text-glass-secondary pl-1">
                      {pickLang(language, "+ gestionar galería", "+ manage gallery", "+ gerenciar galeria")}
                    </span>
                  </div>
                )}
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-glass-muted group-hover:text-electricViolet-glow group-hover:translate-x-0.5 transition-all flex-shrink-0" />
          </StealthCard>

          {/* Bento Card 2: Mi Ficha & Lugar (Vibe + Logística Unificadas) */}
          <StealthCard
            as="button"
            role="tab"
            tone="surface"
            radius="xl"
            aria-label={pickLang(language, "Mi Ficha & Lugar", "Profile & Place", "Meu Perfil & Local")}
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
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-xs sm:text-sm font-sans font-bold text-glass-primary tracking-wide group-hover:text-electricViolet-glow transition-colors truncate">
                    {pickLang(language, "Mi Ficha & Lugar", "Profile & Hosting", "Meu Perfil & Local")}
                  </h3>
                  <TacticalBadge variant="amber" size="xs">
                    {myHostCard?.hasPlace
                      ? pickLang(language, "Pongo Casa", "Host", "Tenho Local")
                      : pickLang(language, "Voy Yo", "Mobile", "Vou até Você")}
                  </TacticalBadge>
                </div>
                <p className="text-[11px] font-sans text-glass-primary font-bold truncate">
                  {myProfile.role
                    ? getRoleDisplayLabel(myProfile.role, language, t)
                    : pickLang(language, "Definí tu rol", "Set role", "Defina sua posição")}
                  {myProfile.age ? ` • ${myProfile.age} ${pickLang(language, "años", "yo", "anos")}` : ""}
                </p>
                <p className="text-[11px] font-sans text-glass-secondary truncate">
                  {livingArrangementLabel} • {amenitiesCount}{" "}
                  {pickLang(language, "comodidades y salida", "amenities & exit", "comodidades e saída")}
                </p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-glass-muted group-hover:text-electricViolet-glow group-hover:translate-x-0.5 transition-all flex-shrink-0" />
          </StealthCard>

          {/* Bento Card 3: Morbos y Fetiches */}
          <StealthCard
            as="button"
            role="tab"
            tone="surface"
            radius="xl"
            aria-label={pickLang(language, "Morbos y Fetiches", "Kinks & Desires", "Fetiches e Desejos")}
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
                    {pickLang(language, "Tus Morbos y Fetiches", "Kinks & Desires", "Seus Fetiches e Desejos")}
                  </h3>
                  <span className="text-[11px] font-sans font-bold px-2 py-0.5 rounded-full bg-bloodNeon/20 text-bloodNeon border-0 shadow-sm">
                    {activeKinksCount} {pickLang(language, "activos", "active", "ativos")}
                  </span>
                </div>
                <p className="text-[11px] font-sans text-glass-secondary truncate">
                  {pickLang(
                    language,
                    "Solo visibles cuando ambos coinciden",
                    "Visible only on mutual match",
                    "Visíveis só quando os dois combinam"
                  )}
                </p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-glass-muted group-hover:text-bloodNeon group-hover:translate-x-0.5 transition-all flex-shrink-0" />
          </StealthCard>

          {/* Bento Card 4: Testimonios Recibidos */}
          <StealthCard
            as="button"
            role="tab"
            tone="surface"
            radius="xl"
            data-testid="account-testimonials-card"
            aria-label={pickLang(language, "Testimonios recibidos", "Received Testimonials", "Depoimentos recebidos")}
            onClick={() => {
              audioEngine.playPulse();
              safeStartViewTransition(() => {
                router.push("/account/testimonials");
              });
            }}
            className="flex items-center justify-between gap-3 group"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-electricViolet/15 text-[var(--vessel-accent-ink)] border-0 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform shadow-sm">
                <MessageSquareHeart className="w-6 h-6" />
              </div>
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-xs sm:text-sm font-sans font-bold text-glass-primary tracking-wide group-hover:text-[var(--vessel-accent-ink)] transition-colors truncate">
                    {pickLang(language, "Testimonios recibidos", "Received Testimonials", "Depoimentos recebidos")}
                  </h3>
                  {pendingTestimonialsCount > 0 && (
                    <TacticalBadge variant="violet" size="xs" pulse>
                      {pendingTestimonialsCount}{" "}
                      {pickLang(
                        language,
                        pendingTestimonialsCount === 1 ? "nuevo" : "nuevos",
                        "new",
                        pendingTestimonialsCount === 1 ? "novo" : "novos"
                      )}
                    </TacticalBadge>
                  )}
                </div>
                <p className="text-[11px] font-sans text-glass-primary font-bold truncate tabular-nums">
                  {pendingTestimonialsCount > 0
                    ? pickLang(
                        language,
                        `${pendingTestimonialsCount} por aprobar • ${publicTestimonialsCount} públicos`,
                        `${pendingTestimonialsCount} to review • ${publicTestimonialsCount} public`,
                        `${pendingTestimonialsCount} para aprovar • ${publicTestimonialsCount} públicos`
                      )
                    : pickLang(
                        language,
                        `${publicTestimonialsCount} ${
                          publicTestimonialsCount === 1 ? "público en tu perfil" : "públicos en tu perfil"
                        }`,
                        `${publicTestimonialsCount} public on your profile`,
                        `${publicTestimonialsCount} ${
                          publicTestimonialsCount === 1 ? "público no seu perfil" : "públicos no seu perfil"
                        }`
                      )}
                </p>
                <p className="text-[11px] font-sans text-glass-secondary truncate">
                  {pickLang(
                    language,
                    "Aprobá, ocultá o eliminá reseñas de encuentros",
                    "Approve, hide or remove meetup reviews",
                    "Aprove, oculte ou exclua avaliações de encontros"
                  )}
                </p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-glass-muted group-hover:text-[var(--vessel-accent-ink)] group-hover:translate-x-0.5 transition-all flex-shrink-0" />
          </StealthCard>

          {/* Bento Card 5: Salud y Seguridad */}
          <StealthCard
            as="button"
            role="tab"
            tone="surface"
            radius="xl"
            aria-label={
              language === "pt"
                ? "Saúde e Segurança"
                : language === "en"
                ? "Health & Security"
                : "Salud y Seguridad"
            }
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
                    {language === "pt"
                      ? "Saúde e Segurança"
                      : language === "en"
                      ? "Health & Security"
                      : "Salud y Seguridad"}
                  </h3>
                  {myProfile.verification?.isVerified && (
                    <span className="text-[11px] font-sans font-bold px-2 py-0.5 rounded-full bg-mintNeon/20 text-mintNeon border-0 shadow-sm">
                      ✓ ID
                    </span>
                  )}
                </div>
                <p className="text-[11px] font-sans text-glass-primary font-bold truncate">
                  {myProfile.respectScore || 98}%{" "}
                  {language === "pt"
                    ? "Karma Zero Bolo"
                    : language === "es"
                    ? "Karma Anti-Ghost"
                    : "Karma"}{" "}
                  • {activeBoundariesCount}{" "}
                  {language === "pt"
                    ? "limites"
                    : language === "es"
                    ? "límites"
                    : "boundaries"}
                </p>
                <p className="text-[11px] font-sans text-glass-secondary truncate">
                  {language === "pt"
                    ? "Doxy-PEP, PrEP, verificação 3D e 192"
                    : language === "es"
                    ? "Doxy-PEP, PrEP, verificación 3D y 107"
                    : "Doxy-PEP, PrEP, 3D verify & 107"}
                </p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-glass-muted group-hover:text-mintNeon group-hover:translate-x-0.5 transition-all flex-shrink-0" />
          </StealthCard>

          {/* Bento Card 5: Ajustes & Apariencia */}
          <StealthCard
            as="button"
            role="tab"
            tone="surface"
            radius="xl"
            aria-label={pickLang(language, "Ajustes & Apariencia", "Settings & Appearance", "Ajustes & Aparência")}
            onClick={() => {
              audioEngine.playPulse();
              safeStartViewTransition(() => {
                router.push("/account/settings");
              });
            }}
            className="col-span-1 sm:col-span-2 flex items-center justify-between gap-3 group"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-12 h-12 rounded-2xl satin-well-input text-glass-primary border-0 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform shadow-sm">
                <Sliders className="w-6 h-6" />
              </div>
              <div className="min-w-0 space-y-1">
                <h3 className="text-xs sm:text-sm font-sans font-bold text-glass-primary tracking-wide group-hover:text-[var(--vessel-accent-ink)] transition-colors truncate">
                  {pickLang(language, "Ajustes & Apariencia", "Settings & Appearance", "Ajustes & Aparência")}
                </h3>
                <p className="text-[11px] font-sans text-glass-secondary truncate">
                  {pickLang(
                    language,
                    "Tema Claro/Oscuro, idioma, audio, purga y cuenta",
                    "Light/Dark theme, language, audio, purge & account",
                    "Tema Claro/Escuro, idioma, áudio, limpeza e conta"
                  )}
                </p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-glass-muted group-hover:text-[var(--vessel-accent-ink)] group-hover:translate-x-0.5 transition-all flex-shrink-0" />
          </StealthCard>
        </div>
      </div>
      </div>

      <LegalCommunityFooter language={language} className="pt-4 pb-2" />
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
