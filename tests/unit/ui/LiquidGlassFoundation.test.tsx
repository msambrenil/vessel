import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import React from "react";
import fs from "node:fs";
import path from "node:path";
import { render, cleanup } from "@testing-library/react";
import { VESSEL_TOKENS } from "@/components/ui";
import { AppShell } from "@/components/shell/AppShell";

const mockBatteryState = {
  mode: "foreground_active",
  level: 85,
  isCharging: false,
  lastSampledAt: "20:00",
  updateIntervalSeconds: 30,
  highAccuracyGps: true,
  autoEcoActive: false,
  hasHardwareApi: true,
};

vi.mock("@/lib/navigation/router", () => ({
  usePathname: () => "/radar",
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    back: vi.fn(),
  }),
}));

vi.mock("@/context/VesselContext", () => ({
  useRadarMatrix: () => ({
    activeView: "grid",
    setActiveView: vi.fn(),
  }),
  useLogistics: () => ({
    enRouteState: { isActive: false },
    batteryEngineState: mockBatteryState,
  }),
  useAuth: () => ({
    isAuthenticated: true,
    authUser: { uid: "test-uid-01" },
  }),
}));

vi.mock("@/lib/firebase/inviteService", () => ({
  getLocalVipVerification: () => ({ verified: true }),
}));

vi.mock("@/components/brand/BrutalistHeader", () => ({
  BrutalistHeader: () => <header data-testid="mock-header" />,
}));

vi.mock("@/components/navigation/BrutalistNav", () => ({
  BrutalistNav: () => <nav data-testid="mock-nav" />,
}));

vi.mock("@/components/modals/ModalHost", () => ({
  ModalHost: () => <div data-testid="mock-modal-host" />,
}));

vi.mock("@/components/radar/UpcomingEncounterBanner", () => ({
  UpcomingEncounterBanner: () => null,
}));

vi.mock("@/components/radar/EnRouteBanner", () => ({
  EnRouteBanner: () => null,
}));

