"use client";

import React from "react";
import { Ghost, Zap } from "lucide-react";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { GlassEffectContainer, StealthButton } from "@/components/ui";

interface ChatQuickActionBarProps {
  quickBarMode: "quick" | "antiGhost";
  onChangeQuickBarMode: (mode: "quick" | "antiGhost") => void;
  quickReplies: string[];
  kindClosureMessages: Array<{
    id: string;
    emoji: string;
    title: string;
    text: string;
  }>;
  isInputFocused: boolean;
  language: string;
  onQuickReply: (text: string) => void;
  onSendKindClosure: (text: string) => void;
  onOpenKindClosureInfo: () => void;
  onOpenSparkIcebreaker?: () => void;
  embeddedInFooter?: boolean;
}

export const ChatQuickActionBar: React.FC<ChatQuickActionBarProps> = ({
  quickBarMode,
  onChangeQuickBarMode,
  quickReplies,
  kindClosureMessages,
  isInputFocused,
  language,
  onQuickReply,
  onSendKindClosure,
  onOpenKindClosureInfo,
  onOpenSparkIcebreaker,
  embeddedInFooter = false,
}) => {
  return (
    <GlassEffectContainer
      namespace="chat-quick-bar"
      spacing={6}
      className={`w-full shrink-0 px-2.5 py-1.5 border-0 ${
        embeddedInFooter ? "bg-transparent" : "liquid-glass-sticky-bar"
      } ${
        isInputFocused ? "hidden sm:flex" : "flex"
      } items-center gap-1.5 overflow-x-auto no-scrollbar select-none`}
    >
      {quickBarMode === "quick" ? (
        <>
          {/* Spark Icebreaker (5 rapid questions) */}
          {onOpenSparkIcebreaker && (
            <StealthButton
              variant="glass"
              size="compact"
              soundEffect="none"
              onClick={() => {
                audioEngine.playSubBass(70, 0.15);
                onOpenSparkIcebreaker();
              }}
              className="!rounded-full !bg-amber-500/16 hover:!bg-amber-500/26 !text-amber-300 ring-1 ring-amber-500/25 whitespace-nowrap flex-shrink-0"
              title={
                language === "es"
                  ? "Lanzar Chispa Rompehielos (Juego de 5 preguntas)"
                  : "Launch Spark Icebreaker (5 rapid questions)"
              }
            >
              <Zap className="w-3.5 h-3.5 text-amber-400 flex-shrink-0 fill-current" />
              <span className="font-sans font-medium text-xs">{language === "es" ? "Chispa" : "Spark"}</span>
            </StealthButton>
          )}

          {/* Switcher to Anti-Ghost (+5 Karma) */}
          <StealthButton
            variant="glass"
            size="compact"
            onClick={() => onChangeQuickBarMode("antiGhost")}
            className="!rounded-full !bg-emerald-500/16 hover:!bg-emerald-500/26 !text-emerald-300 ring-1 ring-emerald-500/25 whitespace-nowrap flex-shrink-0"
            title={
              language === "es"
                ? "Cambiar a Salidas Respetuosas Cero Ghosting (+5 Karma)"
                : "Switch to Anti-Ghost Exits (+5 Karma)"
            }
          >
            <Ghost className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
            <span className="font-sans font-medium text-xs">
              {language === "es" ? "Salida con onda (+5)" : "No-ghost (+5)"}
            </span>
          </StealthButton>

          <span className="w-1.5 h-1.5 rounded-full bg-glass-rim flex-shrink-0" />

          {/* Quick Reply Chips */}
          {quickReplies.map((chip, idx) => (
            <StealthButton
              key={idx}
              variant="glass"
              size="compact"
              soundEffect="none"
              onClick={() => onQuickReply(chip)}
              className="!rounded-full font-medium whitespace-nowrap flex-shrink-0"
            >
              {chip}
            </StealthButton>
          ))}
        </>
      ) : (
        <>
          {/* Switcher back to Quick Replies */}
          <StealthButton
            variant="glass"
            size="compact"
            onClick={() => onChangeQuickBarMode("quick")}
            className="!rounded-full !bg-electricViolet/18 hover:!bg-electricViolet/28 !text-electricViolet-glow ring-1 ring-electricViolet/30 whitespace-nowrap flex-shrink-0 shadow-violet-soft"
            title="Volver a Respuestas Rápidas Relámpago"
          >
            <Zap className="w-3.5 h-3.5 text-electricViolet-glow fill-current flex-shrink-0" />
            <span className="font-sans font-medium text-xs">{language === "es" ? "Rápidas" : "Quick"}</span>
          </StealthButton>

          <span className="w-1.5 h-1.5 rounded-full bg-glass-rim flex-shrink-0" />

          {/* Kind Closure Anti-Ghost Chips (+5 Respect Karma) */}
          {kindClosureMessages.map((km) => (
            <StealthButton
              key={km.id}
              variant="glass"
              size="compact"
              soundEffect="none"
              onClick={() => onSendKindClosure(km.text)}
              className="!rounded-full !bg-emerald-500/14 hover:!bg-emerald-500/24 !text-emerald-300 ring-1 ring-emerald-500/25 font-medium whitespace-nowrap flex-shrink-0"
              title={`Enviar: "${km.text}" (+5 Respect Karma)`}
            >
              <span className="text-xs">{km.emoji}</span>
              <span>{km.title}</span>
            </StealthButton>
          ))}

          {/* Full Anti-Ghost Guide Info Button */}
          <StealthButton
            variant="subtle"
            size="compact"
            onClick={onOpenKindClosureInfo}
            className="!rounded-full whitespace-nowrap flex-shrink-0"
            title="Ver detalles y guía de salida respetuosa"
          >
            + Info
          </StealthButton>
        </>
      )}
    </GlassEffectContainer>
  );
};
