import { describe, it, expect, vi, beforeEach } from "vitest";
import React, { act } from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { BrutalistNav } from "@/components/navigation/BrutalistNav";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";

const mockSetActiveView = vi.fn();
let mockChatMessages: Record<string, any[]> = {};
let mockUnreadPulsesCount = 0;

vi.mock("@/context/VesselContext", () => ({
  useRadarMatrix: () => ({
    activeView: "grid",
    setActiveView: mockSetActiveView,
    unreadPulsesCount: mockUnreadPulsesCount,
  }),
  useSettings: () => ({
    language: "es",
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

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
  }),
  usePathname: () => mockPathname,
  useSearchParams: () => new URLSearchParams(),
}));

describe("BrutalistNav — Navegación Principal Shell 3.0", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockChatMessages = {};
    mockUnreadPulsesCount = 0;
    mockPathname = "/";
  });

  it("debe renderizar la navegación canónica de 4 nodos (Radar, Hilos, Agenda, Noche) sin parpadeo SSR", async () => {
    await act(async () => {
      render(<BrutalistNav />);
    });
    expect(screen.getByRole("link", { name: /Radar/i })).toHaveAttribute("href", "/radar");
    expect(screen.getByRole("link", { name: /Hilos/i })).toHaveAttribute("href", "/chat");
    expect(screen.getByRole("link", { name: /Agenda/i })).toHaveAttribute("href", "/diary");
    expect(screen.getByRole("link", { name: /Noche/i })).toHaveAttribute("href", "/nightlife");
    expect(screen.getByRole("link", { name: /Perfil/i })).toHaveAttribute("href", "/account");
  });

  it("debe disparar setActiveView y audioEngine.playPulse al presionar Hilos", async () => {
    const playPulseSpy = vi.spyOn(audioEngine, "playPulse");
    await act(async () => {
      render(<BrutalistNav />);
    });

    const hilosTab = screen.getByRole("link", { name: /Hilos/i });
    fireEvent.click(hilosTab);

    expect(mockSetActiveView).toHaveBeenCalledWith("chat");
    expect(playPulseSpy).toHaveBeenCalledTimes(1);
  });

  it("debe mostrar el badge de mensajes sin leer en Hilos cuando hay mensajes nuevos", async () => {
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

  it("debe agregar en Hilos tanto mensajes sin leer como toques/pulsos entrantes", async () => {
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
    expect(badge.textContent).toBe("5");
    expect(badge).toHaveAttribute("title", "5 novedades (2 mensajes, 3 toques)");
  });

  it("debe activar Hilos y llamar a setActiveView('chat') cuando la ruta es /chat", async () => {
    mockPathname = "/chat";
    render(<BrutalistNav />);

    expect(screen.getByRole("link", { name: /Hilos/i })).toHaveAttribute("aria-current", "page");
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

  it("debe activar Noche y llamar a setActiveView('nightlife') cuando la ruta es /nightlife", async () => {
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
    mockUnreadPulsesCount = 1;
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

    const hilosLink = screen.getByRole("link", { name: /Hilos/i });
    expect(hilosLink.innerHTML).toContain("text-glass-secondary");
    expect(hilosLink.innerHTML).not.toContain("text-slate-200");
  });
});
