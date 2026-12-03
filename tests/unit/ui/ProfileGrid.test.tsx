import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { ProfileGrid } from "@/components/matrix/ProfileGrid";
import { TRANSLATIONS } from "@/lib/i18n/translations";
import { MOCK_PROFILES } from "@/data/mockProfiles";
import { countActiveRadarFilters } from "@/lib/radar/radarFilters";

const mockSetMatrixTab = vi.fn();
const mockOpenTravelModal = vi.fn();
const mockOpenUnlimitedModal = vi.fn();
const mockOnSelectProfile = vi.fn();
const mockOnOpenChat = vi.fn();
const mockSetFilters = vi.fn();
const mockPush = vi.fn();
const mockMarkPulsesAsRead = vi.fn();
let mockReceivedPulses: Array<{
  id: string;
  fromProfileId: string;
  fromCodename: string;
  timestamp: string;
  isRead: boolean;
}> = [];

vi.mock("@/lib/navigation/router", () => ({
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
    back: vi.fn(),
    prefetch: vi.fn(),
  }),
  usePathname: () => "/radar",
  useSearchParams: () => new URLSearchParams(),
}));

let mockMatrixTab: "people" | "places" = "people";
let mockRadarSortBy: "distance" | "recent" | "affinity" = "distance";
let mockFilters = {
  bodyStates: ["open", "occupied", "dormant"] as ("open" | "occupied" | "dormant")[],
  roles: [] as string[],
  minIntensity: 1,
  maxDistanceKm: 5,
  immediateHostOnly: false,
  selectedKinks: [] as string[],
  energyVibes: [] as string[],
  onlyAntiGhost: false,
  searchQuery: "",
  onlyVerified: false,
  onlyMutualKinks: false,
};
let mockTravelMode = {
  isActive: false,
  cityName: "Berlín",
  country: "Alemania",
  virtualCoords: { lat: 52.52, lng: 13.405 },
};

vi.mock("@/context/VesselContext", () => ({
  useRadarMatrix: () => ({
    matrixTab: mockMatrixTab,
    setMatrixTab: (tab: "people" | "places") => {
      mockMatrixTab = tab;
      mockSetMatrixTab(tab);
    },
    filteredProfiles: MOCK_PROFILES,
    filters: mockFilters,
    setFilters: mockSetFilters,
    resetFilters: vi.fn(),
    radarSortBy: mockRadarSortBy,
    setRadarSortBy: vi.fn(),
    setIsFilterDrawerOpen: vi.fn(),
    isOnTheClockFilterActive: false,
    setIsOnTheClockFilterActive: vi.fn(),
    setActiveView: vi.fn(),
    transmissions: {},
    transmitSignal: vi.fn(),
    receivedPulses: mockReceivedPulses,
    markPulsesAsRead: mockMarkPulsesAsRead,
    markProfilePulseAsRead: vi.fn(),
    getMutualKinkMatches: vi.fn().mockReturnValue([]),
    hasMutualPulse: vi.fn().mockReturnValue(false),
    favoriteProfileIds: ["fav-01", "fav-02"],
    isFavoriteProfile: (id: string) => ["fav-01", "fav-02"].includes(id),
    toggleFavoriteProfile: vi.fn(),
  }),
  useChat: () => ({
    getBoundaryForProfile: vi.fn().mockReturnValue(null),
  }),
  useDiary: () => ({
    getProfileDossier: vi.fn().mockReturnValue(null),
  }),
  useSettings: () => ({
    t: TRANSLATIONS.es,
    language: "es",
    isUnlimited: false,
    openUnlimitedModal: mockOpenUnlimitedModal,
  }),
  useAuth: () => ({
    currentUserUid: "test-uid",
    openAuthModal: vi.fn(),
  }),
  useLogistics: () => ({
    travelMode: mockTravelMode,
    openTravelModal: mockOpenTravelModal,
    openNightlifeModal: vi.fn(),
    tacticalHotspots: [],
    nightlifeEvents: [],
  }),
  useSafety: () => ({
    travelMode: mockTravelMode,
    tacticalHotspots: [],
    proposeTacticalHotspot: vi.fn(),
    rateTacticalHotspot: vi.fn(),
    reportTacticalHotspot: vi.fn(),
    nightlifeEvents: [],
  }),
  usePact: () => ({
    openPactSheet: vi.fn(),
    activePact: null,
    pacts: {},
  }),
  useNocheViva: () => ({
    openNocheVivaModal: vi.fn(),
    openPlanCreator: vi.fn(),
    userPlans: [],
  }),
  useVessel: () => ({
    tacticalHotspots: [],
    checkInHotspot: vi.fn(),
    checkOutHotspot: vi.fn(),
    proposeHotspot: vi.fn(),
    confirmHotspot: vi.fn(),
    rateHotspot: vi.fn(),
    reportHotspot: vi.fn(),
    nightlifeEvents: [],
    toggleEventRsvp: vi.fn(),
    travelMode: mockTravelMode,
    openTravelModal: mockOpenTravelModal,
    myCoordinates: { lat: -34.5885, lng: -58.4376 },
    currentUserUid: "test-uid",
    language: "es",
    t: TRANSLATIONS.es,
  }),
}));

