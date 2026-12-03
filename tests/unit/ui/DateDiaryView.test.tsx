import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { render, screen, fireEvent, within } from "@testing-library/react";
import { DateDiaryView } from "@/components/diary/DateDiaryView";
import { TRANSLATIONS } from "@/lib/i18n/translations";

const mockPush = vi.fn();
vi.mock("@/lib/navigation/router", () => ({
  useRouter: () => ({
    push: mockPush,
  }),
  usePathname: () => "/diary",
}));

const mockOpenCreateDiaryModal = vi.fn();
const mockOpenItsExposureModal = vi.fn();
const mockDeleteDiaryEntry = vi.fn();
const mockToggleTestimonialVisibility = vi.fn();
const mockSetSelectedProfile = vi.fn();
const mockSetActiveChatProfileId = vi.fn();
const mockAddDoxyPepTracker = vi.fn();
const mockConfirmPact = vi.fn();
const mockCompletePact = vi.fn();
const mockCancelPact = vi.fn();

const mockEntries = [
  {
    id: "diary-01",
    person: {
      profileId: "vessel-01",
      codename: "KLAUS_030",
      avatarUrl: "https://example.com/klaus.jpg",
      age: 29,
      role: "Top" as const,
      yoSoy: "Leather / Arnés",
      privateNotes: "Excelente host, arnés impecable.",
      isExternalProfile: false,
    },
    date: "2026-08-23",
    time: "14:15",
    isUpcoming: false,
    location: {
      name: "Departamento Kreuzberg",
      category: "their_place" as const,
      address: "Kreuzberg, Berlín",
    },
    encounterType: "intense_carnal" as const,
    satisfaction: {
      expectationsRating: 5,
      chemistryLevel: 5,
      boundariesRespect: 5,
      overallScore: 5,
      wouldRepeat: "yes" as const,
    },
    privateNotes: "Química total.",
    tags: ["Química Brutal", "Puntual"],
    createdAt: "2026-08-23T14:45:00Z",
    updatedAt: "2026-08-23T14:45:00Z",
  },
  {
    id: "diary-02",
    person: {
      profileId: "vessel-02",
      codename: "RECEPTOR_V",
      avatarUrl: "https://example.com/receptor.jpg",
      age: 32,
      role: "Bottom" as const,
      yoSoy: "Atlético / Jock",
      isExternalProfile: false,
    },
    date: "2026-08-20",
    time: "21:30",
    isUpcoming: false,
    location: {
      name: "Mi Bóveda",
      category: "my_place" as const,
    },
    encounterType: "chill_talk" as const,
    satisfaction: {
      expectationsRating: 4,
      chemistryLevel: 4,
      boundariesRespect: 5,
      overallScore: 4,
      wouldRepeat: "yes" as const,
    },
    privateNotes: "Muy buena conexión.",
    tags: ["Gran Conexión", "Discreto"],
    createdAt: "2026-08-20T22:30:00Z",
    updatedAt: "2026-08-20T22:30:00Z",
  },
  {
    id: "diary-03",
    person: {
      profileId: "vessel-03",
      codename: "VOID_MONOLITH",
      avatarUrl: "https://example.com/void.jpg",
      age: 35,
      role: "Dominant" as const,
      isExternalProfile: false,
    },
    date: "2026-08-26",
    time: "23:00",
    isUpcoming: true,
    location: {
      name: "Basement Darkroom",
      category: "club_darkroom" as const,
    },
    encounterType: "darkroom_session" as const,
    privateNotes: "Cita futura agendada.",
    tags: ["Darkroom"],
    createdAt: "2026-08-23T10:00:00Z",
    updatedAt: "2026-08-23T10:00:00Z",
  },
];

