"use client";

import React, { useState } from "react";
import { useRouter } from "@/lib/navigation/router";
import { VesselProfile } from "@/types/vessel";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import { pickLang } from "@/lib/i18n/localize";
import {
  useRadarMatrix,
  useChat,
  useDiary,
  useLogistics,
  useAuth,
  useSettings,
} from "@/context/VesselContext";
import { hasHostingCapability } from "@/lib/geo/mobility";
import { isProfileAvailableNow } from "@/lib/presence/availability";
import { useSignalOptional } from "@/context/domains/SignalContext";
import { PrivateVault } from "./PrivateVault";
import {
  Lock,
  ShieldCheck,
  ShieldAlert,
  MessageSquare,
  Car,
  Home,
  CheckCircle2,
  User,
  Flame,
  Zap,
  Star,
  Ruler,
  Mic,
  Satellite,
  StickyNote,
  Eye,
  EyeOff,
  Plane,
  Flag,
  VolumeX,
  HeartHandshake,
  Ban,
  RotateCcw,
} from "lucide-react";
import { BoundaryManagerModal } from "@/components/chat/BoundaryManagerModal";
import { ReportUserSheet } from "@/components/safety/ReportUserSheet";
import { getRoleDisplayLabel, getRoleActionMeta } from "@/data/roleActionCatalog";
import { ProfileGlanceHero } from "./ProfileGlanceHero";
import { QuickPrivateNoteSheet } from "./QuickPrivateNoteSheet";
import { ProfileTestimonialsCard } from "./ProfileTestimonialsCard";
import { HostCardBadge } from "@/components/logistics/HostCardBadge";
import { VoiceVibePlayer } from "@/components/profile/VoiceVibePlayer";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { FREE_TIER_LIMITS } from "@/lib/business/freeTierLimits";
import { resolveProfilePhotoCandidates } from "@/lib/images/avatarFallback";
import { recordProfileView } from "@/lib/firebase/unlimitedEngagementService";
import { formatTripDateRange } from "@/lib/geo/argentinaDestinations";
import {
  AlertBanner,
  BrutalistButton,
  ConfirmDialog,
  GlassEffectContainer,
  GlassEffectUnion,
  InfoMetricTile,
  LiquidGlassPopoverMenu,
  ScrollEdgeGlassMask,
  StealthCard,
  SubrouteGlassHeader,
  TacticalBadge,
  VESSEL_TOKENS,
  useToast,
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
    receivedPulses = [],
    markProfilePulseAsRead,
    setActiveView,
    getMutualKinkMatches,
    hasMutualPulse,
    isFavoriteProfile: isFavProp,
    toggleFavoriteProfile: toggleFavProp,
  } = useRadarMatrix();
  const {
    getBoundaryForProfile,
    applyBoundaryProtocol,
    removeBoundaryProtocol,
  } = useChat();
  const { showToast } = useToast();
  const { getProfileDossier } = useDiary();
  const { openVoiceRecorder } = useLogistics();
  const { openLivenessModal, currentUserUid, myProfile } = useAuth();
  const { t, language, isUnlimited, incognitoMode, openUnlimitedModal, quotaSettings } = useSettings();
  const maxFreeRadarDistanceMeters =
    quotaSettings?.maxFreeRadarDistanceMeters ?? FREE_TIER_LIMITS.maxFreeRadarDistanceMeters;
  const signalCtx = useSignalOptional();
  const router = useRouter();
  const [pulseNoteDraft, setPulseNoteDraft] = useState("");
  const [showPriorityPulseInput, setShowPriorityPulseInput] = useState(false);

  const isFavoriteProfile = isFavProp || (() => false);
  const toggleFavoriteProfile = toggleFavProp || (() => {});

  const [currentProfile, setCurrentProfile] = useState<VesselProfile>(profile);

  React.useEffect(() => {
    if (
      currentProfile.isCurrentUser ||
      !currentUserUid ||
      currentUserUid === "local-user" ||
      (isUnlimited && incognitoMode)
    ) {
      return;
    }
    void recordProfileView(currentProfile.id, {
      uid: currentUserUid,
      codename: myProfile.codename || "VESSEL",
      avatarUrl: myProfile.avatarUrl,
      isFogMode: myProfile.isFogMode,
      distanceMeters: currentProfile.distanceMeters,
    });
  }, [
    currentProfile.id,
    currentProfile.isCurrentUser,
    currentProfile.distanceMeters,
    currentUserUid,
    isUnlimited,
    incognitoMode,
    myProfile.codename,
    myProfile.avatarUrl,
    myProfile.isFogMode,
  ]);
  const activeProfileSignal = React.useMemo(() => {
    const cards = signalCtx?.tideCards;
    if (!cards || cards.length === 0) return null;
    return cards.find((c) => c.profile?.id === currentProfile.id)?.signal || null;
  }, [signalCtx?.tideCards, currentProfile.id]);
  const isAvailableNow = isProfileAvailableNow(currentProfile, activeProfileSignal);
  const [selectedPhotoIdx, setSelectedPhotoIdx] = useState(0);
  const [isBoundaryModalOpen, setIsBoundaryModalOpen] = useState(false);
  const [isBlockConfirmOpen, setIsBlockConfirmOpen] = useState(false);
  const [isReportSheetOpen, setIsReportSheetOpen] = useState(false);
  const [isPrivateNoteSheetOpen, setIsPrivateNoteSheetOpen] = useState(false);
  const [isPrivateNoteRevealed, setIsPrivateNoteRevealed] = useState(false);

  const effectiveDistanceForGate = Math.max(
    currentProfile.distanceMeters,
    currentProfile.realDistanceMeters ?? 0
  );
  const isDistant =
    !currentProfile.isCurrentUser &&
    effectiveDistanceForGate > maxFreeRadarDistanceMeters;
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
  const incomingPulse = React.useMemo(() => {
    if (currentProfile.isCurrentUser) return undefined;
    const codenameLower = currentProfile.codename?.toLowerCase();
    return receivedPulses.find(
      (p) =>
        p.fromProfileId === currentProfile.id ||
        (codenameLower && p.fromCodename?.toLowerCase() === codenameLower)
    );
  }, [receivedPulses, currentProfile.id, currentProfile.codename, currentProfile.isCurrentUser]);

  React.useEffect(() => {
    if (!currentProfile.isCurrentUser && incomingPulse && !incomingPulse.isRead) {
      markProfilePulseAsRead?.(currentProfile.id);
    }
  }, [
    currentProfile.isCurrentUser,
    currentProfile.id,
    incomingPulse,
    markProfilePulseAsRead,
  ]);

  const isMutualTapActive = Boolean(
    !currentProfile.isCurrentUser &&
      (isMutualPulseActive || (incomingPulse && (incomingPulse.returned || signalCount > 0)))
  );
  const rawGallery = Array.isArray(currentProfile.galleryUrls)
    ? currentProfile.galleryUrls
    : [];
  const photos = resolveProfilePhotoCandidates(rawGallery, currentProfile.avatarUrl);
  const boundary = getBoundaryForProfile
    ? getBoundaryForProfile(currentProfile.id)
    : null;
  const dossier = getProfileDossier
    ? getProfileDossier(currentProfile.id)
    : null;
  const roleAction = getRoleActionMeta(
    currentProfile.role,
    language,
    currentProfile.codename
  );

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

  const distanceLabel =
    profile.discretizedDistance?.displayLabel ||
    (profile.distanceMeters < 1000
      ? `${profile.distanceMeters} ${pickLang(language, "m de vos", "m from you", "m de você")}`
      : `${(profile.distanceMeters / 1000).toFixed(1)} km`);

  const bodyDotColor =
    profile.bodyState === "open"
      ? "bg-mintNeon shadow-mint-glow animate-pulse"
      : profile.bodyState === "occupied"
      ? "bg-bloodNeon shadow-blood-glow"
      : "bg-electricViolet shadow-violet-soft";

  return (
    <div
      role="region"
      aria-label={pickLang(
        language,
        `Detalle del perfil de ${profile.codename}`,
        `${profile.codename} profile details`,
        `Detalhes do perfil de ${profile.codename}`
      )}
      onTouchStart={handleEdgeTouchStart}
      onTouchEnd={handleEdgeTouchEnd}
      className="w-full h-full max-h-full min-h-0 flex flex-col bg-transparent select-none overflow-hidden text-glass-primary"
    >
      <div className="w-full max-w-[2200px] mx-auto flex-1 min-h-0 bg-transparent border-0 flex flex-col relative overflow-hidden shadow-2xl">
        {/* HEADER CANÓNICO LIQUID GLASS */}
        <SubrouteGlassHeader
          sticky={false}
          floatingDesktop={false}
          maxWidthClassName="max-w-none"
          onBack={onClose}
          backLabel={pickLang(language, "Volver", "Back", "Voltar")}
          backAriaLabel={pickLang(
            language,
            "Volver al radar",
            "Back to radar",
            "Voltar ao radar"
          )}
          closeAriaLabel={pickLang(
            language,
            "Cerrar perfil",
            "Close profile",
            "Fechar perfil"
          )}
          className="flex-shrink-0 !z-30 md:px-6"
          title={
            <span className="inline-flex items-center justify-center gap-1.5 min-w-0">
              <span
                className={`w-2 h-2 rounded-full flex-shrink-0 ${bodyDotColor}`}
                aria-hidden="true"
              />
              {dossier?.customAlias ? (
                <>
                  <span className="text-[var(--vessel-accent-ink)] font-bold truncate">
                    {dossier.customAlias}
                  </span>
                  <span className="text-glass-muted font-normal text-xs hidden sm:inline">
                    ({profile.codename})
                  </span>
                </>
              ) : (
                <span className="truncate">{profile.codename}</span>
              )}
            </span>
          }
          subtitle={
            <span className="text-[var(--vessel-accent-ink)] font-semibold tabular-nums">
              {distanceLabel}
            </span>
          }
          rightAction={
            <GlassEffectUnion
              unionId="profile-detail-header-actions"
              shape="capsule"
              divided={true}
              material="glass"
              interactive={true}
              className="flex items-center p-0.5 rounded-full shadow-sm"
            >
              {!currentProfile.isCurrentUser && (
                <BrutalistButton
                  type="button"
                  variant="ghost"
                  size="compact-icon"
                  data-testid={`detail-modal-favorite-toggle-${currentProfile.id}`}
                  onClick={() => toggleFavoriteProfile(currentProfile.id)}
                  aria-label={
                    isFavoriteProfile(currentProfile.id)
                      ? t.card?.favoriteActive || "Favorito Guardado"
                      : t.card?.favoriteBtn || "Marcar Favorito"
                  }
                  aria-pressed={isFavoriteProfile(currentProfile.id)}
                  title={
                    isFavoriteProfile(currentProfile.id)
                      ? t.card?.favoriteActive || "Favorito Guardado"
                      : t.card?.favoriteBtn || "Marcar Favorito"
                  }
                  className={`!w-9 !h-9 !min-h-0 !min-w-0 !p-0 !rounded-full flex items-center justify-center ${
                    VESSEL_TOKENS.touch.hitSlopY
                  } ${
                    isFavoriteProfile(currentProfile.id)
                      ? "!bg-amber-500/18 !text-[var(--vessel-amber-ink)]"
                      : "text-glass-secondary hover:!text-[var(--vessel-amber-ink)]"
                  }`}
                >
                  <Star
                    className={`w-4 h-4 stroke-[2.2] transition-transform ${
                      isFavoriteProfile(currentProfile.id)
                        ? "fill-amber-400 text-amber-400 scale-110"
                        : ""
                    }`}
                    aria-hidden="true"
                  />
                </BrutalistButton>
              )}

              {!currentProfile.isCurrentUser && (
                <LiquidGlassPopoverMenu
                  width={292}
                  aria-label={pickLang(
                    language,
                    "Opciones de seguridad y reporte",
                    "Safety and report options",
                    "Opções de segurança e denúncia"
                  )}
                  renderTrigger={({ ref, toggle, ariaProps }) => (
                    <BrutalistButton
                      ref={ref}
                      type="button"
                      variant="ghost"
                      size="compact-icon"
                      onClick={toggle}
                      aria-label={pickLang(
                        language,
                        "Opciones de seguridad y reporte",
                        "Safety and report options",
                        "Opções de segurança e denúncia"
                      )}
                      title={pickLang(
                        language,
                        "Límites y reporte",
                        "Boundaries & report",
                        "Limites e denúncia"
                      )}
                      className={`!w-9 !h-9 !min-h-0 !min-w-0 !p-0 !rounded-full flex items-center justify-center ${
                        VESSEL_TOKENS.touch.hitSlopY
                      } ${
                        boundary
                          ? "!bg-electricViolet/20 text-[var(--vessel-accent-ink)]"
                          : "text-glass-secondary hover:text-glass-primary"
                      }`}
                      {...ariaProps}
                    >
                      <ShieldAlert className="w-4 h-4 stroke-[2.2]" aria-hidden="true" />
                    </BrutalistButton>
                  )}
                  sections={[
                    {
                      items: [
                        ...(boundary?.protocol
                          ? [
                              {
                                id: "restore",
                                label: pickLang(
                                  language,
                                  "Restaurar conexión",
                                  "Restore connection",
                                  "Restaurar conexão"
                                ),
                                subtitle: pickLang(
                                  language,
                                  "Quitar límite activo",
                                  "Remove active boundary",
                                  "Remover limite ativo"
                                ),
                                icon: <RotateCcw className="w-4 h-4" aria-hidden="true" />,
                                tone: "emerald" as const,
                                onSelect: () => {
                                  audioEngine.playPulse();
                                  removeBoundaryProtocol?.(currentProfile.id);
                                  showToast({
                                    tone: "success",
                                    message: pickLang(
                                      language,
                                      `Conexión restaurada con ${currentProfile.codename}`,
                                      `Connection restored with ${currentProfile.codename}`,
                                      `Conexão restaurada com ${currentProfile.codename}`
                                    ),
                                  });
                                },
                              },
                            ]
                          : []),
                        {
                          id: "mute",
                          label:
                            boundary?.chatStatus === "muted"
                              ? pickLang(
                                  language,
                                  "Quitar silencio",
                                  "Unmute notifications",
                                  "Reativar avisos"
                                )
                              : pickLang(
                                  language,
                                  "Silenciar",
                                  "Mute",
                                  "Silenciar"
                                ),
                          subtitle:
                            boundary?.chatStatus === "muted"
                              ? pickLang(
                                  language,
                                  "Volver a recibir avisos",
                                  "Resume chat notifications",
                                  "Voltar a receber notificações"
                                )
                              : pickLang(
                                  language,
                                  "Apaga avisos sin cerrar la charla",
                                  "Silence pings without closing chat",
                                  "Silencia avisos sem encerrar o chat"
                                ),
                          icon: <VolumeX className="w-4 h-4" aria-hidden="true" />,
                          tone: "sky",
                          active: boundary?.chatStatus === "muted",
                          onSelect: () => {
                            audioEngine.playPulse();
                            if (boundary?.chatStatus === "muted") {
                              removeBoundaryProtocol?.(currentProfile.id);
                              showToast({
                                tone: "info",
                                message: pickLang(
                                  language,
                                  `Notificaciones reactivadas para ${currentProfile.codename}`,
                                  `Notifications resumed for ${currentProfile.codename}`,
                                  `Notificações reativadas para ${currentProfile.codename}`
                                ),
                              });
                            } else {
                              applyBoundaryProtocol?.(currentProfile.id, {
                                protocol: "cooldown",
                                chatStatus: "muted",
                                publicAlbumsVisible: true,
                                privateVaultRevoked: false,
                                radarVisibility: "normal",
                                reason: pickLang(
                                  language,
                                  "Chat silenciado",
                                  "Muted chat notifications",
                                  "Notificações silenciadas"
                                ),
                              });
                              showToast({
                                tone: "info",
                                message: pickLang(
                                  language,
                                  `${currentProfile.codename} silenciado`,
                                  `${currentProfile.codename} muted`,
                                  `${currentProfile.codename} silenciado`
                                ),
                              });
                            }
                          },
                        },
                        {
                          id: "kind-closure",
                          label: pickLang(
                            language,
                            "Despedirse con buena onda",
                            "Kind closure",
                            "Despedida numa boa"
                          ),
                          subtitle: pickLang(
                            language,
                            "Mensaje respetuoso y solo lectura",
                            "Respectful note and read-only",
                            "Mensagem educada e modo leitura"
                          ),
                          icon: <HeartHandshake className="w-4 h-4" aria-hidden="true" />,
                          tone: "emerald",
                          badge: (
                            <TacticalBadge variant="emerald" size="xs">
                              +5
                            </TacticalBadge>
                          ),
                          active: boundary?.protocol === "polite_archive",
                          onSelect: () => setIsBoundaryModalOpen(true),
                        },
                        {
                          id: "block",
                          label:
                            boundary?.protocol === "hard_boundary"
                              ? pickLang(
                                  language,
                                  "Desbloquear",
                                  "Unblock",
                                  "Desbloquear"
                                )
                              : pickLang(
                                  language,
                                  "Bloquear",
                                  "Block",
                                  "Bloquear"
                                ),
                          subtitle:
                            boundary?.protocol === "hard_boundary"
                              ? pickLang(
                                  language,
                                  "Restaurar visibilidad y chat",
                                  "Restore visibility and chat",
                                  "Restaurar visibilidade e chat"
                                )
                              : pickLang(
                                  language,
                                  "Corta el chat y oculta del radar",
                                  "Disconnect chat and hide from radar",
                                  "Corta o chat e oculta do radar"
                                ),
                          icon: <Ban className="w-4 h-4" aria-hidden="true" />,
                          tone: "amber",
                          active: boundary?.protocol === "hard_boundary",
                          onSelect: () => {
                            if (boundary?.protocol === "hard_boundary") {
                              audioEngine.playPulse();
                              removeBoundaryProtocol?.(currentProfile.id);
                              showToast({
                                tone: "success",
                                message: pickLang(
                                  language,
                                  `${currentProfile.codename} desbloqueado`,
                                  `${currentProfile.codename} unblocked`,
                                  `${currentProfile.codename} desbloqueado`
                                ),
                              });
                            } else {
                              setIsBlockConfirmOpen(true);
                            }
                          },
                        },
                      ],
                    },
                    {
                      items: [
                        {
                          id: "report",
                          label: pickLang(
                            language,
                            "Reportar perfil",
                            "Report profile",
                            "Denunciar perfil"
                          ),
                          subtitle: pickLang(
                            language,
                            "Denunciar a moderación",
                            "Report to moderation",
                            "Denunciar à moderação"
                          ),
                          icon: <Flag className="w-4 h-4" aria-hidden="true" />,
                          tone: "danger",
                          destructive: true,
                          onSelect: () => setIsReportSheetOpen(true),
                        },
                      ],
                    },
                  ]}
                />
              )}
            </GlassEffectUnion>
          }
        />

        {/* CUERPO RESPONSIVO EN 1 SOLO SCROLL LIMPIO */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain relative scroll-smooth flex flex-col md:flex-row md:overflow-hidden custom-scrollbar">
          {/* COLUMNA IZQUIERDA: HERO VISUAL (<3s) */}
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

          {/* COLUMNA DERECHA: FLUJO ÚNICO DE 5 BLOQUES SIN PESTAÑAS */}
          <div className="w-full md:w-[54%] lg:w-[56%] xl:w-[60%] md:h-full md:overflow-y-auto p-4 md:p-6 lg:p-8 space-y-4 pb-52 md:pb-8 custom-scrollbar">
            {/* 1.0 Banner Viajo Pronto (si el perfil anunció viaje) */}
            {currentProfile.travelPlan?.cityName && (
              <AlertBanner
                tone="warning"
                testId="profile-detail-travel-plan-banner"
                icon={<Plane className="w-4 h-4" aria-hidden="true" />}
                title={
                  <span className="inline-flex items-center gap-2 flex-wrap">
                    <span>
                      {pickLang(
                        language,
                        `Viaja a ${currentProfile.travelPlan.cityName}`,
                        `Traveling to ${currentProfile.travelPlan.cityName}`,
                        `Viaja para ${currentProfile.travelPlan.cityName}`
                      )}
                    </span>
                    <TacticalBadge variant="amber" size="xs">
                      {formatTripDateRange(
                        currentProfile.travelPlan.arrivalDate,
                        currentProfile.travelPlan.departureDate,
                        language
                      ) ||
                        pickLang(language, "Modo Viajero", "Travel Mode", "Modo Viajante")}
                    </TacticalBadge>
                  </span>
                }
                description={pickLang(
                  language,
                  "Explora esta plaza desde Modo Viajero para coordinar antes de llegar.",
                  "Exploring this city via Travel Mode to coordinate ahead of arrival.",
                  "Explorando esta cidade no Modo Viajante para combinar antes da chegada."
                )}
              />
            )}

            {/* 1. Banner de Toque Recibido / Onda Mutua */}
            {!currentProfile.isCurrentUser &&
              incomingPulse &&
              (!isMutualTapActive || Boolean(incomingPulse.note) || !isLockedByDistance) && (
                <AlertBanner
                  tone={isMutualTapActive ? "success" : "info"}
                  testId="profile-incoming-tap-banner"
                  icon={
                    isMutualTapActive ? (
                      <Zap className="w-4 h-4 fill-current" aria-hidden="true" />
                    ) : (
                      <Flame className="w-4 h-4 fill-current" aria-hidden="true" />
                    )
                  }
                  title={
                    <span className="inline-flex items-center gap-2 flex-wrap">
                      <span>
                        {isMutualTapActive
                          ? pickLang(language, "Onda mutua", "Mutual vibe", "Clima mútuo")
                          : pickLang(
                              language,
                              "Te tiró un toque",
                              "Sent you a tap",
                              "Mandou um toque"
                            )}
                      </span>
                      {incomingPulse.isPriority && (
                        <TacticalBadge variant="violet" size="xs">
                          {pickLang(language, "Toque Prioritario", "Priority Tap", "Toque Prioritário")}
                        </TacticalBadge>
                      )}
                    </span>
                  }
                  description={
                    incomingPulse.note
                      ? `“${incomingPulse.note}”`
                      : isMutualTapActive
                      ? pickLang(
                          language,
                          "Ambos se tiraron un toque. Podés abrir chat directo.",
                          "You both sent a tap. You can jump straight into chat.",
                          "Os dois mandaram toque. Já podem conversar direto."
                        )
                      : pickLang(
                          language,
                          "Devolvé el toque en 1 tap para activar onda mutua o abrí chat.",
                          "Tap back in 1 tap for mutual vibe or open chat.",
                          "Retribua em 1 toque para clima mútuo ou abra o chat."
                        )
                  }
                  actions={
                    !isMutualTapActive ? (
                      <BrutalistButton
                        type="button"
                        variant="primary"
                        size="compact"
                        data-testid="profile-return-tap-btn"
                        onClick={() => {
                          audioEngine.playSubBass(65, 0.15);
                          transmitSignal?.(currentProfile.id);
                        }}
                        className="text-xs font-sans font-semibold shrink-0"
                      >
                        <Flame className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                        <span>
                          {pickLang(language, "Devolver toque", "Tap back", "Retribuir")}
                        </span>
                      </BrutalistButton>
                    ) : canChatDirectly ? (
                      <BrutalistButton
                        type="button"
                        variant="primary"
                        size="compact"
                        onClick={() => {
                          audioEngine.playPulse();
                          onOpenChat(currentProfile.id);
                        }}
                        className="text-xs font-sans font-semibold shrink-0"
                      >
                        <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{pickLang(language, "Chatear", "Chat", "Conversar")}</span>
                      </BrutalistButton>
                    ) : undefined
                  }
                />
              )}

            {/* 1a. Banner Disponible Ahora (Unificado: Señal + OnTheClock) */}
            {isAvailableNow && (
              <AlertBanner
                tone="warning"
                testId="profile-detail-on-the-clock-banner"
                icon={<Zap className="w-4 h-4 fill-current" aria-hidden="true" />}
                title={
                  t.geo?.radarAvailableNow ||
                  pickLang(
                    language,
                    "Disponible ahora · Pinta ya",
                    "Available now · Ready",
                    "Disponível agora · Rola já"
                  )
                }
                description={
                  currentProfile.onTheClock?.statusNote
                    ? `“${currentProfile.onTheClock.statusNote}”`
                    : pickLang(
                        language,
                        "Activo para encuentro inmediato.",
                        "Active for immediate meetup.",
                        "Ativo para encontro imediato."
                      )
                }
                actions={
                  <TacticalBadge variant="amber" size="xs" pulse>
                    {pickLang(language, "Activo", "Live", "Ativo")}
                  </TacticalBadge>
                }
              />
            )}

            {/* 1b. Banner Distancia / Sintonía Mutua */}
            {isLockedByDistance && (
              <AlertBanner
                tone={isMutualPulseActive ? "success" : "info"}
                icon={
                  isMutualPulseActive ? (
                    <Flame className="w-4 h-4 fill-current" aria-hidden="true" />
                  ) : (
                    <Satellite className="w-4 h-4" aria-hidden="true" />
                  )
                }
                title={
                  <span className="inline-flex items-center gap-2 flex-wrap">
                    <span>
                      {isMutualPulseActive
                        ? t.card.mutualPulseBanner ||
                          pickLang(
                            language,
                            "Sintonía mutua · Chat libre desbloqueado",
                            "Mutual vibe · Free chat unlocked",
                            "Sintonia mútua · Chat livre desbloqueado"
                          )
                        : t.card.distantSignalBanner ||
                          pickLang(
                            language,
                            "Señal fuera de rango local (> 10 km)",
                            "Signal outside local range (> 10 km)",
                            "Sinal fora do raio local (> 10 km)"
                          )}
                    </span>
                    <TacticalBadge variant={isMutualPulseActive ? "emerald" : "violet"} size="xs">
                      {profile.discretizedDistance?.displayLabel ||
                        `${(profile.distanceMeters / 1000).toFixed(1)} km`}
                    </TacticalBadge>
                  </span>
                }
                description={
                  isMutualPulseActive
                    ? pickLang(
                        language,
                        "Ambos se tiraron un toque. La barrera de distancia queda desactivada para chatear gratis.",
                        "Both sent a pulse. The distance barrier is bypassed for free chatting.",
                        "Os dois mandaram um toque. A barreira de distância foi removida para conversar grátis."
                      )
                    : t.card.distantSignalDesc ||
                      pickLang(
                        language,
                        "Mandá un toque para activar onda mutua o chateá ya con Vessel Unlimited.",
                        "Send a tap for mutual vibe or chat now with Vessel Unlimited.",
                        "Mande um toque para ativar clima mútuo ou converse já com Vessel Unlimited."
                      )
                }
                actions={
                  !isMutualPulseActive ? (
                    <BrutalistButton
                      variant="primary"
                      size="compact"
                      onClick={() => openUnlimitedModal()}
                      className="text-xs font-sans font-semibold"
                    >
                      <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {t.card.openUnlimitedChatBtn ||
                          pickLang(
                            language,
                            "Desbloquear chat",
                            "Unlock Instant Chat",
                            "Desbloquear chat"
                          )}
                      </span>
                    </BrutalistButton>
                  ) : undefined
                }
              />
            )}

            {/* 2. MORBOS MUTUOS (RESONANCIA CIEGA) — PROTAGONISTA ARRIBA DE TODO */}
            {mutualKinks.length > 0 && (
              <StealthCard
                tone="crimson"
                padding="md"
                radius="lg"
                elevated={false}
                accented
                data-testid="profile-detail-mutual-kinks"
                className="space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Flame
                      className="w-4 h-4 text-bloodNeon fill-current animate-pulse shrink-0"
                      aria-hidden="true"
                    />
                    <h4 className="text-xs sm:text-sm font-sans font-bold text-glass-primary">
                      {pickLang(
                        language,
                        `Morbos mutuos (${mutualKinks.length})`,
                        `Mutual kinks (${mutualKinks.length})`,
                        `Fetiches em comum (${mutualKinks.length})`
                      )}
                    </h4>
                  </div>
                  <TacticalBadge variant="blood" size="xs">
                    {pickLang(
                      language,
                      "Coincidencia secreta",
                      "Secret match",
                      "Match secreto"
                    )}
                  </TacticalBadge>
                </div>
                <p className="text-xs text-glass-secondary font-sans leading-relaxed">
                  {pickLang(
                    language,
                    "Solo se muestran los gustos que ambos marcaron en privado.",
                    "Only kinks you both marked privately are revealed.",
                    "Só mostramos os gostos que vocês dois marcaram em sigilo."
                  )}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {mutualKinks.map((k) => {
                    const kinkDef = getAllKinks().find((x) => x.id === k.kinkId);
                    const localizedLabel = getKinkLocalizedLabel(
                      k.kinkId,
                      t,
                      kinkDef?.name
                    );
                    return (
                      <TacticalBadge
                        key={k.kinkId}
                        variant="blood"
                        size="sm"
                        icon={<Flame className="w-3 h-3 fill-current" aria-hidden="true" />}
                      >
                        {localizedLabel}
                      </TacticalBadge>
                    );
                  })}
                </div>
              </StealthCard>
            )}

            {/* 3. ATRIBUTOS ESENCIALES + SALUD + SALIDA */}
            <div className="grid grid-cols-2 gap-2.5">
              <InfoMetricTile
                icon={<Flame className="w-4 h-4" />}
                tone="violet"
                label={pickLang(
                  language,
                  "Rol corporal",
                  "Role / Position",
                  "Posição"
                )}
                value={getRoleDisplayLabel(profile.role, language)}
              />
              <InfoMetricTile
                icon={
                  isImmediateHost ? (
                    <Home className="w-4 h-4" />
                  ) : (
                    <Car className="w-4 h-4" />
                  )
                }
                tone={isImmediateHost ? "emerald" : "default"}
                label={pickLang(language, "Lugar", "Hosting", "Local")}
                value={
                  isImmediateHost
                    ? pickLang(language, "Tiene lugar", "Has place", "Tem local")
                    : pickLang(language, "Se mueve", "Travels", "Se desloca")
                }
              />
              <InfoMetricTile
                icon={<User className="w-4 h-4" />}
                label={pickLang(language, "Yo soy", "I Am", "Eu sou")}
                value={getYoSoyLocalizedLabel(profile.yoSoy, t)}
              />
              <InfoMetricTile
                icon={<Ruler className="w-4 h-4" />}
                label={pickLang(language, "Físico", "Body", "Físico")}
                value={`${profile.heightCm} cm · ${profile.weightKg} kg`}
              />
            </div>

            {/* Salud Preventiva VIH / PrEP */}
            <StealthCard
              tone="card"
              padding="md"
              radius="lg"
              elevated={false}
              className="flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-[10px] satin-well-input text-[var(--vessel-accent-ink)] flex items-center justify-center flex-shrink-0">
                  <ShieldCheck className="w-4 h-4 stroke-[2.25]" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <span className="text-[11px] font-sans text-glass-muted block font-medium">
                    {pickLang(
                      language,
                      "Salud preventiva · VIH",
                      "Preventive Health · HIV",
                      "Saúde preventiva · HIV"
                    )}
                  </span>
                  <div className="text-xs font-sans font-bold text-glass-primary mt-0.5 flex items-center gap-1.5 flex-wrap">
                    <span>{profile.hivStatus}</span>
                    {/indetectable|I=I/i.test(profile.hivStatus || "") && (
                      <TacticalBadge variant="violet" size="xs">
                        {pickLang(language, "I=I · Cero riesgo", "U=U · Zero risk", "I=I · Risco zero")}
                      </TacticalBadge>
                    )}
                    {/prep/i.test(profile.hivStatus || "") && (
                      <TacticalBadge variant="cyan" size="xs">
                        {pickLang(language, "Protegido con PrEP", "Protected with PrEP", "Protegido com PrEP")}
                      </TacticalBadge>
                    )}
                  </div>
                </div>
              </div>
              <TacticalBadge variant="neutral" size="xs">
                {profile.healthStatus?.testedDate ||
                  pickLang(language, "Al día", "Up to date", "Em dia")}
              </TacticalBadge>
            </StealthCard>

            {/* 4. BIO & NOTA DE VOZ */}
            {profile.statement && (
              <StealthCard
                tone="card"
                padding="md"
                radius="lg"
                elevated={false}
                className="space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold text-glass-secondary font-sans">
                    {t.card?.aboutMe ||
                      pickLang(language, "Bio / Qué onda", "Bio", "Bio / Vibe")}
                  </h3>
                  {isLockedByDistance && (
                    <TacticalBadge
                      variant="amber"
                      size="xs"
                      icon={<Lock className="w-3 h-3" aria-hidden="true" />}
                    >
                      {pickLang(
                        language,
                        "Clasificado (+10 km)",
                        "Classified (+10 km)",
                        "Restrito (+10 km)"
                      )}
                    </TacticalBadge>
                  )}
                </div>
                {isLockedByDistance ? (
                  <div className="space-y-1.5 py-1">
                    <p
                      aria-hidden="true"
                      className="text-xs text-glass-muted leading-relaxed font-sans select-none tracking-widest blur-[2px]"
                    >
                      {pickLang(
                        language,
                        "Contenido privado protegido hasta desbloquear distancia.",
                        "Private content protected until distance unlock.",
                        "Conteúdo privado protegido até desbloquear a distância."
                      )}
                    </p>
                    <p className="text-xs text-[var(--vessel-amber-ink)] font-sans leading-relaxed">
                      {pickLang(
                        language,
                        "Biografía y detalles clasificados para perfiles a más de 10 km. Desbloqueá con Vessel Unlimited.",
                        "Bio and details classified for profiles beyond 10 km. Unlock with Vessel Unlimited.",
                        "Bio e detalhes restritos para perfis a mais de 10 km. Desbloqueie com Vessel Unlimited."
                      )}
                    </p>
                  </div>
                ) : (
                  <p className="text-xs sm:text-sm text-glass-secondary leading-relaxed font-sans m3e-text-pretty">
                    {profile.statement}
                  </p>
                )}
              </StealthCard>
            )}

            {(currentProfile.voiceVibe || currentProfile.isCurrentUser) && (
              <StealthCard
                tone="card"
                padding="md"
                radius="lg"
                elevated={false}
                className="space-y-2.5"
              >
                <div className="flex items-center gap-2 text-xs font-semibold font-sans text-[var(--vessel-accent-ink)]">
                  <Mic className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    {pickLang(language, "Nota de voz del perfil", "Voice Note", "Áudio de apresentação")}
                  </span>
                </div>

                {currentProfile.voiceVibe ? (
                  <VoiceVibePlayer voice={currentProfile.voiceVibe} />
                ) : currentProfile.isCurrentUser ? (
                  <BrutalistButton
                    variant="glass"
                    size="sm"
                    onClick={() => openVoiceRecorder()}
                    className="w-full text-xs font-sans font-semibold text-[var(--vessel-accent-ink)]"
                  >
                    <Mic className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {pickLang(
                        language,
                        "Grabar nota de voz de saludo",
                        "Record a voice greeting for your profile",
                        "Gravar áudio de apresentação para seu perfil"
                      )}
                    </span>
                  </BrutalistButton>
                ) : null}
              </StealthCard>
            )}

            {/* Credenciales limpias (sin hash técnico) + Hospedaje */}
            {(profile.verification?.isVerified ||
              profile.isCurrentUser ||
              profile.isAntiGhost) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {profile.verification?.isVerified ? (
                  <StealthCard
                    tone="violet"
                    padding="sm"
                    radius="lg"
                    elevated={false}
                    className="flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-[10px] bg-electricViolet text-white flex items-center justify-center shrink-0">
                        <ShieldCheck className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <span className="text-xs font-sans font-bold text-glass-primary block truncate">
                          {profile.verification.badgeLabel ||
                            pickLang(language, "Verificado 3D", "3D Verified", "Verificado 3D")}
                        </span>
                        <span className="text-[11px] text-glass-secondary font-sans block truncate">
                          {pickLang(
                            language,
                            "Identidad biométrica validada",
                            "Biometric identity verified",
                            "Identidade biométrica validada"
                          )}
                        </span>
                      </div>
                    </div>
                  </StealthCard>
                ) : profile.isCurrentUser ? (
                  <StealthCard
                    tone="violet"
                    padding="sm"
                    radius="lg"
                    elevated={false}
                    className="flex items-center justify-between gap-2"
                  >
                    <span className="text-xs font-sans font-bold text-glass-primary">
                      {pickLang(language, "Verificación 3D", "3D Face Verification", "Verificação 3D")}
                    </span>
                    <BrutalistButton
                      variant="primary"
                      size="compact"
                      onClick={() => {
                        onClose();
                        openLivenessModal();
                      }}
                      className="text-xs font-sans font-semibold"
                    >
                      {pickLang(language, "Verificar", "Verify", "Verificar")}
                    </BrutalistButton>
                  </StealthCard>
                ) : null}

                {profile.isAntiGhost && (
                  <StealthCard
                    tone="emerald"
                    padding="sm"
                    radius="lg"
                    elevated={false}
                    className="flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-[10px] bg-emerald-500/20 text-[var(--vessel-sage-ink)] flex items-center justify-center shrink-0">
                        <CheckCircle2 className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <span className="text-xs font-sans font-bold text-glass-primary block truncate">
                          {pickLang(language, "Cero plantones", "Anti-Ghost", "Sem ghosting")}
                        </span>
                        <span className="text-[11px] text-[var(--vessel-sage-ink)] font-sans tabular-nums truncate block">
                          ~{profile.responseRateMinutes || 3} min resp.
                        </span>
                      </div>
                    </div>
                    <TacticalBadge variant="emerald" size="xs">
                      {profile.respectScore || 98}%
                    </TacticalBadge>
                  </StealthCard>
                )}
              </div>
            )}

            {currentProfile.hostCard && (
              <HostCardBadge
                hostCard={currentProfile.hostCard}
                onClick={() => {
                  if (currentProfile.isCurrentUser) {
                    safeStartViewTransition(() => {
                      router.push("/account/vibe");
                    });
                  }
                }}
              />
            )}

            {/* Nota privada personal (solo visible para vos) */}
            {!currentProfile.isCurrentUser && (
              <StealthCard
                tone="card"
                padding="md"
                radius="lg"
                elevated={false}
                data-testid="profile-private-note-card"
                className="space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold font-sans text-glass-primary min-w-0">
                    <StickyNote
                      className="w-4 h-4 text-[var(--vessel-amber-ink)] shrink-0"
                      aria-hidden="true"
                    />
                    <span className="truncate">
                      {pickLang(
                        language,
                        "Nota privada · Solo vos",
                        "Private note · Only you",
                        "Nota privada · Só você"
                      )}
                    </span>
                  </div>

                  <BrutalistButton
                    type="button"
                    variant="ghost"
                    size="compact"
                    data-testid="profile-private-note-edit-btn"
                    onClick={() => setIsPrivateNoteSheetOpen(true)}
                    className="!min-h-[34px] !px-2.5 text-xs font-sans font-semibold text-[var(--vessel-accent-ink)] shrink-0"
                  >
                    {dossier?.privateNotes?.trim() || dossier?.customAlias?.trim()
                      ? pickLang(language, "Editar", "Edit", "Editar")
                      : pickLang(language, "Agregar nota", "Add note", "Adicionar nota")}
                  </BrutalistButton>
                </div>

                {dossier?.privateNotes?.trim() ? (
                  <button
                    type="button"
                    onClick={() => setIsPrivateNoteRevealed((prev) => !prev)}
                    className="w-full p-2.5 rounded-2xl satin-well-input flex items-center justify-between gap-2 text-left text-xs font-sans cursor-pointer border-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <span
                      className={
                        isPrivateNoteRevealed
                          ? "text-glass-primary leading-relaxed"
                          : "text-glass-muted truncate"
                      }
                    >
                      {isPrivateNoteRevealed
                        ? dossier.privateNotes
                        : pickLang(
                            language,
                            "Nota privada oculta (tocá para ver)",
                            "Private note hidden (tap to reveal)",
                            "Nota privada oculta (toque para ver)"
                          )}
                    </span>
                    {isPrivateNoteRevealed ? (
                      <EyeOff
                        className="w-3.5 h-3.5 text-glass-muted shrink-0"
                        aria-hidden="true"
                      />
                    ) : (
                      <Eye
                        className="w-3.5 h-3.5 text-glass-muted shrink-0"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                ) : (
                  <p className="text-xs text-glass-muted font-sans leading-relaxed">
                    {pickLang(
                      language,
                      "Guardá un apodo, timbre o recordatorio privado sobre este perfil.",
                      "Save a private alias, buzzer info, or reminder for this profile.",
                      "Salve um apelido, interfone ou lembrete privado sobre este perfil."
                    )}
                  </p>
                )}
              </StealthCard>
            )}

            {/* 4. TESTIMONIOS & DOBLE CONSENTIMIENTO */}
            <ProfileTestimonialsCard profile={currentProfile} language={language} />

            {/* 5. BÓVEDA PRIVADA */}
            <PrivateVault
              items={profile.privateVault || []}
              profileCodename={profile.codename}
              isOwner={!!profile.isCurrentUser}
            />

            {!profile.isCurrentUser && (
              <div className="pt-2 pb-4 flex justify-center">
                <BrutalistButton
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsReportSheetOpen(true)}
                  data-testid="profile-footer-report-btn"
                  className="min-h-[44px] text-[var(--vessel-crimson-ink)] hover:bg-bloodNeon/10"
                >
                  <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {pickLang(
                      language,
                      `Reportar a ${profile.codename}`,
                      `Report ${profile.codename}`,
                      `Denunciar ${profile.codename}`
                    )}
                  </span>
                </BrutalistButton>
              </div>
            )}
          </div>
        </div>

        {/* BOTTOM ACTION DOCK: SOLO TOQUE + CHATEAR */}
        <div className="relative flex-shrink-0 z-30">
          <ScrollEdgeGlassMask
            edge="bottom"
            intensity="soft"
            heightClassName="h-10"
            className="absolute -top-10 inset-x-0 pointer-events-none"
          />

          <footer className="satin-surface-card bg-obsidian-surface/95 border-0 shadow-card p-2.5 md:px-6 md:py-3.5 lg:pb-[max(0.875rem,env(safe-area-inset-bottom,0px))] text-glass-primary">
            <GlassEffectContainer
              namespace="profile-detail-dock"
              spacing={8}
              className="flex items-center gap-2 md:gap-3 w-full"
            >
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
                  <User className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {pickLang(language, "Editar mi perfil", "Edit My Profile", "Editar meu perfil")}
                  </span>
                </BrutalistButton>
              ) : (
                <>
                  {/* Botón 1: Toque Directo (o Toque Prioritario con nota para Unlimited) */}
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    {isUnlimited && showPriorityPulseInput && (
                      <div className="flex items-center gap-1.5 bg-electricViolet/10 rounded-2xl px-2.5 py-1">
                        <input
                          type="text"
                          value={pulseNoteDraft}
                          maxLength={60}
                          onChange={(e) => setPulseNoteDraft(e.target.value)}
                          placeholder={pickLang(language, "Mini nota (opcional)...", "Mini note...", "Recado rápido...")}
                          className="w-32 sm:w-40 bg-transparent text-xs text-glass-primary placeholder:text-glass-muted focus:outline-none"
                        />
                        <BrutalistButton
                          type="button"
                          variant="primary"
                          size="xs"
                          onClick={() => {
                            if (typeof transmitSignal === "function") {
                              transmitSignal(currentProfile.id, {
                                isPriority: true,
                                note: pulseNoteDraft,
                              });
                            }
                            setPulseNoteDraft("");
                            setShowPriorityPulseInput(false);
                          }}
                        >
                          {pickLang(language, "Enviar", "Send", "Enviar")}
                        </BrutalistButton>
                      </div>
                    )}
                    <BrutalistButton
                      variant={signalCount > 0 ? "primary" : "glass"}
                      size="icon"
                      soundEffect="pulse"
                      aria-pressed={signalCount > 0}
                      onClick={() => {
                        if (signalCount > 0) {
                          if (typeof transmitSignal === "function") {
                            transmitSignal(currentProfile.id);
                          }
                          setPulseNoteDraft("");
                          setShowPriorityPulseInput(false);
                          return;
                        }
                        if (isUnlimited && !showPriorityPulseInput) {
                          setShowPriorityPulseInput(true);
                          return;
                        }
                        if (typeof transmitSignal === "function") {
                          if (isUnlimited) {
                            transmitSignal(currentProfile.id, {
                              isPriority: true,
                              note: pulseNoteDraft,
                            });
                          } else {
                            transmitSignal(currentProfile.id);
                          }
                          setPulseNoteDraft("");
                          setShowPriorityPulseInput(false);
                        }
                      }}
                      aria-label={pickLang(
                        language,
                        `Enviar toque a ${currentProfile.codename}`,
                        `Send tap to ${currentProfile.codename}`,
                        `Mandar toque para ${currentProfile.codename}`
                      )}
                      title={
                        signalCount > 0
                          ? pickLang(
                              language,
                              "Toque enviado (tocá para quitar)",
                              "Tap sent (tap to remove)",
                              "Toque enviado (toque para remover)"
                            )
                          : isUnlimited
                          ? pickLang(
                              language,
                              "Toque Prioritario con nota opcional",
                              "Priority tap with optional note",
                              "Toque Prioritário com recado"
                            )
                          : roleAction.tooltipTemplate
                      }
                      className={`min-h-[48px] min-w-[48px] !rounded-2xl flex-shrink-0 relative ${
                        signalCount > 0 ? "shadow-violet-soft vessel-tap-pop" : ""
                      }`}
                    >
                      <Flame
                        className={`w-4 h-4 ${
                          signalCount > 0
                            ? "fill-current text-white"
                            : "text-[var(--vessel-accent-ink)]"
                        }`}
                        aria-hidden="true"
                      />
                    </BrutalistButton>
                  </div>

                  {/* Botón 2: Chatear (o Desbloquear Unlimited si fuera de radio) */}
                  {canChatDirectly ? (
                    <BrutalistButton
                      variant={isMutualPulseActive ? "mint" : "primary"}
                      size="lg"
                      onClick={() => {
                        onClose();
                        onOpenChat(currentProfile.id);
                      }}
                      aria-label={pickLang(language, "Abrir chat efímero", "Open ephemeral chat", "Abrir chat efêmero")}
                      className="flex-1 min-h-[48px]"
                    >
                      <MessageSquare
                        className={`w-4 h-4 ${isMutualPulseActive ? "fill-current" : ""}`}
                        aria-hidden="true"
                      />
                      <span>
                        {isMutualPulseActive
                          ? t.card.mutualPulseChat || pickLang(language, "Chatear · Onda mutua", "Chat · Mutual vibe", "Conversar · Sintonia")
                          : pickLang(language, "Chatear", "Chat", "Conversar")}
                      </span>
                    </BrutalistButton>
                  ) : (
                    <BrutalistButton
                      variant="primary"
                      size="lg"
                      soundEffect="pulse"
                      onClick={() => openUnlimitedModal()}
                      aria-label={pickLang(
                        language,
                        "Desbloquear chat inmediato con VESSEL UNLIMITED",
                        "Unlock instant chat with VESSEL UNLIMITED",
                        "Desbloquear chat imediato com VESSEL UNLIMITED"
                      )}
                      className="flex-1 min-h-[48px] shadow-violet-soft"
                    >
                      <Lock
                        className="w-4 h-4 text-white stroke-[2.5]"
                        aria-hidden="true"
                      />
                      <span>
                        {t.card.openUnlimitedChatBtn ||
                          pickLang(
                            language,
                            "Desbloquear chat (Vessel Unlimited)",
                            "Unlock Instant Chat (Vessel Unlimited)",
                            "Desbloquear chat (Vessel Unlimited)"
                          )}
                      </span>
                    </BrutalistButton>
                  )}
                </>
              )}
            </GlassEffectContainer>
          </footer>
        </div>

        {/* Modal de Gestión de Límites si está activo */}
        {isBoundaryModalOpen && (
          <BoundaryManagerModal
            profileId={currentProfile.id}
            onClose={() => setIsBoundaryModalOpen(false)}
            onOpenReport={() => {
              setIsBoundaryModalOpen(false);
              setIsReportSheetOpen(true);
            }}
          />
        )}

        {!currentProfile.isCurrentUser && (
          <>
            <ConfirmDialog
              isOpen={isBlockConfirmOpen}
              onClose={() => setIsBlockConfirmOpen(false)}
              tone="danger"
              title={pickLang(
                language,
                `¿Bloquear a ${currentProfile.codename}?`,
                `Block ${currentProfile.codename}?`,
                `Bloquear ${currentProfile.codename}?`
              )}
              description={pickLang(
                language,
                "Corta el chat al instante, revoca bóvedas privadas y oculta su perfil del radar.",
                "Disconnects chat immediately, revokes private vaults, and hides them from radar.",
                "Encerra o chat na hora, revoga álbuns privados e oculta do radar."
              )}
              confirmLabel={pickLang(language, "Bloquear", "Block", "Bloquear")}
              cancelLabel={pickLang(language, "Cancelar", "Cancel", "Cancelar")}
              onConfirm={() => {
                audioEngine.playSubBass(45, 0.25);
                applyBoundaryProtocol?.(currentProfile.id, {
                  protocol: "hard_boundary",
                  chatStatus: "disconnected",
                  publicAlbumsVisible: false,
                  privateVaultRevoked: true,
                  radarVisibility: "hidden",
                  reason: pickLang(
                    language,
                    "Usuario bloqueado",
                    "Blocked user",
                    "Usuário bloqueado"
                  ),
                });
                setIsBlockConfirmOpen(false);
                showToast({
                  tone: "info",
                  message: pickLang(
                    language,
                    `${currentProfile.codename} bloqueado`,
                    `${currentProfile.codename} blocked`,
                    `${currentProfile.codename} bloqueado`
                  ),
                });
              }}
            />

            <ReportUserSheet
              isOpen={isReportSheetOpen}
              onClose={() => setIsReportSheetOpen(false)}
              targetId={currentProfile.id}
              targetName={currentProfile.codename}
              targetAvatar={currentProfile.avatarUrl}
              targetType="user"
              source="profile"
            />
          </>
        )}

        <QuickPrivateNoteSheet
          isOpen={isPrivateNoteSheetOpen}
          onClose={() => setIsPrivateNoteSheetOpen(false)}
          profileId={currentProfile.id}
          profileCodename={currentProfile.codename}
          language={language}
        />
      </div>
    </div>
  );
};
