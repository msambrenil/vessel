"use client";

import React, { useMemo, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  useSettings,
  useChat,
  useRadarMatrix,
  useDiary,
} from "@/context/VesselContext";
import { useGroupsOptional } from "@/context/domains/GroupsContext";
import {
  MessageCircle,
  Compass,
  Calendar,
  Sparkles,
  User,
  Crown,
  type LucideIcon,
} from "lucide-react";
import { ActiveNavView } from "@/types/vessel";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { useRouter, usePathname, useSearchParams } from "@/lib/navigation/router";
import Link from "@/lib/navigation/router";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import { pickLang } from "@/lib/i18n/localize";
import {
  BrutalistButton,
  GlassEffectContainer,
  ScrollEdgeGlassMask,
  VESSEL_TOKENS,
  updateInteractiveSpecularPointer,
} from "@/components/ui";
import { VesselLogo } from "@/components/brand/VesselLogo";

const MotionLink = motion.create(Link);

interface NavBadgeConfig {
  testId: string;
  text: string | number;
  title?: string;
  ariaLabel?: string;
  variant: "crimson" | "violet";
}

interface NavSubItemConfig {
  id: string;
  href: string;
  label: string;
  isActive: boolean;
}

interface NavNodeConfig {
  id: ActiveNavView;
  href: string;
  label: string;
  ariaLabel: string;
  Icon: LucideIcon;
  badge?: NavBadgeConfig | null;
  subItems?: NavSubItemConfig[];
}

export interface BrutalistNavProps {
  hasTopHeader?: boolean;
  isHiddenByKeyboard?: boolean;
}

