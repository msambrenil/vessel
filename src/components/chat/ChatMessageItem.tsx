"use client";

import React from "react";
import {
  Flame,
  Zap,
  Clock,
  MapPin,
  Lock,
  Unlock,
  CheckCircle2,
  ShieldAlert,
  FolderLock,
  FolderOpen,
  ShieldOff,
  RefreshCw,
  Maximize2,
  EyeOff,
  Eye,
  Film,
  HeartHandshake,
  X,
  Check,
  CheckCheck,
  MessageSquareHeart,
  ShieldCheck,
  Undo2,
} from "lucide-react";
import { canUnsendMessage } from "@/lib/business/freeTierLimits";
import {
  ChatMessage,
  ChatMediaAttachment,
  VesselProfile,
  SupportedLanguage,
  EncounterPact,
} from "@/types/vessel";
import { pickLang } from "@/lib/i18n/localize";
import type { TranslationType } from "@/lib/i18n/types";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { ChatVoiceMessageBubble } from "./ChatVoiceMessageBubble";
import {
  BrutalistButton,
  StealthCard,
  TacticalBadge,
} from "@/components/ui";

export function formatChatMessageDateTime(
  timestamp?: string,
  createdAt?: string,
  language: string = "es"
): string {
  const rawDateStr = createdAt || timestamp;
  if (!rawDateStr) return "";

  const parsed = new Date(rawDateStr);
  if (!isNaN(parsed.getTime()) && rawDateStr.includes("-")) {
    const now = new Date();
    const isToday =
      parsed.getDate() === now.getDate() &&
      parsed.getMonth() === now.getMonth() &&
      parsed.getFullYear() === now.getFullYear();

    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    const isYesterday =
      parsed.getDate() === yesterday.getDate() &&
      parsed.getMonth() === yesterday.getMonth() &&
      parsed.getFullYear() === yesterday.getFullYear();

    const timeStr = parsed.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });

    if (isToday) {
      return `${pickLang(language, "Hoy", "Today", "Hoje")} · ${timeStr}`;
    }
    if (isYesterday) {
      return `${pickLang(language, "Ayer", "Yesterday", "Ontem")} · ${timeStr}`;
    }

    const locale = pickLang(language, "es-AR", "en-US", "pt-BR");
    const dateStr = parsed.toLocaleDateString(locale, {
      day: "numeric",
      month: "short",
    });
    return `${dateStr} · ${timeStr}`;
  }

  if (timestamp && /^\d{1,2}:\d{2}/.test(timestamp)) {
    const today = new Date();
    const locale = pickLang(language, "es-AR", "en-US", "pt-BR");
    const dateStr = today.toLocaleDateString(locale, {
      day: "numeric",
      month: "short",
    });
    return `${dateStr} · ${timestamp}`;
  }

  return timestamp || "";
}

