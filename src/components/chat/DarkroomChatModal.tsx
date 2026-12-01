"use client";

import React, { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { useRouter } from "@/lib/navigation/router";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import {
  useChat,
  useRadarMatrix,
  useDiary,
  useLogistics,
  useSettings,
  usePact,
  createFallbackProfile,
} from "@/context/VesselContext";
import {
  Zap,
  Trash2,
  ShieldCheck,
  HeartHandshake,
  RotateCcw,
  StickyNote,
  Eye,
  EyeOff,
} from "lucide-react";
import { SendMediaModal } from "./SendMediaModal";
import { ChatMediaViewerModal } from "./ChatMediaViewerModal";
import { BoundaryManagerModal } from "./BoundaryManagerModal";
import { KIND_CLOSURE_MESSAGES } from "@/data/energyCatalog";
import { pickLang } from "@/lib/i18n/localize";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { isProfileAvailableNow } from "@/lib/presence/availability";
import { getLocalTodayIso } from "@/lib/calendar/dateLocale";
import { ChatMediaAttachment } from "@/types/vessel";
import { EncounterContextBar } from "./EncounterContextBar";
import { ProfileDetailModal } from "@/components/profile/ProfileDetailModal";
import { QuickPrivateNoteSheet } from "@/components/profile/QuickPrivateNoteSheet";
import { ChatHeader } from "./ChatHeader";
import { ChatTacticalMenu } from "./ChatTacticalMenu";
import { ChatMessageStream } from "./ChatMessageStream";
import { ChatQuickActionBar } from "./ChatQuickActionBar";
import { ChatInputBar } from "./ChatInputBar";
import {
  BrutalistButton,
  BrutalistInput,
  StealthButton,
  StealthCard,
  TacticalBadge,
  AlertBanner,
  ScrollEdgeGlassMask,
  TacticalBottomSheet,
} from "@/components/ui";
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
    diaryEntries,
  } = useDiary();
  const { openEnRouteModal } = useLogistics();
  const { t, language } = useSettings();
  const { closePactSheet, getPactByChatId, verifyPactPin } = usePact();
  const activePactForChat = getPactByChatId(profileId);

  const [archivedMediaIds, setArchivedMediaIds] = useState<Record<string, boolean>>({});
  const [inputMessage, setInputMessage] = useState("");
  const [isVoiceRecording, setIsVoiceRecording] = useState(false);
  const [isBurnMode, setIsBurnMode] = useState(false);
  const [isSendingMessage, setIsSendingMessage] = useState(false);
  const [isTogglingRetention, setIsTogglingRetention] = useState(false);
  const [isKindClosureOpen, setIsKindClosureOpen] = useState(false);
  const [showRespectToast, setShowRespectToast] = useState(false);
  const [isTacticalMenuOpen, setIsTacticalMenuOpen] = useState(false);
  const [quickBarMode, setQuickBarMode] = useState<"quick" | "antiGhost">("quick");
  const [isFullProfileOpen, setIsFullProfileOpen] = useState(false);
  const [isBoundaryModalOpen, setIsBoundaryModalOpen] = useState(false);
  const [isClearConfirmOpen, setIsClearConfirmOpen] = useState(false);
  const [isPrivateNoteSheetOpen, setIsPrivateNoteSheetOpen] = useState(false);
  const [isPrivateNoteRevealed, setIsPrivateNoteRevealed] = useState(false);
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
  const hasPrivateNote = Boolean(
    dossier?.privateNotes?.trim() || dossier?.customAlias?.trim()
  );

  const profile = (getProfileById ? getProfileById(profileId) : undefined) || profiles.find((p) => p.id === profileId) || createFallbackProfile(profileId);
  const currentRetention = profile ? getChatRetentionForProfile(profile.id) : "persistent";
  const messages = chatMessages[profileId] || [];
  const isMutual = profile ? hasMutualPulse(profile.id) : false;

  const tempoLabels: Record<string, string> = {
    fast_carnal: pickLang(language, "Rápido & Carnal", "Fast & Carnal", "Rápido e Carnal"),
    sensual_slow: pickLang(language, "Sensual & Pausado", "Sensual & Slow", "Sensual e Sem Pressa"),
    rough_dom: pickLang(language, "Dominación & Fuerte", "Dom & Intense", "Dominação e Intenso"),
    chill: pickLang(language, "Tranqui / Mimos", "Chill / Cuddle", "De boa / Chamego"),
  };

  const protectionLabels: Record<string, string> = {
    bareback_prep: pickLang(language, "PrEP e I=I", "PrEP + U=U", "PrEP e I=I"),
    prep_doxypep: pickLang(language, "PrEP + Doxy-PEP", "PrEP + Doxy-PEP", "PrEP + DoxyPEP"),
    condoms: pickLang(language, "Preservativo estricto", "Strict Condoms", "Camisinha sempre"),
    discuss: pickLang(language, "Conversar en persona", "Discuss in person", "Combinar na hora"),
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
        tempo: isProfileAvailableNow(profile) ? "fast_carnal" : "sensual_slow",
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

  const resolvedProfileId = profile?.id ?? profileId;

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!profile || !inputMessage.trim() || activeBoundary?.chatStatus === "readonly" || activeBoundary?.chatStatus === "disconnected") return;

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
    archivePhotosToDossier(resolvedProfileId, [url]);
    setArchivedMediaIds((prev) => ({ ...prev, [msgId]: true }));
  }, [archivePhotosToDossier, resolvedProfileId]);

  const handleRevokeAlbumAccess = React.useCallback((albumId: string, msgId: string) => {
    revokeAlbumAccessInChat(resolvedProfileId, albumId, msgId);
  }, [revokeAlbumAccessInChat, resolvedProfileId]);

  const handleUnrevokeAlbumAccess = React.useCallback((albumId: string, msgId: string) => {
    unrevokeAlbumAccessInChat(resolvedProfileId, albumId, msgId);
  }, [unrevokeAlbumAccessInChat, resolvedProfileId]);

  const handleUpdateEncounterTicketStatus = React.useCallback((ticketId: string, status: "confirmed" | "declined") => {
    updateEncounterTicketStatus(ticketId, status);
  }, [updateEncounterTicketStatus]);

  const handleConfirmH2Ticket = React.useCallback((ticketId: string, isMeSender: boolean) => {
    confirmH2Ticket(ticketId, isMeSender);
  }, [confirmH2Ticket]);

  const handleOpenRendezvousSheet = React.useCallback(() => {
    closePactSheet?.();
    safeStartViewTransition(() => {
      router.push(`/chat/${profileId}/pact`);
    });
  }, [closePactSheet, profileId, router]);

  const handleOpenEnRouteRoute = React.useCallback(() => {
    if (profile) openEnRouteModal?.(profile);
    safeStartViewTransition(() => {
      router.push(`/chat/${profileId}/en-route`);
    });
  }, [openEnRouteModal, profile, profileId, router]);

  const handleOpenBoundaries = React.useCallback(() => {
    setIsBoundaryModalOpen(true);
  }, []);

  const handleReactivateUser = React.useCallback(() => {
    audioEngine.playPulse();
    removeBoundaryProtocol(resolvedProfileId);
  }, [removeBoundaryProtocol, resolvedProfileId]);

  const handleCancelRendezvousPin = React.useCallback((pId: string) => {
    cancelRendezvousPin(pId);
  }, [cancelRendezvousPin]);

  const handleUnlockPhase2Waypoint = React.useCallback((wpId: string) => {
    unlockPhase2Waypoint(wpId, resolvedProfileId);
  }, [unlockPhase2Waypoint, resolvedProfileId]);

  const handleToggleRetention = React.useCallback(() => {
    setIsTogglingRetention(true);
    audioEngine.playVaultUnlock();
    toggleChatRetention(resolvedProfileId);
    setTimeout(() => setIsTogglingRetention(false), 450);
  }, [toggleChatRetention, resolvedProfileId]);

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
      clearChatHistory(resolvedProfileId);
    }
    onClose();
  }, [currentRetention, resolvedProfileId, clearChatHistory, onClose]);

  useEffect(() => {
    return () => {
      if (getChatRetentionForProfile(profileId) === "ephemeral") {
        clearChatHistory(profileId);
      }
    };
  }, [profileId, getChatRetentionForProfile, clearChatHistory]);

  // Desktop Escape shortcut to close active chat cleanly when no sub-modal is open
  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (
        isTacticalMenuOpen ||
        isFullProfileOpen ||
        isBoundaryModalOpen ||
        isClearConfirmOpen ||
        isPrivateNoteSheetOpen ||
        isPinVerifyModalOpen ||
        isSendMediaModalOpen ||
        Boolean(activeViewerMedia)
      ) {
        return;
      }
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      handleClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    handleClose,
    isTacticalMenuOpen,
    isFullProfileOpen,
    isBoundaryModalOpen,
    isClearConfirmOpen,
    isPrivateNoteSheetOpen,
    isPinVerifyModalOpen,
    isSendMediaModalOpen,
    activeViewerMedia,
  ]);

  if (!profile) return null;

  return (
    <div
      ref={chatShellRef}
      role="region"
      aria-label={pickLang(
        language,
        `Chat seguro con ${profile.codename}`,
        `Secure chat with ${profile.codename}`,
        `Chat seguro com ${profile.codename}`
      )}
      className="w-full flex-1 flex flex-col h-full max-h-full min-h-0 overflow-hidden bg-transparent select-none [overscroll-behavior:contain] text-glass-primary"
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
            hasPrivateNote={hasPrivateNote}
            onOpenPrivateNote={() => setIsPrivateNoteSheetOpen(true)}
            onOpenRendezvous={handleOpenRendezvousSheet}
            onToggleTacticalMenu={() => setIsTacticalMenuOpen(!isTacticalMenuOpen)}
            isTacticalMenuOpen={isTacticalMenuOpen}
            hasActiveRendezvous={
              activeRendezvous?.profileId === profile.id ||
              activePactForChat?.status === "accepted" ||
              activePactForChat?.status === "in_progress"
            }
          />

          {/* Discreet Private Note Strip (Collapsible for privacy, solo visible para vos) */}
          {dossier?.privateNotes?.trim() && (
            <div
              data-testid="chat-private-note-strip"
              className="px-3 pt-2 shrink-0 z-10 select-none"
            >
              <div className="satin-surface-card rounded-2xl px-3 py-2 flex items-center justify-between gap-2 text-xs font-sans">
                <button
                  type="button"
                  onClick={() => setIsPrivateNoteRevealed((prev) => !prev)}
                  className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer border-0 bg-transparent p-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg"
                >
                  <StickyNote
                    className="w-3.5 h-3.5 text-[var(--vessel-amber-ink)] shrink-0"
                    aria-hidden="true"
                  />
                  {isPrivateNoteRevealed ? (
                    <span className="text-glass-primary truncate">
                      {dossier.privateNotes}
                    </span>
                  ) : (
                    <span className="text-glass-secondary truncate">
                      {pickLang(
                        language,
                        "Nota privada oculta (tocá para ver)",
                        "Private note hidden (tap to reveal)",
                        "Nota privada oculta (toque para ver)"
                      )}
                    </span>
                  )}
                  {isPrivateNoteRevealed ? (
                    <EyeOff className="w-3.5 h-3.5 text-glass-muted shrink-0" aria-hidden="true" />
                  ) : (
                    <Eye className="w-3.5 h-3.5 text-glass-muted shrink-0" aria-hidden="true" />
                  )}
                </button>
                <BrutalistButton
                  type="button"
                  variant="ghost"
                  size="compact"
                  onClick={() => setIsPrivateNoteSheetOpen(true)}
                  className="!min-h-[32px] !px-2.5 text-[11px] font-semibold text-[var(--vessel-accent-ink)] shrink-0"
                >
                  {pickLang(language, "Editar", "Edit", "Editar")}
                </BrutalistButton>
              </div>
            </div>
          )}

          {/* Active Boundary Banner */}
          {activeBoundary && activeBoundary.protocol && (
            <div className="px-2.5 pt-2 shrink-0 z-10 select-none">
              <AlertBanner
                compact
                tone="warning"
                icon={<ShieldCheck className="w-4 h-4" />}
                title={pickLang(
                  language,
                  "Límite activo: usuario restringido",
                  "Active boundary: user restricted",
                  "Limite ativo: perfil restrito"
                )}
                actions={
                  <div className="flex items-center gap-1.5">
                    <BrutalistButton
                      variant="mint"
                      size="compact"
                      onClick={handleReactivateUser}
                      className="text-xs"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{pickLang(language, "Reactivar", "Reactivate", "Reativar")}</span>
                    </BrutalistButton>
                    <StealthButton
                      variant="ghost"
                      size="compact"
                      onClick={handleOpenBoundaries}
                      className="text-xs"
                    >
                      {pickLang(language, "Ajustar", "Edit", "Ajustar")}
                    </StealthButton>
                  </div>
                }
              />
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
            hasPrivateNote={hasPrivateNote}
            onOpenPrivateNote={() => setIsPrivateNoteSheetOpen(true)}
            onOpenCreateDiary={() => {
              openCreateDiaryModal(profile.id);
              safeStartViewTransition(() => {
                router.push("/diary/new");
              });
            }}
            onOpenEnRoute={handleOpenEnRouteRoute}
            onReactivateUser={handleReactivateUser}
            isEncounterValidated={isEncounterValidated}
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

          {/* 3 + 6. FRANJA CONTEXTUAL ÚNICA PRIORIZADA (Pacto > PIN/Cita Hoy > Sintonía Previa) */}
          {(() => {
            const hasActivePact =
              activePactForChat &&
              activePactForChat.status !== "completed" &&
              activePactForChat.status !== "expired";
            const todayIso = getLocalTodayIso();
            const hasEncounterBar =
              activeRendezvous?.profileId === profile.id ||
              (diaryEntries || []).some(
                (entry) =>
                  entry?.isUpcoming &&
                  entry?.date === todayIso &&
                  entry?.person?.profileId === profile.id
              );

            if (hasActivePact) {
              return <PactBannerHeader chatId={profileId} partnerId={profileId} />;
            }

            if (hasEncounterBar) {
              return (
                <div className={isInputFocused ? "hidden sm:block shrink-0" : "shrink-0"}>
                  <EncounterContextBar
                    profile={profile}
                    onOpenRendezvousSheet={handleOpenRendezvousSheet}
                    onOpenEnRoute={handleOpenEnRouteRoute}
                    onCancelRendezvousPin={
                      activeRendezvous?.profileId === profile.id
                        ? () => cancelRendezvousPin(profile.id)
                        : undefined
                    }
                    onOpenDossier={() => setIsFullProfileOpen(true)}
                  />
                </div>
              );
            }

            return null;
          })()}

          {/* 4. TOAST DE RECOMPENSA DE RESPETO */}
          {showRespectToast && (
            <div className="absolute top-16 left-3 right-3 z-30 satin-surface-card bg-emerald-500/18 ring-1 ring-inset ring-emerald-500/35 text-glass-primary px-4 py-3 rounded-2xl shadow-card-elevation flex items-center justify-between gap-3 animate-in slide-in-from-top duration-300">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-[var(--vessel-sage-ink)] flex items-center justify-center shrink-0">
                  <HeartHandshake className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="min-w-0 font-sans">
                  <span className="text-xs font-bold block leading-tight text-glass-primary">
                    {t.chat.karmaToast}
                  </span>
                  <span className="text-[11px] text-glass-secondary block">
                    {pickLang(
                      language,
                      "Tu puntuación de Karma y visibilidad en el radar aumentaron.",
                      "Your Respect Karma and radar visibility increased.",
                      "Sua pontuação de Karma e visibilidade no radar aumentaram."
                    )}
                  </span>
                </div>
              </div>
              <TacticalBadge variant="emerald" size="xs">
                +5 Karma
              </TacticalBadge>
            </div>
          )}

          {/* 5. SHEET INFERIOR DE SALIDAS CON ONDA ANTI-GHOST (ZONA DEL PULGAR, DUAL-THEME) */}
          <TacticalBottomSheet
            isExpanded={isKindClosureOpen}
            onExpandedChange={setIsKindClosureOpen}
            fullscreen={false}
            hidePeekBar={true}
            testId="kind-closure-sheet"
            title={pickLang(
              language,
              "Salida con onda · Cero ghosting",
              "Kind exit · Anti-ghost",
              "Sair na boa · Sem ghosting"
            )}
          >
            <div className="space-y-3.5 text-glass-primary">
              <p className="text-xs text-glass-secondary leading-relaxed font-sans">
                {pickLang(
                  language,
                  "¿No hay chispa o preferís cortar acá? Elegí un cierre con la mejor onda en 1 toque. Sumás +5 Puntos de Respeto y cuidás la comunidad.",
                  "No mutual spark? Choose a kind sign-off in 1 tap. Earn +5 Respect Karma and build a ghost-free community.",
                  "Não rolou química ou prefere encerrar por aqui? Escolha uma resposta de boa em 1 toque. Você ganha +5 de Respeito."
                )}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {KIND_CLOSURE_MESSAGES.map((msg) => (
                  <StealthCard
                    key={msg.id}
                    as="button"
                    type="button"
                    interactive
                    tone="card"
                    padding="sm"
                    radius="md"
                    onClick={() => handleSendKindClosure(msg.text)}
                    className="w-full text-left flex items-start gap-2.5 hover:bg-emerald-500/12 ring-1 ring-inset ring-emerald-500/20 min-h-[56px]"
                  >
                    <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-[var(--vessel-sage-ink)] flex items-center justify-center shrink-0 mt-0.5">
                      <HeartHandshake className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 space-y-0.5 font-sans">
                      <span className="font-bold text-[var(--vessel-sage-ink)] block text-xs">
                        {msg.title}
                      </span>
                      <span className="text-glass-secondary text-xs leading-snug block">
                        &quot;{msg.text}&quot;
                      </span>
                    </div>
                  </StealthCard>
                ))}
              </div>
            </div>
          </TacticalBottomSheet>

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

          {/* 8 + 9. PIE SATINADO LIMPIO (EVITA DOBLE DOCK GLASS SOBRE BRUTALISTNAV) */}
          <footer
            data-testid="chat-sticky-footer"
            className="sticky bottom-0 shrink-0 z-20 flex flex-col satin-surface-card bg-obsidian-surface/95 lg:liquid-glass-sticky-bar shadow-card-elevation text-glass-primary"
          >
            <ScrollEdgeGlassMask
              edge="bottom"
              intensity="soft"
              heightClassName="h-10"
              className="absolute -top-10 bottom-auto inset-x-0 -z-10"
            />

            {activeBoundary?.chatStatus !== "readonly" &&
              activeBoundary?.chatStatus !== "disconnected" &&
              (messages.length === 0 || quickBarMode === "antiGhost") && (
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
        title={pickLang(
          language,
          "¿Limpiar todo el historial?",
          "Clear chat history?",
          "Limpar todo o histórico?"
        )}
        footer={
          <div className="grid grid-cols-2 gap-2.5 font-sans text-xs">
            <BrutalistButton
              variant="outline"
              size="default"
              onClick={() => setIsClearConfirmOpen(false)}
              aria-label={pickLang(language, "Cancelar", "Cancel", "Cancelar")}
            >
              {pickLang(language, "Cancelar", "Cancel", "Cancelar")}
            </BrutalistButton>
            <BrutalistButton
              variant="danger"
              size="default"
              onClick={() => {
                audioEngine.playSubBass(55);
                clearChatHistory(profile.id);
                setIsClearConfirmOpen(false);
              }}
              aria-label={pickLang(language, "Confirmar", "Confirm", "Confirmar")}
            >
              {pickLang(language, "Confirmar", "Confirm", "Confirmar")}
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
              pickLang(
                language,
                "Se van a borrar todos los mensajes de esta charla en tu celu.",
                "All messages in this chat will be deleted from your device.",
                "Todas as mensagens desta conversa serão apagadas do seu aparelho."
              )}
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
        title={pickLang(
          language,
          "Validar PIN de encuentro",
          "Verify meeting PIN",
          "Validar PIN do encontro"
        )}
        footer={
          <div className="grid grid-cols-2 gap-2.5 font-sans text-xs">
            <BrutalistButton
              variant="outline"
              size="default"
              onClick={() => {
                setIsPinVerifyModalOpen(false);
                setPinError(null);
              }}
              aria-label={pickLang(language, "Cancelar", "Cancel", "Cancelar")}
            >
              {pickLang(language, "Cancelar", "Cancel", "Cancelar")}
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
                } else {
                  audioEngine.playSubBass(45, 0.2);
                  setPinError(
                    pickLang(
                      language,
                      "PIN incorrecto. Solicitá el PIN de 4 dígitos a tu contacto.",
                      "Invalid PIN. Request the 4-digit PIN from your contact.",
                      "PIN incorreto. Peça o PIN de 4 dígitos ao seu contato."
                    )
                  );
                }
              }}
              disabled={pinInput.length !== 4}
              aria-label={pickLang(language, "Validar", "Verify", "Validar")}
            >
              {pickLang(language, "Validar", "Verify", "Validar")}
            </BrutalistButton>
          </div>
        }
      >
        <div className="space-y-4 text-center py-1 text-glass-primary">
          <div className="w-12 h-12 rounded-2xl bg-electricViolet/20 border-0 text-electricViolet-glow flex items-center justify-center mx-auto">
            <ShieldCheck className="w-6 h-6 stroke-[2.2]" />
          </div>
          <p className="text-xs text-glass-secondary font-sans leading-relaxed max-w-sm mx-auto">
            {pickLang(
              language,
              "Ingresá el PIN de 4 dígitos acordado con tu contacto para validar el encuentro bilateral.",
              "Enter the 4-digit PIN agreed upon with your contact to verify the bilateral encounter.",
              "Digite o PIN de 4 dígitos combinado com seu contato para validar o encontro bilateral."
            )}
          </p>
          <div className="space-y-2 max-w-xs mx-auto">
            <BrutalistInput
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={pinInput}
              onChange={(e) => {
                setPinInput(e.target.value.replace(/\D/g, ""));
                setPinError(null);
              }}
              placeholder="••••"
              aria-label={pickLang(language, "PIN de 4 dígitos", "4-digit PIN", "PIN de 4 dígitos")}
              error={pinError || undefined}
              className="!min-h-[48px] text-lg font-sans tabular-nums text-center tracking-[0.35em]"
            />
          </div>
        </div>
      </TacticalBottomSheet>

      <QuickPrivateNoteSheet
        isOpen={isPrivateNoteSheetOpen}
        onClose={() => setIsPrivateNoteSheetOpen(false)}
        profileId={profile.id}
        profileCodename={profile.codename}
        language={language}
      />
    </div>
  );
};
