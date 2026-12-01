"use client";

import React from "react";
import { Ghost, HeartHandshake, Zap } from "lucide-react";
import { pickLang } from "@/lib/i18n/translations";
import {
  GlassEffectContainer,
  HorizontalScrollRail,
  StealthButton,
} from "@/components/ui";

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
  embeddedInFooter = false,
}) => {
  return (
    <GlassEffectContainer
      namespace="chat-quick-bar"
      spacing={6}
      className={`w-full shrink-0 px-2.5 py-1.5 border-0 ${
        embeddedInFooter ? "bg-transparent" : "liquid-glass-sticky-bar"
      } ${isInputFocused ? "hidden sm:block" : "block"} select-none`}
    >
      <HorizontalScrollRail className="items-center gap-1.5 py-0.5">
        {quickBarMode === "quick" ? (
          <>
            {/* Switcher to Anti-Ghost (+5 Karma) */}
            <StealthButton
              variant="glass"
              size="compact"
              onClick={() => onChangeQuickBarMode("antiGhost")}
              className="!rounded-full !bg-emerald-500/14 hover:!bg-emerald-500/22 !text-[var(--vessel-sage-ink)] ring-1 ring-inset ring-emerald-500/25 whitespace-nowrap shrink-0"
              title={pickLang(
                language,
                "Cambiar a Salidas Respetuosas Cero Ghosting (+5 Karma)",
                "Switch to Anti-Ghost Exits (+5 Karma)",
                "Mudar para Saídas sem Ghosting (+5 Karma)"
              )}
            >
              <Ghost className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="font-sans font-semibold text-xs">
                {pickLang(language, "Salida con onda (+5)", "No-ghost (+5)", "Saída na boa (+5)")}
              </span>
            </StealthButton>

            <span
              className="w-1 h-4 rounded-full bg-glass-rim shrink-0 mx-0.5"
              aria-hidden="true"
            />

            {/* Quick Reply Chips */}
            {quickReplies.map((chip, idx) => (
              <StealthButton
                key={idx}
                variant="glass"
                size="compact"
                soundEffect="none"
                onClick={() => onQuickReply(chip)}
                className="!rounded-full font-medium whitespace-nowrap shrink-0"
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
              className="!rounded-full !bg-electricViolet/16 hover:!bg-electricViolet/24 !text-[var(--vessel-accent-ink)] ring-1 ring-inset ring-electricViolet/30 whitespace-nowrap shrink-0 shadow-violet-soft"
              title="Volver a Respuestas Rápidas Relámpago"
            >
              <Zap
                className="w-3.5 h-3.5 fill-current shrink-0"
                aria-hidden="true"
              />
              <span className="font-sans font-semibold text-xs">
                {pickLang(language, "Rápidas", "Quick", "Rápidas")}
              </span>
            </StealthButton>

            <span
              className="w-1 h-4 rounded-full bg-glass-rim shrink-0 mx-0.5"
              aria-hidden="true"
            />

            {/* Kind Closure Anti-Ghost Chips (+5 Respect Karma) */}
            {kindClosureMessages.map((km) => (
              <StealthButton
                key={km.id}
                variant="glass"
                size="compact"
                soundEffect="none"
                onClick={() => onSendKindClosure(km.text)}
                className="!rounded-full !bg-emerald-500/14 hover:!bg-emerald-500/22 !text-[var(--vessel-sage-ink)] ring-1 ring-inset ring-emerald-500/25 font-medium whitespace-nowrap shrink-0"
                title={`Enviar: "${km.text}" (+5 Respect Karma)`}
              >
                <HeartHandshake
                  className="w-3.5 h-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span>{km.title}</span>
              </StealthButton>
            ))}

            {/* Full Anti-Ghost Guide Info Button */}
            <StealthButton
              variant="subtle"
              size="compact"
              onClick={onOpenKindClosureInfo}
              className="!rounded-full whitespace-nowrap shrink-0"
              title="Ver detalles y guía de salida respetuosa"
            >
              + Info
            </StealthButton>
          </>
        )}
      </HorizontalScrollRail>
    </GlassEffectContainer>
  );
};
