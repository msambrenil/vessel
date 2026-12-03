"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "@/lib/navigation/router";
import {
  Award,
  ExternalLink,
  HeartPulse,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import {
  BrutalistButton,
  FilterPill,
  HorizontalScrollRail,
  InfoMetricTile,
  SubrouteGlassHeader,
  TacticalBadge,
} from "@/components/ui";
import { DiaryHealthSection } from "@/components/diary/DiaryHealthSection";
import { LocationPrivacySection } from "@/components/account/LocationPrivacySection";
import { ReputationTab } from "@/components/account/tabs/ReputationTab";
import { BoundariesListCard } from "@/components/account/BoundariesListCard";
import { CommunityAnnouncementBanner } from "@/components/announcements/CommunityAnnouncementBanner";
import {
  useAuth,
  useChat,
  useDiary,
  useLogistics,
  useSettings,
} from "@/context/VesselContext";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import { pickLang } from "@/lib/i18n/localize";

type SecuritySectionFilter =
  | "all"
  | "health"
  | "privacy"
  | "identity"
  | "boundaries";

export default function AccountSecurityPage() {
  const router = useRouter();
  const pathname = usePathname();
  const { language, t } = useSettings();
  const { myProfile, updateMyProfile } = useAuth();
  const {
    diaryEntries,
    doxyPepTrackers,
    addDoxyPepTracker,
    toggleHealthReminderResolved,
    prepControl,
    savePrepControl,
    markPrepCheckupCompleted,
  } = useDiary();
  const { geoPrivacyLevel } = useLogistics();
  const { boundaries } = useChat();

  const initialSectionParam =
    typeof window !== "undefined"
      ? new URLSearchParams(window.location.search).get("section")
      : null;
  const resolvedInitialSection: SecuritySectionFilter =
    initialSectionParam === "health" ||
    initialSectionParam === "privacy" ||
    initialSectionParam === "identity" ||
    initialSectionParam === "boundaries"
      ? initialSectionParam
      : "all";

  const [activeSection, setActiveSection] =
    useState<SecuritySectionFilter>(resolvedInitialSection);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const sec = new URLSearchParams(window.location.search).get("section");
    if (sec === "health" || sec === "privacy" || sec === "identity" || sec === "boundaries" || sec === "all") {
      setActiveSection(sec);
    }
  }, [pathname]);

  const activeDoxyPepCount = useMemo(
    () =>
      (doxyPepTrackers ?? []).filter((tr) => !tr.taken72h && !tr.isDismissed)
        .length,
    [doxyPepTrackers]
  );

  const activeBoundariesCount = Object.keys(boundaries ?? {}).length;
  const isPrepActive = prepControl
    ? prepControl.regimen !== "none"
    : Boolean(myProfile?.hivStatus?.includes("PrEP"));
  const isVerified = Boolean(myProfile?.verification?.isVerified);
  const respectScore = myProfile?.respectScore ?? 98;

  const locationSummary = useMemo(() => {
    switch (geoPrivacyLevel) {
      case "strict_stealth":
        return pickLang(
          language,
          "Sigilo total",
          "Total stealth",
          "Sigilo total"
        );
      case "geohash_cell_150m":
        return pickLang(
          language,
          "Zona ~150 m",
          "~150 m block",
          "Região ~150 m"
        );
      default:
        return pickLang(
          language,
          "Rangos seguros",
          "Safe ranges",
          "Faixas seguras"
        );
    }
  }, [geoPrivacyLevel, language]);

  const handleBack = useCallback(() => {
    safeStartViewTransition(() => {
      router.push("/account");
    });
  }, [router]);

  const handlePanicExit = useCallback(() => {
    window.location.replace("https://www.google.com");
  }, []);

  const handleOpenExposure = useCallback(() => {
    safeStartViewTransition(() => {
      router.push("/diary/exposure");
    });
  }, [router]);

  const showAll = activeSection === "all";

  return (
    <div className="w-full flex-1 flex flex-col min-h-[100dvh] bg-transparent text-glass-primary">
      <SubrouteGlassHeader
        onBack={handleBack}
        backLabel={pickLang(language, "Mi Perfil", "Profile", "Perfil")}
        backAriaLabel={pickLang(
          language,
          "Volver a Mi Perfil",
          "Back to My Profile",
          "Voltar ao Perfil"
        )}
        closeAriaLabel={pickLang(
          language,
          "Cerrar Salud y Seguridad",
          "Close Health & Security",
          "Fechar Saúde e Segurança"
        )}
        icon={
          <ShieldCheck
            className="w-4 h-4 text-[var(--vessel-sage-ink)]"
            aria-hidden="true"
          />
        }
        title={pickLang(
          language,
          "Salud y Seguridad",
          "Health & Security",
          "Saúde e Segurança"
        )}
        subtitle={pickLang(
          language,
          "Salud sexual, ubicación, identidad y límites",
          "Sexual health, location, identity & boundaries",
          "Saúde sexual, localização, identidade e limites"
        )}
        rightAction={
          <BrutalistButton
            type="button"
            variant="ghost"
            size="compact"
            onClick={handlePanicExit}
            aria-label={pickLang(
              language,
              "Salida rápida de emergencia",
              "Quick emergency exit",
              "Saída rápida de emergência"
            )}
            title={pickLang(
              language,
              "Salida rápida de emergencia",
              "Quick emergency exit",
              "Saída rápida de emergência"
            )}
            className="!text-bloodNeon hover:!bg-bloodNeon/15 min-h-[44px] rounded-full"
          >
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">
              {pickLang(
                language,
                "Salida rápida",
                "Quick exit",
                "Saída rápida"
              )}
            </span>
          </BrutalistButton>
        }
        bottomSlot={
          <HorizontalScrollRail
            ariaLabel={pickLang(
              language,
              "Filtrar secciones de seguridad",
              "Filter security sections",
              "Filtrar seções de segurança"
            )}
            className="gap-2 pt-1"
            testId="security-section-pills"
          >
            <FilterPill
              size="sm"
              variant="default"
              active={activeSection === "all"}
              onClick={() => setActiveSection("all")}
              label={pickLang(language, "Todo", "All", "Tudo")}
              testId="security-pill-all"
            />
            <FilterPill
              size="sm"
              variant="emerald"
              active={activeSection === "health"}
              onClick={() => setActiveSection("health")}
              icon={<HeartPulse className="w-3.5 h-3.5" />}
              label={pickLang(
                language,
                "Salud sexual",
                "Sexual health",
                "Saúde sexual"
              )}
              count={activeDoxyPepCount}
              testId="security-pill-health"
            />
            <FilterPill
              size="sm"
              variant="violet"
              active={activeSection === "privacy"}
              onClick={() => setActiveSection("privacy")}
              icon={<MapPin className="w-3.5 h-3.5" />}
              label={pickLang(
                language,
                "Privacidad",
                "Privacy",
                "Privacidade"
              )}
              testId="security-pill-privacy"
            />
            <FilterPill
              size="sm"
              variant="emerald"
              active={activeSection === "identity"}
              onClick={() => setActiveSection("identity")}
              icon={<ShieldCheck className="w-3.5 h-3.5" />}
              label={pickLang(language, "Identidad", "Identity", "Identidade")}
              testId="security-pill-identity"
            />
            <FilterPill
              size="sm"
              variant="amber"
              active={activeSection === "boundaries"}
              onClick={() => setActiveSection("boundaries")}
              icon={<SlidersHorizontal className="w-3.5 h-3.5" />}
              label={pickLang(language, "Límites", "Boundaries", "Limites")}
              count={activeBoundariesCount}
              testId="security-pill-boundaries"
            />
          </HorizontalScrollRail>
        }
      />

      {/* Contenido Principal — Jerarquía por importancia clínica y operativa */}
      <main className="flex-1 px-3.5 sm:px-6 lg:px-8 py-4 space-y-5 vessel-pb-dock lg:pb-10 max-w-[2200px] w-full mx-auto">
        {/* 0. RESUMEN RÁPIDO DE PROTECCIÓN (Interactive 1-tap jump to section) */}
        {showAll && (
          <section
            aria-label={pickLang(
              language,
              "Resumen de tu protección",
              "Protection posture summary",
              "Resumo da sua proteção"
            )}
            data-testid="security-posture-summary"
            className="grid grid-cols-2 lg:grid-cols-4 gap-2.5"
          >
            <button
              type="button"
              onClick={() => setActiveSection("health")}
              className="text-left w-full rounded-[16px] transition-transform active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 cursor-pointer"
            >
              <InfoMetricTile
                icon={<HeartPulse className="w-4 h-4" />}
                label={pickLang(
                  language,
                  "Salud preventiva",
                  "Preventive health",
                  "Saúde preventiva"
                )}
                value={
                  activeDoxyPepCount > 0
                    ? pickLang(
                        language,
                        "Doxy-PEP activo",
                        "Doxy-PEP active",
                        "Doxy-PEP ativo"
                      )
                    : isPrepActive
                    ? pickLang(
                        language,
                        "PrEP activa",
                        "PrEP active",
                        "PrEP ativa"
                      )
                    : pickLang(language, "Al día", "Up to date", "Em dia")
                }
                tone={
                  activeDoxyPepCount > 0
                    ? "amber"
                    : isPrepActive
                    ? "emerald"
                    : "default"
                }
              />
            </button>

            <button
              type="button"
              onClick={() => setActiveSection("privacy")}
              className="text-left w-full rounded-[16px] transition-transform active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 cursor-pointer"
            >
              <InfoMetricTile
                icon={<MapPin className="w-4 h-4" />}
                label={pickLang(
                  language,
                  "Ubicación",
                  "Location",
                  "Localização"
                )}
                value={locationSummary}
                tone="violet"
              />
            </button>

            <button
              type="button"
              onClick={() => setActiveSection("identity")}
              className="text-left w-full rounded-[16px] transition-transform active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 cursor-pointer"
            >
              <InfoMetricTile
                icon={
                  isVerified ? (
                    <ShieldCheck className="w-4 h-4" />
                  ) : (
                    <ShieldAlert className="w-4 h-4" />
                  )
                }
                label={pickLang(language, "Identidad", "Identity", "Identidade")}
                value={
                  isVerified
                    ? pickLang(language, "Verificada", "Verified", "Verificada")
                    : pickLang(language, "Pendiente", "Pending", "Pendente")
                }
                tone={isVerified ? "emerald" : "crimson"}
              />
            </button>

            <button
              type="button"
              onClick={() => setActiveSection("boundaries")}
              className="text-left w-full rounded-[16px] transition-transform active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 cursor-pointer"
            >
              <InfoMetricTile
                icon={<Award className="w-4 h-4" />}
                label={pickLang(
                  language,
                  "Karma respeto",
                  "Respect karma",
                  "Karma respeito"
                )}
                value={`${respectScore}%`}
                tone="emerald"
              />
            </button>
          </section>
        )}

        {(showAll || activeSection === "health") && (
          <CommunityAnnouncementBanner placement="safety" language={language} />
        )}

        {/* 1. PRIORIDAD 1 — SALUD SEXUAL Y EMERGENCIAS (Visible al instante) */}
        {(showAll || activeSection === "health") && (
          <section
            aria-labelledby="security-heading-health"
            data-testid="security-section-health"
            className="space-y-3"
          >
            <div className="flex items-center justify-between gap-2 px-1">
              <h2
                id="security-heading-health"
                className="text-xs font-sans font-semibold uppercase tracking-wider text-glass-muted flex items-center gap-1.5"
              >
                <HeartPulse
                  className="w-3.5 h-3.5 text-[var(--vessel-sage-ink)] shrink-0"
                  aria-hidden="true"
                />
                <span>
                  {pickLang(
                    language,
                    "Salud sexual y prevención",
                    "Sexual health & prevention",
                    "Saúde sexual e prevenção"
                  )}
                </span>
              </h2>
              {activeDoxyPepCount > 0 && (
                <TacticalBadge variant="amber" size="sm" pulse>
                  {pickLang(
                    language,
                    `${activeDoxyPepCount} Doxy-PEP activo`,
                    `${activeDoxyPepCount} active Doxy-PEP`,
                    `${activeDoxyPepCount} Doxy-PEP ativo`
                  )}
                </TacticalBadge>
              )}
            </div>

            <DiaryHealthSection
              diaryEntries={diaryEntries}
              doxyPepTrackers={doxyPepTrackers}
              addDoxyPepTracker={addDoxyPepTracker}
              toggleHealthReminderResolved={toggleHealthReminderResolved}
              prepControl={prepControl}
              onSavePrepControl={savePrepControl}
              onMarkPrepCheckupCompleted={markPrepCheckupCompleted}
              onUpdateHivStatus={(hivStatus) => updateMyProfile?.({ hivStatus })}
              openItsExposureModal={handleOpenExposure}
              myProfile={myProfile}
              language={language}
              t={t}
            />
          </section>
        )}

        {/* 2. PRIORIDAD 2 — PRIVACIDAD DE UBICACIÓN Y ANTI-RASTREO */}
        {(showAll || activeSection === "privacy") && (
          <section
            aria-labelledby="security-heading-privacy"
            data-testid="security-section-privacy"
            className="space-y-3"
          >
            {showAll && (
              <div className="px-1">
                <h2
                  id="security-heading-privacy"
                  className="text-xs font-sans font-semibold uppercase tracking-wider text-glass-muted flex items-center gap-1.5"
                >
                  <MapPin
                    className="w-3.5 h-3.5 text-[var(--vessel-accent-ink)] shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    {pickLang(
                      language,
                      "Privacidad de ubicación",
                      "Location privacy",
                      "Privacidade de localização"
                    )}
                  </span>
                </h2>
              </div>
            )}

            <LocationPrivacySection />
          </section>
        )}

        {/* 3. PRIORIDAD 3 — IDENTIDAD Y REPUTACIÓN */}
        {(showAll || activeSection === "identity") && (
          <section
            aria-labelledby="security-heading-identity"
            data-testid="security-section-identity"
            className="space-y-3"
          >
            {showAll && (
              <div className="px-1">
                <h2
                  id="security-heading-identity"
                  className="text-xs font-sans font-semibold uppercase tracking-wider text-glass-muted flex items-center gap-1.5"
                >
                  <ShieldCheck
                    className="w-3.5 h-3.5 text-[var(--vessel-sage-ink)] shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    {pickLang(
                      language,
                      "Identidad y reputación",
                      "Identity & reputation",
                      "Identidade e reputação"
                    )}
                  </span>
                </h2>
              </div>
            )}

            <ReputationTab />
          </section>
        )}

        {/* 4. PRIORIDAD 4 — LÍMITES Y CONEXIONES */}
        {(showAll || activeSection === "boundaries") && (
          <section
            aria-labelledby="security-heading-boundaries"
            data-testid="security-section-boundaries"
            className="space-y-3"
          >
            {showAll && (
              <div className="px-1">
                <h2
                  id="security-heading-boundaries"
                  className="text-xs font-sans font-semibold uppercase tracking-wider text-glass-muted flex items-center gap-1.5"
                >
                  <SlidersHorizontal
                    className="w-3.5 h-3.5 text-[var(--vessel-amber-ink)] shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    {pickLang(
                      language,
                      "Límites y conexiones",
                      "Boundaries & connections",
                      "Limites e conexões"
                    )}
                  </span>
                </h2>
              </div>
            )}

            <BoundariesListCard />
          </section>
        )}
      </main>
    </div>
  );
}
