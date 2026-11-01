"use client";

import React, { useState, useEffect, useMemo } from "react";
import dynamic from "next/dynamic";
import { MotionConfig } from "framer-motion";
import {
  useRadarMatrix,
  useLogistics,
  useAuth,
} from "@/context/VesselContext";
import { BrutalistHeader } from "@/components/brand/BrutalistHeader";
import { BrutalistNav } from "@/components/navigation/BrutalistNav";
import { ModalHost } from "@/components/modals/ModalHost";
import { BetaVipGateScreen } from "@/components/auth/BetaVipGateScreen";
import { LiquidGlassFilters } from "@/components/ui/LiquidGlassFilters";
import { SpatialAmbientCanvas } from "@/components/shell/SpatialAmbientCanvas";
import { getLocalVipVerification } from "@/lib/firebase/inviteService";

import { usePathname } from "next/navigation";
import { ActiveNavView } from "@/types/vessel";

const EnRouteBanner = dynamic(
  () => import("@/components/radar/EnRouteBanner").then((m) => m.EnRouteBanner),
  { ssr: false }
);
const UpcomingEncounterBanner = dynamic(
  () => import("@/components/radar/UpcomingEncounterBanner").then((m) => m.UpcomingEncounterBanner),
  { ssr: false }
);

interface AppShellProps {
  children: React.ReactNode;
  activeViewOverride?: "grid" | "pulses" | "chat" | "diary" | "account";
}

export function AppShell({ children, activeViewOverride }: AppShellProps) {
  const pathname = usePathname();
  const { activeView, setActiveView } = useRadarMatrix();
  const { enRouteState, batteryEngineState } = useLogistics();
  const { isAuthenticated, authUser } = useAuth();

  const [vipGateUnlocked, setVipGateUnlocked] = useState<boolean>(false);
  const [isScrolled, setIsScrolled] = useState<boolean>(false);
  const [isMounted, setIsMounted] = useState<boolean>(false);

  const isBatteryCritical =
    isMounted &&
    Boolean(
      batteryEngineState &&
        !batteryEngineState.isCharging &&
        typeof batteryEngineState.level === "number" &&
        batteryEngineState.level <= 15
    );

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const currentView: ActiveNavView = useMemo(() => {
    if (pathname?.startsWith("/chat")) return "chat";
    if (pathname?.startsWith("/diary")) return "diary";
    if (pathname?.startsWith("/account")) return "account";
    if (pathname?.startsWith("/nightlife")) return "nightlife";
    if (pathname?.startsWith("/radar") || pathname === "/") return "grid";
    return activeViewOverride || activeView;
  }, [pathname, activeViewOverride, activeView]);

  const isImmersiveSubroute = useMemo(() => {
    if (!pathname) return false;
    return (
      (pathname.startsWith("/radar/") && pathname !== "/radar") ||
      (pathname.startsWith("/chat/") && pathname !== "/chat") ||
      (pathname.startsWith("/account/") && pathname !== "/account") ||
      (pathname.startsWith("/nightlife/") && pathname !== "/nightlife") ||
      (pathname.startsWith("/diary/") && pathname !== "/diary") ||
      pathname === "/safety"
    );
  }, [pathname]);

  const isChatViewportLocked = useMemo(() => {
    if (!pathname) return false;
    const segments = pathname.split("/").filter(Boolean);
    return segments.length === 2 && segments[0] === "chat";
  }, [pathname]);

  useEffect(() => {
    if (currentView !== activeView) {
      setActiveView(currentView);
    }
  }, [currentView, activeView, setActiveView]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 35);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const check = getLocalVipVerification(authUser?.uid);
    setVipGateUnlocked(check.verified && isAuthenticated);
  }, [isAuthenticated, authUser]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    if (isBatteryCritical) {
      document.documentElement.setAttribute("data-battery-critical", "true");
    } else {
      document.documentElement.removeAttribute("data-battery-critical");
    }
    return () => {
      document.documentElement.removeAttribute("data-battery-critical");
    };
  }, [isBatteryCritical]);

  if (pathname?.startsWith("/api")) {
    return <>{children}</>;
  }

  if (pathname?.startsWith("/admin")) {
    return (
      <MotionConfig reducedMotion="user">
        <LiquidGlassFilters disabled={isBatteryCritical} />
        <SpatialAmbientCanvas disabled={isBatteryCritical} />
        <div
          data-battery-critical={isBatteryCritical ? "true" : undefined}
          className="relative z-10 min-h-[100dvh] w-full bg-glass-canvas text-glass-primary"
        >
          {children}
        </div>
      </MotionConfig>
    );
  }

  if (isMounted && (!isAuthenticated || !vipGateUnlocked)) {
    return (
      <MotionConfig reducedMotion="user">
        <LiquidGlassFilters disabled={isBatteryCritical} />
        <SpatialAmbientCanvas disabled={isBatteryCritical} />
        <BetaVipGateScreen onVipUnlocked={() => setVipGateUnlocked(true)} />
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <LiquidGlassFilters disabled={isBatteryCritical} />
      <div
        data-battery-critical={isBatteryCritical ? "true" : undefined}
        className={`flex flex-col flex-1 relative bg-glass-canvas text-glass-primary w-full selection:bg-electricViolet selection:text-white transition-colors duration-200 ${
          isChatViewportLocked
            ? "h-[100dvh] max-h-[100dvh] overflow-hidden"
            : "min-h-[100dvh]"
        }`}
      >
        <SpatialAmbientCanvas disabled={isBatteryCritical} />

        {/* Centered Responsive Container */}
        <div
          className={`w-full max-w-4xl lg:max-w-5xl xl:max-w-6xl mx-auto flex flex-col flex-1 relative z-10 ${
            isChatViewportLocked
              ? "h-[100dvh] max-h-[100dvh] min-h-0 overflow-hidden"
              : "min-h-[100dvh]"
          }`}
        >
          {!isImmersiveSubroute && <BrutalistHeader isCompact={isScrolled} />}

          {/* Route Content */}
          <main
            className={`flex-1 flex flex-col view-transition-container px-0 ${
              isChatViewportLocked
                ? "min-h-0 overflow-hidden pb-0"
                : isImmersiveSubroute
                ? "pb-0"
                : "sm:px-2 lg:px-4 pb-[calc(5.75rem+env(safe-area-inset-bottom,0px))]"
            }`}
          >
            {children}
          </main>

          {/* Tactical Bottom Mini-Dock for Active Telemetry Banners in Thumb Zone */}
          {!isImmersiveSubroute && isMounted && (enRouteState.isActive || currentView === "grid") && (
            <aside
              aria-label="Alertas y telemetría activa"
              style={{ bottom: "calc(5.25rem + env(safe-area-inset-bottom, 0px))" }}
              className="fixed left-0 right-0 z-30 pointer-events-none"
            >
              <div className="w-full max-w-4xl lg:max-w-5xl xl:max-w-6xl mx-auto px-2 sm:px-4 pointer-events-auto space-y-1.5">
                {enRouteState.isActive && <EnRouteBanner />}
                {currentView === "grid" && <UpcomingEncounterBanner />}
              </div>
            </aside>
          )}

          {/* 5-Node Floating Liquid Glass Dock */}
          {!isImmersiveSubroute && <BrutalistNav />}

          {/* Decoupled Transactional Overlay Host */}
          <ModalHost />
        </div>
      </div>
    </MotionConfig>
  );
}
