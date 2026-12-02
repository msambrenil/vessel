import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { ChatProvider, MAX_SAVED_REPLIES, useChat } from "@/context/domains/ChatContext";
import { SavedRepliesSheet } from "@/components/chat/SavedRepliesSheet";
import type { ChatMessage, SavedQuickReply } from "@/types/vessel";

const {
  mockMarkCloudMessagesAsRead,
  mockSyncUserSavedReplies,
  mockFetchUserSavedReplies,
  mockSubscribeCallbacks,
  mockAuthState,
  mockI18nState,
} = vi.hoisted(() => ({
  mockMarkCloudMessagesAsRead: vi.fn().mockResolvedValue(undefined),
  mockSyncUserSavedReplies: vi.fn().mockResolvedValue(true),
  mockFetchUserSavedReplies: vi.fn().mockResolvedValue([]),
  mockSubscribeCallbacks: {} as Record<string, (msgs: ChatMessage[]) => void>,
  mockAuthState: {
    authUser: { uid: "me-uid-1" },
    currentUserUid: "me-uid-1",
    myProfile: { id: "me-uid-1", codename: "YO_USER" },
  },
  mockI18nState: { language: "es" },
}));

vi.mock("@/lib/audio/SubBassAudioEngine", () => ({
  audioEngine: {
    playPulse: vi.fn(),
    playSuccess: vi.fn(),
    playError: vi.fn(),
    playMessageSent: vi.fn(),
    playMessageReceived: vi.fn(),
    playVaultUnlock: vi.fn(),
    playStateSwitch: vi.fn(),
    playSignalSent: vi.fn(),
    playSubBass: vi.fn(),
  },
}));

vi.mock("@/context/domains/AuthContext", () => ({
  useAuth: () => mockAuthState,
}));

vi.mock("@/context/domains/I18nContext", () => ({
  useOptionalI18n: () => mockI18nState,
}));

vi.mock("@/lib/firebase/profileService", () => ({
  fetchPublicProfileById: vi.fn().mockResolvedValue(null),
}));

vi.mock("@/lib/firebase/chatService", () => ({
  subscribeToUserActiveChats: (_uid: string, cb: (uids: string[]) => void) => {
    cb(["partner-uid-1"]);
    return () => {};
  },
  subscribeToChatMessages: (chatId: string, cb: (msgs: ChatMessage[]) => void) => {
    mockSubscribeCallbacks[chatId] = cb;
    return () => {
      delete mockSubscribeCallbacks[chatId];
    };
  },
  sendCloudMessage: vi.fn().mockResolvedValue("cloud-msg-id"),
  burnCloudMessage: vi.fn().mockResolvedValue(true),
  purgeLegacyEphemeralMessagesInChat: vi.fn().mockResolvedValue(0),
  revokeCloudSharedAlbum: vi.fn().mockResolvedValue(true),
  syncBoundarySetting: vi.fn().mockResolvedValue(true),
  deleteBoundarySetting: vi.fn().mockResolvedValue(true),
  markCloudMessagesAsRead: mockMarkCloudMessagesAsRead,
  fetchUserSavedReplies: mockFetchUserSavedReplies,
  syncUserSavedReplies: mockSyncUserSavedReplies,
}));

const ReadSyncHarness: React.FC = () => {
  const {
    unreadMessagesCount,
    markMessagesAsRead,
    savedReplies,
    addSavedReply,
    removeSavedReply,
  } = useChat();

  const [lastResult, setLastResult] = React.useState<string>("");

  return (
    <div>
      <span data-testid="unread-count">{unreadMessagesCount}</span>
      <span data-testid="saved-count">{savedReplies.length}</span>
      <span data-testid="last-result">{lastResult}</span>
      <button
        type="button"
        onClick={() => markMessagesAsRead("partner-uid-1")}
      >
        MarkRead
      </button>
      <button
        type="button"
        onClick={() => {
          const res = addSavedReply(`Mensaje preferido #${savedReplies.length + 1}`);
          setLastResult(res.ok ? "ok" : res.reason || "err");
        }}
      >
        AddUnique
      </button>
      <button
        type="button"
        onClick={() => {
          const res = addSavedReply("Mensaje preferido #1");
          setLastResult(res.ok ? "ok" : res.reason || "err");
        }}
      >
        AddDup
      </button>
      <button
        type="button"
        onClick={() => {
          if (savedReplies[0]) removeSavedReply(savedReplies[0].id);
        }}
      >
        RemoveFirst
      </button>
    </div>
  );
};

