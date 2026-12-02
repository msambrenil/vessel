import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { TRANSLATIONS } from "@/lib/i18n/translations";

const mockPush = vi.fn();
const mockAddDoxyPepTracker = vi.fn();
let mockPrepControl: {
  regimen: "daily" | "on_demand" | "none";
  nextCheckupDate: string;
  coverageSource: string;
  pillsRemaining?: number;
  updatedAt: string;
} | null = null;
const mockSavePrepControl = vi.fn((updates) => {
  mockPrepControl = {
    regimen: updates.regimen ?? "daily",
    nextCheckupDate: updates.nextCheckupDate ?? "2027-03-01",
    coverageSource: updates.coverageSource ?? "Hospital / Centro público",
    pillsRemaining: updates.pillsRemaining,
    updatedAt: new Date().toISOString(),
  };
});
const mockMarkPrepCheckupCompleted = vi.fn();
const mockUpdateMyProfile = vi.fn();
const mockSetGeoPrivacyLevel = vi.fn();
const mockToggleEcoSaverMode = vi.fn();
const mockToggleNoGhostMode = vi.fn();
const mockRemoveBoundaryProtocol = vi.fn();
const mockOpenLivenessModal = vi.fn();

vi.mock("@/lib/navigation/router", () => ({
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
    back: vi.fn(),
    prefetch: vi.fn(),
  }),
  usePathname: () => "/account/security",
  useParams: () => ({}),
}));

vi.mock("@/lib/ui/viewTransitions", () => ({
  safeStartViewTransition: (cb: () => void) => cb(),
}));

vi.mock("@/lib/audio/SubBassAudioEngine", () => ({
  audioEngine: {
    playPulse: vi.fn(),
    playSubBass: vi.fn(),
    playSuccess: vi.fn(),
    playSignalSent: vi.fn(),
  },
}));

vi.mock("@/lib/version/systemControlService", () => ({
  getSystemControlState: vi.fn().mockResolvedValue({
    featureFlags: { anonymousStiAlertEnabled: true },
  }),
  subscribeToSystemControl: vi.fn(() => () => {}),
}));

vi.mock("@/components/chat/BoundaryManagerModal", () => ({
  BoundaryManagerModal: ({ onClose }: { onClose: () => void }) => (
    <div data-testid="boundary-manager-modal">
      <button type="button" onClick={onClose}>
        Cerrar
      </button>
    </div>
  ),
}));

vi.mock("@/context/VesselContext", () => ({
  useSettings: () => ({
    language: "es",
    t: TRANSLATIONS.es,
  }),
  useAuth: () => ({
    myProfile: {
      id: "user-self",
      codename: "SOUL_DEV",
      hivStatus: "Negativo en PrEP",
      respectScore: 99,
      noGhostMode: true,
      isFogMode: true,
      verification: {
        isVerified: true,
        method: "biometric_liveness",
        certificateHash: "ZK-9910-VESSEL",
      },
    },
    openLivenessModal: mockOpenLivenessModal,
    toggleNoGhostMode: mockToggleNoGhostMode,
    updateMyProfile: mockUpdateMyProfile,
  }),
  useDiary: () => ({
    diaryEntries: [],
    doxyPepTrackers: [],
    addDoxyPepTracker: mockAddDoxyPepTracker,
    toggleHealthReminderResolved: vi.fn(),
    toggleDoxyPepDose: vi.fn(),
    dismissDoxyPepTracker: vi.fn(),
    prepControl: mockPrepControl,
    savePrepControl: mockSavePrepControl,
    markPrepCheckupCompleted: mockMarkPrepCheckupCompleted,
  }),
  useLogistics: () => ({
    geoPrivacyLevel: "exact_discretized",
    setGeoPrivacyLevel: mockSetGeoPrivacyLevel,
    batteryEngineState: { mode: "foreground_active", level: 82, isCharging: false },
    manualEcoSaver: false,
    toggleEcoSaverMode: mockToggleEcoSaverMode,
    myGeohashCell: { hash: "69y7pk9" },
    travelMode: { isActive: false, cityName: "" },
  }),
  useChat: () => ({
    boundaries: {
      "user-1": {
        protocol: "polite_archive",
        chatStatus: "muted",
        publicAlbumsVisible: false,
      },
    },
    removeBoundaryProtocol: mockRemoveBoundaryProtocol,
  }),
  useRadarMatrix: () => ({
    profiles: [
      {
        id: "user-1",
        codename: "VALEN_REC",
        avatarUrl: "https://example.com/valen.jpg",
      },
    ],
  }),
}));

import AccountSecurityPage from "@/app/account/security/page";