export const BrutalistNav: React.FC<BrutalistNavProps> = ({
  hasTopHeader: _hasTopHeader = true,
  isHiddenByKeyboard = false,
}) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const urlQueryTab = searchParams?.get("tab") || "";
  const { activeView, setActiveView, unreadPulsesCount } = useRadarMatrix();
  const settings = useSettings();
  const { language, featureFlags } = settings;
  const isUnlimited = Boolean(settings?.isUnlimited);
  const nocheVivaEnabled = Boolean(featureFlags?.nocheVivaEnabled);
  const { unreadMessagesCount } = useChat();
  const { diaryEntries } = useDiary();
  const groupsCtx = useGroupsOptional();
  const unreadGroupsCount = groupsCtx?.unreadGroupsCount ?? 0;

  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const upcomingCount = useMemo(
    () => diaryEntries?.filter((e) => e.isUpcoming).length || 0,
    [diaryEntries]
  );

  const currentTab: ActiveNavView = useMemo(() => {
    if (pathname?.startsWith("/chat") || pathname?.startsWith("/groups"))
      return "chat";
    if (pathname?.startsWith("/diary")) return "diary";
    if (pathname?.startsWith("/nightlife")) return "nightlife";
    if (pathname?.startsWith("/account")) return "account";
    if (pathname?.startsWith("/radar") || pathname === "/") return "grid";
    return activeView;
  }, [pathname, activeView]);

  useEffect(() => {
    if (currentTab !== activeView) {
      setActiveView(currentTab);
    }
  }, [currentTab, activeView, setActiveView]);

  const navNodes: NavNodeConfig[] = useMemo(() => {
    const unreadMsgs = unreadMessagesCount || 0;
    const unreadGrps = unreadGroupsCount || 0;
    const unreadPulses = unreadPulsesCount || 0;
    const totalHilosUpdates = unreadMsgs + unreadGrps + unreadPulses;

    const hilosBadgeTitle = pickLang(
      language,
      unreadPulses > 0 && unreadMsgs > 0
        ? `${totalHilosUpdates} novedades (${unreadMsgs} mensajes, ${unreadPulses} toques)`
        : unreadPulses > 0
        ? `${unreadPulses} toques entrantes`
        : `${unreadMsgs} mensajes sin leer`,
      unreadPulses > 0 && unreadMsgs > 0
        ? `${totalHilosUpdates} updates (${unreadMsgs} messages, ${unreadPulses} taps)`
        : unreadPulses > 0
        ? `${unreadPulses} incoming taps`
        : `${unreadMsgs} unread messages`,
      unreadPulses > 0 && unreadMsgs > 0
        ? `${totalHilosUpdates} novidades (${unreadMsgs} mensagens, ${unreadPulses} toques)`
        : unreadPulses > 0
        ? `${unreadPulses} toques recebidos`
        : `${unreadMsgs} mensagens não lidas`
    );

    const hilosLabel = pickLang(language, "Mensajes", "Messages", "Mensagens");
    const nightLabel = pickLang(language, "Noche", "Night", "Noite");
    const diaryLabel = pickLang(language, "Agenda", "Diary", "Agenda");
    const accountLabel = pickLang(language, "Perfil", "Profile", "Perfil");

    return [
      {
        id: "grid",
        href: "/radar",
        label: "Radar",
        ariaLabel: "Radar",
        Icon: Compass,
      },
      {
        id: "chat",
        href: "/chat",
        label: hilosLabel,
        ariaLabel: hilosLabel,
        Icon: MessageCircle,
        badge:
          isMounted && totalHilosUpdates > 0
            ? {
                testId: "hilos-unread-badge",
                text: totalHilosUpdates > 9 ? "9+" : totalHilosUpdates,
                title: hilosBadgeTitle,
                ariaLabel: pickLang(
                  language,
                  `${totalHilosUpdates} novedades`,
                  `${totalHilosUpdates} updates`,
                  `${totalHilosUpdates} novidades`
                ),
                variant: "crimson",
              }
            : null,
        subItems: [
          {
            id: "chat-messages",
            href: "/chat",
            label: pickLang(language, "Conversaciones", "Chats", "Conversas"),
            isActive:
              (pathname === "/chat" &&
                urlQueryTab !== "groups" &&
                urlQueryTab !== "pulses") ||
              Boolean(pathname?.startsWith("/chat/")),
          },
          {
            id: "chat-groups",
            href: "/chat?tab=groups",
            label: pickLang(language, "Grupos", "Groups", "Grupos"),
            isActive:
              (pathname === "/chat" && urlQueryTab === "groups") ||
              Boolean(pathname?.startsWith("/groups")),
          },
          {
            id: "chat-pulses",
            href: "/chat?tab=pulses",
            label: pickLang(language, "Toques", "Nudges", "Toques"),
            isActive: pathname === "/chat" && urlQueryTab === "pulses",
          },
        ],
      },
      ...(nocheVivaEnabled
        ? [
            {
              id: "nightlife" as ActiveNavView,
              href: "/nightlife",
              label: nightLabel,
              ariaLabel: nightLabel,
              Icon: Sparkles,
            },
          ]
        : []),
      {
        id: "diary",
        href: "/diary",
        label: diaryLabel,
        ariaLabel: diaryLabel,
        Icon: Calendar,
        badge:
          isMounted && upcomingCount > 0
            ? {
                testId: "diary-upcoming-badge",
                text: upcomingCount,
                ariaLabel: pickLang(
                  language,
                  `${upcomingCount} citas próximas`,
                  `${upcomingCount} upcoming dates`,
                  `${upcomingCount} encontros próximos`
                ),
                variant: "violet",
              }
            : null,
        subItems: [
          {
            id: "diary-new",
            href: "/diary/new",
            label: pickLang(
              language,
              "Nueva cita",
              "New date",
              "Novo encontro"
            ),
            isActive: pathname === "/diary/new",
          },
          {
            id: "diary-exposure",
            href: "/diary/exposure",
            label: pickLang(
              language,
              "Aviso anónimo ETS",
              "Anonymous STI alert",
              "Aviso anônimo de IST"
            ),
            isActive: pathname === "/diary/exposure",
          },
        ],
      },
      {
        id: "account",
        href: "/account",
        label: accountLabel,
        ariaLabel: accountLabel,
        Icon: User,
        subItems: [
          {
            id: "account-security",
            href: "/account/security",
            label: pickLang(
              language,
              "Salud y Seguridad",
              "Health & Security",
              "Saúde e Segurança"
            ),
            isActive:
              pathname === "/account/security" || pathname === "/safety",
          },
          {
            id: "account-photos",
            href: "/account/photos",
            label: pickLang(
              language,
              "Fotos y álbumes",
              "Photos & albums",
              "Fotos e álbuns"
            ),
            isActive: pathname === "/account/photos",
          },
          {
            id: "account-vibe",
            href: "/account/vibe",
            label: pickLang(
              language,
              "Mi ficha y lugar",
              "Card & place",
              "Minha ficha e local"
            ),
            isActive: pathname === "/account/vibe",
          },
          {
            id: "account-kinks",
            href: "/account/kinks",
            label: pickLang(language, "Morbos", "Kinks", "Fetiches"),
            isActive: pathname === "/account/kinks",
          },
          {
            id: "account-testimonials",
            href: "/account/testimonials",
            label: pickLang(
              language,
              "Testimonios",
              "Testimonials",
              "Depoimentos"
            ),
            isActive: pathname === "/account/testimonials",
          },
          {
            id: "account-settings",
            href: "/account/settings",
            label: pickLang(language, "Ajustes", "Settings", "Ajustes"),
            isActive: pathname === "/account/settings",
          },
          {
            id: "account-upgrade",
            href: "/upgrade",
            label: pickLang(
              language,
              "Vessel Unlimited",
              "Vessel Unlimited",
              "Vessel Unlimited"
            ),
            isActive: pathname === "/upgrade",
          },
        ],
      },
    ];
  }, [
    language,
    isMounted,
    unreadMessagesCount,
    unreadGroupsCount,
    unreadPulsesCount,
    upcomingCount,
    nocheVivaEnabled,
    pathname,
    urlQueryTab,
  ]);

  const navigateWithTransition = (
    e: React.MouseEvent,
    targetHref: string,
    navId: ActiveNavView
  ) => {
    setActiveView(navId);
    const [targetPath] = targetHref.split("?");
    const currentFull =
      typeof window !== "undefined"
        ? `${window.location.pathname}${window.location.search}`
        : pathname;
    if (currentFull !== targetHref || pathname !== targetPath) {
      e.preventDefault();
      safeStartViewTransition(() => {
        router.push(targetHref);
      });
    }
  };

  return (
    <nav
      role="navigation"
      aria-label={pickLang(
        language,
        "Navegación Principal de VESSEL",
        "VESSEL Primary Navigation",
        "Navegação Principal do VESSEL"
      )}
      aria-hidden={isHiddenByKeyboard || undefined}
      data-keyboard-hidden={isHiddenByKeyboard ? "true" : undefined}
      className={`fixed bottom-0 left-0 right-0 z-40 px-2 sm:px-4 lg:top-4 lg:bottom-4 lg:left-4 lg:right-auto lg:w-[84px] xl:w-[192px] lg:px-0 lg:pb-0 pointer-events-none pb-[max(env(safe-area-inset-bottom,0px),10px)] select-none transition-[transform,opacity] duration-200 ease-out ${
        isHiddenByKeyboard
          ? "translate-y-full opacity-0 lg:translate-y-0 lg:opacity-100"
          : "translate-y-0 opacity-100"
      }`}
    >
      {/* Adaptive Liquid Glass bottom scroll edge diffraction mask (mobile dock only) */}
      {!isHiddenByKeyboard && (
        <ScrollEdgeGlassMask
          edge="bottom"
          intensity="hard"
          heightClassName="h-32"
          className="fixed -z-10 lg:hidden"
        />
      )}

      <div
        className={`w-full max-w-lg sm:max-w-xl lg:max-w-none lg:h-full mx-auto ${
          isHiddenByKeyboard
            ? "pointer-events-none lg:pointer-events-auto"
            : "pointer-events-auto"
        }`}
      >
        {/* Suspended Liquid Glass Dock (Mobile) / Full-Height Floating Left Rail (Desktop lg+) */}
        <GlassEffectContainer
          namespace="primary-dock"
          spacing={6}
          className={`w-full block lg:h-full lg:flex lg:flex-col ${VESSEL_TOKENS.materials.chrome} liquid-glass-dock ${VESSEL_TOKENS.concentric.dock.outer} ${VESSEL_TOKENS.concentric.dock.padding} lg:py-3`}
        >
          {/* Desktop Brand Anchor above Navigation Rail */}
          <div className="hidden lg:flex flex-col items-center xl:items-stretch w-full shrink-0">
            <BrutalistButton
              type="button"
              variant="ghost"
              data-testid="desktop-rail-logo"
              title="VESSEL · Radar"
              aria-label="VESSEL · Radar"
              onClick={() => {
                audioEngine.playPulse();
                setActiveView("grid");
                if (pathname !== "/radar") {
                  safeStartViewTransition(() => {
                    router.push("/radar");
                  });
                }
              }}
              className="!min-h-[44px] !w-full !px-2 xl:!px-2.5 !rounded-[20px] flex items-center justify-center xl:justify-start border-0 !bg-transparent hover:!bg-obsidian-hover/55 shrink-0"
            >
              <VesselLogo
                size={26}
                showWordmark={false}
                className="xl:hidden"
              />
              <VesselLogo
                size={28}
                showWordmark={true}
                className="hidden xl:inline-flex"
              />
            </BrutalistButton>
            <div
              className="h-px w-full bg-glass-rim/35 my-2"
              aria-hidden="true"
            />
          </div>

          <div
            className={`grid ${
              nocheVivaEnabled ? "grid-cols-5" : "grid-cols-4"
            } lg:flex lg:flex-col lg:flex-1 lg:min-h-0 lg:overflow-y-auto custom-scrollbar items-center xl:items-stretch gap-1 sm:gap-1.5 xl:gap-1 w-full`}
          >
            {navNodes.map(
              ({ id, href, label, ariaLabel, Icon, badge, subItems }) => {
                const isActive = currentTab === id;

                return (
                  <div
                    key={id}
                    className="w-full flex flex-col items-center xl:items-stretch"
                  >
                    <MotionLink
                      href={href}
                      prefetch
                      whileTap={{ scale: 0.95 }}
                      onPointerMove={updateInteractiveSpecularPointer}
                      onClick={(e) => {
                        if (!isActive) audioEngine.playPulse();
                        navigateWithTransition(e, href, id);
                      }}
                      className={`relative flex flex-col xl:flex-row items-center justify-center xl:justify-start xl:gap-2.5 xl:px-2.5 w-full py-1 h-[54px] sm:h-[56px] lg:h-[54px] xl:h-[44px] ${VESSEL_TOKENS.concentric.dock.inner} border-0 liquid-glass-interactive transition-colors duration-200 group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary select-none ${
                        isActive
                          ? "text-glass-primary"
                          : "text-glass-secondary hover:text-glass-primary hover:bg-obsidian-hover/55"
                      }`}
                      aria-label={ariaLabel}
                      aria-current={isActive ? "page" : undefined}
                    >
                      {isActive && (
                        <motion.div
                          layoutId="glass-nav-pill-orb"
                          className={`absolute inset-0 ${VESSEL_TOKENS.concentric.dock.inner} ${VESSEL_TOKENS.materials.lensViolet} pointer-events-none`}
                          transition={VESSEL_TOKENS.motion.lensLiquidSpring}
                        />
                      )}

                      <div className="relative z-10 w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center shrink-0">
                        <Icon
                          className={`w-5 h-5 transition-all duration-200 ${
                            isActive
                              ? "text-[var(--vessel-accent-ink)] stroke-[2.25]"
                              : "stroke-[1.9] text-glass-secondary group-hover:text-glass-primary group-hover:scale-105"
                          }`}
                        />
                        <AnimatePresence initial={false}>
                          {badge && (
                            <motion.span
                              key={badge.testId}
                              initial={{ opacity: 0, scale: 0.5 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.5 }}
                              transition={VESSEL_TOKENS.motion.morphDropletSpring}
                              data-testid={badge.testId}
                              title={badge.title}
                              aria-label={badge.ariaLabel}
                              className={`absolute -top-1 -right-2 z-20 ${
                                badge.variant === "crimson"
                                  ? "min-w-[17px] h-[17px] text-[10px] px-1 bg-bloodNeon shadow-[0_2px_8px_rgba(214,61,66,0.38)]"
                                  : "min-w-[16px] h-[16px] text-[10px] px-1 bg-primary shadow-[0_2px_8px_rgba(224,90,71,0.34)]"
                              } text-white font-sans font-bold tabular-nums rounded-full ring-1 ring-glass-canvas flex items-center justify-center pointer-events-none`}
                            >
                              {badge.text}
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </div>

                      <span
                        className={`relative z-10 text-[11px] xl:text-sm font-sans tracking-[-0.01em] truncate transition-colors duration-200 ${
                          isActive
                            ? "font-semibold text-[var(--vessel-accent-ink)]"
                            : "font-medium text-glass-secondary group-hover:text-glass-primary"
                        }`}
                      >
                        {label}
                      </span>
                    </MotionLink>

                    {/* Desktop xl+ Curated Submenu Rail (solo opción elegida) */}
                    {isActive && subItems && subItems.length > 0 && (
                      <div
                        data-testid={`desktop-submenu-${id}`}
                        className="hidden xl:flex flex-col border-l border-glass-rim/35 ml-3.5 pl-2 mt-1 mb-2 space-y-0.5"
                      >
                        {subItems.map((sub) => (
                          <Link
                            key={sub.id}
                            href={sub.href}
                            prefetch
                            onClick={(e) => {
                              audioEngine.playPulse();
                              navigateWithTransition(e, sub.href, id);
                            }}
                            aria-current={sub.isActive ? "page" : undefined}
                            className={`flex items-center min-h-[32px] px-2 py-1 rounded-[12px] text-xs font-sans transition-colors truncate ${
                              sub.isActive
                                ? "bg-electricViolet/12 text-[var(--vessel-accent-ink)] font-semibold"
                                : "text-glass-secondary hover:text-glass-primary hover:bg-obsidian-hover/45 font-medium"
                            }`}
                          >
                            <span className="truncate">{sub.label}</span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              }
            )}
          </div>

          {/* Desktop Left Rail Persistent Subscription Entry (button role preserves 4 primary links contract) */}
          <div className="hidden lg:flex flex-col w-full shrink-0 pt-2 mt-2 border-t border-glass-rim/35">
            <BrutalistButton
              type="button"
              variant={isUnlimited ? "glass" : "amber"}
              size="compact"
              soundEffect="pulse"
              data-testid="desktop-rail-upgrade-btn"
              onClick={() => {
                audioEngine.playPulse();
                safeStartViewTransition(() => {
                  router.push("/upgrade");
                });
              }}
              aria-label={pickLang(
                language,
                "Planes y suscripción Vessel Unlimited",
                "Vessel Unlimited plans & subscription",
                "Planos e assinatura Vessel Unlimited"
              )}
              title={pickLang(
                language,
                "Ver planes Vessel Unlimited",
                "View Vessel Unlimited plans",
                "Ver planos Vessel Unlimited"
              )}
              className="!w-full !min-h-[40px] !px-2 xl:!px-3 !rounded-[18px] flex items-center justify-center xl:justify-start gap-2 text-xs font-sans font-bold"
            >
              <Crown
                className={`w-4 h-4 shrink-0 ${
                  isUnlimited ? "text-[var(--vessel-sage-ink)]" : ""
                }`}
                aria-hidden="true"
              />
              <span className="hidden xl:inline truncate">
                {isUnlimited
                  ? pickLang(language, "Unlimited Activo", "Unlimited Active", "Unlimited Ativo")
                  : pickLang(language, "Pasate a Pro", "Go Unlimited", "Ser Unlimited")}
              </span>
            </BrutalistButton>
          </div>
        </GlassEffectContainer>
      </div>
    </nav>
  );
};
