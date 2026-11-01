import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";

const mockPush = vi.fn();
const mockBack = vi.fn();
let mockParams: Record<string, string> = {};

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    back: mockBack,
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
  useSettings: () => ({ language: "es", t: {} }),
  useLogistics: () => mockLogisticsState,
  useRadarMatrix: () => ({
    profiles: mockProfiles,
    setSelectedProfile: vi.fn(),
  }),
  useAuth: () => ({ currentUserUid: "user-test-01" }),
  useDiary: () => ({
    openCreateDiaryModal: vi.fn(),
    openLoverDossierModal: vi.fn(),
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
  });

  it("SafetyPage debe renderizar hidratación, registros y botón de volver", () => {
    render(<SafetyPage />);

    expect(screen.getByText("Reducción de Daños")).toBeInTheDocument();
    expect(screen.getByText(/Alerta de agua cada 45 min/i)).toBeInTheDocument();
    expect(screen.getByText(/Tomé agua • Reiniciar alerta/i)).toBeInTheDocument();

    const backBtn = screen.getByRole("button", { name: /Volver/i });
    fireEvent.click(backBtn);
    expect(mockPush).toHaveBeenCalledWith("/radar");
  });

  it("SafetyPage debe permitir conmutar a la solapa de Primeros Auxilios con llamada al 107", () => {
    render(<SafetyPage />);

    const emergencyTab = screen.getByRole("tab", { name: /Primeros Auxilios/i });
    fireEvent.click(emergencyTab);

    expect(screen.getByText(/Protocolo de emergencia médica/i)).toBeInTheDocument();
    expect(screen.getByText(/1. Posición Lateral de Seguridad/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Llamar a emergencias \(107 \/ 911\)/i })).toHaveAttribute(
      "href",
      "tel:107"
    );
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

  it("DiaryDetailPage debe pasar profileId y volver a /diary al cerrar", () => {
    mockParams = { id: "user-lover-42" };
    render(<DiaryDetailPage />);

    expect(screen.getByText("Dossier: user-lover-42")).toBeInTheDocument();

    const closeBtn = screen.getByTestId("close-dossier-btn");
    fireEvent.click(closeBtn);

    expect(mockPush).toHaveBeenCalledWith("/diary");
  });

  it("NightlifeEventDetailPage debe renderizar el evento, toggle de RSVP y volver a /nightlife", () => {
    mockParams = { id: "event-club-1" };
    render(<NightlifeEventDetailPage />);

    expect(screen.getAllByText("RHEO Night")[0]).toBeInTheDocument();
    expect(screen.getByText(/Crobar • Palermo/i)).toBeInTheDocument();
    expect(screen.getByText("MAXI_BA")).toBeInTheDocument();

    const rsvpBtn = screen.getByRole("button", { name: /Voy a ir|Anotarme que voy/i });
    fireEvent.click(rsvpBtn);
    expect(mockToggleEventRsvp).toHaveBeenCalledWith("event-club-1");

    const backBtn = screen.getByRole("button", { name: /Volver/i });
    fireEvent.click(backBtn);
    expect(mockPush).toHaveBeenCalledWith("/nightlife");
  });
});
