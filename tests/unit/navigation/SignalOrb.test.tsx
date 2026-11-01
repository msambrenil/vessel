import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import React, { act } from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { SignalOrb } from "@/components/navigation/SignalOrb";
import { useSignal } from "@/context/VesselContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";

vi.mock("@/lib/audio/SubBassAudioEngine", () => ({
  audioEngine: {
    playPulse: vi.fn(),
    playSubBass: vi.fn(),
    triggerTacticalPulse: vi.fn(),
  },
}));

const mockSetIsSignalCreatorOpen = vi.fn();
const mockSetIsRadialMenuOpen = vi.fn();
let mockSignalState = {
  isSignalActive: false,
  isSignalBoosted: false,
  mySignal: null as any,
  remainingMinutes: 0,
};

vi.mock("@/context/VesselContext", () => ({
  useSignal: () => ({
    ...mockSignalState,
    setIsSignalCreatorOpen: mockSetIsSignalCreatorOpen,
    setIsRadialMenuOpen: mockSetIsRadialMenuOpen,
  }),
}));

describe("SignalOrb — Phase 2 Breathing and Haptic Navigation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSignalState = {
      isSignalActive: false,
      isSignalBoosted: false,
      mySignal: null,
      remainingMinutes: 0,
    };
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("renderiza el orbe inactivo en estado estacionario (Observer) con accesibilidad", async () => {
    await act(async () => {
      render(<SignalOrb />);
    });

    const orb = screen.getByRole("button", {
      name: /Orbe de Señal Inactiva/i,
    });
    expect(orb).toBeInTheDocument();
    expect(screen.getByText(/ECO|SEÑAL/i)).toBeInTheDocument();
  });

  it("un tap rápido dispara el sonido de pulso y abre el creador de señal", async () => {
    await act(async () => {
      render(<SignalOrb />);
    });

    const orb = screen.getByRole("button", {
      name: /Orbe de Señal Inactiva/i,
    });

    fireEvent.click(orb);

    expect(audioEngine.playPulse).toHaveBeenCalledTimes(1);
    expect(mockSetIsSignalCreatorOpen).toHaveBeenCalledWith(true);
    expect(mockSetIsRadialMenuOpen).not.toHaveBeenCalled();
  });

  it("permite abrir el creador mediante teclado (Enter o Espacio)", async () => {
    await act(async () => {
      render(<SignalOrb />);
    });

    const orb = screen.getByRole("button", {
      name: /Orbe de Señal Inactiva/i,
    });

    fireEvent.keyDown(orb, { key: "Enter" });
    expect(audioEngine.playPulse).toHaveBeenCalledTimes(1);
    expect(mockSetIsSignalCreatorOpen).toHaveBeenCalledWith(true);
  });

  it("con señal activa de tipo 'encounter' a 30m muestra el contador y el intent", async () => {
    mockSignalState = {
      isSignalActive: true,
      isSignalBoosted: true,
      mySignal: {
        intent: "encounter",
        timeframe: "now_30m",
      },
      remainingMinutes: 28,
    };

    await act(async () => {
      render(<SignalOrb />);
    });

    const orb = screen.getByRole("button", {
      name: /Orbe de Señal Activa \(encounter, 28m restantes\)/i,
    });
    expect(orb).toBeInTheDocument();
    expect(screen.getByText("28m")).toBeInTheDocument();
    expect(screen.getByTestId("signal-flash-badge")).toBeInTheDocument();
    expect(screen.getByText("encounter")).toBeInTheDocument();
  });
});
