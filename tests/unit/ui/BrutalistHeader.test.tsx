import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { BrutalistHeader } from "@/components/brand/BrutalistHeader";
import { VesselLogo } from "@/components/brand/VesselLogo";
import { TRANSLATIONS } from "@/lib/i18n/translations";

const mockPush = vi.fn();
let mockPathname = "/radar";
vi.mock("@/lib/navigation/router", () => ({
  useRouter: () => ({
    push: mockPush,
  }),
  usePathname: () => mockPathname,
}));

vi.mock("@/lib/ui/viewTransitions", () => ({
  safeStartViewTransition: (cb: () => void) => cb(),
}));

const mockUpdateAppSettings = vi.fn();
const mockSetActiveChatProfileId = vi.fn();
const mockSetRadarSortBy = vi.fn();
let mockRadarSortBy: "distance" | "recent" | "affinity" = "distance";
let mockTravelMode = { isActive: false, cityName: "Río Cuarto", country: "Argentina" };

const mockAudioEngine = vi.hoisted(() => ({
  playPulse: vi.fn(),
  triggerTacticalPulse: vi.fn(),
  playSubBass: vi.fn(),
  playStateSwitch: vi.fn(),
  getIsAudioUnlocked: vi.fn(() => true),
  subscribeAudioUnlocked: vi.fn(() => () => {}),
  unlockAudioOnUserGesture: vi.fn(async () => {}),
}));

vi.mock("@/lib/audio/SubBassAudioEngine", () => ({
  audioEngine: mockAudioEngine,
}));

let mockIsAuthenticated = false;
let mockActiveRendezvous: { profileId: string; profileCodename: string } | null = null;
let mockHarmReductionSession: { isActive: boolean } | null = null;

vi.mock("@/context/VesselContext", () => {
  const getMockState = () => ({
    activeRendezvous: mockActiveRendezvous,
    setActiveChatProfileId: mockSetActiveChatProfileId,
    myProfile: {
      codename: "ALEX_TACTICAL",
      verification: { isVerified: false },
    },
    authUser: mockIsAuthenticated ? { email: "alex@vessel.app", uid: "user-123" } : null,
    isAuthenticated: mockIsAuthenticated,
    harmReductionSession: mockHarmReductionSession,
    appSettings: { soundEnabled: true },
    updateAppSettings: mockUpdateAppSettings,
    radarSortBy: mockRadarSortBy,
    setRadarSortBy: mockSetRadarSortBy,
    filteredProfiles: [
      {
        id: "p-1",
        bodyState: "open",
        onTheClock: {
          isActive: true,
          expiresAt: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
        },
      },
      { id: "p-2", bodyState: "dormant" },
    ],
    travelMode: mockTravelMode,
    language: "es",
    t: TRANSLATIONS.es,
  });

  return {
    useVessel: getMockState,
    useSettings: getMockState,
    useAuth: getMockState,
    useSafety: getMockState,
    useRadarMatrix: getMockState,
    useChat: getMockState,
    useLogistics: getMockState,
    useDiary: getMockState,
  };
});

