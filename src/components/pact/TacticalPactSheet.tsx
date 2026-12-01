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
  Car,
  CheckCircle2,
  Zap,
  Moon,
  Users,
  ChevronLeft,
} from "lucide-react";
import { ExitProtocol, PreFlightProtection } from "@/types/vessel";
import {
  usePact,
  useAuth,
  useSettings,
  useRadarMatrix,
  useLogistics,
  useChat,
  useDiary,
} from "@/context/VesselContext";
import { SwipeToAcceptButton } from "./SwipeToAcceptButton";
import { pickLang } from "@/lib/i18n/translations";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  StealthButton,
  StealthBadge,
  StealthCard,
  StealthChoiceChip,
  StealthInput,
  StealthSelect,
  GlassEffectContainer,
  VESSEL_TOKENS,
  updateInteractiveSpecularPointer,
  lockBodyScroll,
  unlockBodyScroll,
} from "@/components/ui";

export type PactSnapHeight = "peek" | "half" | "full";

export interface TacticalPactSheetProps {
  embedded?: boolean;
  onClose?: () => void;
  partnerId?: string;
  chatId?: string;
}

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
    createOrUpdatePact,
    acceptPact,
  } = usePact();

  const effectiveChatId = propChatId || pactSheetChatId;
  const effectivePartnerId = propPartnerId || pactSheetPartnerId;

  const { currentUserUid } = useAuth();
  const { language } = useSettings();
  const { profiles, getMutualKinkMatches } = useRadarMatrix();
  const { startEnRoute, enRouteState } = useLogistics();
  const { sendRendezvousPin } = useChat();
  const { addDiaryEntry } = useDiary();

  const currentUserId = currentUserUid || "my_profile_user";

  const partnerProfile = profiles.find((p) => p.id === effectivePartnerId);
  const partnerName = partnerProfile?.codename || "Compañero";

  const existingPact = effectiveChatId
    ? getPactByChatId(effectiveChatId)
    : undefined;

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

  const [hostChoice, setHostChoice] = useState<"me" | "partner" | "neutral">(
    existingPact?.hostLocation.hostUserId === currentUserId ? "me" : "partner"
  );
  const [phase1Corner, setPhase1Corner] = useState<string>(
    existingPact?.hostLocation.addressPhase1 ||
      "Esquina pública de aproximación"
  );
  const [phase2Address, setPhase2Address] = useState<string>(
    existingPact?.hostLocation.addressPhase2 || "Piso, Depto & Timbre"
  );
  const [durationMinutes, setDurationMinutes] = useState<number>(90);
  const [isEnRouteEnabled, setIsEnRouteEnabled] = useState<boolean>(
    Boolean(
      enRouteState.isActive &&
        enRouteState.targetProfileId === effectivePartnerId
    )
  );
  const [etaMinutes] = useState<number>(15);

  const [protection, setProtection] =
    useState<PreFlightProtection>("bareback_prep");
  const [exitProtocol, setExitProtocol] = useState<ExitProtocol>(
    existingPact?.exitProtocol || "fast_encounter"
  );

  const [isAcceptedLocally, setIsAcceptedLocally] = useState<boolean>(
    existingPact?.status === "accepted" ||
      existingPact?.status === "in_progress"
  );
  const [resonanceIntersections, setResonanceIntersections] = useState<
    string[]
  >(existingPact?.resonanceSnapshot || []);

  useEffect(() => {
    if (existingPact) {
      setExitProtocol(existingPact.exitProtocol);
      setHostChoice(
        existingPact.hostLocation.hostUserId === currentUserId
          ? "me"
          : "partner"
      );
      setIsAcceptedLocally(
        existingPact.status === "accepted" ||
          existingPact.status === "in_progress"
      );
      if (existingPact.hostLocation.addressPhase1) {
        setPhase1Corner(existingPact.hostLocation.addressPhase1);
      }
      if (existingPact.hostLocation.addressPhase2) {
        setPhase2Address(existingPact.hostLocation.addressPhase2);
      }
      if (existingPact.resonanceSnapshot?.length) {
        setResonanceIntersections(existingPact.resonanceSnapshot);
      }
    } else if (partnerProfile?.kinkMatrix && getMutualKinkMatches) {
      const matches = getMutualKinkMatches(partnerProfile.kinkMatrix) || [];
      if (matches.length > 0) {
        setResonanceIntersections(matches.map((m) => m.kinkId));
      }
    }
  }, [existingPact, currentUserId, effectivePartnerId, partnerProfile, getMutualKinkMatches]);

  if (!isPactSheetOpen && !embedded) return null;

  const protectionLabels: Record<PreFlightProtection, string> = {
    bareback_prep: pickLang(language, "PrEP + I=I", "PrEP + U=U", "PrEP + I=I"),
    prep_doxypep: pickLang(
      language,
      "PrEP + Doxy-PEP",
      "PrEP + Doxy-PEP",
      "PrEP + DoxyPEP"
    ),
    condoms: pickLang(
      language,
      "Preservativo estricto",
      "Strict Condoms",
      "Camisinha sempre"
    ),
    discuss: pickLang(
      language,
      "Conversar en persona",
      "Discuss in person",
      "Combinar na hora"
    ),
    undetectable: pickLang(
      language,
      "I=I Indetectable",
      "U=U Undetectable",
      "I=I Indetectável"
    ),
  };

  const exitProtocolOptions: {
    id: ExitProtocol;
    label: string;
    desc: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: "fast_encounter",
      label: pickLang(language, "Sin sobremesa", "Fast Encounter", "Rápido e pontual"),
      desc: pickLang(language, "Puntual y directo.", "Prompt & direct.", "Direto ao ponto."),
      icon: <Zap className="w-4 h-4 text-electricViolet-glow" aria-hidden="true" />,
    },
    {
      id: "chill_cuddle",
      label: pickLang(language, "Ducha & charla", "Chill & Cuddle", "Ducha e chamego"),
      desc: pickLang(language, "20-30 min tranqui.", "20-30 min chill.", "20-30 min de boa."),
      icon: <Users className="w-4 h-4 text-electricViolet-glow" aria-hidden="true" />,
    },
    {
      id: "sleepover",
      label: pickLang(language, "Pasar la noche", "Sleepover", "Passar a noite"),
      desc: pickLang(language, "Si fluye química.", "If chemistry flows.", "Se rolar química."),
      icon: <Moon className="w-4 h-4 text-electricViolet-glow" aria-hidden="true" />,
    },
  ];

  const durationOptions = [
    {
      value: "45",
      label: pickLang(language, "45 minutos", "45 minutes", "45 minutos"),
    },
    {
      value: "90",
      label: pickLang(language, "1 hora y media", "1.5 hours", "1 hora e meia"),
    },
    {
      value: "180",
      label: pickLang(language, "3 horas", "3 hours", "3 horas"),
    },
    {
      value: "480",
      label: pickLang(language, "Toda la noche", "All night", "A noite toda"),
    },
  ];

  const handleAcceptSwipe = async () => {
    if (!effectiveChatId || !effectivePartnerId) return;

    const now = Date.now();
    const pact = createOrUpdatePact({
      chatId: effectiveChatId,
      partnerId: effectivePartnerId,
      exitProtocol,
      hostLocation: {
        hostUserId: hostChoice === "me" ? currentUserId : effectivePartnerId,
        amenities: [],
        type: hostChoice === "neutral" ? "hotel_neutral" : "private_space",
        addressPhase1: phase1Corner,
        addressPhase2: phase2Address,
      },
      resonanceSnapshot: [
        protectionLabels[protection],
        ...(resonanceIntersections.length > 0
          ? resonanceIntersections
          : ["Consentimiento Explícito", "Respeto Mutuo"]),
      ],
      healthPracticesSnapshot: {
        protection: protectionLabels[protection],
        substancesVibe: "",
        prepUEqualsU:
          protection === "bareback_prep" || protection === "prep_doxypep",
      },
      timeWindow: {
        start: now,
        end: now + durationMinutes * 60 * 1000,
      },
    });

    await acceptPact(pact.id);
    setIsAcceptedLocally(true);

    if (partnerProfile) {
      sendRendezvousPin(
        partnerProfile.id,
        partnerProfile.codename,
        partnerProfile.distanceMeters
      );

      const today = new Date();
      const dateStr = today.toISOString().split("T")[0];
      const timeStr = `${String(today.getHours()).padStart(2, "0")}:${String(
        today.getMinutes()
      ).padStart(2, "0")}`;
      const exitOption = exitProtocolOptions.find((o) => o.id === exitProtocol);
      const exitLabel = exitOption ? exitOption.label : "Sin sobremesa";

      addDiaryEntry({
        person: {
          profileId: partnerProfile.id,
          codename: partnerProfile.codename,
          avatarUrl: partnerProfile.avatarUrl,
          role: partnerProfile.role,
          age: partnerProfile.age,
        },
        date: dateStr,
        time: timeStr,
        isUpcoming: true,
        location: {
          name: phase1Corner || "Esquina pactada (Fase 1)",
          category:
            hostChoice === "me"
              ? "my_place"
              : hostChoice === "partner"
              ? "their_place"
              : "other",
          notes: partnerProfile.discretizedDistance?.displayLabel || "Cerca",
        },
        encounterType: "casual",
        privateNotes: `Pacto acordado (${exitLabel}). PIN bilateral activo.`,
        tags: ["Pacto Táctico", "Encuentro Acordado"],
      });
    }

    if (isEnRouteEnabled && partnerProfile) {
      startEnRoute(partnerProfile, etaMinutes);
    }

    if (embedded && onClose) {
      onClose();
    }
  };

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

      {/* Header Canónico */}
      <div className="flex items-center justify-between p-3.5 sm:p-4 border-0 liquid-glass-sticky-bar shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <StealthButton
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClose || closePactSheet}
            onPointerMove={updateInteractiveSpecularPointer}
            aria-label={pickLang(
              language,
              "Cerrar El Pacto",
              "Close Tactical Pact",
              "Fechar Pacto Tático"
            )}
            className={`relative inline-flex items-center justify-center gap-1.5 min-h-[40px] min-w-[44px] pl-2.5 pr-3.5 py-0 rounded-full ${VESSEL_TOKENS.materials.pill} ${VESSEL_TOKENS.materials.interactive} ${VESSEL_TOKENS.touch.hitSlopY} text-glass-primary hover:bg-obsidian-hover/65 shrink-0`}
          >
            <ChevronLeft className="w-5 h-5 stroke-[2.25] shrink-0" />
            <span className="text-xs font-sans font-semibold tracking-[-0.01em] text-glass-primary">
              {pickLang(language, "Volver", "Back", "Voltar")}
            </span>
          </StealthButton>
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-[14px] bg-electricViolet/15 border-0 flex items-center justify-center text-electricViolet-glow shrink-0">
            <ShieldCheck className="w-5 h-5 stroke-[2.5]" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-sans font-bold tracking-[-0.015em] text-glass-primary flex items-center gap-2 flex-wrap">
              <span>
                {pickLang(
                  language,
                  "Pactar Encuentro",
                  "Seal Meetup",
                  "Firmar Encontro"
                )}
              </span>
              <StealthBadge
                variant={isAcceptedLocally ? "emerald" : "neutral"}
                size="xs"
              >
                {isAcceptedLocally
                  ? pickLang(language, "SELLADO", "SEALED", "SELADO")
                  : pickLang(language, "3 PASOS", "3 STEPS", "3 PASSOS")}
              </StealthBadge>
            </h2>
            <p className="text-xs text-glass-muted font-sans truncate">
              {pickLang(
                language,
                `Acuerdo directo con ${partnerName}`,
                `Direct agreement with ${partnerName}`,
                `Acordo direto com ${partnerName}`
              )}
            </p>
          </div>
        </div>
      </div>

      {/* PIN Bilateral Activo */}
      {isAcceptedLocally && existingPact?.rendezvousPin && (
        <div className="px-4 py-3 bg-mintNeon/14 border-0 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <CheckCircle2
              className="w-4 h-4 text-emerald-400 shrink-0"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <span className="font-sans text-xs text-emerald-300 font-bold block truncate">
                {pickLang(
                  language,
                  "PIN bilateral activo",
                  "Active bilateral PIN",
                  "PIN bilateral ativo"
                )}
              </span>
              <p className="text-[11px] font-sans text-glass-secondary truncate">
                {pickLang(
                  language,
                  "Validación presencial en persona",
                  "In-person handshake verification",
                  "Validação presencial ao vivo"
                )}
              </p>
            </div>
          </div>
          <div className="px-3 py-1 rounded-[14px] satin-well-input border-0 text-right shrink-0">
            <span className="text-base sm:text-lg font-mono font-bold tracking-widest text-emerald-300">
              {existingPact.rendezvousPin}
            </span>
          </div>
        </div>
      )}

      {/* Cuerpo Scrolleable — 2 Bloques de Configuración + Paso 3 en Footer */}
      <div
        ref={pactBodyScrollRef}
        className="p-4 sm:p-6 pb-8 space-y-5 overflow-y-auto overscroll-contain flex-1 min-h-0 touch-pan-y custom-scrollbar text-xs select-none"
      >
        {/* PASO 1: ¿DÓNDE Y CUÁNDO? */}
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 font-sans text-xs font-bold tracking-[-0.01em] text-glass-primary">
              <Home className="w-4 h-4 text-electricViolet shrink-0" aria-hidden="true" />
              <span>
                {pickLang(
                  language,
                  "1. ¿Dónde y cuándo?",
                  "1. Where & when?",
                  "1. Onde e quando?"
                )}
              </span>
            </div>
            <StealthBadge variant="violet" size="xs">
              {pickLang(
                language,
                "Dirección en 2 fases",
                "2-Phase privacy",
                "Endereço em 2 fases"
              )}
            </StealthBadge>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[
              { id: "me" as const, label: pickLang(language, "Mi casa", "My place", "Meu local") },
              {
                id: "partner" as const,
                label: pickLang(
                  language,
                  `Casa de ${partnerName.slice(0, 9)}`,
                  `${partnerName.slice(0, 9)}'s`,
                  `Local de ${partnerName.slice(0, 9)}`
                ),
              },
              {
                id: "neutral" as const,
                label: pickLang(language, "Punto neutral", "Neutral", "Ponto neutro"),
              },
            ].map((choice) => (
              <StealthChoiceChip
                key={choice.id}
                selected={hostChoice === choice.id}
                variant="violet"
                activeStyle="tinted"
                size="sm"
                soundEffect="none"
                label={choice.label}
                onClick={() => {
                  audioEngine.playSubBass(50, 0.15);
                  setHostChoice(choice.id);
                }}
                className="w-full rounded-[14px]"
              />
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <StealthCard tone="glass" padding="sm" radius="md" elevated={false} className="space-y-1.5">
              <span className="text-[11px] font-sans text-electricViolet-glow font-semibold flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {pickLang(
                    language,
                    "Fase 1 · Esquina pública",
                    "Phase 1 · Public corner",
                    "Fase 1 · Esquina pública"
                  )}
                </span>
              </span>
              {hostChoice === "me" ? (
                <StealthInput
                  type="text"
                  value={phase1Corner}
                  onChange={(e) => setPhase1Corner(e.target.value)}
                  placeholder={pickLang(
                    language,
                    "Ej: Av. Santa Fe y Scalabrini Ortiz",
                    "e.g. Corner of Main St & 5th",
                    "Ex: Rua Augusta com Paulista"
                  )}
                  aria-label={pickLang(
                    language,
                    "Esquina de aproximación pública",
                    "Public corner",
                    "Esquina pública de encontro"
                  )}
                />
              ) : (
                <p className="text-xs font-sans text-glass-primary">
                  {phase1Corner ||
                    pickLang(
                      language,
                      "Esquina convenida en la zona",
                      "Agreed public corner nearby",
                      "Esquina combinada na região"
                    )}
                </p>
              )}
            </StealthCard>

            <StealthCard tone="glass" padding="sm" radius="md" elevated={false} className="space-y-1.5">
              <span className="text-[11px] font-sans text-glass-secondary font-semibold flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-glass-muted shrink-0" aria-hidden="true" />
                <span>
                  {pickLang(
                    language,
                    "Fase 2 · Depto (se abre al llegar)",
                    "Phase 2 · Address (unlocks <100m)",
                    "Fase 2 · Endereço (libera <100m)"
                  )}
                </span>
              </span>
              {hostChoice === "me" ? (
                <StealthInput
                  type="text"
                  value={phase2Address}
                  onChange={(e) => setPhase2Address(e.target.value)}
                  placeholder={pickLang(
                    language,
                    "Piso 4 Depto B, timbre",
                    "Floor 4 Apt B, buzzer",
                    "Apto 42, interfone"
                  )}
                  aria-label={pickLang(
                    language,
                    "Piso, departamento y timbre",
                    "Floor, apartment and intercom",
                    "Andar, apartamento e interfone"
                  )}
                />
              ) : (
                <p className="text-[11px] text-glass-muted font-sans leading-relaxed">
                  {pickLang(
                    language,
                    "Se revela automáticamente al llegar a <100m.",
                    "Unlocks automatically within <100m.",
                    "Liberado automaticamente ao chegar a <100m."
                  )}
                </p>
              )}
            </StealthCard>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <StealthSelect
              label={pickLang(
                language,
                "Ventana estimada",
                "Estimated duration",
                "Duração estimada"
              )}
              value={String(durationMinutes)}
              onChange={(val) => setDurationMinutes(Number(val))}
              options={durationOptions}
            />

            {hostChoice === "partner" && partnerProfile && (
              <StealthCard
                tone="violet"
                padding="sm"
                radius="md"
                elevated={false}
                className="flex items-center justify-between gap-2.5"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Car
                    className="w-4 h-4 text-electricViolet-glow animate-pulse shrink-0"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <span className="font-sans text-xs font-semibold text-glass-primary block truncate">
                      {pickLang(
                        language,
                        "Avisar que salí",
                        "Share En Route",
                        "Avisar que saí"
                      )}
                    </span>
                    <span className="text-[11px] font-sans text-glass-secondary block truncate">
                      {isEnRouteEnabled
                        ? "ETA 15 min"
                        : pickLang(language, "Opcional", "Optional", "Opcional")}
                    </span>
                  </div>
                </div>
                <StealthButton
                  type="button"
                  variant={isEnRouteEnabled ? "mint" : "glass"}
                  size="sm"
                  soundEffect="pulse"
                  onClick={() => setIsEnRouteEnabled(!isEnRouteEnabled)}
                >
                  {isEnRouteEnabled
                    ? pickLang(language, "Activo", "Active", "Ativo")
                    : pickLang(language, "Activar", "Enable", "Ativar")}
                </StealthButton>
              </StealthCard>
            )}
          </div>
        </section>

        {/* PASO 2: CUIDADOS Y DESPEDIDA */}
        <section className="space-y-3">
          <div className="flex items-center gap-1.5 font-sans text-xs font-bold tracking-[-0.01em] text-glass-primary">
            <Clock className="w-4 h-4 text-electricViolet shrink-0" aria-hidden="true" />
            <span>
              {pickLang(
                language,
                "2. Cuidados y despedida",
                "2. Care & exit protocol",
                "2. Cuidados e despedida"
              )}
            </span>
          </div>

          <div>
            <span className="font-sans text-xs font-medium text-glass-muted block mb-1.5">
              {pickLang(
                language,
                "Salud y protección:",
                "Protection & barrier:",
                "Saúde e proteção:"
              )}
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  "bareback_prep",
                  "prep_doxypep",
                  "condoms",
                  "discuss",
                ] as PreFlightProtection[]
              ).map((pId) => (
                <StealthChoiceChip
                  key={pId}
                  selected={protection === pId}
                  variant="emerald"
                  activeStyle="tinted"
                  size="sm"
                  soundEffect="none"
                  label={protectionLabels[pId]}
                  onClick={() => {
                    audioEngine.playSubBass(50, 0.1);
                    setProtection(pId);
                  }}
                  className="w-full rounded-[14px]"
                />
              ))}
            </div>
          </div>

          <div>
            <span className="font-sans text-xs font-medium text-glass-muted block mb-1.5">
              {pickLang(
                language,
                "Después de vernos:",
                "After we meet:",
                "Depois do encontro:"
              )}
            </span>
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
                      audioEngine.playSubBass(55, 0.15);
                      setExitProtocol(opt.id);
                    }}
                    className="flex flex-col justify-between gap-1 text-left"
                  >
                    <div className="flex items-center justify-between w-full mb-0.5">
                      {opt.icon}
                      <div
                        className={`w-3.5 h-3.5 rounded-full border-0 flex items-center justify-center ${
                          isSelected ? "bg-electricViolet" : "bg-concrete"
                        }`}
                      >
                        {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </div>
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
          </div>
        </section>
      </div>

      {/* PASO 3: DESLIZAR PARA CONFIRMAR */}
      <div className="p-3.5 sm:p-4 pb-[calc(1rem+env(safe-area-inset-bottom,8px))] border-0 liquid-glass-sticky-bar shrink-0 space-y-2">
        <SwipeToAcceptButton
          onAccept={handleAcceptSwipe}
          isAccepted={isAcceptedLocally}
          label={pickLang(
            language,
            "3. Deslizá para confirmar el encuentro",
            "3. Slide to Confirm Encounter",
            "3. Deslize para confirmar o encontro"
          )}
        />
        <p className="text-xs text-center font-sans text-glass-muted">
          {isAcceptedLocally
            ? pickLang(
                language,
                "Pacto sellado mutuamente. Ambos pueden cancelarlo en cualquier momento.",
                "Pact mutually sealed. Either side can cancel at any time.",
                "Pacto selado mutuamente. Qualquer um pode cancelar a qualquer momento."
              )
            : pickLang(
                language,
                "Genera un PIN de encuentro seguro y agenda la cita automáticamente.",
                "Generates a secure meetup PIN and schedules the date automatically.",
                "Gera um PIN de encontro seguro e agenda a data automaticamente."
              )}
        </p>
      </div>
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
        aria-label={pickLang(language, "El Pacto", "The Pact", "O Pacto")}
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
