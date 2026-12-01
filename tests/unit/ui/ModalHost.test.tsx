import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { render, screen } from "@testing-library/react";

vi.mock("@/components/auth/AuthModal", () => ({
  AuthModal: () => <div data-testid="auth-modal">AuthModal Content</div>,
}));

vi.mock("@/components/auth/LivenessVerificationModal", () => ({
  LivenessVerificationModal: () => (
    <div data-testid="liveness-verification-modal">LivenessVerificationModal Content</div>
  ),
}));

vi.mock("@/components/profile/VoiceVibeRecorderModal", () => ({
  VoiceVibeRecorderModal: () => (
    <div data-testid="voice-vibe-recorder-modal">VoiceVibeRecorderModal Content</div>
  ),
}));

vi.mock("@/components/profile/DuoLinkModal", () => ({
  DuoLinkModal: () => <div data-testid="duo-link-modal">DuoLinkModal Content</div>,
}));

vi.mock("@/components/auth/IdentityVerificationModal", () => ({
  IdentityVerificationModal: () => (
    <div data-testid="identity-verification-modal">IdentityVerificationModal Content</div>
  ),
}));

vi.mock("@/components/auth/GenderInterestOnboardingModal", () => ({
  GenderInterestOnboardingModal: () => (
    <div data-testid="gender-onboarding-modal">GenderInterestOnboardingModal Content</div>
  ),
}));

vi.mock("@/components/radar/TravelModeModal", () => ({
  TravelModeModal: () => <div data-testid="travel-mode-modal">TravelModeModal Content</div>,
}));

vi.mock("@/components/radar/EnRouteTrackerModal", () => ({
  EnRouteTrackerModal: () => <div data-testid="en-route-modal">EnRouteTrackerModal Content</div>,
}));

vi.mock("@/components/pact/TacticalPactSheet", () => ({
  TacticalPactSheet: () => <div data-testid="tactical-pact-sheet">TacticalPactSheet Content</div>,
}));

vi.mock("@/components/signal/SignalCreatorSheet", () => ({
  default: () => <div data-testid="signal-creator-sheet">SignalCreatorSheet Content</div>,
}));

vi.mock("@/components/diary/CreateDiaryEntryModal", () => ({
  CreateDiaryEntryModal: () => (
    <div data-testid="create-diary-modal">CreateDiaryEntryModal Content</div>
  ),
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
  useResonance: () => mockVesselState,
  usePact: () => mockVesselState,
  useNocheViva: () => mockVesselState,
  useCircle: () => mockVesselState,
}));

import { ModalHost } from "@/components/modals/ModalHost";

describe("ModalHost — Overlays Globales Estrictos (Cero Duplicación con Subrutas)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockVesselState = {
      isAuthModalOpen: false,
      authModalMode: "login",
      closeAuthModal: vi.fn(),
      isLivenessModalOpen: false,
      isGenderOnboardingOpen: false,
      isTravelModalOpen: false,
      isEnRouteModalOpen: false,
      isDuoModalOpen: false,
      isVoiceRecorderOpen: false,
      isSignalCreatorOpen: false,
      isPactSheetOpen: false,
      isDiaryModalOpen: false,
      featureFlags: {
        duoModeEnabled: false,
        nocheVivaEnabled: false,
      },
    };
  });

  it("no debe renderizar ningún modal cuando todos los flags son falsos", () => {
    const { container } = render(<ModalHost />);
    expect(container.firstChild).toBeNull();
  });

  it("debe renderizar AuthModal cuando isAuthModalOpen es true y authModalMode es login", async () => {
    mockVesselState.isAuthModalOpen = true;
    mockVesselState.authModalMode = "login";

    render(<ModalHost />);

    const modal = await screen.findByTestId("auth-modal");
    expect(modal).toBeInTheDocument();
  });

  it("debe renderizar LivenessVerificationModal cuando isLivenessModalOpen es true", async () => {
    mockVesselState.isLivenessModalOpen = true;

    render(<ModalHost />);

    const modal = await screen.findByTestId("liveness-verification-modal");
    expect(modal).toBeInTheDocument();
  });

  it("debe renderizar VoiceVibeRecorderModal cuando isVoiceRecorderOpen es true", async () => {
    mockVesselState.isVoiceRecorderOpen = true;

    render(<ModalHost />);

    const modal = await screen.findByTestId("voice-vibe-recorder-modal");
    expect(modal).toBeInTheDocument();
  });

  it("no debe renderizar DuoLinkModal cuando duoModeEnabled está desactivado en admin", () => {
    mockVesselState.isDuoModalOpen = true;
    mockVesselState.featureFlags = { duoModeEnabled: false, nocheVivaEnabled: false };

    const { queryByTestId } = render(<ModalHost />);
    expect(queryByTestId("duo-link-modal")).toBeNull();
  });

  it("debe renderizar DuoLinkModal cuando isDuoModalOpen es true y duoModeEnabled está activo", async () => {
    mockVesselState.isDuoModalOpen = true;
    mockVesselState.featureFlags = { duoModeEnabled: true, nocheVivaEnabled: false };

    render(<ModalHost />);

    const duoModal = await screen.findByTestId("duo-link-modal");
    expect(duoModal).toBeInTheDocument();
  });

  it("garantiza Zero-Modal real: nunca monta modales que ya tienen subruta dedicada", () => {
    mockVesselState.isAuthModalOpen = true;
    mockVesselState.authModalMode = "verify";
    mockVesselState.isGenderOnboardingOpen = true;
    mockVesselState.isTravelModalOpen = true;
    mockVesselState.isEnRouteModalOpen = true;
    mockVesselState.isSignalCreatorOpen = true;
    mockVesselState.isPactSheetOpen = true;
    mockVesselState.isDiaryModalOpen = true;

    const { queryByTestId } = render(<ModalHost />);

    expect(queryByTestId("identity-verification-modal")).toBeNull();
    expect(queryByTestId("gender-onboarding-modal")).toBeNull();
    expect(queryByTestId("travel-mode-modal")).toBeNull();
    expect(queryByTestId("en-route-modal")).toBeNull();
    expect(queryByTestId("signal-creator-sheet")).toBeNull();
    expect(queryByTestId("tactical-pact-sheet")).toBeNull();
    expect(queryByTestId("create-diary-modal")).toBeNull();
  });
});
