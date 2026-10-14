import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { DarkroomListView } from "@/components/chat/DarkroomListView";
import { PulsesHorizontalRail } from "@/components/chat/PulsesHorizontalRail";
import { PactsAndAgendaView } from "@/components/chat/PactsAndAgendaView";
import { TRANSLATIONS } from "@/lib/i18n/translations";
import type { VesselProfile, EncounterPact, DiaryEntry } from "@/types/vessel";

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

  const samplePact: EncounterPact = {
    id: "pact-1",
    chatId: "chat-1",
    partyA: {
      userId: "me",
      acceptedAt: Date.now(),
    },
    partyB: {
      userId: "profile-1",
      acceptedAt: Date.now(),
    },
    timeWindow: {
      start: Date.now(),
      end: Date.now() + 3600000,
    },
    hostLocation: {
      hostUserId: "profile-1",
      amenities: ["Wi-Fi", "Ducha"],
      type: "private_apartment",
      addressPhase1: "Palermo Soho",
    },
    resonanceSnapshot: ["chill_talk"],
    exitProtocol: "fast_encounter",
    status: "in_progress",
    safetyCheck: {},
    rendezvousPin: "9482",
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };

  const sampleDiaryEntry: DiaryEntry = {
    id: "diary-1",
    person: {
      profileId: "profile-2",
      codename: "FACU_RECOLETA",
    },
    date: "2026-10-11",
    time: "22:00",
    isUpcoming: true,
    location: {
      name: "Darkroom Club",
      category: "club_darkroom",
    },
    encounterType: "darkroom_session",
    privateNotes: "",
    tags: ["Puntual"],
    createdAt: "2026-10-11T10:00:00Z",
    updatedAt: "2026-10-11T10:00:00Z",
  };

  return {
    mockAudioEngine: {
      playPulse: vi.fn(),
      playSubBass: vi.fn(),
    },
    mockVesselState: {
      profiles: [profile1, profile2],
      knownProfiles: { "profile-1": profile1, "profile-2": profile2 },
      chatMessages: {
        "profile-1": [
          {
            id: "m-1",
            senderId: "profile-1",
            text: "¿Nos vemos?",
            timestamp: "14:30",
            isRead: false,
          },
        ],
        "profile-2": [],
      },
      transmissions: { "profile-1": 1 },
      receivedPulses: [
        {
          id: "pulse-1",
          fromProfileId: "profile-1",
          fromCodename: "MATEO_PALERMO",
          timestamp: "2026-10-11T14:00:00Z",
          isRead: false,
        },
      ],
      unreadPulsesCount: 1,
      returnPulse: vi.fn(),
      hasMutualPulse: vi.fn((id: string) => id === "profile-1"),
      diaryEntries: [sampleDiaryEntry],
      doxyPepTrackers: [],
      addDoxyPepTracker: vi.fn(),
      openCreateDiaryModal: vi.fn(),
      activeRendezvous: null,
      activePact: samplePact,
      pacts: { "pact-1": samplePact },
      openPactSheet: vi.fn(),
      completePact: vi.fn(),
      getProfileDossier: vi.fn(() => null),
      setSelectedProfile: vi.fn(),
      setActiveView: vi.fn(),
      getProfileById: vi.fn((id: string) => (id === "profile-1" ? profile1 : profile2)),
      circleMembers: [],
      isCircleMember: vi.fn(() => false),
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
    useDiary: getMockState,
    useCircle: getMockState,
    usePact: getMockState,
    createFallbackProfile: (id: string) => ({ id, codename: id }),
  };
});

