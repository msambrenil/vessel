import { describe, it, expect, vi, beforeEach } from "vitest";
import React, { act } from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { BrutalistNav } from "@/components/navigation/BrutalistNav";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";

const mockSetActiveView = vi.fn();
let mockChatMessages: Record<string, any[]> = {};
let mockUnreadPulsesCount = 0;
let mockNocheVivaEnabled = false;

vi.mock("@/context/VesselContext", () => ({
  useRadarMatrix: () => ({
    activeView: "grid",
    setActiveView: mockSetActiveView,
    unreadPulsesCount: mockUnreadPulsesCount,
  }),
  useSettings: () => ({
    language: "es",
    featureFlags: {
      nocheVivaEnabled: mockNocheVivaEnabled,
      duoModeEnabled: false,
    },
    t: {
      nav: {
        grid: "Matrix",
        pulses: "Toques",
        chat: "Chats",
        diary: "Diario",
        account: "Perfil",
      },
    },
  }),
  useChat: () => {
    const unread = Object.values(mockChatMessages).reduce(
      (acc, msgs) =>
        acc + msgs.filter((m) => m.senderId !== "me" && m.senderId !== "system" && !m.isRead).length,
      0
    );
    return {
      chatMessages: mockChatMessages,
      unreadMessagesCount: unread,
    };
  },
  useDiary: () => ({
    diaryEntries: [],
  }),
  useSignal: () => ({
    mySignal: null,
    isSignalActive: false,
    isSignalBoosted: false,
    remainingMinutes: 0,
    viewMode: "tide",
    setViewMode: vi.fn(),
    isSignalCreatorOpen: false,
    setIsSignalCreatorOpen: vi.fn(),
    isRadialMenuOpen: false,
    setIsRadialMenuOpen: vi.fn(),
    emitSignal: vi.fn(),
    quickEmitSignal: vi.fn(),
    activateSignalFlash: vi.fn(),
    deactivateSignal: vi.fn(),
    tideCards: [],
    activeTideIndex: 0,
    setActiveTideIndex: vi.fn(),
  }),
}));

let mockPathname = "/";
let mockSearchParams = new URLSearchParams();
const mockPush = vi.fn();

vi.mock("@/lib/navigation/router", async () => {
  const React = await import("react");
  const MockLink = ({ children, href, to, prefetch: _prefetch, ...rest }: any) =>
    React.createElement("a", { href: to ?? href ?? "/", ...rest }, children);
  return {
    default: MockLink,
    Link: MockLink,
    useRouter: () => ({
      push: mockPush,
      replace: vi.fn(),
      prefetch: vi.fn(),
      back: vi.fn(),
      forward: vi.fn(),
      refresh: vi.fn(),
    }),
    usePathname: () => mockPathname,
    useSearchParams: () => mockSearchParams,
  };
});