const mockReceivedTestimonials = [
  {
    id: "test-rec-01",
    authorId: "vessel-01",
    authorCodename: "KLAUS_030",
    authorAvatar: "https://example.com/klaus.jpg",
    content: "Increíble anfitrión, lugar súper prolijo y respeto absoluto.",
    tags: ["Excelente Host", "Química Total"],
    createdAt: "Hace 2 días",
    rating: 5,
    status: "approved" as const,
    encounterVerified: true,
  },
];

const mockProfiles = [
  {
    id: "vessel-01",
    codename: "KLAUS_030",
    age: 29,
    role: "Top",
    bodyState: "open" as const,
    mobility: "Tengo depto / lugar" as const,
    exitProtocol: "fast_encounter" as const,
  },
  {
    id: "vessel-02",
    codename: "RECEPTOR_V",
    age: 32,
    role: "Bottom",
    bodyState: "occupied" as const,
    mobility: "Me desplazo" as const,
    exitProtocol: "chill_cuddle" as const,
  },
  {
    id: "vessel-03",
    codename: "VOID_MONOLITH",
    age: 35,
    role: "Dominant",
    bodyState: "open" as const,
    mobility: "Tengo lugar y me muevo" as const,
    exitProtocol: "fast_encounter" as const,
  },
];

const mockUpdateDiaryEntry = vi.fn();
let mockPactsRecord: Record<string, any> = {};

const mockDiaryContextValue = {
  openCreateDiaryModal: mockOpenCreateDiaryModal,
  openItsExposureModal: mockOpenItsExposureModal,
  diaryEntries: mockEntries,
  doxyPepTrackers: [],
  addDoxyPepTracker: mockAddDoxyPepTracker,
  deleteDiaryEntry: mockDeleteDiaryEntry,
  updateDiaryEntry: mockUpdateDiaryEntry,
  toggleHealthReminderResolved: vi.fn(),
  restoreDiaryBackup: vi.fn(),
  myReceivedTestimonials: mockReceivedTestimonials,
  toggleTestimonialVisibility: mockToggleTestimonialVisibility,
  profiles: mockProfiles,
  getProfileById: (id: string) => mockProfiles.find((p) => p.id === id),
  setSelectedProfile: mockSetSelectedProfile,
  setActiveChatProfileId: mockSetActiveChatProfileId,
  sendChatMessage: vi.fn(),
  myProfile: {
    respectScore: 98,
  },
  language: "es" as const,
  t: TRANSLATIONS.es,
  favoriteProfileIds: ["vessel-01"],
  isFavoriteProfile: (id: string) => id === "vessel-01",
  toggleFavoriteProfile: vi.fn(),
};

vi.mock("@/context/VesselContext", () => ({
  useVessel: () => mockDiaryContextValue,
  useDiary: () => mockDiaryContextValue,
  useChat: () => mockDiaryContextValue,
  useRadarMatrix: () => mockDiaryContextValue,
  useAuth: () => mockDiaryContextValue,
  useSettings: () => mockDiaryContextValue,
  usePact: () => ({
    pacts: mockPactsRecord,
    activePact: null,
    openPactSheet: vi.fn(),
    confirmPact: mockConfirmPact,
    completePact: mockCompletePact,
    cancelPact: mockCancelPact,
    getPactByChatId: vi.fn().mockReturnValue(undefined),
  }),
  useNocheViva: () => ({
    userPlans: [],
    openNocheVivaModal: vi.fn(),
    openPlanCreator: vi.fn(),
    joinPlan: vi.fn(),
    leavePlan: vi.fn(),
  }),
  useCircle: () => ({
    openMorningModal: vi.fn(),
    circleProfiles: [],
    feedbacks: [],
    submitFeedback: vi.fn(),
    hasFeedbackForPact: vi.fn().mockReturnValue(false),
  }),
  useCircleOptional: () => null,
}));

vi.mock("@/lib/audio/SubBassAudioEngine", () => ({
  audioEngine: {
    playPulse: vi.fn(),
    playSubBass: vi.fn(),
  },
}));

