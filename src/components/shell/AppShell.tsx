"use client";

import React, { useState, useEffect, useMemo } from "react";
import { lazyComponent } from "@/lib/ui/lazyComponent";
import { MotionConfig } from "framer-motion";
import {
  useRadarMatrix,
  useLogistics,
  useAuth,
} from "@/context/VesselContext";
import { BrutalistHeader } from "@/components/brand/BrutalistHeader";
import { BrutalistNav } from "@/components/navigation/BrutalistNav";
import { ModalHost } from "@/components/modals/ModalHost";
import { RouteErrorBoundary } from "@/components/shell/RouteErrorBoundary";
import { BetaVipGateScreen } from "@/components/auth/BetaVipGateScreen";
import { VesselLogo } from "@/components/brand/VesselLogo";
import { LiquidGlassFilters } from "@/components/ui/LiquidGlassFilters";
import { resetBodyScrollLocks } from "@/components/ui/BrutalistModal";
import { ToastProvider } from "@/components/ui/Toast";
import { SpatialAmbientCanvas } from "@/components/shell/SpatialAmbientCanvas";
import { useSettingsOptional } from "@/context/domains/SettingsContext";
import { hasDoneIntentOnboardingLocally } from "@/components/auth/GenderInterestOnboardingModal";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";

import { usePathname, useRouter } from "@/lib/navigation/router";
import { ActiveNavView } from "@/types/vessel";

const EnRouteBanner = lazyComponent(() =>
  import("@/components/radar/EnRouteBanner").then((m) => ({ default: m.EnRouteBanner }))
);

interface AppShellProps {
  children: React.ReactNode;
  activeViewOverride?: "grid" | "pulses" | "chat" | "diary" | "account";
}

