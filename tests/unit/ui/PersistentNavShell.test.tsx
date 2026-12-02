import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import React from "react";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { AppShell } from "@/components/shell/AppShell";

let mockPathname = "/radar";
const mockRouterPush = vi.fn();
const mockRouterReplace = vi.fn();

vi.mock("@/lib/navigation/router", () => ({
  usePathname: () => mockPathname,
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({
    push: mockRouterPush,
    replace: mockRouterReplace,
    back: vi.fn(),
  }),
}));

let mockIsAuthenticated = true;
let mockIsAuthLoading = false;

vi.mock("@/context/VesselContext", () => ({
  useRadarMatrix: () => ({
    activeView: "grid",
    setActiveView: vi.fn(),
  }),
  useLogistics: () => ({
    enRouteState: { isActive: false },
    batteryEngineState: {
      mode: "foreground_active",
      level: 85,
      isCharging: false,
    },
  }),
  useAuth: () => ({
    isAuthenticated: mockIsAuthenticated,
    isAuthLoading: mockIsAuthLoading,
    authUser: mockIsAuthenticated ? { uid: "test-uid-01" } : null,
  }),
}));

vi.mock("@/components/auth/BetaVipGateScreen", () => ({
  BetaVipGateScreen: ({ onVipUnlocked }: { onVipUnlocked: () => void }) => (
    <div data-testid="mock-login-gate">
      <button type="button" onClick={onVipUnlocked}>
        Unlock
      </button>
    </div>
  ),
}));

vi.mock("@/components/brand/VesselLogo", () => ({
  VesselLogo: () => <div data-testid="mock-vessel-logo" />,
}));

vi.mock("@/components/brand/BrutalistHeader", () => ({
  BrutalistHeader: () => <header data-testid="mock-header" />,
}));

vi.mock("@/components/navigation/BrutalistNav", () => ({
  BrutalistNav: ({
    hasTopHeader,
    isHiddenByKeyboard,
  }: {
    hasTopHeader?: boolean;
    isHiddenByKeyboard?: boolean;
  }) => (
    <nav
      data-testid="mock-nav"
      data-has-top-header={String(Boolean(hasTopHeader))}
      data-hidden-by-keyboard={String(Boolean(isHiddenByKeyboard))}
    />
  ),
}));

vi.mock("@/components/modals/ModalHost", () => ({
  ModalHost: () => null,
}));

vi.mock("@/components/radar/EnRouteBanner", () => ({
  EnRouteBanner: () => null,
}));