describe("ChatContext — Persistencia de Leídos & Librería de 5 Mensajes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
  });

  it("marca mensajes entrantes como leídos sincrónicamente en Firestore y conserva isRead tras reemisión", async () => {
    render(
      <ChatProvider>
        <ReadSyncHarness />
      </ChatProvider>
    );

    const sortedChatId = ["me-uid-1", "partner-uid-1"].sort().join("_");
    const incomingMsg: ChatMessage = {
      id: "cloud-unread-1",
      senderId: "partner-uid-1",
      text: "Hola, ¿venís hoy?",
      timestamp: "22:00",
      isRead: false,
    };

    act(() => {
      mockSubscribeCallbacks[sortedChatId]?.([incomingMsg]);
    });

    expect(screen.getByTestId("unread-count")).toHaveTextContent("1");

    act(() => {
      fireEvent.click(screen.getByRole("button", { name: "MarkRead" }));
    });

    expect(screen.getByTestId("unread-count")).toHaveTextContent("0");
    expect(mockMarkCloudMessagesAsRead).toHaveBeenCalledWith(sortedChatId, ["cloud-unread-1"]);

    // Incluso si Firestore vuelve a emitir el doc con isRead: false antes de replicar el ack,
    // el estado local leído se conserva y dispara reparación hacia la nube
    mockMarkCloudMessagesAsRead.mockClear();
    act(() => {
      mockSubscribeCallbacks[sortedChatId]?.([{ ...incomingMsg, isRead: false }]);
    });

    expect(screen.getByTestId("unread-count")).toHaveTextContent("0");
    expect(mockMarkCloudMessagesAsRead).toHaveBeenCalledWith(sortedChatId, ["cloud-unread-1"]);
  });

  it("permite guardar hasta 5 mensajes preferidos, rechaza duplicados y permite borrar", () => {
    render(
      <ChatProvider>
        <ReadSyncHarness />
      </ChatProvider>
    );

    const addUniqueBtn = screen.getByRole("button", { name: "AddUnique" });
    for (let i = 0; i < MAX_SAVED_REPLIES; i++) {
      act(() => {
        fireEvent.click(addUniqueBtn);
      });
    }

    expect(screen.getByTestId("saved-count")).toHaveTextContent("5");
    expect(mockSyncUserSavedReplies).toHaveBeenCalledTimes(5);

    // 6to debe bloquearse por límite
    act(() => {
      fireEvent.click(addUniqueBtn);
    });
    expect(screen.getByTestId("saved-count")).toHaveTextContent("5");
    expect(screen.getByTestId("last-result")).toHaveTextContent("limit");

    // Borrar uno permite volver a agregar y rechaza duplicado
    act(() => {
      fireEvent.click(screen.getByRole("button", { name: "RemoveFirst" }));
    });
    expect(screen.getByTestId("saved-count")).toHaveTextContent("4");

    act(() => {
      fireEvent.click(screen.getByRole("button", { name: "AddDup" }));
    });
    expect(screen.getByTestId("last-result")).toHaveTextContent("duplicate");
  });
});

describe("SavedRepliesSheet — UI Táctica", () => {
  it("muestra mensajes guardados, envía en 1 tap, borra y bloquea el form al llegar a 5/5", () => {
    const onSelectReply = vi.fn();
    const onAddReply = vi.fn(() => ({ ok: true }));
    const onRemoveReply = vi.fn();
    const onClose = vi.fn();

    const replies: SavedQuickReply[] = Array.from({ length: 5 }, (_, i) => ({
      id: `sr-${i + 1}`,
      text: `Frase guardada ${i + 1}`,
      createdAt: "2026-12-01T22:00:00Z",
    }));

    render(
      <SavedRepliesSheet
        isOpen={true}
        onClose={onClose}
        savedReplies={replies}
        language="es"
        onSelectReply={onSelectReply}
        onAddReply={onAddReply}
        onRemoveReply={onRemoveReply}
      />
    );

    expect(screen.getByText("5/5")).toBeInTheDocument();
    expect(screen.getByTestId("save-reply-submit-btn")).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: /Enviar mensaje guardado: Frase guardada 1/i }));
    expect(onSelectReply).toHaveBeenCalledWith(
      expect.objectContaining({ id: "sr-1", text: "Frase guardada 1" })
    );
    expect(onClose).toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: /Eliminar mensaje guardado: Frase guardada 2/i }));
    expect(onRemoveReply).toHaveBeenCalledWith("sr-2");
  });
});
