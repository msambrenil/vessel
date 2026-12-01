import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { render, screen, fireEvent, within } from "@testing-library/react";
import { DarkroomChatModal } from "@/components/chat/DarkroomChatModal";
import { TRANSLATIONS } from "@/lib/i18n/translations";
import type { VesselProfile, ChatMessage } from "@/types/vessel";

const { mockAudioEngine, mockOpenPactSheet, mockRouterPush, mockTestState } = vi.hoisted(() => {
  const partner: VesselProfile = {
    id: "partner-99",
    codename: "NICO_MED",
    avatarUrl: "https://example.com/nico.jpg",
    galleryUrls: [],
    age: 31,
    showAge: true,
    role: "Versátil",
    bodyState: "open",
    mobility: "Tengo depto / lugar",
    exitProtocol: "fast_encounter",
    yoSoy: "Atlético",
    heightCm: 178,
    weightKg: 75,
    intensity: 2,
    distanceMeters: 300,
    statement: "Médico de guardia",
    kinks: ["besos", "masajes"],
    healthStatus: {
      prep: true,
      testedDate: "Septiembre 2026",
    },
    verification: {
      isVerified: true,
      badgeLabel: "Verificado",
    },
    isAntiGhost: true,
    respectScore: 99,
    privateVault: [],
    testimonials: [],
    coordinates: { lat: -34.58, lng: -58.42 },
  } as unknown as VesselProfile;

  return {
    mockOpenPactSheet: vi.fn(),
    mockRouterPush: vi.fn(),
    mockAudioEngine: {
      playPulse: vi.fn(),
      playSubBass: vi.fn(),
      playSignalSent: vi.fn(),
      playStateSwitch: vi.fn(),
      playVaultUnlock: vi.fn(),
      playError: vi.fn(),
    },
    mockTestState: {
      partner,
      hasMutual: true,
      messages: [] as ChatMessage[],
    },
  };
});

