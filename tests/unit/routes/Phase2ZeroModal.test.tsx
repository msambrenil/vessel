import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";

const mockPush = vi.fn();

vi.mock("@/lib/navigation/router", () => ({
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
    back: vi.fn(),
    prefetch: vi.fn(),
  }),
  usePathname: () => "/radar/filters",
  useParams: () => ({}),
}));

vi.mock("@/lib/ui/viewTransitions", () => ({
  safeStartViewTransition: (cb: () => void) => cb(),
}));

let mockFiltersState: any = {};
const mockSetFilters = vi.fn();
const mockResetFilters = vi.fn();
const mockSetIsOnTheClock = vi.fn();

vi.mock("@/context/VesselContext", () => ({
  useRadarMatrix: () => ({
    filters: mockFiltersState,
    setFilters: mockSetFilters,
    resetFilters: mockResetFilters,
    filteredProfiles: [{ id: "u1" }, { id: "u2" }],
    isOnTheClockFilterActive: false,
    setIsOnTheClockFilterActive: mockSetIsOnTheClock,
  }),
  useSettings: () => ({
    language: "es",
    t: {
      kinks: {},
    },
  }),
  useNocheViva: () => ({
    isOrganizerEventsEnabled: true,
    isPlanCreatorOpen: false,
  }),
  useAuth: () => ({
    currentUserUid: "test_user_phase2",
    isAuthenticated: true,
    myProfile: null,
  }),
  useLogistics: () => ({
    nightlifeEvents: [
      {
        id: "ev1",
        name: "Fiesta Dosis",
        venueName: "Under Club",
        neighborhood: "Palermo",
        genre: "Techno",
        confirmedAttendees: [],
      },
    ],
  }),
}));

vi.mock("@/components/nightlife/CityPulseHeatMap", () => ({
  CityPulseHeatMap: () => <div data-testid="city-pulse-heatmap">HeatMap Content</div>,
}));

vi.mock("@/components/nightlife/UserPlansFeed", () => ({
  UserPlansFeed: () => <div data-testid="user-plans-feed">PlansFeed Content</div>,
}));

vi.mock("@/components/nightlife/PlanCreatorSheet", () => ({
  PlanCreatorSheet: () => <div data-testid="plan-creator-sheet">PlanCreator Content</div>,
}));

import RadarFiltersPage from "@/app/radar/filters/page";
import { NightlifeView } from "@/components/nightlife/NightlifeView";

describe("Zero-Modal — Fase 2 (Filtros Radar y Noche Viva)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFiltersState = {
      searchQuery: "",
      bodyStates: ["open", "occupied", "dormant"],
      roles: [],
      minIntensity: 1,
      immediateHostOnly: false,
      selectedKinks: [],
      energyVibes: [],
      substanceAtmospheres: [],
      onlyAntiGhost: false,
      onlyVerified: false,
      onlyMutualKinks: false,
      onlyFavorites: false,
    };
  });

  it("RadarFiltersPage debe renderizar los controles de filtro y permitir aplicar", () => {
    render(<RadarFiltersPage />);

    expect(screen.getByText("Filtros del Radar")).toBeInTheDocument();
    expect(screen.getByText(/Aplicar filtros \(2 perfiles\)/i)).toBeInTheDocument();

    // Toggle de Tiene lugar ya
    const hostFilter = screen.getByText("Tiene lugar ya");
    fireEvent.click(hostFilter);
    expect(mockSetFilters).toHaveBeenCalled();

    // Reset de filtros
    const resetBtn = screen.getByLabelText("Restablecer filtros");
    fireEvent.click(resetBtn);
    expect(mockResetFilters).toHaveBeenCalled();
    expect(mockSetIsOnTheClock).toHaveBeenCalledWith(false);

    // Botón de aplicar
    const applyBtn = screen.getByText(/Aplicar filtros/i);
    fireEvent.click(applyBtn);
    expect(mockPush).toHaveBeenCalledWith("/radar");
  });

  it("NightlifeView debe renderizar la vista de Noche Viva con tabs segmentadas", () => {
    render(<NightlifeView />);

    expect(screen.getByText("Noche Viva")).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /planes espontáneos/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /boliches & joda/i })).toBeInTheDocument();
  });
});
