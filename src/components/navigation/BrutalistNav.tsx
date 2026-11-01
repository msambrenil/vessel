"use client";

import React, { useMemo, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  useSettings,
  useChat,
  useRadarMatrix,
  useDiary,
} from "@/context/VesselContext";
import {
  MessageCircle,
  Compass,
  Calendar,
  Sparkles,
  User,
  type LucideIcon,
} from "lucide-react";
import { ActiveNavView } from "@/types/vessel";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import {
  GlassEffectContainer,
  ScrollEdgeGlassMask,
  VESSEL_TOKENS,
  updateInteractiveSpecularPointer,
} from "@/components/ui";

const MotionLink = motion.create(Link);

interface NavBadgeConfig {
  testId: string;
  text: string | number;
  title?: string;
  ariaLabel?: string;
  variant: "crimson" | "violet";
}

interface NavNodeConfig {
  id: ActiveNavView;
  href: string;
  label: string;
  ariaLabel: string;
  Icon: LucideIcon;
  badge?: NavBadgeConfig | null;
}

export const BrutalistNav: React.FC = () => {
  const router = useRouter();
  const pathname = usePathname();
  const { activeView, setActiveView, unreadPulsesCount } = useRadarMatrix();
  const { language } = useSettings();
  const { unreadMessagesCount } = useChat();
  const { diaryEntries } = useDiary();

  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const upcomingCount = useMemo(
    () => diaryEntries?.filter((e) => e.isUpcoming).length || 0,
    [diaryEntries]
  );

  const currentTab: ActiveNavView = useMemo(() => {
    if (pathname?.startsWith("/chat")) return "chat";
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
    const unreadPulses = unreadPulsesCount || 0;
    const totalHilosUpdates = unreadMsgs + unreadPulses;

    const hilosBadgeTitle =
      language === "es"
        ? unreadPulses > 0 && unreadMsgs > 0
          ? `${totalHilosUpdates} novedades (${unreadMsgs} mensajes, ${unreadPulses} toques)`
          : unreadPulses > 0
          ? `${unreadPulses} toques entrantes`
          : `${unreadMsgs} mensajes sin leer`
        : unreadPulses > 0 && unreadMsgs > 0
        ? `${totalHilosUpdates} updates (${unreadMsgs} messages, ${unreadPulses} taps)`
        : unreadPulses > 0
        ? `${unreadPulses} incoming taps`
        : `${unreadMsgs} unread messages`;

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
        label: language === "es" ? "Hilos" : "Threads",
        ariaLabel: language === "es" ? "Hilos" : "Threads",
        Icon: MessageCircle,
        badge:
          isMounted && totalHilosUpdates > 0
            ? {
                testId: "hilos-unread-badge",
                text: totalHilosUpdates > 9 ? "9+" : totalHilosUpdates,
                title: hilosBadgeTitle,
                ariaLabel:
                  language === "es"
                    ? `${totalHilosUpdates} novedades`
                    : `${totalHilosUpdates} updates`,
                variant: "crimson",
              }
            : null,
      },
      {
        id: "nightlife",
        href: "/nightlife",
        label: language === "es" ? "Noche" : "Night",
        ariaLabel: language === "es" ? "Noche" : "Night",
        Icon: Sparkles,
      },
      {
        id: "diary",
        href: "/diary",
        label: language === "es" ? "Agenda" : "Diary",
        ariaLabel: language === "es" ? "Agenda" : "Diary",
        Icon: Calendar,
        badge:
          isMounted && upcomingCount > 0
            ? {
                testId: "diary-upcoming-badge",
                text: upcomingCount,
                ariaLabel:
                  language === "es"
                    ? `${upcomingCount} citas próximas`
                    : `${upcomingCount} upcoming dates`,
                variant: "violet",
              }
            : null,
      },
      {
        id: "account",
        href: "/account",
        label: language === "es" ? "Perfil" : "Profile",
        ariaLabel: language === "es" ? "Perfil" : "Profile",
        Icon: User,
      },
    ];
  }, [language, isMounted, unreadMessagesCount, unreadPulsesCount, upcomingCount]);

  return (
    <nav
      role="navigation"
      aria-label={
        language === "es"
          ? "Navegación Principal de VESSEL"
          : "VESSEL Primary Navigation"
      }
      className="fixed bottom-0 left-0 right-0 z-40 px-2 sm:px-4 pointer-events-none pb-[max(env(safe-area-inset-bottom,0px),10px)] select-none"
    >
      {/* Adaptive Liquid Glass bottom scroll edge diffraction mask (iOS 26 bottomEdgeEffect) */}
      <ScrollEdgeGlassMask
        edge="bottom"
        intensity="hard"
        heightClassName="h-32"
        className="fixed -z-10"
      />

      <div className="w-full max-w-lg sm:max-w-xl mx-auto pointer-events-auto">
        {/* Suspended Liquid Glass Dock — Solid Glass Body with 36px Blur & High Text Contrast */}
        <GlassEffectContainer
          namespace="primary-dock"
          spacing={6}
          className={`w-full block ${VESSEL_TOKENS.materials.chrome} liquid-glass-dock ${VESSEL_TOKENS.concentric.dock.outer} ${VESSEL_TOKENS.concentric.dock.padding}`}
        >
          <div className="grid grid-cols-5 items-center gap-1 sm:gap-1.5 w-full">
            {navNodes.map(({ id, href, label, ariaLabel, Icon, badge }) => {
              const isActive = currentTab === id;

              return (
                <MotionLink
                  key={id}
                  href={href}
                  prefetch
                  whileTap={{ scale: 0.95 }}
                  onPointerMove={updateInteractiveSpecularPointer}
                  onClick={(e) => {
                    if (!isActive) audioEngine.playPulse();
                    setActiveView(id);
                    if (pathname !== href) {
                      e.preventDefault();
                      safeStartViewTransition(() => {
                        router.push(href);
                      });
                    }
                  }}
                  className={`relative flex flex-col items-center justify-center w-full py-1 h-[54px] sm:h-[56px] ${VESSEL_TOKENS.concentric.dock.inner} border-0 liquid-glass-interactive transition-colors duration-200 group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary select-none ${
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
                          ? "text-glass-primary stroke-[2.3] drop-shadow-[0_0_8px_rgba(139,92,246,0.45)]"
                          : "stroke-[1.95] text-glass-secondary group-hover:text-glass-primary group-hover:scale-105"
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
                              ? "min-w-[17px] h-[17px] text-[10px] px-1 bg-gradient-to-b from-rose-400 to-bloodNeon shadow-[inset_0_1px_0_0_rgba(255,255,255,0.42),0_3px_10px_rgba(244,63,94,0.5)]"
                              : "min-w-[16px] h-[16px] text-[9.5px] px-1 bg-gradient-to-b from-purple-400 to-electricViolet shadow-[inset_0_1px_0_0_rgba(255,255,255,0.38),0_3px_10px_rgba(139,92,246,0.45)]"
                          } text-white font-mono font-bold tabular-nums rounded-full ring-1 ring-glass-canvas flex items-center justify-center pointer-events-none`}
                        >
                          {badge.text}
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </div>

                  <span
                    className={`relative z-10 text-[11px] font-sans tracking-[-0.01em] truncate transition-colors duration-200 ${
                      isActive
                        ? "font-semibold text-glass-primary"
                        : "font-medium text-glass-secondary group-hover:text-glass-primary"
                    }`}
                  >
                    {label}
                  </span>
                </MotionLink>
              );
            })}
          </div>
        </GlassEffectContainer>
      </div>
    </nav>
  );
};