export interface ChatMessageItemProps {
  msg: ChatMessage;
  profile: VesselProfile;
  language: SupportedLanguage;
  t: TranslationType;
  revealedBlurredMediaIds: Record<string, boolean>;
  archivedMediaIds: Record<string, boolean>;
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

const ChatMessageItemComponent: React.FC<ChatMessageItemProps> = ({
  msg,
  profile,
  language,
  t,
  revealedBlurredMediaIds,
  archivedMediaIds,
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
  onOpenEnRoute: _onOpenEnRoute,
  onOpenTestimonial,
  isUnlimited = false,
  onUnsendMessage,
}) => {
  const isMe = msg.senderId === "me";
  const isSystem = msg.senderId === "system";
  const [isHoldingBlurredMedia, setIsHoldingBlurredMedia] =
    React.useState(false);

  // Ephemeral text message state: hidden by default for receiver, countdown once opened
  const totalBurnSeconds = msg.burnDurationSeconds === 60 ? 60 : 15;
  const [isEphemeralRevealed, setIsEphemeralRevealed] = React.useState(false);
  const [burnSecondsLeft, setBurnSecondsLeft] = React.useState(totalBurnSeconds);
  const hasBurnedRef = React.useRef(false);
  const onBurnRef = React.useRef(onBurn);
  onBurnRef.current = onBurn;

  const isEphemeralText = Boolean(
    msg.isBurnOnView && !msg.isBurned && !msg.mediaAttachment && !msg.isVoiceMessage
  );

  const isTimedMediaExpired = Boolean(
    msg.mediaAttachment?.mode === "timed_expiry" &&
      msg.mediaAttachment.expiresAt &&
      !Number.isNaN(Date.parse(msg.mediaAttachment.expiresAt)) &&
      Date.parse(msg.mediaAttachment.expiresAt) <= Date.now()
  );

  const triggerBurnOnce = React.useCallback(() => {
    if (hasBurnedRef.current) return;
    hasBurnedRef.current = true;
    onBurnRef.current(msg.id);
  }, [msg.id]);

  React.useEffect(() => {
    if (isTimedMediaExpired && !msg.isBurned) {
      triggerBurnOnce();
    }
  }, [isTimedMediaExpired, msg.isBurned, triggerBurnOnce]);

  React.useEffect(() => {
    if (!isEphemeralText || isMe || !isEphemeralRevealed || msg.isBurned) return;

    setBurnSecondsLeft(totalBurnSeconds);
    const interval = setInterval(() => {
      setBurnSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          triggerBurnOnce();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    const handleVisibility = () => {
      if (document.hidden) {
        triggerBurnOnce();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibility);
      triggerBurnOnce();
    };
  }, [isEphemeralText, isMe, isEphemeralRevealed, msg.isBurned, totalBurnSeconds, triggerBurnOnce]);

  if (msg.isBurned || isTimedMediaExpired) {
    return (
      <div className={`flex flex-col ${isMe ? "items-end" : "items-start"} my-1`}>
        <div
          data-testid={`burned-message-pill-${msg.id}`}
          className="satin-well-input rounded-full px-3 py-1.5 inline-flex items-center gap-1.5 text-[11px] font-sans text-glass-muted"
        >
          <Flame className="w-3.5 h-3.5 opacity-60 shrink-0" aria-hidden="true" />
          <span>
            {pickLang(
              language,
              "Mensaje efímero eliminado",
              "Ephemeral message deleted",
              "Mensagem efêmera apagada"
            )}
          </span>
        </div>
      </div>
    );
  }

  /* 0. POST-ENCOUNTER TESTIMONIAL PROMPT CARD */
  if (msg.isTestimonialPrompt) {
    return (
      <div className="w-full my-2.5 flex justify-center">
        <StealthCard
          tone="card"
          padding="sm"
          radius="lg"
          elevated={false}
          data-testid={`testimonial-prompt-card-${msg.id}`}
          className="w-full max-w-md flex items-center justify-between gap-3 bg-electricViolet/10 ring-1 ring-inset ring-electricViolet/25"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-electricViolet/18 text-[var(--vessel-accent-ink)] flex items-center justify-center shrink-0">
              <MessageSquareHeart className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="min-w-0 font-sans">
              <p className="text-xs font-bold text-glass-primary truncate">
                {pickLang(
                  language,
                  `¿Cómo estuvo el encuentro con ${profile.codename}?`,
                  `How was meeting ${profile.codename}?`,
                  `Como foi o encontro com ${profile.codename}?`
                )}
              </p>
              <p className="text-[11px] text-glass-secondary truncate">
                {pickLang(
                  language,
                  "Solo se publica si lo aprueba.",
                  "Only published if approved.",
                  "Só fica público se aprovar."
                )}
              </p>
            </div>
          </div>
          {onOpenTestimonial && (
            <BrutalistButton
              type="button"
              variant="primary"
              size="compact"
              onClick={onOpenTestimonial}
              className="shrink-0 text-xs"
            >
              {pickLang(language, "Opinar", "Review", "Avaliar")}
            </BrutalistButton>
          )}
        </StealthCard>
      </div>
    );
  }

  /* 0B. LIVE PACT EXPRESS CARD */
  if (msg.isPactCard && ((msg.pactId && pactsById?.[msg.pactId]) || activePact || msg.pactSnapshot)) {
    const livePact =
      (msg.pactId && pactsById?.[msg.pactId]) ||
      (activePact && (!msg.pactId || activePact.id === msg.pactId)
        ? activePact
        : msg.pactSnapshot!);
    const status = livePact.status;
    const isProposed = status === "proposed" || status === "draft";
    const isConfirmed =
      status === "confirmed" || status === "accepted" || status === "in_progress";
    const isCompleted = status === "completed";
    const isCancelled = status === "cancelled" || status === "expired";
    const isProposer = Boolean(
      (currentUserId && livePact.proposerUid === currentUserId) ||
        (!livePact.proposerUid && isMe)
    );
    const isHost = Boolean(
      (currentUserId && livePact.hostLocation?.hostUserId === currentUserId) ||
        livePact.placeType === "host_me"
    );
    const zoneLabel =
      livePact.publicZone ||
      livePact.hostLocation?.addressPhase1 ||
      pickLang(language, "A coordinar", "To be agreed", "A combinar");
    const privateAddr =
      livePact.privateAddress || livePact.hostLocation?.addressPhase2;
    const hasPrivateAddr = Boolean(
      privateAddr &&
        privateAddr !== "Piso, Depto & Timbre" &&
        privateAddr.trim().length > 0
    );
    const whenText =
      livePact.whenLabel || pickLang(language, "Hoy", "Today", "Hoje");
    const exitText =
      livePact.exitProtocol === "chill_cuddle"
        ? pickLang(language, "Tranquilo / charla", "Chill & chat", "De boa / papo")
        : livePact.exitProtocol === "sleepover"
        ? pickLang(language, "Pasar la noche", "Sleepover", "Passar a noite")
        : pickLang(language, "Directo", "Direct", "Direto");

    return (
      <div className="w-full my-3">
        <StealthCard
          tone="card"
          padding="md"
          radius="lg"
          data-testid={`chat-pact-card-${livePact.id}`}
          className={`space-y-3 relative overflow-hidden ${
            isCancelled ? "opacity-65" : ""
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-sans font-bold text-xs text-glass-primary min-w-0">
              <ShieldCheck
                className="w-4 h-4 text-[var(--vessel-accent-ink)] shrink-0"
                aria-hidden="true"
              />
              <span className="truncate">
                {pickLang(
                  language,
                  "Pacto de Encuentro",
                  "Encounter Pact",
                  "Pacto de Encontro"
                )}
              </span>
            </div>
            <TacticalBadge
              variant={
                isCompleted || isConfirmed
                  ? "emerald"
                  : isCancelled
                  ? "neutral"
                  : "amber"
              }
              size="xs"
              pulse={isProposed}
            >
              {isCompleted
                ? pickLang(language, "Concretado", "Completed", "Concluído")
                : isConfirmed
                ? pickLang(language, "Confirmado", "Confirmed", "Confirmado")
                : isCancelled
                ? pickLang(language, "Cancelado", "Cancelled", "Cancelado")
                : pickLang(language, "Propuesto", "Proposed", "Proposto")}
            </TacticalBadge>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs font-sans">
            <div className="p-2.5 rounded-xl satin-well-input space-y-0.5">
              <span className="text-[11px] text-glass-muted block">
                {pickLang(language, "Cuándo", "When", "Quando")}
              </span>
              <span className="font-semibold text-glass-primary flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-glass-muted shrink-0" aria-hidden="true" />
                <span className="truncate">{whenText}</span>
              </span>
            </div>
            <div className="p-2.5 rounded-xl satin-well-input space-y-0.5">
              <span className="text-[11px] text-glass-muted block">
                {pickLang(language, "Zona / Lugar", "Area / Place", "Local / Região")}
              </span>
              <span className="font-semibold text-[var(--vessel-accent-ink)] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{zoneLabel}</span>
              </span>
            </div>
          </div>

          <div className="text-xs font-sans text-glass-secondary flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-glass-muted shrink-0" aria-hidden="true" />
            <span className="text-glass-muted">
              {pickLang(language, "Onda:", "Vibe:", "Clima:")}
            </span>
            <span className="font-semibold text-glass-primary">{exitText}</span>
          </div>

          {hasPrivateAddr && (
            <div
              className={`p-2.5 rounded-xl text-xs font-sans ${
                livePact.isPrivateAddressRevealed
                  ? "bg-emerald-500/12 text-glass-primary"
                  : "satin-well-input text-glass-secondary"
              }`}
            >
              {livePact.isPrivateAddressRevealed ? (
                <div className="flex items-center gap-2">
                  <Unlock className="w-3.5 h-3.5 text-[var(--vessel-sage-ink)] shrink-0" aria-hidden="true" />
                  <span className="font-semibold">{privateAddr}</span>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] text-glass-muted">
                    <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {isHost
                        ? pickLang(
                            language,
                            "Dirección exacta guardada (oculta)",
                            "Exact address saved (hidden)",
                            "Endereço exato salvo (oculto)"
                          )
                        : pickLang(
                            language,
                            "Dirección exacta oculta hasta que te la compartan",
                            "Exact address hidden until shared",
                            "Endereço exato oculto até ser liberado"
                          )}
                    </span>
                  </span>
                  {isHost && isConfirmed && onRevealPactAddress && (
                    <BrutalistButton
                      type="button"
                      variant="mint"
                      size="compact"
                      onClick={() => onRevealPactAddress(livePact.id)}
                      className="text-[11px] shrink-0"
                    >
                      {pickLang(language, "Revelar dirección", "Reveal address", "Revelar endereço")}
                    </BrutalistButton>
                  )}
                </div>
              )}
            </div>
          )}

          {isProposed && !isProposer && (
            <div className="grid grid-cols-2 gap-2 pt-1">
              <BrutalistButton
                type="button"
                variant="primary"
                size="sm"
                onClick={() => {
                  audioEngine.playSuccess();
                  onConfirmPact?.(livePact.id);
                }}
                className="w-full text-xs"
              >
                {pickLang(language, "Aceptar encuentro", "Accept meetup", "Aceitar encontro")}
              </BrutalistButton>
              <BrutalistButton
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => onCancelPact?.(livePact.id)}
                className="w-full text-xs"
              >
                {pickLang(language, "Rechazar", "Decline", "Recusar")}
              </BrutalistButton>
            </div>
          )}

          {isProposed && isProposer && (
            <div className="flex items-center justify-between gap-2 pt-1 text-xs font-sans">
              <span className="text-glass-muted">
                {pickLang(
                  language,
                  `Esperando confirmación de ${profile.codename}`,
                  `Waiting for ${profile.codename} to accept`,
                  `Aguardando confirmação de ${profile.codename}`
                )}
              </span>
              {onCancelPact && (
                <BrutalistButton
                  type="button"
                  variant="ghost"
                  size="compact"
                  onClick={() => onCancelPact(livePact.id)}
                  className="text-xs text-glass-muted hover:text-bloodNeon shrink-0"
                >
                  {pickLang(language, "Cancelar", "Cancel", "Cancelar")}
                </BrutalistButton>
              )}
            </div>
          )}

          {isConfirmed && onCompletePact && (
            <div className="flex items-center gap-2 pt-1">
              <BrutalistButton
                type="button"
                variant="mint"
                size="sm"
                onClick={() => {
                  audioEngine.playSuccess();
                  onCompletePact(livePact.id);
                }}
                className="w-full text-xs gap-1.5"
              >
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{pickLang(language, "Ya nos vimos", "We met", "Já nos vimos")}</span>
              </BrutalistButton>
            </div>
          )}

          {isCompleted && onOpenTestimonial && (
            <BrutalistButton
              type="button"
              variant="glass"
              size="sm"
              onClick={onOpenTestimonial}
              className="w-full text-xs text-[var(--vessel-accent-ink)] gap-1.5"
            >
              <MessageSquareHeart className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {pickLang(
                  language,
                  `Dejar testimonio a ${profile.codename}`,
                  `Leave testimonial for ${profile.codename}`,
                  `Deixar depoimento para ${profile.codename}`
                )}
              </span>
            </BrutalistButton>
          )}
        </StealthCard>
      </div>
    );
  }

  if (isSystem) {
    return (
      <div className="w-full my-2">
        <div className="bg-emerald-500/12 border-0 px-3 py-2 rounded-2xl text-center">
          <span className="text-xs text-[var(--vessel-sage-ink)] font-sans font-semibold block">
            {msg.text}
          </span>
        </div>
      </div>
    );
  }

  /* 5. ETS PREVENTIVE ALERT */
  if (msg.isItsExposureAlert && msg.itsExposureData) {
    const alert = msg.itsExposureData;
    return (
      <div className="w-full my-2 flex justify-center">
        <StealthCard
          tone="card"
          padding="md"
          radius="lg"
          className="w-full max-w-sm bg-bloodNeon/12 ring-1 ring-inset ring-bloodNeon/35 space-y-2.5"
        >
          <div className="flex items-center gap-2 text-[var(--vessel-crimson-ink)] font-sans font-bold text-xs">
            <ShieldAlert
              className="w-4 h-4 text-bloodNeon animate-pulse shrink-0"
              aria-hidden="true"
            />
            <span>
              {pickLang(
                language,
                "Aviso anónimo ETS · 100% confidencial",
                "Anonymous STI notice · 100% confidential",
                "Aviso anônimo de DST · 100% confidencial"
              )}
            </span>
          </div>
          <p className="text-xs text-glass-primary leading-relaxed font-sans">
            {pickLang(
              language,
              "Un contacto reciente de tu historial reportó un diagnóstico clínico de:",
              "A recent contact in your history reported a clinical diagnosis of:",
              "Um contato recente do seu histórico informou um diagnóstico clínico de:"
            )}{" "}
            <strong className="text-[var(--vessel-crimson-ink)]">
              {alert.conditionLabel}
            </strong>{" "}
            ({alert.diagnosedDate}).
          </p>
          <div className="p-2.5 rounded-xl satin-well-input text-[11px] text-glass-secondary font-sans leading-relaxed">
            {pickLang(
              language,
              "Recomendamos realizarte un chequeo serológico o consultar con un centro de salud. Tu identidad y la del remitente están totalmente protegidas.",
              "We recommend getting tested or consulting a healthcare provider. Both your identity and the sender's remain strictly protected.",
              "Recomendamos fazer uma testagem ou consultar um serviço de saúde. A sua identidade e a de quem enviou estão totalmente protegidas."
            )}
          </div>
        </StealthCard>
      </div>
    );
  }

  /* 6. VOICE MESSAGE */
  if (msg.isVoiceMessage) {
    const safeVoiceData = msg.voiceData || {
      audioUrl: msg.mediaUrl || "",
      durationSeconds: 5,
      waveform: [30, 50, 70, 40, 60, 80, 50, 40, 30, 60, 45, 35],
    };
    return (
      <div className={`flex flex-col ${isMe ? "items-end" : "items-start"} my-2`}>
        <ChatVoiceMessageBubble
          messageId={msg.id}
          voiceData={safeVoiceData}
          isMine={isMe}
          isBurnOnView={msg.isBurnOnView}
          isBurned={msg.isBurned}
          timestamp={msg.timestamp}
          onBurn={onBurn}
        />
      </div>
    );
  }

  /* 7. STANDARD TEXT OR MEDIA BUBBLE */
  return (
    <div className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}>
      <div
        className={`max-w-[85%] sm:max-w-[78%] px-3.5 py-2.5 rounded-2xl text-[13px] leading-relaxed font-sans transition-all relative ${
          isMe
            ? msg.isKindClosure
              ? "satin-surface-card bg-emerald-500/16 ring-1 ring-inset ring-emerald-500/35 text-glass-primary rounded-br-xs shadow-sm"
              : msg.isBurnOnView
              ? "satin-surface-card bg-bloodNeon/16 ring-1 ring-inset ring-bloodNeon/40 text-glass-primary rounded-br-xs shadow-[0_0_15px_rgba(244,63,94,0.18)]"
              : msg.mediaAttachment
              ? "liquid-glass-prominent border-0 text-white rounded-br-xs shadow-violet-soft"
              : "liquid-glass-prominent border-0 text-white font-medium rounded-br-xs shadow-[0_4px_14px_rgba(224,90,71,0.25)]"
            : msg.isKindClosure
            ? "satin-surface-card bg-emerald-500/12 ring-1 ring-inset ring-emerald-500/25 text-glass-primary rounded-bl-xs shadow-sm"
            : msg.isBurnOnView
            ? "satin-surface-card bg-bloodNeon/12 ring-1 ring-inset ring-bloodNeon/30 text-glass-primary rounded-bl-xs shadow-[0_4px_14px_rgba(214,61,66,0.14)]"
            : "satin-surface-card border-0 text-glass-primary rounded-bl-xs shadow-card"
        }`}
      >
        {msg.isKindClosure && (
          <div className="flex items-center gap-1.5 text-[11px] text-[var(--vessel-sage-ink)] font-semibold mb-1 font-sans">
            <HeartHandshake className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{t.chat.kindClosureTooltip}</span>
          </div>
        )}

        {msg.isBurnOnView && (
          <div className="flex items-center justify-between gap-2 text-[11px] font-sans font-semibold mb-1.5">
            <span className="inline-flex items-center gap-1 text-bloodNeon">
              <Flame className="w-3.5 h-3.5 animate-pulse" aria-hidden="true" />
              <span>
                {isEphemeralText && !isMe && isEphemeralRevealed
                  ? pickLang(
                      language,
                      `Se borra en ${burnSecondsLeft}s`,
                      `Deletes in ${burnSecondsLeft}s`,
                      `Apaga em ${burnSecondsLeft}s`
                    )
                  : pickLang(
                      language,
                      `Efímero · ${totalBurnSeconds}s`,
                      `Ephemeral · ${totalBurnSeconds}s`,
                      `Efêmero · ${totalBurnSeconds}s`
                    )}
              </span>
            </span>
            {isMe && (
              <span className="text-[10px] text-glass-secondary">
                {pickLang(
                  language,
                  "Se borra al abrirse",
                  "Deletes when opened",
                  "Apaga ao abrir"
                )}
              </span>
            )}
          </div>
        )}

        {/* SHARED ALBUM */}
        {msg.mediaAttachment?.sharedAlbumId
          ? (() => {
              const isRevoked = Boolean(
                msg.isRevoked || msg.mediaAttachment.isRevoked
              );
              const albumId = msg.mediaAttachment.sharedAlbumId;

              return (
                <div className="space-y-2.5 my-1">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`flex items-center gap-1.5 font-sans text-xs font-bold min-w-0 truncate ${
                        isMe ? "text-white" : "text-[var(--vessel-accent-ink)]"
                      }`}
                    >
                      {isRevoked ? (
                        <FolderLock
                          className="w-3.5 h-3.5 text-bloodNeon shrink-0"
                          aria-hidden="true"
                        />
                      ) : msg.mediaAttachment.albumPrivacy === "private" ? (
                        <FolderLock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      ) : (
                        <FolderOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      )}
                      <span
                        className={`truncate ${
                          isRevoked ? "line-through opacity-70" : ""
                        }`}
                      >
                        {msg.mediaAttachment.albumTitle}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {isRevoked ? (
                        <TacticalBadge variant="blood" size="xs">
                          {t.chat.albumRevokedBadge || "Revocado"}
                        </TacticalBadge>
                      ) : (
                        <TacticalBadge variant="violet" size="xs">
                          {msg.mediaAttachment.albumPhotoCount}{" "}
                          {t.chat.photosCount}
                        </TacticalBadge>
                      )}

                      {isMe && !isRevoked && (
                        <BrutalistButton
                          type="button"
                          variant="ghost"
                          size="xs"
                          onClick={(e) => {
                            e.stopPropagation();
                            onRevokeAlbumAccess(albumId, msg.id);
                          }}
                          className="!px-2 !py-1 rounded-lg bg-bloodNeon/20 hover:bg-bloodNeon/35 text-white text-[11px] gap-1 h-auto"
                          title={
                            t.chat.revokeSharingInChat ||
                            "Dejar de compartir este álbum en esta conversación"
                          }
                        >
                          <ShieldOff className="w-3 h-3" aria-hidden="true" />
                          <span>
                            {t.chat.revokeSharing || "Dejar de compartir"}
                          </span>
                        </BrutalistButton>
                      )}
                    </div>
                  </div>

                  {isRevoked ? (
                    <div
                      className={`flex items-center justify-between gap-2 p-2.5 rounded-xl text-xs my-0.5 ${
                        isMe
                          ? "bg-black/25 text-white"
                          : "satin-well-input text-glass-secondary"
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <Lock
                          className={`w-3.5 h-3.5 shrink-0 ${
                            isMe ? "text-white/80" : "text-glass-muted"
                          }`}
                          aria-hidden="true"
                        />
                        <span
                          className={`text-xs font-sans truncate ${
                            isMe ? "text-white/90" : "text-glass-secondary"
                          }`}
                        >
                          {isMe
                            ? t.chat.albumRevokedSenderNotice ||
                              "Dejaste de compartir tu álbum acá"
                            : t.chat.albumRevokedReceiverNotice ||
                              "El usuario pausó este álbum"}
                        </span>
                      </div>
                      {isMe ? (
                        <BrutalistButton
                          type="button"
                          variant="ghost"
                          size="xs"
                          onClick={() => onUnrevokeAlbumAccess(albumId, msg.id)}
                          className="text-xs font-sans font-semibold text-white hover:text-white/80 flex items-center gap-1 shrink-0 p-1 h-auto"
                        >
                          <RefreshCw className="w-3 h-3" aria-hidden="true" />
                          <span>
                            {t.chat.reshareAlbumInChat || "Compartir de nuevo"}
                          </span>
                        </BrutalistButton>
                      ) : (
                        <span className="text-[11px] font-sans text-glass-muted shrink-0">
                          {t.chat.accessRevoked || "Pausado"}
                        </span>
                      )}
                    </div>
                  ) : (
                    <>
                      <div
                        data-cinema-surface="true"
                        onClick={() => {
                          audioEngine.playVaultUnlock();
                          onOpenViewerMedia(
                            msg.mediaAttachment!,
                            msg.id,
                            isMe ? "Vos" : profile.codename
                          );
                        }}
                        className="grid grid-cols-2 gap-1.5 rounded-xl overflow-hidden cursor-pointer group relative bg-black/40"
                      >
                        {(
                          msg.mediaAttachment.albumPhotosPreview || [
                            msg.mediaAttachment.url,
                          ]
                        )
                          .slice(0, 4)
                          .map((url, pIdx) => (
                            <div
                              key={pIdx}
                              className="aspect-square bg-obsidian-deep overflow-hidden relative"
                            >
                              <img
                                src={url}
                                alt="Álbum"
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                                loading="lazy"
                                decoding="async"
                              />
                            </div>
                          ))}
                        <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-1.5 text-white font-sans text-xs font-semibold transition-opacity backdrop-blur-[2px]">
                          <Maximize2 className="w-4 h-4 text-electricViolet-glow" aria-hidden="true" />
                          <span>{t.chat.viewFullAlbum}</span>
                        </div>
                      </div>

                      <BrutalistButton
                        variant="primary"
                        size="sm"
                        soundEffect="vault"
                        onClick={() =>
                          onOpenViewerMedia(
                            msg.mediaAttachment!,
                            msg.id,
                            isMe ? "Vos" : profile.codename
                          )
                        }
                        className="w-full text-xs shadow-violet-soft"
                      >
                        <FolderOpen className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t.chat.viewFullAlbum}</span>
                      </BrutalistButton>
                    </>
                  )}
                </div>
              );
            })()
          : msg.mediaAttachment
          ? (
            /* SINGLE PHOTO / VIDEO */
            <div className="space-y-2 my-1" data-cinema-surface="true">
              {msg.mediaAttachment.mode === "view_once" ? (
                msg.isBurned ? (
                  <div className="py-2 px-3 rounded-xl bg-bloodNeon/15 text-glass-primary font-sans text-xs flex items-center gap-2">
                    <Flame className="w-4 h-4 text-bloodNeon shrink-0" aria-hidden="true" />
                    <span>{t.chat.viewOnceBurned}</span>
                  </div>
                ) : isMe ? (
                  <div className="py-2 px-3 rounded-xl bg-black/25 text-white font-sans text-xs flex items-center gap-2">
                    <Flame className="w-4 h-4 text-bloodNeon shrink-0" aria-hidden="true" />
                    <span>
                      {pickLang(
                        language,
                        "Foto de 1 vista enviada",
                        "View-once photo sent",
                        "Foto de 1 visualização enviada"
                      )}
                    </span>
                  </div>
                ) : (
                  <BrutalistButton
                    variant="danger"
                    size="default"
                    soundEffect="pulse"
                    onClick={() =>
                      onOpenViewerMedia(
                        msg.mediaAttachment!,
                        msg.id,
                        isMe ? "Vos" : profile.codename
                      )
                    }
                    className="w-full text-xs shadow-[0_0_15px_rgba(230,25,55,0.3)]"
                  >
                    <Flame className="w-4 h-4" aria-hidden="true" />
                    <span>{t.chat.viewOnceNotice}</span>
                  </BrutalistButton>
                )
              ) : msg.mediaAttachment.mode === "privacy_blur" ? (
                <div
                  onPointerDown={(e) => {
                    e.preventDefault();
                    setIsHoldingBlurredMedia(true);
                    audioEngine.playVaultUnlock();
                  }}
                  onPointerUp={() => setIsHoldingBlurredMedia(false)}
                  onPointerLeave={() => setIsHoldingBlurredMedia(false)}
                  onPointerCancel={() => setIsHoldingBlurredMedia(false)}
                  onTouchStart={() => {
                    setIsHoldingBlurredMedia(true);
                    audioEngine.playVaultUnlock();
                  }}
                  onTouchEnd={() => setIsHoldingBlurredMedia(false)}
                  onTouchCancel={() => setIsHoldingBlurredMedia(false)}
                  className="relative rounded-xl overflow-hidden bg-black group select-none cursor-pointer"
                  title={pickLang(
                    language,
                    "Mantené presionado para ver • Niebla al soltar",
                    "Hold to reveal • Fog on release",
                    "Segure para ver • Desfoque ao soltar"
                  )}
                >
                  {revealedBlurredMediaIds[msg.id] || isHoldingBlurredMedia ? (
                    <div className="relative">
                      <img
                        src={msg.mediaAttachment.url}
                        alt={pickLang(
                          language,
                          "Contenido revelado",
                          "Revealed media",
                          "Mídia revelada"
                        )}
                        onClick={() =>
                          onOpenViewerMedia(
                            msg.mediaAttachment!,
                            msg.id,
                            isMe ? pickLang(language, "Vos", "You", "Você") : profile.codename
                          )
                        }
                        className="w-full max-h-56 object-cover cursor-pointer hover:scale-105 transition-transform"
                        loading="lazy"
                        decoding="async"
                      />
                      {isHoldingBlurredMedia &&
                        !revealedBlurredMediaIds[msg.id] && (
                          <TacticalBadge
                            variant="emerald"
                            size="xs"
                            glass
                            icon={<Eye className="w-3 h-3" />}
                            className="absolute top-2 right-2 pointer-events-none !bg-black/75 !text-emerald-300"
                          >
                            {pickLang(language, "REVELADO", "REVEALED", "REVELADO")}
                          </TacticalBadge>
                        )}
                    </div>
                  ) : (
                    <div
                      onDoubleClick={() => {
                        audioEngine.playPulse();
                        onRevealBlurredMedia(msg.id);
                      }}
                      className="relative cursor-pointer select-none active:scale-98 transition-transform"
                    >
                      <img
                        src={msg.mediaAttachment.url}
                        alt={pickLang(
                          language,
                          "Contenido protegido",
                          "Protected media",
                          "Mídia protegida"
                        )}
                        className="w-full max-h-56 object-cover filter blur-2xl scale-110 pointer-events-none"
                        loading="lazy"
                        decoding="async"
                      />
                      <div className="absolute inset-0 bg-[#161311]/75 flex flex-col items-center justify-center gap-1.5 p-3 text-center">
                        <EyeOff className="w-6 h-6 text-[#EC6B56] animate-pulse" aria-hidden="true" />
                        <span className="text-xs font-sans font-semibold text-[#F79480]">
                          {pickLang(
                            language,
                            "Mantené presionado para ver",
                            "Hold to reveal",
                            "Segure para ver"
                          )}
                        </span>
                        <span className="text-[11px] font-sans text-[#D5CBBF]">
                          {pickLang(
                            language,
                            "Niebla al soltar",
                            "Fog on release",
                            "Desfoca ao soltar"
                          )}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div
                  onClick={() => {
                    audioEngine.playPulse();
                    onOpenViewerMedia(
                      msg.mediaAttachment!,
                      msg.id,
                      isMe ? pickLang(language, "Vos", "You", "Você") : profile.codename
                    );
                  }}
                  className="relative rounded-xl overflow-hidden bg-black cursor-pointer group"
                >
                  {msg.mediaAttachment.mediaType === "video" ? (
                    <div className="relative">
                      <video
                        src={msg.mediaAttachment.url}
                        className="w-full max-h-56 object-cover"
                      />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center group-hover:bg-black/20 transition-all">
                        <Film className="w-8 h-8 text-white" aria-hidden="true" />
                      </div>
                    </div>
                  ) : (
                    <img
                      src={msg.mediaAttachment.url}
                      alt="Foto adjunta"
                      className="w-full max-h-56 object-cover group-hover:scale-105 transition-transform"
                      loading="lazy"
                      decoding="async"
                    />
                  )}

                  {!isMe && msg.mediaAttachment.url && (
                    <BrutalistButton
                      type="button"
                      variant="ghost"
                      size="xs"
                      onClick={(e) => {
                        e.stopPropagation();
                        onArchivePhoto(msg.mediaAttachment!.url, msg.id);
                        audioEngine.playPulse();
                      }}
                      className="absolute top-2 left-2 px-2.5 py-1 rounded-lg bg-black/80 hover:bg-black text-white text-[11px] font-sans font-semibold gap-1.5 shadow-md z-10 h-auto"
                      title={
                        t.diary?.archivePhotosFromChat || "Archivar en Ficha"
                      }
                      aria-label={
                        t.diary?.archivePhotosFromChat || "Archivar en Ficha"
                      }
                    >
                      <Lock className="w-3 h-3 text-electricViolet-glow" aria-hidden="true" />
                      <span
                        className={
                          archivedMediaIds[msg.id]
                            ? "text-emerald-300"
                            : "text-white"
                        }
                      >
                        {archivedMediaIds[msg.id]
                          ? pickLang(language, "Archivada", "Archived", "Arquivada")
                          : t.diary?.archivePhotosFromChat ||
                            pickLang(
                              language,
                              "Archivar en Ficha",
                              "Archive in Diary",
                              "Arquivar na Ficha"
                            )}
                      </span>
                    </BrutalistButton>
                  )}

                  {msg.mediaAttachment.mode === "timed_expiry" && msg.mediaAttachment.expiresAt && (
                    <TacticalBadge
                      variant="amber"
                      size="xs"
                      icon={<Clock className="w-3 h-3" />}
                      className="absolute top-2 right-2 pointer-events-none !bg-black/80 !text-amber-300"
                    >
                      {(() => {
                        const minsLeft = Math.max(
                          1,
                          Math.ceil(
                            (Date.parse(msg.mediaAttachment.expiresAt) - Date.now()) /
                              60000
                          )
                        );
                        return pickLang(
                          language,
                          `Expira en ${minsLeft}m`,
                          `Expires in ${minsLeft}m`,
                          `Expira em ${minsLeft}m`
                        );
                      })()}
                    </TacticalBadge>
                  )}

                  <div className="absolute bottom-2 right-2 p-1.5 rounded-lg bg-black/75 text-white">
                    <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </div>
                </div>
              )}
            </div>
          )
          : null}

        {msg.text && isEphemeralText && !isMe && !isEphemeralRevealed ? (
          <BrutalistButton
            type="button"
            variant="ghost"
            size="sm"
            data-testid={`reveal-ephemeral-btn-${msg.id}`}
            onClick={() => {
              audioEngine.playVaultUnlock();
              setIsEphemeralRevealed(true);
            }}
            className="w-full justify-start !px-2.5 !py-2 rounded-xl bg-bloodNeon/12 hover:bg-bloodNeon/20 text-glass-primary text-xs font-sans font-semibold gap-2"
          >
            <Eye className="w-4 h-4 text-bloodNeon shrink-0" aria-hidden="true" />
            <span className="text-left">
              {pickLang(
                language,
                `Tocá para ver (${totalBurnSeconds}s)`,
                `Tap to reveal (${totalBurnSeconds}s)`,
                `Toque para ver (${totalBurnSeconds}s)`
              )}
            </span>
          </BrutalistButton>
        ) : (
          msg.text && (
            <p className="leading-relaxed whitespace-pre-wrap break-words">
              {msg.text}
            </p>
          )
        )}

        {isEphemeralText && !isMe && isEphemeralRevealed && (
          <div className="mt-2 space-y-2">
            <div className="w-full h-1 rounded-full bg-bloodNeon/15 overflow-hidden">
              <div
                className="h-full bg-bloodNeon transition-all duration-1000 ease-linear"
                style={{ width: `${(burnSecondsLeft / totalBurnSeconds) * 100}%` }}
              />
            </div>
            <div className="flex justify-end">
              <BrutalistButton
                variant="danger"
                size="sm"
                onClick={triggerBurnOnce}
                soundEffect="none"
                className="!py-1 !px-3 !text-xs !rounded-full"
              >
                <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.chat.destroyNow || "Borrar ya"}</span>
              </BrutalistButton>
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-1.5 mt-1 px-1">
        {msg.isFailed ? (
          <BrutalistButton
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => {
              audioEngine.playSubBass(60, 0.1);
              onRetryMessage?.(msg.id);
            }}
            className="flex items-center gap-1 text-[11px] font-sans text-bloodNeon hover:text-white font-semibold bg-bloodNeon/15 hover:bg-bloodNeon/30 px-2.5 py-0.5 rounded-full h-auto"
            title={pickLang(
              language,
              "Error de conexión. Tocá para reintentar",
              "Connection error. Tap to retry",
              "Erro de conexão. Toque para tentar de novo"
            )}
            aria-label={pickLang(
              language,
              "Error de conexión. Tocá para reintentar",
              "Connection error. Tap to retry",
              "Erro de conexão. Toque para tentar de novo"
            )}
          >
            <RefreshCw className="w-3 h-3" aria-hidden="true" />
            <span>
              {pickLang(
                language,
                "Error · Reintentar",
                "Failed · Retry",
                "Erro · Tentar de novo"
              )}
            </span>
          </BrutalistButton>
        ) : (
          <>
            <span className="text-[11px] text-glass-muted font-sans tabular-nums">
              {formatChatMessageDateTime(msg.timestamp, msg.createdAt, language)}
            </span>
            {isMe && (
              <span
                className={
                  isUnlimited && msg.isRead
                    ? "text-[var(--vessel-accent-ink)]"
                    : "text-glass-muted"
                }
                aria-label={
                  isUnlimited && msg.isRead
                    ? pickLang(language, "Leído", "Read", "Lida")
                    : pickLang(language, "Enviado", "Sent", "Enviada")
                }
                title={
                  isUnlimited && msg.isRead
                    ? pickLang(language, "Leído", "Read", "Lida")
                    : pickLang(language, "Enviado", "Sent", "Enviada")
                }
              >
                {isUnlimited && msg.isRead ? (
                  <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </span>
            )}
            {isMe &&
              isUnlimited &&
              onUnsendMessage &&
              !msg.isPactCard &&
              !msg.isTestimonialPrompt &&
              canUnsendMessage(msg.createdAt, true) && (
                <button
                  type="button"
                  onClick={() => onUnsendMessage(msg.id)}
                  aria-label={pickLang(
                    language,
                    "Anular envío para ambos",
                    "Unsend for both",
                    "Cancelar envio para ambos"
                  )}
                  title={pickLang(
                    language,
                    "Anular envío (15 min)",
                    "Unsend message (15m)",
                    "Apagar para ambos (15m)"
                  )}
                  className="inline-flex items-center gap-0.5 text-[10px] font-sans text-glass-muted hover:text-bloodNeon transition-colors cursor-pointer bg-transparent border-0 px-1 py-0.5 rounded"
                >
                  <Undo2 className="w-3 h-3" aria-hidden="true" />
                  <span>{pickLang(language, "Anular", "Unsend", "Anular")}</span>
                </button>
              )}
          </>
        )}
      </div>
    </div>
  );
};

export const ChatMessageItem = React.memo(
  ChatMessageItemComponent,
  (prev, next) => {
    return (
      prev.msg === next.msg &&
      prev.language === next.language &&
      prev.profile.id === next.profile.id &&
      prev.activePact === next.activePact &&
      prev.pactsById?.[prev.msg.pactId || ""] === next.pactsById?.[next.msg.pactId || ""] &&
      prev.currentUserId === next.currentUserId &&
      Boolean(prev.isUnlimited) === Boolean(next.isUnlimited) &&
      Boolean(prev.revealedBlurredMediaIds?.[prev.msg.id]) ===
        Boolean(next.revealedBlurredMediaIds?.[next.msg.id]) &&
      Boolean(prev.archivedMediaIds?.[prev.msg.id]) ===
        Boolean(next.archivedMediaIds?.[next.msg.id])
    );
  }
);
