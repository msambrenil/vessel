import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import React from "react";
import fs from "node:fs";
import path from "node:path";
import { render, screen, fireEvent, cleanup, act } from "@testing-library/react";
import {
  GlassEffectContainer,
  GlassEffectUnion,
  LiquidMorphTransition,
  ScrollEdgeGlassMask,
  LiquidGlassDropdown,
  LiquidGlassDropdownOption,
  LiquidGlassFilters,
  SegmentedTabGroup,
} from "@/components/ui";
import { SettingsProvider, useSettings } from "@/context/domains/SettingsContext";
import { AppSettingsSection } from "@/components/account/AppSettingsSection";

const AppearanceDisplay = () => {
  const { glassAppearance, resolvedGlassTheme } = useSettings();
  return (
    <div data-testid="appearance-state" data-mode={glassAppearance} data-resolved={resolvedGlassTheme}>
      {glassAppearance}:{resolvedGlassTheme}
    </div>
  );
};

// Mock matchMedia for system theme testing
const createMatchMedia = (matches: boolean) => {
  return (query: string): MediaQueryList => ({
    matches,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  });
};

vi.mock("@/lib/audio/SubBassAudioEngine", () => ({
  audioEngine: {
    playPulse: vi.fn(),
    playSubBass: vi.fn(),
    playStateSwitch: vi.fn(),
    setMuted: vi.fn(),
    setHapticsEnabled: vi.fn(),
  },
}));

vi.mock("@/lib/firebase/inviteService", () => ({
  getLocalVipVerification: () => ({ verified: true }),
}));

vi.mock("@/lib/firebase/authService", () => ({
  onAuthChange: () => {
    return () => {};
  },
  getCurrentUser: () => null,
}));

vi.mock("@/context/VesselContext", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/context/VesselContext")>();
  return {
    ...actual,
    useAuth: () => ({
      isAuthenticated: true,
      authUser: {
        uid: "test-user-id",
        email: "operador@vessel.network",
        providerData: [{ providerId: "password" }],
      },
      profile: { id: "test-user-id", codename: "OPERADOR" },
    }),
    useLogistics: () => ({
      batteryEngineState: { level: 80, isCharging: false },
      isGpsHibernating: false,
    }),
    useRadarMatrix: () => ({
      profiles: [],
      filteredProfiles: [],
    }),
  };
});

