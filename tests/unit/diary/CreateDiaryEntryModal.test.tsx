import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { CreateDiaryEntryModal } from "@/components/diary/CreateDiaryEntryModal";
import { TRANSLATIONS } from "@/lib/i18n/translations";

const mockAddDiaryEntry = vi.fn();
const mockUpdateDiaryEntry = vi.fn();
const mockOnClose = vi.fn();

const mockProfiles = [
  {
    id: "vessel-01",
    codename: "KLAUS_030",
    avatarUrl: "https://example.com/klaus.jpg",
    age: 29,
    role: "Top",
    mobility: "Tengo depto / lugar",
  },
  {
    id: "vessel-02",
    codename: "RECEPTOR_V",
    avatarUrl: "https://example.com/receptor.jpg",
    age: 32,
    role: "Bottom",
    mobility: "Me desplazo",
  },
];

vi.mock("@/context/VesselContext", () => {
  const mockCtx = () => ({
    profiles: mockProfiles,
    myProfile: {
      id: "my-user",
      codename: "TEST_USER",
      mobility: "Tengo depto / lugar",
    },
    diaryModalPreselectedProfileId: null,
    editingDiaryEntry: null,
    addDiaryEntry: mockAddDiaryEntry,
    updateDiaryEntry: mockUpdateDiaryEntry,
    language: "es",
    t: TRANSLATIONS.es,
    favoriteProfileIds: ["vessel-01"],
    isFavoriteProfile: (id: string) => id === "vessel-01",
    createFallbackProfile: (id: string) => ({ id, codename: id }),
  });
  return {
    useAuth: mockCtx,
    useSettings: mockCtx,
    useRadarMatrix: mockCtx,
    useDiary: mockCtx,
    createFallbackProfile: (id: string) => ({ id, codename: id }),
  };
});

vi.mock("@/lib/audio/SubBassAudioEngine", () => ({
  audioEngine: {
    playPulse: vi.fn(),
    playSubBass: vi.fn(),
    playError: vi.fn(),
  },
}));

describe("CreateDiaryEntryModal — Formulario Simple de 1 Pantalla", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renderiza en modo 'Agendar salida' en una sola pantalla con selector de perfil y fecha", () => {
    render(<CreateDiaryEntryModal onClose={mockOnClose} />);

    expect(screen.getAllByText(/Agendar salida/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/¿Con quién\?/i)).toBeInTheDocument();
    expect(screen.getByText(/Cuándo y dónde/i)).toBeInTheDocument();
    expect(screen.queryByText(/Paso 1 de 2/i)).not.toBeInTheDocument();
  });

  it("permite filtrar por 'Favoritos' en el selector de perfiles", () => {
    render(<CreateDiaryEntryModal onClose={mockOnClose} />);

    const favToggle = screen.getByTestId("diary-modal-toggle-only-favorites");
    expect(favToggle).toBeInTheDocument();

    expect(screen.getByText("KLAUS_030")).toBeInTheDocument();
    expect(screen.getByText("RECEPTOR_V")).toBeInTheDocument();

    fireEvent.click(favToggle);
    expect(screen.getByText("KLAUS_030")).toBeInTheDocument();
    expect(screen.queryByText("RECEPTOR_V")).not.toBeInTheDocument();
  });

  it("permite seleccionar perfil y agendar directamente sin wizard de 2 pasos", () => {
    render(<CreateDiaryEntryModal onClose={mockOnClose} />);

    fireEvent.click(screen.getByRole("button", { name: /Seleccionar a KLAUS_030/i }));
    fireEvent.click(screen.getByTestId("diary-modal-submit-btn"));

    expect(mockAddDiaryEntry).toHaveBeenCalledTimes(1);
    expect(mockAddDiaryEntry).toHaveBeenCalledWith(
      expect.objectContaining({
        isUpcoming: true,
        person: expect.objectContaining({
          profileId: "vessel-01",
          codename: "KLAUS_030",
        }),
      })
    );
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it("permite conmutar a 'Registrar encuentro', calificar con estrellas y guardar en historial", () => {
    render(<CreateDiaryEntryModal onClose={mockOnClose} />);

    fireEvent.click(screen.getByTestId("diary-modal-tab-log"));

    expect(screen.getByText(/¿Da para revancha\?|¿Repetirías\?/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Calificar con 5 estrellas/i }));
    fireEvent.click(screen.getByTestId("diary-modal-submit-btn"));

    expect(mockAddDiaryEntry).toHaveBeenCalledTimes(1);
    expect(mockAddDiaryEntry).toHaveBeenCalledWith(
      expect.objectContaining({
        isUpcoming: false,
        satisfaction: expect.objectContaining({
          overallScore: 5,
          expectationsRating: 5,
          wouldRepeat: "yes",
        }),
      })
    );
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });
});
