import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { BoundaryManagerModal } from "@/components/chat/BoundaryManagerModal";

const mockApplyBoundaryProtocol = vi.fn();
const mockRemoveBoundaryProtocol = vi.fn();
const mockOnClose = vi.fn();
let mockExistingBoundary: any = null;

vi.mock("@/context/VesselContext", () => {
  const mockCtx = () => ({
    profiles: [
      {
        id: "target-1",
        codename: "LEO_PALERMO",
        avatarUrl: "https://example.com/avatar.jpg",
      },
    ],
    getBoundaryForProfile: () => mockExistingBoundary,
    applyBoundaryProtocol: mockApplyBoundaryProtocol,
    removeBoundaryProtocol: mockRemoveBoundaryProtocol,
    language: "es",
    t: {
      boundaries: {
        modalTitle: "Límites del Chat",
        modalSub: "Gestión de Privacidad",
        restoreBtn: "Restaurar conexión",
      },
    },
  });
  return {
    useVessel: mockCtx,
    useAuth: mockCtx,
    useSettings: mockCtx,
    useRadarMatrix: mockCtx,
    useChat: mockCtx,
    useChatOptional: mockCtx,
    useLogistics: mockCtx,
    useDiary: mockCtx,
    useSafety: mockCtx,
  };
});

describe("BoundaryManagerModal — 3 Acciones Claras (Silenciar, Despedirse, Bloquear)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockExistingBoundary = null;
  });

  it("renderiza las 3 opciones simples de 1 toque sin pestañas ni matriz compleja", () => {
    render(<BoundaryManagerModal profileId="target-1" onClose={mockOnClose} />);

    expect(screen.getByText(/LEO_PALERMO/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Silenciar$/i })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /^Despedirse con buena onda$/i })
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Bloquear$/i })).toBeInTheDocument();
    expect(screen.getByText("+5 Respeto")).toBeInTheDocument();
    expect(screen.queryByText(/A Medida/i)).toBeNull();
  });

  it("cuando hay un protocolo activo, muestra etiquetas humanas sin tokens crudos y permite restaurar", () => {
    mockExistingBoundary = {
      protocol: "polite_archive",
      chatStatus: "readonly",
      radarVisibility: "attenuated",
      publicAlbumsVisible: true,
      privateVaultRevoked: true,
      appliedAt: "2026-09-21",
    };

    render(<BoundaryManagerModal profileId="target-1" onClose={mockOnClose} />);

    expect(
      screen.getByText(/Protocolo Activo: Despedida con buena onda/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Chat: Solo Lectura • Radar: Atenuado/i)
    ).toBeInTheDocument();
    expect(screen.queryByText("POLITE_ARCHIVE")).not.toBeInTheDocument();
    expect(screen.queryByText("readonly")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Restaurar conexión/i }));
    expect(mockRemoveBoundaryProtocol).toHaveBeenCalledWith("target-1");
  });

  it("aplica Silenciar en 1 toque", () => {
    render(<BoundaryManagerModal profileId="target-1" onClose={mockOnClose} />);

    fireEvent.click(screen.getByRole("button", { name: /^Silenciar$/i }));
    expect(mockApplyBoundaryProtocol).toHaveBeenCalledWith(
      "target-1",
      expect.objectContaining({
        protocol: "cooldown",
        chatStatus: "muted",
        radarVisibility: "normal",
      })
    );
  });

  it("aplica Despedirse con buena onda (+5 Respeto) en 1 toque", () => {
    render(<BoundaryManagerModal profileId="target-1" onClose={mockOnClose} />);

    fireEvent.click(
      screen.getByRole("button", { name: /^Despedirse con buena onda$/i })
    );
    expect(mockApplyBoundaryProtocol).toHaveBeenCalledWith(
      "target-1",
      expect.objectContaining({
        protocol: "polite_archive",
        chatStatus: "readonly",
        radarVisibility: "attenuated",
      })
    );
  });

  it("aplica Bloquear en 1 toque", () => {
    render(<BoundaryManagerModal profileId="target-1" onClose={mockOnClose} />);

    fireEvent.click(screen.getByRole("button", { name: /^Bloquear$/i }));
    expect(mockApplyBoundaryProtocol).toHaveBeenCalledWith(
      "target-1",
      expect.objectContaining({
        protocol: "hard_boundary",
        chatStatus: "disconnected",
        radarVisibility: "hidden",
      })
    );
  });
});
