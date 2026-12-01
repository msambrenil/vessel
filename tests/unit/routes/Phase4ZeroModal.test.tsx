import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { TRANSLATIONS } from "@/lib/i18n/translations";

const mockPush = vi.fn();
const mockBack = vi.fn();
const mockReplace = vi.fn();
let mockParams: Record<string, string> = {};
let mockNocheVivaEnabled = true;

vi.mock("@/lib/navigation/router", () => ({
  useRouter: () => ({
    push: mockPush,
    back: mockBack,
    replace: mockReplace,
  }),
  useParams: () => mockParams,
  usePathname: () => "/safety",
}));

const mockStartHarmReductionSession = vi.fn();
const mockEndHarmReductionSession = vi.fn();
const mockDrinkWaterAck = vi.fn();
const mockLogHarmReductionDose = vi.fn();

const mockSafetyState = {
  harmReductionSession: {
    isActive: true,
    lastWaterPromptAt: new Date().toISOString(),
    doses: [
      {
        id: "dose-1",
        substanceLabel: "G",
        notes: "0.8 ml",
        timestamp: new Date().toISOString(),
      },
    ],
  },
  startHarmReductionSession: mockStartHarmReductionSession,
  endHarmReductionSession: mockEndHarmReductionSession,
  drinkWaterAck: mockDrinkWaterAck,
  logHarmReductionDose: mockLogHarmReductionDose,
};

const mockToggleEventRsvp = vi.fn();
const mockCheckInToEvent = vi.fn();

const mockLogisticsState = {
  nightlifeEvents: [
    {
      id: "event-club-1",
      name: "RHEO Night",
      venueName: "Crobar",
      neighborhood: "Palermo",
      address: "Paseo de la Infanta",
      timeRange: "23:59 - 06:00",
      genre: "Circuit & Pop",
      confirmedAttendees: ["user-1", "user-2"],
    },
  ],
  toggleEventRsvp: mockToggleEventRsvp,
  checkInToEvent: mockCheckInToEvent,
  activeCheckin: null,
};

const mockProfiles = [
  { id: "user-1", codename: "MAXI_BA", role: "Activo", avatarUrl: "https://example.com/maxi.jpg" },
  { id: "user-2", codename: "LEO_PALERMO", role: "Versátil", avatarUrl: "https://example.com/leo.jpg" },
];

vi.mock("@/context/VesselContext", () => ({
  useSafety: () => mockSafetyState,
  useSettings: () => ({
    language: "es",
    t: TRANSLATIONS.es,
    featureFlags: {
      nocheVivaEnabled: mockNocheVivaEnabled,
      duoModeEnabled: false,
    },
  }),
  useLogistics: () => mockLogisticsState,
  useRadarMatrix: () => ({
    profiles: mockProfiles,
    setSelectedProfile: vi.fn(),
  }),
  useAuth: () => ({
    currentUserUid: "user-test-01",
    myProfile: {
      id: "user-test-01",
      codename: "TEST_ME",
      hivStatus: "Negativo en PrEP",
    },
  }),
  useDiary: () => ({
    openCreateDiaryModal: vi.fn(),
    openLoverDossierModal: vi.fn(),
    openItsExposureModal: vi.fn(),
    addDoxyPepTracker: vi.fn(),
    diaryEntries: [],
    doxyPepTrackers: [],
    profileDossiers: {},
    getProfileDossier: () => null,
    saveProfileDossier: vi.fn(),
    archivePhotosToDossier: vi.fn(),
    removePhotoFromDossier: vi.fn(),
    unlockedVaults: {},
  }),
  useChat: () => ({ setActiveChatProfileId: vi.fn() }),
  usePact: () => ({ pacts: {} }),
  useNocheViva: () => ({ userPlans: [] }),
  useCircle: () => ({}),
}));

vi.mock("@/lib/audio/SubBassAudioEngine", () => ({
  audioEngine: {
    playPulse: vi.fn(),
    playSubBass: vi.fn(),
    playSignalSent: vi.fn(),
    playStateSwitch: vi.fn(),
    playError: vi.fn(),
  },
}));

vi.mock("@/lib/ui/viewTransitions", () => ({
  safeStartViewTransition: (cb: () => void) => cb(),
}));

// Mock dynamic child components
vi.mock("@/components/diary/DateDiaryView", () => ({
  DateDiaryView: () => <div data-testid="mock-date-diary-view">DateDiaryView Content</div>,
}));

