import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { TacticalPactSheet } from "@/components/pact/TacticalPactSheet";
import { ChatMessageItem } from "@/components/chat/ChatMessageItem";
import { TRANSLATIONS } from "@/lib/i18n/translations";
import type { VesselProfile, EncounterPact, ChatMessage } from "@/types/vessel";

const { mockAudioEngine, mockVesselState } = vi.hoisted(() => {
  const partner: VesselProfile = {
    id: "partner-1",
    codename: "MATEO_PALERMO",
    avatarUrl: "https://example.com/mateo.jpg",
    age: 25,
    showAge: true,
    role: "versatile",
    bodyState: "open",
    distanceMeters: 400,
  } as unknown as VesselProfile;

  const samplePact: EncounterPact = {
    id: "pact-1",
    chatId: "chat-1",
    partyA: { userId: "me" },
    partyB: { userId: "partner-1" },
    timeWindow: { start: Date.now(), end: Date.now() + 7200000 },
    hostLocation: {
      hostUserId: "partner-1",
      amenities: ["Ducha lista", "Toallas limpias"],
      type: "private_space",
      addressPhase1: "Esquina Palermo",
      addressPhase2: "Piso 3 Depto A",
    },
    resonanceSnapshot: ["Consentimiento Explícito"],
    exitProtocol: "fast_encounter",
    status: "draft",
    safetyCheck: {},
    rendezvousPin: "7193",
    safetyWord: "ROJO",
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };

  return {
    mockAudioEngine: {
      playSubBass: vi.fn(),
      playPulse: vi.fn(),
      triggerTacticalPulse: vi.fn(),
      playVaultUnlock: vi.fn(),
    },
    mockVesselState: {
      isPactSheetOpen: true,
      closePactSheet: vi.fn(),
      pactSheetChatId: "chat-1",
      pactSheetPartnerId: "partner-1",
      getPactByChatId: vi.fn(() => samplePact),
      createOrUpdatePact: vi.fn(() => samplePact),
      acceptPact: vi.fn(),
      currentUserUid: "me",
      myProfile: { id: "me", codename: "YO" },
      profiles: [partner],
      myHostCard: {
        hasPlace: true,
        amenities: { showerReady: true, cleanTowels: true, acOrHeating: true },
        supplies: { condoms: true },
      },
      enRouteState: { isActive: false, targetProfileId: null },
      startEnRoute: vi.fn(),
      calculateResonanceWith: vi.fn().mockResolvedValue({ sharedIntersections: ["Consentimiento Explícito"] }),
    },
  };
});

vi.mock("@/lib/audio/SubBassAudioEngine", () => ({
  audioEngine: mockAudioEngine,
}));

vi.mock("framer-motion", () => ({
  motion: {
    div: ({ children, className, style, onClick, ...props }: any) => (
      <div className={className} style={style} onClick={onClick} {...props}>
        {children}
      </div>
    ),
  },
  useMotionValue: (initial: any) => ({
    get: () => initial,
    set: vi.fn(),
  }),
  useTransform: () => "rgba(16, 185, 129, 0.2)",
  AnimatePresence: ({ children }: any) => <>{children}</>,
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
    useRadarMatrix: getMockState,
    usePact: getMockState,
    useLogistics: getMockState,
    useChat: getMockState,
    useDiary: getMockState,
  };
});