describe("BrutalistNav — Navegación Principal Shell 3.0", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockChatMessages = {};
    mockUnreadPulsesCount = 0;
    mockPathname = "/";
    mockSearchParams = new URLSearchParams();
    mockNocheVivaEnabled = false;
  });

  it("debe renderizar la navegación canónica de 4 nodos (Radar, Mensajes, Agenda, Perfil) cuando Noche Viva está desactivada", async () => {
    await act(async () => {
      render(<BrutalistNav />);
    });
    expect(screen.getByRole("link", { name: /Radar/i })).toHaveAttribute("href", "/radar");
    expect(screen.getByRole("link", { name: /Mensajes/i })).toHaveAttribute("href", "/chat");
    expect(screen.getByRole("link", { name: /Agenda/i })).toHaveAttribute("href", "/diary");
    expect(screen.queryByRole("link", { name: /Noche/i })).toBeNull();
    expect(screen.getByRole("link", { name: /Perfil/i })).toHaveAttribute("href", "/account");
  });

  it("debe renderizar los 5 nodos incluyendo Noche cuando nocheVivaEnabled es true", async () => {
    mockNocheVivaEnabled = true;
    await act(async () => {
      render(<BrutalistNav />);
    });
    expect(screen.getByRole("link", { name: /Noche/i })).toHaveAttribute("href", "/nightlife");
  });

  it("debe disparar setActiveView y audioEngine.playPulse al presionar Mensajes", async () => {
    const playPulseSpy = vi.spyOn(audioEngine, "playPulse");
    await act(async () => {
      render(<BrutalistNav />);
    });

    const hilosTab = screen.getByRole("link", { name: /Mensajes/i });
    fireEvent.click(hilosTab);

    expect(mockSetActiveView).toHaveBeenCalledWith("chat");
    expect(playPulseSpy).toHaveBeenCalledTimes(1);
  });

  it("debe mostrar el badge de mensajes sin leer en Mensajes cuando hay mensajes nuevos", async () => {
    mockUnreadPulsesCount = 0;
    mockChatMessages = {
      user1: [
        { id: "m1", senderId: "user1", text: "Hola", isRead: false, createdAt: "2026-10-09" },
        { id: "m2", senderId: "user1", text: "¿Pinta hoy?", isRead: false, createdAt: "2026-10-09" },
      ],
    };
    await act(async () => {
      render(<BrutalistNav />);
    });
    expect(screen.getByText("2")).toBeInTheDocument();
  });

  it("el badge en Mensajes refleja solo mensajes sin leer sin sumar toques", async () => {
    mockUnreadPulsesCount = 3;
    mockChatMessages = {
      user1: [
        { id: "m1", senderId: "user1", text: "Hola", isRead: false, createdAt: "2026-10-09" },
        { id: "m2", senderId: "user1", text: "¿Pinta hoy?", isRead: false, createdAt: "2026-10-09" },
      ],
    };
    await act(async () => {
      render(<BrutalistNav />);
    });
    const badge = screen.getByTestId("hilos-unread-badge");
    expect(badge).toBeInTheDocument();
    expect(badge.textContent).toBe("2");
    expect(badge).toHaveAttribute("title", "2 mensajes sin leer");
  });

  it("debe activar Mensajes y llamar a setActiveView('chat') cuando la ruta es /chat", async () => {
    mockPathname = "/chat";
    render(<BrutalistNav />);

    expect(screen.getByRole("link", { name: /^Mensajes$/i })).toHaveAttribute("aria-current", "page");
    expect(mockSetActiveView).toHaveBeenCalledWith("chat");
  });

  it("debe activar Agenda y llamar a setActiveView('diary') cuando la ruta es /diary", async () => {
    mockPathname = "/diary";
    render(<BrutalistNav />);

    expect(screen.getByRole("link", { name: /Agenda/i })).toHaveAttribute("aria-current", "page");
    expect(mockSetActiveView).toHaveBeenCalledWith("diary");
  });

  it("debe activar Radar cuando la ruta es /radar o /", async () => {
    mockPathname = "/radar";
    render(<BrutalistNav />);

    expect(screen.getByRole("link", { name: /Radar/i })).toHaveAttribute("aria-current", "page");
  });

  it("debe activar Noche y llamar a setActiveView('nightlife') cuando la ruta es /nightlife y nocheVivaEnabled es true", async () => {
    mockNocheVivaEnabled = true;
    mockPathname = "/nightlife";
    render(<BrutalistNav />);

    expect(screen.getByRole("link", { name: /Noche/i })).toHaveAttribute("aria-current", "page");
    expect(mockSetActiveView).toHaveBeenCalledWith("nightlife");
  });

  it("debe activar Perfil y llamar a setActiveView('account') cuando la ruta es /account", async () => {
    mockPathname = "/account";
    render(<BrutalistNav />);

    expect(screen.getByRole("link", { name: /Perfil/i })).toHaveAttribute("aria-current", "page");
    expect(mockSetActiveView).toHaveBeenCalledWith("account");
  });

  it("aplica concentricidad matemática (28px -> 22px) con liquid-glass-chrome y gema sin animate-pulse infinito", async () => {
    mockChatMessages = {
      user1: [
        { id: "m1", senderId: "user1", text: "Hola", isRead: false, createdAt: "2026-10-09" },
      ],
    };
    const { container } = render(<BrutalistNav />);

    const dock = container.querySelector(".liquid-glass-chrome");
    expect(dock).not.toBeNull();
    expect(dock?.className).toContain("rounded-[28px]");
    expect(dock?.className).toContain("p-1.5");

    const radarLink = screen.getByRole("link", { name: /Radar/i });
    expect(radarLink.className).toContain("rounded-[22px]");

    const badge = screen.getByTestId("hilos-unread-badge");
    expect(badge.className).not.toContain("animate-pulse");
  });

  it("usa tokens semánticos Dual-Appearance (text-glass-secondary) en nodos inactivos para preservar contraste WCAG AA en Modo Claro", () => {
    mockPathname = "/radar";
    render(<BrutalistNav />);

    const hilosLink = screen.getByRole("link", { name: /Mensajes/i });
    expect(hilosLink.innerHTML).toContain("text-glass-secondary");
    expect(hilosLink.innerHTML).not.toContain("text-slate-200");
  });

  it("ancla el rail desktop arriba (lg:top-4) con el logo VESSEL arriba del menú y se retrae en mobile cuando isHiddenByKeyboard es true", () => {
    mockPathname = "/chat";
    const { rerender } = render(
      <BrutalistNav hasTopHeader={false} isHiddenByKeyboard={false} />
    );

    const nav = screen.getByRole("navigation");
    expect(nav.className).toContain("lg:top-4");
    expect(nav.className).not.toContain("translate-y-full");

    const desktopLogo = screen.getByTestId("desktop-rail-logo");
    expect(desktopLogo).toBeInTheDocument();
    fireEvent.click(desktopLogo);
    expect(mockPush).toHaveBeenCalledWith("/radar");

    rerender(<BrutalistNav hasTopHeader={true} isHiddenByKeyboard={true} />);
    const navRetracted = screen.getByRole("navigation", { hidden: true });
    expect(navRetracted.className).toContain("lg:top-4");
    expect(navRetracted.className).toContain("translate-y-full");
    expect(navRetracted.getAttribute("data-keyboard-hidden")).toBe("true");
  });

  it("ajusta el ancho del rail desktop (xl:w-[192px]), elimina submenú en Radar y despliega solo el submenú de la opción activa", () => {
    mockPathname = "/radar";
    const { rerender } = render(<BrutalistNav />);

    const nav = screen.getByRole("navigation");
    expect(nav.className).toContain("lg:bottom-4");
    expect(nav.className).toContain("xl:w-[192px]");

    // En /radar no debe haber submenú en Radar ni en los demás ítems inactivos
    expect(screen.queryByTestId("desktop-submenu-grid")).toBeNull();
    expect(screen.queryByTestId("desktop-submenu-chat")).toBeNull();
    expect(screen.queryByTestId("desktop-submenu-diary")).toBeNull();
    expect(screen.queryByTestId("desktop-submenu-account")).toBeNull();

    // En /chat solo despliega el submenú de Mensajes (Chats y Grupos, sin Toques)
    mockPathname = "/chat";
    mockSearchParams = new URLSearchParams("tab=groups");
    rerender(<BrutalistNav />);
    expect(screen.getByTestId("desktop-submenu-chat")).toBeInTheDocument();
    expect(screen.queryByTestId("desktop-submenu-diary")).toBeNull();
    expect(screen.queryByTestId("desktop-submenu-account")).toBeNull();
    expect(screen.getByRole("link", { name: "Chats" })).toHaveAttribute("href", "/chat");
    const groupsLink = screen.getByRole("link", { name: "Grupos" });
    expect(groupsLink).toHaveAttribute("href", "/chat?tab=groups");
    expect(groupsLink).toHaveAttribute("aria-current", "page");
    expect(screen.queryByRole("link", { name: "Toques" })).toBeNull();

    // En /diary solo despliega el submenú de Agenda
    mockPathname = "/diary";
    mockSearchParams = new URLSearchParams();
    rerender(<BrutalistNav />);
    expect(screen.getByTestId("desktop-submenu-diary")).toBeInTheDocument();
    expect(screen.queryByTestId("desktop-submenu-chat")).toBeNull();
    expect(screen.getByRole("link", { name: "Nueva cita" })).toHaveAttribute("href", "/diary/new");
    expect(screen.getByRole("link", { name: "Aviso anónimo ETS" })).toHaveAttribute("href", "/diary/exposure");

    // En /account solo despliega el submenú de Perfil
    mockPathname = "/account";
    rerender(<BrutalistNav />);
    expect(screen.getByTestId("desktop-submenu-account")).toBeInTheDocument();
    expect(screen.queryByTestId("desktop-submenu-diary")).toBeNull();
    expect(screen.getByRole("link", { name: "Salud y Seguridad" })).toHaveAttribute("href", "/account/security");
    expect(screen.getByRole("link", { name: "Morbos" })).toHaveAttribute("href", "/account/kinks");
    expect(screen.getByRole("link", { name: "Testimonios" })).toHaveAttribute("href", "/account/testimonials");
    expect(screen.getByRole("link", { name: "Quién te vio" })).toHaveAttribute("href", "/account/views");
    expect(screen.getByRole("link", { name: "Ajustes" })).toHaveAttribute("href", "/account/settings");
  });
});