describe("BrutalistHeader — Cabecera Táctica Zero-Modal (Fase 5)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockPathname = "/radar";
    mockIsAuthenticated = false;
    mockActiveRendezvous = null;
    mockHarmReductionSession = null;
    mockRadarSortBy = "distance";
    mockTravelMode = { isActive: false, cityName: "Río Cuarto", country: "Argentina" };
  });

  it("renderiza la marca VESSEL sin clutter (ni toggles de audio, seguridad o menú de perfil)", () => {
    render(<BrutalistHeader />);

    expect(screen.getByTitle(/VESSEL · Radar/i)).toBeInTheDocument();
    expect(screen.queryByLabelText(/Silenciar audio/i)).toBeNull();
    expect(screen.queryByLabelText(/Cuidado y Reducción de Daños/i)).toBeNull();
    expect(screen.queryByTestId("header-user-menu-btn")).toBeNull();
  });

  it("al hacer clic en el logo de VESSEL, navega a /radar", () => {
    render(<BrutalistHeader />);

    const logo = screen.getByTitle(/VESSEL · Radar/i);
    fireEvent.click(logo);

    expect(mockPush).toHaveBeenCalledWith("/radar");
    expect(mockAudioEngine.playPulse).toHaveBeenCalled();
  });

  it("no renderiza botón de Pase QR en la cabecera global descongestionada", () => {
    render(<BrutalistHeader />);

    expect(screen.queryByLabelText(/Mi Pase QR/i)).toBeNull();
  });

  it("muestra la píldora de ubicación de encuentro (PIN) activa y navega al chat al pulsar", () => {
    mockActiveRendezvous = {
      profileId: "profile-nico-99",
      profileCodename: "NICO_PALERMO",
    };
    render(<BrutalistHeader />);

    const pinBtn = screen.getByTitle(/Punto de Encuentro Activo con NICO_PALERMO/i);
    expect(pinBtn).toBeInTheDocument();

    fireEvent.click(pinBtn);
    expect(mockSetActiveChatProfileId).toHaveBeenCalledWith("profile-nico-99");
    expect(mockPush).toHaveBeenCalledWith("/chat/profile-nico-99");
  });

  it("aplica condensación óptica Liquid Glass cuando isCompact es true", () => {
    mockIsAuthenticated = true;
    const { container, rerender } = render(<BrutalistHeader isCompact={false} />);

    const header = container.querySelector("header");
    expect(header).toHaveAttribute("data-compact", "false");
    expect(container.querySelector(".liquid-glass-chrome")?.className).toContain("h-[48px]");

    rerender(<BrutalistHeader isCompact={true} />);
    expect(header).toHaveAttribute("data-compact", "true");
    expect(container.querySelector(".liquid-glass-chrome")?.className).toContain("h-[44px]");
  });

  it("renderiza el logo oficial logonuevo.svg con wordmark completo y logonuevo-mark.svg en modo compacto", () => {
    const { rerender } = render(<VesselLogo size={28} />);
    const fullImg = screen.getByAltText("VESSEL");
    expect(fullImg).toHaveAttribute("src", "/brand/logonuevo.svg");

    rerender(<VesselLogo size={20} showWordmark={false} />);
    const markImg = screen.getByAltText("VESSEL");
    expect(markImg).toHaveAttribute("src", "/brand/logonuevo-mark.svg");
  });

  it("en /radar renderiza Proximidad y Publicar estado alineados a la derecha y permite cambiar orden o publicar", () => {
    render(<BrutalistHeader />);

    const sortTrigger = screen.getByTestId("radar-sort-trigger");
    expect(sortTrigger).toHaveTextContent(/Proximidad/i);
    expect(sortTrigger.querySelector("span")?.className).toContain("hidden sm:inline");
    fireEvent.click(sortTrigger);

    const affinityOption = screen.getByText("Mayor afinidad");
    fireEvent.click(affinityOption);
    expect(mockSetRadarSortBy).toHaveBeenCalledWith("affinity");

    const echoBtn = screen.getByTestId("radar-send-echo-btn");
    expect(echoBtn).toHaveTextContent(/Publicar estado/i);
    fireEvent.click(echoBtn);
    expect(mockPush).toHaveBeenCalledWith("/radar/echo");
  });

  it("en /radar muestra el botón de zona/Modo Viajero y el contador en vivo junto al logo", () => {
    mockTravelMode = { isActive: true, cityName: "Río Cuarto", country: "Argentina" };
    render(<BrutalistHeader />);

    const travelBtn = screen.getByTestId("people-travel-mode-button");
    expect(travelBtn).toHaveTextContent("Río Cuarto");
    expect(travelBtn.className).toContain("hidden md:inline-flex");

    const liveCount = screen.getByTestId("radar-live-count");
    expect(liveCount).toHaveTextContent(/2 activos/i);
    expect(liveCount).toHaveTextContent(/1 ya/i);

    fireEvent.click(travelBtn);
    expect(mockPush).toHaveBeenCalledWith("/radar/travel");
  });

  it("oculta el logo en desktop dentro de BrutalistHeader (lg:hidden) y oculta todo el header en rutas sin controles como /chat", () => {
    mockPathname = "/radar";
    const { container, rerender } = render(<BrutalistHeader />);
    const logoBtn = screen.getByTitle(/VESSEL · Radar/i);
    expect(logoBtn.className).toContain("lg:hidden");
    const radarHeader = container.querySelector("header");
    expect(radarHeader?.className).not.toContain("lg:hidden");

    mockPathname = "/chat";
    rerender(<BrutalistHeader />);
    const chatHeader = container.querySelector("header");
    expect(chatHeader?.className).toContain("lg:hidden");
  });

  it("en /radar muestra la píldora Unlimited para usuarios gratuitos y navega a /upgrade", () => {
    mockPathname = "/radar";
    render(<BrutalistHeader />);

    const upgradeBtn = screen.getByTestId("header-upgrade-btn");
    expect(upgradeBtn).toBeInTheDocument();
    fireEvent.click(upgradeBtn);
    expect(mockPush).toHaveBeenCalledWith("/upgrade");
  });
});
