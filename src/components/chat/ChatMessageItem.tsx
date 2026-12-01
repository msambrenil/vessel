"use client";

import React from "react";
import {
  Flame,
  Zap,
  Calendar,
  Clock,
  Navigation,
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
  Moon,
  X,
  Check,
  CheckCheck,
} from "lucide-react";
import {
  ChatMessage,
  ChatMediaAttachment,
  VesselProfile,
  RendezvousPin,
  SupportedLanguage,
} from "@/types/vessel";
import { pickLang } from "@/lib/i18n/localize";
import type { TranslationType } from "@/lib/i18n/types";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { formatDiaryDateDisplay } from "@/lib/calendar/dateLocale";
import { PreFlightCard } from "./PreFlightCard";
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
  activeRendezvous: RendezvousPin | null;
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
  onUpdateEncounterTicketStatus: (
    ticketId: string,
    status: "confirmed" | "declined"
  ) => void;
  onConfirmH2Ticket: (ticketId: string, isMe: boolean) => void;
  onOpenRendezvousSheet: () => void;
  onCancelRendezvousPin: (profileId: string) => void;
  onUnlockPhase2Waypoint: (waypointId: string) => void;
  onRetryMessage?: (msgId: string) => void;
}

const ChatMessageItemComponent: React.FC<ChatMessageItemProps> = ({
  msg,
  profile,
  language,
  t,
  activeRendezvous,
  revealedBlurredMediaIds,
  archivedMediaIds,
  onBurn,
  onRevealBlurredMedia,
  onOpenViewerMedia,
  onArchivePhoto,
  onRevokeAlbumAccess,
  onUnrevokeAlbumAccess,
  onUpdateEncounterTicketStatus,
  onConfirmH2Ticket,
  onOpenRendezvousSheet,
  onCancelRendezvousPin,
  onUnlockPhase2Waypoint,
  onRetryMessage,
}) => {
  const isMe = msg.senderId === "me";
  const isSystem = msg.senderId === "system";
  const [isHoldingBlurredMedia, setIsHoldingBlurredMedia] =
    React.useState(false);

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

  /* 1. ENCOUNTER TICKET CARD */
  if (msg.isEncounterTicket && msg.encounterTicketData) {
    const ticket = msg.encounterTicketData;
    const isConfirmed = ticket.status === "confirmed";
    const isDeclined =
      ticket.status === "declined" || ticket.status === "cancelled";
    const formattedDate = formatDiaryDateDisplay(ticket.scheduledDate, language);
    const myH2Confirmed = ticket.h2ConfirmedByUser;
    const theirH2Confirmed = ticket.h2ConfirmedByPartner;
    const ExitIcon =
      ticket.exitProtocol === "fast_encounter"
        ? Clock
        : ticket.exitProtocol === "sleepover"
        ? Moon
        : HeartHandshake;

    return (
      <div className="w-full my-3">
        <StealthCard
          tone="card"
          padding="md"
          radius="lg"
          className={`space-y-3 relative overflow-hidden ${
            isConfirmed
              ? "shadow-violet-soft"
              : isDeclined
              ? "opacity-65"
              : "ring-1 ring-inset ring-amber-500/35"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-sans font-bold text-xs text-glass-primary">
              <Calendar
                className="w-4 h-4 text-[var(--vessel-accent-ink)] shrink-0"
                aria-hidden="true"
              />
              <span>
                {t.diary?.encounterTicketTitle ||
                  pickLang(
                    language,
                    "Ticket de Encuentro",
                    "Encounter Ticket",
                    "Bilhete de Encontro"
                  )}
              </span>
            </div>
            <TacticalBadge
              variant={isConfirmed ? "emerald" : isDeclined ? "neutral" : "amber"}
              size="xs"
              pulse={!isConfirmed && !isDeclined}
            >
              {isConfirmed
                ? t.diary?.encounterTicketAccepted ||
                  pickLang(language, "Confirmada", "Confirmed", "Confirmado")
                : isDeclined
                ? t.diary?.encounterTicketDeclined ||
                  pickLang(language, "Cancelada", "Declined", "Cancelado")
                : pickLang(language, "Pendiente", "Pending", "Pendente")}
            </TacticalBadge>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs font-sans">
            <div className="p-2.5 rounded-xl satin-well-input space-y-0.5">
              <span className="text-[11px] text-glass-muted block">
                {pickLang(language, "Fecha & hora", "Date & time", "Data e hora")}
              </span>
              <span className="font-semibold text-glass-primary tabular-nums inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-glass-muted shrink-0" aria-hidden="true" />
                <span>
                  {formattedDate} · {ticket.scheduledTime} hs
                </span>
              </span>
            </div>
            <div className="p-2.5 rounded-xl satin-well-input space-y-0.5">
              <span className="text-[11px] text-glass-muted block">
                {pickLang(language, "Lugar", "Location", "Local")}
              </span>
              <span className="font-semibold text-[var(--vessel-accent-ink)] truncate flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{ticket.locationName}</span>
              </span>
            </div>
          </div>

          {ticket.exitProtocol && (
            <div className="text-xs font-sans text-glass-secondary flex items-center gap-1.5">
              <ExitIcon className="w-3.5 h-3.5 text-glass-muted shrink-0" aria-hidden="true" />
              <span className="text-glass-muted">
                {pickLang(language, "Salida:", "Exit:", "Saída:")}
              </span>
              <span className="font-semibold text-glass-primary">
                {ticket.exitProtocol === "fast_encounter"
                  ? pickLang(
                      language,
                      "Puntual (sin sobremesa)",
                      "Fast encounter",
                      "Rápido e pontual"
                    )
                  : ticket.exitProtocol === "chill_cuddle"
                  ? pickLang(
                      language,
                      "Mimos (ducha y charla)",
                      "Shower & cuddle",
                      "Ducha e chamego"
                    )
                  : pickLang(
                      language,
                      "Pasar la noche",
                      "Sleepover",
                      "Passar a noite"
                    )}
              </span>
            </div>
          )}

          {ticket.notes && (
            <p className="text-xs font-sans text-glass-secondary pl-2.5 border-l-2 border-electricViolet/60 leading-relaxed">
              {ticket.notes}
            </p>
          )}

          {ticket.status === "proposed" && !isMe && (
            <div className="grid grid-cols-2 gap-2 pt-1">
              <BrutalistButton
                variant="primary"
                size="sm"
                soundEffect="none"
                onClick={() => {
                  audioEngine.playSubBass(70);
                  onUpdateEncounterTicketStatus(ticket.id, "confirmed");
                }}
                className="w-full text-xs"
              >
                {t.diary?.encounterTicketAccept ||
                  pickLang(language, "Aceptar Cita", "Accept Date", "Aceitar")}
              </BrutalistButton>
              <BrutalistButton
                variant="secondary"
                size="sm"
                soundEffect="pulse"
                onClick={() =>
                  onUpdateEncounterTicketStatus(ticket.id, "declined")
                }
                className="w-full text-xs"
              >
                {t.diary?.encounterTicketDecline ||
                  pickLang(language, "Declinar", "Decline", "Recusar")}
              </BrutalistButton>
            </div>
          )}

          {ticket.status === "proposed" && isMe && (
            <div className="flex items-center justify-between gap-2 pt-1">
              <BrutalistButton
                variant="secondary"
                size="compact"
                soundEffect="pulse"
                onClick={onOpenRendezvousSheet}
                className="flex-1 text-xs"
              >
                {pickLang(
                  language,
                  "Reprogramar hora",
                  "Reschedule",
                  "Remarcar horário"
                )}
              </BrutalistButton>
              <BrutalistButton
                variant="danger"
                size="compact"
                soundEffect="pulse"
                onClick={() =>
                  onUpdateEncounterTicketStatus(ticket.id, "declined")
                }
                className="text-xs"
              >
                {pickLang(
                  language,
                  "Cancelar propuesta",
                  "Cancel",
                  "Cancelar convite"
                )}
              </BrutalistButton>
            </div>
          )}

          {isConfirmed && (
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between text-[11px] font-sans px-1">
                <span
                  className={
                    myH2Confirmed
                      ? "text-[var(--vessel-sage-ink)] font-semibold"
                      : "text-glass-muted"
                  }
                >
                  {pickLang(language, "Vos:", "You:", "Você:")}{" "}
                  {myH2Confirmed
                    ? pickLang(language, "Confirmado", "Confirmed", "Confirmado")
                    : pickLang(language, "Pendiente", "Pending", "Pendente")}
                </span>
                <span
                  className={
                    theirH2Confirmed
                      ? "text-[var(--vessel-sage-ink)] font-semibold"
                      : "text-glass-muted"
                  }
                >
                  {profile.codename}:{" "}
                  {theirH2Confirmed
                    ? pickLang(language, "Confirmado", "Confirmed", "Confirmado")
                    : pickLang(language, "Pendiente", "Pending", "Pendente")}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <BrutalistButton
                  variant="mint"
                  size="sm"
                  soundEffect="none"
                  onClick={() => {
                    audioEngine.playSuccess();
                    onConfirmH2Ticket(ticket.id, isMe);
                  }}
                  disabled={Boolean(myH2Confirmed)}
                  className="flex-1 text-xs gap-1.5"
                >
                  <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {myH2Confirmed
                      ? pickLang(
                          language,
                          "Asistencia confirmada",
                          "Arrival confirmed",
                          "Presença confirmada"
                        )
                      : pickLang(
                          language,
                          "Confirmar que voy (H-2)",
                          "Confirm arrival (H-2)",
                          "Confirmar que eu vou (H-2)"
                        )}
                  </span>
                </BrutalistButton>

                <BrutalistButton
                  variant="outline"
                  size="sm"
                  soundEffect="pulse"
                  onClick={() =>
                    onUpdateEncounterTicketStatus(ticket.id, "declined")
                  }
                  className="text-xs hover:text-bloodNeon"
                  title={pickLang(
                    language,
                    "Cancelar cita",
                    "Cancel date",
                    "Cancelar encontro"
                  )}
                >
                  {pickLang(language, "Cancelar", "Cancel", "Cancelar")}
                </BrutalistButton>
              </div>
            </div>
          )}
        </StealthCard>
      </div>
    );
  }

  /* 2. PRE-FLIGHT CHECKLIST CARD */
  if (msg.isPreFlightChecklist && msg.preFlightData) {
    return (
      <div
        className={`w-full my-3 flex ${isMe ? "justify-end" : "justify-start"}`}
      >
        <PreFlightCard data={msg.preFlightData} isCurrentUser={isMe} />
      </div>
    );
  }

  /* 3. RENDEZVOUS PIN CARD */
  if (msg.isRendezvousPin && msg.rendezvousData) {
    const isCancelled =
      msg.isCancelledRendezvous ||
      !activeRendezvous ||
      activeRendezvous.id !== msg.rendezvousData.id;

    return (
      <div className="w-full my-3">
        <StealthCard
          tone="card"
          padding="md"
          radius="lg"
          className={`space-y-2.5 relative overflow-hidden ${
            isCancelled ? "opacity-70" : "ring-1 ring-inset ring-bloodNeon/35"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div
              className={`flex items-center gap-2 font-sans font-bold text-xs ${
                isCancelled ? "text-glass-muted" : "text-bloodNeon"
              }`}
            >
              <Navigation
                className={`w-4 h-4 ${!isCancelled ? "animate-pulse" : ""}`}
                aria-hidden="true"
              />
              <span>
                {isCancelled
                  ? pickLang(
                      language,
                      "Punto de Encuentro Anulado",
                      "Meeting Point Cancelled",
                      "Ponto de Encontro Cancelado"
                    )
                  : t.chat.rendezvousTitle}
              </span>
            </div>
            <TacticalBadge
              variant={isCancelled ? "neutral" : "blood"}
              size="xs"
              icon={<Clock className="w-3 h-3" />}
            >
              {isCancelled
                ? pickLang(language, "Anulado", "Cancelled", "Cancelado")
                : t.chat.expiresIn15}
            </TacticalBadge>
          </div>

          <p
            className={`text-xs leading-relaxed font-sans ${
              isCancelled ? "text-glass-muted line-through" : "text-glass-primary"
            }`}
          >
            {msg.rendezvousData.instructions}
          </p>

          <div className="flex items-center justify-between gap-2 pt-0.5">
            <span
              className={`text-xs font-sans font-semibold tabular-nums ${
                isCancelled
                  ? "text-glass-muted"
                  : "text-[var(--vessel-accent-ink)]"
              }`}
            >
              {t.chat.estimatedDist}: {msg.rendezvousData.distanceMeters} m
            </span>
            <TacticalBadge variant={isCancelled ? "neutral" : "blood"} size="xs">
              {isCancelled
                ? pickLang(language, "Anulado", "Cancelled", "Cancelado")
                : pickLang(
                    language,
                    "Doble consentimiento",
                    "Double consent",
                    "Consentimento mútuo"
                  )}
            </TacticalBadge>
          </div>

          {!isCancelled && (
            <BrutalistButton
              variant="danger"
              size="sm"
              soundEffect="pulse"
              onClick={() => onCancelRendezvousPin(profile.id)}
              className="w-full mt-1 text-xs"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {pickLang(
                  language,
                  "Anular Punto de Encuentro",
                  "Cancel Meeting Point",
                  "Cancelar Ponto de Encontro"
                )}
              </span>
            </BrutalistButton>
          )}
        </StealthCard>
      </div>
    );
  }

  /* 4. TWO-PHASE SECURE WAYPOINT */
  if (msg.isSecureWaypoint && msg.waypointData) {
    const waypoint = msg.waypointData;
    const isReceiver = !isMe;

    return (
      <div
        className={`flex flex-col ${
          isMe ? "items-end" : "items-start"
        } my-2 w-full`}
      >
        <StealthCard
          tone="card"
          padding="md"
          radius="lg"
          className="w-full max-w-sm space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[var(--vessel-accent-ink)] font-sans font-bold text-xs">
              <MapPin
                className="w-4 h-4 text-electricViolet shrink-0"
                aria-hidden="true"
              />
              <span>
                {pickLang(
                  language,
                  "Punto Seguro · 2 Fases",
                  "Safe Waypoint · 2 Phases",
                  "Ponto Seguro · 2 Fases"
                )}
              </span>
            </div>
            <TacticalBadge
              variant={waypoint.isPhase2Unlocked ? "emerald" : "violet"}
              size="xs"
              icon={
                waypoint.isPhase2Unlocked ? (
                  <Unlock className="w-3 h-3" />
                ) : (
                  <Lock className="w-3 h-3" />
                )
              }
            >
              {waypoint.isPhase2Unlocked
                ? pickLang(
                    language,
                    "Fase 2 liberada",
                    "Phase 2 unlocked",
                    "Fase 2 liberada"
                  )
                : pickLang(
                    language,
                    "Fase 1 activa",
                    "Phase 1 active",
                    "Fase 1 ativa"
                  )}
            </TacticalBadge>
          </div>

          {/* Phase 1 */}
          <div className="p-2.5 rounded-xl satin-well-input space-y-1">
            <div className="text-[11px] font-sans text-[var(--vessel-accent-ink)] font-semibold flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                {pickLang(
                  language,
                  "Fase 1: Esquina pública",
                  "Phase 1: Public corner",
                  "Fase 1: Esquina pública"
                )}
              </span>
            </div>
            <p className="text-xs font-sans text-glass-primary font-semibold">
              {waypoint.phase1PublicCorner}
            </p>
          </div>

          {/* Phase 2 */}
          <div
            className={`p-2.5 rounded-xl transition-all ${
              waypoint.isPhase2Unlocked
                ? "bg-emerald-500/12 space-y-1 text-glass-primary"
                : "satin-well-input text-glass-muted space-y-2"
            }`}
          >
            <div className="text-[11px] font-sans font-semibold flex items-center gap-1.5">
              {waypoint.isPhase2Unlocked ? (
                <>
                  <Unlock
                    className="w-3.5 h-3.5 text-[var(--vessel-sage-ink)]"
                    aria-hidden="true"
                  />
                  <span className="text-[var(--vessel-sage-ink)]">
                    {pickLang(
                      language,
                      "Fase 2: Piso, depto y timbre",
                      "Phase 2: Exact address",
                      "Fase 2: Endereço completo"
                    )}
                  </span>
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5 text-glass-muted" aria-hidden="true" />
                  <span>
                    {pickLang(
                      language,
                      "Fase 2: Domicilio protegido",
                      "Phase 2: Locked address",
                      "Fase 2: Endereço protegido"
                    )}
                  </span>
                </>
              )}
            </div>

            {waypoint.isPhase2Unlocked ? (
              <div className="space-y-1">
                <p className="text-xs font-sans font-bold text-glass-primary">
                  {waypoint.phase2ExactAddress}
                </p>
                {waypoint.phase2AccessNotes && (
                  <p className="text-xs text-glass-secondary font-sans">
                    {pickLang(language, "Nota:", "Note:", "Obs:")} {waypoint.phase2AccessNotes}
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-[11px] text-glass-secondary font-sans leading-snug">
                  {isReceiver
                    ? pickLang(
                        language,
                        "El piso y timbre se desbloquearán cuando confirmes que estás en la esquina o a menos de 100m.",
                        "Floor and intercom unlock once you confirm you are at the corner or within 100m.",
                        "O andar e interfone são liberados assim que você confirmar que chegou na esquina (<100m)."
                      )
                    : pickLang(
                        language,
                        "Tu dirección exacta se revelará automáticamente cuando la otra persona arribe a la esquina (<100m).",
                        "Your exact address will unlock automatically when your match arrives at the corner (<100m).",
                        "Seu endereço exato será liberado automaticamente quando ele chegar na esquina (<100m)."
                      )}
                </p>
                <div className="flex items-start gap-1.5 text-[11px] font-sans text-[var(--vessel-accent-ink)] bg-electricViolet/12 p-2 rounded-lg">
                  <ShieldAlert
                    className="w-3.5 h-3.5 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span className="leading-snug">
                    {pickLang(
                      language,
                      "Protocolo anti-doxxing: El piso y timbre están encriptados. Se liberan recién al llegar al radio <100m.",
                      "Anti-doxxing protocol: Exact floor and buzzer unlock only within <100m or on corner arrival.",
                      "Protocolo anti-doxxing: Andar e interfone criptografados. Só liberam no raio <100m."
                    )}
                  </span>
                </div>
              </div>
            )}
          </div>

          {isReceiver && !waypoint.isPhase2Unlocked && (
            <BrutalistButton
              variant="primary"
              size="default"
              soundEffect="pulse"
              onClick={() => onUnlockPhase2Waypoint(waypoint.id)}
              className="w-full text-xs shadow-violet-soft"
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>
                {pickLang(
                  language,
                  "Ya estoy en la esquina (ver piso)",
                  "I'm at the corner (reveal unit)",
                  "Já tô na esquina (ver apê)"
                )}
              </span>
            </BrutalistButton>
          )}
        </StealthCard>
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
              <span>{t.chat.burnTitle}</span>
            </span>
            <span className="text-[10px] text-glass-secondary">
              {t.chat.burnNotice}
            </span>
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
                  <div className="py-2 px-3 rounded-xl bg-bloodNeon/15 text-white font-sans text-xs flex items-center gap-2">
                    <Flame className="w-4 h-4 text-bloodNeon shrink-0" aria-hidden="true" />
                    <span>{t.chat.viewOnceBurned}</span>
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

                  <div className="absolute bottom-2 right-2 p-1.5 rounded-lg bg-black/75 text-white">
                    <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </div>
                </div>
              )}
            </div>
          )
          : null}

        {msg.text && (
          <p className="leading-relaxed whitespace-pre-wrap break-words">
            {msg.text}
          </p>
        )}

        {msg.isBurnOnView && !msg.isBurned && !isMe && (
          <div className="mt-2.5 pt-1 flex justify-end">
            <BrutalistButton
              variant="danger"
              size="sm"
              onClick={() => onBurn(msg.id)}
              soundEffect="none"
              className="!py-1 !px-3 !text-xs !rounded-full"
            >
              <Flame className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.chat.destroyNow || "Borrar ya"}</span>
            </BrutalistButton>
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
                  msg.isRead
                    ? "text-[var(--vessel-accent-ink)]"
                    : "text-glass-muted"
                }
                aria-label={
                  msg.isRead
                    ? pickLang(language, "Leído", "Read", "Lida")
                    : pickLang(language, "Enviado", "Sent", "Enviada")
                }
                title={
                  msg.isRead
                    ? pickLang(language, "Leído", "Read", "Lida")
                    : pickLang(language, "Enviado", "Sent", "Enviada")
                }
              >
                {msg.isRead ? (
                  <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </span>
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
      Boolean(prev.revealedBlurredMediaIds?.[prev.msg.id]) ===
        Boolean(next.revealedBlurredMediaIds?.[next.msg.id]) &&
      Boolean(prev.archivedMediaIds?.[prev.msg.id]) ===
        Boolean(next.archivedMediaIds?.[next.msg.id]) &&
      prev.activeRendezvous === next.activeRendezvous
    );
  }
);
