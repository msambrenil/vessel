import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";

import {
  calculateThreadStatus,
  resolveMorningReflection,
  addMemberToCircle,
  removeMemberFromCircle,
  identifyExpiredThreads,
  isMorningReflectionEligible,
  EPHEMERAL_THREAD_TTL_MS,
} from "@/lib/circle/threadLifecycleService";
import { CircleMember, EncounterPact, ChatMessage } from "@/types/vessel";
import { PermanentCircleView } from "@/components/chat/PermanentCircleView";
import { MorningReflectionModal } from "@/components/chat/MorningReflectionModal";

// Mock de audio engine para pruebas
vi.mock("@/lib/audio/SubBassAudioEngine", () => ({
  audioEngine: {
    playSubBass: vi.fn(),
    triggerTacticalPulse: vi.fn(),
  },
}));

// Mock de CircleContext y AuthContext para pruebas de UI
const mockCircleState: {
  circleMembers: CircleMember[];
  removeFromCircle: any;
  isMorningModalOpen: boolean;
  activeReflectionPact: EncounterPact | null;
  closeMorningModal: any;
  submitReflection: any;
} = {
  circleMembers: [],
  removeFromCircle: vi.fn(),
  isMorningModalOpen: false,
  activeReflectionPact: null,
  closeMorningModal: vi.fn(),
  submitReflection: vi.fn().mockResolvedValue("matched"),
};

const mockRadarMatrixState = {
  getProfileById: vi.fn().mockReturnValue({ id: "partner_99", codename: "RAMIRO" }),
};

vi.mock("@/context/VesselContext", () => ({
  useCircle: () => mockCircleState,
  useAuth: () => ({ currentUserUid: "my_user_id" }),
  useRadarMatrix: () => mockRadarMatrixState,
}));

function createMockPact(overrides?: Partial<EncounterPact>): EncounterPact {
  return {
    id: "pact_1",
    chatId: "chat_1",
    partyA: { userId: "me", acceptedAt: Date.now() },
    partyB: { userId: "user_pact", acceptedAt: Date.now() },
    timeWindow: { start: Date.now(), end: Date.now() + 3600000 },
    hostLocation: { hostUserId: "me", amenities: ["shower"], type: "neutral" },
    resonanceSnapshot: ["kink_1"],
    exitProtocol: "fast_encounter",
    status: "accepted",
    safetyCheck: {},
    createdAt: Date.now(),
    updatedAt: Date.now(),
    ...overrides,
  };
}

