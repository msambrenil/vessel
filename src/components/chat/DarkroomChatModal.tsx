"use client";

import React, { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import {
  useChat,
  useRadarMatrix,
  useDiary,
  useLogistics,
  useSettings,
  usePact,
  useResonance,
  createFallbackProfile,
} from "@/context/VesselContext";
import {
  Ghost,
  Zap,
  Trash2,
  X,
  MapPin,
  Flame,
  Shield,
  ShieldCheck,
  Sparkles,
  UserCheck,
  RotateCcw,
} from "lucide-react";
import { WriteTestimonialModal } from "@/components/profile/WriteTestimonialModal";
import { SendMediaModal } from "./SendMediaModal";
import { ChatMediaViewerModal } from "./ChatMediaViewerModal";
import { BoundaryManagerModal } from "./BoundaryManagerModal";
import { PrivateNoteModal } from "./PrivateNoteModal";
import { KIND_CLOSURE_MESSAGES } from "@/data/energyCatalog";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { ChatMediaAttachment } from "@/types/vessel";
import { EncounterContextBar } from "./EncounterContextBar";
import { ProfileDetailModal } from "@/components/profile/ProfileDetailModal";
import { ChatHeader } from "./ChatHeader";
import { ChatTacticalMenu } from "./ChatTacticalMenu";
import { ChatMessageStream } from "./ChatMessageStream";
import { ChatQuickActionBar } from "./ChatQuickActionBar";
import { ChatInputBar } from "./ChatInputBar";
import { BrutalistButton } from "@/components/ui/BrutalistButton";
import { StealthButton, ScrollEdgeGlassMask, TacticalBottomSheet } from "@/components/ui";
import { PactBannerHeader } from "@/components/pact/PactBannerHeader";

interface DarkroomChatModalProps {
  profileId: string;
  onClose: () => void;
}

export const DarkroomChatModal: React.FC<DarkroomChatModalProps> = ({
  profileId,
  onClose,
}) => {
  const router = useRouter();
  const {
    chatMessages,
    markMessagesAsRead,
    sendChatMessage,
    retryChatMessage,
    sendVoiceMessage,
    sendKindClosureMessage,
    activeRendezvous,
    cancelRendezvousPin,
    unlockPhase2Waypoint,
    burnMessage,
    revokeAlbumAccessInChat,
    unrevokeAlbumAccessInChat,
    getBoundaryForProfile,
    removeBoundaryProtocol,
    getChatRetentionForProfile,
    toggleChatRetention,
    clearChatHistory,
  } = useChat();
  const {
    profiles,
    getProfileById,
    setSelectedProfile,
    hasMutualPulse,
  } = useRadarMatrix();
  const {
    validatedEncounters,
    validateEncounter,
    openCreateDiaryModal,
    getProfileDossier,
    archivePhotosToDossier,
    updateEncounterTicketStatus,
    confirmH2Ticket,
  } = useDiary();
  const { openEnRouteModal } = useLogistics();
  const { t, language } = useSettings();
  const { openPactSheet, getPactByChatId, verifyPactPin } = usePact();
  const { openSparkModal } = useResonance();
  const activePactForChat = getPactByChatId(profileId);

  const [archivedMediaIds, setArchivedMediaIds] = useState<Record<string, boolean>>({});
  const [inputMessage, setInputMessage] = useState("");
  const [isVoiceRecording, setIsVoiceRecording] = useState(false);
  const [isBurnMode, setIsBurnMode] = useState(false);
  const [isSendingMessage, setIsSendingMessage] = useState(false);
  const [isTogglingRetention, setIsTogglingRetention] = useState(false);
  const [isWriteModalOpen, setIsWriteModalOpen] = useState(false);
  const [isKindClosureOpen, setIsKindClosureOpen] = useState(false);
  const [showRespectToast, setShowRespectToast] = useState(false);
  const [isTacticalMenuOpen, setIsTacticalMenuOpen] = useState(false);
  const [quickBarMode, setQuickBarMode] = useState<"quick" | "antiGhost">("quick");
  const [isFullProfileOpen, setIsFullProfileOpen] = useState(false);
  const [isPrivateNoteModalOpen, setIsPrivateNoteModalOpen] = useState(false);
  const [isBoundaryModalOpen, setIsBoundaryModalOpen] = useState(false);
  const [isClearConfirmOpen, setIsClearConfirmOpen] = useState(false);
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [isPinVerifyModalOpen, setIsPinVerifyModalOpen] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState<string | null>(null);

  // Estados de Multimedia y Álbumes
  const [isSendMediaModalOpen, setIsSendMediaModalOpen] = useState<boolean>(false);
  const [activeViewerMedia, setActiveViewerMedia] = useState<{
    media: ChatMediaAttachment;
    messageId: string;
    senderCodename: string;
  } | null>(null);
  const [revealedBlurredMediaIds, setRevealedBlurredMediaIds] = useState<Record<string, boolean>>({});

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const streamContainerRef = useRef<HTMLDivElement | null>(null);
  const chatShellRef = useRef<HTMLDivElement | null>(null);

  const isEncounterValidated = !!validatedEncounters[profileId];
  const activeBoundary = getBoundaryForProfile(profileId);
  const dossier = getProfileDossier(profileId);

  const profile = (getProfileById ? getProfileById(profileId) : undefined) || profiles.find((p) => p.id === profileId) || createFallbackProfile(profileId);
  const currentRetention = profile ? getChatRetentionForProfile(profile.id) : "persistent";
  const messages = chatMessages[profileId] || [];
  const isMutual = profile ? hasMutualPulse(profile.id) : false;

  const tempoLabels: Record<string, string> = {
    fast_carnal: language === "es" ? "⚡ Rápido & Carnal" : "⚡ Fast & Carnal",
    sensual_slow: language === "es" ? "🔥 Sensual & Pausado" : "🔥 Sensual & Slow",
    rough_dom: language === "es" ? "⛓️ Dominación & Fuerte" : "⛓️ Dom & Intense",
    chill: language === "es" ? "🫂 Tranqui / Mimos" : "🫂 Chill / Cuddle",
  };

  const protectionLabels: Record<string, string> = {
    bareback_prep: language === "es" ? "PrEP e I=I" : "PrEP + U=U",
    prep_doxypep: language === "es" ? "PrEP + Doxy-PEP" : "PrEP + Doxy-PEP",
    condoms: language === "es" ? "Preservativo estricto" : "Strict Condoms",
    discuss: language === "es" ? "Conversar en persona" : "Discuss in person",
  };

  const pinnedPreFlight = useMemo(() => {
    const latestPreFlightMsg = [...messages].reverse().find((m) => m.isPreFlightChecklist && m.preFlightData);
    if (latestPreFlightMsg?.preFlightData) {
      return {
        source: "explicit" as const,
        tempo: latestPreFlightMsg.preFlightData.tempo,
        protection: latestPreFlightMsg.preFlightData.protection,
        dynamics: latestPreFlightMsg.preFlightData.dynamics || [],
        vibe: latestPreFlightMsg.preFlightData.vibe,
        hosting: profile?.hosting || profile?.mobility,
        exitProtocol: profile?.exitProtocol,
      };
    }

    if (isMutual && profile) {
      return {
        source: "mutual" as const,
        tempo: profile.onTheClock?.isActive ? "fast_carnal" : "sensual_slow",
        protection: profile.healthStatus?.prep ? "bareback_prep" : "condoms",
        dynamics: profile.kinks || [],
        hosting: profile.hosting || profile.mobility,
        exitProtocol: profile.exitProtocol,
      };
    }

    return null;
  }, [messages, isMutual, profile]);

  // Marcar mensajes como leídos
  useEffect(() => {
    markMessagesAsRead(profileId);
  }, [profileId, messages.length, markMessagesAsRead]);

  // Auto-scroll confinado al contenedor del stream (nunca desplaza window ni oculta ChatHeader)
  useEffect(() => {
    const scroller = streamContainerRef.current;
    if (!scroller) return;
    if (typeof scroller.scrollTo === "function") {
      scroller.scrollTo({ top: scroller.scrollHeight, behavior: "smooth" });
    } else {
      scroller.scrollTop = scroller.scrollHeight;
    }
  }, [messages.length]);

  if (!profile) return null;

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputMessage.trim() || activeBoundary?.chatStatus === "readonly" || activeBoundary?.chatStatus === "disconnected") return;

    setIsSendingMessage(true);
    sendChatMessage(profileId, inputMessage.trim(), isBurnMode);
    setInputMessage("");
    setTimeout(() => {
      setIsSendingMessage(false);
    }, 450);
  };

  const handleQuickReply = React.useCallback((text: string) => {
    if (activeBoundary?.chatStatus === "readonly" || activeBoundary?.chatStatus === "disconnected") return;
    sendChatMessage(profileId, text, isBurnMode);
    setIsBurnMode(false);
  }, [activeBoundary?.chatStatus, sendChatMessage, profileId, isBurnMode]);

  const handleSendVoiceMessage = React.useCallback((audioDataUri: string, durationSeconds: number, waveform: number[]) => {
    sendVoiceMessage(profileId, audioDataUri, durationSeconds, waveform, isBurnMode);
    setIsVoiceRecording(false);
    setIsBurnMode(false);
  }, [sendVoiceMessage, profileId, isBurnMode]);

  const handleSendKindClosure = React.useCallback((text: string) => {
    audioEngine.playSuccess();
    sendKindClosureMessage(profileId, text);
    setIsKindClosureOpen(false);
    setShowRespectToast(true);
    setTimeout(() => setShowRespectToast(false), 4000);
  }, [sendKindClosureMessage, profileId]);

  const handleBurn = React.useCallback((messageId: string) => {
    audioEngine.playError();
    burnMessage(profileId, messageId);
  }, [burnMessage, profileId]);

  const handleRevealBlurredMedia = React.useCallback((msgId: string) => {
    setRevealedBlurredMediaIds((prev) => ({
      ...prev,
      [msgId]: true,
    }));
  }, []);

  const handleOpenViewerMedia = React.useCallback((media: ChatMediaAttachment, messageId: string, senderCodename: string) => {
    setActiveViewerMedia({ media, messageId, senderCodename });
  }, []);

  const handleArchivePhoto = React.useCallback((url: string, msgId: string) => {
    archivePhotosToDossier(profile.id, [url]);
    setArchivedMediaIds((prev) => ({ ...prev, [msgId]: true }));
  }, [archivePhotosToDossier, profile.id]);

  const handleRevokeAlbumAccess = React.useCallback((albumId: string, msgId: string) => {
    revokeAlbumAccessInChat(profile.id, albumId, msgId);
  }, [revokeAlbumAccessInChat, profile.id]);

  const handleUnrevokeAlbumAccess = React.useCallback((albumId: string, msgId: string) => {
    unrevokeAlbumAccessInChat(profile.id, albumId, msgId);
  }, [unrevokeAlbumAccessInChat, profile.id]);

  const handleUpdateEncounterTicketStatus = React.useCallback((ticketId: string, status: "confirmed" | "declined") => {
    updateEncounterTicketStatus(ticketId, status);
  }, [updateEncounterTicketStatus]);

  const handleConfirmH2Ticket = React.useCallback((ticketId: string, isMeSender: boolean) => {
    confirmH2Ticket(ticketId, isMeSender);
  }, [confirmH2Ticket]);

  const handleOpenRendezvousSheet = React.useCallback(() => {
    if (openPactSheet) {
      try {
        openPactSheet(profileId, profile?.codename || profileId);
      } catch {
        // fallback
      }
    }
  }, [openPactSheet, profileId, profile?.codename]);

  const handleOpenBoundaries = React.useCallback(() => {
    setIsBoundaryModalOpen(true);
  }, []);

  const handleReactivateUser = React.useCallback(() => {
    audioEngine.playPulse();
    removeBoundaryProtocol(profile.id);
  }, [removeBoundaryProtocol, profile.id]);

  const handleCancelRendezvousPin = React.useCallback((pId: string) => {
    cancelRendezvousPin(pId);
  }, [cancelRendezvousPin]);

  const handleUnlockPhase2Waypoint = React.useCallback((wpId: string) => {
    unlockPhase2Waypoint(wpId, profile.id);
  }, [unlockPhase2Waypoint, profile.id]);

  const handleToggleRetention = React.useCallback(() => {
    setIsTogglingRetention(true);
    audioEngine.playVaultUnlock();
    toggleChatRetention(profile.id);
    setTimeout(() => setIsTogglingRetention(false), 450);
  }, [toggleChatRetention, profile.id]);

  const quickReplies = useMemo(
    () => [
      t.chat.quickReplyDale,
      t.chat.quickReplyPin,
      t.chat.quickReplyNear,
      t.chat.quickReplyHost,
      t.chat.quickReplyBeer,
      t.chat.quickReplyLooking,
    ],
    [
      t.chat.quickReplyBeer,
      t.chat.quickReplyDale,
      t.chat.quickReplyHost,
      t.chat.quickReplyLooking,
      t.chat.quickReplyNear,
      t.chat.quickReplyPin,
    ]
  );
  const handleRetryMessage = React.useCallback(
    (msgId: string) => {
      retryChatMessage(profileId, msgId);
    },
    [retryChatMessage, profileId]
  );

  const handleClose = React.useCallback(() => {
    if (currentRetention === "ephemeral") {
      clearChatHistory(profile.id);
    }
    onClose();
  }, [currentRetention, profile.id, clearChatHistory, onClose]);


  // Sincronización libre de re-renders con visualViewport para teclado virtual en iOS Safari / Android PWA
  useEffect(() => {
    if (typeof window === "undefined" || !window.visualViewport) return;

    const vv = window.visualViewport;
    let rafId = 0;

    const syncViewportCssVar = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        if (chatShellRef.current) {
          chatShellRef.current.style.setProperty(
            "--vessel-vv-h",
            `${Math.round(vv.height)}px`
          );
        }
        // Evita que iOS Safari desplace el documento al enfocar el input y empuje ChatHeader fuera de pantalla
        if (window.scrollY !== 0) {
          window.scrollTo(0, 0);
        }
      });
    };

    vv.addEventListener("resize", syncViewportCssVar, { passive: true });
    vv.addEventListener("scroll", syncViewportCssVar, { passive: true });
    syncViewportCssVar();

    return () => {
      cancelAnimationFrame(rafId);
      vv.removeEventListener("resize", syncViewportCssVar);
      vv.removeEventListener("scroll", syncViewportCssVar);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (getChatRetentionForProfile(profileId) === "ephemeral") {
        clearChatHistory(profileId);
      }
    };
  }, [profileId, getChatRetentionForProfile, clearChatHistory]);

  return (
    <div
      ref={chatShellRef}
      role="region"
      aria-label={language === "es" ? `Chat seguro con ${profile.codename}` : `Secure chat with ${profile.codename}`}
      className="w-full flex-1 flex flex-col h-[var(--vessel-vv-h,100dvh)] max-h-[var(--vessel-vv-h,100dvh)] min-h-0 overflow-hidden bg-transparent select-none [overscroll-behavior:contain] text-glass-primary"
    >
      <div className="w-full flex-1 min-h-0 flex flex-col relative border-0 overflow-hidden [overscroll-behavior:contain]">
        {/* COLUMNA PRINCIPAL DE MENSAJES Y FLUJO DE CHAT */}
        <div className="flex-1 min-h-0 flex flex-col min-w-0 overflow-hidden relative">
          {/* 1. CABECERA MODULAR */}
          <ChatHeader
            profile={profile}
            dossierAlias={dossier?.customAlias}
            language={language}
            currentRetention={currentRetention}
            isTogglingRetention={isTogglingRetention}
            onToggleRetention={handleToggleRetention}
            onClose={handleClose}
            onOpenProfile={() => setIsFullProfileOpen(true)}
            onOpenRendezvous={handleOpenRendezvousSheet}
            onToggleTacticalMenu={() => setIsTacticalMenuOpen(!isTacticalMenuOpen)}
            isTacticalMenuOpen={isTacticalMenuOpen}
            hasActiveRendezvous={
              activeRendezvous?.profileId === profile.id ||
              activePactForChat?.status === "accepted" ||
              activePactForChat?.status === "in_progress"
            }
          />

          {/* Active Boundary Banner */}
          {activeBoundary && activeBoundary.protocol && (
            <div className="satin-surface-card bg-electricViolet/12 px-3.5 py-2 flex items-center justify-between gap-2 text-xs shrink-0 select-none z-10">
              <div className="flex items-center gap-2 text-glass-primary min-w-0">
                <ShieldCheck className="w-4 h-4 text-electricViolet-glow shrink-0" />
                <span className="truncate font-medium">
                  {language === "es"
                    ? `Límite activo: este usuario está restringido.`
                    : `Active boundary: user restricted.`}
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <StealthButton
                  variant="primary"
                  size="compact"
                  onClick={handleReactivateUser}
                  className="!bg-emerald-500 hover:!bg-emerald-400 !text-black font-extrabold text-[11px]"
                >
                  <RotateCcw className="w-3 h-3 mr-1 stroke-[2.5]" />
                  {language === "es" ? "Reactivar" : "Reactivate"}
                </StealthButton>
                <StealthButton
                  variant="ghost"
                  size="compact"
                  onClick={handleOpenBoundaries}
                  className="!text-glass-secondary hover:!text-glass-primary text-[11px]"
                >
                  {language === "es" ? "Ajustar" : "Edit"}
                </StealthButton>
              </div>
            </div>
          )}

          {/* 2. MENÚ TÁCTICO FLOTANTE INTEGRAL */}
          <ChatTacticalMenu
            isOpen={isTacticalMenuOpen}
            onClose={() => setIsTacticalMenuOpen(false)}
            profile={profile}
            dossierAlias={dossier?.customAlias}
            language={language}
            onOpenKindClosure={() => setIsKindClosureOpen(true)}
            onOpenBoundaryModal={handleOpenBoundaries}
            activeBoundary={activeBoundary}
            currentRetention={currentRetention}
            onToggleRetention={handleToggleRetention}
            onOpenFullProfile={() => setIsFullProfileOpen(true)}
            onOpenPrivateNote={() => setIsPrivateNoteModalOpen(true)}
            onOpenCreateDiary={() => openCreateDiaryModal(profile.id)}
            onOpenEnRoute={() => openEnRouteModal(profile)}
            onReactivateUser={handleReactivateUser}
            isEncounterValidated={isEncounterValidated}
            onOpenTestimonial={() => setIsWriteModalOpen(true)}
            onValidateEncounter={() => {
              setIsTacticalMenuOpen(false);
              if (activePactForChat) {
                setPinInput("");
                setPinError(null);
                setIsPinVerifyModalOpen(true);
              } else {
                handleOpenRendezvousSheet();
              }
            }}
            hasMessages={messages.length > 0}
            onClearMessages={() => setIsClearConfirmOpen(true)}
          />

          {/* 3. BARRA CONTEXTUAL DINÁMICA DE ENCUENTRO (SE REPLIEGA AL ABRIR TECLADO EN MOBILE PARA EVITAR ASFIXIA VERTICAL) */}
          {(!activePactForChat || activePactForChat.status === "completed" || activePactForChat.status === "expired") && (
            <div className={isInputFocused ? "hidden sm:block shrink-0" : "shrink-0"}>
              <EncounterContextBar
                profile={profile}
                onOpenRendezvousSheet={handleOpenRendezvousSheet}
                onOpenEnRoute={() => openEnRouteModal(profile)}
                onCancelRendezvousPin={activeRendezvous?.profileId === profile.id ? () => cancelRendezvousPin(profile.id) : undefined}
                onOpenDossier={() => setIsFullProfileOpen(true)}
              />
            </div>
          )}

          {/* 4. TOAST DE RECOMPENSA DE RESPETO */}
          {showRespectToast && (
            <div className="absolute top-16 left-3 right-3 z-30 bg-mintNeon text-obsidian-deep px-4 py-3 rounded-2xl shadow-mint-glow flex items-center justify-between animate-in slide-in-from-top duration-300 border-0">
              <div className="flex items-center gap-2.5">
                <Ghost className="w-5 h-5 stroke-[2.5]" />
                <div>
                  <span className="text-xs font-black block leading-tight tracking-wide uppercase">
                    {t.chat.karmaToast}
                  </span>
                  <span className="text-[10px] font-semibold opacity-90 block">
                    Tu puntuación de Karma y visibilidad en el radar aumentaron.
                  </span>
                </div>
              </div>
              <Zap className="w-4 h-4 fill-obsidian-deep" />
            </div>
          )}

          {/* 5. SHEET INFERIOR DE SALIDAS CON ONDA ANTI-GHOST (ZONA DEL PULGAR, DUAL-THEME) */}
          <TacticalBottomSheet
            isExpanded={isKindClosureOpen}
            onExpandedChange={setIsKindClosureOpen}
            fullscreen={false}
            hidePeekBar={true}
            testId="kind-closure-sheet"
            title={language === "es" ? "Salida con onda · Cero ghosting" : "Kind exit · Anti-ghost"}
          >
            <div className="space-y-3.5 text-glass-primary">
              <p className="text-xs text-glass-secondary leading-relaxed font-sans">
                {language === "es"
                  ? "¿No hay chispa o preferís cortar acá? Elegí un cierre con la mejor onda en 1 toque. Sumás +5 Puntos de Respeto y cuidás la comunidad."
                  : "No mutual spark? Choose a kind sign-off in 1 tap. Earn +5 Respect Karma and build a ghost-free community."}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {KIND_CLOSURE_MESSAGES.map((msg) => (
                  <BrutalistButton
                    key={msg.id}
                    type="button"
                    variant="ghost"
                    onClick={() => handleSendKindClosure(msg.text)}
                    className="w-full text-left p-3 rounded-2xl satin-surface-card hover:bg-emerald-500/15 border-0 text-glass-primary text-xs flex items-start gap-2.5 transition-all group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 active:scale-[0.985] h-auto"
                  >
                    <span className="text-base flex-shrink-0" aria-hidden="true">{msg.emoji}</span>
                    <div className="min-w-0">
                      <span className="font-sans font-bold text-emerald-400 block text-xs">
                        {msg.title}
                      </span>
                      <span className="text-glass-secondary text-[11px] leading-snug block group-hover:text-glass-primary pt-0.5">
                        &quot;{msg.text}&quot;
                      </span>
                    </div>
                  </BrutalistButton>
                ))}
              </div>
            </div>
          </TacticalBottomSheet>

          {/* 6. PACTO TÁCTICO CONSOLIDADO (FASE 4) */}
          <PactBannerHeader chatId={profileId} partnerId={profileId} />

          {/* 6b. CINTA ULTRA-COMPACTA DE PACTO / PRE-FLIGHT (SE REPLIEGA EN MOBILE AL ENFOCAR INPUT PARA LIBERAR EL STREAM) */}
          {pinnedPreFlight && !activeRendezvous && (!activePactForChat || activePactForChat.status === "completed" || activePactForChat.status === "expired") && (
            <div
              data-testid="pinned-preflight-banner"
              className={`px-3 py-1.5 satin-surface-card bg-electricViolet/10 border-0 items-center justify-between gap-2 text-xs z-10 shrink-0 ${
                isInputFocused ? "hidden sm:flex" : "flex"
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <Zap className="w-3.5 h-3.5 text-electricViolet-glow flex-shrink-0 fill-current" aria-hidden="true" />
                <div className="flex items-center gap-1.5 text-[9.5px] sm:text-[10px] font-mono text-glass-secondary truncate">
                  <span className="font-bold text-electricViolet-glow uppercase">
                    {pinnedPreFlight.source === "explicit"
                      ? (language === "es" ? "Pacto Confirmado" : "Confirmed")
                      : (language === "es" ? "Sintonía Mutua" : "Mutual Vibe")}
                  </span>
                  <span>•</span>
                  <span>{tempoLabels[pinnedPreFlight.tempo] || pinnedPreFlight.tempo}</span>
                  <span>•</span>
                  <span>{protectionLabels[pinnedPreFlight.protection] || pinnedPreFlight.protection}</span>
                  {pinnedPreFlight.exitProtocol && (
                    <>
                      <span>•</span>
                      <span className="text-purple-300">
                        {pinnedPreFlight.exitProtocol === "fast_encounter"
                          ? (language === "es" ? "⏱️ Sin sobremesa" : "⏱️ Fast exit")
                          : pinnedPreFlight.exitProtocol === "chill_cuddle"
                          ? (language === "es" ? "🫂 Ducha & charla" : "🫂 Cuddle")
                          : (language === "es" ? "🌙 Pasar la noche" : "🌙 Sleepover")}
                      </span>
                    </>
                  )}
                </div>
              </div>

              <BrutalistButton
                variant="outline"
                size="sm"
                soundEffect="none"
                onClick={() => {
                  audioEngine.playSubBass(60);
                  handleOpenRendezvousSheet();
                }}
                aria-label="Ajustar sintonía"
                className="!px-2 !py-0.5 !text-[9px] !rounded-lg !border-0 text-electricViolet-glow hover:text-glass-primary"
              >
                {language === "es" ? "Ajustar ⚡" : "Adjust ⚡"}
              </BrutalistButton>
            </div>
          )}

          {/* 7. STREAM MODULAR DE MENSAJES (ÚNICA ÁREA CON SCROLL VERTICAL) */}
          <ChatMessageStream
            messages={messages}
            profile={profile}
            language={language}
            t={t}
            quickReplies={quickReplies}
            activeRendezvous={activeRendezvous}
            revealedBlurredMediaIds={revealedBlurredMediaIds}
            archivedMediaIds={archivedMediaIds}
            messagesEndRef={messagesEndRef}
            scrollContainerRef={streamContainerRef}
            onQuickReply={handleQuickReply}
            onBurn={handleBurn}
            onRevealBlurredMedia={handleRevealBlurredMedia}
            onOpenViewerMedia={handleOpenViewerMedia}
            onArchivePhoto={handleArchivePhoto}
            onRevokeAlbumAccess={handleRevokeAlbumAccess}
            onUnrevokeAlbumAccess={handleUnrevokeAlbumAccess}
            onUpdateEncounterTicketStatus={handleUpdateEncounterTicketStatus}
            onConfirmH2Ticket={handleConfirmH2Ticket}
            onOpenRendezvousSheet={handleOpenRendezvousSheet}
            onCancelRendezvousPin={handleCancelRendezvousPin}
            onUnlockPhase2Waypoint={handleUnlockPhase2Waypoint}
            onRetryMessage={handleRetryMessage}
          />

          {/* 8 + 9. PIE INMUTABLE LIQUID GLASS (UN SOLO BACKDROP-FILTER + MÁSCARA ÓPTICA INFERIOR) */}
          <footer
            data-testid="chat-sticky-footer"
            className="shrink-0 relative z-20 flex flex-col liquid-glass-sticky-bar shadow-card-elevation text-glass-primary"
          >
            <ScrollEdgeGlassMask
              edge="bottom"
              intensity="soft"
              heightClassName="h-10"
              className="absolute -top-10 bottom-auto inset-x-0 -z-10"
            />

            {activeBoundary?.chatStatus !== "readonly" && activeBoundary?.chatStatus !== "disconnected" && (
              <ChatQuickActionBar
                quickBarMode={quickBarMode}
                onChangeQuickBarMode={setQuickBarMode}
                quickReplies={quickReplies}
                kindClosureMessages={KIND_CLOSURE_MESSAGES}
                isInputFocused={isInputFocused}
                language={language}
                onQuickReply={handleQuickReply}
                onSendKindClosure={handleSendKindClosure}
                onOpenKindClosureInfo={() => setIsKindClosureOpen(!isKindClosureOpen)}
                onOpenSparkIcebreaker={() => openSparkModal(profileId)}
                embeddedInFooter={true}
              />
            )}

            <ChatInputBar
              activeBoundary={activeBoundary}
              isVoiceRecording={isVoiceRecording}
              setIsVoiceRecording={setIsVoiceRecording}
              isBurnMode={isBurnMode}
              setIsBurnMode={setIsBurnMode}
              inputMessage={inputMessage}
              setInputMessage={setInputMessage}
              isInputFocused={isInputFocused}
              setIsInputFocused={setIsInputFocused}
              isSendingMessage={isSendingMessage}
              language={language}
              t={t}
              onSend={handleSend}
              onSendVoiceMessage={handleSendVoiceMessage}
              onOpenSendMedia={() => setIsSendMediaModalOpen(true)}
              onOpenBoundaryModal={handleOpenBoundaries}
              onOpenActionHub={handleOpenRendezvousSheet}
              onReactivateUser={handleReactivateUser}
              embeddedInFooter={true}
            />
          </footer>

          {/* 10. MODALES ADJUNTOS */}
          <SendMediaModal
            isOpen={isSendMediaModalOpen}
            onClose={() => setIsSendMediaModalOpen(false)}
            targetProfileId={profile.id}
            targetCodename={profile.codename}
          />

          {activeViewerMedia && (
            <ChatMediaViewerModal
              isOpen={!!activeViewerMedia}
              onClose={() => setActiveViewerMedia(null)}
              media={activeViewerMedia.media}
              messageId={activeViewerMedia.messageId}
              senderCodename={activeViewerMedia.senderCodename}
              targetProfileId={profile.id}
            />
          )}

          {isWriteModalOpen && (
            <WriteTestimonialModal
              profileId={profile.id}
              profileCodename={profile.codename}
              onClose={() => setIsWriteModalOpen(false)}
            />
          )}

          {/* Modal de Nota Privada */}
          {isPrivateNoteModalOpen && (
            <PrivateNoteModal
              isOpen={isPrivateNoteModalOpen}
              onClose={() => setIsPrivateNoteModalOpen(false)}
              profile={profile}
            />
          )}

          {/* Modal de Límites y Bloqueo */}
          {isBoundaryModalOpen && (
            <BoundaryManagerModal
              profileId={profile.id}
              onClose={() => setIsBoundaryModalOpen(false)}
            />
          )}
        </div>
      </div>

      {/* OVERLAY DEL DETALLE DE PERFIL COMPLETO (RADAR) */}
      {isFullProfileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[90] bg-glass-canvas text-glass-primary animate-in fade-in duration-200"
        >
          <ProfileDetailModal
            profile={profile}
            onClose={() => setIsFullProfileOpen(false)}
            onOpenChat={() => setIsFullProfileOpen(false)}
          />
        </div>
      )}

      {/* SHEET INFERIOR DE CONFIRMACIÓN PARA LIMPIAR CHAT */}
      <TacticalBottomSheet
        isExpanded={isClearConfirmOpen}
        onExpandedChange={setIsClearConfirmOpen}
        fullscreen={false}
        hidePeekBar={true}
        testId="clear-chat-confirm-sheet"
        title={language === "es" ? "¿Limpiar todo el historial?" : "Clear chat history?"}
        footer={
          <div className="grid grid-cols-2 gap-2.5 font-sans text-xs">
            <BrutalistButton
              variant="outline"
              size="default"
              onClick={() => setIsClearConfirmOpen(false)}
              aria-label={language === "es" ? "Cancelar" : "Cancel"}
            >
              {language === "es" ? "Cancelar" : "Cancel"}
            </BrutalistButton>
            <BrutalistButton
              variant="danger"
              size="default"
              onClick={() => {
                audioEngine.playSubBass(55);
                clearChatHistory(profile.id);
                setIsClearConfirmOpen(false);
              }}
              aria-label={language === "es" ? "Confirmar" : "Confirm"}
            >
              {language === "es" ? "Confirmar" : "Confirm"}
            </BrutalistButton>
          </div>
        }
      >
        <div className="space-y-3 text-center py-2 text-glass-primary">
          <div className="w-12 h-12 rounded-2xl bg-bloodNeon/20 border-0 text-bloodNeon flex items-center justify-center mx-auto">
            <Trash2 className="w-6 h-6 stroke-[2.2]" />
          </div>
          <p className="text-xs text-glass-secondary font-sans leading-relaxed max-w-sm mx-auto">
            {t.chat.clearHistoryConfirm ||
              (language === "es"
                ? "Se van a borrar todos los mensajes de esta charla en tu celu."
                : "All messages in this chat will be deleted from your device.")}
          </p>
        </div>
      </TacticalBottomSheet>

      {/* SHEET INFERIOR DE VALIDACIÓN DE RENDEZVOUS PIN (DOBLE CONSENTIMIENTO §2) */}
      <TacticalBottomSheet
        isExpanded={isPinVerifyModalOpen}
        onExpandedChange={(open) => {
          setIsPinVerifyModalOpen(open);
          if (!open) setPinError(null);
        }}
        fullscreen={false}
        hidePeekBar={true}
        testId="verify-pin-sheet"
        title={language === "es" ? "Validar PIN de encuentro" : "Verify meeting PIN"}
        footer={
          <div className="grid grid-cols-2 gap-2.5 font-sans text-xs">
            <BrutalistButton
              variant="outline"
              size="default"
              onClick={() => {
                setIsPinVerifyModalOpen(false);
                setPinError(null);
              }}
              aria-label={language === "es" ? "Cancelar" : "Cancel"}
            >
              {language === "es" ? "Cancelar" : "Cancel"}
            </BrutalistButton>
            <BrutalistButton
              variant="primary"
              size="default"
              onClick={() => {
                const targetPact = activePactForChat;
                const isValid =
                  Boolean(targetPact && verifyPactPin(targetPact.id, pinInput)) ||
                  (targetPact?.rendezvousPin && pinInput === targetPact.rendezvousPin);
                if (isValid) {
                  validateEncounter(profile.id, "rendezvous_pin");
                  audioEngine.playVaultUnlock();
                  setIsPinVerifyModalOpen(false);
                  setIsWriteModalOpen(true);
                } else {
                  audioEngine.playSubBass(45, 0.2);
                  setPinError(
                    language === "es"
                      ? "PIN incorrecto. Solicitá el PIN de 4 dígitos a tu contacto."
                      : "Invalid PIN. Request the 4-digit PIN from your contact."
                  );
                }
              }}
              disabled={pinInput.length !== 4}
              aria-label={language === "es" ? "Validar" : "Verify"}
            >
              {language === "es" ? "Validar" : "Verify"}
            </BrutalistButton>
          </div>
        }
      >
        <div className="space-y-4 text-center py-1 text-glass-primary">
          <div className="w-12 h-12 rounded-2xl bg-electricViolet/20 border-0 text-electricViolet-glow flex items-center justify-center mx-auto">
            <ShieldCheck className="w-6 h-6 stroke-[2.2]" />
          </div>
          <p className="text-xs text-glass-secondary font-sans leading-relaxed max-w-sm mx-auto">
            {language === "es"
              ? "Ingresá el PIN de 4 dígitos acordado con tu contacto para validar el encuentro bilateral."
              : "Enter the 4-digit PIN agreed upon with your contact to verify the bilateral encounter."}
          </p>
          <div className="space-y-2 max-w-xs mx-auto">
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={pinInput}
              onChange={(e) => {
                setPinInput(e.target.value.replace(/\D/g, ""));
                setPinError(null);
              }}
              placeholder="••••"
              aria-label={language === "es" ? "PIN de 4 dígitos" : "4-digit PIN"}
              className="w-full min-h-[48px] satin-well-input border-none rounded-xl px-4 py-3 text-lg text-glass-primary placeholder-glass-muted focus:outline-none focus:ring-2 focus:ring-electricViolet transition-colors font-mono text-center tracking-widest"
            />
            {pinError && (
              <p className="text-bloodNeon text-xs font-sans font-medium leading-tight">{pinError}</p>
            )}
          </div>
        </div>
      </TacticalBottomSheet>
    </div>
  );
};
