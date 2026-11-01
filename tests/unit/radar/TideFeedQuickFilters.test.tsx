import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { TideFeedView } from "@/components/radar/TideFeedView";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";

const mockSetFilters = vi.fn();
const mockSetIsOnTheClockFilterActive = vi.fn();
const mockSetViewMode = vi.fn();
const mockSetActiveTideIndex = vi.fn();

let mockFilters = {
  bodyStates: [],
  roles: [],
  minIntensity: 0,
  maxDistanceKm: 50,
  immediateHostOnly: false,
  selectedKinks: [],
  energyVibes: [],
  onlyAntiGhost: false,
  searchQuery: "",
};
let mockIsOnTheClock = false;
let mockTideCards: any[] = [];

vi.mock("@/context/VesselContext", () => ({
  useSignal: () => ({
    tideCards: mockTideCards,
    activeTideIndex: 0,
    setActiveTideIndex: mockSetActiveTideIndex,
    viewMode: "tide",
    setViewMode: mockSetViewMode,
  }),
  useRadarMatrix: () => ({
    filters: mockFilters,
    setFilters: mockSetFilters,
    isOnTheClockFilterActive: mockIsOnTheClock,
    setIsOnTheClockFilterActive: mockSetIsOnTheClockFilterActive,
    setSelectedProfile: vi.fn(),
  }),
  useChat: () => ({
    setActiveChatProfileId: vi.fn(),
  }),
  useLogistics: () => ({
    activePlayingVoiceId: null,
    playVoiceVibe: vi.fn(),
    stopVoiceVibe: vi.fn(),
  }),
}));

vi.mock("@/components/eco/EcoCardInline", () => ({
  EcoCardInline: () => <div data-testid="eco-card-mock">Eco Card</div>,
}));

describe("TideFeedView — Filtros Rápidos Innegociables de La Marea (Paso 3)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFilters = {
      bodyStates: [],
      roles: [],
      minIntensity: 0,
      maxDistanceKm: 50,
      immediateHostOnly: false,
      selectedKinks: [],
      energyVibes: [],
      onlyAntiGhost: false,
      searchQuery: "",
    };
    mockIsOnTheClock = false;
    mockTideCards = [
      {
        profile: {
          id: "p1",
          codename: "NEO",
          age: 30,
          role: "Top",
          avatarUrl: "/avatars/neo.jpg",
          hosting: "Tengo sitio",
          verification: { isVerified: true },
        },
        signal: {
          id: "sig_1",
          userId: "p1",
          intent: "encounter",
          timeframe: "now_30m",
          locationType: "has_place",
          vibeTone: "fiery",
        },
        estimatedArrivalMin: 5,
        resonatesCount: 8,
      },
    ];
  });

  it("renderiza los 3 filtros innegociables en la barra superior de La Marea", () => {
    render(<TideFeedView />);

    expect(screen.getByTestId("tide-filter-vibe-btn")).toBeInTheDocument();
    expect(screen.getByTestId("tide-filter-host-btn")).toBeInTheDocument();
    expect(screen.getByTestId("tide-filter-now-btn")).toBeInTheDocument();
  });

  it("permite conmutar el filtro 'Con lugar' y activa feedback sonoro", () => {
    const playPulseSpy = vi.spyOn(audioEngine, "playPulse");
    render(<TideFeedView />);

    const hostBtn = screen.getByTestId("tide-filter-host-btn");
    fireEvent.click(hostBtn);

    expect(mockSetFilters).toHaveBeenCalledTimes(1);
    expect(playPulseSpy).toHaveBeenCalled();
  });

  it("permite conmutar el filtro 'Ahora (<30m)' y activa feedback sub-bass", () => {
    const playSubBassSpy = vi.spyOn(audioEngine, "playSubBass");
    render(<TideFeedView />);

    const nowBtn = screen.getByTestId("tide-filter-now-btn");
    fireEvent.click(nowBtn);

    expect(mockSetIsOnTheClockFilterActive).toHaveBeenCalledWith(true);
    expect(playSubBassSpy).toHaveBeenCalledWith(75, 0.15);
  });

  it("abre el popover de Sintonía y permite seleccionar una vibra de energía", () => {
    render(<TideFeedView />);

    const vibeBtn = screen.getByTestId("tide-filter-vibe-btn");
    fireEvent.click(vibeBtn);

    // Debe abrirse el popover con opciones de sintonía
    expect(screen.getByText("Al hueso")).toBeInTheDocument();
    expect(screen.getByText("Tranqui")).toBeInTheDocument();

    // Seleccionar una vibra
    fireEvent.click(screen.getByText("Al hueso"));
    expect(mockSetFilters).toHaveBeenCalledTimes(1);
  });

  it("muestra el botón de reset cuando hay filtros activos y los limpia", () => {
    mockFilters.immediateHostOnly = true;
    render(<TideFeedView />);

    const clearBtn = screen.getByTestId("tide-filter-clear-btn");
    expect(clearBtn).toBeInTheDocument();

    fireEvent.click(clearBtn);
    expect(mockSetFilters).toHaveBeenCalled();
    expect(mockSetIsOnTheClockFilterActive).toHaveBeenCalledWith(false);
  });

  it("cuando no hay tarjetas coincidentes por filtros, mantiene la barra y ofrece botón para limpiar", () => {
    mockTideCards = [];
    mockFilters.immediateHostOnly = true;

    render(<TideFeedView />);

    expect(screen.getByText(/No hay señales con estos filtros|Sin señales coincidentes/i)).toBeInTheDocument();
    expect(screen.getByTestId("tide-empty-clear-btn")).toBeInTheDocument();
    // La barra de filtros sigue accesible
    expect(screen.getByTestId("tide-filter-host-btn")).toBeInTheDocument();
  });
});
