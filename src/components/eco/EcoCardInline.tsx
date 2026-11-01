"use client";

import React from "react";
import { useEco } from "@/context/VesselContext";
import { Radio, Mic, Volume2, ArrowRight } from "lucide-react";
import { StealthButton, StealthBadge, StealthCard } from "@/components/ui";

export const EcoCardInline: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { todayPrompt, isEchoLive, hoursRemaining, openEcoModal, hasContributed } = useEco();

  if (compact) {
    return (
      <StealthCard
        onClick={openEcoModal}
        tone="amber"
        padding="none"
        radius="lg"
        soundEffect="none"
        className="w-full px-3.5 py-2.5 min-h-[44px] liquid-glass-sheet border-none flex items-center justify-between text-left group shadow-card text-glass-primary"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-[14px] bg-amber-500/20 border-0 flex items-center justify-center text-amber-400 shrink-0">
            <Radio className="w-4 h-4 animate-pulse" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-sans font-bold text-amber-400 tracking-[-0.01em]">
                Eco 20:00
              </span>
              {isEchoLive && (
                <span className="w-1.5 h-1.5 rounded-full bg-bloodNeon animate-ping" aria-hidden="true" />
              )}
            </div>
            <p className="text-xs font-sans text-glass-primary truncate font-medium tracking-[-0.01em]">
              {todayPrompt.questionPrompt}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 text-xs font-sans font-semibold text-amber-400 shrink-0 ml-2">
          <span>{hasContributed ? "Escuchar" : "Grabar"}</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
        </div>
      </StealthCard>
    );
  }

  return (
    <StealthCard
      tone="surface"
      padding="md"
      radius="xl"
      className="w-full liquid-glass-sheet border-none space-y-3 text-glass-primary shadow-card"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <StealthBadge
            variant="amber"
            size="sm"
            icon={<Radio className="w-3 h-3 animate-pulse" />}
          >
            Ritual <span className="font-mono">20:00</span>
          </StealthBadge>
          {isEchoLive && (
            <StealthBadge variant="blood" size="xs" pulse>
              En vivo
            </StealthBadge>
          )}
        </div>
        <span className="text-xs font-sans text-glass-secondary">
          <span className="font-mono font-semibold text-glass-primary">{todayPrompt.totalAnswers}</span> voces hoy
        </span>
      </div>

      <div className="space-y-1">
        <p className="text-xs font-sans font-medium text-amber-400/90 tracking-[-0.01em]">
          Pregunta del día
        </p>
        <h4 className="text-sm font-sans font-bold text-glass-primary leading-snug tracking-[-0.01em]">
          &ldquo;{todayPrompt.questionPrompt}&rdquo;
        </h4>
      </div>

      <div className="flex items-center justify-between pt-2 satin-well-input rounded-[14px] px-3 py-2 border-0">
        <span className="text-xs font-sans text-glass-secondary">
          Vence en <span className="font-mono text-glass-primary">{hoursRemaining}h</span> • Audio efímero
        </span>

        <StealthButton
          type="button"
          variant="amber"
          size="sm"
          soundEffect="none"
          onClick={openEcoModal}
        >
          {hasContributed ? (
            <>
              <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Escuchar Cámara</span>
            </>
          ) : (
            <>
              <Mic className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sumar mi Voz</span>
            </>
          )}
        </StealthButton>
      </div>
    </StealthCard>
  );
};