describe("Paso 5 · El Pacto Táctico Unificado & Hold-to-Reveal", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("TacticalPactSheet — Flujo Simplificado en 3 Pasos (Ola 2)", () => {
    it("renderiza la Bottom Sheet con los 3 pasos simplificados", () => {
      render(<TacticalPactSheet />);

      // Título y Cabecera
      expect(screen.getByText(/Pactar Encuentro/i)).toBeInTheDocument();
      expect(screen.getByText("3 PASOS")).toBeInTheDocument();

      // Paso 1: ¿Dónde y cuándo? + Waypoints en 2 fases + En camino
      expect(screen.getByText("1. ¿Dónde y cuándo?")).toBeInTheDocument();
      expect(screen.getAllByText(/Mi casa/i).length).toBeGreaterThanOrEqual(1);
      expect(screen.getByText(/Fase 1 · Esquina pública/i)).toBeInTheDocument();
      expect(screen.getByText(/Fase 2 · Depto \(se abre al llegar\)/i)).toBeInTheDocument();
      expect(screen.getByText(/Avisar que salí/i)).toBeInTheDocument();

      // Paso 2: Cuidados y despedida
      expect(screen.getByText("2. Cuidados y despedida")).toBeInTheDocument();
      expect(screen.getAllByText(/PrEP \+ I=I/i).length).toBeGreaterThanOrEqual(1);
      expect(screen.getAllByText(/Sin sobremesa/i).length).toBeGreaterThanOrEqual(1);

      // Paso 3: Deslizar para confirmar
      expect(screen.getByText(/3\. Deslizá para confirmar el encuentro/i)).toBeInTheDocument();
    });

    it("renderiza la barra táctil limpia y el botón ergonómico de cerrar a la izquierda", () => {
      render(<TacticalPactSheet />);

      const dragHandle = screen.getByTestId("pact-sheet-drag-handle");
      expect(dragHandle).toBeInTheDocument();

      // Botón cerrar a la izquierda (44x44px target)
      const closeBtn = screen.getByRole("button", { name: /Cerrar El Pacto/i });
      expect(closeBtn).toBeInTheDocument();
      fireEvent.click(closeBtn);
      expect(mockVesselState.closePactSheet).toHaveBeenCalled();
    });

    it("permite firmar mediante SwipeToAcceptButton y desencadena la aceptación", async () => {
      render(<TacticalPactSheet />);

      const acceptBtn = screen.getByRole("button", { name: /Deslizá para (Sellar El Pacto|confirmar el encuentro)/i });
      fireEvent.keyDown(acceptBtn, { key: "Enter" });

      expect(mockVesselState.createOrUpdatePact).toHaveBeenCalled();
      expect(mockVesselState.acceptPact).toHaveBeenCalledWith("pact-1");
    });
  });

  describe("Hold-to-Reveal en Fotos Privadas (ChatMessageItem)", () => {
    const sampleMsg: ChatMessage = {
      id: "msg-blur-1",
      senderId: "partner-1",
      text: "",
      timestamp: "18:00",
      mediaAttachment: {
        url: "https://example.com/secret-photo.jpg",
        mediaType: "photo",
        mode: "privacy_blur",
      },
    };

    const dummyProfile: VesselProfile = {
      id: "partner-1",
      codename: "MATEO",
    } as any;

    it("aplica blur inicialmente y revela al mantener presionado (onPointerDown / onPointerUp)", () => {
      render(
        <ChatMessageItem
          msg={sampleMsg}
          profile={dummyProfile}
          language="es"
          t={TRANSLATIONS.es}
          activeRendezvous={null}
          revealedBlurredMediaIds={{}}
          archivedMediaIds={{}}
          onBurn={vi.fn()}
          onRevealBlurredMedia={vi.fn()}
          onOpenViewerMedia={vi.fn()}
          onArchivePhoto={vi.fn()}
          onRevokeAlbumAccess={vi.fn()}
          onUnrevokeAlbumAccess={vi.fn()}
          onUpdateEncounterTicketStatus={vi.fn()}
          onConfirmH2Ticket={vi.fn()}
          onOpenRendezvousSheet={vi.fn()}
          onCancelRendezvousPin={vi.fn()}
          onUnlockPhase2Waypoint={vi.fn()}
        />
      );

      // Inicialmente en niebla
      expect(screen.getByText("Mantené presionado para ver")).toBeInTheDocument();
      expect(screen.getByText("Niebla al soltar")).toBeInTheDocument();

      const holdTarget = screen.getByTitle("Mantené presionado para ver • Niebla al soltar");

      // Presionar para mantener (PointerDown)
      fireEvent.pointerDown(holdTarget);
      expect(mockAudioEngine.playVaultUnlock).toHaveBeenCalled();

      // Ahora se revela y muestra badge REVELADO
      expect(screen.getByText("REVELADO")).toBeInTheDocument();

      // Soltar (PointerUp) -> Vuelve la niebla
      fireEvent.pointerUp(holdTarget);
      expect(screen.queryByText("REVELADO")).not.toBeInTheDocument();
      expect(screen.getByText("Mantené presionado para ver")).toBeInTheDocument();
    });
  });
});
