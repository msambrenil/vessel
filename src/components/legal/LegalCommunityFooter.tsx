"use client";

import React from "react";
import { useRouter } from "@/lib/navigation/router";
import { useOptionalI18n } from "@/context/domains/I18nContext";
import { LEGAL_COPYRIGHT_NOTICE } from "@/lib/legal/legalConfig";
import { pickLang } from "@/lib/i18n/localize";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import type { SupportedLanguage } from "@/types/vessel";

interface LegalCommunityFooterProps {
  language?: SupportedLanguage;
  className?: string;
}

export const LegalCommunityFooter: React.FC<LegalCommunityFooterProps> = ({
  language: propLanguage,
  className = "",
}) => {
  const router = useRouter();
  const i18n = useOptionalI18n();
  const lang: SupportedLanguage = propLanguage ?? i18n?.language ?? "es";

  const handleNavigate = (
    e: React.MouseEvent<HTMLAnchorElement>,
    path: string
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    safeStartViewTransition(() => {
      router.push(path);
    });
  };

  const betaLabel = pickLang(
    lang,
    "VESSEL está en beta",
    "VESSEL is in beta",
    "VESSEL está em beta"
  );
  const termsLabel = pickLang(lang, "Términos", "Terms", "Termos");
  const privacyLabel = pickLang(lang, "Privacidad", "Privacy", "Privacidade");

  return (
    <footer
      data-testid="legal-community-footer"
      className={`text-center text-xs font-sans text-glass-secondary leading-relaxed px-2 ${className}`}
    >
      <p className="inline-flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1">
        <span>{betaLabel}</span>
        <span aria-hidden="true" className="text-glass-muted">
          ·
        </span>
        <span>{LEGAL_COPYRIGHT_NOTICE}</span>
        <span aria-hidden="true" className="text-glass-muted">
          ·
        </span>
        <a
          href="/terminos"
          onClick={(e) => handleNavigate(e, "/terminos")}
          data-testid="legal-link-terms"
          className="font-semibold text-glass-primary underline underline-offset-4 hover:text-[var(--vessel-accent-ink)] transition-colors px-1 py-1.5 min-h-[36px] inline-flex items-center"
        >
          {termsLabel}
        </a>
        <span aria-hidden="true" className="text-glass-muted">
          ·
        </span>
        <a
          href="/privacidad"
          onClick={(e) => handleNavigate(e, "/privacidad")}
          data-testid="legal-link-privacy"
          className="font-semibold text-glass-primary underline underline-offset-4 hover:text-[var(--vessel-accent-ink)] transition-colors px-1 py-1.5 min-h-[36px] inline-flex items-center"
        >
          {privacyLabel}
        </a>
      </p>
    </footer>
  );
};
