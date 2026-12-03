import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { ProfileDetailModal } from "@/components/profile/ProfileDetailModal";
import { TRANSLATIONS } from "@/lib/i18n/translations";
import type { VesselProfile } from "@/types/vessel";

const mockTransmitSignal = vi.fn();
const mockOpenCreateDiaryModal = vi.fn();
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
const mockApplyBoundaryProtocol = vi.fn();
const mockRemoveBoundaryProtocol = vi.fn();
const mockGetProfileDossier = vi.fn().mockReturnValue(null);
const mockSaveProfileDossier = vi.fn();
const mockDeleteProfileDossier = vi.fn();
const mockSetActiveView = vi.fn();
const mockOpenLivenessModal = vi.fn();
const mockOpenVoiceRecorder = vi.fn();
const mockGetMutualKinkMatches = vi.fn().mockReturnValue([]);
const mockUnlockVault = vi.fn();
const mockValidateEncounter = vi.fn();
const mockAddTestimonial = vi.fn();
const mockPlayVoiceVibe = vi.fn();
const mockStopVoiceVibe = vi.fn();
const mockHasMutualPulse = vi.fn().mockReturnValue(false);
const mockMarkProfilePulseAsRead = vi.fn();
let mockReceivedPulses: Array<{
  id: string;
  fromProfileId: string;
  fromCodename: string;
  timestamp: string;
  isRead: boolean;
  returned?: boolean;
  isPriority?: boolean;
  note?: string;
}> = [];

const mockToggleFavorite = vi.fn();
let mockFavoriteProfileIds = ["profile-77"];

