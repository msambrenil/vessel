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

  it("debe renderizar la navegación canónica de 3 nodos (Ciudad, Orbe, Hilos) sin parpadeo SSR", async () => {
    await act(async () => {
      render(<BrutalistNav />);
    });
    expect(screen.getByRole("link", { name: /Ciudad/i })).toHaveAttribute("href", "/radar");
    expect(screen.getByRole("link", { name: /Hilos/i })).toHaveAttribute("href", "/chat");
    expect(screen.getByLabelText(/Estado de Señal|Orbe/i)).toBeInTheDocument();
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

  it("debe activar Hilos y llamar a setActiveView('chat') cuando la ruta es /pulses o /diary", async () => {
    mockPathname = "/pulses";
    const { rerender } = render(<BrutalistNav />);

    expect(screen.getByRole("link", { name: /Hilos/i })).toHaveAttribute("aria-current", "page");
    expect(mockSetActiveView).toHaveBeenCalledWith("chat");

    mockPathname = "/diary";
    await act(async () => {
      rerender(<BrutalistNav />);
    });
    expect(screen.getByRole("link", { name: /Hilos/i })).toHaveAttribute("aria-current", "page");
  });

  it("debe activar Ciudad cuando la ruta es /radar o /", async () => {
    mockPathname = "/radar";
    render(<BrutalistNav />);

    expect(screen.getByRole("link", { name: /Ciudad/i })).toHaveAttribute("aria-current", "page");
  });
});