describe("Phase 6: Hilos Efímeros y Círculos Permanentes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("threadLifecycleService — Lógica Pura de Caducidad y Revelación", () => {
    it("debe calcular que un hilo sin pacto dentro de las 24hs no ha caducado", () => {
      const now = 1700000000000;
      const recentTimestamp = new Date(now - 2 * 60 * 60 * 1000).toISOString(); // hace 2 horas
      const messages: ChatMessage[] = [
        {
          id: "m1",
          senderId: "p1",
          text: "Hola",
          timestamp: recentTimestamp,
          isRead: true,
        },
      ];

      const status = calculateThreadStatus("p1", messages, {
        hasPact: false,
        isCircleMember: false,
        now,
      });

      expect(status.isExpired).toBe(false);
      expect(status.hoursRemaining).toBe(22);
    });

    it("debe marcar como caducado un hilo sin pacto si pasaron más de 24hs", () => {
      const now = 1700000000000;
      const oldTimestamp = new Date(now - 25 * 60 * 60 * 1000).toISOString(); // hace 25 horas
      const messages: ChatMessage[] = [
        {
          id: "m1",
          senderId: "p1",
          text: "Ayer charlamos",
          timestamp: oldTimestamp,
          isRead: true,
        },
      ];

      const status = calculateThreadStatus("p1", messages, {
        hasPact: false,
        isCircleMember: false,
        now,
      });

      expect(status.isExpired).toBe(true);
      expect(status.hoursRemaining).toBe(0);
    });

    it("un hilo protegido por pacto o miembro del Círculo nunca caduca", () => {
      const now = 1700000000000;
      const oldTimestamp = new Date(now - 48 * 60 * 60 * 1000).toISOString();
      const messages: ChatMessage[] = [
        {
          id: "m1",
          senderId: "p1",
          text: "Pacto acordado",
          timestamp: oldTimestamp,
          isRead: true,
        },
      ];

      const statusPact = calculateThreadStatus("p1", messages, {
        hasPact: true,
        now,
      });
      expect(statusPact.isExpired).toBe(false);
      expect(statusPact.hoursRemaining).toBe(Infinity);

      const statusCircle = calculateThreadStatus("p1", messages, {
        isCircleMember: true,
        now,
      });
      expect(statusCircle.isExpired).toBe(false);
      expect(statusCircle.hoursRemaining).toBe(Infinity);
    });

    it("resolveMorningReflection: ambos eligen 'repeat' -> coincidencia en repeat", () => {
      const res = resolveMorningReflection("repeat", "repeat");
      expect(res.matched).toBe(true);
      expect(res.category).toBe("repeat");
      expect(res.silentPurge).toBe(false);
    });

    it("resolveMorningReflection: ambos eligen 'friendship' -> coincidencia en amistad", () => {
      const res = resolveMorningReflection("friendship", "friendship");
      expect(res.matched).toBe(true);
      expect(res.category).toBe("friendship");
      expect(res.silentPurge).toBe(false);
    });

    it("resolveMorningReflection: uno elige 'repeat' y otro 'friendship' -> coincidencia en amistad", () => {
      const res = resolveMorningReflection("repeat", "friendship");
      expect(res.matched).toBe(true);
      expect(res.category).toBe("friendship");
      expect(res.silentPurge).toBe(false);
    });

    it("resolveMorningReflection: si cualquiera elige 'perfect_as_is' -> desvanecimiento silencioso sin rechazo", () => {
      const res1 = resolveMorningReflection("repeat", "perfect_as_is");
      expect(res1.matched).toBe(false);
      expect(res1.silentPurge).toBe(true);

      const res2 = resolveMorningReflection("perfect_as_is", "friendship");
      expect(res2.matched).toBe(false);
      expect(res2.silentPurge).toBe(true);
    });

    it("addMemberToCircle y removeMemberFromCircle actualizan la lista correctamente", () => {
      const initial: CircleMember[] = [];
      const member1: CircleMember = {
        partnerId: "user_a",
        partnerCodename: "VOLT",
        category: "repeat",
        addedAt: Date.now(),
      };

      const added = addMemberToCircle(member1, initial);
      expect(added.length).toBe(1);
      expect(added[0].partnerCodename).toBe("VOLT");

      const removed = removeMemberFromCircle("user_a", added);
      expect(removed.length).toBe(0);
    });

    it("identifyExpiredThreads detecta hilos caducados ignorando pactos y círculo", () => {
      const now = 1700000000000;
      const expiredTime = new Date(now - 30 * 60 * 60 * 1000).toISOString();
      const recentTime = new Date(now - 2 * 60 * 60 * 1000).toISOString();

      const allMessages: Record<string, ChatMessage[]> = {
        user_expired: [
          { id: "1", senderId: "user_expired", text: "Hola", timestamp: expiredTime },
        ],
        user_recent: [
          { id: "2", senderId: "user_recent", text: "Hola", timestamp: recentTime },
        ],
        user_circle: [
          { id: "3", senderId: "user_circle", text: "Hola", timestamp: expiredTime },
        ],
        user_pact: [
          { id: "4", senderId: "user_pact", text: "Hola", timestamp: expiredTime },
        ],
      };

      const pacts: Record<string, EncounterPact> = {
        pact_1: createMockPact({
          partyA: { userId: "me", acceptedAt: now },
          partyB: { userId: "user_pact", acceptedAt: now },
          createdAt: now,
          updatedAt: now,
        }),
      };

      const circleSet = new Set<string>(["user_circle"]);

      const expired = identifyExpiredThreads(allMessages, pacts, circleSet, now);
      expect(expired).toContain("user_expired");
      expect(expired).not.toContain("user_recent");
      expect(expired).not.toContain("user_circle");
      expect(expired).not.toContain("user_pact");
    });
  });

  describe("PermanentCircleView — Renderizado y Filtros", () => {
    it("debe renderizar estado vacío cuando no hay miembros en el círculo", () => {
      mockCircleState.circleMembers = [];

      render(<PermanentCircleView onOpenChat={vi.fn()} />);

      expect(screen.getByText("TU CÍRCULO PERMANENTE")).toBeInTheDocument();
      expect(screen.getByText("Círculo en reposo")).toBeInTheDocument();
    });

    it("debe listar miembros con sus categorías y permitir filtrado", () => {
      mockCircleState.circleMembers = [
        {
          partnerId: "partner_1",
          partnerCodename: "BRUNO_K",
          category: "repeat",
          addedAt: Date.now(),
        },
        {
          partnerId: "partner_2",
          partnerCodename: "LEO_AMIGO",
          category: "friendship",
          addedAt: Date.now(),
        },
      ];

      render(<PermanentCircleView onOpenChat={vi.fn()} />);

      expect(screen.getByText("BRUNO_K")).toBeInTheDocument();
      expect(screen.getByText("LEO_AMIGO")).toBeInTheDocument();
      expect(screen.getByText("🔥 Repetir")).toBeInTheDocument();
      expect(screen.getByText("🤝 Amistad")).toBeInTheDocument();

      // Filtrar por 'Para Repetir'
      const repeatFilterBtn = screen.getByRole("button", { name: /Para Repetir/i });
      fireEvent.click(repeatFilterBtn);

      expect(screen.getByText("BRUNO_K")).toBeInTheDocument();
      expect(screen.queryByText("LEO_AMIGO")).toBeNull();
    });
  });

  describe("MorningReflectionModal — Diálogo Matutino Post-Pacto", () => {
    it("debe renderizar opciones confidenciales para el compañero del pacto", () => {
      mockCircleState.isMorningModalOpen = true;
      mockCircleState.activeReflectionPact = createMockPact({
        id: "pact_99",
        chatId: "chat_99",
        partyA: { userId: "my_user_id", acceptedAt: Date.now() },
        partyB: { userId: "partner_99", acceptedAt: Date.now() },
        status: "completed",
        createdAt: Date.now() - 12 * 60 * 60 * 1000,
        updatedAt: Date.now(),
      });

      render(<MorningReflectionModal />);

      expect(screen.getByText("DIÁLOGO CONFIDENCIAL")).toBeInTheDocument();
      expect(screen.getByText("RAMIRO")).toBeInTheDocument();
      expect(screen.getByText(/Repetir \(Hubo fuego\)/i)).toBeInTheDocument();
      expect(screen.getByText(/Amistad \/ Seguir en contacto/i)).toBeInTheDocument();
      expect(screen.getByText(/Fue perfecto así/i)).toBeInTheDocument();

      // Al tocar 'Repetir', envía la reflexión
      const repeatBtn = screen.getByText(/Repetir \(Hubo fuego\)/i);
      fireEvent.click(repeatBtn);

      expect(mockCircleState.submitReflection).toHaveBeenCalledWith(
        "pact_99",
        "partner_99",
        "repeat",
        expect.objectContaining({
          partnerCodename: "RAMIRO",
        })
      );
    });
  });
});
