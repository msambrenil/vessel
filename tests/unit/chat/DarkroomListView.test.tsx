import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { DarkroomListView } from "@/components/chat/DarkroomListView";
import { TRANSLATIONS } from "@/lib/i18n/translations";
import type { VesselProfile } from "@/types/vessel";

const { mockAudioEngine, mockVesselState } = vi.hoisted(() => {
  const profile1: VesselProfile = {
    id: "profile-1",
    codename: "MATEO_PALERMO",
    avatarUrl: "https://example.com/mateo.jpg",
    age: 24,
    showAge: true,
    role: "versatile",
    bodyState: "open",
    mobility: "has_place",
    distanceMeters: 350,
  } as unknown as VesselProfile;

  const profile2: VesselProfile = {
    id: "profile-2",
    codename: "FACU_RECOLETA",
    avatarUrl: null,
    age: 29,
    showAge: true,
    role: "active",
    bodyState: "occupied",
    distanceMeters: 800,
  } as unknown as VesselProfile;

  return {
    mockAudioEngine: {
      playPulse: vi.fn(),
      playSubBass: vi.fn(),
    },
    mockVesselState: {
      currentUserUid: "user-me",
      myProfile: { id: "user-me", codename: "TEST_ME" } as unknown as VesselProfile,
      myBodyState: "open",
      profiles: [profile1, profile2],
      knownProfiles: { "profile-1": profile1, "profile-2": profile2 },
      chatMessages: {
        "profile-1": [
          {
            id: "m-1",
            senderId: "profile-1",
            text: "¿Qué hacés hoy?",
            timestamp: "14:30",
            isRead: false,
          },
        ],
        "profile-2": [],
      },
      transmissions: { "profile-1": 1 },
      receivedPulses: [],
      unreadPulsesCount: 0,
      hasMutualPulse: vi.fn((id: string) => id === "profile-1"),
      diaryEntries: [],
      getProfileDossier: vi.fn(() => null),
      setSelectedProfile: vi.fn(),
      setActiveView: vi.fn(),
      getProfileById: vi.fn((id: string) => (id === "profile-1" ? profile1 : profile2)),
      circleMembers: [],
      isCircleMember: vi.fn(() => false),
      pacts: {},
    },
  };
});

vi.mock("@/lib/audio/SubBassAudioEngine", () => ({
  audioEngine: mockAudioEngine,
}));

vi.mock("@/context/VesselContext", () => {
  const getMockState = () => ({
    ...mockVesselState,
    language: "es" as const,
    t: TRANSLATIONS.es,
  });

  return {
    useVessel: getMockState,
    useSettings: getMockState,
    useAuth: getMockState,
    useSafety: getMockState,
    useRadarMatrix: getMockState,
    useChat: getMockState,
    useLogistics: getMockState,
    useLogisticsOptional: () => null,
    useDiary: getMockState,
    usePact: getMockState,
    useGroups: () => ({
      myGroups: [],
      discoverableGroups: [],
      unreadGroupsCount: 0,
      isGroupMember: vi.fn(() => false),
      isGroupMuted: vi.fn(() => false),
      isGroupUnread: vi.fn(() => false),
      joinGroup: vi.fn(),
    }),
    useGroupsOptional: () => ({
      myGroups: [],
      discoverableGroups: [],
      unreadGroupsCount: 0,
      isGroupMember: vi.fn(() => false),
      isGroupMuted: vi.fn(() => false),
      isGroupUnread: vi.fn(() => false),
      joinGroup: vi.fn(),
    }),
    createFallbackProfile: (id: string) => ({ id, codename: id } as any),
  };
});

vi.mock("@/context/domains/GroupsContext", () => {
  const groupsState = {
    myGroups: [],
    discoverableGroups: [],
    unreadGroupsCount: 0,
    isGroupMember: vi.fn(() => false),
    isGroupMuted: vi.fn(() => false),
    isGroupUnread: vi.fn(() => false),
    joinGroup: vi.fn(),
  };
  return {
    useGroups: () => groupsState,
    useGroupsOptional: () => groupsState,
  };
});