describe("Paso 4 · Unificación de Hilos (Carril de Toques & Pactos y Citas)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("PulsesHorizontalRail", () => {
    it("renderiza toques entrantes con badge de nuevos y botón de responder", () => {
      const onOpenChat = vi.fn();
      const onReturnPulse = vi.fn();
      const onSelectProfile = vi.fn();

      render(
        <PulsesHorizontalRail
          pulses={[
            {
              id: "p-1",
              fromProfileId: "profile-1",
              fromCodename: "MATEO_PALERMO",
              timestamp: "2026-10-11T14:00:00Z",
              isRead: false,
              profile: mockVesselState.knownProfiles["profile-1"],
            },
          ]}
          unreadCount={1}
          onOpenChat={onOpenChat}
          onReturnPulse={onReturnPulse}
          onSelectProfile={onSelectProfile}
          hasMutualPulse={() => false}
          language="es"
        />
      );

      expect(screen.getByText("Toques Entrantes")).toBeInTheDocument();
      expect(screen.getByText("1 NUEVOS")).toBeInTheDocument();
      expect(screen.getByText("MATEO_PALERMO")).toBeInTheDocument();

      // Clic en Responder toque (cuando no es mutual)
      const respondBtn = screen.getByRole("button", { name: /Responder toque a MATEO_PALERMO/i });
      fireEvent.click(respondBtn);
      expect(onReturnPulse).toHaveBeenCalledWith("profile-1");
      expect(mockAudioEngine.playSubBass).toHaveBeenCalled();

      // Clic en Chat
      const chatBtn = screen.getByRole("button", { name: /Abrir chat con MATEO_PALERMO/i });
      fireEvent.click(chatBtn);
      expect(onOpenChat).toHaveBeenCalledWith("profile-1");
    });
  });

  describe("PactsAndAgendaView", () => {
    it("renderiza la tarjeta del pacto activo con su PIN bilateral de 4 dígitos", () => {
      const onOpenChat = vi.fn();
      render(<PactsAndAgendaView onOpenChat={onOpenChat} />);

      expect(screen.getByText("Pacto Táctico Activo")).toBeInTheDocument();
      expect(screen.getByText("9482")).toBeInTheDocument();
      expect(screen.getByText("PIN TÁCTICO")).toBeInTheDocument();
      expect(screen.getByText("MATEO_PALERMO")).toBeInTheDocument();
      expect(screen.getByText("Palermo Soho")).toBeInTheDocument();
    });

    it("renderiza citas programadas de agenda con acceso directo a chat", () => {
      const onOpenChat = vi.fn();
      render(<PactsAndAgendaView onOpenChat={onOpenChat} />);

      expect(screen.getByText("Próximas Citas & Planes")).toBeInTheDocument();
      expect(screen.getByText("FACU_RECOLETA")).toBeInTheDocument();
      expect(screen.getByText("22:00 hs")).toBeInTheDocument();
      expect(screen.getByText("• Darkroom Club")).toBeInTheDocument();

      const chatBtn = screen.getByRole("button", { name: /Abrir chat con FACU_RECOLETA/i });
      fireEvent.click(chatBtn);
      expect(onOpenChat).toHaveBeenCalledWith("profile-2");
    });

    it("renderiza botiquín Doxy-PEP con opción de iniciar protocolo", () => {
      const onOpenChat = vi.fn();
      render(<PactsAndAgendaView onOpenChat={onOpenChat} />);

      expect(screen.getByText("Botiquín Preventivo Doxy-PEP")).toBeInTheDocument();
      expect(screen.getByText("Cuidado cómplice & Reducción de Daños")).toBeInTheDocument();

      const startBtn = screen.getByRole("button", { name: /Nuevo seguimiento/i });
      fireEvent.click(startBtn);

      expect(screen.getByPlaceholderText(/Codename del encuentro/i)).toBeInTheDocument();
      const input = screen.getByPlaceholderText(/Codename del encuentro/i);
      fireEvent.change(input, { target: { value: "SANTIAGO" } });

      const confirmBtn = screen.getByRole("button", { name: /Iniciar/i });
      fireEvent.click(confirmBtn);

      expect(mockVesselState.addDoxyPepTracker).toHaveBeenCalledWith(
        expect.objectContaining({
          partnerCodename: "SANTIAGO",
        })
      );
    });
  });

  describe("DarkroomListView — Integración Hilos Canónica", () => {
    it("muestra el carril de toques y la pestaña 'Pactos & Citas ⚡'", () => {
      const onOpenChat = vi.fn();
      render(<DarkroomListView onOpenChat={onOpenChat} />);

      // Carril de toques visible arriba
      expect(screen.getByText("Toques Entrantes")).toBeInTheDocument();

      // Pestaña 'Agenda Privada' en SegmentedTabGroup
      const pactsTab = screen.getByRole("tab", { name: /Agenda Privada/i });
      expect(pactsTab).toBeInTheDocument();

      // Cambiar a la pestaña Agenda Privada
      fireEvent.click(pactsTab);

      // Ahora debe mostrar la vista PactsAndAgendaView con el PIN bilateral
      expect(screen.getByText("Pacto Táctico Activo")).toBeInTheDocument();
      expect(screen.getByText("9482")).toBeInTheDocument();
      expect(screen.getByText("Botiquín Preventivo Doxy-PEP")).toBeInTheDocument();
    });
  });
});
