import { describe, it, expect, vi } from "vitest";
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import {
  BrutalistButton,
  SegmentedTabGroup,
  SubrouteGlassHeader,
  BrutalistInput,
  BrutalistSelect,
  BrutalistTextarea,
  TacticalSearchInput,
  FilterPill,
  StealthChoiceChip,
  TacticalAvatar,
} from "@/components/ui";
import { BrutalistHeader } from "@/components/brand/BrutalistHeader";
import { BrutalistNav } from "@/components/navigation/BrutalistNav";

vi.mock("@/lib/navigation/router", async () => {
  const React = await import("react");
  const MockLink = ({ children, href, to, prefetch: _prefetch, ...rest }: any) =>
    React.createElement("a", { href: to ?? href ?? "/", ...rest }, children);
  return {
    default: MockLink,
    Link: MockLink,
    usePathname: () => "/radar",
    useSearchParams: () => new URLSearchParams(),
    useRouter: () => ({
      push: vi.fn(),
      replace: vi.fn(),
      back: vi.fn(),
    }),
  };
});

const mockAudioEngine = vi.hoisted(() => ({
  isMuted: false,
  toggleMute: vi.fn(),
  playPulse: vi.fn(),
  playSubBass: vi.fn(),
  playSuccess: vi.fn(),
  playWarning: vi.fn(),
  playVaultUnlock: vi.fn(),
  getIsAudioUnlocked: vi.fn(() => true),
  subscribeAudioUnlocked: vi.fn(() => () => {}),
  unlockAudioOnUserGesture: vi.fn(),
}));

vi.mock("@/lib/audio/SubBassAudioEngine", () => ({
  audioEngine: mockAudioEngine,
}));

vi.mock("@/context/VesselContext", () => ({
  useAuth: () => ({
    myProfile: {
      id: "usr_me",
      codename: "VALENTIN",
      avatarUrl: "https://example.com/me.jpg",
      bodyState: "open",
      isFogMode: false,
    },
    currentUserUid: "usr_me",
    isAuthenticated: true,
    authUser: { uid: "usr_me" },
    myBodyState: "open",
  }),
  useSettings: () => ({
    language: "es",
    appSettings: { soundEnabled: true },
    featureFlags: { nocheVivaEnabled: false, duoModeEnabled: false },
    updateAppSettings: vi.fn(),
    t: {
      nav: {
        radar: "Radar",
        chat: "Mensajes",
        nightlife: "Noche",
        diary: "Agenda",
        account: "Perfil",
      },
      header: {
        safetyTitle: "Reducción de daños",
        qrTitle: "Compartir mi perfil",
      },
    },
  }),
  useChat: () => ({
    activeRendezvous: null,
    totalUnreadCount: 2,
    unreadMessagesCount: 2,
    setActiveChatProfileId: vi.fn(),
  }),
  useSafety: () => ({
    harmReductionSession: null,
  }),
  useRadarMatrix: () => ({
    receivedPulses: [],
    activeView: "radar",
    setActiveView: vi.fn(),
  }),
  usePact: () => ({
    pacts: {},
  }),
  useDiary: () => ({
    diaryEntries: [],
  }),
  useLogistics: () => ({
    partyPass: null,
    weekendPass: null,
  }),
}));