describe("DarkroomListView — Bandeja de Conversaciones (Refactor & Estandarización)", () => {
  const onOpenChat = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renderiza el selector segmentado con Chats y Grupos sin pestaña Toques", () => {
    render(<DarkroomListView onOpenChat={onOpenChat} />);
    
    // SegmentedTabGroup renders role="tablist" con Chats y Grupos
    expect(screen.getByRole("tablist")).toBeInTheDocument();
    expect(screen.getByText("Chats")).toBeInTheDocument();
    expect(screen.getByText("Grupos")).toBeInTheDocument();
    expect(screen.queryByRole("tab", { name: /Toques/i })).toBeNull();
  });

  it("renderiza la lista de conversaciones sin anidar botones interactivos", () => {
    render(<DarkroomListView onOpenChat={onOpenChat} />);

    // Mateo codename should be visible
    expect(screen.getByText("MATEO_PALERMO")).toBeInTheDocument();

    // Clicking avatar triggers setSelectedProfile without triggering onOpenChat
    const avatar = screen.getByLabelText(/Ver perfil de MATEO_PALERMO/i);
    fireEvent.click(avatar);
    expect(mockVesselState.setSelectedProfile).toHaveBeenCalledWith(
      expect.objectContaining({ id: "profile-1" })
    );
    expect(onOpenChat).not.toHaveBeenCalled();

    // Clicking conversation body opens the chat
    const chatTrigger = screen.getByRole("button", {
      name: /Abrir chat con MATEO_PALERMO/i,
    });
    fireEvent.click(chatTrigger);
    expect(onOpenChat).toHaveBeenCalledWith("profile-1");
  });

  it("filtra por no leídos cuando se selecciona la pestaña No leídos", () => {
    render(<DarkroomListView onOpenChat={onOpenChat} />);

    const unreadTab = screen.getByText("No leídos");
    fireEvent.click(unreadTab);

    // Mateo has unread message so it stays visible
    expect(screen.getByText("MATEO_PALERMO")).toBeInTheDocument();
  });

  it("permite buscar conversaciones por codename o mensaje y limpiar búsqueda desde el EmptyState", () => {
    render(<DarkroomListView onOpenChat={onOpenChat} />);

    const searchInput = screen.getByTestId("chat-search-input");
    fireEvent.change(searchInput, { target: { value: "mateo" } });
    expect(screen.getByText("MATEO_PALERMO")).toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: "inexistente-xyz" } });
    expect(screen.queryByText("MATEO_PALERMO")).not.toBeInTheDocument();
    expect(screen.getByText("Sin coincidencias en tus chats")).toBeInTheDocument();

    const clearBtn = screen.getByRole("button", { name: /Ver todos los chats/i });
    fireEvent.click(clearBtn);
    expect(screen.getByText("MATEO_PALERMO")).toBeInTheDocument();
  });

  it("sincroniza la vista activa a Grupos cuando initialSection cambia de chats a groups", () => {
    const { rerender } = render(
      <DarkroomListView onOpenChat={onOpenChat} initialSection="chats" />
    );

    expect(screen.getByText("MATEO_PALERMO")).toBeInTheDocument();

    rerender(<DarkroomListView onOpenChat={onOpenChat} initialSection="groups" />);

    const groupsTab = screen.getByRole("tab", { name: /Grupos/i });
    expect(groupsTab).toHaveAttribute("aria-selected", "true");
  });

  it("muestra solo foto, nombre y último mensaje por fila sin badges de Onda, Depto ni 24h", () => {
    render(<DarkroomListView onOpenChat={onOpenChat} />);

    expect(screen.getByText("MATEO_PALERMO")).toBeInTheDocument();
    expect(screen.getByText("¿Qué hacés hoy?")).toBeInTheDocument();
    expect(screen.queryByText("Onda")).toBeNull();
    expect(screen.queryByText("Depto")).toBeNull();
    expect(screen.queryByText("24h")).toBeNull();
    expect(screen.queryByText("Ya")).toBeNull();
  });

  it("muestra conversaciones entrantes reales aunque el remitente no esté en el radar ni en knownProfiles y ordena por createdAt", () => {
    const prevMessages = mockVesselState.chatMessages;
    const prevKnown = mockVesselState.knownProfiles;
    const prevProfiles = mockVesselState.profiles;
    const prevGetProfileById = mockVesselState.getProfileById;
    const prevTransmissions = mockVesselState.transmissions;
    const prevHasMutualPulse = mockVesselState.hasMutualPulse;

    const oldPartner = {
      id: "uid-old-partner",
      codename: "SANTI_CENTRO",
      avatarUrl: "",
      bodyState: "open",
    } as unknown as VesselProfile;

    const missingRadarPartner = {
      id: "uid-off-radar-99",
      codename: "USUARIO_UID-OF",
      avatarUrl: "https://images.unsplash.com/photo-1509114397022-ed747cca3f65?w=800&auto=format&fit=crop&q=80",
      bodyState: "dormant",
    } as unknown as VesselProfile;

    mockVesselState.profiles = [oldPartner];
    mockVesselState.knownProfiles = { [oldPartner.id]: oldPartner } as unknown as typeof prevKnown;
    mockVesselState.transmissions = {} as typeof prevTransmissions;
    mockVesselState.hasMutualPulse = vi.fn(() => false) as unknown as typeof prevHasMutualPulse;
    mockVesselState.getProfileById = vi.fn((id: string) =>
      id === oldPartner.id ? oldPartner : missingRadarPartner
    );
    mockVesselState.chatMessages = {
      [oldPartner.id]: [
        {
          id: "m-old",
          senderId: "me",
          text: "Mensaje viejo",
          timestamp: "10:15",
          createdAt: "2026-12-01T10:15:00.000Z",
          isRead: true,
        },
      ],
      [missingRadarPartner.id]: [
        {
          id: "m-new",
          senderId: "me",
          text: "Hola desde otra app",
          timestamp: "15:40",
          createdAt: "2026-12-02T15:40:00.000Z",
          isRead: true,
        },
      ],
    } as any;

    try {
      render(<DarkroomListView onOpenChat={onOpenChat} />);
      expect(screen.getByText("USUARIO_UID-OF")).toBeInTheDocument();
      expect(screen.getByText("Hola desde otra app")).toBeInTheDocument();
      const buttons = screen.getAllByRole("button", { name: /Abrir chat con /i });
      expect(buttons[0]).toHaveAccessibleName(/Abrir chat con USUARIO_UID-OF/i);
      expect(buttons[1]).toHaveAccessibleName(/Abrir chat con SANTI_CENTRO/i);
    } finally {
      mockVesselState.chatMessages = prevMessages;
      mockVesselState.knownProfiles = prevKnown;
      mockVesselState.profiles = prevProfiles;
      mockVesselState.getProfileById = prevGetProfileById;
      mockVesselState.transmissions = prevTransmissions;
      mockVesselState.hasMutualPulse = prevHasMutualPulse;
    }
  });

  it("ordena estrictamente por fecha más nueva primero aunque un chat más viejo tenga mensajes no leídos", () => {
    const prevMessages = mockVesselState.chatMessages;
    const prevKnown = mockVesselState.knownProfiles;
    const prevProfiles = mockVesselState.profiles;
    const prevGetProfileById = mockVesselState.getProfileById;
    const prevTransmissions = mockVesselState.transmissions;
    const prevHasMutualPulse = mockVesselState.hasMutualPulse;

    const olderUnreadPartner = {
      id: "uid-unread-older",
      codename: "VIEJO_SIN_LEER",
      avatarUrl: "",
      bodyState: "open",
    } as unknown as VesselProfile;

    const newerReadPartner = {
      id: "uid-read-newer",
      codename: "NUEVO_LEIDO",
      avatarUrl: "",
      bodyState: "open",
    } as unknown as VesselProfile;

    mockVesselState.profiles = [olderUnreadPartner, newerReadPartner];
    mockVesselState.knownProfiles = {
      [olderUnreadPartner.id]: olderUnreadPartner,
      [newerReadPartner.id]: newerReadPartner,
    } as unknown as typeof prevKnown;
    mockVesselState.transmissions = {} as typeof prevTransmissions;
    mockVesselState.hasMutualPulse = vi.fn(() => false) as unknown as typeof prevHasMutualPulse;
    mockVesselState.getProfileById = vi.fn((id: string) =>
      id === olderUnreadPartner.id ? olderUnreadPartner : newerReadPartner
    );
    mockVesselState.chatMessages = {
      [olderUnreadPartner.id]: [
        {
          id: "m-unread-old",
          senderId: olderUnreadPartner.id,
          text: "Mensaje de ayer sin leer",
          timestamp: "10:15",
          createdAt: "2026-12-01T10:15:00.000Z",
          isRead: false,
        },
      ],
      [newerReadPartner.id]: [
        {
          id: "m-read-new",
          senderId: "me",
          text: "Mensaje de recién leído",
          timestamp: "15:40",
          createdAt: "2026-12-02T15:40:00.000Z",
          isRead: true,
        },
      ],
    } as any;

    try {
      render(<DarkroomListView onOpenChat={onOpenChat} />);
      const buttons = screen.getAllByRole("button", { name: /Abrir chat con /i });
      expect(buttons[0]).toHaveAccessibleName(/Abrir chat con NUEVO_LEIDO/i);
      expect(buttons[1]).toHaveAccessibleName(/Abrir chat con VIEJO_SIN_LEER/i);
    } finally {
      mockVesselState.chatMessages = prevMessages;
      mockVesselState.knownProfiles = prevKnown;
      mockVesselState.profiles = prevProfiles;
      mockVesselState.getProfileById = prevGetProfileById;
      mockVesselState.transmissions = prevTransmissions;
      mockVesselState.hasMutualPulse = prevHasMutualPulse;
    }
  });

  it("conserva el chat y todos sus mensajes cuando el usuario ya expiró del radar (>1h)", () => {
    const prevMessages = mockVesselState.chatMessages;
    const prevKnown = mockVesselState.knownProfiles;
    const prevProfiles = mockVesselState.profiles;
    const prevGetProfileById = mockVesselState.getProfileById;
    const prevTransmissions = mockVesselState.transmissions;
    const prevHasMutualPulse = mockVesselState.hasMutualPulse;

    const expiredRadarPartner = {
      id: "uid-expired-radar",
      codename: "EXPIRADO_RADAR",
      avatarUrl: "",
      bodyState: "dormant",
      lastActiveAt: Date.now() - 2 * 60 * 60 * 1000,
      presenceExpiresAt: Date.now() - 60 * 60 * 1000,
    } as unknown as VesselProfile;

    // Ya no está en `profiles` (el radar activo), solo quedó en `knownProfiles`
    mockVesselState.profiles = [];
    mockVesselState.knownProfiles = {
      [expiredRadarPartner.id]: expiredRadarPartner,
    } as unknown as typeof prevKnown;
    mockVesselState.transmissions = {} as typeof prevTransmissions;
    mockVesselState.hasMutualPulse = vi.fn(() => false) as unknown as typeof prevHasMutualPulse;
    mockVesselState.getProfileById = vi.fn(() => expiredRadarPartner);
    mockVesselState.chatMessages = {
      [expiredRadarPartner.id]: [
        {
          id: "m-exp-1",
          senderId: expiredRadarPartner.id,
          text: "Primer mensaje guardado",
          timestamp: "12:00",
          createdAt: "2026-12-01T12:00:00.000Z",
          isRead: true,
        },
        {
          id: "m-exp-2",
          senderId: "me",
          text: "Seguimos hablando por acá",
          timestamp: "12:05",
          createdAt: "2026-12-02T12:05:00.000Z",
          isRead: true,
        },
      ],
    } as any;

    try {
      render(<DarkroomListView onOpenChat={onOpenChat} />);
      expect(screen.getByText("EXPIRADO_RADAR")).toBeInTheDocument();
      expect(screen.getByText("Seguimos hablando por acá")).toBeInTheDocument();
    } finally {
      mockVesselState.chatMessages = prevMessages;
      mockVesselState.knownProfiles = prevKnown;
      mockVesselState.profiles = prevProfiles;
      mockVesselState.getProfileById = prevGetProfileById;
      mockVesselState.transmissions = prevTransmissions;
      mockVesselState.hasMutualPulse = prevHasMutualPulse;
    }
  });
});
