"use client";

import React from "react";
import { useEco } from "@/context/VesselContext";
import { Radio, Mic, Volume2, ArrowRight } from "lucide-react";

export const EcoCardInline: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { todayPrompt, isEchoLive, hoursRemaining, openEcoModal, hasContributed } = useEco();

  if (compact) {
    return (
      <button
        type="button"
        onClick={openEcoModal}
        className="w-full px-3 py-2 rounded-2xl bg-gradient-to-r from-amber-950/40 via-obsidian-surface to-amber-950/40 border border-amber-500/40 flex items-center justify-between text-left hover:border-amber-400 transition-all cursor-pointer group shadow-[0_0_15px_rgba(245,158,11,0.15)]"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-7 h-7 rounded-xl bg-amber-500/20 border border-amber-500/50 flex items-center justify-center text-amber-400 shrink-0">
            <Radio className="w-4 h-4 animate-pulse" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-mono font-black text-amber-400 uppercase tracking-wider">
                ECO 20:00
              </span>
              {isEchoLive && (
                <span className="w-1.5 h-1.5 rounded-full bg-bloodNeon animate-ping" />
              )}
            </div>
            <p className="text-xs font-mono text-neutral-200 truncate font-semibold">
              {todayPrompt.questionPrompt}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 text-[11px] font-mono text-amber-400 shrink-0 ml-2">
          <span>{hasContributed ? "Escuchar" : "Grabar"}</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </div>
      </button>
    );
  }

  return (
    <div className="w-full p-4 rounded-3xl bg-gradient-to-br from-obsidian-surface via-amber-950/20 to-obsidian-deep border border-amber-500/30 shadow-[0_0_25px_rgba(245,158,11,0.12)] space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-[10px] font-mono font-bold text-amber-400 flex items-center gap-1">
            <Radio className="w-3 h-3 animate-pulse" />
            RITUAL 20:00
          </span>
          {isEchoLive && (
            <span className="text-[10px] font-mono text-bloodNeon font-bold uppercase">
              • EN VIVO
            </span>
          )}
        </div>
        <span className="text-[11px] font-mono text-neutral-400">
          {todayPrompt.totalAnswers} voces hoy
        </span>
      </div>

      <div className="space-y-1">
        <p className="text-xs font-mono text-amber-300/80 uppercase">Pregunta del día</p>
        <h4 className="text-sm font-bold font-mono text-white leading-snug">
          &ldquo;{todayPrompt.questionPrompt}&rdquo;
        </h4>
      </div>

      <div className="flex items-center justify-between pt-1 border-t border-white/10">
        <span className="text-[10px] font-mono text-neutral-400">
          Vence en {hoursRemaining}h • Audio efímero
        </span>

        <button
          type="button"
          onClick={openEcoModal}
          className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black text-xs font-mono font-bold flex items-center gap-1.5 transition-all shadow-[0_0_15px_rgba(245,158,11,0.4)] active:scale-95"
        >
          {hasContributed ? (
            <>
              <Volume2 className="w-3.5 h-3.5" />
              Escuchar Cámara
            </>
          ) : (
            <>
              <Mic className="w-3.5 h-3.5" />
              Sumar mi Voz
            </>
          )}
        </button>
      </div>
    </div>
  );
};
