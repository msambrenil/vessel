"use client";

import React, { RefObject, useEffect, useRef, useState } from "react";
import { ChevronDown, Sparkles } from "lucide-react";
import {
  ChatMessage,
  ChatMediaAttachment,
  VesselProfile,
  SupportedLanguage,
  EncounterPact,
} from "@/types/vessel";
import { pickLang } from "@/lib/i18n/localize";
import type { TranslationType } from "@/lib/i18n/types";
import { ChatMessageItem } from "./ChatMessageItem";
import { BrutalistButton, EmptyState, StealthButton } from "@/components/ui";

interface ChatMessageStreamProps {
  messages: ChatMessage[];
  profile: VesselProfile;
  language: SupportedLanguage;
  t: TranslationType;
  quickReplies: string[];
  revealedBlurredMediaIds: Record<string, boolean>;
  archivedMediaIds: Record<string, boolean>;
  messagesEndRef: RefObject<HTMLDivElement | null>;
  scrollContainerRef?: RefObject<HTMLDivElement | null>;
  contentContainerRef?: RefObject<HTMLDivElement | null>;
  onQuickReply: (text: string) => void;
  onBurn: (msgId: string) => void;
  onRevealBlurredMedia: (msgId: string) => void;
  onOpenViewerMedia: (
    media: ChatMediaAttachment,
    messageId: string,
    senderCodename: string
  ) => void;
  onArchivePhoto: (url: string, msgId: string) => void;
  onRevokeAlbumAccess: (albumId: string, msgId: string) => void;
  onUnrevokeAlbumAccess: (albumId: string, msgId: string) => void;
  onRetryMessage?: (msgId: string) => void;
  activePact?: EncounterPact | null;
  pactsById?: Record<string, EncounterPact>;
  currentUserId?: string;
  onConfirmPact?: (pactId: string) => void;
  onCancelPact?: (pactId: string) => void;
  onRevealPactAddress?: (pactId: string) => void;
  onCompletePact?: (pactId: string) => void;
  onOpenEnRoute?: () => void;
  onOpenTestimonial?: () => void;
  isUnlimited?: boolean;
  onUnsendMessage?: (msgId: string) => void;
}