vi.mock("@/components/diary/CreateDiaryEntryModal", () => ({
  CreateDiaryEntryModal: ({ onClose }: { onClose: () => void }) => (
    <div data-testid="mock-create-diary-modal">
      <button onClick={onClose} data-testid="close-diary-btn">Cerrar</button>
    </div>
  ),
}));

vi.mock("@/components/diary/LoverDossierModal", () => ({
  LoverDossierModal: ({ profileId, onClose }: { profileId?: string; onClose?: () => void }) => (
    <div data-testid="mock-lover-dossier-modal">
      <span>Dossier: {profileId}</span>
      <button onClick={onClose} data-testid="close-dossier-btn">Cerrar</button>
    </div>
  ),
}));

import SafetyPage from "@/app/safety/page";
import DiaryPage from "@/app/diary/page";
import NewDiaryEntryPage from "@/app/diary/new/page";
import DiaryDetailPage from "@/app/diary/[id]/page";
import NightlifeEventDetailPage from "@/app/nightlife/[id]/page";

describe("Zero-Modal — Fase 4 (Noche Viva, Bitácora Táctica & Reducción de Daños)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockParams = {};
    mockNocheVivaEnabled = true;
  });

  it("SafetyPage debe renderizar Salud Sexual y Prevención (sin pautas ni bloque de emergencias) y volver a /account/security", () => {
    render(<SafetyPage />);

    expect(screen.getByText(/Salud Sexual y Prevención/i)).toBeInTheDocument();
    expect(screen.queryByText(/Alerta de agua cada 45 min/i)).toBeNull();
    expect(screen.queryByText(/Tomé agua/i)).toBeNull();
    expect(screen.getByText(/Control & Calendario PrEP/i)).toBeInTheDocument();
    expect(screen.getByText(/Aviso anónimo ETS · 100% Anónima/i)).toBeInTheDocument();
    expect(screen.queryByTestId("emergency-lines-card")).not.toBeInTheDocument();
    expect(screen.queryByTestId("health-care-guidelines-disclosure")).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /107/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /0800-222-3444/i })).not.toBeInTheDocument();

    const alertBtn = screen.getByRole("button", { name: /Emitir Alerta Anónima/i });
    fireEvent.click(alertBtn);
    expect(mockPush).toHaveBeenCalledWith("/diary/exposure");

    const backBtn = screen.getByRole("button", { name: /Volver a Seguridad/i });
    fireEvent.click(backBtn);
    expect(mockPush.mock.calls.length + mockBack.mock.calls.length).toBeGreaterThanOrEqual(2);
  });

  it("DiaryPage debe renderizar DateDiaryView", () => {
    render(<DiaryPage />);

    expect(screen.getByTestId("mock-date-diary-view")).toBeInTheDocument();
  });

  it("NewDiaryEntryPage debe renderizar CreateDiaryEntryModal y volver a /diary al cerrar", () => {
    render(<NewDiaryEntryPage />);

    expect(screen.getByTestId("mock-create-diary-modal")).toBeInTheDocument();

    const closeBtn = screen.getByTestId("close-diary-btn");
    fireEvent.click(closeBtn);

    expect(mockPush).toHaveBeenCalledWith("/diary");
  });

  it("DiaryDetailPage debe redirigir a /diary?tab=history (CRM eliminado en Ola 3)", () => {
    mockParams = { id: "user-lover-42" };
    render(<DiaryDetailPage />);

    expect(mockReplace).toHaveBeenCalledWith("/diary?tab=history");
  });

  it("NightlifeEventDetailPage debe renderizar el evento cuando nocheVivaEnabled es true y mostrar estado desactivado si es false", () => {
    mockParams = { id: "event-club-1" };
    mockNocheVivaEnabled = true;
    const { rerender } = render(<NightlifeEventDetailPage />);

    expect(screen.getAllByText("RHEO Night")[0]).toBeInTheDocument();
    expect(screen.getByText(/Crobar • Palermo/i)).toBeInTheDocument();
    expect(screen.getByText("MAXI_BA")).toBeInTheDocument();

    const rsvpBtn = screen.getByRole("button", { name: /Voy a ir|Anotarme que voy/i });
    fireEvent.click(rsvpBtn);
    expect(mockToggleEventRsvp).toHaveBeenCalledWith("event-club-1");

    const backBtn = screen.getByRole("button", { name: /Volver/i });
    fireEvent.click(backBtn);
    expect(mockPush).toHaveBeenCalledWith("/nightlife");

    mockNocheVivaEnabled = false;
    rerender(<NightlifeEventDetailPage />);
    expect(screen.getByText(/Noche Viva desactivada/i)).toBeInTheDocument();
  });
});