describe("AccountSecurityPage — Jerarquía y visibilidad directa de Salud Sexual", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockPrepControl = null;
  });

  it("muestra Salud Sexual de prevención (Doxy-PEP, PrEP, Alerta ITS) sin pautas ni líneas de emergencia", async () => {
    render(<AccountSecurityPage />);

    await waitFor(() => {
      expect(screen.getByTestId("health-doxypep-card")).toBeInTheDocument();
    });

    expect(screen.getByTestId("health-prep-card")).toBeInTheDocument();
    expect(screen.getByTestId("health-sti-alert-card")).toBeInTheDocument();
    expect(screen.queryByTestId("emergency-lines-card")).not.toBeInTheDocument();
    expect(screen.queryByTestId("safety-emergency-107-link")).not.toBeInTheDocument();
    expect(screen.queryByTestId("safety-sexual-health-line-link")).not.toBeInTheDocument();
    expect(screen.queryByTestId("health-care-guidelines-disclosure")).not.toBeInTheDocument();
  });

  it("respeta el orden jerárquico: Resumen -> Salud Sexual -> Privacidad -> Identidad -> Límites", async () => {
    render(<AccountSecurityPage />);

    const summary = await screen.findByTestId("security-posture-summary");
    const health = screen.getByTestId("security-section-health");
    const privacy = screen.getByTestId("security-section-privacy");
    const identity = screen.getByTestId("security-section-identity");
    const boundaries = screen.getByTestId("security-section-boundaries");

    expect(
      summary.compareDocumentPosition(health) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
    expect(
      health.compareDocumentPosition(privacy) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
    expect(
      privacy.compareDocumentPosition(identity) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
    expect(
      identity.compareDocumentPosition(boundaries) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });

  it("permite iniciar Doxy-PEP, emitir alerta ITS y cambiar nivel de privacidad directo desde /account/security", async () => {
    render(<AccountSecurityPage />);

    const startDoxyBtn = await screen.findByRole("button", {
      name: /Iniciar seguimiento Doxy-PEP/i,
    });
    fireEvent.click(startDoxyBtn);
    expect(mockAddDoxyPepTracker).toHaveBeenCalledTimes(1);

    const exposureBtn = screen.getByRole("button", {
      name: /Emitir Alerta Anónima/i,
    });
    fireEvent.click(exposureBtn);
    expect(mockPush).toHaveBeenCalledWith("/diary/exposure");

    const stealthOption = screen.getByTestId("privacy-option-strict_stealth");
    fireEvent.click(stealthOption);
    expect(mockSetGeoPrivacyLevel).toHaveBeenCalledWith("strict_stealth");
  });

  it("permite filtrar bloques con las pills superiores y restaurar con Todo", async () => {
    render(<AccountSecurityPage />);

    await screen.findByTestId("security-section-health");

    fireEvent.click(screen.getByTestId("security-pill-privacy"));
    expect(screen.getByTestId("security-section-privacy")).toBeInTheDocument();
    expect(screen.queryByTestId("security-section-health")).not.toBeInTheDocument();
    expect(screen.queryByTestId("security-section-identity")).not.toBeInTheDocument();

    fireEvent.click(screen.getByTestId("security-pill-identity"));
    expect(screen.getByTestId("security-section-identity")).toBeInTheDocument();
    expect(screen.queryByTestId("security-section-privacy")).not.toBeInTheDocument();

    fireEvent.click(screen.getByTestId("security-pill-all"));
    expect(screen.getByTestId("security-section-health")).toBeInTheDocument();
    expect(screen.getByTestId("security-section-privacy")).toBeInTheDocument();
    expect(screen.getByTestId("security-section-identity")).toBeInTheDocument();
    expect(screen.getByTestId("security-section-boundaries")).toBeInTheDocument();
  });

  it("permite registrar pauta PrEP, próximo chequeo, cobertura y marcar chequeo realizado desde /account/security", async () => {
    const { rerender } = render(<AccountSecurityPage />);

    const toggleBtn = await screen.findByTestId("prep-register-toggle-btn");
    fireEvent.click(toggleBtn);

    expect(screen.getByTestId("prep-register-form")).toBeInTheDocument();

    fireEvent.click(screen.getByTestId("prep-regimen-on_demand"));
    fireEvent.change(screen.getByTestId("prep-next-checkup-input"), {
      target: { value: "2027-03-01" },
    });
    fireEvent.change(screen.getByTestId("prep-pills-input"), {
      target: { value: "24" },
    });
    fireEvent.change(screen.getByTestId("prep-coverage-input"), {
      target: { value: "Obra social" },
    });

    fireEvent.click(screen.getByTestId("prep-save-btn"));

    expect(mockSavePrepControl).toHaveBeenCalledWith(
      expect.objectContaining({
        regimen: "on_demand",
        nextCheckupDate: "2027-03-01",
        coverageSource: "Obra social",
        pillsRemaining: 24,
      })
    );
    expect(mockUpdateMyProfile).toHaveBeenCalledWith({ hivStatus: "Negativo en PrEP" });
    expect(screen.getByTestId("prep-saved-notice")).toBeInTheDocument();

    rerender(<AccountSecurityPage />);
    const completeCheckupBtn = screen.getByTestId("prep-complete-checkup-btn");
    fireEvent.click(completeCheckupBtn);
    expect(mockMarkPrepCheckupCompleted).toHaveBeenCalledTimes(1);
  });
});