export function AppShell({ children, activeViewOverride }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { activeView, setActiveView } = useRadarMatrix();
  const { enRouteState, batteryEngineState } = useLogistics();
  const {
    isAuthenticated,
    isAuthLoading,
    currentUserUid,
    myProfile,
    isAuthModalOpen,
    authModalMode,
    closeAuthModal,
    isLivenessModalOpen,
    closeLivenessModal,
  } = useAuth();
  const settings = useSettingsOptional();

  const [isScrolled, setIsScrolled] = useState<boolean>(false);
  const [isMounted, setIsMounted] = useState<boolean>(false);
  const [isKeyboardOpen, setIsKeyboardOpen] = useState<boolean>(false);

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

  // Al entrar autenticado en la raíz "/" o en "/auth" sin submodo explícito, ir siempre primero al Radar
  useEffect(() => {
    if (!isMounted || isAuthLoading || !isAuthenticated) return;
    if (pathname === "/") {
      setActiveView("grid");
      safeStartViewTransition(() => {
        router.replace("/radar");
      });
      return;
    }
    if (pathname === "/auth" && typeof window !== "undefined") {
      const modeParam = new URLSearchParams(window.location.search).get("mode");
      if (modeParam !== "session" && modeParam !== "link") {
        setActiveView("grid");
        safeStartViewTransition(() => {
          router.replace("/radar");
        });
      }
    }
  }, [isMounted, isAuthLoading, isAuthenticated, pathname, router, setActiveView]);

  // Primer ingreso: pedir rol, qué rol busca e intereses una única vez
  useEffect(() => {
    if (!isMounted || isAuthLoading || !isAuthenticated || !pathname) return;
    if (
      !currentUserUid ||
      currentUserUid === "local-user" ||
      currentUserUid === "unauthenticated" ||
      !myProfile
    ) {
      return;
    }
    const excluded =
      pathname.startsWith("/onboarding") ||
      pathname.startsWith("/admin") ||
      pathname.startsWith("/auth") ||
      pathname.startsWith("/terminos") ||
      pathname.startsWith("/terms") ||
      pathname.startsWith("/privacidad") ||
      pathname.startsWith("/privacy") ||
      pathname.startsWith("/preview");
    if (excluded) return;

    if (
      myProfile.isProfileSetupComplete ||
      myProfile.isProfileCustomized ||
      (Array.isArray(myProfile.genderInterests) &&
        myProfile.genderInterests.length > 0) ||
      (Array.isArray(myProfile.seekingRoles) &&
        myProfile.seekingRoles.length > 0) ||
      hasDoneIntentOnboardingLocally(currentUserUid)
    ) {
      return;
    }

    safeStartViewTransition(() => {
      router.replace("/onboarding/intent");
    });
  }, [
    isMounted,
    isAuthLoading,
    isAuthenticated,
    currentUserUid,
    myProfile,
    pathname,
    router,
  ]);

  // Zero-Modal bridge: any openUnlimitedModal() call navigates directly to /upgrade
  useEffect(() => {
    if (!settings?.isUnlimitedModalOpen) return;
    settings.closeUnlimitedModal?.();
    if (pathname !== "/upgrade") {
      safeStartViewTransition(() => {
        router.push("/upgrade");
      });
    }
  }, [settings, pathname, router]);

  // Zero-Modal bridge: any openAuthModal() call navigates directly to /auth
  useEffect(() => {
    if (!isAuthModalOpen) return;
    const mode = authModalMode || "login";
    closeAuthModal();
    if (mode === "verify") {
      if (pathname !== "/account/verify") {
        safeStartViewTransition(() => {
          router.push("/account/verify");
        });
      }
      return;
    }
    if (pathname !== "/auth") {
      safeStartViewTransition(() => {
        router.push(`/auth?mode=${encodeURIComponent(mode)}`);
      });
    }
  }, [isAuthModalOpen, authModalMode, closeAuthModal, pathname, router]);

  // Zero-Modal bridge: any openLivenessModal() call navigates directly to /account/verify?method=liveness
  useEffect(() => {
    if (!isLivenessModalOpen) return;
    closeLivenessModal();
    if (pathname !== "/account/verify") {
      safeStartViewTransition(() => {
        router.push("/account/verify?method=liveness");
      });
    }
  }, [isLivenessModalOpen, closeLivenessModal, pathname, router]);

  const currentView: ActiveNavView = useMemo(() => {
    if (pathname?.startsWith("/chat") || pathname?.startsWith("/groups")) return "chat";
    if (pathname?.startsWith("/diary")) return "diary";
    if (pathname?.startsWith("/account")) return "account";
    if (pathname?.startsWith("/nightlife")) return "nightlife";
    if (pathname?.startsWith("/radar") || pathname === "/") return "grid";
    return activeViewOverride || activeView;
  }, [pathname, activeViewOverride, activeView]);

  const showPrimaryNav = useMemo(() => {
    if (!pathname) return true;
    return (
      !pathname.startsWith("/auth") &&
      !pathname.startsWith("/onboarding")
    );
  }, [pathname]);

  const showTopHeader = useMemo(() => {
    if (!pathname) return true;
    return pathname === "/" || pathname === "/radar";
  }, [pathname]);

  const isRootPrimaryView = useMemo(() => {
    if (!pathname) return true;
    return (
      pathname === "/" ||
      pathname === "/radar" ||
      pathname === "/chat" ||
      pathname === "/nightlife" ||
      pathname === "/diary" ||
      pathname === "/account"
    );
  }, [pathname]);

  const isViewportLocked = useMemo(() => {
    if (!pathname) return false;
    const segments = pathname.split("/").filter(Boolean);
    if (
      segments[0] === "chat" &&
      (segments.length === 2 || segments[2] === "pact")
    ) {
      return true;
    }
    if (
      segments[0] === "groups" &&
      segments.length === 2 &&
      segments[1] !== "new"
    ) {
      return true;
    }
    if (
      segments[0] === "radar" &&
      segments.length === 2 &&
      !["echo", "filters", "travel", "en-route", "places"].includes(segments[1])
    ) {
      return true;
    }
    return false;
  }, [pathname]);

  const hasFloatingBottomBanner =
    isRootPrimaryView &&
    isMounted &&
    enRouteState.isActive;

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
    if (typeof document === "undefined") return;
    if (!showPrimaryNav) {
      document.documentElement.setAttribute("data-nav-hidden", "true");
    } else {
      document.documentElement.removeAttribute("data-nav-hidden");
    }
    return () => {
      document.documentElement.removeAttribute("data-nav-hidden");
    };
  }, [showPrimaryNav]);

  // Lock outer document scroll when inside viewport-locked routes (chat, groups chat, radar profile, pact)
  useEffect(() => {
    if (typeof document === "undefined" || !isViewportLocked) return;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    };
  }, [isViewportLocked]);

  // Clear any stale modal/viewport scroll locks when navigating to document-scrolling routes
  useEffect(() => {
    if (typeof document === "undefined" || isViewportLocked) return;
    if (!document.querySelector('[role="dialog"]')) {
      resetBodyScrollLocks();
    }
    try {
      if (
        typeof window !== "undefined" &&
        typeof window.scrollTo === "function" &&
        window.scrollY > 0
      ) {
        window.scrollTo(0, 0);
      }
    } catch {
      // Ignore unimplemented window.scrollTo in non-browser environments
    }
  }, [pathname, isViewportLocked]);

  // Mobile virtual keyboard detection + visualViewport height sync (prevents dock from eating composer space)
  useEffect(() => {
    if (typeof window === "undefined" || typeof document === "undefined") return;

    let rafId = 0;
    const isEditableElement = (el: EventTarget | null): boolean => {
      if (!(el instanceof HTMLElement)) return false;
      const tag = el.tagName;
      if (tag === "TEXTAREA" || el.isContentEditable) return true;
      if (tag === "INPUT") {
        const type = (el as HTMLInputElement).type;
        return !["checkbox", "radio", "range", "button", "submit", "reset", "file", "hidden"].includes(type);
      }
      return false;
    };

    const syncKeyboardAndViewport = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const vv = window.visualViewport;
        const isMobile = window.innerWidth < 1024;
        if (vv && isMobile) {
          document.documentElement.style.setProperty(
            "--vessel-vv-h",
            `${Math.round(vv.height)}px`
          );
        } else {
          document.documentElement.style.removeProperty("--vessel-vv-h");
        }

        const activeEditable = isEditableElement(document.activeElement);
        const heightShrink = vv ? window.innerHeight - vv.height : 0;
        const keyboardVisible =
          isMobile &&
          activeEditable &&
          (vv ? heightShrink > 120 : true);

        setIsKeyboardOpen(keyboardVisible);
        if (keyboardVisible) {
          document.documentElement.setAttribute("data-keyboard-open", "true");
        } else {
          document.documentElement.removeAttribute("data-keyboard-open");
        }
      });
    };

    const handleFocusIn = (e: FocusEvent) => {
      if (isEditableElement(e.target)) {
        syncKeyboardAndViewport();
      }
    };

    const handleFocusOut = () => {
      window.setTimeout(syncKeyboardAndViewport, 60);
    };

    window.addEventListener("focusin", handleFocusIn);
    window.addEventListener("focusout", handleFocusOut);
    window.addEventListener("resize", syncKeyboardAndViewport, { passive: true });
    window.visualViewport?.addEventListener("resize", syncKeyboardAndViewport, {
      passive: true,
    });
    window.visualViewport?.addEventListener("scroll", syncKeyboardAndViewport, {
      passive: true,
    });
    syncKeyboardAndViewport();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("focusin", handleFocusIn);
      window.removeEventListener("focusout", handleFocusOut);
      window.removeEventListener("resize", syncKeyboardAndViewport);
      window.visualViewport?.removeEventListener(
        "resize",
        syncKeyboardAndViewport
      );
      window.visualViewport?.removeEventListener(
        "scroll",
        syncKeyboardAndViewport
      );
      document.documentElement.removeAttribute("data-keyboard-open");
      document.documentElement.style.removeProperty("--vessel-vv-h");
    };
  }, []);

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

  const isPublicLegalRoute =
    pathname === "/terminos" ||
    pathname === "/terms" ||
    pathname === "/privacidad" ||
    pathname === "/privacy";

  if (isPublicLegalRoute) {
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

  if (isMounted && isAuthLoading) {
    return (
      <MotionConfig reducedMotion="user">
        <LiquidGlassFilters disabled={isBatteryCritical} />
        <SpatialAmbientCanvas disabled={isBatteryCritical} />
        <div
          data-testid="auth-session-loading"
          data-battery-critical={isBatteryCritical ? "true" : undefined}
          className="relative z-10 min-h-[100dvh] w-full bg-glass-canvas text-glass-primary flex flex-col items-center justify-center gap-4 px-6"
        >
          <VesselLogo size={40} />
          <p className="text-xs font-sans text-glass-muted animate-pulse">
            Recuperando tu sesión...
          </p>
        </div>
      </MotionConfig>
    );
  }

  if (isMounted && !isAuthLoading && !isAuthenticated) {
    return (
      <MotionConfig reducedMotion="user">
        <LiquidGlassFilters disabled={isBatteryCritical} />
        <SpatialAmbientCanvas disabled={isBatteryCritical} />
        <BetaVipGateScreen
          onVipUnlocked={() => {
            setActiveView("grid");
            safeStartViewTransition(() => {
              router.replace("/radar");
            });
          }}
        />
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <LiquidGlassFilters disabled={isBatteryCritical} />
        <div
          data-battery-critical={isBatteryCritical ? "true" : undefined}
          className={`flex flex-col flex-1 relative bg-glass-canvas text-glass-primary w-full selection:bg-electricViolet selection:text-white transition-colors duration-200 ${
            isViewportLocked ? "vessel-viewport-locked" : "min-h-[100dvh]"
          }`}
        >
          <SpatialAmbientCanvas disabled={isBatteryCritical} />

          {/* Skip link accesible para teclado */}
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[120] focus:px-4 focus:py-2 focus:rounded-xl focus:bg-electricViolet focus:text-white focus:text-xs focus:font-semibold focus:shadow-lg"
          >
            Saltar al contenido principal
          </a>

          {/* Full-Width Responsive Container */}
          <div
            className={`w-full max-w-[2200px] mx-auto flex flex-col flex-1 relative z-10 ${
              showPrimaryNav ? "lg:pl-[108px] xl:pl-[216px]" : ""
            } ${
              isViewportLocked
                ? "h-full max-h-full min-h-0 overflow-hidden"
                : "min-h-[100dvh]"
            }`}
          >
            {showTopHeader && <BrutalistHeader isCompact={isScrolled} />}

            {/* Route Content */}
            <main
              id="main-content"
              tabIndex={-1}
              className={`flex-1 flex flex-col view-transition-container px-0 focus:outline-none ${
                isViewportLocked
                  ? "h-full max-h-full min-h-0 overflow-hidden pb-0 lg:p-4 lg:pl-0"
                  : !showPrimaryNav
                  ? "pb-0"
                  : hasFloatingBottomBanner
                  ? "sm:px-2 lg:px-4 vessel-pb-dock-banner lg:pb-20"
                  : showTopHeader
                  ? "sm:px-2 lg:px-4 vessel-pb-dock lg:pb-8"
                  : "vessel-pb-dock lg:pb-8"
              }`}
            >
              <RouteErrorBoundary scope="AppRoute" resetKey={pathname}>
                {isViewportLocked ? (
                  <div
                    data-testid="desktop-floating-stage"
                    className="flex-1 flex flex-col min-h-0 h-full max-h-full w-full lg:rounded-[28px] lg:overflow-hidden lg:bg-obsidian-surface/55 lg:backdrop-blur-md lg:ring-1 lg:ring-inset lg:ring-glass-rim/55 lg:shadow-[var(--vessel-glass-chrome-shadow)]"
                  >
                    {children}
                  </div>
                ) : (
                  children
                )}
              </RouteErrorBoundary>
            </main>

            {/* Tactical Bottom Mini-Dock for Active Telemetry Banners in Thumb Zone */}
            {hasFloatingBottomBanner && (
              <aside
                aria-label="Alertas y telemetría activa"
                style={{ bottom: "calc(5.25rem + env(safe-area-inset-bottom, 0px))" }}
                className="fixed left-0 right-0 lg:bottom-5 lg:pl-[108px] xl:pl-[216px] z-30 pointer-events-none"
              >
                <div className="w-full max-w-[2200px] mx-auto px-2 sm:px-5 lg:px-8 pointer-events-auto space-y-1.5">
                  {enRouteState.isActive && <EnRouteBanner />}
                </div>
              </aside>
            )}

            {/* Mobile Bottom Dock / Desktop Left Rail */}
            {showPrimaryNav && (
              <BrutalistNav
                hasTopHeader={showTopHeader}
                isHiddenByKeyboard={isKeyboardOpen}
              />
            )}

            {/* Decoupled Transactional Overlay Host */}
            <ModalHost />
          </div>
        </div>
      </ToastProvider>
    </MotionConfig>
  );
}
