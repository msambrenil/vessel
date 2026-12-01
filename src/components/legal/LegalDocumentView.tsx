"use client";

import React, { useCallback, useMemo, useState } from "react";
import { FileText, ShieldCheck, ArrowRight } from "lucide-react";
import { useRouter } from "@/lib/navigation/router";
import { useOptionalI18n } from "@/context/domains/I18nContext";
import { getPrivacyDocument, getTermsDocument } from "@/lib/legal/legalContent";
import {
  LEGAL_COPYRIGHT_NOTICE,
  LEGAL_RIGHTS_LABEL,
} from "@/lib/legal/legalConfig";
import { LegalCommunityFooter } from "./LegalCommunityFooter";
import { pickLang } from "@/lib/i18n/localize";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import type { SupportedLanguage } from "@/types/vessel";
import {
  BrutalistButton,
  FilterPill,
  HorizontalScrollRail,
  StealthCard,
  SubrouteGlassHeader,
  TacticalBadge,
} from "@/components/ui";

interface LegalDocumentViewProps {
  docType: "terms" | "privacy";
  initialLanguage?: SupportedLanguage;
}

export const LegalDocumentView: React.FC<LegalDocumentViewProps> = ({
  docType,
  initialLanguage,
}) => {
  const router = useRouter();
  const i18n = useOptionalI18n();
  const [localLang, setLocalLang] = useState<SupportedLanguage | null>(
    initialLanguage ?? null
  );

  const activeLang: SupportedLanguage =
    localLang ?? i18n?.language ?? "es";

  const handleSelectLanguage = (nextLang: SupportedLanguage) => {
    setLocalLang(nextLang);
    i18n?.setLanguage(nextLang);
  };

  const doc = useMemo(
    () =>
      docType === "terms"
        ? getTermsDocument(activeLang)
        : getPrivacyDocument(activeLang),
    [docType, activeLang]
  );

  const handleBack = useCallback(() => {
    safeStartViewTransition(() => {
      if (typeof window !== "undefined" && window.history.length > 1) {
        router.back();
      } else {
        router.push("/");
      }
    });
  }, [router]);

  const siblingHref = docType === "terms" ? "/privacidad" : "/terminos";
  const siblingLabel =
    docType === "terms"
      ? pickLang(
          activeLang,
          "Leer Política de privacidad",
          "Read Privacy Policy",
          "Ler Política de Privacidade"
        )
      : pickLang(
          activeLang,
          "Leer Términos y condiciones",
          "Read Terms of Service",
          "Ler Termos de Uso"
        );

  return (
    <div
      data-testid={`legal-doc-${docType}`}
      className="w-full flex-1 flex flex-col min-h-[100dvh] bg-transparent text-glass-primary"
    >
      <SubrouteGlassHeader
        onBack={handleBack}
        backLabel={pickLang(activeLang, "Volver", "Back", "Voltar")}
        backAriaLabel={pickLang(
          activeLang,
          "Volver atrás",
          "Go back",
          "Voltar"
        )}
        closeAriaLabel={pickLang(
          activeLang,
          "Cerrar documento legal",
          "Close legal document",
          "Fechar documento legal"
        )}
        icon={
          docType === "terms" ? (
            <FileText
              className="w-4 h-4 text-[var(--vessel-accent-ink)]"
              aria-hidden="true"
            />
          ) : (
            <ShieldCheck
              className="w-4 h-4 text-[var(--vessel-sage-ink)]"
              aria-hidden="true"
            />
          )
        }
        title={doc.title}
        subtitle={doc.subtitle}
        rightAction={
          <div
            role="group"
            aria-label={pickLang(
              activeLang,
              "Idioma del documento",
              "Document language",
              "Idioma do documento"
            )}
            className="flex items-center gap-1"
          >
            {(["es", "pt", "en"] as const).map((code) => (
              <BrutalistButton
                key={code}
                type="button"
                variant={activeLang === code ? "primary" : "ghost"}
                size="compact"
                onClick={() => handleSelectLanguage(code)}
                data-testid={`legal-lang-${code}`}
                aria-pressed={activeLang === code}
                className="!min-h-[36px] !px-2.5 text-[11px] font-bold uppercase rounded-full"
              >
                {code}
              </BrutalistButton>
            ))}
          </div>
        }
        bottomSlot={
          <HorizontalScrollRail
            ariaLabel={pickLang(
              activeLang,
              "Índice de secciones",
              "Section index",
              "Índice de seções"
            )}
            className="gap-1.5 pt-1"
          >
            {doc.sections.map((sec) => (
              <FilterPill
                key={sec.id}
                size="sm"
                variant="default"
                active={false}
                label={sec.heading}
                onClick={() => {
                  const el = document.getElementById(sec.id);
                  el?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
              />
            ))}
          </HorizontalScrollRail>
        }
      />

      <main className="flex-1 w-full max-w-[2200px] mx-auto px-3.5 sm:px-6 lg:px-8 py-6 pb-16">
        <div className="lg:grid lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-6 items-start">
          <aside
            aria-label={pickLang(
              activeLang,
              "Índice de secciones",
              "Section index",
              "Índice de seções"
            )}
            className="hidden lg:block sticky top-28 satin-surface-card rounded-2xl p-4 space-y-1.5"
          >
            <p className="text-[11px] font-sans font-bold uppercase tracking-wider text-glass-muted px-2 pb-1">
              {pickLang(
                activeLang,
                "Contenido",
                "Contents",
                "Conteúdo"
              )}
            </p>
            {doc.sections.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => {
                  const el = document.getElementById(sec.id);
                  el?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
                className="w-full text-left px-2.5 py-2 rounded-xl text-xs font-sans font-medium text-glass-secondary hover:text-glass-primary hover:bg-obsidian-hover/55 transition-colors cursor-pointer"
              >
                {sec.heading}
              </button>
            ))}
          </aside>

          <div className="space-y-6 min-w-0">
            {/* Resumen ejecutivo */}
            <StealthCard
              tone="card"
              padding="md"
              radius="xl"
              elevated={false}
              className="space-y-3"
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <TacticalBadge variant="violet" size="xs">
                  {doc.versionLabel}
                </TacticalBadge>
                <span
                  data-testid="legal-copyright-notice"
                  className="text-xs font-sans font-semibold text-glass-secondary"
                >
                  {LEGAL_COPYRIGHT_NOTICE} · {LEGAL_RIGHTS_LABEL[activeLang]}
                </span>
              </div>
              <p className="text-sm font-sans text-glass-primary leading-relaxed max-w-[78ch]">
                {doc.summaryCallout}
              </p>
            </StealthCard>

            {/* Secciones del documento (Modo Read: medida 45-78ch) */}
            <article className="space-y-5">
              {doc.sections.map((section) => (
                <section
                  key={section.id}
                  id={section.id}
                  className="satin-surface-card rounded-2xl p-5 space-y-3 scroll-mt-36"
                >
                  <h2 className="text-base sm:text-lg font-sans font-bold text-glass-primary tracking-tight">
                    {section.heading}
                  </h2>

                  {section.paragraphs.map((p, idx) => (
                    <p
                      key={idx}
                      className="text-sm font-sans text-glass-secondary leading-relaxed max-w-[78ch]"
                    >
                      {p}
                    </p>
                  ))}

                  {section.bullets && section.bullets.length > 0 && (
                    <ul className="list-disc pl-5 space-y-1.5 text-sm font-sans text-glass-secondary leading-relaxed max-w-[78ch]">
                      {section.bullets.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  )}

                  {section.callout && (
                    <div className="rounded-xl p-3.5 bg-electricViolet/10 text-xs sm:text-sm font-sans text-glass-primary leading-relaxed max-w-[78ch]">
                      {section.callout}
                    </div>
                  )}
                </section>
              ))}
            </article>

            {/* Navegación al documento hermano */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
              <a
                href={siblingHref}
                onClick={(e) => {
                  if (
                    e.metaKey ||
                    e.ctrlKey ||
                    e.shiftKey ||
                    e.altKey ||
                    e.button !== 0
                  ) {
                    return;
                  }
                  e.preventDefault();
                  safeStartViewTransition(() => {
                    router.push(siblingHref);
                  });
                }}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[44px] rounded-2xl satin-surface-card text-sm font-sans font-semibold text-[var(--vessel-accent-ink)] hover:opacity-90 transition-opacity w-full sm:w-auto"
              >
                <span>{siblingLabel}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>

              <BrutalistButton
                type="button"
                variant="secondary"
                size="default"
                onClick={handleBack}
                className="w-full sm:w-auto min-h-[44px]"
              >
                {pickLang(activeLang, "Volver a la app", "Back to app", "Voltar ao app")}
              </BrutalistButton>
            </div>

            <LegalCommunityFooter language={activeLang} className="pt-4" />
          </div>
        </div>
      </main>
    </div>
  );
};