describe("Liquid Glass v4.0 Optical Foundation (Phase 0)", () => {
  beforeEach(() => {
    mockBatteryState.level = 85;
    mockBatteryState.isCharging = false;
    document.documentElement.removeAttribute("data-battery-critical");
  });

  afterEach(() => {
    cleanup();
    document.documentElement.removeAttribute("data-battery-critical");
  });

  describe("VESSEL_TOKENS v4.0", () => {
    it("exposes 3-layer optical material classes and vertical-only hit-slop", () => {
      expect(VESSEL_TOKENS.materials).toEqual({
        chrome: "liquid-glass-chrome",
        sheet: "liquid-glass-sheet",
        stickyBar: "liquid-glass-sticky-bar",
        hud: "liquid-glass-hud",
        pill: "liquid-glass-pill",
        prominent: "liquid-glass-prominent",
        lens: "liquid-glass-lens",
        lensViolet: "liquid-glass-lens-violet",
        satinCard: "satin-surface-card",
        satinWell: "satin-well-input",
        interactive: "liquid-glass-interactive",
      });

      expect(VESSEL_TOKENS.touch.hitSlopY).toBe(
        "relative after:absolute after:-inset-y-1.5 after:inset-x-0 after:content-['']"
      );
      expect(VESSEL_TOKENS.motion.lensSpringConfig).toEqual({
        type: "spring",
        stiffness: 420,
        damping: 32,
        mass: 0.6,
      });
    });

    it("enforces mathematical concentricity (r_inner = r_outer - padding)", () => {
      expect(VESSEL_TOKENS.concentric.dock).toEqual({
        outer: "rounded-[28px]",
        padding: "p-1.5",
        inner: "rounded-[22px]",
      });
      expect(VESSEL_TOKENS.concentric.cardHud).toEqual({
        outer: "rounded-[20px]",
        inset: "inset-2",
        inner: "rounded-[12px]",
      });
      expect(VESSEL_TOKENS.concentric.segmented).toEqual({
        outer: "rounded-[14px]",
        padding: "p-1",
        inner: "rounded-[10px]",
      });
      expect(VESSEL_TOKENS.concentric.sectionHeroIcon).toEqual({
        outer: "rounded-[20px]",
        padding: "p-1.5",
        inner: "rounded-[14px]",
      });
    });

    it("maintains a strictly monotonic zIndex hierarchy across global chrome and overlays", () => {
      const z = VESSEL_TOKENS.zIndex;
      expect(z.radarGrid).toBeLessThan(z.stickyInPage);
      expect(z.stickyInPage).toBeLessThan(z.floatingAlerts);
      expect(z.floatingAlerts).toBeLessThan(z.bottomSheetPeek);
      expect(z.bottomSheetPeek).toBeLessThan(z.bottomNavigation);
      expect(z.bottomNavigation).toBeLessThan(z.stickyHeader);
      expect(z.stickyHeader).toBeLessThan(z.bottomSheetExpanded);
      expect(z.bottomSheetExpanded).toBeLessThan(z.modalBackdrop);
      expect(z.modalBackdrop).toBeLessThan(z.modalHost);
      expect(z.modalHost).toBeLessThan(z.fullscreenModal);
      expect(z.fullscreenModal).toBeLessThan(z.toastNotification);
    });
  });

  describe("globals.css optical utilities and adaptive fallbacks", () => {
    const globalsCss = fs.readFileSync(
      path.resolve(process.cwd(), "src/app/globals.css"),
      "utf8"
    );

    it("defines Layer 2 Liquid Glass and Layer 1 Satin utilities without blur on Layer 1", () => {
      expect(globalsCss).toContain("@utility liquid-glass-chrome");
      expect(globalsCss).toContain("@utility liquid-glass-sheet");
      expect(globalsCss).toContain("@utility liquid-glass-sticky-bar");
      expect(globalsCss).toContain("@utility liquid-glass-hud");
      expect(globalsCss).toContain("@utility liquid-glass-pill");
      expect(globalsCss).toContain("@utility liquid-glass-lens");
      expect(globalsCss).toContain("@utility liquid-glass-lens-violet");
      expect(globalsCss).toContain("@utility satin-surface-card");
      expect(globalsCss).toContain("@utility satin-well-input");

      const satinSection = globalsCss.split(
        "/* Layer 1: Smoked Obsidian Satin Surfaces"
      )[1]?.split("/* Legacy Utility Aliases")[0];
      expect(satinSection).toBeDefined();
      expect(satinSection).not.toContain("backdrop-filter:");
    });

    it("defines directional slide animations, animate-fadeIn, and adaptive fallbacks", () => {
      expect(globalsCss).toContain(".animate-fadeIn");
      expect(globalsCss).toContain(".animate-in.slide-in-from-right");
      expect(globalsCss).toContain(".animate-in.slide-in-from-left");
      expect(globalsCss).toContain("@media (prefers-reduced-transparency: reduce)");
      expect(globalsCss).toContain('[data-battery-critical="true"] .liquid-glass-chrome');
    });
  });

  describe("AppShell critical battery optical fallback", () => {
    it("does not enable data-battery-critical when battery level is above 15%", () => {
      mockBatteryState.level = 16;
      mockBatteryState.isCharging = false;

      const { container } = render(
        <AppShell>
          <div data-testid="radar-content">Radar</div>
        </AppShell>
      );

      expect(container.querySelector('[data-battery-critical="true"]')).toBeNull();
      expect(document.documentElement.getAttribute("data-battery-critical")).toBeNull();
    });

    it("enables data-battery-critical on shell and documentElement at <= 15% unplugged and cleans up", () => {
      mockBatteryState.level = 15;
      mockBatteryState.isCharging = false;

      const { container, unmount } = render(
        <AppShell>
          <div>Radar</div>
        </AppShell>
      );

      expect(container.querySelector('[data-battery-critical="true"]')).not.toBeNull();
      expect(document.documentElement.getAttribute("data-battery-critical")).toBe("true");

      unmount();
      expect(document.documentElement.getAttribute("data-battery-critical")).toBeNull();
    });

    it("keeps Liquid Glass shaders enabled when device is charging even at <= 15%", () => {
      mockBatteryState.level = 9;
      mockBatteryState.isCharging = true;

      const { container } = render(
        <AppShell>
          <div>Radar</div>
        </AppShell>
      );

      expect(container.querySelector('[data-battery-critical="true"]')).toBeNull();
      expect(document.documentElement.getAttribute("data-battery-critical")).toBeNull();
    });
  });
});