const mockVesselState = {
  myProfile: { codename: "TEST_ME", id: "user-me" },
  currentUserUid: "user-me",
  transmitSignal: mockTransmitSignal,
  transmissions: {},
  get receivedPulses() {
    return mockReceivedPulses;
  },
  markProfilePulseAsRead: mockMarkProfilePulseAsRead,
  openCreateDiaryModal: mockOpenCreateDiaryModal,
  getBoundaryForProfile: mockGetBoundaryForProfile,
  applyBoundaryProtocol: mockApplyBoundaryProtocol,
  removeBoundaryProtocol: mockRemoveBoundaryProtocol,
  getProfileDossier: mockGetProfileDossier,
  saveProfileDossier: mockSaveProfileDossier,
  deleteProfileDossier: mockDeleteProfileDossier,
  setActiveView: mockSetActiveView,
  openLivenessModal: mockOpenLivenessModal,
  openVoiceRecorder: mockOpenVoiceRecorder,
  getMutualKinkMatches: mockGetMutualKinkMatches,
  unlockedVaults: [],
  unlockVault: mockUnlockVault,
  validatedEncounters: {},
  validateEncounter: mockValidateEncounter,
  addTestimonial: mockAddTestimonial,
  myReceivedTestimonials: [],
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
    pacts: {},
    chatMessages: {},
  });
  return {
    useVessel: mockFn,
    useAuth: mockFn,
    useSettings: mockFn,
    useChat: mockFn,
    useChatOptional: mockFn,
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

describe("ProfileDetailModal — Flujo Único Limpio (Ola 2)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetMutualKinkMatches.mockReturnValue([]);
  });

  it("debe renderizar el encabezado y la ficha de un único scroll sin pestañas", () => {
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
    expect(screen.getByText(/Tiene lugar/i)).toBeInTheDocument();
    expect(screen.getByText(/Negativo en PrEP/i)).toBeInTheDocument();
    expect(screen.getByText(/Humano Verificado 3D/i)).toBeInTheDocument();

    // Sin pestañas redundantes ni hash técnico
    expect(screen.queryByTestId("tab-profile-trigger")).toBeNull();
    expect(screen.queryByTestId("tab-chemistry-trigger")).toBeNull();
    expect(screen.queryByTestId("tab-trust-trigger")).toBeNull();
    expect(screen.queryByText(/0x7F2A/i)).toBeNull();
  });

  it("muestra las coincidencias ciegas de morbo (Mutual Kinks) al tope cuando existen matches", () => {
    mockGetMutualKinkMatches.mockReturnValue([{ kinkId: "leather" }]);
    render(
      <ProfileDetailModal
        profile={mockProfile}
        onClose={mockOnClose}
        onOpenChat={mockOnOpenChat}
      />
    );

    const mutualCard = screen.getByTestId("profile-detail-mutual-kinks");
    expect(mutualCard).toBeInTheDocument();
    expect(mutualCard).toHaveTextContent(/Coincidencia secreta/i);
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

    const closeBtn = screen.getByLabelText(/cerrar/i);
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

  it("mantiene el dock limpio (solo Toque y Chatear) sin botón redundante de Pactar encuentro", () => {
    render(
      <ProfileDetailModal
        profile={mockProfile}
        onClose={mockOnClose}
        onOpenChat={mockOnOpenChat}
      />
    );

    expect(
      screen.queryByRole("button", { name: /Pactar encuentro/i })
    ).toBeNull();
    expect(
      screen.getByRole("button", { name: /Abrir chat efímero/i })
    ).toBeInTheDocument();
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
  });

  it("muestra el banner On-The-Clock e indicadores de confianza en el flujo único", () => {
    const readyProfile = {
      ...mockProfile,
      onTheClock: {
        isActive: true,
        durationMinutes: 60,
        startedAt: "2026-10-04T12:00:00Z",
        expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
        statusNote: "Disponible ahora por Palermo",
      },
    } as unknown as VesselProfile;

    render(
      <ProfileDetailModal
        profile={readyProfile}
        onClose={mockOnClose}
        onOpenChat={mockOnOpenChat}
      />
    );

    const onTheClockBanner = screen.getByTestId("profile-detail-on-the-clock-banner");
    expect(onTheClockBanner).toBeInTheDocument();
    expect(onTheClockBanner).toHaveTextContent(/Disponible ahora por Palermo/i);
    expect(screen.getByText(/Humano Verificado 3D/i)).toBeInTheDocument();
    expect(screen.getByText(/Cero plantones/i)).toBeInTheDocument();
  });

  it("muestra el bloque de Nota privada y Testimonios & Doble Consentimiento", () => {
    const profileWithTestimonials = {
      ...mockProfile,
      testimonials: [
        {
          id: "t-1",
          authorId: "usr-2",
          authorCodename: "MATEO_CABA",
          authorAvatar: "",
          content: "Súper puntual y buena onda.",
          tags: ["Puntual", "Respetuoso"],
          createdAt: "Hoy",
          status: "approved" as const,
        },
      ],
    } as unknown as VesselProfile;

    render(
      <ProfileDetailModal
        profile={profileWithTestimonials}
        onClose={mockOnClose}
        onOpenChat={mockOnOpenChat}
      />
    );

    expect(screen.getByTestId("profile-private-note-card")).toBeInTheDocument();
    const testimonialsCard = screen.getByTestId("profile-testimonials-card");
    expect(testimonialsCard).toBeInTheDocument();
    expect(testimonialsCard).toHaveTextContent(/Testimonios & Doble Consentimiento/i);
    expect(testimonialsCard).toHaveTextContent(/MATEO_CABA/);
    expect(testimonialsCard).toHaveTextContent(/Súper puntual y buena onda\./);

    fireEvent.click(screen.getByTestId("profile-private-note-edit-btn"));
    expect(screen.getByTestId("quick-private-note-sheet")).toBeInTheDocument();
  });

  it("muestra en el menú de seguridad las 4 opciones ordenadas por fuerza (Silenciar, Despedirse, Bloquear, Reportar)", () => {
    render(
      <ProfileDetailModal
        profile={mockProfile}
        onClose={mockOnClose}
        onOpenChat={mockOnOpenChat}
      />
    );

    const trigger = screen.getByRole("button", {
      name: /Opciones de seguridad y reporte/i,
    });
    fireEvent.click(trigger);

    const menuItems = screen.getAllByRole("menuitem");
    const labels = menuItems.map((el) => el.textContent || "");

    expect(labels.length).toBeGreaterThanOrEqual(4);
    expect(labels[0]).toMatch(/Silenciar/i);
    expect(labels[1]).toMatch(/Despedirse con buena onda/i);
    expect(labels[2]).toMatch(/Bloquear/i);
    expect(labels[3]).toMatch(/Reportar perfil/i);

    fireEvent.click(menuItems[0]);
    expect(mockApplyBoundaryProtocol).toHaveBeenCalledWith(
      "profile-77",
      expect.objectContaining({
        protocol: "cooldown",
        chatStatus: "muted",
      })
    );
  });

  it("muestra una franja discreta si el perfil te tiró toque (con nota prioritaria), lo marca leído al abrir y permite devolverlo en 1 tap", () => {
    mockReceivedPulses = [
      {
        id: "pulse-in-1",
        fromProfileId: "profile-77",
        fromCodename: "VALENTIN_CYBER",
        timestamp: "2026-12-03T10:00:00.000Z",
        isRead: false,
        isPriority: true,
        note: "Estoy por Palermo ahora",
      },
    ];

    render(
      <ProfileDetailModal
        profile={mockProfile}
        onClose={mockOnClose}
        onOpenChat={mockOnOpenChat}
      />
    );

    expect(mockMarkProfilePulseAsRead).toHaveBeenCalledWith("profile-77");
    const banner = screen.getByTestId("profile-incoming-tap-banner");
    expect(banner).toBeInTheDocument();
    expect(banner).toHaveTextContent(/Te tiró un toque/i);
    expect(banner).toHaveTextContent(/Estoy por Palermo ahora/i);

    fireEvent.click(screen.getByTestId("profile-return-tap-btn"));
    expect(mockTransmitSignal).toHaveBeenCalledWith("profile-77");
    mockReceivedPulses = [];
  });
});

