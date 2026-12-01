import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";

const mockPush = vi.fn();
let mockPathname = "/radar/test-user-1";
let mockParams = { id: "test-user-1" };

vi.mock("@/lib/navigation/router", () => ({
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
    back: vi.fn(),
    prefetch: vi.fn(),
  }),
  usePathname: () => mockPathname,
  useParams: () => mockParams,
}));

vi.mock("@/lib/ui/viewTransitions", () => ({
  safeStartViewTransition: (cb: () => void) => cb(),
}));

const mockProfile = {
  id: "test-user-1",
  codename: "VALENTIN.DEV",
  age: 28,
  distanceMeters: 250,
  role: "versatile",
  bodyState: "open",
  galleryUrls: ["https://example.com/p1.jpg"],
};

let mockRadarState: Record<string, any> = {};
let mockChatState: Record<string, any> = {};

vi.mock("@/context/VesselContext", () => ({
  useRadarMatrix: () => mockRadarState,
  useChat: () => mockChatState,
  usePact: () => ({ getPactByChatId: vi.fn().mockReturnValue(undefined), pacts: {} }),
  useSettings: () => ({ language: "es", formatDist: (m: number) => `${m}m` }),
  createFallbackProfile: (id: string) => ({
    id,
    codename: `VESSEL.${id.slice(0, 4)}`,
    age: 25,
    distanceMeters: 500,
    role: "versatile",
    bodyState: "open",
    galleryUrls: [],
  }),
}));

vi.mock("@/components/profile/ProfileDetailModal", () => ({
  ProfileDetailModal: ({
    profile,
    onClose,
    onOpenChat,
  }: {
    profile: any;
    onClose: () => void;
    onOpenChat: (id: string) => void;
  }) => (
    <div data-testid="profile-detail-route-view">
      <span data-testid="profile-codename">{profile.codename}</span>
      <button data-testid="btn-close-profile" onClick={onClose}>
        Volver
      </button>
      <button
        data-testid="btn-chat-profile"
        onClick={() => onOpenChat(profile.id)}
      >
        Chatear
      </button>
    </div>
  ),
}));

vi.mock("@/components/chat/DarkroomListView", () => ({
  DarkroomListView: ({ onOpenChat }: { onOpenChat: (id: string) => void }) => (
    <div data-testid="darkroom-list-route-view">
      <button onClick={() => onOpenChat("test-user-1")}>Open</button>
    </div>
  ),
}));

vi.mock("@/components/chat/DarkroomChatModal", () => ({
  DarkroomChatModal: ({
    profileId,
    onClose,
  }: {
    profileId: string;
    onClose: () => void;
  }) => (
    <div data-testid="darkroom-chat-route-view">
      <span data-testid="chat-profile-id">{profileId}</span>
      <button data-testid="btn-close-chat" onClick={onClose}>
        Salir
      </button>
    </div>
  ),
}));

import RadarDetailPage from "@/app/radar/[id]/page";
import ChatRoomPage from "@/app/chat/[id]/page";

describe("Zero-Modal Routes — Fase 1 (Rutas Dinámicas)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockParams = { id: "test-user-1" };
    mockRadarState = {
      getProfileById: vi.fn((id) => (id === "test-user-1" ? mockProfile : undefined)),
      profiles: [mockProfile],
      knownProfiles: { "test-user-1": mockProfile },
      selectedProfile: null,
      setSelectedProfile: vi.fn(),
    };
    mockChatState = {
      setActiveChatProfileId: vi.fn(),
    };
  });

  it("RadarDetailPage debe leer params y renderizar el perfil con navegación limpia", () => {
    render(<RadarDetailPage />);

    expect(screen.getByTestId("profile-detail-route-view")).toBeDefined();
    expect(screen.getByTestId("profile-codename").textContent).toBe("VALENTIN.DEV");

    // Probar acción de volver a /radar
    fireEvent.click(screen.getByTestId("btn-close-profile"));
    expect(mockRadarState.setSelectedProfile).toHaveBeenCalledWith(null);
    expect(mockPush).toHaveBeenCalledWith("/radar");

    // Probar acción de chatear navegando a /chat/[id]
    fireEvent.click(screen.getByTestId("btn-chat-profile"));
    expect(mockChatState.setActiveChatProfileId).toHaveBeenCalledWith("test-user-1");
    expect(mockPush).toHaveBeenCalledWith("/chat/test-user-1");
  });

  it("ChatRoomPage debe leer params y renderizar la sala de chat con navegación limpia", async () => {
    render(<ChatRoomPage />);

    expect(await screen.findByTestId("darkroom-chat-route-view")).toBeDefined();
    expect(screen.getByTestId("chat-profile-id").textContent).toBe("test-user-1");

    // Probar acción de salir volviendo a /chat
    fireEvent.click(screen.getByTestId("btn-close-chat"));
    expect(mockChatState.setActiveChatProfileId).toHaveBeenCalledWith(null);
    expect(mockPush).toHaveBeenCalledWith("/chat");
  });
});
