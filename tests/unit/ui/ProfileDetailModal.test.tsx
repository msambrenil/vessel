import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { ProfileDetailModal } from "@/components/profile/ProfileDetailModal";
import { TRANSLATIONS } from "@/lib/i18n/translations";
import type { VesselProfile } from "@/types/vessel";

const mockTransmitSignal = vi.fn();
const mockSendRendezvousPin = vi.fn();
const mockOpenCreateDiaryModal = vi.fn();
const mockOpenHostCardModal = vi.fn();
const mockOpenUnlimitedModal = vi.fn();
const mockOnOpenChat = vi.fn();
const mockOnClose = vi.fn();

const mockProfile = {
  id: "profile-77",
  codename: "VALENTIN_CYBER",
  avatarUrl: "https://example.com/valentin.jpg",
  galleryUrls: ["https://example.com/valentin.jpg", "https://example.com/valentin2.jpg"],
  age: 26,
  showAge: true,
  role: "Top" as const,
  bodyState: "open" as const,
  mobility: "Tengo depto / lugar" as const,
  exitProtocol: "chill_cuddle" as const,
  yoSoy: "Atlético / Gym",
  heightCm: 182,
  weightKg: 79,
  intensity: 3 as const,
  distanceMeters: 450,
  discretizedDistance: {
    displayLabel: "A 450 m de ti",
    precisionMeters: 152,
    cellId: "s2-cell-123",
  },
  statement: "Diseñador visual y de noche en Under Club.",
  desires: ["Charla post-sexo", "Buen café"],
  intentions: ["Encuentro hoy", "Conexión genuina"],
  boundaries: ["Solo con protección", "Sin fotos faciales"],
  kinks: ["leather", "arnes", "besos"],
  hivStatus: "Negativo en PrEP",
  healthStatus: {
    prep: true,
    testedDate: "Agosto 2026",
    details: "Al día",
  },
  verification: {
    isVerified: true,
    badgeLabel: "Humano Verificado 3D",
    trustScore: 99,
    certificateHash: "0x7F2A",
    hasFacialPrivacy: false,
  },
  isAntiGhost: true,
  respectScore: 98,
  responseRateMinutes: 2,
  totalEncountersVerified: 14,
  privateVault: [],
  testimonials: [],
  coordinates: { lat: -34.58, lng: -58.42 },
  hostCard: {
    amenities: { showerReady: true, privateBathroom: true, drinksReady: true },
    accessNotes: "Edificio con ascensor",
  },
} as unknown as VesselProfile;

const mockGetBoundaryForProfile = vi.fn().mockReturnValue(null);
const mockGetProfileDossier = vi.fn().mockReturnValue(null);
const mockSaveProfileDossier = vi.fn();
const mockDeleteProfileDossier = vi.fn();
const mockSetActiveView = vi.fn();
const mockOpenLivenessModal = vi.fn();
const mockOpenVoiceRecorder = vi.fn();
const mockGetMutualKinkMatches = vi.fn().mockReturnValue([]);
const mockUnlockVault = vi.fn();
const mockValidateEncounter = vi.fn();
const mockPlayVoiceVibe = vi.fn();
const mockStopVoiceVibe = vi.fn();
const mockHasMutualPulse = vi.fn().mockReturnValue(false);

const mockToggleFavorite = vi.fn();
let mockFavoriteProfileIds = ["profile-77"];

