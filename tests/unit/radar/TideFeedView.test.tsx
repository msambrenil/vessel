import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { TideFeedView } from "@/components/radar/TideFeedView";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { EnrichedTideCard } from "@/context/domains/SignalContext";
import { VesselProfile } from "@/types/vessel";

const mockSetActiveTideIndex = vi.fn();
const mockSetViewMode = vi.fn();
const mockSetSelectedProfile = vi.fn();
const mockSetActiveChatProfileId = vi.fn();
const mockOnSelectProfile = vi.fn();
const mockOnOpenChat = vi.fn();

const mockProfile: VesselProfile = {
  id: "tide-profile-01",
  codename: "Valen",
  role: "Top",
  age: 26,
  showAge: true,
  avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400",
  distanceMeters: 450,
  bodyState: "open",
  isCurrentUser: false,
  kinkMatrix: {
    kink_darkroom: "love",
    kink_leather_gear: "love",
  },
  discretizedDistance: {
    rawMeters: 450,
    displayLabel: "~450m",
    rangeCategory: "300-600m",
    isObfuscated: false,
  },
} as unknown as VesselProfile;

const mockTideCards: EnrichedTideCard[] = [
  {
    signal: {
      id: "sig-01",
      userId: "tide-profile-01",
      intent: "encounter",
      timeframe: "now_30m",
      locationType: "has_place",
      vibeTone: "fiery",
      expiresAt: Date.now() + 1800000,
      createdAt: Date.now(),
      isActive: true,
    },
    profile: mockProfile,
    estimatedArrivalMin: 6,
    resonatesCount: 4,
  },
  {
    signal: {
      id: "sig-02",
      userId: "tide-profile-02",
      intent: "chat",
      timeframe: "tonight",
      locationType: "mobile",
      vibeTone: "chill",
      expiresAt: Date.now() + 7200000,
      createdAt: Date.now(),
      isActive: true,
    },
    profile: {
      ...mockProfile,
      id: "tide-profile-02",
      codename: "Dante",
      role: "Versatile",
    },
    estimatedArrivalMin: 14,
    resonatesCount: 2,
  },
];

let currentViewMode: "tide" | "grid" = "tide";
let currentTideIndex = 0;
let currentTideCards: EnrichedTideCard[] = mockTideCards;

vi.mock("@/context/VesselContext", () => ({
  useSignal: () => ({
    tideCards: currentTideCards,
    activeTideIndex: currentTideIndex,
    setActiveTideIndex: (idx: number) => {
      currentTideIndex = idx;
      mockSetActiveTideIndex(idx);
    },
    viewMode: currentViewMode,
    setViewMode: (mode: "tide" | "grid") => {
      currentViewMode = mode;
      mockSetViewMode(mode);
    },
  }),
  useRadarMatrix: () => ({
    setSelectedProfile: mockSetSelectedProfile,
    filters: {
      bodyStates: [],
      roles: [],
      minIntensity: 0,
      maxDistanceKm: 50,
      immediateHostOnly: false,
      selectedKinks: [],
      energyVibes: [],
      onlyAntiGhost: false,
      searchQuery: "",
    },
    setFilters: vi.fn(),
    isOnTheClockFilterActive: false,
    setIsOnTheClockFilterActive: vi.fn(),
    transmitSignal: vi.fn(),
    transmissions: {},
  }),
  useChat: () => ({
    setActiveChatProfileId: mockSetActiveChatProfileId,
  }),
  useLogistics: () => ({
    activePlayingVoiceId: null,
    playVoiceVibe: vi.fn(),
    stopVoiceVibe: vi.fn(),
  }),
  useEco: () => ({
    todayPrompt: { id: "eco-1", question: "¿Qué te trae hoy?" },
    isEchoLive: false,
    hoursRemaining: 12,
    openEcoModal: vi.fn(),
    hasAnsweredToday: false,
  }),
}));

