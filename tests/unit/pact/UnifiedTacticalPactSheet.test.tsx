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
    useResonance: getMockState,
    useChat: getMockState,
    useDiary: getMockState,
  };
});

describe("Paso 5 · El Pacto Táctico Unificado & Hold-to-Reveal", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("TacticalPactSheet — Convergencia de 4 Módulos & Snap Points", () => {
    it("renderiza la Bottom Sheet con los 4 módulos unificados", () => {
      render(<TacticalPactSheet />);

      // Título y Cabecera
      expect(screen.getByText("EL PACTO TÁCTICO")).toBeInTheDocument();
      expect(screen.getByText(/Sintonía bilateral con MATEO_PALERMO/i)).toBeInTheDocument();

      // Módulo 1: Protocolo de Salida
      expect(screen.getByText(/1\. (Protocolo de Salida|Cómo nos despedimos)/i)).toBeInTheDocument();
      expect(screen.getAllByText(/Sin sobremesa/i).length).toBeGreaterThanOrEqual(1);

      // Módulo 2: Pre-Flight Checklist
      expect(screen.getByText("2. Sintonía Previa (Pre-Flight Checklist)")).toBeInTheDocument();
      expect(screen.getAllByText(/⚡ Rápido & Carnal/i).length).toBeGreaterThanOrEqual(1);
      expect(screen.getAllByText(/PrEP \+ I=I/i).length).toBeGreaterThanOrEqual(1);
      expect(screen.getAllByText(/100% Sobrio 💧/i).length).toBeGreaterThanOrEqual(1);

      // Módulo 3: Host Card & Espacio
      expect(screen.getByText("3. Ficha de Hospedaje & Espacio (Host Card)")).toBeInTheDocument();
      expect(screen.getAllByText(/Hospedo yo 🏠|Pongo casa 🏠/i).length).toBeGreaterThanOrEqual(1);
      expect(screen.getAllByText(/Ducha lista/i).length).toBeGreaterThanOrEqual(1);

      // Módulo 4: Waypoints en 2 Fases & En Camino
      expect(screen.getByText("4. Waypoint en 2 Fases (Anti-Doxxing)")).toBeInTheDocument();
      expect(screen.getByText(/FASE 1: ESQUINA DE APROXIMACIÓN PÚBLICA/i)).toBeInTheDocument();
      expect(screen.getByText(/FASE 2: PISO, DEPTO & TIMBRE/i)).toBeInTheDocument();
      expect(screen.getByText(/Avisar que salí \(En Camino\)/i)).toBeInTheDocument();
    });

    it("permite alternar snap points con la barra táctil ergonómica", () => {
      render(<TacticalPactSheet />);

      const dragHandle = screen.getByTestId("pact-sheet-drag-handle");
      expect(dragHandle).toBeInTheDocument();

      // Clic en píldora de 50%
      const halfPill = screen.getByText("50%");
      fireEvent.click(halfPill);

      expect(screen.getByTestId("tactical-pact-sheet").firstChild).toHaveClass("h-[56vh]");

      // Clic en píldora de 25%
      const peekPill = screen.getByText("25%");
      fireEvent.click(peekPill);

      expect(screen.getByTestId("tactical-pact-sheet").firstChild).toHaveClass("h-[26vh]");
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