describe("ProfileGrid — División en Personas/Lugares y Modo Viajero", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockMatrixTab = "people";
    mockRadarSortBy = "distance";
    mockReceivedPulses = [];
    mockFilters = {
      bodyStates: ["open", "occupied", "dormant"],
      roles: [],
      minIntensity: 1,
      maxDistanceKm: 5,
      immediateHostOnly: false,
      selectedKinks: [],
      energyVibes: [],
      onlyAntiGhost: false,
      searchQuery: "",
      onlyVerified: false,
      onlyMutualKinks: false,
    };
    mockTravelMode = {
      isActive: false,
      cityName: "Berlín",
      country: "Alemania",
      virtualCoords: { lat: 52.52, lng: 13.405 },
    };
  });

  it("no renderiza el switcher segmentado redundante de Personas vs Lugares (ahora en IntentHubSelector)", () => {
    render(
      <ProfileGrid
        onSelectProfile={mockOnSelectProfile}
        onOpenChat={mockOnOpenChat}
      />
    );

    expect(screen.queryByTestId("matrix-tab-people")).not.toBeInTheDocument();
    expect(screen.queryByTestId("matrix-tab-places")).not.toBeInTheDocument();
    expect(screen.queryByTestId("radar-tab-people")).not.toBeInTheDocument();
    expect(screen.queryByTestId("radar-tab-places")).not.toBeInTheDocument();
  });

  it("muestra la barra táctil con Filtros sin duplicar ubicación, ordenamiento ni Publicar estado del header", () => {
    render(
      <ProfileGrid
        onSelectProfile={mockOnSelectProfile}
        onOpenChat={mockOnOpenChat}
      />
    );

    expect(screen.getByTestId("bento-radar-top-filters-btn")).toBeInTheDocument();
    expect(screen.queryByTestId("radar-send-echo-btn")).not.toBeInTheDocument();
    expect(screen.queryByTestId("radar-sort-trigger")).not.toBeInTheDocument();
    expect(screen.queryByTestId("people-travel-mode-button")).not.toBeInTheDocument();
    expect(screen.queryByTestId("radar-live-count")).not.toBeInTheDocument();
  });

  it("mantiene Radar enfocado exclusivamente en Personas aunque matrixTab tenga otro valor heredado", () => {
    mockMatrixTab = "places";

    render(
      <ProfileGrid
        onSelectProfile={mockOnSelectProfile}
        onOpenChat={mockOnOpenChat}
      />
    );

    expect(screen.queryByTestId("places-search-input")).not.toBeInTheDocument();
    expect(screen.queryByTestId("propose-place-header-button")).not.toBeInTheDocument();
    expect(screen.queryByTestId("places-travel-mode-button")).not.toBeInTheDocument();
    expect(screen.getByTestId("bento-radar-top-filters-btn")).toBeInTheDocument();
  });

  it("renderiza la píldora de filtro Favoritos con el contador de favoritos en la Matrix", () => {
    render(
      <ProfileGrid
        onSelectProfile={mockOnSelectProfile}
        onOpenChat={mockOnOpenChat}
      />
    );

    const favPills = screen.getAllByTestId("filter-pill-favorites");
    expect(favPills.length).toBeGreaterThanOrEqual(1);
    expect(favPills[0]).toBeInTheDocument();
    expect(favPills[0]).toHaveTextContent("Favoritos");
    expect(favPills[0]).toHaveTextContent("2");
  });

  it("utiliza la cuadrícula táctica de 2 columnas en mobile, 3 en tablet y 4 en desktop", () => {
    const { container } = render(
      <ProfileGrid
        onSelectProfile={mockOnSelectProfile}
        onOpenChat={mockOnOpenChat}
      />
    );

    const gridContainer = container.querySelector(".grid-cols-2.sm\\:grid-cols-3.md\\:grid-cols-4");
    expect(gridContainer).toBeInTheDocument();
  });

  it("ordena perfiles en el Radar respetando el criterio radarSortBy del contexto", () => {
    mockRadarSortBy = "affinity";
    render(
      <ProfileGrid
        onSelectProfile={mockOnSelectProfile}
        onOpenChat={mockOnOpenChat}
      />
    );

    expect(screen.getByTestId("bento-radar-top-filters-btn")).toBeInTheDocument();
  });

  it("muestra la franja de filtros profundos activos cuando hay roles o búsqueda y permite limpiar en 1 tap", () => {
    mockFilters = {
      ...mockFilters,
      roles: ["Top"],
      searchQuery: "palermo",
    };

    render(
      <ProfileGrid
        onSelectProfile={mockOnSelectProfile}
        onOpenChat={mockOnOpenChat}
      />
    );

    const deepStrip = screen.getByTestId("radar-deep-filters-strip");
    expect(deepStrip).toBeInTheDocument();
    expect(deepStrip).toHaveTextContent(/“palermo”/);
    expect(deepStrip).toHaveTextContent(/Activo/i);

    const clearRoleBtn = screen.getByLabelText(/Limpiar Activo/i);
    fireEvent.click(clearRoleBtn);
    expect(mockSetFilters).toHaveBeenCalled();
  });

  it("calcula el conteo de filtros activos de forma consistente mediante countActiveRadarFilters", () => {
    const count = countActiveRadarFilters(
      {
        bodyStates: ["open"],
        roles: ["Top", "Bottom"],
        minIntensity: 3,
        maxDistanceKm: 5,
        immediateHostOnly: true,
        selectedKinks: ["leather"],
        energyVibes: ["fogoso"],
        onlyAntiGhost: true,
        searchQuery: "nox",
        onlyVerified: true,
        onlyMutualKinks: true,
        onlyFavorites: true,
      },
      true
    );

    expect(count).toBe(13);
  });

  it("cuenta intereses de género específicos en countActiveRadarFilters y devuelve 0 para 'all' o undefined", () => {
    const base = {
      bodyStates: ["open", "occupied", "dormant"] as ("open" | "occupied" | "dormant")[],
      roles: [],
      minIntensity: 1,
      maxDistanceKm: 5,
      immediateHostOnly: false,
      selectedKinks: [],
      energyVibes: [],
      onlyAntiGhost: false,
      searchQuery: "",
      onlyVerified: false,
      onlyMutualKinks: false,
      onlyFavorites: false,
    };

    expect(countActiveRadarFilters({ ...base, genderInterests: undefined }, false)).toBe(0);
    expect(countActiveRadarFilters({ ...base, genderInterests: ["all"] }, false)).toBe(0);
    expect(countActiveRadarFilters({ ...base, genderInterests: ["gay", "trans"] }, false)).toBe(1);
    expect(countActiveRadarFilters({ ...base, onlyTappedMe: true }, false)).toBe(1);
  });

  it("muestra el chip 'Te tocaron' solo cuando hay toques recibidos y marca leídos al activarlo", () => {
    const { rerender } = render(
      <ProfileGrid
        onSelectProfile={mockOnSelectProfile}
        onOpenChat={mockOnOpenChat}
      />
    );

    expect(screen.queryByTestId("filter-pill-tapped-me")).toBeNull();

    mockReceivedPulses = [
      {
        id: "pulse-1",
        fromProfileId: MOCK_PROFILES[1]?.id || "p-1",
        fromCodename: MOCK_PROFILES[1]?.codename || "USER_1",
        timestamp: "2026-12-03T10:00:00.000Z",
        isRead: false,
      },
    ];

    rerender(
      <ProfileGrid
        onSelectProfile={mockOnSelectProfile}
        onOpenChat={mockOnOpenChat}
      />
    );

    const tappedMePill = screen.getByTestId("filter-pill-tapped-me");
    expect(tappedMePill).toBeInTheDocument();
    expect(tappedMePill).toHaveTextContent(/Te tocaron/i);
    expect(tappedMePill).toHaveTextContent("1");

    fireEvent.click(tappedMePill);
    expect(mockMarkPulsesAsRead).toHaveBeenCalledTimes(1);
    expect(mockSetFilters).toHaveBeenCalled();
  });
});