describe("TideFeedView — La Marea (Fase 3: Moments Stack)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    currentViewMode = "tide";
    currentTideIndex = 0;
    currentTideCards = mockTideCards;
    vi.spyOn(audioEngine, "playSubBass").mockImplementation(() => {});
    vi.spyOn(audioEngine, "triggerTacticalPulse").mockImplementation(() => {});
    vi.spyOn(audioEngine, "playAmbientPreview").mockImplementation(() => {});
    vi.spyOn(audioEngine, "stopAmbientPreview").mockImplementation(() => {});
  });

  it("renderiza la tarjeta activa con su jerarquía de intención, tiempo y resonancia", () => {
    render(<TideFeedView onSelectProfile={mockOnSelectProfile} onOpenChat={mockOnOpenChat} />);

    // Intent badge
    expect(screen.getByText("ENCOUNTER")).toBeInTheDocument();
    // Timeframe
    expect(screen.getByText("30 min")).toBeInTheDocument();
    // Estimated arrival
    expect(screen.getByText("~6 min")).toBeInTheDocument();
    // Codename
    expect(screen.getByText("Valen")).toBeInTheDocument();
    // Resonancia recíproca
    expect(screen.getByText(/Resuenan en 4/i)).toBeInTheDocument();
  });

  it("permite alternar entre La Marea y Vista Densa en el top command bar", () => {
    render(<TideFeedView />);

    const gridButton = screen.getByRole("button", { name: "Modo Grilla Densa" });
    expect(gridButton).toBeInTheDocument();

    fireEvent.click(gridButton);
    expect(mockSetViewMode).toHaveBeenCalledWith("grid");
  });

  it("gesto hold-to-reveal: desenfoca la foto en pointerDown y vuelve a desenfocar en pointerUp", () => {
    render(<TideFeedView />);

    const card = screen.getByTestId("tide-photo-container");
    const photo = screen.getByAltText("Valen");

    // Inicialmente desenfocada
    expect(photo.className).toContain("blur-md");

    // Mantener presionado (pointer down)
    fireEvent.pointerDown(card);
    expect(photo.className).toContain("blur-none");

    // Soltar (pointer up)
    fireEvent.pointerUp(card);
    expect(photo.className).toContain("blur-md");
  });

  it("doble tap rápido (<320ms) dispara pulso táctico con feedback sub-bass", () => {
    vi.useFakeTimers();
    render(<TideFeedView />);

    const card = screen.getByTestId("tide-photo-container");

    // Primer tap
    fireEvent.pointerDown(card);
    fireEvent.pointerUp(card);

    // Avanzar 100ms
    act(() => {
      vi.advanceTimersByTime(100);
    });

    // Segundo tap (<320ms y >40ms)
    fireEvent.pointerDown(card);
    fireEvent.pointerUp(card);

    expect(audioEngine.triggerTacticalPulse).toHaveBeenCalledTimes(1);
    expect(audioEngine.playSubBass).toHaveBeenCalledWith(75, 0.2);
    expect(screen.getByText("Pulsado")).toBeInTheDocument();
    vi.useRealTimers();
  });

  it("toggle de Voice Vibe: activa y desactiva la preescucha analógica de 5 segundos", () => {
    vi.useFakeTimers();
    render(<TideFeedView />);

    const voiceButton = screen.getByTestId("voice-vibe-play-btn");
    expect(voiceButton).toBeInTheDocument();

    // Activar audio
    act(() => {
      fireEvent.click(voiceButton);
    });

    expect(audioEngine.playAmbientPreview).toHaveBeenCalledWith("dark_techno");

    // Click de nuevo para detener
    act(() => {
      fireEvent.click(voiceButton);
    });

    expect(audioEngine.stopAmbientPreview).toHaveBeenCalled();
    vi.useRealTimers();
  });

  it("permite navegar a la siguiente tarjeta mediante los controles de flick/flecha", () => {
    render(<TideFeedView />);

    const nextButton = screen.getByRole("button", { name: "Siguiente señal" });
    fireEvent.click(nextButton);

    expect(mockSetActiveTideIndex).toHaveBeenCalledWith(1);
  });

  it("renderiza estado vacío cuando no hay tarjetas de marea disponibles", () => {
    currentTideCards = [];
    render(<TideFeedView />);

    expect(screen.getByText(/Buscando señales cerca\.\.\.|Sintetizando la Marea\.\.\./i)).toBeInTheDocument();
  });
});