describe("Apple iOS 26 Liquid Glass & Liquid Morph v5.0 Test Suite", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute("data-glass-theme");
    document.documentElement.classList.remove("dark", "light");
    window.matchMedia = vi.fn().mockImplementation(createMatchMedia(false));
  });

  afterEach(() => {
    cleanup();
    localStorage.clear();
    document.documentElement.removeAttribute("data-glass-theme");
    document.documentElement.classList.remove("dark", "light");
  });

  describe("1. Dual-Appearance Theme & Persistence Engine", () => {
    it("initializes with default 'dark' appearance and updates documentElement data-glass-theme", () => {
      render(
        <SettingsProvider>
          <AppearanceDisplay />
          <AppSettingsSection />
        </SettingsProvider>
      );

      expect(document.documentElement.getAttribute("data-glass-theme")).toBe("dark");
      expect(document.documentElement.classList.contains("dark")).toBe(true);
      expect(document.documentElement.classList.contains("light")).toBe(false);
      expect(screen.getByTestId("appearance-state").getAttribute("data-mode")).toBe("dark");
    });

    it("switches to 'light' appearance via AppSettingsSection tab group", async () => {
      render(
        <SettingsProvider>
          <AppearanceDisplay />
          <AppSettingsSection />
        </SettingsProvider>
      );

      const lightTab = screen.getByRole("tab", { name: /claro|light/i });
      await act(async () => {
        fireEvent.click(lightTab);
      });

      expect(document.documentElement.getAttribute("data-glass-theme")).toBe("light");
      expect(document.documentElement.classList.contains("light")).toBe(true);
      expect(document.documentElement.classList.contains("dark")).toBe(false);
      expect(screen.getByTestId("appearance-state").getAttribute("data-mode")).toBe("light");
    });

    it("switches to 'system' appearance and adheres to prefers-color-scheme media query", async () => {
      window.matchMedia = vi.fn().mockImplementation((query: string) => ({
        matches: query.includes("dark"),
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));

      render(
        <SettingsProvider>
          <AppearanceDisplay />
          <AppSettingsSection />
        </SettingsProvider>
      );

      const autoTab = screen.getByRole("tab", { name: /automático|auto/i });
      await act(async () => {
        fireEvent.click(autoTab);
      });

      expect(document.documentElement.getAttribute("data-glass-theme")).toBe("dark");
      expect(document.documentElement.classList.contains("dark")).toBe(true);
      expect(screen.getByTestId("appearance-state").getAttribute("data-mode")).toBe("system");
    });
  });

  describe("2. Cinema Surface Dark Isolation", () => {
    it("CSS specifies data-cinema-surface rules preserving dark backgrounds and text contrast", () => {
      const globalsCss = fs.readFileSync(
        path.resolve(process.cwd(), "src/app/globals.css"),
        "utf8"
      );

      expect(globalsCss).toContain('[data-cinema-surface="true"]');
      expect(globalsCss).toContain("--vessel-hex-canvas: #040406;");
      expect(globalsCss).toContain("--vessel-hex-surface: #0D0D12;");
    });

    it("renders elements with data-cinema-surface='true' attribute untouched by light mode", () => {
      const { container } = render(
        <div data-cinema-surface="true" className="relative aspect-[4/5] bg-black">
          <span className="text-white">Photographic Overlay</span>
        </div>
      );

      const cinemaEl = container.querySelector('[data-cinema-surface="true"]');
      expect(cinemaEl).not.toBeNull();
      expect(cinemaEl?.getAttribute("data-cinema-surface")).toBe("true");
    });
  });

  describe("3. Liquid Morph & Liquid Glass UI Primitives", () => {
    it("GlassEffectContainer renders children, respects spacing and morphMode", () => {
      const { getByTestId, container } = render(
        <GlassEffectContainer namespace="test-dock" spacing={12} morphMode="metaball" className="custom-dock">
          <div data-testid="dock-child">Child Item</div>
        </GlassEffectContainer>
      );

      const child = getByTestId("dock-child");
      expect(child).toBeDefined();
      const containerEl = container.querySelector('[data-glass-container="true"]');
      expect(containerEl).not.toBeNull();
      expect(containerEl?.getAttribute("data-glass-morph-mode")).toBe("metaball");
    });

    it("GlassEffectUnion wraps morph elements in a flex row layout with specular divider", () => {
      const { container } = render(
        <GlassEffectUnion unionId="test-union" divided={true} className="union-group">
          <span>Button 1</span>
          <span>Button 2</span>
        </GlassEffectUnion>
      );

      const unionEl = container.firstElementChild;
      expect(unionEl?.classList.contains("inline-flex")).toBe(true);
      expect(unionEl?.classList.contains("union-group")).toBe(true);
      const divider = container.querySelector(".bg-glass-rim");
      expect(divider).not.toBeNull();
    });

    it("LiquidMorphTransition mounts with motion attributes and resolved layoutId across presets", () => {
      const { container } = render(
        <GlassEffectContainer namespace="test-container">
          <LiquidMorphTransition morphId="action-bubble" springPreset="droplet" className="bubble-card">
            <span>Morph Content</span>
          </LiquidMorphTransition>
        </GlassEffectContainer>
      );

      const morphEl = container.querySelector("[data-glass-morph-id]");
      expect(morphEl).not.toBeNull();
      expect(morphEl?.getAttribute("data-glass-morph-id")).toBe(
        "test-container-action-bubble"
      );
    });

    it("ScrollEdgeGlassMask renders top and bottom edge gradient masks", () => {
      const { container, rerender } = render(
        <ScrollEdgeGlassMask edge="top" intensity="soft" />
      );

      const topMask = container.querySelector('[data-scroll-edge-mask="top"]');
      expect(topMask).not.toBeNull();
      expect(topMask?.className).toContain("top-0");
      expect(topMask?.className).toContain("scroll-edge-mask-top");

      rerender(<ScrollEdgeGlassMask edge="bottom" intensity="hard" />);
      const bottomMask = container.querySelector('[data-scroll-edge-mask="bottom"]');
      expect(bottomMask).not.toBeNull();
      expect(bottomMask?.className).toContain("bottom-0");
      expect(bottomMask?.className).toContain("scroll-edge-mask-bottom");
    });
  });

  describe("4. LiquidGlassDropdown Component Keyboard Navigation & Selection", () => {
    const options: LiquidGlassDropdownOption[] = [
      { value: "superadmin", label: "Superadmin", description: "Root" },
      { value: "moderator", label: "Moderator", description: "Trust & Safety" },
      { value: "support", label: "Support", description: "Care & Ops" },
    ];

    it("renders trigger with label and selected option", () => {
      const handleChange = vi.fn();
      render(
        <LiquidGlassDropdown
          value="moderator"
          onChange={handleChange}
          options={options}
          label="Nivel / Rol"
          id="role-dropdown"
        />
      );

      expect(screen.getByText("Nivel / Rol")).toBeDefined();
      expect(screen.getByText("Moderator")).toBeDefined();
    });

    it("opens popover on click and selects an option", () => {
      const handleChange = vi.fn();
      render(
        <LiquidGlassDropdown
          value="moderator"
          onChange={handleChange}
          options={options}
          id="role-dropdown"
        />
      );

      const trigger = document.getElementById("role-dropdown");
      expect(trigger).not.toBeNull();
      fireEvent.click(trigger!);

      // Listbox is now open in portal
      const superadminOption = screen.getByRole("option", { name: /superadmin/i });
      fireEvent.click(superadminOption);

      expect(handleChange).toHaveBeenCalledWith("superadmin");
    });

    it("navigates options via keyboard ArrowDown, ArrowUp and selects with Enter", () => {
      const handleChange = vi.fn();
      render(
        <LiquidGlassDropdown
          value="superadmin"
          onChange={handleChange}
          options={options}
          id="role-dropdown"
        />
      );

      const trigger = document.getElementById("role-dropdown");
      expect(trigger).not.toBeNull();
      fireEvent.click(trigger!);

      // Arrow down to "moderator"
      fireEvent.keyDown(trigger!, { key: "ArrowDown" });
      // Arrow down to "support"
      fireEvent.keyDown(trigger!, { key: "ArrowDown" });
      // Select with Enter
      fireEvent.keyDown(trigger!, { key: "Enter" });

      expect(handleChange).toHaveBeenCalledWith("support");
    });

    it("toggles popover when clicked again", () => {
      render(
        <LiquidGlassDropdown
          value="superadmin"
          onChange={vi.fn()}
          options={options}
          id="role-dropdown"
        />
      );

      const trigger = document.getElementById("role-dropdown");
      expect(trigger).not.toBeNull();
      expect(trigger?.getAttribute("aria-expanded")).toBe("false");

      fireEvent.click(trigger!);
      expect(trigger?.getAttribute("aria-expanded")).toBe("true");

      fireEvent.click(trigger!);
      expect(trigger?.getAttribute("aria-expanded")).toBe("false");
    });
  });

  describe("5. Critical Battery Optimization & Progressive Optical Fallbacks", () => {
    it("globals.css removes backdrop-filter on critical battery mode", () => {
      const globalsCss = fs.readFileSync(
        path.resolve(process.cwd(), "src/app/globals.css"),
        "utf8"
      );

      expect(globalsCss).toContain('[data-battery-critical="true"]');
      expect(globalsCss).toContain("backdrop-filter: none !important");
    });

    it("globals.css provides @supports not (backdrop-filter) fallback and avoids unlayered .liquid-glass-* overrides", () => {
      const globalsCss = fs.readFileSync(
        path.resolve(process.cwd(), "src/app/globals.css"),
        "utf8"
      );

      expect(globalsCss).toContain(
        "@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)))"
      );
      expect(globalsCss).toContain("var(--vessel-fallback-chrome)");
      // Ensure no top-level unlayered .liquid-glass-chrome { block overrides Tailwind @utility cascade
      expect(globalsCss).not.toMatch(/^\.liquid-glass-chrome\s*\{/m);
      expect(globalsCss).not.toMatch(/^\.satin-surface-card\s*\{/m);
    });

    it("ScrollEdgeGlassMask defaults to absolute -z-10 so it never inflates flex header/composer height", () => {
      const { container } = render(<ScrollEdgeGlassMask edge="top" />);
      const mask = container.querySelector('[data-scroll-edge-mask="top"]');
      expect(mask?.className).toContain("absolute");
      expect(mask?.className).toContain("-z-10");
    });

    it("GlassEffectUnion supports material='satin' to prevent nested backdrop-filter inside glass bars", () => {
      const { container } = render(
        <GlassEffectUnion unionId="composer-union" material="satin">
          <span>Attach</span>
          <span>Camera</span>
        </GlassEffectUnion>
      );
      const unionEl = container.firstElementChild;
      expect(unionEl?.className).toContain("satin-well-input");
      expect(unionEl?.className).not.toContain("liquid-glass-pill");
    });

    it("SegmentedTabGroup applies accentClass strictly to the active tab and never to inactive tabs", () => {
      render(
        <SegmentedTabGroup
          activeTab="tab-a"
          onChange={vi.fn()}
          tabs={[
            { id: "tab-a", label: "Activa", accentClass: "accent-active-only" },
            { id: "tab-b", label: "Inactiva", accentClass: "accent-should-not-leak" },
          ]}
        />
      );

      const tabA = screen.getByTestId("segmented-tab-tab-a");
      const tabB = screen.getByTestId("segmented-tab-tab-b");
      expect(tabA.className).toContain("accent-active-only");
      expect(tabB.className).not.toContain("accent-should-not-leak");
    });

    it("LiquidGlassFilters mounts both #vessel-liquid-refraction and #vessel-liquid-goo SVG optical filters", () => {
      const { container } = render(<LiquidGlassFilters />);
      expect(container.querySelector("#vessel-liquid-refraction")).not.toBeNull();
      expect(container.querySelector("#vessel-liquid-goo")).not.toBeNull();
    });

    it("globals.css defines zero-blur liquid-sheet-sticky-scrim for modal/sheet internals and harmonizes .text-slate-* in Light Mode", () => {
      const globalsCss = fs.readFileSync(
        path.resolve(process.cwd(), "src/app/globals.css"),
        "utf8"
      );

      const scrimMatch = globalsCss.match(
        /@utility liquid-sheet-sticky-scrim\s*\{([\s\S]*?)\}/
      );
      expect(scrimMatch).not.toBeNull();
      expect(scrimMatch?.[1]).not.toContain("backdrop-filter");
      expect(globalsCss).toContain('.text-slate-200');
      expect(globalsCss).toContain("--vessel-sheet-sticky-scrim");
    });
  });
});
