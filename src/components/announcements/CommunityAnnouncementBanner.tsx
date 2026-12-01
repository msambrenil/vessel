"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  HeartPulse,
  Megaphone,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useRouter } from "@/lib/navigation/router";
import { useOptionalI18n } from "@/context/domains/I18nContext";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import { pickLang } from "@/lib/i18n/localize";
import {
  dismissAnnouncement,
  getAnnouncementDismissKey,
  getDismissedAnnouncementKeys,
  isAnnouncementVisibleNow,
  sanitizeAnnouncementUrl,
  subscribeToCommunityAnnouncements,
} from "@/lib/announcements/communityAnnouncementService";
import type {
  AnnouncementCategory,
  AnnouncementTone,
  CommunityAnnouncement,
} from "@/types/admin";
import type { SupportedLanguage } from "@/types/vessel";
import {
  BrutalistButton,
  ResponsiveImage,
  StealthCard,
  TacticalBadge,
  type TacticalBadgeVariant,
} from "@/components/ui";

interface CommunityAnnouncementBannerProps {
  placement: "radar" | "safety";
  previewAnnouncement?: CommunityAnnouncement;
  language?: SupportedLanguage;
  className?: string;
}

const TONE_RING_CLASSES: Record<AnnouncementTone, string> = {
  terracotta: "ring-1 ring-inset ring-electricViolet/35",
  emerald: "ring-1 ring-inset ring-emerald-500/35",
  violet: "ring-1 ring-inset ring-violet-400/35",
  amber: "ring-1 ring-inset ring-amber-500/35",
};

const TONE_BADGE_VARIANT: Record<AnnouncementTone, TacticalBadgeVariant> = {
  terracotta: "violet",
  emerald: "emerald",
  violet: "violet",
  amber: "amber",
};

const CATEGORY_META: Record<
  AnnouncementCategory,
  {
    es: string;
    en: string;
    pt: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  health: {
    es: "Salud & Cuidado",
    en: "Health & Care",
    pt: "Saúde & Cuidado",
    Icon: HeartPulse,
  },
  community: {
    es: "Comunidad",
    en: "Community",
    pt: "Comunidade",
    Icon: Megaphone,
  },
  pride: {
    es: "Orgullo & Fecha",
    en: "Pride & Date",
    pt: "Orgulho & Data",
    Icon: Sparkles,
  },
  safety: {
    es: "Seguridad",
    en: "Safety",
    pt: "Segurança",
    Icon: ShieldCheck,
  },
  beta: {
    es: "Beta VESSEL",
    en: "VESSEL Beta",
    pt: "VESSEL Beta",
    Icon: Megaphone,
  },
};

