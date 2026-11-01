import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { render, screen } from "@testing-library/react";

// Mock de subcomponentes para acelerar y aislar la prueba unitaria de ModalHost
vi.mock("@/components/auth/AuthModal", () => ({
  AuthModal: () => <div data-testid="auth-modal">AuthModal Content</div>,
}));

vi.mock("@/components/auth/IdentityVerificationModal", () => ({
  IdentityVerificationModal: () => (
    <div data-testid="identity-verification-modal">IdentityVerificationModal Content</div>
  ),
}));

vi.mock("@/components/radar/GeoBatteryModal", () => ({
  GeoBatteryModal: () => <div data-testid="geo-battery-modal">GeoBatteryModal Content</div>,
}));

vi.mock("@/components/radar/TravelModeModal", () => ({
  TravelModeModal: () => <div data-testid="travel-mode-modal">TravelModeModal Content</div>,
}));

vi.mock("@/components/profile/DuoLinkModal", () => ({
  DuoLinkModal: () => <div data-testid="duo-link-modal">DuoLinkModal Content</div>,
}));

vi.mock("@/components/pact/TacticalPactSheet", () => ({
  TacticalPactSheet: () => <div data-testid="tactical-pact-sheet">TacticalPactSheet Content</div>,
}));

vi.mock("@/components/signal/SignalCreatorSheet", () => ({
  default: () => <div data-testid="signal-creator-sheet">SignalCreatorSheet Content</div>,
}));

let mockVesselState: Record<string, any> = {};

vi.mock("@/context/VesselContext", () => ({
  useVessel: () => mockVesselState,
  useRadarMatrix: () => mockVesselState,
  useChat: () => mockVesselState,
  useAuth: () => mockVesselState,
  useDiary: () => mockVesselState,
  useSettings: () => mockVesselState,
  useLogistics: () => mockVesselState,
  useSafety: () => mockVesselState,
  useSignal: () => mockVesselState,
  useEco: () => mockVesselState,
  useResonance: () => mockVesselState,
  usePact: () => mockVesselState,
  useNocheViva: () => mockVesselState,
  useCircle: () => mockVesselState,
}));

// Import dinámico de ModalHost después de registrar los mocks
import { ModalHost } from "@/components/modals/ModalHost";

describe("ModalHost — Orquestador Residual Zero-Modal", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockVesselState = {
      isAuthModalOpen: false,
      authModalMode: "login",
      closeAuthModal: vi.fn(),
      isLivenessModalOpen: false,
      isGenderOnboardingOpen: false,
      isGeoBatteryModalOpen: false,
      closeGeoBatteryModal: vi.fn(),
      isTravelModalOpen: false,
      isEnRouteModalOpen: false,
      isDuoModalOpen: false,
      isSignalCreatorOpen: false,
      isDesireMapOpen: false,
      isSparkModalOpen: false,
      isPactSheetOpen: false,
    };
  });

  it("no debe renderizar ningún modal cuando todos los flags son falsos o nulos", () => {
    const { container } = render(<ModalHost />);
    expect(container.firstChild).toBeNull();
  });

  it("debe renderizar IdentityVerificationModal cuando isAuthModalOpen es true y authModalMode es verify", async () => {
    mockVesselState.isAuthModalOpen = true;
    mockVesselState.authModalMode = "verify";

    render(<ModalHost />);

    const modal = await screen.findByTestId("identity-verification-modal");
    expect(modal).toBeInTheDocument();
  });

  it("debe renderizar AuthModal cuando isAuthModalOpen es true y authModalMode es login", async () => {
    mockVesselState.isAuthModalOpen = true;
    mockVesselState.authModalMode = "login";

    render(<ModalHost />);

    const modal = await screen.findByTestId("auth-modal");
    expect(modal).toBeInTheDocument();
  });

  it("debe renderizar GeoBatteryModal cuando isGeoBatteryModalOpen es true", async () => {
    mockVesselState.isGeoBatteryModalOpen = true;

    render(<ModalHost />);

    const modal = await screen.findByTestId("geo-battery-modal");
    expect(modal).toBeInTheDocument();
  });

  it("debe renderizar TacticalPactSheet cuando isPactSheetOpen es true", async () => {
    mockVesselState.isPactSheetOpen = true;

    render(<ModalHost />);

    const pactSheet = await screen.findByTestId("tactical-pact-sheet");
    expect(pactSheet).toBeInTheDocument();
  });

  it("debe renderizar SignalCreatorSheet cuando isSignalCreatorOpen es true", async () => {
    mockVesselState.isSignalCreatorOpen = true;

    render(<ModalHost />);

    const signalSheet = await screen.findByTestId("signal-creator-sheet");
    expect(signalSheet).toBeInTheDocument();
  });

  it("debe renderizar DuoLinkModal cuando isDuoModalOpen es true", async () => {
    mockVesselState.isDuoModalOpen = true;

    render(<ModalHost />);

    const duoModal = await screen.findByTestId("duo-link-modal");
    expect(duoModal).toBeInTheDocument();
  });

  it("garantiza arquitectura Zero-Modal: no debe renderizar ProfileDetailModal ni DarkroomChatModal en ModalHost", () => {
    mockVesselState.selectedProfile = { id: "p1", name: "ALEX" };
    mockVesselState.activeChatProfileId = "user-99";

    const { queryByTestId } = render(<ModalHost />);

    expect(queryByTestId("profile-detail-modal")).toBeNull();
    expect(queryByTestId("darkroom-chat-modal")).toBeNull();
  });
});
