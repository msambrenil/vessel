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
import { hasHostingCapability } from "@/lib/geo/mobility";
import { subscribeToProfileViews } from "@/lib/firebase/unlimitedEngagementService";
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
  FolderLock,
  Globe,
  Plus,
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
    settings?.isUnlimited ?? settings?.weekendPass?.isActive
  );
  const duoModeEnabled = Boolean(featureFlags?.duoModeEnabled);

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

  // Permitir que BioTab navegue con ?edit=codename para abrir el editor validado de alias
  useEffect(() => {
    const activateCodenameEditor = () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
      setIsEditingName(true);
      setInlineName(myProfile.codename || "VESSEL_USER");
      setTimeout(() => nameInputRef.current?.focus(), 120);
    };

    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("edit") === "codename") {
        activateCodenameEditor();
        params.delete("edit");
        const nextQuery = params.toString();
        const nextUrl = nextQuery
          ? `${window.location.pathname}?${nextQuery}`
          : window.location.pathname;
        window.history.replaceState({}, "", nextUrl);
      }
    }

    window.addEventListener("vessel:edit-codename", activateCodenameEditor);
    return () => window.removeEventListener("vessel:edit-codename", activateCodenameEditor);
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

  // Métricas de álbumes y previews para el panel integrado
  const publicAlbums = userAlbums.filter((a) => a.privacy === "public");
  const privateAlbums = userAlbums.filter((a) => a.privacy === "private");
  const publicAlbumsCount = publicAlbums.length;
  const privateAlbumsCount = privateAlbums.length;
  const publicPhotosCount = publicAlbums.reduce((sum, a) => sum + (a.photos?.length || 0), 0);
  const privatePhotosCount = privateAlbums.reduce((sum, a) => sum + (a.photos?.length || 0), 0);
  const totalPhotosCount = publicPhotosCount + privatePhotosCount;
  const photoPreviews = userAlbums.flatMap((a) => a.photos || []).map((p) => p.url).slice(0, 4);

  const activeKinksCount = Object.values(myKinkMatrix || {}).filter((v) => v !== "pass").length;
  const activeBoundariesCount = Object.keys(connectionBoundaries || {}).length;
  const pendingTestimonialsCount = (myReceivedTestimonials || []).filter(
    (item) => item.status === "pending"
  ).length;
  const publicTestimonialsCount = (myReceivedTestimonials || []).filter(
    (item) => item.status === "approved"
  ).length;
  const [profileViewsCount, setProfileViewsCount] = useState(0);

  useEffect(() => {
    const unsub = subscribeToProfileViews(currentUserUid || "", (items) => {
      setProfileViewsCount(items.length);
    });
    return () => unsub();
  }, [currentUserUid]);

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
        <div className="@container lg:col-span-5 xl:col-span-4 lg:sticky lg:top-20 satin-surface-card rounded-3xl p-4 sm:p-5 border-0 space-y-4 shadow-card-elevation relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-electricViolet/10 rounded-full blur-3xl pointer-events-none" />

        {/* NIVEL 1: Identidad principal limpia */}
        <div className="flex gap-3.5 items-start relative z-10">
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
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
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
                <span
                  aria-hidden="true"
                  className="absolute top-1.5 left-1.5 cinema-satin-pill px-2 py-0.5 rounded-full border-0 text-[9px] font-sans font-bold text-white flex items-center gap-1 shadow-md pointer-events-none z-10"
                >
                  <EyeOff className="w-2.5 h-2.5" />
                  <span>{t.account?.fogOn || pickLang(language, "Niebla", "Fog", "Neblina")}</span>
                </span>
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

          <div className="flex-1 min-w-0 space-y-2 pr-1">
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
              <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                <h1 className="text-xl sm:text-2xl font-sans font-bold text-glass-primary tracking-[-0.02em] flex flex-wrap items-baseline gap-x-1.5 min-w-0 break-words">
                  <span>{myProfile.codename || "VESSEL_USER"}</span>
                  {myProfile.showAge && (
                    <span className="text-sm font-sans font-medium text-glass-secondary tabular-nums">
                      , {myProfile.age} {pickLang(language, "años", "yo", "anos")}
                    </span>
                  )}
                </h1>
                {myProfile.verification?.isVerified && (
                  <VerificationBadge verification={myProfile.verification} size="xs" showLabel={false} />
                )}
                <BrutalistButton
                  type="button"
                  variant="ghost"
                  size="compact-icon"
                  onClick={() => {
                    setIsEditingName(true);
                    setInlineName(myProfile.codename || "VESSEL_USER");
                    audioEngine.playPulse();
                  }}
                  className={`!p-1.5 !min-h-[36px] !min-w-[36px] !rounded-lg text-glass-muted hover:text-[var(--vessel-accent-ink)] transition-all flex items-center justify-center cursor-pointer ${VESSEL_TOKENS.touch.hitSlop}`}
                  title={t.account.codenameLabel}
                  aria-label={t.account.codenameLabel}
                >
                  <Pencil className="w-3.5 h-3.5" />
                </BrutalistButton>
              </div>
            )}

            {/* Línea 2: Estado vivo en Radar + Dúo opcional */}
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => {
                  audioEngine.playPulse();
                  safeStartViewTransition(() => {
                    router.push("/radar/echo");
                  });
                }}
                className="text-xs text-glass-primary font-sans font-semibold flex items-center gap-1.5 bg-transparent border-0 p-0 cursor-pointer hover:text-[var(--vessel-accent-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md"
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    myBodyState === "open" ? "bg-emerald-500" : "bg-amber-500"
                  } animate-pulse`}
                />
                <span>
                  {myBodyState === "open"
                    ? pickLang(language, "Disponible en Radar", "Available on Radar", "Disponível no Radar")
                    : pickLang(language, "Pausado en Radar", "Paused on Radar", "Pausado no Radar")}
                </span>
              </button>

              {duoModeEnabled && myDuoLink?.isLinked && (
                <BrutalistButton
                  type="button"
                  variant="primary"
                  size="xs"
                  onClick={() => {
                    audioEngine.playPulse();
                    openDuoModal();
                  }}
                  className={`!px-2.5 !py-1 !min-h-[34px] !rounded-full text-[11px] font-sans font-bold flex items-center gap-1 ${VESSEL_TOKENS.touch.hitSlop}`}
                  title={`Modo Dúo activo con @${myDuoLink.partnerCodename}`}
                >
                  <Users className="w-3 h-3" />
                  <span>{`DÚO · @${myDuoLink.partnerCodename}`}</span>
                </BrutalistButton>
              )}
            </div>

            {/* Línea 3: Metadata secundaria discreta (Lugar + Respeto) */}
            <div className="flex items-center gap-2 flex-wrap text-xs font-sans text-glass-secondary">
              <button
                type="button"
                data-testid="account-hosting-shortcut"
                onClick={() => {
                  audioEngine.playPulse();
                  safeStartViewTransition(() => {
                    router.push("/account/vibe");
                  });
                }}
                aria-label={
                  myHostCard?.hasPlace || hasHostingCapability(myProfile.mobility)
                    ? pickLang(language, "Lugar hoy: Pongo Casa", "Hosting today: Can Host", "Local hoje: Tenho Local")
                    : pickLang(language, "Lugar hoy: Me muevo", "Hosting today: Mobile", "Local hoje: Me desloco")
                }
                className="inline-flex items-center gap-1 text-glass-secondary hover:text-[var(--vessel-accent-ink)] transition-colors bg-transparent border-0 p-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md"
              >
                {myHostCard?.hasPlace || hasHostingCapability(myProfile.mobility) ? (
                  <>
                    <Home className="w-3.5 h-3.5 text-amber-500 shrink-0" aria-hidden="true" />
                    <span>{pickLang(language, "Pongo Casa", "Can Host", "Tenho Local")}</span>
                  </>
                ) : (
                  <>
                    <Car className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{pickLang(language, "Me muevo", "Mobile", "Me desloco")}</span>
                  </>
                )}
              </button>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {pickLang(language, "Respeto", "Respect", "Respeito")} {myProfile.respectScore || 98}%
              </span>
            </div>

            {/* Completitud solo mientras falte completar (< 100%) */}
            {profileCompleteness < 100 && (
              <div className="space-y-1 pt-0.5" data-testid="account-completeness-bar">
                <div className="flex items-center justify-between text-[11px] font-sans text-glass-secondary">
                  <span>
                    {pickLang(language, "Completitud del perfil", "Profile setup", "Preenchimento do perfil")}
                  </span>
                  <span className="font-semibold tabular-nums">{profileCompleteness}%</span>
                </div>
                <div className="w-full h-1.5 satin-well-input rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-electricViolet to-emerald-500 rounded-full transition-all duration-500"
                    style={{ width: `${profileCompleteness}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* NIVEL 2: Bloque integrado de Álbumes de fotos */}
        <div
          data-testid="account-albums-block"
          className="satin-well-input rounded-2xl p-3 space-y-2.5 relative z-10"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <FolderLock className="w-4 h-4 text-[var(--vessel-accent-ink)] shrink-0" aria-hidden="true" />
              <span className="text-xs font-sans font-bold text-glass-primary truncate">
                {pickLang(language, "Álbumes de fotos", "Photo albums", "Álbuns de fotos")}
              </span>
              <span className="text-[11px] font-sans text-glass-muted tabular-nums shrink-0">
                · {totalPhotosCount} {pickLang(language, "fotos", "photos", "fotos")}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                audioEngine.playPulse();
                safeStartViewTransition(() => {
                  router.push("/account/photos");
                });
              }}
              className="inline-flex items-center gap-0.5 text-xs font-sans font-semibold text-[var(--vessel-accent-ink)] hover:underline bg-transparent border-0 p-1 min-h-[32px] cursor-pointer shrink-0"
            >
              <span>{pickLang(language, "Gestionar", "Manage", "Gerenciar")}</span>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              data-testid="account-albums-public-btn"
              onClick={() => {
                audioEngine.playPulse();
                safeStartViewTransition(() => {
                  router.push("/account/photos?filter=public");
                });
              }}
              className="satin-surface-card rounded-xl p-2.5 min-h-[44px] flex items-center gap-2.5 text-left hover:bg-glass-hover/50 transition-colors cursor-pointer border-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <div className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-500 flex items-center justify-center shrink-0">
                <Globe className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-sans font-semibold text-glass-primary truncate">
                  {pickLang(language, "Públicos", "Public", "Públicos")}
                </div>
                <div className="text-[11px] font-sans text-glass-muted truncate tabular-nums">
                  {publicPhotosCount > 0
                    ? `${publicAlbumsCount} · ${publicPhotosCount} ${pickLang(language, "fotos", "photos", "fotos")}`
                    : `${publicAlbumsCount} · ${pickLang(language, "Sin fotos", "No photos", "Sem fotos")}`}
                </div>
              </div>
            </button>

            <button
              type="button"
              data-testid="account-albums-private-btn"
              onClick={() => {
                audioEngine.playPulse();
                safeStartViewTransition(() => {
                  router.push("/account/photos?filter=private");
                });
              }}
              className="satin-surface-card rounded-xl p-2.5 min-h-[44px] flex items-center gap-2.5 text-left hover:bg-glass-hover/50 transition-colors cursor-pointer border-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <div className="w-8 h-8 rounded-lg bg-primary/15 text-[var(--vessel-accent-ink)] flex items-center justify-center shrink-0">
                <FolderLock className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-sans font-semibold text-glass-primary truncate">
                  {pickLang(language, "Privados", "Private", "Privados")}
                </div>
                <div className="text-[11px] font-sans text-glass-muted truncate tabular-nums">
                  {privatePhotosCount > 0
                    ? `${privateAlbumsCount} · ${privatePhotosCount} ${pickLang(language, "fotos", "photos", "fotos")}`
                    : pickLang(language, "Solo con permiso", "On request", "Sob permissão")}
                </div>
              </div>
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 pt-0.5">
            {photoPreviews.length > 0 ? (
              <div className="flex items-center gap-1.5 min-w-0" data-cinema-surface="true">
                {photoPreviews.map((url, i) => (
                  <img
                    key={i}
                    src={url}
                    alt={pickLang(language, "Vista previa", "Preview", "Prévia")}
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                    className="w-10 h-10 rounded-xl object-cover shadow-sm shrink-0"
                  />
                ))}
              </div>
            ) : (
              <span className="text-[11px] font-sans text-glass-muted truncate">
                {pickLang(
                  language,
                  "Sumá fotos visibles o privadas para chats.",
                  "Add public photos or private albums for chats.",
                  "Adicione fotos públicas ou privadas para chats."
                )}
              </span>
            )}

            <BrutalistButton
              type="button"
              variant="glass"
              size="compact"
              data-testid="account-albums-create-btn"
              onClick={() => {
                audioEngine.playPulse();
                safeStartViewTransition(() => {
                  router.push("/account/photos?create=1");
                });
              }}
              className="text-xs shrink-0"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{pickLang(language, "Nuevo álbum", "New album", "Novo álbum")}</span>
            </BrutalistButton>
          </div>
        </div>

        {/* NIVEL 3: Controles rápidos discretos (Modo Niebla + Audio 5s) */}
        <div
          data-testid="account-quick-controls-bar"
          className="satin-well-input border-0 rounded-2xl flex flex-col @[540px]:flex-row divide-y @[540px]:divide-y-0 @[540px]:divide-x divide-glass-rim/40 items-stretch overflow-hidden relative z-10"
        >
          {/* Modo Niebla */}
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
              <EyeOff className="w-4 h-4 text-[var(--vessel-accent-ink)] flex-shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <div className="text-xs font-sans font-semibold text-glass-primary truncate">
                  {pickLang(language, "Modo Niebla", "Fog Mode", "Modo Neblina")}
                </div>
                <span className="text-[11px] font-sans text-glass-muted block truncate">
                  {myProfile.isFogMode
                    ? pickLang(language, "Foto difuminada", "Blurred photo", "Foto desfocada")
                    : pickLang(language, "Foto nítida", "Clear photo", "Foto nítida")}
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

          {/* Audio de Perfil 5s (discreto para no competir con la identidad) */}
          <div className="flex-1 min-w-0 px-3 py-2.5 flex items-center justify-between gap-2 min-h-[48px]">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <div className="w-7 h-7 rounded-xl bg-obsidian-card/60 flex items-center justify-center text-glass-secondary flex-shrink-0">
                <Mic className="w-3.5 h-3.5" aria-hidden="true" />
              </div>
              {myVoiceVibe ? (
                <div className="flex-1 min-w-0">
                  <VoiceVibePlayer voice={myVoiceVibe} compact />
                </div>
              ) : (
                <div className="min-w-0">
                  <span className="text-xs font-sans font-semibold text-glass-primary block truncate">
                    {t.account?.voiceVibeSection || "Audio de Perfil (5s)"}
                  </span>
                  <span className="text-[11px] font-sans text-glass-muted block truncate">
                    {pickLang(language, "Sin audio grabado", "No audio recorded", "Sem áudio gravado")}
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-1 flex-shrink-0">
              <BrutalistButton
                type="button"
                variant={myVoiceVibe ? "ghost" : "glass"}
                size={myVoiceVibe ? "compact-icon" : "xs"}
                onClick={() => {
                  audioEngine.playPulse();
                  openVoiceRecorder();
                }}
                aria-label={
                  myVoiceVibe
                    ? pickLang(language, "Cambiar audio", "Re-record audio", "Trocar áudio")
                    : pickLang(language, "Grabar audio", "Record 5s", "Gravar áudio")
                }
                title={
                  myVoiceVibe
                    ? pickLang(language, "Cambiar audio", "Re-record audio", "Trocar áudio")
                    : pickLang(language, "Grabar audio", "Record 5s", "Gravar áudio")
                }
                className={
                  myVoiceVibe
                    ? "!min-h-[38px] !min-w-[38px] text-glass-secondary hover:text-glass-primary"
                    : "text-xs"
                }
              >
                <Mic className="w-3.5 h-3.5" aria-hidden="true" />
                {!myVoiceVibe && (
                  <span>{pickLang(language, "Grabar", "Record 5s", "Gravar")}</span>
                )}
              </BrutalistButton>
              {myVoiceVibe && (
                <BrutalistButton
                  type="button"
                  variant="ghost"
                  size="compact-icon"
                  onClick={() => {
                    audioEngine.playError();
                    deleteMyVoiceVibe();
                  }}
                  className="!min-h-[38px] !min-w-[38px] text-glass-muted hover:!text-bloodNeon"
                  title={pickLang(language, "Eliminar nota de voz", "Delete voice note", "Excluir áudio")}
                  aria-label={pickLang(language, "Eliminar nota de voz", "Delete voice note", "Excluir áudio")}
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                </BrutalistButton>
              )}
            </div>
          </div>
        </div>

        {/* Aviso de Modo Niebla Activo */}
        {myProfile.isFogMode && (
          <div className="px-3 py-2 rounded-xl bg-electricViolet/15 border-0 flex items-center gap-2 text-[11px] font-sans text-glass-primary animate-fade-in">
            <AlertTriangle className="w-3.5 h-3.5 text-[var(--vessel-accent-ink)] flex-shrink-0" aria-hidden="true" />
            <span className="truncate">{t.account.fogModeRankNotice}</span>
          </div>
        )}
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
          {/* Bento Card 1: Mi Ficha & Lugar (Vibe + Logística Unificadas) */}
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
                  {livingArrangementLabel} •{" "}
                  {myHostCard?.notes?.trim()
                    ? myHostCard.notes.trim()
                    : pickLang(
                        language,
                        "Bio, intereses y disponibilidad de lugar",
                        "Bio, interests & place availability",
                        "Bio, interesses e disponibilidade de local"
                      )}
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

          {/* Bento Card 4b: Quién te vio */}
          <StealthCard
            as="button"
            role="tab"
            tone="surface"
            radius="xl"
            data-testid="account-views-card"
            aria-label={pickLang(language, "Quién te vio", "Who viewed you", "Quem visitou você")}
            onClick={() => {
              audioEngine.playPulse();
              safeStartViewTransition(() => {
                router.push("/account/views");
              });
            }}
            className="flex items-center justify-between gap-3 group"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-[var(--vessel-amber-ink)] border-0 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform shadow-sm">
                <Eye className="w-6 h-6" />
              </div>
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-xs sm:text-sm font-sans font-bold text-glass-primary tracking-wide group-hover:text-[var(--vessel-accent-ink)] transition-colors truncate">
                    {pickLang(language, "Quién te vio", "Who viewed you", "Quem visitou você")}
                  </h3>
                  {profileViewsCount > 0 && (
                    <TacticalBadge variant={isUnlimited ? "emerald" : "amber"} size="xs">
                      {profileViewsCount}
                    </TacticalBadge>
                  )}
                </div>
                <p className="text-[11px] font-sans text-glass-primary font-bold truncate tabular-nums">
                  {profileViewsCount > 0
                    ? pickLang(
                        language,
                        `${profileViewsCount} ${
                          profileViewsCount === 1 ? "persona miró tu perfil" : "personas miraron tu perfil"
                        }`,
                        `${profileViewsCount} ${
                          profileViewsCount === 1 ? "person viewed your profile" : "people viewed your profile"
                        }`,
                        `${profileViewsCount} ${
                          profileViewsCount === 1 ? "pessoa visitou seu perfil" : "pessoas visitaram seu perfil"
                        }`
                      )
                    : pickLang(
                        language,
                        "Sin visitas recientes aún",
                        "No recent views yet",
                        "Sem visitas recentes ainda"
                      )}
                </p>
                <p className="text-[11px] font-sans text-glass-secondary truncate">
                  {isUnlimited
                    ? pickLang(
                        language,
                        "Mirá quién entró a tu perfil desde el radar",
                        "See who checked your radar profile",
                        "Veja quem visitou seu perfil no radar"
                      )
                    : pickLang(
                        language,
                        "Desbloqueá visitantes con Vessel Unlimited",
                        "Reveal viewers with Vessel Unlimited",
                        "Revele visitantes com Vessel Unlimited"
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

          {/* Bento Card 6: Ajustes & Apariencia */}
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
            className="flex items-center justify-between gap-3 group"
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
