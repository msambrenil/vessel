"use client";

import React from "react";
import { Zap } from "lucide-react";
import { pickLang } from "@/lib/i18n/localize";
import {
  GlassEffectContainer,
  HorizontalScrollRail,
  StealthButton,
} from "@/components/ui";

interface ChatQuickActionBarProps {
  quickReplies: string[];
  isInputFocused: boolean;
  language: string;
  onQuickReply: (text: string) => void;
  embeddedInFooter?: boolean;
}

export const ChatQuickActionBar: React.FC<ChatQuickActionBarProps> = ({
  quickReplies,
  isInputFocused,
  language,
  onQuickReply,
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
        <span className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-sans font-semibold text-[var(--vessel-accent-ink)] whitespace-nowrap shrink-0">
          <Zap className="w-3.5 h-3.5 fill-current shrink-0" aria-hidden="true" />
          <span>{pickLang(language, "Rápidas", "Quick", "Rápidas")}</span>
        </span>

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
      </HorizontalScrollRail>
    </GlassEffectContainer>
  );
};
