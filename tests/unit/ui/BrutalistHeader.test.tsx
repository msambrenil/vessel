import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { BrutalistHeader } from "@/components/brand/BrutalistHeader";
import { TRANSLATIONS } from "@/lib/i18n/translations";

const mockPush = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
  }),
  usePathname: () => "/radar",
}));

vi.mock("@/lib/ui/viewTransitions", () => ({
  safeStartViewTransition: (cb: () => void) => cb(),
}));

const mockUpdateAppSettings = vi.fn();
const mockSetActiveChatProfileId = vi.fn();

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
    mockIsAuthenticated = false;
    mockActiveRendezvous = null;
    mockHarmReductionSession = null;
  });

  it("renderiza la marca VESSEL, toggle de audio, accesos directos y cápsula de usuario", () => {
    render(<BrutalistHeader />);

    expect(screen.getByTitle(/VESSEL · Matriz & Radar/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Silenciar audio/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Cuidado y Reducción de Daños/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Mi Pase QR/i)).toBeInTheDocument();
    expect(screen.getByTestId("header-user-menu-btn")).toBeInTheDocument();
    expect(screen.getByText(/Invitado/i)).toBeInTheDocument();
  });

  it("al hacer clic en el logo de VESSEL, navega a /radar", () => {
    render(<BrutalistHeader />);

    const logo = screen.getByTitle(/VESSEL · Matriz & Radar/i);
    fireEvent.click(logo);

    expect(mockPush).toHaveBeenCalledWith("/radar");
    expect(mockAudioEngine.playPulse).toHaveBeenCalled();
  });

  it("al hacer clic en el toggle de audio, conmuta soundEnabled y emite pulso", () => {
    render(<BrutalistHeader />);

    const audioBtn = screen.getByLabelText(/Silenciar audio/i);
    fireEvent.click(audioBtn);

    expect(mockUpdateAppSettings).toHaveBeenCalledWith({ soundEnabled: false });
    expect(mockAudioEngine.triggerTacticalPulse).toHaveBeenCalled();
  });

  it("al hacer clic en el escudo de seguridad, navega a /safety", () => {
    render(<BrutalistHeader />);

    const safetyBtn = screen.getByLabelText(/Cuidado y Reducción de Daños/i);
    fireEvent.click(safetyBtn);

    expect(mockPush).toHaveBeenCalledWith("/safety");
    expect(mockAudioEngine.playPulse).toHaveBeenCalled();
  });

  it("al hacer clic en el botón de Pase QR, navega a /account/qr", () => {
    render(<BrutalistHeader />);

    const qrBtn = screen.getByLabelText(/Mi Pase QR/i);
    fireEvent.click(qrBtn);

    expect(mockPush).toHaveBeenCalledWith("/account/qr");
    expect(mockAudioEngine.playSubBass).toHaveBeenCalledWith(65);
  });

  it("al hacer clic en la cápsula de usuario, navega a /account", () => {
    render(<BrutalistHeader />);

    const userBtn = screen.getByTestId("header-user-menu-btn");
    fireEvent.click(userBtn);

    expect(mockPush).toHaveBeenCalledWith("/account");
    expect(mockAudioEngine.playPulse).toHaveBeenCalled();
  });

  it("muestra la píldora de sesión activa cuando reducción de daños está en curso", () => {
    mockHarmReductionSession = { isActive: true };
    render(<BrutalistHeader />);

    const activePill = screen.getByTitle(/Asistente de Reducción de Daños Activo/i);
    expect(activePill).toBeInTheDocument();

    fireEvent.click(activePill);
    expect(mockPush).toHaveBeenCalledWith("/safety");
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

  it("aplica condensación óptica Liquid Glass cuando isCompact es true y Opción A en avatar móvil", () => {
    mockIsAuthenticated = true;
    const { container, rerender } = render(<BrutalistHeader isCompact={false} />);

    const header = container.querySelector("header");
    expect(header).toHaveAttribute("data-compact", "false");
    expect(container.querySelector(".liquid-glass-chrome")?.className).toContain("h-[52px]");

    const avatar = screen.getByTestId("header-user-avatar");
    expect(avatar).toBeInTheDocument();

    const codenameSpan = screen.getByText("ALEX_TACTICAL");
    expect(codenameSpan.className).toContain("hidden");
    expect(codenameSpan.className).toContain("sm:inline");

    rerender(<BrutalistHeader isCompact={true} />);
    expect(header).toHaveAttribute("data-compact", "true");
    expect(container.querySelector(".liquid-glass-chrome")?.className).toContain("h-[46px]");
  });
});
