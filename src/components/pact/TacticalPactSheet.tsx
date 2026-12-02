"use client";

import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldCheck,
  Clock,
  Home,
  Lock,
  MapPin,
  Zap,
  Moon,
  Users,
  Send,
  CheckCircle2,
} from "lucide-react";
import { ExitProtocol } from "@/types/vessel";
import {
  usePact,
  useAuth,
  useSettings,
  useRadarMatrix,
} from "@/context/VesselContext";
import { pickLang } from "@/lib/i18n/localize";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  StealthButton,
  StealthBadge,
  StealthCard,
  StealthChoiceChip,
  StealthInput,
  SubrouteGlassHeader,
  GlassEffectContainer,
  VESSEL_TOKENS,
} from "@/components/ui";
import { lockBodyScroll, unlockBodyScroll } from "@/components/ui";

export type PactSnapHeight = "peek" | "half" | "full";

export interface TacticalPactSheetProps {
  embedded?: boolean;
  onClose?: () => void;
  partnerId?: string;
  chatId?: string;
}

type WhenPreset = "now" | "in_1h" | "tonight" | "custom";

export const TacticalPactSheet: React.FC<TacticalPactSheetProps> = ({
  embedded = false,
  onClose,
  partnerId: propPartnerId,
  chatId: propChatId,
}) => {
  const {
    isPactSheetOpen,
    closePactSheet,
    pactSheetChatId,
    pactSheetPartnerId,
    getPactByChatId,
    proposePact,
    cancelPact,
  } = usePact();

  const effectiveChatId = propChatId || pactSheetChatId;
  const effectivePartnerId = propPartnerId || pactSheetPartnerId;

  const { currentUserUid } = useAuth();
  const { language } = useSettings();
  const { profiles } = useRadarMatrix();

  const currentUserId = currentUserUid || "my_profile_user";
  const partnerProfile = profiles.find((p) => p.id === effectivePartnerId);
  const partnerName = partnerProfile?.codename || pickLang(language, "tu contacto", "your match", "seu contato");

  const existingPact = effectivePartnerId
    ? getPactByChatId(effectivePartnerId)
    : effectiveChatId
    ? getPactByChatId(effectiveChatId)
    : undefined;

  const isActiveExisting = Boolean(
    existingPact &&
      existingPact.status !== "completed" &&
      existingPact.status !== "cancelled" &&
      existingPact.status !== "expired"
  );

  const pactBodyScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isPactSheetOpen && !embedded) return;
    pactBodyScrollRef.current?.scrollTo({ top: 0 });
    if (!embedded) lockBodyScroll();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        if (onClose) onClose();
        else closePactSheet();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      if (!embedded) unlockBodyScroll();
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isPactSheetOpen, closePactSheet, embedded, onClose]);

  const [whenPreset, setWhenPreset] = useState<WhenPreset>("now");
  const [customTime, setCustomTime] = useState<string>("22:00");
  const [placeChoice, setPlaceChoice] = useState<"host_me" | "host_partner" | "neutral">("host_me");
  const [publicZone, setPublicZone] = useState<string>("");
  const [privateAddress, setPrivateAddress] = useState<string>("");
  const [exitProtocol, setExitProtocol] = useState<ExitProtocol>("fast_encounter");

  useEffect(() => {
    if (isActiveExisting && existingPact) {
      setExitProtocol(existingPact.exitProtocol || "fast_encounter");
      const inferredPlace =
        existingPact.placeType ||
        (existingPact.hostLocation?.hostUserId === currentUserId
          ? "host_me"
          : existingPact.hostLocation?.type === "hotel_neutral"
          ? "neutral"
          : "host_partner");
      setPlaceChoice(inferredPlace);

      const zone = existingPact.publicZone ?? existingPact.hostLocation?.addressPhase1 ?? "";
      setPublicZone(zone === "Esquina pública de aproximación" ? "" : zone);

      const addr = existingPact.privateAddress ?? existingPact.hostLocation?.addressPhase2 ?? "";
      setPrivateAddress(addr === "Piso, Depto & Timbre" ? "" : addr);
    }
  }, [isActiveExisting, existingPact, currentUserId]);

  if (!isPactSheetOpen && !embedded) return null;

  const whenOptions: { id: WhenPreset; label: string }[] = [
    { id: "now", label: pickLang(language, "Ahora", "Now", "Agora") },
    { id: "in_1h", label: pickLang(language, "En 1 hora", "In 1 hour", "Em 1 hora") },
    { id: "tonight", label: pickLang(language, "Hoy a la noche", "Tonight", "Hoje à noite") },
    { id: "custom", label: pickLang(language, "Elegir hora", "Pick time", "Escolher hora") },
  ];

  const resolvedWhenLabel = (() => {
    switch (whenPreset) {
      case "now":
        return pickLang(language, "Ahora", "Now", "Agora");
      case "in_1h":
        return pickLang(language, "En 1 hora", "In 1 hour", "Em 1 hora");
      case "tonight":
        return pickLang(language, "Hoy a la noche", "Tonight", "Hoje à noite");
      case "custom":
        return `${pickLang(language, "Hoy", "Today", "Hoje")} ${customTime} hs`;
    }
  })();

  const exitProtocolOptions: {
    id: ExitProtocol;
    label: string;
    desc: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: "fast_encounter",
      label: pickLang(language, "Directo", "Direct", "Direto"),
      desc: pickLang(language, "Sin sobremesa.", "Prompt & direct.", "Sem enrolação."),
      icon: <Zap className="w-4 h-4 text-[var(--vessel-accent-ink)]" aria-hidden="true" />,
    },
    {
      id: "chill_cuddle",
      label: pickLang(language, "Tranquilo / charla", "Chill & chat", "De boa / papo"),
      desc: pickLang(language, "Ducha y relax.", "Shower & relax.", "Banho e papo."),
      icon: <Users className="w-4 h-4 text-[var(--vessel-accent-ink)]" aria-hidden="true" />,
    },
    {
      id: "sleepover",
      label: pickLang(language, "Pasar la noche", "Sleepover", "Passar a noite"),
      desc: pickLang(language, "Si fluye química.", "If chemistry flows.", "Se rolar química."),
      icon: <Moon className="w-4 h-4 text-[var(--vessel-accent-ink)]" aria-hidden="true" />,
    },
  ];

  const handlePropose = (e: React.FormEvent) => {
    e.preventDefault();
    if (!effectivePartnerId && !effectiveChatId) return;

    const partnerId = effectivePartnerId || effectiveChatId || "";
    const chatId = effectiveChatId || partnerId;
    const now = Date.now();
    const cleanZone =
      publicZone.trim() ||
      (placeChoice === "host_me"
        ? pickLang(language, "Mi zona", "My area", "Minha região")
        : placeChoice === "host_partner"
        ? pickLang(language, `Zona de ${partnerName}`, `${partnerName}'s area`, `Região de ${partnerName}`)
        : pickLang(language, "Punto neutral", "Neutral spot", "Ponto neutro"));

    proposePact({
      chatId,
      partnerId,
      whenLabel: resolvedWhenLabel,
      placeType: placeChoice,
      publicZone: cleanZone,
      privateAddress: placeChoice === "host_me" ? privateAddress.trim() : "",
      exitProtocol,
      hostLocation: {
        hostUserId: placeChoice === "host_me" ? currentUserId : partnerId,
        amenities: [],
        type: placeChoice === "neutral" ? "hotel_neutral" : "private_space",
        addressPhase1: cleanZone,
        addressPhase2: placeChoice === "host_me" ? privateAddress.trim() : "",
      },
      timeWindow: {
        start: now,
        end: now + 2 * 60 * 60 * 1000,
      },
    });

    if (onClose) onClose();
    else closePactSheet();
  };

  const isConfirmed =
    isActiveExisting &&
    (existingPact?.status === "confirmed" ||
      existingPact?.status === "accepted" ||
      existingPact?.status === "in_progress");

  const renderPactContent = () => (
    <GlassEffectContainer
      namespace="tactical-pact-sheet"
      className="flex flex-col flex-1 min-h-0 h-full w-full overflow-hidden"
    >
      <div
        data-testid="pact-sheet-drag-handle"
        className="sr-only"
        aria-hidden="true"
      />

      <SubrouteGlassHeader
        floatingDesktop={false}
        sticky={false}
        hideDesktopBack={embedded}
        enableEscapeClose={false}
        onBack={onClose || closePactSheet}
        backLabel={pickLang(language, "Volver", "Back", "Voltar")}
        backAriaLabel={
          embedded
            ? pickLang(language, "Volver al chat", "Back to chat", "Voltar ao chat")
            : pickLang(language, "Cerrar Pacto", "Close Pact", "Fechar Pacto")
        }
        closeAriaLabel={pickLang(language, "Cerrar Pacto", "Close Pact", "Fechar Pacto")}
        icon={
          <ShieldCheck
            className="w-4 h-4 text-[var(--vessel-accent-ink)] shrink-0"
            aria-hidden="true"
          />
        }
        title={
          <span className="inline-flex items-center gap-2 flex-wrap">
            <span>
              {pickLang(language, "Pactar Encuentro", "Plan Meetup", "Combinar Encontro")}
            </span>
            <StealthBadge variant={isConfirmed ? "emerald" : "violet"} size="xs">
              {isConfirmed
                ? pickLang(language, "CONFIRMADO", "CONFIRMED", "CONFIRMADO")
                : pickLang(language, "EXPRESS", "EXPRESS", "EXPRESS")}
            </StealthBadge>
          </span>
        }
        subtitle={pickLang(
          language,
          `Propuesta directa en el chat con ${partnerName}`,
          `Direct in-chat proposal with ${partnerName}`,
          `Proposta direta no chat com ${partnerName}`
        )}
      />

      <form
        id="pact-express-form"
        onSubmit={handlePropose}
        className="flex flex-col flex-1 min-h-0 overflow-hidden"
      >
        <div
          ref={pactBodyScrollRef}
          className="p-4 sm:p-6 pb-8 space-y-5 overflow-y-auto overscroll-contain flex-1 min-h-0 touch-pan-y custom-scrollbar text-xs select-none"
        >
          {/* BLOQUE 1: ¿CUÁNDO? */}
          <section className="space-y-2.5">
            <div className="flex items-center gap-1.5 font-sans text-xs font-bold text-glass-primary">
              <Clock className="w-4 h-4 text-[var(--vessel-accent-ink)] shrink-0" aria-hidden="true" />
              <span>{pickLang(language, "1. ¿Cuándo?", "1. When?", "1. Quando?")}</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {whenOptions.map((opt) => (
                <StealthChoiceChip
                  key={opt.id}
                  selected={whenPreset === opt.id}
                  variant="violet"
                  activeStyle="tinted"
                  size="sm"
                  soundEffect="none"
                  label={opt.label}
                  onClick={() => {
                    audioEngine.playPulse();
                    setWhenPreset(opt.id);
                  }}
                  className="w-full rounded-[14px]"
                />
              ))}
            </div>

            {whenPreset === "custom" && (
              <StealthInput
                type="time"
                value={customTime}
                onChange={(e) => setCustomTime(e.target.value)}
                label={pickLang(language, "Horario aproximado", "Approximate time", "Horário aproximado")}
              />
            )}
          </section>

          {/* BLOQUE 2: ¿DÓNDE? */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 font-sans text-xs font-bold text-glass-primary">
                <Home className="w-4 h-4 text-[var(--vessel-accent-ink)] shrink-0" aria-hidden="true" />
                <span>{pickLang(language, "2. ¿Dónde?", "2. Where?", "2. Onde?")}</span>
              </div>
              <StealthBadge variant="neutral" size="xs">
                {pickLang(language, "Privacidad por pasos", "Step-by-step privacy", "Privacidade por etapas")}
              </StealthBadge>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[
                { id: "host_me" as const, label: pickLang(language, "Mi lugar", "My place", "Meu local") },
                {
                  id: "host_partner" as const,
                  label: pickLang(
                    language,
                    `De ${partnerName.slice(0, 10)}`,
                    `${partnerName.slice(0, 10)}'s`,
                    `De ${partnerName.slice(0, 10)}`
                  ),
                },
                {
                  id: "neutral" as const,
                  label: pickLang(language, "Punto neutral", "Neutral", "Ponto neutro"),
                },
              ].map((choice) => (
                <StealthChoiceChip
                  key={choice.id}
                  selected={placeChoice === choice.id}
                  variant="violet"
                  activeStyle="tinted"
                  size="sm"
                  soundEffect="none"
                  label={choice.label}
                  onClick={() => {
                    audioEngine.playPulse();
                    setPlaceChoice(choice.id);
                  }}
                  className="w-full rounded-[14px]"
                />
              ))}
            </div>

            <StealthInput
              type="text"
              value={publicZone}
              onChange={(e) => setPublicZone(e.target.value)}
              label={pickLang(language, "Zona o esquina de referencia", "Area or cross-street", "Região ou esquina")}
              placeholder={pickLang(
                language,
                "Ej: Palermo · Av. Santa Fe y Scalabrini",
                "e.g. Palermo · Main St & 5th",
                "Ex: Augusta com Paulista"
              )}
            />

            {placeChoice === "host_me" && (
              <StealthCard tone="glass" padding="sm" radius="md" elevated={false} className="space-y-2">
                <div className="flex items-center gap-1.5 text-[11px] font-sans font-semibold text-glass-secondary">
                  <Lock className="w-3.5 h-3.5 text-[var(--vessel-sage-ink)] shrink-0" aria-hidden="true" />
                  <span>
                    {pickLang(
                      language,
                      "Dirección exacta / timbre (opcional · queda oculta hasta que la liberes)",
                      "Exact address / buzzer (optional · hidden until you reveal it)",
                      "Endereço exato / interfone (opcional · oculto até você liberar)"
                    )}
                  </span>
                </div>
                <StealthInput
                  type="text"
                  value={privateAddress}
                  onChange={(e) => setPrivateAddress(e.target.value)}
                  placeholder={pickLang(
                    language,
                    "Ej: Piso 4 Depto B, timbre 4B",
                    "e.g. Floor 4 Apt B, buzzer 4B",
                    "Ex: Apto 42, interfone 42"
                  )}
                  aria-label={pickLang(
                    language,
                    "Dirección exacta opcional",
                    "Optional exact address",
                    "Endereço exato opcional"
                  )}
                />
              </StealthCard>
            )}
          </section>

          {/* BLOQUE 3: ONDA / DESPEDIDA */}
          <section className="space-y-2.5">
            <div className="flex items-center gap-1.5 font-sans text-xs font-bold text-glass-primary">
              <MapPin className="w-4 h-4 text-[var(--vessel-accent-ink)] shrink-0" aria-hidden="true" />
              <span>{pickLang(language, "3. Onda del encuentro", "3. Meetup vibe", "3. Clima do encontro")}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {exitProtocolOptions.map((opt) => {
                const isSelected = exitProtocol === opt.id;
                return (
                  <StealthCard
                    key={opt.id}
                    as="button"
                    type="button"
                    tone={isSelected ? "violet" : "glass"}
                    padding="sm"
                    radius="md"
                    elevated={false}
                    soundEffect="none"
                    onClick={() => {
                      audioEngine.playPulse();
                      setExitProtocol(opt.id);
                    }}
                    className="flex flex-col justify-between gap-1 text-left"
                  >
                    <div className="flex items-center justify-between w-full mb-0.5">
                      {opt.icon}
                      <CheckCircle2
                        className={`w-3.5 h-3.5 ${
                          isSelected ? "text-[var(--vessel-accent-ink)]" : "text-glass-muted opacity-30"
                        }`}
                        aria-hidden="true"
                      />
                    </div>
                    <span className="font-sans text-xs font-semibold text-glass-primary block">
                      {opt.label}
                    </span>
                    <p className="text-[11px] text-glass-muted font-sans leading-snug">
                      {opt.desc}
                    </p>
                  </StealthCard>
                );
              })}
            </div>
          </section>
        </div>

        {/* FOOTER CTA */}
        <div className="p-3.5 sm:p-4 pb-[calc(1rem+env(safe-area-inset-bottom,8px))] border-0 liquid-glass-sticky-bar shrink-0 space-y-2">
          <div className="flex items-center gap-2">
            {isActiveExisting && existingPact && (
              <StealthButton
                type="button"
                variant="outline"
                size="lg"
                onClick={() => {
                  cancelPact(existingPact.id);
                  if (onClose) onClose();
                  else closePactSheet();
                }}
                className="text-xs text-glass-secondary hover:text-bloodNeon"
              >
                {pickLang(language, "Cancelar pacto", "Cancel pact", "Cancelar pacto")}
              </StealthButton>
            )}
            <StealthButton
              type="submit"
              variant="primary"
              size="lg"
              data-testid="propose-pact-submit-btn"
              className="flex-1 gap-2 shadow-violet-soft"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              <span>
                {isActiveExisting
                  ? pickLang(language, "Enviar actualización al chat", "Send update to chat", "Enviar atualização no chat")
                  : pickLang(language, "Proponer encuentro", "Propose meetup", "Propor encontro")}
              </span>
            </StealthButton>
          </div>
          <p className="text-[11px] text-center font-sans text-glass-muted">
            {pickLang(
              language,
              `${partnerName} recibe la propuesta en el chat y acepta en 1 toque. Al verse, se habilitan los testimonios.`,
              `${partnerName} gets the proposal in chat and confirms in 1 tap. Completing it unlocks testimonials.`,
              `${partnerName} recebe a proposta no chat e confirma em 1 toque. Ao concluir, libera depoimentos.`
            )}
          </p>
        </div>
      </form>
    </GlassEffectContainer>
  );

  if (embedded) {
    return (
      <div
        data-testid="tactical-pact-sheet"
        className="w-full flex-1 min-h-0 h-full flex flex-col bg-transparent text-glass-primary select-none overflow-hidden"
      >
        {renderPactContent()}
      </div>
    );
  }

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      <div
        data-testid="tactical-pact-sheet"
        role="dialog"
        aria-modal="true"
        aria-label={pickLang(language, "Pactar Encuentro", "Plan Meetup", "Combinar Encontro")}
        style={{ zIndex: 10000 }}
        className="fixed inset-0 w-full h-[100dvh] min-h-[100dvh] max-h-[100dvh] flex flex-col items-center bg-glass-canvas text-glass-primary select-none overflow-hidden overscroll-none"
      >
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 30 }}
          transition={VESSEL_TOKENS.motion.sheetLiquidSpring}
          className="tactical-pact-sheet-container relative w-full max-w-4xl lg:max-w-5xl xl:max-w-6xl h-[100dvh] min-h-0 max-h-[100dvh] flex flex-col overflow-hidden transition-colors duration-300"
        >
          {renderPactContent()}
        </motion.div>
      </div>
    </AnimatePresence>,
    document.body
  );
};