describe("DateDiaryView — Agenda Simple de Encuentros (Ola 3)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("debe renderizar la cabecera con título 'Agenda', badge 'Privado' y CTA de agendar", () => {
    render(<DateDiaryView />);

    expect(screen.getByRole("heading", { name: /^Agenda/i })).toBeInTheDocument();
    expect(screen.getByText(/Privado/i)).toBeInTheDocument();
    expect(screen.getByTestId("diary-schedule-btn")).toBeInTheDocument();
  });

  it("debe renderizar solo 2 pestañas limpias (Próximos e Historial) sin tab Salud ni CRM Insights", () => {
    render(<DateDiaryView />);

    expect(screen.getByTestId("diary-tab-schedule")).toBeInTheDocument();
    expect(screen.getByTestId("diary-tab-my-agenda")).toBeInTheDocument();
    expect(screen.queryByTestId("diary-tab-health")).toBeNull();
    expect(screen.queryByTestId("diary-tab-insights")).toBeNull();
  });

  it("debe renderizar la solapa 'Próximos' por defecto y permitir conmutar a 'Historial'", () => {
    render(<DateDiaryView />);

    expect(screen.getByText("VOID_MONOLITH")).toBeInTheDocument();
    expect(screen.getByText("Basement Darkroom")).toBeInTheDocument();

    fireEvent.click(screen.getByTestId("diary-tab-my-agenda"));

    expect(screen.getAllByText("KLAUS_030").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("RECEPTOR_V").length).toBeGreaterThanOrEqual(1);
  });

  it("muestra 3 KPIs simples, 3 filtros 1-tap y permite puntuar (1–5★) y alternar repetición en Historial", () => {
    render(<DateDiaryView />);

    fireEvent.click(screen.getByTestId("diary-tab-my-agenda"));

    // 3 KPIs simples
    expect(screen.getByText("Encuentros")).toBeInTheDocument();
    expect(screen.getByText("Promedio")).toBeInTheDocument();
    expect(screen.getAllByText("Repetiría").length).toBeGreaterThanOrEqual(1);

    // 3 filtros 1-tap
    expect(screen.getByRole("button", { name: /^Todos/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Top \(4–5★\)$/i })).toBeInTheDocument();

    // Puntuación interactiva 1–5 estrellas sobre una card
    const card2 = screen.getByTestId("diary-history-card-diary-02");
    const star5Btn = within(card2).getByRole("button", { name: /Puntuar 5 estrellas/i });
    fireEvent.click(star5Btn);
    expect(mockUpdateDiaryEntry).toHaveBeenCalledWith(
      "diary-02",
      expect.objectContaining({
        isUpcoming: false,
        satisfaction: expect.objectContaining({ overallScore: 5 }),
      })
    );

    // Botón ¿Repetir?
    const repeatYesBtn = within(card2).getByRole("button", { name: /^Sí$/i });
    fireEvent.click(repeatYesBtn);
    expect(mockUpdateDiaryEntry).toHaveBeenCalled();
  });

  it("mantiene las notas privadas colapsadas por defecto y permite expandirlas en Historial", () => {
    render(<DateDiaryView />);

    fireEvent.click(screen.getByTestId("diary-tab-my-agenda"));

    expect(screen.queryByText(/Muy buena conexión\./i)).toBeNull();

    const card2 = screen.getByTestId("diary-history-card-diary-02");
    const expandBtn = within(card2).getByRole("button", { name: /Ver nota privada/i });
    fireEvent.click(expandBtn);

    expect(within(card2).getByText(/Muy buena conexión\./i)).toBeInTheDocument();
  });

  it("debe navegar a /chat/[id] al presionar Chat en un encuentro próximo", () => {
    render(<DateDiaryView />);

    const chatBtns = screen.getAllByRole("button", { name: /^Chat$/i });
    fireEvent.click(chatBtns[0]);

    expect(mockSetActiveChatProfileId).toHaveBeenCalledWith("vessel-03");
    expect(mockPush).toHaveBeenCalledWith("/chat/vessel-03");
  });

  it("debe invocar openCreateDiaryModal al hacer clic en diary-schedule-btn", () => {
    mockPactsRecord = {};
    render(<DateDiaryView />);

    const docBtn = screen.getByTestId("diary-schedule-btn");
    fireEvent.click(docBtn);

    expect(mockOpenCreateDiaryModal).toHaveBeenCalledTimes(1);
  });

  it("deduplica encuentros próximos cuando ya existe un Pacto activo para ese vínculo", () => {
    mockPactsRecord = {
      "pact-vessel-03": {
        id: "pact-vessel-03",
        chatId: "vessel-03",
        partyA: { userId: "me", acceptedAt: Date.now() },
        partyB: { userId: "vessel-03", acceptedAt: Date.now() },
        timeWindow: { start: Date.now(), end: Date.now() + 3600000 },
        whenLabel: "Hoy 22:00",
        publicZone: "Palermo",
        hostLocation: { hostUserId: "vessel-03", addressPhase1: "Palermo", amenities: [], type: "their_place" },
        resonanceSnapshot: [],
        exitProtocol: "fast_encounter",
        status: "confirmed",
        safetyCheck: {},
        createdAt: Date.now(),
        updatedAt: Date.now(),
      },
    };

    render(<DateDiaryView />);

    // El encuentro con vessel-03 existe tanto en pacts como en mockEntries (diary-03),
    // pero debe mostrarse una sola vez (como Pacto activo) y el contador debe ser 1
    expect(screen.getByTestId("active-pacts-section")).toBeInTheDocument();
    expect(screen.getByText(/Palermo/i)).toBeInTheDocument();
    expect(screen.queryByText(/PIN:/i)).not.toBeInTheDocument();
    const upcomingTab = screen.getByTestId("diary-tab-schedule");
    expect(upcomingTab).toHaveTextContent("1");
    mockPactsRecord = {};
  });

  it("permite completar una cita manual en 1 tap ('Ya nos vimos') y pasa a Historial", () => {
    mockPactsRecord = {};
    render(<DateDiaryView />);

    fireEvent.click(screen.getByRole("button", { name: /Ya nos vimos/i }));

    expect(mockUpdateDiaryEntry).toHaveBeenCalledWith(
      "diary-03",
      expect.objectContaining({
        id: "diary-03",
        isUpcoming: false,
      })
    );
    expect(screen.getByTestId("diary-simple-history")).toBeInTheDocument();
  });

  it("permite completar un pacto confirmado en 1 tap ('Ya nos vimos') y pasa a Historial", () => {
    mockPactsRecord = {
      "pact-vessel-03": {
        id: "pact-vessel-03",
        chatId: "vessel-03",
        partyA: { userId: "me", acceptedAt: Date.now() },
        partyB: { userId: "vessel-03", acceptedAt: Date.now() },
        timeWindow: { start: Date.now(), end: Date.now() + 3600000 },
        whenLabel: "Hoy 22:00",
        publicZone: "Palermo",
        hostLocation: { hostUserId: "vessel-03", addressPhase1: "Palermo", amenities: [], type: "their_place" },
        resonanceSnapshot: [],
        exitProtocol: "fast_encounter",
        status: "confirmed",
        rendezvousPin: "9999",
        safetyCheck: {},
        createdAt: Date.now(),
        updatedAt: Date.now(),
      },
    };

    render(<DateDiaryView />);

    expect(screen.queryByText(/PIN:/i)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Ya nos vimos/i }));

    expect(mockCompletePact).toHaveBeenCalledWith(
      "pact-vessel-03",
      "Completado desde Agenda"
    );
    expect(screen.getByTestId("diary-simple-history")).toBeInTheDocument();
    mockPactsRecord = {};
  });
});
