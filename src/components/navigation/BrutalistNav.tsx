"use client";

import React, { useMemo, useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  useSettings,
  useChat,
  useRadarMatrix,
} from "@/context/VesselContext";
import { MessageCircle, Compass } from "lucide-react";
import { ActiveNavView } from "@/types/vessel";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { SignalOrb } from "@/components/navigation/SignalOrb";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";

const MotionLink = motion.create(Link);

export const BrutalistNav: React.FC = () => {
  const router = useRouter();
  const pathname = usePathname();
  const { activeView, setActiveView, unreadPulsesCount } = useRadarMatrix();
  const { language } = useSettings();
  const { unreadMessagesCount } = useChat();

  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const currentTab: ActiveNavView = useMemo(() => {
    if (pathname === "/chat" || pathname === "/pulses" || pathname === "/diary") return "chat";
    if (pathname === "/account") return "account";
    if (pathname === "/radar" || pathname === "/") return "grid";
    return activeView;
  }, [pathname, activeView]);

  useEffect(() => {
    if (currentTab !== activeView) {
      setActiveView(currentTab);
    }
  }, [currentTab, activeView, setActiveView]);

  return (
    <nav
      role="navigation"
      aria-label="Navegación Principal de VESSEL"
      className="fixed bottom-0 left-0 right-0 z-40 bg-obsidian-deep border-t border-white/10 select-none shadow-[0_-8px_30px_rgba(0,0,0,0.9)] pb-[max(env(safe-area-inset-bottom,0px),8px)]"
    >
      <div className="w-full max-w-4xl lg:max-w-5xl xl:max-w-6xl mx-auto px-1.5 sm:px-3 lg:px-6">
        <div className="grid grid-cols-3 items-center pt-1 pb-1">
          {/* 1. CIUDAD (/radar) */}
          <MotionLink
            href="/radar"
            prefetch
            whileTap={{ scale: 0.92 }}
            onClick={(e) => {
              if (currentTab !== "grid") audioEngine.playPulse();
              setActiveView("grid");
              if (pathname !== "/radar") {
                e.preventDefault();
                safeStartViewTransition(() => {
                  router.push("/radar");
                });
              }
            }}
            className={`relative flex flex-col items-center justify-center w-full py-1 h-[54px] sm:h-[56px] rounded-2xl transition-colors duration-200 group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electricViolet/70 select-none ${
              currentTab === "grid"
                ? "text-white"
                : "text-neutral-400 hover:text-neutral-200"
            }`}
            aria-label="Ciudad"
            aria-current={currentTab === "grid" ? "page" : undefined}
          >
            {currentTab === "grid" && (
              <motion.div
                layoutId="brutalist-nav-pill-orb"
                className="absolute inset-1 rounded-2xl bg-gradient-to-b from-electricViolet/25 via-electricViolet/15 to-electricViolet/5 border border-electricViolet/50 shadow-[0_0_24px_rgba(139,92,246,0.35),inset_0_1px_4px_rgba(255,255,255,0.2)] pointer-events-none"
                transition={{
                  type: "spring",
                  stiffness: 340,
                  damping: 28,
                  mass: 0.75,
                }}
              />
            )}
            <div className="relative z-10 w-7 h-7 flex items-center justify-center flex-shrink-0">
              <Compass
                className={`w-5 h-5 transition-all duration-300 ${
                  currentTab === "grid"
                    ? "text-electricViolet-glow stroke-[2.5] drop-shadow-[0_0_10px_rgba(167,139,250,0.95)]"
                    : "stroke-[1.8] text-neutral-400 group-hover:text-neutral-200"
                }`}
              />
            </div>
            <span
              className={`relative z-10 text-[9px] sm:text-[10px] font-mono uppercase tracking-wider mt-0.5 truncate transition-colors duration-200 ${
                currentTab === "grid"
                  ? "text-electricViolet-glow font-black drop-shadow-[0_0_8px_rgba(139,92,246,0.7)]"
                  : "text-neutral-400 font-bold group-hover:text-neutral-200"
              }`}
            >
              CIUDAD
            </span>
          </MotionLink>

          {/* 2. EL ORBE CENTRAL */}
          <SignalOrb />

          {/* 3. HILOS (/chat) */}
          <MotionLink
            href="/chat"
            prefetch
            whileTap={{ scale: 0.92 }}
            onClick={(e) => {
              if (currentTab !== "chat") audioEngine.playPulse();
              setActiveView("chat");
              if (pathname !== "/chat") {
                e.preventDefault();
                safeStartViewTransition(() => {
                  router.push("/chat");
                });
              }
            }}
            className={`relative flex flex-col items-center justify-center w-full py-1 h-[54px] sm:h-[56px] rounded-2xl transition-colors duration-200 group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electricViolet/70 select-none ${
              currentTab === "chat"
                ? "text-white"
                : "text-neutral-400 hover:text-neutral-200"
            }`}
            aria-label="Hilos"
            aria-current={currentTab === "chat" ? "page" : undefined}
          >
            {currentTab === "chat" && (
              <motion.div
                layoutId="brutalist-nav-pill-orb"
                className="absolute inset-1 rounded-2xl bg-gradient-to-b from-electricViolet/25 via-electricViolet/15 to-electricViolet/5 border border-electricViolet/50 shadow-[0_0_24px_rgba(139,92,246,0.35),inset_0_1px_4px_rgba(255,255,255,0.2)] pointer-events-none"
                transition={{
                  type: "spring",
                  stiffness: 340,
                  damping: 28,
                  mass: 0.75,
                }}
              />
            )}
            <div className="relative z-10 w-7 h-7 flex items-center justify-center flex-shrink-0">
              <MessageCircle
                className={`w-5 h-5 transition-all duration-300 ${
                  currentTab === "chat"
                    ? "text-electricViolet-glow stroke-[2.5] drop-shadow-[0_0_10px_rgba(167,139,250,0.95)]"
                    : "stroke-[1.8] text-neutral-400 group-hover:text-neutral-200"
                }`}
              />
              {isMounted && (unreadMessagesCount > 0 || unreadPulsesCount > 0) && (
                <span
                  data-testid="hilos-unread-badge"
                  className="absolute -top-1 -right-2.5 z-20 min-w-[16px] h-[16px] text-white text-[9px] font-mono font-black rounded-full flex items-center justify-center px-1 bg-bloodNeon shadow-[0_0_10px_rgba(255,30,56,0.9)] animate-pulse pointer-events-none"
                  title={
                    language === "es"
                      ? unreadPulsesCount > 0 && unreadMessagesCount > 0
                        ? `${(unreadMessagesCount || 0) + (unreadPulsesCount || 0)} novedades (${unreadMessagesCount} mensajes, ${unreadPulsesCount} toques)`
                        : unreadPulsesCount > 0
                        ? `${unreadPulsesCount} toques entrantes`
                        : `${unreadMessagesCount} mensajes sin leer`
                      : unreadPulsesCount > 0 && unreadMessagesCount > 0
                      ? `${(unreadMessagesCount || 0) + (unreadPulsesCount || 0)} updates (${unreadMessagesCount} messages, ${unreadPulsesCount} taps)`
                      : unreadPulsesCount > 0
                      ? `${unreadPulsesCount} incoming taps`
                      : `${unreadMessagesCount} unread messages`
                  }
                  aria-label={
                    language === "es"
                      ? `${(unreadMessagesCount || 0) + (unreadPulsesCount || 0)} novedades`
                      : `${(unreadMessagesCount || 0) + (unreadPulsesCount || 0)} updates`
                  }
                >
                  {(unreadMessagesCount || 0) + (unreadPulsesCount || 0) > 9
                    ? "9+"
                    : (unreadMessagesCount || 0) + (unreadPulsesCount || 0)}
                </span>
              )}
            </div>
            <span
              className={`relative z-10 text-[9px] sm:text-[10px] font-mono uppercase tracking-wider mt-0.5 truncate transition-colors duration-200 ${
                currentTab === "chat"
                  ? "text-electricViolet-glow font-black drop-shadow-[0_0_8px_rgba(139,92,246,0.7)]"
                  : "text-neutral-400 font-bold group-hover:text-neutral-200"
              }`}
            >
              HILOS
            </span>
          </MotionLink>
        </div>
      </div>
    </nav>
  );
};


