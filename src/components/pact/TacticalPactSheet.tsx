"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ShieldCheck, Clock, Home, Lock, AlertTriangle, Key } from "lucide-react";
import { ExitProtocol, EncounterPact } from "@/types/vessel";
import {
  usePact,
  useAuth,
  useSettings,
  useRadarMatrix,
} from "@/context/VesselContext";
import { SwipeToAcceptButton } from "./SwipeToAcceptButton";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";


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

  const { currentUserUid, myProfile } = useAuth();
  const { language } = useSettings();
  const { profiles } = useRadarMatrix();

  const currentUserId = currentUserUid || "my_profile_user";

  const partnerProfile = profiles.find((p) => p.id === pactSheetPartnerId);
  const partnerName = partnerProfile?.codename || "Compañero";

  const existingPact = pactSheetChatId ? getPactByChatId(pactSheetChatId) : undefined;

  const [exitProtocol, setExitProtocol] = useState<ExitProtocol>(
    existingPact?.exitProtocol || "fast_encounter"
  );
  const [hostChoice, setHostChoice] = useState<"me" | "partner" | "neutral">(
    existingPact?.hostLocation.hostUserId === currentUserId ? "me" : "partner"
  );
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(
    existingPact?.hostLocation.amenities || ["Ducha lista", "Toallas limpias"]
  );
  const [safetyWord, setSafetyWord] = useState<string>(
    existingPact?.safetyWord || "ROJO"
  );
  const [durationMinutes, setDurationMinutes] = useState<number>(90);
  const [isAcceptedLocally, setIsAcceptedLocally] = useState<boolean>(
    existingPact?.status === "accepted" || existingPact?.status === "in_progress"
  );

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
    }
  }, [existingPact, currentUserId]);

  if (!isPactSheetOpen) return null;

  const toggleAmenity = (amenity: string) => {
    audioEngine.playSubBass(50, 0.15);
    setSelectedAmenities((prev) =>
      prev.includes(amenity)
        ? prev.filter((a) => a !== amenity)
        : [...prev, amenity]
    );
  };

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
      },
      timeWindow: {
        start: now,
        end: now + durationMinutes * 60 * 1000,
      },
    });

    await acceptPact(pact.id);
    setIsAcceptedLocally(true);
  };

  const exitProtocolOptions: { id: ExitProtocol; label: string; desc: string; icon: string }[] = [
    {
      id: "fast_encounter",
      label: language === "es" ? "Sin sobremesa" : "Fast Encounter",
      desc: language === "es" ? "Acción puntual y retiro inmediato; sin vueltas." : "Prompt action, immediate departure.",
      icon: "⚡",
    },
    {
      id: "chill_cuddle",
      label: language === "es" ? "Ducha & charla" : "Chill & Cuddle",
      desc: language === "es" ? "Post-encuentro tranquilo de 20 a 30 minutos." : "Relaxed 20-30 min cooldown post-encounter.",
      icon: "🫂",
    },
    {
      id: "sleepover",
      label: language === "es" ? "Pasar la noche" : "Sleepover",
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
  ];

  return (
    <AnimatePresence>
      <div
        data-testid="tactical-pact-sheet"
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/85 backdrop-blur-md"
      >
        <motion.div
          initial={{ opacity: 0, y: 100 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 100 }}
          transition={{ type: "spring", damping: 25, stiffness: 280 }}
          className="relative w-full max-w-lg bg-obsidian-surface border border-electricViolet/40 sm:rounded-3xl rounded-t-3xl shadow-[0_0_50px_rgba(139,92,246,0.25)] flex flex-col max-h-[92vh] overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-white/10 bg-gradient-to-r from-purple-950/40 via-obsidian-deep to-obsidian-surface shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-electricViolet/20 border border-electricViolet/50 flex items-center justify-center text-electricViolet">
                <ShieldCheck className="w-5 h-5 stroke-[2.5]" />
              </div>
              <div>
                <h2 className="text-base font-mono font-black uppercase tracking-wider text-white flex items-center gap-2">
                  <span>EL PACTO</span>
                  <span className="text-[10px] font-sans px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    Táctico
                  </span>
                </h2>
                <p className="text-[11px] text-neutral-400 font-sans">
                  {language === "es"
                    ? `Sintonía bilateral con ${partnerName}`
                    : `Bilateral agreement with ${partnerName}`}
                </p>
              </div>
            </div>

            <button
              onClick={closePactSheet}
              aria-label="Cerrar El Pacto"
              className="w-8 h-8 rounded-full bg-neutral-900 border border-white/10 flex items-center justify-center text-neutral-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Cuerpo Scrollable */}
          <div className="p-4 space-y-5 overflow-y-auto custom-scrollbar flex-1 text-xs">
            {/* 1. Protocolo de Salida */}
            <div>
              <div className="flex items-center gap-1.5 mb-2 font-mono text-[11px] font-bold text-neutral-300 uppercase tracking-wider">
                <Clock className="w-3.5 h-3.5 text-electricViolet" />
                <span>Protocolo de Salida (Exit Protocol)</span>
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

            {/* 2. Hospedaje y Comodidades */}
            <div>
              <div className="flex items-center gap-1.5 mb-2 font-mono text-[11px] font-bold text-neutral-300 uppercase tracking-wider">
                <Home className="w-3.5 h-3.5 text-electricViolet" />
                <span>Logística de Espacio</span>
              </div>
              <div className="grid grid-cols-3 gap-2 mb-3">
                {[
                  { id: "me", label: "Hospedo yo" },
                  { id: "partner", label: `Hospeda ${partnerName.slice(0, 10)}` },
                  { id: "neutral", label: "Punto neutral" },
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

              {/* Chips de comodidades */}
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

            {/* 3. Duración estimada & Safe-word */}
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
                  <span>Palabra de Salida:</span>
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

            {/* PIN de Rendezvous si ya fue aceptado */}
            {isAcceptedLocally && existingPact?.rendezvousPin && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-3 rounded-2xl bg-emerald-950/30 border border-emerald-500/40 text-center space-y-1"
              >
                <span className="font-mono text-[10px] uppercase text-emerald-400 font-bold tracking-widest block">
                  PIN DE ENCUENTRO PRESENCIAL
                </span>
                <span className="text-2xl font-mono font-black tracking-widest text-emerald-300">
                  {existingPact.rendezvousPin}
                </span>
                <p className="text-[10px] text-neutral-400 font-sans">
                  Compartan este PIN al verse en persona para verificar presencia mutua.
                </p>
              </motion.div>
            )}
          </div>

          {/* Footer de Aceptación con Deslizador */}
          <div className="p-4 border-t border-white/10 bg-obsidian-deep shrink-0 space-y-2">
            <SwipeToAcceptButton
              onAccept={handleAcceptSwipe}
              isAccepted={isAcceptedLocally}
              label={language === "es" ? "Deslizá para Aceptar" : "Slide to Accept"}
            />
            <p className="text-[10px] text-center font-mono text-neutral-500">
              {isAcceptedLocally
                ? "Pacto sellado mutuamente ✓ Ambos pueden cancelarlo en cualquier momento."
                : "Al aceptar, ambos confirman consentimiento, protocolo de salida y respeto mutuo."}
            </p>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