vi.mock("@/lib/navigation/router", () => ({
  useRouter: () => ({
    push: mockRouterPush,
    back: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
  usePathname: () => "/chat/partner-99",
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("@/lib/audio/SubBassAudioEngine", () => ({
  audioEngine: mockAudioEngine,
}));

vi.mock("@/context/VesselContext", () => {
  const mockCtx = () => ({
    myProfile: { codename: "TEST_USER", id: "user-me" },
    profiles: [mockTestState.partner],
    getProfileById: (id: string) => (id === mockTestState.partner.id ? mockTestState.partner : undefined),
    createFallbackProfile: (id: string) => ({ ...mockTestState.partner, id }),
    chatMessages: {
      "partner-99": mockTestState.messages,
    },
    markMessagesAsRead: vi.fn(),
    sendChatMessage: vi.fn(),
    sendVoiceMessage: vi.fn(),
    sendKindClosureMessage: vi.fn(),
    sendRendezvousPin: vi.fn(),
    activeRendezvous: null,
    cancelRendezvousPin: vi.fn(),
    sendSecureWaypoint: vi.fn(),
    unlockPhase2Waypoint: vi.fn(),
    cancelSecureWaypoint: vi.fn(),
    burnMessage: vi.fn(),
    revokeAlbumAccessInChat: vi.fn(),
    unrevokeAlbumAccessInChat: vi.fn(),
    validatedEncounters: {},
    validateEncounter: vi.fn(),
    openCreateDiaryModal: vi.fn(),
    getBoundaryForProfile: vi.fn().mockReturnValue(null),
    getChatRetentionForProfile: vi.fn().mockReturnValue("persistent"),
    getProfileDossier: vi.fn().mockReturnValue(null),
    toggleChatRetention: vi.fn(),
    clearChatHistory: vi.fn(),
    openEnRouteModal: vi.fn(),
    openSafetyBeaconModal: vi.fn(),
    safetyBeacon: null,
    userAlbums: [],
    registerAlbumSharedWith: vi.fn(),
    t: TRANSLATIONS.es,
    language: "es" as const,
    formatDist: (m: number) => `${m}m`,
    setSelectedProfile: vi.fn(),
    archivePhotosToDossier: vi.fn(),
    openLoverDossierModal: vi.fn(),
    updateEncounterTicketStatus: vi.fn(),
    confirmH2Ticket: vi.fn(),
    hasMutualPulse: (id: string) => (id === "partner-99" ? mockTestState.hasMutual : false),
    openPactSheet: mockOpenPactSheet,
    getPactByChatId: vi.fn().mockReturnValue(undefined),
    openSparkModal: vi.fn(),
  });
  return {
    useVessel: mockCtx,
    useAuth: mockCtx,
    useSettings: mockCtx,
    useRadarMatrix: mockCtx,
    useRadarMatrixOptional: mockCtx,
    useChat: mockCtx,
    useLogistics: mockCtx,
    useLogisticsOptional: mockCtx,
    useDiary: mockCtx,
    useSafety: mockCtx,
    usePact: mockCtx,
    useCircle: () => ({
      circleProfiles: [],
      feedbacks: [],
      morningModalPact: null,
      isMorningModalOpen: false,
      openMorningModal: vi.fn(),
      closeMorningModal: vi.fn(),
      submitFeedback: vi.fn(),
      hasFeedbackForPact: vi.fn().mockReturnValue(false),
    }),
    useCircleOptional: () => null,
    useResonance: () => ({
      openSparkModal: vi.fn(),
      closeSparkModal: vi.fn(),
      isSparkModalOpen: false,
      sparkChatId: null,
    }),
  };
});


describe("DarkroomChatModal — Flujo Limpio Zero-Modal (Ola 2)", () => {
  const onClose = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    mockTestState.hasMutual = true;
    mockTestState.messages = [];
  });

  it("omite el banner duplicado pinned-preflight-banner y abre el Pacto desde 'Coordinar' en el header", () => {
    render(<DarkroomChatModal profileId="partner-99" onClose={onClose} />);

    expect(screen.queryByTestId("pinned-preflight-banner")).toBeNull();

    const adjustBtn = screen.getByRole("button", { name: /Coordinar cita segura/i });
    expect(adjustBtn).toBeInTheDocument();
    fireEvent.click(adjustBtn);

    expect(mockAudioEngine.playPulse).toHaveBeenCalled();
    expect(mockRouterPush).toHaveBeenCalledWith("/chat/partner-99/pact");
  });

  it("muestra las respuestas rápidas cuando el hilo está vacío y las oculta cuando ya hay mensajes", () => {
    const { rerender } = render(<DarkroomChatModal profileId="partner-99" onClose={onClose} />);

    expect(screen.getByText(/Salida con onda \(\+5\)/i)).toBeInTheDocument();

    mockTestState.messages = [
      {
        id: "msg-1",
        senderId: "me",
        text: "Buenas, todo bien?",
        timestamp: "14:30",
        isRead: true,
      },
    ];

    rerender(<DarkroomChatModal profileId="partner-99" onClose={onClose} />);
    expect(screen.queryByText(/Salida con onda \(\+5\)/i)).toBeNull();
  });

  it("abre el Detalle de Perfil completo al hacer click en el botón 'Ver Perfil' de la cabecera", () => {
    render(<DarkroomChatModal profileId="partner-99" onClose={onClose} />);

    const profileBtn = screen.getByRole("button", { name: "Ver Perfil" });
    expect(profileBtn).toBeInTheDocument();
    fireEvent.click(profileBtn);

    // ProfileDetailModal debe abrirse mostrando la región del perfil
    expect(
      screen.getByRole("region", { name: /Detalle del perfil de/i })
    ).toBeInTheDocument();
  });

  it("renderiza la pastilla compacta inline para álbumes revocados", () => {
    mockTestState.messages = [
      {
        id: "msg-revoked-album-1",
        senderId: "me",
        text: "",
        timestamp: "14:35",
        isRead: true,
        mediaAttachment: {
          mediaType: "photo",
          mode: "permanent",
          url: "https://example.com/thumb.jpg",
          sharedAlbumId: "album-1",
          albumTitle: "PRIVADO HOT",
          albumPrivacy: "private",
          albumPhotoCount: 5,
          isRevoked: true,
        },
      },
    ];

    render(<DarkroomChatModal profileId="partner-99" onClose={onClose} />);

    // Verifica que se muestre el aviso compacto y la acción de re-compartir
    expect(screen.getByText(/Dejaste de compartir tu álbum acá/i)).toBeInTheDocument();
    expect(screen.getByText(/Compartir de nuevo/i)).toBeInTheDocument();
  });

  it("mantiene el header y footer inmutables (shrink-0) con el stream confinado (min-h-0 flex-1 overflow-y-auto) incluso con 35+ mensajes", () => {
    mockTestState.messages = Array.from({ length: 36 }, (_, idx) => ({
      id: `msg-bulk-${idx}`,
      senderId: idx % 2 === 0 ? "me" : "partner-99",
      text: `Mensaje de prueba #${idx + 1} para verificar confinamiento del scroll en /chat/[id]`,
      timestamp: "23:15",
      isRead: true,
    }));

    render(<DarkroomChatModal profileId="partner-99" onClose={onClose} />);

    const header = screen.getByTestId("chat-sticky-header");
    const scroller = screen.getByTestId("chat-message-stream-scroller");
    const footer = screen.getByTestId("chat-sticky-footer");

    expect(header.className).toContain("shrink-0");
    expect(scroller.className).toContain("flex-1");
    expect(scroller.className).toContain("min-h-0");
    expect(scroller.className).toContain("overflow-y-auto");
    expect(footer.className).toContain("sticky");
    expect(footer.className).toContain("bottom-0");
    expect(footer.className).toContain("shrink-0");
    expect(footer.className).toContain("satin-surface-card");
    expect(footer.className).toContain("liquid-glass-sticky-bar");
  });

  it("mantiene solo el botón 'Coordinar' en el header sin duplicar el botón '+' en el compositor", () => {
    render(<DarkroomChatModal profileId="partner-99" onClose={onClose} />);

    expect(
      screen.getByRole("button", { name: /Coordinar cita segura/i })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Herramientas de encuentro y seguridad/i })
    ).not.toBeInTheDocument();
  });

  it("permite abrir la hoja de Nota privada desde el header del chat", () => {
    render(<DarkroomChatModal profileId="partner-99" onClose={onClose} />);

    const noteBtn = screen.getByTestId("chat-header-private-note-btn");
    expect(noteBtn).toBeInTheDocument();

    fireEvent.click(noteBtn);
    expect(screen.getByTestId("quick-private-note-sheet")).toBeInTheDocument();
  });

  it("cierra el chat en desktop al pulsar chat-desktop-close-btn y al presionar Escape", () => {
    render(<DarkroomChatModal profileId="partner-99" onClose={onClose} />);

    const desktopCloseBtn = screen.getByTestId("chat-desktop-close-btn");
    fireEvent.click(desktopCloseBtn);
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