export const ChatMessageStream: React.FC<ChatMessageStreamProps> = ({
  messages,
  profile,
  language,
  t,
  quickReplies,
  revealedBlurredMediaIds,
  archivedMediaIds,
  messagesEndRef,
  scrollContainerRef,
  contentContainerRef,
  onQuickReply,
  onBurn,
  onRevealBlurredMedia,
  onOpenViewerMedia,
  onArchivePhoto,
  onRevokeAlbumAccess,
  onUnrevokeAlbumAccess,
  onRetryMessage,
  activePact,
  pactsById,
  currentUserId,
  onConfirmPact,
  onCancelPact,
  onRevealPactAddress,
  onCompletePact,
  onOpenEnRoute,
  onOpenTestimonial,
  isUnlimited = false,
  onUnsendMessage,
}) => {
  const [showScrollBottom, setShowScrollBottom] = useState(false);
  const bottomSentinelRef = useRef<HTMLDivElement | null>(null);
  const scrollBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const sentinel = bottomSentinelRef.current;
    const scroller = scrollContainerRef?.current;
    if (
      !sentinel ||
      !scroller ||
      typeof IntersectionObserver === "undefined" ||
      messages.length < 4
    ) {
      setShowScrollBottom(false);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const isAtBottom = Boolean(entries[0]?.isIntersecting);
        if (
          isAtBottom &&
          typeof document !== "undefined" &&
          document.activeElement === scrollBtnRef.current
        ) {
          scroller.focus({ preventScroll: true });
        }
        setShowScrollBottom(!isAtBottom);
      },
      { root: scroller, threshold: 0.1 }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [scrollContainerRef, messages.length]);

  const handleScrollToBottom = () => {
    const scroller = scrollContainerRef?.current;
    if (scroller && typeof scroller.scrollTo === "function") {
      scroller.scrollTo({ top: scroller.scrollHeight, behavior: "smooth" });
    } else if (messagesEndRef.current?.scrollIntoView) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  };

  const getRoleDisplayLabel = (role?: string) => {
    if (!role) return "Versátil";
    switch (role) {
      case "active":
        return pickLang(language, "Activo", "Top", "Ativo");
      case "passive":
        return pickLang(language, "Pasivo", "Bottom", "Passivo");
      case "versatile":
        return pickLang(language, "Versátil", "Vers", "Versátil");
      case "side":
        return "Side";
      default:
        return role;
    }
  };

  return (
    <div
      ref={scrollContainerRef}
      tabIndex={-1}
      data-testid="chat-message-stream-scroller"
      className="relative flex-1 min-h-0 p-3.5 sm:p-4 overflow-y-auto space-y-3.5 bg-transparent overscroll-contain focus:outline-none"
    >
      <div
        ref={contentContainerRef}
        className="w-full max-w-4xl lg:max-w-5xl mx-auto space-y-3.5"
      >
        {/* OPENING ENCRYPTED EMPTY STATE */}
        {messages.length === 0 && (
          <EmptyState
            icon={<Sparkles className="w-6 h-6" aria-hidden="true" />}
            iconTone="violet"
            className="my-6 mx-auto max-w-md py-7"
            title={pickLang(
              language,
              `Canal Cifrado con ${profile.codename}`,
              `Encrypted Channel with ${profile.codename}`,
              `Canal Criptografado com ${profile.codename}`
            )}
            description={pickLang(
              language,
              `${getRoleDisplayLabel(profile.role)} · ${
                profile.hosting || "Sin lugar"
              }. Rompé el hielo en un toque o coordiná encuentro directo.`,
              `${getRoleDisplayLabel(profile.role)} · ${
                profile.hosting || "No host"
              }. Break the ice in one tap or plan a meetup.`,
              `${getRoleDisplayLabel(profile.role)} · ${
                profile.hosting || "Sem local"
              }. Quebre o gelo em um toque ou combine o encontro.`
            )}
          >
            <div className="flex flex-wrap justify-center gap-2 pt-1">
              {quickReplies.slice(0, 3).map((icebreaker, idx) => (
                <BrutalistButton
                  key={idx}
                  variant="secondary"
                  size="sm"
                  soundEffect="pulse"
                  onClick={() => onQuickReply(icebreaker)}
                  className="rounded-full"
                >
                  {icebreaker}
                </BrutalistButton>
              ))}
            </div>
          </EmptyState>
        )}

        {/* STREAM DE MENSAJES SIN ALTURA SINTÉTICA PARA SCROLL EXACTO AL FINAL */}
        {messages.map((msg) => (
          <div
            key={msg.id}
            data-testid="chat-message-item-wrapper"
          >
            <ChatMessageItem
              msg={msg}
              profile={profile}
              language={language}
              t={t}
              revealedBlurredMediaIds={revealedBlurredMediaIds}
              archivedMediaIds={archivedMediaIds}
              onBurn={onBurn}
              onRevealBlurredMedia={onRevealBlurredMedia}
              onOpenViewerMedia={onOpenViewerMedia}
              onArchivePhoto={onArchivePhoto}
              onRevokeAlbumAccess={onRevokeAlbumAccess}
              onUnrevokeAlbumAccess={onUnrevokeAlbumAccess}
              onRetryMessage={onRetryMessage}
              activePact={activePact}
              pactsById={pactsById}
              currentUserId={currentUserId}
              onConfirmPact={onConfirmPact}
              onCancelPact={onCancelPact}
              onRevealPactAddress={onRevealPactAddress}
              onCompletePact={onCompletePact}
              onOpenEnRoute={onOpenEnRoute}
              onOpenTestimonial={onOpenTestimonial}
              isUnlimited={isUnlimited}
              onUnsendMessage={onUnsendMessage}
            />
          </div>
        ))}

        <div ref={bottomSentinelRef} className="h-px w-full" aria-hidden="true" />
        <div ref={messagesEndRef} />
      </div>

      {/* Scroll-to-Bottom Pill (Scroll-position-aware via IntersectionObserver) */}
      {showScrollBottom && (
        <div className="sticky bottom-3 flex justify-end pointer-events-none z-20">
          <StealthButton
            ref={scrollBtnRef}
            type="button"
            variant="glass"
            size="compact"
            onClick={handleScrollToBottom}
            aria-label={pickLang(
              language,
              "Bajar al último mensaje",
              "Scroll to latest message",
              "Ir para a última mensagem"
            )}
            className="pointer-events-auto !rounded-full shadow-card-elevation gap-1.5"
          >
            <ChevronDown className="w-4 h-4" aria-hidden="true" />
            <span className="text-xs font-sans font-medium">
              {pickLang(language, "Últimos mensajes", "Latest", "Últimas mensagens")}
            </span>
          </StealthButton>
        </div>
      )}
    </div>
  );
};
