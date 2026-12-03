"use client";

import React, { useState, useRef, useEffect, useLayoutEffect, useMemo, useCallback } from "react";
import { useRouter } from "@/lib/navigation/router";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import {
  useAuth,
  useChat,
  useRadarMatrix,
  useDiary,
  useLogistics,
  useSettings,
  usePact,
  createFallbackProfile,
} from "@/context/VesselContext";
import {
  Trash2,
  ShieldCheck,
  RotateCcw,
  StickyNote,
  Eye,
  EyeOff,
} from "lucide-react";
import { SendMediaModal } from "./SendMediaModal";
import { ChatMediaViewerModal } from "./ChatMediaViewerModal";
import { SavedRepliesSheet } from "./SavedRepliesSheet";
import { pickLang } from "@/lib/i18n/localize";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { ChatMediaAttachment } from "@/types/vessel";
import { QuickPrivateNoteSheet } from "@/components/profile/QuickPrivateNoteSheet";
import { ChatHeader } from "./ChatHeader";
import { ChatTacticalMenu } from "./ChatTacticalMenu";
import { ChatMessageStream } from "./ChatMessageStream";
import { ChatQuickActionBar } from "./ChatQuickActionBar";
import { ChatInputBar } from "./ChatInputBar";
import {
  BrutalistButton,
  StealthButton,
  AlertBanner,
  ScrollEdgeGlassMask,
  TacticalBottomSheet,
} from "@/components/ui";
import { PactBannerHeader } from "@/components/pact/PactBannerHeader";
import { WriteTestimonialSheet } from "@/components/testimonials/WriteTestimonialSheet";
import { ReportUserSheet } from "@/components/safety/ReportUserSheet";
import { canLeaveTestimonialForUser } from "@/lib/testimonials/eligibility";
import type { ReportReason } from "@/types/admin";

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
    savedReplies = [],
    maxSavedReplies,
    addSavedReply,
    removeSavedReply,
    unsendChatMessage,
    sendMediaChatMessage,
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
  } = useRadarMatrix();
  const {
    validatedEncounters,
    openCreateDiaryModal,
    getProfileDossier,
  } = useDiary();
  const { openEnRouteModal } = useLogistics();
  const { currentUserUid } = useAuth();
  const {
    t,
    language,
    isUnlimited,
    silentReadMode,
    userAlbums,
    registerAlbumSharedWith,
    openUnlimitedModal,
  } = useSettings();
  const {
    closePactSheet,
    getPactByChatId,
    pacts,
    confirmPact,
    cancelPact,
    revealPrivateAddress,
    completePact,
  } = usePact();
  const activePactForChat = getPactByChatId(profileId);

  const [inputMessage, setInputMessage] = useState("");
  const [isVoiceRecording, setIsVoiceRecording] = useState(false);
  const [isBurnMode, setIsBurnMode] = useState(false);
  const [burnDurationSeconds, setBurnDurationSeconds] = useState<number>(15);
  const [isSendingMessage, setIsSendingMessage] = useState(false);
  const [isTogglingRetention, setIsTogglingRetention] = useState(false);
  const [isTacticalMenuOpen, setIsTacticalMenuOpen] = useState(false);
  const [isClearConfirmOpen, setIsClearConfirmOpen] = useState(false);
  const [isPrivateNoteSheetOpen, setIsPrivateNoteSheetOpen] = useState(false);
  const [isPrivateNoteRevealed, setIsPrivateNoteRevealed] = useState(false);
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [isTestimonialSheetOpen, setIsTestimonialSheetOpen] = useState(false);
  const [isSavedRepliesOpen, setIsSavedRepliesOpen] = useState(false);
  const [reportContext, setReportContext] = useState<{
    source: "chat" | "media_viewer";
    messageId?: string;
    defaultReason?: ReportReason;
    chatSnippet?: string;
  } | null>(null);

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
  const contentContainerRef = useRef<HTMLDivElement | null>(null);
  const chatShellRef = useRef<HTMLDivElement | null>(null);
  const shouldStickToBottomRef = useRef(true);
  const prevProfileIdRef = useRef<string | null>(null);
  const prevMessageCountRef = useRef<number>(0);

  const isEncounterValidated = !!validatedEncounters[profileId];
  const activeBoundary = getBoundaryForProfile(profileId);
  const dossier = getProfileDossier(profileId);
  const hasPrivateNote = Boolean(
    dossier?.privateNotes?.trim() || dossier?.customAlias?.trim()
  );

  const profile = (getProfileById ? getProfileById(profileId) : undefined) || profiles.find((p) => p.id === profileId) || createFallbackProfile(profileId);
  const currentRetention = profile ? getChatRetentionForProfile(profile.id) : "persistent";
  const messages = useMemo(
    () => chatMessages[profileId] || [],
    [chatMessages, profileId]
  );

  // Marcar mensajes como leídos
  useEffect(() => {
    markMessagesAsRead(profileId);
  }, [profileId, messages.length, markMessagesAsRead]);

  const scrollStreamToBottom = useCallback((behavior: "instant" | "smooth") => {
    const scroller = streamContainerRef.current;
    if (!scroller) return;
    if (behavior === "instant") {
      scroller.scrollTop = scroller.scrollHeight;
      return;
    }
    if (typeof scroller.scrollTo === "function") {
      scroller.scrollTo({ top: scroller.scrollHeight, behavior: "smooth" });
    } else {
      scroller.scrollTop = scroller.scrollHeight;
    }
  }, []);

  // Track user scroll position so opening/async growth sticks cleanly to bottom unless user scrolled up
  useEffect(() => {
    const scroller = streamContainerRef.current;
    if (!scroller) return;
    const handleScroll = () => {
      const distanceFromBottom =
        scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight;
      shouldStickToBottomRef.current = distanceFromBottom < 120;
    };
    scroller.addEventListener("scroll", handleScroll, { passive: true });
    return () => scroller.removeEventListener("scroll", handleScroll);
  }, []);

  // Al cambiar de chat o montar: ir inmediatamente al final del hilo (incluso tras cargas async)
  useLayoutEffect(() => {
    const isNewThread = prevProfileIdRef.current !== profileId;
    if (isNewThread) {
      prevProfileIdRef.current = profileId;
      prevMessageCountRef.current = messages.length;
      shouldStickToBottomRef.current = true;
      scrollStreamToBottom("instant");
      let raf2 = 0;
      const raf1 = requestAnimationFrame(() => {
        scrollStreamToBottom("instant");
        raf2 = requestAnimationFrame(() => scrollStreamToBottom("instant"));
      });
      return () => {
        cancelAnimationFrame(raf1);
        cancelAnimationFrame(raf2);
      };
    }

    const prevCount = prevMessageCountRef.current;
    prevMessageCountRef.current = messages.length;
    if (messages.length > prevCount) {
      const lastMsg = messages[messages.length - 1];
      if (lastMsg?.senderId === "me" || shouldStickToBottomRef.current) {
        scrollStreamToBottom(prevCount === 0 ? "instant" : "smooth");
      }
    }
  }, [profileId, messages, scrollStreamToBottom]);

  // Keep pinned at bottom when images/pact cards resize the inner stream after open
  useEffect(() => {
    const contentEl = contentContainerRef.current;
    if (!contentEl || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      if (shouldStickToBottomRef.current) {
        scrollStreamToBottom("instant");
      }
    });
    observer.observe(contentEl);
    return () => observer.disconnect();
  }, [profileId, scrollStreamToBottom]);

  const buildRecentChatSnippet = useCallback(() => {
    const incoming = messages
      .filter(
        (m) =>
          m.senderId !== "me" &&
          m.senderId !== currentUserUid &&
          !m.isBurned &&
          typeof m.text === "string" &&
          m.text.trim().length > 0
      )
      .slice(-3)
      .map((m) => m.text!.trim());
    if (incoming.length === 0) return undefined;
    return incoming.join(" · ").slice(0, 300);
  }, [messages, currentUserUid]);

  const resolvedProfileId = profile?.id ?? profileId;

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!profile || !inputMessage.trim() || activeBoundary?.chatStatus === "readonly" || activeBoundary?.chatStatus === "disconnected") return;

    setIsSendingMessage(true);
    sendChatMessage(profileId, inputMessage.trim(), isBurnMode, burnDurationSeconds);
    setInputMessage("");
    if (isBurnMode) {
      setIsBurnMode(false);
    }
    setTimeout(() => {
      setIsSendingMessage(false);
    }, 450);
  };

  const testimonialEligibility = useMemo(
    () =>
      canLeaveTestimonialForUser({
        profileId: resolvedProfileId,
        currentUserId: currentUserUid,
        messages,
        pacts,
        validatedEncounters,
      }),
    [resolvedProfileId, currentUserUid, messages, pacts, validatedEncounters]
  );

  const handleQuickReply = React.useCallback((text: string) => {
    if (activeBoundary?.chatStatus === "readonly" || activeBoundary?.chatStatus === "disconnected") return;
    sendChatMessage(profileId, text, isBurnMode, burnDurationSeconds);
    setIsBurnMode(false);
  }, [activeBoundary?.chatStatus, sendChatMessage, profileId, isBurnMode, burnDurationSeconds]);

  const handleSendVoiceMessage = React.useCallback((audioDataUri: string, durationSeconds: number, waveform: number[]) => {
    sendVoiceMessage(profileId, audioDataUri, durationSeconds, waveform, isBurnMode);
    setIsVoiceRecording(false);
    setIsBurnMode(false);
  }, [sendVoiceMessage, profileId, isBurnMode]);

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

  const handleRevokeAlbumAccess = React.useCallback((albumId: string, msgId: string) => {
    revokeAlbumAccessInChat(resolvedProfileId, albumId, msgId);
  }, [revokeAlbumAccessInChat, resolvedProfileId]);

  const handleUnrevokeAlbumAccess = React.useCallback((albumId: string, msgId: string) => {
    unrevokeAlbumAccessInChat(resolvedProfileId, albumId, msgId);
  }, [unrevokeAlbumAccessInChat, resolvedProfileId]);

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

  const handleOpenProfile = React.useCallback(() => {
    if (profile) {
      setSelectedProfile?.(profile);
    }
    safeStartViewTransition(() => {
      router.push(`/radar/${profileId}`);
    });
  }, [profile, profileId, router, setSelectedProfile]);

  const handleOpenBoundaries = React.useCallback(() => {
    safeStartViewTransition(() => {
      router.push(`/chat/${profileId}/boundaries`);
    });
  }, [profileId, router]);

  const handleReactivateUser = React.useCallback(() => {
    audioEngine.playPulse();
    removeBoundaryProtocol(resolvedProfileId);
  }, [removeBoundaryProtocol, resolvedProfileId]);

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
    onClose();
  }, [onClose]);

  // Desktop Escape shortcut to close active chat cleanly when no sub-modal is open
  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (
        isTacticalMenuOpen ||
        isSavedRepliesOpen ||
        isClearConfirmOpen ||
        isPrivateNoteSheetOpen ||
        isTestimonialSheetOpen ||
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
    isSavedRepliesOpen,
    isClearConfirmOpen,
    isPrivateNoteSheetOpen,
    isTestimonialSheetOpen,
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
            onOpenProfile={handleOpenProfile}
            onOpenRendezvous={handleOpenRendezvousSheet}
            onToggleTacticalMenu={() => setIsTacticalMenuOpen(!isTacticalMenuOpen)}
            isTacticalMenuOpen={isTacticalMenuOpen}
            hasActiveRendezvous={
              activePactForChat?.status === "confirmed" ||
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
            onOpenBoundaryModal={handleOpenBoundaries}
            onOpenReport={() => {
              setReportContext({
                source: "chat",
                chatSnippet: buildRecentChatSnippet(),
              });
            }}
            activeBoundary={activeBoundary}
            currentRetention={currentRetention}
            onToggleRetention={handleToggleRetention}
            hasPrivateNote={hasPrivateNote}
            onOpenPrivateNote={() => setIsPrivateNoteSheetOpen(true)}
            onOpenCreateDiary={() => {
              openCreateDiaryModal(profile.id);
              safeStartViewTransition(() => {
                router.push("/diary/new");
              });
            }}
            onReactivateUser={handleReactivateUser}
            isEncounterValidated={isEncounterValidated}
            canLeaveTestimonial={testimonialEligibility.eligible}
            testimonialFromPact={testimonialEligibility.reason === "pact_completed"}
            onOpenTestimonial={() => setIsTestimonialSheetOpen(true)}
            hasMessages={messages.length > 0}
            onClearMessages={() => setIsClearConfirmOpen(true)}
          />

          {/* 3. FRANJA CONTEXTUAL ÚNICA DE PACTO */}
          {(() => {
            const hasActivePact =
              activePactForChat &&
              activePactForChat.status !== "completed" &&
              activePactForChat.status !== "cancelled" &&
              activePactForChat.status !== "expired";

            if (hasActivePact) {
              return <PactBannerHeader chatId={profileId} partnerId={profileId} />;
            }

            return null;
          })()}

          {isUnlimited && silentReadMode && (
            <div className="px-3 py-1 bg-electricViolet/8 flex items-center justify-center gap-1.5 text-[11px] font-sans text-[var(--vessel-accent-ink)] shrink-0">
              <EyeOff className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>
                {pickLang(
                  language,
                  "Lectura silenciosa activa · no envías confirmación de lectura",
                  "Silent read active · read receipts paused",
                  "Leitura silenciosa ativa"
                )}
              </span>
            </div>
          )}

          {/* 4. STREAM MODULAR DE MENSAJES (ÚNICA ÁREA CON SCROLL VERTICAL) */}
          <ChatMessageStream
            messages={messages}
            profile={profile}
            language={language}
            t={t}
            quickReplies={quickReplies}
            revealedBlurredMediaIds={revealedBlurredMediaIds}
            messagesEndRef={messagesEndRef}
            scrollContainerRef={streamContainerRef}
            contentContainerRef={contentContainerRef}
            onQuickReply={handleQuickReply}
            onBurn={handleBurn}
            onRevealBlurredMedia={handleRevealBlurredMedia}
            onOpenViewerMedia={handleOpenViewerMedia}
            onRevokeAlbumAccess={handleRevokeAlbumAccess}
            onUnrevokeAlbumAccess={handleUnrevokeAlbumAccess}
            onRetryMessage={handleRetryMessage}
            activePact={activePactForChat}
            pactsById={pacts}
            currentUserId={currentUserUid}
            onConfirmPact={confirmPact}
            onCancelPact={cancelPact}
            onRevealPactAddress={revealPrivateAddress}
            onCompletePact={completePact}
            onOpenEnRoute={handleOpenEnRouteRoute}
            onOpenTestimonial={() => setIsTestimonialSheetOpen(true)}
            isUnlimited={isUnlimited}
            onUnsendMessage={(msgId) => {
              unsendChatMessage(profile.id, msgId);
            }}
          />

          {/* 5. PIE SATINADO LIMPIO (EVITA DOBLE DOCK GLASS SOBRE BRUTALISTNAV) */}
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
              messages.length === 0 && (
                <ChatQuickActionBar
                  quickReplies={quickReplies}
                  isInputFocused={isInputFocused}
                  language={language}
                  onQuickReply={handleQuickReply}
                  embeddedInFooter={true}
                />
              )}

            <ChatInputBar
              activeBoundary={activeBoundary}
              isVoiceRecording={isVoiceRecording}
              setIsVoiceRecording={setIsVoiceRecording}
              isBurnMode={isBurnMode}
              setIsBurnMode={setIsBurnMode}
              burnDurationSeconds={burnDurationSeconds}
              onChangeBurnDuration={setBurnDurationSeconds}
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
              onOpenSavedReplies={() => setIsSavedRepliesOpen(true)}
              savedRepliesCount={savedReplies.length}
              onReactivateUser={handleReactivateUser}
              embeddedInFooter={true}
            />
          </footer>

          {/* 6. MODALES ADJUNTOS */}
          <SendMediaModal
            isOpen={isSendMediaModalOpen}
            onClose={() => setIsSendMediaModalOpen(false)}
            targetProfileId={profile.id}
            targetCodename={profile.codename}
            defaultEphemeral={isBurnMode}
            onSent={() => setIsBurnMode(false)}
          />

          {activeViewerMedia && (
            <ChatMediaViewerModal
              isOpen={!!activeViewerMedia}
              onClose={() => setActiveViewerMedia(null)}
              media={activeViewerMedia.media}
              messageId={activeViewerMedia.messageId}
              senderCodename={activeViewerMedia.senderCodename}
              targetProfileId={profile.id}
              isMine={
                messages.find((m) => m.id === activeViewerMedia.messageId)
                  ?.senderId === "me"
              }
              onReportMedia={({ messageId }) => {
                setActiveViewerMedia(null);
                setReportContext({
                  source: "media_viewer",
                  messageId,
                  defaultReason: "non_consensual_content",
                  chatSnippet: `[Foto/Video en chat · ID ${messageId}]`,
                });
              }}
            />
          )}
        </div>
      </div>

      {/* SHEET DE MENSAJES PREFERIDOS (5 FREE / 20 UNLIMITED) */}
      <SavedRepliesSheet
        isOpen={isSavedRepliesOpen}
        onClose={() => setIsSavedRepliesOpen(false)}
        savedReplies={savedReplies}
        maxReplies={maxSavedReplies}
        isUnlimited={isUnlimited}
        privateAlbums={userAlbums.filter((a) => a.privacy === "private")}
        onUpgrade={openUnlimitedModal}
        initialDraft={inputMessage}
        language={language}
        onSelectReply={(reply) => {
          handleQuickReply(reply.text);
          if (isUnlimited && reply.attachedAlbumId) {
            const album = userAlbums.find((a) => a.id === reply.attachedAlbumId);
            if (album) {
              const attachment: ChatMediaAttachment = {
                url: album.coverUrl || album.photos[0]?.url || "",
                mediaType: "photo",
                mode: "permanent",
                sharedAlbumId: album.id,
                albumTitle: album.title,
                albumPhotoCount: album.photos.length,
                albumPrivacy: album.privacy,
                albumPhotosPreview: album.photos.slice(0, 4).map((p) => p.url),
              };
              sendMediaChatMessage(profile.id, attachment);
              registerAlbumSharedWith(album.id, profile.id);
            }
          }
          setIsSavedRepliesOpen(false);
        }}
        onAddReply={addSavedReply}
        onRemoveReply={removeSavedReply}
      />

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

      <WriteTestimonialSheet
        isOpen={isTestimonialSheetOpen}
        onClose={() => setIsTestimonialSheetOpen(false)}
        targetProfile={{ id: resolvedProfileId, codename: profile.codename }}
        validationMethod={testimonialEligibility.method}
        language={language}
      />

      <QuickPrivateNoteSheet
        isOpen={isPrivateNoteSheetOpen}
        onClose={() => setIsPrivateNoteSheetOpen(false)}
        profileId={profile.id}
        profileCodename={profile.codename}
        language={language}
      />

      <ReportUserSheet
        isOpen={Boolean(reportContext)}
        onClose={() => setReportContext(null)}
        targetId={resolvedProfileId}
        targetName={profile.codename}
        targetAvatar={profile.avatarUrl}
        targetType="user"
        source={reportContext?.source || "chat"}
        chatSnippet={reportContext?.chatSnippet}
        messageId={reportContext?.messageId}
        defaultReason={reportContext?.defaultReason}
      />
    </div>
  );
};
