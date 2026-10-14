"use client";

import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { usePact, useSettings, useCircleOptional } from "@/context/VesselContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";

interface PactBannerHeaderProps {
  chatId: string;
  partnerId: string;
}

export const PactBannerHeader: React.FC<PactBannerHeaderProps> = ({
  chatId,
  partnerId,
}) => {
  const { getPactByChatId, openPactSheet, completePact, cancelPact } = usePact();
  const circleCtx = useCircleOptional();
  const { language } = useSettings();
  const [showPin, setShowPin] = useState(false);
  const [isFinishing, setIsFinishing] = useState(false);

  const pact = getPactByChatId(chatId);

  if (!pact || pact.status === "completed" || pact.status === "expired") {
    return null;
  }

  const isDraft = pact.status === "draft";
  const isAccepted = pact.status === "accepted" || pact.status === "in_progress";

  const exitLabels: Record<string, string> = {
    fast_encounter: language === "es" ? "⏱️ Sin sobremesa" : "⏱️ Fast Exit",
    chill_cuddle: language === "es" ? "🫂 Ducha & charla" : "🫂 Chill Cuddle",
    sleepover: language === "es" ? "🌙 Pasar la noche" : "🌙 Sleepover",
  };

  const handleFinish = () => {
    audioEngine.playSubBass(50, 0.3);
    audioEngine.triggerTacticalPulse();
    completePact(pact.id, "Encuentro concluido con respeto mutuo.");
    setIsFinishing(false);
    circleCtx?.openMorningModal(pact);
  };

  const handleCancel = () => {
    audioEngine.playSubBass(40, 0.2);
    cancelPact(pact.id);
    setIsFinishing(false);
  };

  return (
    <div
      data-testid="pact-banner-header"
      className="w-full px-3 py-1.5 bg-gradient-to-r from-electricViolet/20 via-obsidian-surface to-mintNeon/10 border-b border-mintNeon/40 flex items-center justify-between gap-2 text-xs z-10 shadow-md shrink-0 backdrop-blur-md"
    >
      {/* Lado Izquierdo: Estado e Información Táctica */}
      <div className="flex items-center gap-2 min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="relative flex h-2 w-2">
            <span
              className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                isAccepted ? "bg-mintNeon" : "bg-electricViolet"
              }`}
            />
            <span
              className={`relative inline-flex rounded-full h-2 w-2 ${
                isAccepted ? "bg-mintNeon" : "bg-electricViolet-glow"
              }`}
            />
          </span>
          <span className="font-mono text-[10px] font-black uppercase tracking-wider text-mintNeon">
            {isAccepted
              ? language === "es"
                ? "PACTO ACTIVO"
                : "PACT ACTIVE"
              : language === "es"
              ? "PACTO PROPUESTO"
              : "PACT PROPOSED"}
          </span>
        </div>

        <span className="text-neutral-500 text-[10px]">•</span>

        {/* Protocolo de Salida Acordado */}
        <span className="text-[10px] font-mono text-electricViolet-glow truncate">
          {exitLabels[pact.exitProtocol] || pact.exitProtocol}
        </span>

        {/* PIN de Rendezvous */}
        {isAccepted && pact.rendezvousPin && (
          <>
            <span className="text-neutral-500 text-[10px]">•</span>
            <button
              type="button"
              onClick={() => {
                audioEngine.playSubBass(70, 0.1);
                setShowPin(!showPin);
              }}
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-mintNeon/15 border border-mintNeon/40 text-[9.5px] font-mono font-bold text-mintNeon hover:border-mintNeon transition-colors cursor-pointer"
            >
              <span>PIN:</span>
              <span className="tracking-widest">
                {showPin ? pact.rendezvousPin : "••••"}
              </span>
              {showPin ? (
                <EyeOff className="w-2.5 h-2.5 opacity-60" />
              ) : (
                <Eye className="w-2.5 h-2.5 opacity-60" />
              )}
            </button>
          </>
        )}
      </div>

      {/* Lado Derecho: Acciones Tácticas */}
      <div className="flex items-center gap-1.5 shrink-0">
        {isFinishing ? (
          <div className="flex items-center gap-1 bg-neutral-900 border border-neutral-700 rounded-lg p-0.5">
            <button
              onClick={handleFinish}
              className="px-2 py-0.5 bg-mintNeon/20 border border-mintNeon/60 hover:bg-mintNeon/30 text-mintNeon font-mono text-[9px] rounded font-bold transition-colors cursor-pointer"
            >
              Confirmar Fin
            </button>
            <button
              onClick={() => setIsFinishing(false)}
              className="px-1.5 py-0.5 text-neutral-400 hover:text-white font-mono text-[9px] cursor-pointer"
            >
              Volver
            </button>
          </div>
        ) : (
          <>
            <button
              type="button"
              onClick={() => {
                audioEngine.playSubBass(60, 0.2);
                openPactSheet(chatId, partnerId);
              }}
              className="px-2 py-0.5 rounded-lg bg-electricViolet/20 border border-electricViolet/50 text-electricViolet-glow hover:bg-electricViolet/30 font-mono text-[9.5px] font-bold transition-all cursor-pointer"
            >
              {isAccepted ? "Ver Pacto" : "Revisar"}
            </button>

            {isAccepted && (
              <button
                type="button"
                onClick={() => setIsFinishing(true)}
                className="px-1.5 py-0.5 rounded-lg bg-neutral-900/80 border border-neutral-800 text-neutral-400 hover:text-bloodNeon hover:border-bloodNeon/40 font-mono text-[9.5px] transition-colors cursor-pointer"
              >
                Terminar
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
};
