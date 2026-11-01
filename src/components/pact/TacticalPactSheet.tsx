"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldCheck,
  Clock,
  Home,
  Lock,
  Key,
  MapPin,
  Sparkles,
  Car,
  CheckCircle2,
  Zap,
  Moon,
  Users,
  Plus,
  Check,
  ChevronLeft,
} from "lucide-react";
import {
  ExitProtocol,
  PreFlightTempo,
  PreFlightProtection,
  PreFlightVibe,
} from "@/types/vessel";
import {
  usePact,
  useAuth,
  useSettings,
  useRadarMatrix,
  useLogistics,
  useResonance,
  useChat,
  useDiary,
} from "@/context/VesselContext";
import { SwipeToAcceptButton } from "./SwipeToAcceptButton";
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
  const { profiles } = useRadarMatrix();
  const { myHostCard, startEnRoute, enRouteState } = useLogistics();
  const { calculateResonanceWith } = useResonance();
  const { sendRendezvousPin } = useChat();
  const { addDiaryEntry } = useDiary();

  const currentUserId = currentUserUid || "my_profile_user";

  const partnerProfile = profiles.find((p) => p.id === effectivePartnerId);
  const partnerName = partnerProfile?.codename || "Compañero";

  const existingPact = effectiveChatId
    ? getPactByChatId(effectiveChatId)
    : undefined;

  const [snapHeight, setSnapHeight] = useState<PactSnapHeight>("full");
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

  const defaultHostAmenities = useMemo(() => {
    const list: string[] = [];
    if (myHostCard?.amenities?.showerReady) list.push("Ducha lista");
    if (myHostCard?.amenities?.cleanTowels) list.push("Toallas limpias");
    if (myHostCard?.supplies?.condoms) list.push("Preservativos & Lube");
    if (myHostCard?.amenities?.acOrHeating) list.push("Climatizado (A/C)");
    if (myHostCard?.amenities?.easyParking) list.push("Estacionamiento fácil");
    return list.length > 0 ? list : ["Ducha lista", "Toallas limpias"];
  }, [myHostCard]);

  // 1. Exit Protocol
  const [exitProtocol, setExitProtocol] = useState<ExitProtocol>(
    existingPact?.exitProtocol || "fast_encounter"
  );

  // 2. Unified Pre-Flight Checklist
  const [tempo, setTempo] = useState<PreFlightTempo>("fast_carnal");
  const [protection, setProtection] =
    useState<PreFlightProtection>("bareback_prep");
  const [vibe, setVibe] = useState<PreFlightVibe>("100_sober");

  // 3. Space Logistics (Host Card)
  const [hostChoice, setHostChoice] = useState<"me" | "partner" | "neutral">(
    existingPact?.hostLocation.hostUserId === currentUserId ? "me" : "partner"
  );
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(
    existingPact?.hostLocation.amenities || defaultHostAmenities
  );
  const [phase1Corner, setPhase1Corner] = useState<string>(
    existingPact?.hostLocation.addressPhase1 ||
      "Esquina pública de aproximación"
  );
  const [phase2Address, setPhase2Address] = useState<string>(
    existingPact?.hostLocation.addressPhase2 || "Piso, Depto & Timbre"
  );

  // 4. Waypoints & En Route
  const [isEnRouteEnabled, setIsEnRouteEnabled] = useState<boolean>(
    Boolean(
      enRouteState.isActive &&
        enRouteState.targetProfileId === pactSheetPartnerId
    )
  );
  const [etaMinutes] = useState<number>(15);

  // 5. Safety & Duration Parameters
  const [safetyWord, setSafetyWord] = useState<string>(
    existingPact?.safetyWord || "ROJO"
  );
  const [durationMinutes, setDurationMinutes] = useState<number>(90);
  const [isAcceptedLocally, setIsAcceptedLocally] = useState<boolean>(
    existingPact?.status === "accepted" ||
      existingPact?.status === "in_progress"
  );
  const [resonanceIntersections, setResonanceIntersections] = useState<
    string[]
  >(existingPact?.resonanceSnapshot || []);
  const [isCustomizingDetails, setIsCustomizingDetails] =
    useState<boolean>(true);

  useEffect(() => {
    if (existingPact) {
      setExitProtocol(existingPact.exitProtocol);
      setHostChoice(
        existingPact.hostLocation.hostUserId === currentUserId
          ? "me"
          : "partner"
      );
      setSelectedAmenities(existingPact.hostLocation.amenities);
      setSafetyWord(existingPact.safetyWord || "ROJO");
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
    } else if (pactSheetPartnerId) {
      let cancelled = false;
      calculateResonanceWith(pactSheetPartnerId).then((res) => {
        if (!cancelled && res.sharedIntersections?.length) {
          setResonanceIntersections(res.sharedIntersections);
        }
      });
      return () => {
        cancelled = true;
      };
    }
  }, [existingPact, currentUserId, pactSheetPartnerId, calculateResonanceWith]);

  if (!isPactSheetOpen && !embedded) return null;

  const toggleAmenity = (amenity: string) => {
    audioEngine.playSubBass(50, 0.15);
    setSelectedAmenities((prev) =>
      prev.includes(amenity)
        ? prev.filter((a) => a !== amenity)
        : [...prev, amenity]
    );
  };

  const tempoLabels: Record<PreFlightTempo, string> = {
    fast_carnal: language === "es" ? "⚡ Rápido & Carnal" : "⚡ Fast & Carnal",
    sensual_slow:
      language === "es" ? "🔥 Sensual & Pausado" : "🔥 Sensual & Slow",
    rough_dom: language === "es" ? "⛓️ Dominación" : "⛓️ Dom & Intense",
    chill: language === "es" ? "🫂 Tranqui / Mimos" : "🫂 Chill / Cuddle",
  };

  const protectionLabels: Record<PreFlightProtection, string> = {
    bareback_prep: language === "es" ? "PrEP + I=I" : "PrEP + U=U",
    prep_doxypep: language === "es" ? "PrEP + Doxy-PEP" : "PrEP + Doxy-PEP",
    condoms: language === "es" ? "Preservativo estricto" : "Strict Condoms",
    discuss: language === "es" ? "Conversar en persona" : "Discuss in person",
    undetectable: language === "es" ? "I=I Indetectable" : "U=U Undetectable",
  };

  const vibeLabels: Record<PreFlightVibe, string> = {
    "100_sober": language === "es" ? "100% Sobrio 💧" : "100% Sober 💧",
    drinks: language === "es" ? "Un trago 🍸" : "Drinks 🍸",
    "420_friendly":
      language === "es" ? "Cannabis / Flores 🌿" : "Cannabis Friendly 🌿",
  };

  const exitProtocolOptions: {
    id: ExitProtocol;
    label: string;
    desc: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: "fast_encounter",
      label: language === "es" ? "Al grano: sin sobremesa" : "Fast Encounter",
      desc:
        language === "es"
          ? "Acción puntual y retiro inmediato; sin vueltas."
          : "Prompt action, immediate departure.",
      icon: <Zap className="w-4 h-4 text-electricViolet-glow" aria-hidden="true" />,
    },
    {
      id: "chill_cuddle",
      label: language === "es" ? "Bajada tranqui & ducha" : "Chill & Cuddle",
      desc:
        language === "es"
          ? "Post-encuentro tranquilo de 20 a 30 minutos."
          : "Relaxed 20-30 min cooldown post-encounter.",
      icon: <Users className="w-4 h-4 text-electricViolet-glow" aria-hidden="true" />,
    },
    {
      id: "sleepover",
      label: language === "es" ? "Quedarse a dormir" : "Sleepover",
      desc:
        language === "es"
          ? "Posibilidad de dormir juntos si la química acompaña."
          : "Stay overnight if mutual chemistry flows.",
      icon: <Moon className="w-4 h-4 text-electricViolet-glow" aria-hidden="true" />,
    },
  ];

  const availableAmenities = [
    "Ducha lista",
    "Toallas limpias",
    "Preservativos & Lube",
    "Climatizado (A/C)",
    "Discreción total",
    "Estacionamiento fácil",
  ];

  const durationOptions = [
    { value: "45", label: "45 minutos" },
    { value: "90", label: "1 hora y media" },
    { value: "180", label: "3 horas" },
    { value: "480", label: "Toda la noche" },
  ];

  const handleAcceptSwipe = async () => {
    if (!pactSheetChatId || !pactSheetPartnerId) return;

    const now = Date.now();
    const pact = createOrUpdatePact({
      chatId: pactSheetChatId,
      partnerId: pactSheetPartnerId,
      exitProtocol,
      safetyWord,
      hostLocation: {
        hostUserId: hostChoice === "me" ? currentUserId : pactSheetPartnerId,
        amenities: selectedAmenities,
        type: hostChoice === "neutral" ? "hotel_neutral" : "private_space",
        addressPhase1: phase1Corner,
        addressPhase2: phase2Address,
      },
      resonanceSnapshot: [
        tempoLabels[tempo],
        protectionLabels[protection],
        vibeLabels[vibe],
        ...(resonanceIntersections.length > 0
          ? resonanceIntersections
          : ["Consentimiento Explícito", "Respeto Mutuo"]),
      ],
      healthPracticesSnapshot: {
        protection: protectionLabels[protection],
        substancesVibe: vibeLabels[vibe],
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
        privateNotes: `Pacto Táctico (${exitLabel}) acordado. PIN bilateral activo.`,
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

  const dragHandle = (
    <div
      data-testid="pact-sheet-drag-handle"
      className="w-full pt-3 pb-2 flex flex-col items-center justify-center select-none bg-transparent shrink-0"
    >
      <div className="w-12 h-1.5 rounded-full bg-glass-muted/35 transition-colors" />
    </div>
  );

  const renderPactContent = () => (
    <GlassEffectContainer namespace="tactical-pact-sheet" className="flex flex-col flex-1 min-h-0 h-full w-full">
      <div data-testid="pact-sheet-drag-handle" className="sr-only" aria-hidden="true" />
      {/* Unified Header Canónico (Botón Volver idéntico a las páginas de la app) */}
      <div className="flex items-center justify-between p-3.5 sm:p-4 border-0 liquid-glass-sticky-bar shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onClose || closePactSheet}
            onPointerMove={updateInteractiveSpecularPointer}
            aria-label={language === "es" ? "Cerrar El Pacto" : "Close Tactical Pact"}
            className={`relative inline-flex items-center justify-center gap-1.5 min-h-[38px] min-w-[40px] pl-2 pr-3 sm:pr-3.5 rounded-full ${VESSEL_TOKENS.materials.pill} ${VESSEL_TOKENS.materials.interactive} ${VESSEL_TOKENS.touch.hitSlopY} text-glass-primary hover:bg-obsidian-hover/65 ${VESSEL_TOKENS.motion.pulseTactile} transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary shrink-0`}
          >
            <ChevronLeft className="w-5 h-5 stroke-[2.25] shrink-0" />
            <span className="text-xs font-sans font-semibold tracking-[-0.01em] text-glass-primary">
              {language === "es" ? "Volver" : "Back"}
            </span>
          </button>
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-[14px] bg-electricViolet/15 border-0 flex items-center justify-center text-electricViolet-glow shrink-0">
            <ShieldCheck className="w-5 h-5 stroke-[2.5]" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-sans font-bold tracking-[-0.015em] text-glass-primary flex items-center gap-2 flex-wrap">
              <span>EL PACTO TÁCTICO</span>
              <StealthBadge
                variant={isAcceptedLocally ? "emerald" : "neutral"}
                size="xs"
              >
                {isAcceptedLocally ? "SELLADO" : "BORRADOR"}
              </StealthBadge>
            </h2>
            <p className="text-xs text-glass-muted font-sans truncate">
              {language === "es"
                ? `Sintonía bilateral con ${partnerName}`
                : `Bilateral agreement with ${partnerName}`}
            </p>
          </div>
        </div>
      </div>

          {/* Active Bilateral PIN Banner */}
          {isAcceptedLocally && existingPact?.rendezvousPin && (
            <div className="px-4 py-3 bg-mintNeon/14 border-0 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <CheckCircle2
                  className="w-4 h-4 text-emerald-400 shrink-0"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <span className="font-sans text-xs text-emerald-300 font-bold block truncate">
                    PIN bilateral activo
                  </span>
                  <p className="text-[11px] font-sans text-glass-secondary truncate">
                    {language === "es"
                      ? "Verificación presencial en persona"
                      : "In-person mutual handshake"}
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

          {/* Scrollable Body */}
          <div
            ref={pactBodyScrollRef}
            className="p-4 space-y-4 overflow-y-auto overscroll-contain flex-1 min-h-0 touch-pan-y custom-scrollbar text-xs select-none"
          >
            {/* Express Summary Card */}
            <StealthCard
              tone="violet"
              padding="sm"
              radius="lg"
              elevated={false}
              className="flex flex-col gap-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div
                    className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0"
                    aria-hidden="true"
                  />
                  <span className="font-sans text-xs font-bold text-glass-primary tracking-[-0.01em] truncate">
                    {language === "es"
                      ? "Pacto Express (1-Tap)"
                      : "Express Match (1-Tap)"}
                  </span>
                </div>
                <StealthButton
                  type="button"
                  variant="glass"
                  size="compact"
                  soundEffect="pulse"
                  onClick={() => setIsCustomizingDetails(!isCustomizingDetails)}
                >
                  <span>
                    {isCustomizingDetails
                      ? language === "es"
                        ? "Cerrar detalles"
                        : "Collapse"
                      : language === "es"
                      ? "Personalizar detalles"
                      : "Customize"}
                  </span>
                </StealthButton>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-sans">
                <div className="p-2 rounded-[14px] satin-well-input border-0 truncate">
                  <span className="text-glass-muted block text-[11px] font-medium">
                    Lugar
                  </span>
                  <span className="text-glass-primary font-semibold truncate block">
                    {hostChoice === "me"
                      ? "Pongo casa 🏠"
                      : `Hospeda ${partnerName}`}
                  </span>
                </div>
                <div className="p-2 rounded-[14px] satin-well-input border-0 truncate">
                  <span className="text-glass-muted block text-[11px] font-medium">
                    Despedida
                  </span>
                  <span className="text-glass-primary font-semibold truncate block">
                    {
                      exitProtocolOptions.find((o) => o.id === exitProtocol)
                        ?.label
                    }
                  </span>
                </div>
                <div className="p-2 rounded-[14px] satin-well-input border-0 truncate">
                  <span className="text-glass-muted block text-[11px] font-medium">
                    Prácticas
                  </span>
                  <span className="text-emerald-400 font-semibold truncate block">
                    {protectionLabels[protection]}
                  </span>
                </div>
                <div className="p-2 rounded-[14px] satin-well-input border-0 truncate">
                  <span className="text-glass-muted block text-[11px] font-medium">
                    Palabra clave
                  </span>
                  <span className="text-bloodNeon font-bold block">
                    {safetyWord}
                  </span>
                </div>
              </div>
            </StealthCard>

            {/* Detailed Sections */}
            {isCustomizingDetails && (
              <div className="space-y-5 pt-1 animate-in fade-in duration-200">
                {/* 1. Exit Protocol */}
                <div>
                  <div className="flex items-center gap-1.5 mb-2.5 font-sans text-xs font-bold tracking-[-0.01em] text-glass-primary">
                    <Clock
                      className="w-4 h-4 text-electricViolet shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      {language === "es"
                        ? "1. Cómo nos despedimos"
                        : "1. Exit Protocol"}
                    </span>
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
                            audioEngine.playSubBass(55, 0.15);
                            setExitProtocol(opt.id);
                          }}
                          className="flex flex-col justify-between gap-1"
                        >
                          <div className="flex items-center justify-between w-full mb-1">
                            {opt.icon}
                            <div
                              className={`w-3.5 h-3.5 rounded-full border-0 flex items-center justify-center ${
                                isSelected
                                  ? "bg-electricViolet"
                                  : "bg-concrete"
                              }`}
                            >
                              {isSelected && (
                                <span className="w-1.5 h-1.5 rounded-full bg-white" />
                              )}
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

                {/* 2. Pre-Flight Checklist */}
                <div className="space-y-3">
                  <div className="flex items-center gap-1.5 font-sans text-xs font-bold tracking-[-0.01em] text-glass-primary">
                    <Sparkles
                      className="w-4 h-4 text-electricViolet shrink-0"
                      aria-hidden="true"
                    />
                    <span>2. Sintonía Previa (Pre-Flight Checklist)</span>
                  </div>

                  {/* Tempo */}
                  <div>
                    <span className="font-sans text-xs font-medium text-glass-muted block mb-1.5">
                      {language === "es"
                        ? "Ritmo deseado:"
                        : "Encounter tempo:"}
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {(
                        [
                          "fast_carnal",
                          "sensual_slow",
                          "rough_dom",
                          "chill",
                        ] as PreFlightTempo[]
                      ).map((tId) => (
                        <StealthChoiceChip
                          key={tId}
                          selected={tempo === tId}
                          variant="violet"
                          activeStyle="tinted"
                          size="sm"
                          soundEffect="none"
                          label={tempoLabels[tId]}
                          onClick={() => {
                            audioEngine.playSubBass(50, 0.1);
                            setTempo(tId);
                          }}
                          className="w-full rounded-[14px]"
                        />
                      ))}
                    </div>
                  </div>

                  {/* Protection */}
                  <div>
                    <span className="font-sans text-xs font-medium text-glass-muted block mb-1.5">
                      {language === "es"
                        ? "Salud y protección acordada:"
                        : "Protection & barrier:"}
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

                  {/* Vibe */}
                  <div>
                    <span className="font-sans text-xs font-medium text-glass-muted block mb-1.5">
                      {language === "es"
                        ? "Ambiente y sustancias:"
                        : "Substances & vibe:"}
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          "100_sober",
                          "drinks",
                          "420_friendly",
                        ] as PreFlightVibe[]
                      ).map((vId) => (
                        <StealthChoiceChip
                          key={vId}
                          selected={vibe === vId}
                          variant="amber"
                          activeStyle="tinted"
                          size="sm"
                          soundEffect="none"
                          label={vibeLabels[vId]}
                          onClick={() => {
                            audioEngine.playSubBass(50, 0.1);
                            setVibe(vId);
                          }}
                          className="w-full rounded-[14px]"
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* 3. Host Card & Space Logistics */}
                <div className="space-y-3">
                  <div className="flex items-center gap-1.5 font-sans text-xs font-bold tracking-[-0.01em] text-glass-primary">
                    <Home
                      className="w-4 h-4 text-electricViolet shrink-0"
                      aria-hidden="true"
                    />
                    <span>3. Ficha de Hospedaje & Espacio (Host Card)</span>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: "me" as const, label: "Hospedo yo 🏠" },
                      {
                        id: "partner" as const,
                        label: `Hospeda ${partnerName.slice(0, 10)} 📍`,
                      },
                      { id: "neutral" as const, label: "Punto neutral 🏨" },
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

                  {/* Declared Amenities */}
                  <div>
                    <span className="font-sans text-xs font-medium text-glass-muted block mb-1.5">
                      {language === "es"
                        ? "Comodidades del espacio:"
                        : "Space amenities:"}
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {availableAmenities.map((amenity) => {
                        const isChecked = selectedAmenities.includes(amenity);
                        return (
                          <StealthChoiceChip
                            key={amenity}
                            selected={isChecked}
                            variant="emerald"
                            activeStyle="tinted"
                            size="sm"
                            soundEffect="none"
                            icon={
                              isChecked ? (
                                <Check className="w-3.5 h-3.5" />
                              ) : (
                                <Plus className="w-3.5 h-3.5" />
                              )
                            }
                            label={amenity}
                            onClick={() => toggleAmenity(amenity)}
                          />
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* 4. 2-Phase Safe Waypoints & En Route */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 font-sans text-xs font-bold tracking-[-0.01em] text-glass-primary">
                      <MapPin
                        className="w-4 h-4 text-electricViolet shrink-0"
                        aria-hidden="true"
                      />
                      <span>4. Waypoint en 2 Fases (Anti-Doxxing)</span>
                    </div>
                    <StealthBadge variant="violet" size="xs">
                      Seguro
                    </StealthBadge>
                  </div>

                  {/* Phase 1 */}
                  <StealthCard
                    tone="glass"
                    padding="sm"
                    radius="md"
                    elevated={false}
                    className="space-y-2"
                  >
                    <span className="text-xs font-sans text-electricViolet-glow font-semibold flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>FASE 1: ESQUINA DE APROXIMACIÓN PÚBLICA</span>
                    </span>
                    {hostChoice === "me" ? (
                      <StealthInput
                        type="text"
                        value={phase1Corner}
                        onChange={(e) => setPhase1Corner(e.target.value)}
                        placeholder="Ej: Av. Santa Fe y Scalabrini Ortiz"
                        aria-label="Esquina de aproximación pública"
                      />
                    ) : (
                      <p className="text-xs font-sans text-glass-primary">
                        {phase1Corner || "Esquina convenida en la zona"}
                      </p>
                    )}
                  </StealthCard>

                  {/* Phase 2 */}
                  <StealthCard
                    tone="glass"
                    padding="sm"
                    radius="md"
                    elevated={false}
                    className="space-y-2"
                  >
                    <span className="text-xs font-sans text-glass-secondary font-semibold flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-glass-muted shrink-0" aria-hidden="true" />
                      <span>
                        FASE 2: PISO, DEPTO & TIMBRE (BLOQUEADO HASTA &lt;100M)
                      </span>
                    </span>
                    {hostChoice === "me" ? (
                      <StealthInput
                        type="text"
                        value={phase2Address}
                        onChange={(e) => setPhase2Address(e.target.value)}
                        placeholder="Piso 4 Depto B, timbre 'García'"
                        aria-label="Piso, departamento y timbre"
                      />
                    ) : (
                      <p className="text-xs text-glass-muted font-sans leading-relaxed">
                        {language === "es"
                          ? "El piso y timbre se liberarán automáticamente cuando estés a menos de 100m de la esquina."
                          : "Exact floor and buzzer unlock automatically when you are within <100m of the corner."}
                      </p>
                    )}
                  </StealthCard>

                  {/* En Route Toggle */}
                  {hostChoice === "partner" && partnerProfile && (
                    <StealthCard
                      tone="violet"
                      padding="sm"
                      radius="md"
                      elevated={false}
                      className="flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Car
                          className="w-4 h-4 text-electricViolet-glow animate-pulse shrink-0"
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <span className="font-sans text-xs font-semibold text-glass-primary block truncate">
                            {language === "es"
                              ? "Avisar que salí (En Camino)"
                              : "Share En Route status"}
                          </span>
                          <span className="text-[11px] font-sans text-glass-secondary block truncate">
                            {isEnRouteEnabled
                              ? "ETA 15 min activo"
                              : "Comparte tu arribo en tiempo real"}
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
                        {isEnRouteEnabled ? "Activo" : "Activar"}
                      </StealthButton>
                    </StealthCard>
                  )}
                </div>

                {/* 5. Time Window & Safety Word */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <StealthSelect
                    label="Ventana estimada"
                    value={String(durationMinutes)}
                    onChange={(val) => setDurationMinutes(Number(val))}
                    options={durationOptions}
                  />

                  <StealthInput
                    type="text"
                    label={
                      language === "es"
                        ? "Palabra de seguridad"
                        : "Safety Word"
                    }
                    leftIcon={<Key className="w-4 h-4 text-bloodNeon" />}
                    value={safetyWord}
                    onChange={(e) =>
                      setSafetyWord(e.target.value.toUpperCase())
                    }
                    placeholder="ROJO"
                    maxLength={12}
                    className="text-bloodNeon font-bold"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Sticky Footer with Swipe-to-Sign */}
          <div className="p-3.5 sm:p-4 pb-[calc(1rem+env(safe-area-inset-bottom,8px))] border-0 liquid-glass-sticky-bar shrink-0 space-y-2">
            <SwipeToAcceptButton
              onAccept={handleAcceptSwipe}
              isAccepted={isAcceptedLocally}
              label={
                language === "es"
                  ? "Deslizá para confirmar el encuentro"
                  : "Slide to Confirm Encounter"
              }
            />
            <p className="text-xs text-center font-sans text-glass-muted">
              {isAcceptedLocally
                ? "Pacto sellado mutuamente. Ambos pueden cancelarlo en cualquier momento."
                : "Al deslizar, confirman consentimiento, sintonía de prácticas y respeto mutuo."}
            </p>
          </div>
    </GlassEffectContainer>
  );

  if (embedded) {
    return (
      <div
        data-testid="tactical-pact-sheet"
        className="w-full flex-1 flex flex-col min-h-[100dvh] h-[100dvh] bg-glass-canvas text-glass-primary select-none overflow-hidden"
      >
        <div className="flex-1 overflow-y-auto max-w-2xl lg:max-w-3xl mx-auto w-full flex flex-col pb-[calc(5rem+env(safe-area-inset-bottom,0px))]">
          {renderPactContent()}
        </div>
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
        aria-label={language === "es" ? "El Pacto" : "The Pact"}
        style={{ zIndex: 10000 }}
        className="fixed inset-0 w-full h-[100dvh] min-h-[100dvh] max-h-[100dvh] flex flex-col items-center bg-glass-canvas text-glass-primary select-none overflow-hidden overscroll-none"
      >
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 30 }}
          transition={VESSEL_TOKENS.motion.sheetLiquidSpring}
          className="tactical-pact-sheet-container relative w-full max-w-3xl h-[100dvh] min-h-[100dvh] max-h-[100dvh] flex flex-col overflow-hidden transition-colors duration-300"
        >
          {renderPactContent()}
        </motion.div>
      </div>
    </AnimatePresence>,
    document.body
  );
};