const mockVesselState = {
  myProfile: { codename: "TEST_ME", id: "user-me" },
  currentUserUid: "user-me",
  transmitSignal: mockTransmitSignal,
  sendRendezvousPin: mockSendRendezvousPin,
  transmissions: {},
  openCreateDiaryModal: mockOpenCreateDiaryModal,
  getBoundaryForProfile: mockGetBoundaryForProfile,
  getProfileDossier: mockGetProfileDossier,
  saveProfileDossier: mockSaveProfileDossier,
  deleteProfileDossier: mockDeleteProfileDossier,
  setActiveView: mockSetActiveView,
  openHostCardModal: mockOpenHostCardModal,
  openLivenessModal: mockOpenLivenessModal,
  openVoiceRecorder: mockOpenVoiceRecorder,
  getMutualKinkMatches: mockGetMutualKinkMatches,
  unlockedVaults: [],
  unlockVault: mockUnlockVault,
  validatedEncounters: {},
  validateEncounter: mockValidateEncounter,
  activePlayingVoiceId: null,
  playVoiceVibe: mockPlayVoiceVibe,
  stopVoiceVibe: mockStopVoiceVibe,
  t: TRANSLATIONS.es,
  language: "es",
  isUnlimited: false,
  openUnlimitedModal: mockOpenUnlimitedModal,
  hasMutualPulse: mockHasMutualPulse,
  toggleFavoriteProfile: mockToggleFavorite,
  isFavoriteProfile: (id: string) => mockFavoriteProfileIds.includes(id),
};

vi.mock("@/context/VesselContext", () => {
  const mockFn = () => ({
    ...mockVesselState,
    openPactSheet: vi.fn(),
  });
  return {
    useVessel: mockFn,
    useAuth: mockFn,
    useSettings: mockFn,
    useChat: mockFn,
    useLogistics: mockFn,
    useDiary: mockFn,
    usePact: mockFn,
    useRadarMatrix: () => ({
      ...mockVesselState,
      favoriteProfileIds: mockFavoriteProfileIds,
      isFavoriteProfile: (id: string) => mockFavoriteProfileIds.includes(id),
      toggleFavoriteProfile: mockToggleFavorite,
    }),
  };
});

vi.mock("@/lib/audio/SubBassAudioEngine", () => ({
  audioEngine: {
    playPulse: vi.fn(),
    playSubBass: vi.fn(),
    playSignalSent: vi.fn(),
  },
}));

