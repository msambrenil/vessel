"use client";

import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  ShieldCheck,
  Clock,
  Home,
  Lock,
  AlertTriangle,
  Key,
  Navigation,
  MapPin,
  Flame,
  Sparkles,
  Car,
  ChevronUp,
  ChevronDown,
  CheckCircle2,
  Zap,
} from "lucide-react";
import {
  ExitProtocol,
  EncounterPact,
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
} from "@/context/VesselContext";
import { SwipeToAcceptButton } from "./SwipeToAcceptButton";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { TacticalBadge } from "@/components/ui/TacticalBadge";
import { TacticalAvatar } from "@/components/ui/TacticalAvatar";

export type PactSnapHeight = "peek" | "half" | "full";

export const TacticalPactSheet: React.FC = () => {
  const {
    isPactSheetOpen,
    closePactSheet,
    pactSheetChatId,
    pactSheetPartnerId,
    getPactByChatId,
    createOrUpdatePact,
    acceptPact,
  } = usePact();

  const { currentUserUid } = useAuth();
  const { language } = useSettings();
  const { profiles } = useRadarMatrix();
  const { myHostCard, startEnRoute, enRouteState } = useLogistics();
  const { calculateResonanceWith } = useResonance();

  const currentUserId = currentUserUid || "my_profile_user";

  const partnerProfile = profiles.find((p) => p.id === pactSheetPartnerId);
  const partnerName = partnerProfile?.codename || "Compañero";

  const existingPact = pactSheetChatId ? getPactByChatId(pactSheetChatId) : undefined;

  // Snap height para ergonomía de Bottom Sheet con el pulgar (20%, 50%, 100%)
  const [snapHeight, setSnapHeight] = useState<PactSnapHeight>("full");

  // Ref para controlar y resetear scroll del cuerpo del pacto
  const pactBodyScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isPactSheetOpen) {
      pactBodyScrollRef.current?.scrollTo({ top: 0 });
    }
  }, [isPactSheetOpen]);

  // Default amenities declaradas en mi host card
  const defaultHostAmenities = useMemo(() => {
    const list: string[] = [];
    if (myHostCard?.amenities?.showerReady) list.push("Ducha lista");
    if (myHostCard?.amenities?.cleanTowels) list.push("Toallas limpias");
    if (myHostCard?.supplies?.condoms) list.push("Preservativos & Lube");
    if (myHostCard?.amenities?.acOrHeating) list.push("Climatizado (A/C)");
    if (myHostCard?.amenities?.easyParking) list.push("Estacionamiento fácil");
    return list.length > 0 ? list : ["Ducha lista", "Toallas limpias"];
  }, [myHostCard]);

  // 1. Protocolo de Salida
  const [exitProtocol, setExitProtocol] = useState<ExitProtocol>(
    existingPact?.exitProtocol || "fast_encounter"
  );

  // 2. Pre-Flight Checklist Unificado
  const [tempo, setTempo] = useState<PreFlightTempo>("fast_carnal");
  const [protection, setProtection] = useState<PreFlightProtection>("bareback_prep");
  const [vibe, setVibe] = useState<PreFlightVibe>("100_sober");

  // 3. Logística de Espacio (Host Card)
  const [hostChoice, setHostChoice] = useState<"me" | "partner" | "neutral">(
    existingPact?.hostLocation.hostUserId === currentUserId ? "me" : "partner"
  );
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(
    existingPact?.hostLocation.amenities || defaultHostAmenities
  );
  const [phase1Corner, setPhase1Corner] = useState<string>(
    existingPact?.hostLocation.addressPhase1 || "Esquina pública de aproximación"
  );
  const [phase2Address, setPhase2Address] = useState<string>(
    existingPact?.hostLocation.addressPhase2 || "Piso, Depto & Timbre"
  );

  // 4. Waypoints y En Camino
  const [isEnRouteEnabled, setIsEnRouteEnabled] = useState<boolean>(
    Boolean(enRouteState.isActive && enRouteState.targetProfileId === pactSheetPartnerId)
  );
  const [etaMinutes, setEtaMinutes] = useState<number>(15);

  // 5. Parámetros de Seguridad y Duración
  const [safetyWord, setSafetyWord] = useState<string>(
    existingPact?.safetyWord || "ROJO"
  );
  const [durationMinutes, setDurationMinutes] = useState<number>(90);
  const [isAcceptedLocally, setIsAcceptedLocally] = useState<boolean>(
    existingPact?.status === "accepted" || existingPact?.status === "in_progress"
  );
  const [resonanceIntersections, setResonanceIntersections] = useState<string[]>(
    existingPact?.resonanceSnapshot || []
  );
  // Modo Express (1-Tap): Permite confirmar con defaults o abrir acordeón detallado
  const [isCustomizingDetails, setIsCustomizingDetails] = useState<boolean>(true);

  useEffect(() => {
    if (existingPact) {
      setExitProtocol(existingPact.exitProtocol);
      setHostChoice(
        existingPact.hostLocation.hostUserId === currentUserId ? "me" : "partner"
      );
      setSelectedAmenities(existingPact.hostLocation.amenities);
      setSafetyWord(existingPact.safetyWord || "ROJO");
      setIsAcceptedLocally(
        existingPact.status === "accepted" || existingPact.status === "in_progress"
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
      calculateResonanceWith(pactSheetPartnerId).then((res) => {
        if (res.sharedIntersections?.length) {
          setResonanceIntersections(res.sharedIntersections);
        }
      });
    }
  }, [existingPact, currentUserId, pactSheetPartnerId, calculateResonanceWith]);

  if (!isPactSheetOpen) return null;

  const cycleSnapHeight = () => {
    audioEngine.playSubBass(60, 0.1);
    setSnapHeight((prev) => {
      if (prev === "peek") return "half";
      if (prev === "half") return "full";
      return "half";
    });
  };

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
    sensual_slow: language === "es" ? "🔥 Sensual & Pausado" : "🔥 Sensual & Slow",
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
    "420_friendly": language === "es" ? "Cannabis / Flores 🌿" : "Cannabis Friendly 🌿",
  };

  const exitProtocolOptions: { id: ExitProtocol; label: string; desc: string; icon: string }[] = [
    {
      id: "fast_encounter",
      label: language === "es" ? "Al grano: sin sobremesa" : "Fast Encounter",
      desc: language === "es" ? "Acción puntual y retiro inmediato; sin vueltas." : "Prompt action, immediate departure.",
      icon: "⚡",
    },
    {
      id: "chill_cuddle",
      label: language === "es" ? "Bajada tranqui & ducha" : "Chill & Cuddle",
      desc: language === "es" ? "Post-encuentro tranquilo de 20 a 30 minutos." : "Relaxed 20-30 min cooldown post-encounter.",
      icon: "🫂",
    },
    {
      id: "sleepover",
      label: language === "es" ? "Quedarse a dormir" : "Sleepover",
      desc: language === "es" ? "Posibilidad de dormir juntos si la química acompaña." : "Stay overnight if mutual chemistry flows.",
      icon: "🌙",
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
        prepUEqualsU: protection === "bareback_prep" || protection === "prep_doxypep",
      },
      timeWindow: {
        start: now,
        end: now + durationMinutes * 60 * 1000,
      },
    });

    await acceptPact(pact.id);
    setIsAcceptedLocally(true);

    // Activación encadenada: Si hospeda el compañero y se activó 'En Camino'
    if (isEnRouteEnabled && partnerProfile) {
      startEnRoute(partnerProfile, etaMinutes);
    }
  };

  const getContainerHeightClass = () => {
    switch (snapHeight) {
      case "peek":
        return "h-[26vh] min-h-[190px]";
      case "half":
        return "h-[56vh] min-h-[380px]";
      case "full":
      default:
        return "h-[92dvh] sm:h-[86vh]";
    }
  };

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      <div
        data-testid="tactical-pact-sheet"
        role="dialog"
        aria-modal="true"
        aria-label={language === "es" ? "El Pacto" : "The Pact"}
        onClick={(e) => {
          if (e.target === e.currentTarget) closePactSheet();
        }}
        style={{ zIndex: 10000 }}
        className="fixed inset-0 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/85 backdrop-blur-md select-none overflow-hidden overscroll-none"
      >
        <motion.div
          initial={{ opacity: 0, y: 120 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 120 }}
          transition={{ type: "spring", damping: 26, stiffness: 290 }}
          data-snap={snapHeight}
          className={`tactical-pact-sheet-container relative w-full max-w-xl bg-obsidian-surface border border-electricViolet/40 rounded-t-3xl sm:rounded-3xl shadow-[0_0_50px_rgba(139,92,246,0.3)] flex flex-col overflow-hidden transition-all duration-300 ${
            snapHeight === "peek" ? "h-[26vh]" : snapHeight === "half" ? "h-[56vh]" : "h-[88dvh] max-h-[88dvh] sm:h-[86dvh] sm:max-h-[86dvh]"
          }`}
        >
          {/* Manija de Arrastre Táctil (Thumb Zone Drag Handle) */}
          <div
            data-testid="pact-sheet-drag-handle"
            onClick={cycleSnapHeight}
            className="w-full pt-3 pb-1 flex flex-col items-center justify-center cursor-pointer select-none bg-obsidian-deep/80 hover:bg-obsidian-deep transition-colors shrink-0"
            title={language === "es" ? "Tocá para alternar altura de la ventana" : "Tap to toggle sheet height"}
          >
            <div className="w-12 h-1.5 rounded-full bg-white/30 hover:bg-white/60 transition-colors mb-1.5" />
            <div className="flex items-center gap-2 text-[9px] font-mono text-neutral-400">
              <span
                onClick={(e) => {
                  e.stopPropagation();
                  setSnapHeight("peek");
                }}
                className={`px-1.5 py-0.2 rounded cursor-pointer ${
                  snapHeight === "peek" ? "bg-electricViolet text-white font-bold" : "hover:text-white"
                }`}
              >
                25%
              </span>
              <span>•</span>
              <span
                onClick={(e) => {
                  e.stopPropagation();
                  setSnapHeight("half");
                }}
                className={`px-1.5 py-0.2 rounded cursor-pointer ${
                  snapHeight === "half" ? "bg-electricViolet text-white font-bold" : "hover:text-white"
                }`}
              >
                50%
              </span>
              <span>•</span>
              <span
                onClick={(e) => {
                  e.stopPropagation();
                  setSnapHeight("full");
                }}
                className={`px-1.5 py-0.2 rounded cursor-pointer ${
                  snapHeight === "full" ? "bg-electricViolet text-white font-bold" : "hover:text-white"
                }`}
              >
                100%
              </span>
            </div>
          </div>

          {/* Header Unificado */}
          <div className="flex items-center justify-between p-3.5 sm:p-4 border-b border-white/10 bg-gradient-to-r from-purple-950/40 via-obsidian-deep to-obsidian-surface shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-electricViolet/20 border border-electricViolet/50 flex items-center justify-center text-electricViolet">
                <ShieldCheck className="w-5 h-5 stroke-[2.5]" />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-mono font-black uppercase tracking-wider text-white flex items-center gap-2">
                  <span>EL PACTO TÁCTICO</span>
                  <span className="text-[9px] font-mono px-2 py-0.2 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    {isAcceptedLocally ? "SELLADO" : "BORRADOR"}
                  </span>
                </h2>
                <p className="text-[11px] text-neutral-400 font-sans">
                  {language === "es"
                    ? `Sintonía bilateral con ${partnerName}`
                    : `Bilateral agreement with ${partnerName}`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={cycleSnapHeight}
                className="w-7 h-7 rounded-full bg-neutral-900 border border-white/10 flex items-center justify-center text-neutral-400 hover:text-white transition-colors cursor-pointer"
                aria-label="Alternar altura"
              >
                {snapHeight === "full" ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
              </button>

              <button
                type="button"
                onClick={closePactSheet}
                aria-label="Cerrar El Pacto"
                className="w-7 h-7 rounded-full bg-neutral-900 border border-white/10 flex items-center justify-center text-neutral-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* PIN Destacado si el pacto ya fue acordado */}
          {isAcceptedLocally && existingPact?.rendezvousPin && (
            <div className="p-3 bg-emerald-950/30 border-b border-emerald-500/30 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <div className="min-w-0">
                  <span className="font-mono text-[10px] text-emerald-300 font-bold uppercase block truncate">
                    PIN BILATERAL ACTIVO
                  </span>
                  <p className="text-[10px] text-neutral-400 truncate">
                    {language === "es" ? "Verificación presencial en persona" : "In-person mutual handshake"}
                  </p>
                </div>
              </div>
              <div className="px-3 py-1 rounded-xl bg-obsidian border border-emerald-500/50 text-right shrink-0">
                <span className="text-base sm:text-lg font-mono font-black tracking-widest text-emerald-300">
                  {existingPact.rendezvousPin}
                </span>
              </div>
            </div>
          )}

          {/* Cuerpo Scrollable con los módulos unificados */}
          <div
            ref={pactBodyScrollRef}
            className="p-4 space-y-4 overflow-y-auto overscroll-contain flex-1 min-h-0 touch-pan-y custom-scrollbar text-xs select-none"
          >
            {/* MODO EXPRESS (1-TAP): RESUMEN PREACORDADO CON ACCESO DIRECTO */}
            <div className="p-3 bg-gradient-to-br from-purple-950/40 via-obsidian-deep to-obsidian-card rounded-2xl border border-white/10 flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="font-mono text-xs font-black uppercase text-white tracking-wider">
                    {language === "es" ? "Pacto Express (1-Tap)" : "Express Match (1-Tap)"}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playPulse();
                    setIsCustomizingDetails(!isCustomizingDetails);
                  }}
                  className="font-mono text-[10px] text-electricViolet-glow hover:text-white px-2.5 py-1 rounded-lg bg-electricViolet/15 border border-electricViolet/30 transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <span>{isCustomizingDetails ? (language === "es" ? "Cerrar detalles ▴" : "Collapse ▴") : (language === "es" ? "Personalizar detalles ▾" : "Customize ▾")}</span>
                </button>
              </div>

              {/* Chips de Resumen Táctico */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-[10px] font-mono">
                <div className="p-1.5 rounded-lg bg-black/40 border border-white/5 truncate">
                  <span className="text-neutral-500 block text-[9px] uppercase">Lugar</span>
                  <span className="text-white font-bold truncate block">{hostChoice === "me" ? "Pongo casa 🏠" : `Hospeda ${partnerName}`}</span>
                </div>
                <div className="p-1.5 rounded-lg bg-black/40 border border-white/5 truncate">
                  <span className="text-neutral-500 block text-[9px] uppercase">Despedida</span>
                  <span className="text-white font-bold truncate block">{exitProtocolOptions.find(o => o.id === exitProtocol)?.label}</span>
                </div>
                <div className="p-1.5 rounded-lg bg-black/40 border border-white/5 truncate">
                  <span className="text-neutral-500 block text-[9px] uppercase">Prácticas</span>
                  <span className="text-emerald-400 font-bold truncate block">{protectionLabels[protection]}</span>
                </div>
                <div className="p-1.5 rounded-lg bg-black/40 border border-white/5 truncate">
                  <span className="text-neutral-500 block text-[9px] uppercase">Palabra Clave</span>
                  <span className="text-red-400 font-black block">{safetyWord}</span>
                </div>
              </div>
            </div>

            {/* SECCIONES DETALLADAS (Expandibles para afinar acuerdos puntuales) */}
            {isCustomizingDetails && (
              <div className="space-y-4 pt-1 animate-in fade-in duration-200">
                {/* 1. PROTOCOLO DE SALIDA */}
                <div>
                  <div className="flex items-center gap-1.5 mb-2 font-mono text-[11px] font-bold text-neutral-300 uppercase tracking-wider">
                    <Clock className="w-3.5 h-3.5 text-electricViolet" />
                    <span>{language === "es" ? "1. Cómo nos despedimos" : "1. Exit Protocol"}</span>
                  </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {exitProtocolOptions.map((opt) => {
                  const isSelected = exitProtocol === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        audioEngine.playSubBass(55, 0.15);
                        setExitProtocol(opt.id);
                      }}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                        isSelected
                          ? "bg-purple-950/50 border-electricViolet text-white shadow-[0_0_15px_rgba(139,92,246,0.3)] ring-1 ring-electricViolet"
                          : "bg-neutral-900/60 border-neutral-800 text-neutral-400 hover:border-neutral-700 hover:text-neutral-200"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-base">{opt.icon}</span>
                        <div
                          className={`w-3 h-3 rounded-full border flex items-center justify-center ${
                            isSelected
                              ? "border-electricViolet bg-electricViolet"
                              : "border-neutral-600"
                          }`}
                        >
                          {isSelected && <span className="w-1 h-1 rounded-full bg-white" />}
                        </div>
                      </div>
                      <span className="font-mono text-[11px] font-bold text-white block">
                        {opt.label}
                      </span>
                      <p className="text-[10px] text-neutral-400 font-sans leading-tight mt-0.5">
                        {opt.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. PRE-FLIGHT CHECKLIST (Sintonía, Barrera & Sustancias) */}
            <div className="pt-2 border-t border-white/5 space-y-3">
              <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-neutral-300 uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-electricViolet" />
                <span>2. Sintonía Previa (Pre-Flight Checklist)</span>
              </div>

              {/* Ritmo / Tempo */}
              <div>
                <span className="font-mono text-[10px] text-neutral-400 uppercase block mb-1.5">
                  {language === "es" ? "Ritmo Deseado:" : "Encounter Tempo:"}
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {(["fast_carnal", "sensual_slow", "rough_dom", "chill"] as PreFlightTempo[]).map((tId) => {
                    const isSelected = tempo === tId;
                    return (
                      <button
                        key={tId}
                        type="button"
                        onClick={() => {
                          audioEngine.playSubBass(50, 0.1);
                          setTempo(tId);
                        }}
                        className={`p-2 rounded-xl border text-center font-mono text-[10px] font-bold transition-all cursor-pointer ${
                          isSelected
                            ? "bg-purple-950/60 border-electricViolet text-white shadow-violet-soft"
                            : "bg-neutral-900/60 border-neutral-800 text-neutral-400 hover:border-neutral-700"
                        }`}
                      >
                        {tempoLabels[tId]}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Protección y Barrera */}
              <div>
                <span className="font-mono text-[10px] text-neutral-400 uppercase block mb-1.5">
                  {language === "es" ? "Salud & Protección Acordada:" : "Protection & Barrier:"}
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {(["bareback_prep", "prep_doxypep", "condoms", "discuss"] as PreFlightProtection[]).map((pId) => {
                    const isSelected = protection === pId;
                    return (
                      <button
                        key={pId}
                        type="button"
                        onClick={() => {
                          audioEngine.playSubBass(50, 0.1);
                          setProtection(pId);
                        }}
                        className={`p-2 rounded-xl border text-center font-mono text-[10px] font-bold transition-all cursor-pointer ${
                          isSelected
                            ? "bg-emerald-950/60 border-emerald-500 text-emerald-300 shadow-sm"
                            : "bg-neutral-900/60 border-neutral-800 text-neutral-400 hover:border-neutral-700"
                        }`}
                      >
                        {protectionLabels[pId]}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Vibe / Sustancias */}
              <div>
                <span className="font-mono text-[10px] text-neutral-400 uppercase block mb-1.5">
                  {language === "es" ? "Ambiente & Sustancias:" : "Substances & Vibe:"}
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {(["100_sober", "drinks", "420_friendly"] as PreFlightVibe[]).map((vId) => {
                    const isSelected = vibe === vId;
                    return (
                      <button
                        key={vId}
                        type="button"
                        onClick={() => {
                          audioEngine.playSubBass(50, 0.1);
                          setVibe(vId);
                        }}
                        className={`p-2 rounded-xl border text-center font-mono text-[10px] font-bold transition-all cursor-pointer ${
                          isSelected
                            ? "bg-amber-950/60 border-amber-500 text-amber-300 shadow-sm"
                            : "bg-neutral-900/60 border-neutral-800 text-neutral-400 hover:border-neutral-700"
                        }`}
                      >
                        {vibeLabels[vId]}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 3. FICHA DE HOSPEDAJE & LOGÍSTICA DE ESPACIO (Host Card) */}
            <div className="pt-2 border-t border-white/5 space-y-3">
              <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-neutral-300 uppercase tracking-wider">
                <Home className="w-3.5 h-3.5 text-electricViolet" />
                <span>3. Ficha de Hospedaje & Espacio (Host Card)</span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: "me", label: "Hospedo yo 🏠" },
                  { id: "partner", label: `Hospeda ${partnerName.slice(0, 10)} 📍` },
                  { id: "neutral", label: "Punto neutral 🏨" },
                ].map((choice) => {
                  const isSelected = hostChoice === choice.id;
                  return (
                    <button
                      key={choice.id}
                      type="button"
                      onClick={() => {
                        audioEngine.playSubBass(50, 0.15);
                        setHostChoice(choice.id as any);
                      }}
                      className={`py-2 px-1.5 rounded-xl border text-center font-mono text-[11px] font-bold transition-all cursor-pointer ${
                        isSelected
                          ? "bg-electricViolet/20 border-electricViolet text-electricViolet-glow"
                          : "bg-neutral-900/40 border-neutral-800 text-neutral-400 hover:border-neutral-700"
                      }`}
                    >
                      {choice.label}
                    </button>
                  );
                })}
              </div>

              {/* Comodidades declaradas */}
              <div>
                <span className="font-mono text-[10px] text-neutral-400 uppercase block mb-1">
                  {language === "es" ? "Comodidades del Espacio:" : "Space Amenities:"}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {availableAmenities.map((amenity) => {
                    const isChecked = selectedAmenities.includes(amenity);
                    return (
                      <button
                        key={amenity}
                        type="button"
                        onClick={() => toggleAmenity(amenity)}
                        className={`px-2.5 py-1 rounded-lg border font-mono text-[10px] transition-all cursor-pointer flex items-center gap-1.5 ${
                          isChecked
                            ? "bg-emerald-950/40 border-emerald-500/50 text-emerald-300 shadow-sm"
                            : "bg-neutral-900 border-neutral-800 text-neutral-500 hover:border-neutral-700"
                        }`}
                      >
                        <span>{isChecked ? "✓" : "+"}</span>
                        <span>{amenity}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 4. WAYPOINTS SEGUROS EN 2 FASES & EN CAMINO */}
            <div className="pt-2 border-t border-white/5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-neutral-300 uppercase tracking-wider">
                  <MapPin className="w-3.5 h-3.5 text-electricViolet" />
                  <span>4. Waypoint en 2 Fases (Anti-Doxxing)</span>
                </div>
                <span className="text-[9px] font-mono px-2 py-0.2 rounded bg-purple-950/50 text-electricViolet-glow border border-electricViolet/30 font-bold uppercase">
                  SEGURO
                </span>
              </div>

              {/* Fase 1: Esquina pública */}
              <div className="p-2.5 rounded-xl bg-black/60 border border-white/10 space-y-1">
                <span className="text-[9px] font-mono text-electricViolet-glow font-bold uppercase flex items-center gap-1">
                  <span>📍 FASE 1: ESQUINA DE APROXIMACIÓN PÚBLICA</span>
                </span>
                {hostChoice === "me" ? (
                  <input
                    type="text"
                    value={phase1Corner}
                    onChange={(e) => setPhase1Corner(e.target.value)}
                    placeholder="Ej: Av. Santa Fe y Scalabrini Ortiz"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-2.5 py-1.5 text-white font-mono text-xs focus:outline-none focus:border-electricViolet"
                  />
                ) : (
                  <p className="text-xs font-mono text-white">
                    {phase1Corner || "Esquina convenida en la zona"}
                  </p>
                )}
              </div>

              {/* Fase 2: Domicilio exacto / Timbre con candado */}
              <div className="p-2.5 rounded-xl bg-neutral-900/60 border border-dashed border-white/20 space-y-1">
                <span className="text-[9px] font-mono text-neutral-400 font-bold uppercase flex items-center gap-1">
                  <Lock className="w-3 h-3 text-neutral-400" />
                  <span>🔒 FASE 2: PISO, DEPTO & TIMBRE (BLOQUEADO HASTA &lt;100M)</span>
                </span>
                {hostChoice === "me" ? (
                  <input
                    type="text"
                    value={phase2Address}
                    onChange={(e) => setPhase2Address(e.target.value)}
                    placeholder="Piso 4 Depto B, timbre 'García'"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-2.5 py-1.5 text-white font-mono text-xs focus:outline-none focus:border-electricViolet"
                  />
                ) : (
                  <p className="text-[10px] text-neutral-400 font-mono">
                    {language === "es"
                      ? "El piso y timbre se liberarán automáticamente cuando estés a menos de 100m de la esquina."
                      : "Exact floor and buzzer unlock automatically when you are within <100m of the corner."}
                  </p>
                )}
              </div>

              {/* Botón de En Camino */}
              {hostChoice === "partner" && partnerProfile && (
                <div className="p-2.5 rounded-xl bg-purple-950/30 border border-purple-500/20 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Car className="w-4 h-4 text-electricViolet animate-pulse" />
                    <div>
                      <span className="font-mono text-[10px] font-bold text-white block">
                        {language === "es" ? "Avisar que salí (En Camino)" : "Share En Route status"}
                      </span>
                      <span className="text-[9px] font-mono text-neutral-400">
                        {isEnRouteEnabled ? "ETA 15 min activo ✓" : "Comparte tu arribo en tiempo real"}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playPulse();
                      setIsEnRouteEnabled(!isEnRouteEnabled);
                    }}
                    className={`px-3 py-1 rounded-lg font-mono text-[10px] font-bold transition-all cursor-pointer ${
                      isEnRouteEnabled
                        ? "bg-mintNeon text-obsidian-deep font-black shadow-mint-glow"
                        : "bg-white/10 hover:bg-white/20 text-white"
                    }`}
                  >
                    {isEnRouteEnabled ? "ACTIVO" : "ACTIVAR"}
                  </button>
                </div>
              )}
            </div>

            {/* 5. VENTANA ESTIMADA & PALABRA DE SALIDA */}
            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/5">
              <div>
                <label className="font-mono text-[10px] font-bold uppercase text-neutral-400 block mb-1">
                  Ventana Estimada:
                </label>
                <select
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-2.5 py-2 text-white font-mono text-xs focus:outline-none focus:border-electricViolet"
                >
                  <option value={45}>45 minutos</option>
                  <option value={90}>1 hora y media</option>
                  <option value={180}>3 horas</option>
                  <option value={480}>Toda la noche</option>
                </select>
              </div>

              <div>
                <label className="font-mono text-[10px] font-bold uppercase text-neutral-400 block mb-1 flex items-center gap-1">
                  <Key className="w-3 h-3 text-red-400" />
                  <span>{language === "es" ? "Palabra de seguridad:" : "Safety Word:"}</span>
                </label>
                <input
                  type="text"
                  value={safetyWord}
                  onChange={(e) => setSafetyWord(e.target.value.toUpperCase())}
                  placeholder="ROJO"
                  maxLength={12}
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-2.5 py-2 text-red-400 font-mono font-black text-xs uppercase focus:outline-none focus:border-red-500"
                />
              </div>
            </div>
            </div>
            )}
          </div>

          {/* Footer Fijo con Swipe-to-Sign */}
          <div className="p-3.5 sm:p-4 pb-[calc(1rem+env(safe-area-inset-bottom,8px))] border-t border-white/10 bg-obsidian-deep shrink-0 space-y-2">
            <SwipeToAcceptButton
              onAccept={handleAcceptSwipe}
              isAccepted={isAcceptedLocally}
              label={language === "es" ? "Deslizá para confirmar el encuentro" : "Slide to Confirm Encounter"}
            />
            <p className="text-[10px] text-center font-mono text-neutral-500">
              {isAcceptedLocally
                ? "Pacto sellado mutuamente ✓ Ambos pueden cancelarlo en cualquier momento."
                : "Al deslizar, confirman consentimiento, sintonía de prácticas y respeto mutuo."}
            </p>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>,
    document.body
  );
};