describe("AppShell — Persistent BrutalistNav across Root & Subroutes", () => {
  beforeEach(() => {
    mockPathname = "/radar";
    mockIsAuthenticated = true;
    mockIsAuthLoading = false;
    mockRouterPush.mockReset();
    mockRouterReplace.mockReset();
    document.documentElement.removeAttribute("data-nav-hidden");
  });

  afterEach(() => {
    cleanup();
    document.documentElement.removeAttribute("data-nav-hidden");
  });

  it("renders both BrutalistHeader and BrutalistNav on root views (/radar)", () => {
    mockPathname = "/radar";
    render(
      <AppShell>
        <div>Radar Content</div>
      </AppShell>
    );

    expect(screen.getByTestId("mock-header")).toBeInTheDocument();
    const nav = screen.getByTestId("mock-nav");
    expect(nav).toBeInTheDocument();
    expect(nav).toHaveAttribute("data-has-top-header", "true");
  });

  it.each([
    "/chat/vessel-01",
    "/chat/vessel-01/pact",
    "/radar/vessel-01",
    "/groups/grp-techno-under",
    "/groups/new",
    "/account/settings",
    "/safety",
    "/upgrade",
  ])(
    "keeps BrutalistNav visible with hasTopHeader=false on subroute %s while hiding BrutalistHeader",
    (route) => {
      mockPathname = route;
      render(
        <AppShell>
          <div>Subroute Content</div>
        </AppShell>
      );

      expect(screen.queryByTestId("mock-header")).toBeNull();
      const nav = screen.getByTestId("mock-nav");
      expect(nav).toBeInTheDocument();
      expect(nav).toHaveAttribute("data-has-top-header", "false");
    }
  );

  it("hides BrutalistNav and sets data-nav-hidden on /auth and /onboarding", () => {
    mockPathname = "/auth";
    render(
      <AppShell>
        <div>Auth</div>
      </AppShell>
    );

    expect(screen.queryByTestId("mock-nav")).toBeNull();
    expect(document.documentElement.getAttribute("data-nav-hidden")).toBe(
      "true"
    );
  });

  it("applies vessel-viewport-locked and locks body overflow on chat and group rooms, restoring on unmount", () => {
    mockPathname = "/chat/vessel-01";
    const { container, unmount } = render(
      <AppShell>
        <div>Chat Room</div>
      </AppShell>
    );

    expect(container.querySelector(".vessel-viewport-locked")).not.toBeNull();
    expect(document.body.style.overflow).toBe("hidden");

    unmount();
    expect(document.body.style.overflow).toBe("");

    mockPathname = "/groups/grp-techno-under";
    const { container: groupContainer, unmount: unmountGroup } = render(
      <AppShell>
        <div>Group Room</div>
      </AppShell>
    );
    expect(groupContainer.querySelector(".vessel-viewport-locked")).not.toBeNull();
    expect(document.body.style.overflow).toBe("hidden");
    unmountGroup();
    expect(document.body.style.overflow).toBe("");
  });

  it("renders desktop-floating-stage with rounded 28px framing on chat and group rooms", () => {
    mockPathname = "/chat/vessel-01";
    const { unmount } = render(
      <AppShell>
        <div>Chat Split Stage</div>
      </AppShell>
    );
    const chatStage = screen.getByTestId("desktop-floating-stage");
    expect(chatStage.className).toContain("lg:rounded-[28px]");
    unmount();

    mockPathname = "/groups/grp-techno-under";
    render(
      <AppShell>
        <div>Group Floating Stage</div>
      </AppShell>
    );
    const groupStage = screen.getByTestId("desktop-floating-stage");
    expect(groupStage.className).toContain("lg:rounded-[28px]");
  });

  it("clears stale html/body overflow locks when navigating to scrolling subroutes like /diary/exposure", () => {
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    mockPathname = "/diary/exposure";

    render(
      <AppShell>
        <div>Exposure Content</div>
      </AppShell>
    );

    expect(document.documentElement.style.overflow).toBe("");
    expect(document.body.style.overflow).toBe("");
  });

  it("muestra pantalla de carga de sesión mientras isAuthLoading es true sin flashear login", () => {
    mockIsAuthenticated = false;
    mockIsAuthLoading = true;

    render(
      <AppShell>
        <div>Radar Content</div>
      </AppShell>
    );

    expect(screen.getByTestId("auth-session-loading")).toBeInTheDocument();
    expect(screen.queryByTestId("mock-login-gate")).toBeNull();
  });

  it("permite ingresar directamente cuando isAuthenticated es true sin depender de verificación VIP local", () => {
    mockIsAuthenticated = true;
    mockIsAuthLoading = false;

    render(
      <AppShell>
        <div>Radar Content</div>
      </AppShell>
    );

    expect(screen.getByText("Radar Content")).toBeInTheDocument();
    expect(screen.queryByTestId("mock-login-gate")).toBeNull();
  });

  it("redirige siempre primero a /radar cuando el usuario entra autenticado en '/' o tras desbloquear login", () => {
    mockPathname = "/";
    mockIsAuthenticated = true;
    mockIsAuthLoading = false;

    const { unmount } = render(
      <AppShell>
        <div>Root Content</div>
      </AppShell>
    );
    expect(mockRouterReplace).toHaveBeenCalledWith("/radar");
    unmount();

    mockRouterReplace.mockReset();
    mockPathname = "/account/settings";
    mockIsAuthenticated = false;
    render(
      <AppShell>
        <div>Settings</div>
      </AppShell>
    );
    fireEvent.click(screen.getByRole("button", { name: "Unlock" }));
    expect(mockRouterReplace).toHaveBeenCalledWith("/radar");
  });
});