describe("ProfileDetailModal — Refactor Ergonómico de 3 Pestañas (Fase 3)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("debe renderizar el encabezado y el perfil con la pestaña Perfil por defecto", () => {
    render(
      <ProfileDetailModal
        profile={mockProfile}
        onClose={mockOnClose}
        onOpenChat={mockOnOpenChat}
      />
    );

    expect(screen.getAllByText("VALENTIN_CYBER").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("Atlético / Gym")).toBeInTheDocument();
    expect(screen.getByText(/Diseñador visual y de noche/i)).toBeInTheDocument();
    expect(screen.getByTestId("tab-profile-trigger")).toHaveAttribute("aria-selected", "true");
  });

  it("permite alternar entre las 3 pestañas tácticas (Perfil, Química & Morbo, Confianza)", () => {
    render(
      <ProfileDetailModal
        profile={mockProfile}
        onClose={mockOnClose}
        onOpenChat={mockOnOpenChat}
      />
    );

    // 1. Pestaña Perfil (por defecto)
    expect(screen.getByText(/Diseñador visual y de noche/i)).toBeInTheDocument();

    // 2. Alternar a Pestaña Química & Morbo
    const chemistryTab = screen.getByTestId("tab-chemistry-trigger");
    fireEvent.click(chemistryTab);
    expect(screen.getByText("Encuentro hoy")).toBeInTheDocument();
    expect(screen.getByText("Solo con protección")).toBeInTheDocument();

    // 3. Alternar a Pestaña Confianza
    const trustTab = screen.getByTestId("tab-trust-trigger");
    fireEvent.click(trustTab);
    expect(screen.getByText(/Disponibilidad de Casa/i)).toBeInTheDocument();
    expect(screen.getByText("TIENE CASA 🏠")).toBeInTheDocument();
    expect(screen.getByText(/Negativo en PrEP/i)).toBeInTheDocument();
  });

  it("debe enviar un pulso instantáneo al tocar el botón kinetic en el dock", () => {
    render(
      <ProfileDetailModal
        profile={mockProfile}
        onClose={mockOnClose}
        onOpenChat={mockOnOpenChat}
      />
    );

    const pulseBtn = screen.getByLabelText(/Enviar (zumbido|pulso|toque) a VALENTIN_CYBER/i);
    fireEvent.click(pulseBtn);

    expect(mockTransmitSignal).toHaveBeenCalledWith("profile-77");
  });

  it("debe abrir el chat efímero al presionar el botón de chat en el dock", () => {
    render(
      <ProfileDetailModal
        profile={mockProfile}
        onClose={mockOnClose}
        onOpenChat={mockOnOpenChat}
      />
    );

    const chatBtn = screen.getByRole("button", { name: /Abrir chat efímero/i });
    fireEvent.click(chatBtn);

    expect(mockOnClose).toHaveBeenCalledTimes(1);
    expect(mockOnOpenChat).toHaveBeenCalledWith("profile-77");
  });

  it("debe cerrar el modal al pulsar la X de cerrar", () => {
    render(
      <ProfileDetailModal
        profile={mockProfile}
        onClose={mockOnClose}
        onOpenChat={mockOnOpenChat}
      />
    );

    const closeBtn = screen.getByLabelText("Cerrar ventana");
    fireEvent.click(closeBtn);

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it("permite marcar y alternar como favorito el perfil desde el botón de la cabecera", () => {
    render(
      <ProfileDetailModal
        profile={mockProfile}
        onClose={mockOnClose}
        onOpenChat={mockOnOpenChat}
      />
    );

    const favBtn = screen.getByTestId(`detail-modal-favorite-toggle-${mockProfile.id}`);
    expect(favBtn).toBeInTheDocument();
    fireEvent.click(favBtn);

    expect(mockToggleFavorite).toHaveBeenCalledWith(mockProfile.id);
  });

  it("despliega el flujo de Coordinar Cita ⚡ al hacer clic en el CTA primario", async () => {
    const { audioEngine } = await import("@/lib/audio/SubBassAudioEngine");
    render(
      <ProfileDetailModal
        profile={mockProfile}
        onClose={mockOnClose}
        onOpenChat={mockOnOpenChat}
      />
    );

    const sintonizarBtns = screen.getAllByRole("button", { name: /Pactar encuentro|Coordinar Cita|Sintonizar con Pre-Flight/i });
    expect(sintonizarBtns.length).toBeGreaterThanOrEqual(1);
    fireEvent.click(sintonizarBtns[0]);

    expect(audioEngine.playSubBass).toHaveBeenCalledWith(60);
  });

  it("renderiza de forma segura un perfil real de producción con campos undefined (galleryUrls, healthStatus, etc.)", () => {
    const rawCloudProfile = {
      id: "usr-prod-99",
      codename: "OPERATIVO_REAL",
      avatarUrl: "https://example.com/real.jpg",
      age: 30,
      showAge: true,
      role: "Versátil" as const,
      bodyState: "open" as const,
      mobility: "Tengo depto / lugar" as const,
      yoSoy: "Musculoso / Gym",
      heightCm: 180,
      weightKg: 80,
      intensity: 3 as const,
      distanceMeters: 200,
      statement: "En la Matrix de verdad",
      hivStatus: "Negativo en PrEP" as const,
      // Los siguientes campos suelen venir ausentes en documentos directos de Firestore:
      galleryUrls: undefined,
      healthStatus: undefined,
      testimonials: undefined,
      privateVault: undefined,
      kinks: undefined,
      boundaries: undefined,
      intentions: undefined,
      energyVibes: undefined,
    } as unknown as VesselProfile;

    expect(() => {
      render(
        <ProfileDetailModal
          profile={rawCloudProfile}
          onClose={mockOnClose}
          onOpenChat={mockOnOpenChat}
        />
      );
    }).not.toThrow();

    expect(screen.getAllByText("OPERATIVO_REAL").length).toBeGreaterThanOrEqual(1);

    // Navegar por las pestañas para asegurar que ninguna subsección falle
    const chemistryTab = screen.getByTestId("tab-chemistry-trigger");
    fireEvent.click(chemistryTab);
    expect(screen.getByRole("tab", { selected: true })).toBe(chemistryTab);

    const trustTab = screen.getByTestId("tab-trust-trigger");
    fireEvent.click(trustTab);
    expect(screen.getByRole("tab", { selected: true })).toBe(trustTab);
  });
});