function renderFormattedBullet(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((segment, index) => {
    if (segment.startsWith("**") && segment.endsWith("**") && segment.length > 4) {
      return (
        <strong key={index} className="font-bold text-glass-primary">
          {segment.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={index}>{segment}</React.Fragment>;
  });
}

export const CommunityAnnouncementBanner: React.FC<
  CommunityAnnouncementBannerProps
> = ({
  placement,
  previewAnnouncement,
  language: propLanguage,
  className = "",
}) => {
  const router = useRouter();
  const i18n = useOptionalI18n();
  const lang: SupportedLanguage = propLanguage ?? i18n?.language ?? "es";

  const [announcements, setAnnouncements] = useState<CommunityAnnouncement[]>(
    []
  );
  const [dismissedKeys, setDismissedKeys] = useState<Set<string>>(() =>
    previewAnnouncement ? new Set() : getDismissedAnnouncementKeys()
  );
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (previewAnnouncement) return;

    const refreshDismissed = () => {
      setDismissedKeys(getDismissedAnnouncementKeys());
    };

    const unsub = subscribeToCommunityAnnouncements((items) => {
      setAnnouncements(items);
      refreshDismissed();
    });

    return () => unsub();
  }, [previewAnnouncement]);

  const visibleAnnouncements = useMemo(() => {
    if (previewAnnouncement) {
      return [previewAnnouncement];
    }

    return announcements.filter((item) => {
      if (!isAnnouncementVisibleNow(item)) return false;
      if (placement === "safety" && item.placement !== "radar_and_safety") {
        return false;
      }
      const key = getAnnouncementDismissKey(item);
      return !dismissedKeys.has(key);
    });
  }, [announcements, dismissedKeys, placement, previewAnnouncement]);

  const safeIndex =
    visibleAnnouncements.length > 0
      ? Math.min(activeIndex, visibleAnnouncements.length - 1)
      : 0;
  const active = visibleAnnouncements[safeIndex];

  if (!active) return null;

  const safeUrl = sanitizeAnnouncementUrl(active.ctaUrl);
  const isExternalUrl = Boolean(
    safeUrl && (safeUrl.startsWith("https://") || safeUrl.startsWith("http://"))
  );
  const catMeta = CATEGORY_META[active.category] ?? CATEGORY_META.community;
  const CategoryIcon = catMeta.Icon;
  const catLabel = pickLang(lang, catMeta.es, catMeta.en, catMeta.pt);
  const ctaLabel =
    active.ctaLabel?.trim() ||
    pickLang(lang, "Más información", "Learn more", "Saiba mais");
  const closeLabel = pickLang(lang, "Cerrar", "Close", "Fechar");

  const handleDismiss = () => {
    if (previewAnnouncement) return;
    dismissAnnouncement(active.id, active.revision ?? 1);
    setDismissedKeys(getDismissedAnnouncementKeys());
    setActiveIndex(0);
  };

  const handleInternalNavigate = () => {
    if (!safeUrl) return;
    safeStartViewTransition(() => {
      router.push(safeUrl);
    });
  };

  return (
    <section
      aria-label={active.title}
      data-testid="community-announcement-banner"
      className={className}
    >
      <StealthCard
        tone="card"
        padding="md"
        radius="xl"
        elevated={false}
        className={`${TONE_RING_CLASSES[active.tone] ?? TONE_RING_CLASSES.terracotta} overflow-hidden`}
      >
        <div
          className={`flex flex-col gap-3.5 ${
            active.imageUrl ? "sm:flex-row sm:items-stretch sm:gap-4" : ""
          }`}
        >
          {active.imageUrl && (
            <div
              data-cinema-surface="true"
              className="relative w-full h-40 sm:h-auto sm:min-h-[156px] sm:w-48 lg:w-56 shrink-0 rounded-xl overflow-hidden bg-obsidian-deep"
            >
              <ResponsiveImage
                src={active.imageUrl}
                alt={active.imageAlt || active.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-2 left-2">
                <TacticalBadge
                  cinema
                  variant={TONE_BADGE_VARIANT[active.tone] ?? "violet"}
                  size="xs"
                >
                  <CategoryIcon className="w-3 h-3" aria-hidden="true" />
                  <span>{catLabel}</span>
                </TacticalBadge>
              </div>
            </div>
          )}

          <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1 min-w-0">
                  {!active.imageUrl && (
                    <TacticalBadge
                      variant={TONE_BADGE_VARIANT[active.tone] ?? "violet"}
                      size="xs"
                    >
                      <CategoryIcon className="w-3 h-3" aria-hidden="true" />
                      <span>{catLabel}</span>
                    </TacticalBadge>
                  )}
                  <h2 className="text-sm sm:text-base font-sans font-bold text-glass-primary tracking-tight leading-snug">
                    {active.title}
                  </h2>
                </div>

                {visibleAnnouncements.length > 1 && (
                  <div className="flex items-center gap-1 shrink-0">
                    <BrutalistButton
                      type="button"
                      variant="ghost"
                      size="compact-icon"
                      onClick={() =>
                        setActiveIndex(
                          (prev) =>
                            (prev - 1 + visibleAnnouncements.length) %
                            visibleAnnouncements.length
                        )
                      }
                      aria-label={pickLang(
                        lang,
                        "Anuncio anterior",
                        "Previous announcement",
                        "Anúncio anterior"
                      )}
                      className="w-8 h-8 rounded-full"
                    >
                      <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    </BrutalistButton>
                    <span className="text-[11px] font-sans font-semibold tabular-nums text-glass-secondary px-1">
                      {safeIndex + 1}/{visibleAnnouncements.length}
                    </span>
                    <BrutalistButton
                      type="button"
                      variant="ghost"
                      size="compact-icon"
                      onClick={() =>
                        setActiveIndex(
                          (prev) => (prev + 1) % visibleAnnouncements.length
                        )
                      }
                      aria-label={pickLang(
                        lang,
                        "Siguiente anuncio",
                        "Next announcement",
                        "Próximo anúncio"
                      )}
                      className="w-8 h-8 rounded-full"
                    >
                      <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </BrutalistButton>
                  </div>
                )}
              </div>

              {active.bullets.length > 0 && (
                <ul className="list-disc pl-4 space-y-1 text-xs sm:text-[13px] font-sans text-glass-secondary leading-relaxed">
                  {active.bullets.map((bullet, idx) => (
                    <li key={idx}>{renderFormattedBullet(bullet)}</li>
                  ))}
                </ul>
              )}
            </div>

            <div className="flex items-center flex-wrap gap-2 pt-0.5">
              {safeUrl &&
                (isExternalUrl ? (
                  <a
                    href={safeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="community-announcement-cta"
                    className="min-h-[44px] px-4 rounded-full bg-electricViolet text-white font-sans font-semibold text-xs inline-flex items-center gap-1.5 shadow-sm hover:opacity-95 transition-opacity"
                  >
                    <span>{ctaLabel}</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                ) : (
                  <BrutalistButton
                    type="button"
                    variant="primary"
                    size="sm"
                    data-testid="community-announcement-cta"
                    onClick={handleInternalNavigate}
                    className="min-h-[44px] px-4 rounded-full"
                  >
                    <span>{ctaLabel}</span>
                  </BrutalistButton>
                ))}

              <BrutalistButton
                type="button"
                variant="ghost"
                size="compact"
                data-testid="community-announcement-dismiss-btn"
                onClick={handleDismiss}
                className="min-h-[44px] px-3 rounded-full text-xs font-sans font-semibold text-glass-primary"
              >
                {closeLabel}
              </BrutalistButton>
            </div>
          </div>
        </div>
      </StealthCard>
    </section>
  );
};