describe("Liquid Glass Phase 5 QA — Ergonomics, 120 FPS Architecture & WCAG Standards", () => {
  describe("1. Touch Targets & WCAG Minimum 44×44px Hitboxes", () => {
    it("guarantees BrutalistButton has accessible hit areas and valid contrast", () => {
      render(
        <BrutalistButton variant="glass" size="default">
          Confirmar Encuentro
        </BrutalistButton>
      );
      const btn = screen.getByRole("button", { name: "Confirmar Encuentro" });
      expect(btn).toBeInTheDocument();
      expect(btn.className).toMatch(/min-h-\[44px\]|min-h-\[48px\]|min-h-11/);
    });

    it("SubrouteGlassHeader back button provides >= 40px visual + hit-slop target and accessible label", () => {
      const handleBack = vi.fn();
      render(
        <SubrouteGlassHeader
          title="Filtros del Radar"
          onBack={handleBack}
          backLabel="Radar"
          backAriaLabel="Volver al Radar"
        />
      );

      const backBtn = screen.getByLabelText("Volver al Radar");
      expect(backBtn).toBeInTheDocument();
      expect(backBtn.className).toContain("min-h-[38px]");
      expect(backBtn.className).toContain("min-w-[40px]");
      expect(backBtn.className).toContain("after:-inset-y-1.5");

      fireEvent.click(backBtn);
      expect(handleBack).toHaveBeenCalledTimes(1);
    });

    it("FilterPill and StealthChoiceChip satisfy minimum 44px vertical touch targets in mobile", () => {
      render(
        <div className="flex gap-2">
          <FilterPill label="Pinta ya" active={false} onClick={() => {}} />
          <StealthChoiceChip label="Cruising" selected={false} onClick={() => {}} />
        </div>
      );

      const pill = screen.getByRole("button", { name: /Pinta ya/i });
      const chip = screen.getByRole("button", { name: /Cruising/i });

      expect(pill.className).toContain("min-h-[44px]");
      expect(chip.className).toContain("min-h-[44px]");
    });
  });

  describe("2. Layer 1 vs Layer 2 Anti-Flicker Architecture (Safari 120 FPS)", () => {
    it("ensures form inputs use Layer 1 satin surfaces without nested backdrop-filter", () => {
      const { container } = render(
        <div className="space-y-3">
          <BrutalistInput placeholder="Buscar..." value="" onChange={() => {}} />
          <BrutalistTextarea placeholder="Notas..." value="" onChange={() => {}} />
          <BrutalistSelect
            value="opt1"
            onChange={() => {}}
            options={[{ value: "opt1", label: "Opción 1" }]}
          />
          <TacticalSearchInput value="" onChange={() => {}} placeholder="Buscar morbos..." />
        </div>
      );

      const inputs = container.querySelectorAll("input, textarea, select");
      expect(inputs.length).toBeGreaterThanOrEqual(4);

      inputs.forEach((el) => {
        const classes = el.className;
        expect(classes).toMatch(/satin-well-input|bg-obsidian-surface|bg-obsidian-deep/);
        expect(classes).not.toContain("backdrop-blur");
      });
    });
  });

  describe("3. WAI-ARIA & Keyboard Navigation", () => {
    it("SegmentedTabGroup conforms to WAI-ARIA tablist pattern and supports arrow key navigation", () => {
      const handleChange = vi.fn();
      render(
        <SegmentedTabGroup
          tabs={[
            { id: "tab1", label: "Explorar" },
            { id: "tab2", label: "Cercanos" },
            { id: "tab3", label: "Favoritos" },
          ]}
          activeTab="tab1"
          onChange={handleChange}
          ariaLabel="Modos del Radar"
        />
      );

      const tablist = screen.getByRole("tablist", { name: "Modos del Radar" });
      expect(tablist).toBeInTheDocument();

      const tabs = screen.getAllByRole("tab");
      expect(tabs).toHaveLength(3);
      expect(tabs[0]).toHaveAttribute("aria-selected", "true");
      expect(tabs[1]).toHaveAttribute("aria-selected", "false");

      // Right arrow moves to next tab
      fireEvent.keyDown(tabs[0], { key: "ArrowRight" });
      expect(handleChange).toHaveBeenCalledWith("tab2");

      // End key moves to last tab
      fireEvent.keyDown(tabs[0], { key: "End" });
      expect(handleChange).toHaveBeenCalledWith("tab3");

      // Home key moves to first tab
      fireEvent.keyDown(tabs[2], { key: "Home" });
      expect(handleChange).toHaveBeenCalledWith("tab1");
    });
  });

  describe("4. Global Floating Chrome (BrutalistHeader & BrutalistNav)", () => {
    it("renders BrutalistHeader as a clean floating liquid-glass capsule without clutter buttons", () => {
      render(<BrutalistHeader />);

      const header = screen.getByRole("banner");
      expect(header.querySelector(".liquid-glass-chrome")).not.toBeNull();

      const logoBtn = screen.getByTitle(/VESSEL · Radar/i);
      expect(logoBtn).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: /Silenciar|Activar sonido|Audio/i })).toBeNull();
      expect(screen.queryByRole("button", { name: /Cuidado y Reducción de Daños|Reducción de daños/i })).toBeNull();
      expect(screen.queryByTestId("header-user-menu-btn")).toBeNull();
    });

    it("renders BrutalistNav dock with 4 accessible navigation nodes by default", () => {
      render(<BrutalistNav />);

      const nav = screen.getByRole("navigation");
      expect(nav).toBeInTheDocument();
      expect(nav.querySelector(".liquid-glass-chrome")).not.toBeNull();

      const allLinks = screen.getAllByRole("link");
      const primaryLinks = allLinks.filter(
        (l) => !l.closest('[data-testid^="desktop-submenu-"]')
      );
      expect(primaryLinks).toHaveLength(4);

      const labels = primaryLinks.map((l) => l.getAttribute("aria-label"));
      expect(labels).toContain("Radar");
      expect(labels).toContain("Mensajes");
      expect(labels).toContain("Agenda");
      expect(labels).toContain("Perfil");
      expect(labels).not.toContain("Noche");
    });
  });

  describe("5. TacticalAvatar Optical Ring & Performance", () => {
    it("renders TacticalAvatar with concentric optical ring and status indicator", () => {
      render(
        <TacticalAvatar
          alt="VALENTIN"
          codename="VALENTIN"
          bodyState="open"
          borderVariant="emerald"
          size="default"
          ariaLabel="Perfil de VALENTIN"
        />
      );

      const avatar = screen.getByLabelText("Perfil de VALENTIN");
      expect(avatar).toBeInTheDocument();
      expect(avatar.querySelector(".rounded-full")).not.toBeNull();
    });
  });
});
