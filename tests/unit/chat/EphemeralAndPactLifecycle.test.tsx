import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import React from "react";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { ChatMessageItem } from "@/components/chat/ChatMessageItem";
import { TRANSLATIONS } from "@/lib/i18n/translations";
import type { ChatMessage, EncounterPact, VesselProfile } from "@/types/vessel";

vi.mock("@/lib/audio/SubBassAudioEngine", () => ({
  audioEngine: {
    playSubBass: vi.fn(),
    playPulse: vi.fn(),
    playVaultUnlock: vi.fn(),
    playSuccess: vi.fn(),
    triggerTacticalPulse: vi.fn(),
  },
}));

const partnerProfile = {
  id: "partner-1",
  codename: "SANTI_NORTE",
  avatarUrl: "https://example.com/santi.jpg",
} as VesselProfile;

const baseItemProps = {
  profile: partnerProfile,
  language: "es" as const,
  t: TRANSLATIONS.es,
  revealedBlurredMediaIds: {},
  onBurn: vi.fn(),
  onRevealBlurredMedia: vi.fn(),
  onOpenViewerMedia: vi.fn(),
  onRevokeAlbumAccess: vi.fn(),
  onUnrevokeAlbumAccess: vi.fn(),
};

describe("Mensajes Efímeros & Pacto Express en ChatMessageItem", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("oculta el texto efímero al receptor hasta tocar y lo autodestruye al vencer el countdown", () => {
    const onBurn = vi.fn();
    const ephemeralMsg: ChatMessage = {
      id: "msg-eph-1",
      senderId: "partner-1",
      text: "Código secreto de puerta 402",
      isBurnOnView: true,
      isBurned: false,
      burnDurationSeconds: 15,
      timestamp: "22:10",
    };

    render(<ChatMessageItem {...baseItemProps} msg={ephemeralMsg} onBurn={onBurn} />);

    // No se muestra el texto antes de tocar
    expect(screen.queryByText("Código secreto de puerta 402")).not.toBeInTheDocument();
    const revealBtn = screen.getByTestId("reveal-ephemeral-btn-msg-eph-1");
    expect(revealBtn).toHaveTextContent("15s");

    // Al tocar se revela y comienza cuenta regresiva
    fireEvent.click(revealBtn);
    expect(screen.getByText("Código secreto de puerta 402")).toBeInTheDocument();
    expect(screen.getByText(/Se borra en 15s/i)).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(15000);
    });

    expect(onBurn).toHaveBeenCalledWith("msg-eph-1");
  });

  it("autodestruye el mensaje efímero abierto si el usuario sale del chat (unmount)", () => {
    const onBurn = vi.fn();
    const ephemeralMsg: ChatMessage = {
      id: "msg-eph-2",
      senderId: "partner-1",
      text: "Nos vemos abajo",
      isBurnOnView: true,
      isBurned: false,
      burnDurationSeconds: 60,
      timestamp: "22:11",
    };

    const { unmount } = render(
      <ChatMessageItem {...baseItemProps} msg={ephemeralMsg} onBurn={onBurn} />
    );

    fireEvent.click(screen.getByTestId("reveal-ephemeral-btn-msg-eph-2"));
    expect(screen.getByText("Nos vemos abajo")).toBeInTheDocument();

    unmount();
    expect(onBurn).toHaveBeenCalledWith("msg-eph-2");
  });

  it("renderiza píldora colapsada cuando el mensaje ya fue quemado", () => {
    const burnedMsg: ChatMessage = {
      id: "msg-burned-1",
      senderId: "partner-1",
      text: "",
      isBurnOnView: true,
      isBurned: true,
      timestamp: "22:12",
    };

    render(<ChatMessageItem {...baseItemProps} msg={burnedMsg} />);
    expect(screen.getByTestId("burned-message-pill-msg-burned-1")).toHaveTextContent(
      "Mensaje efímero eliminado"
    );
  });

  it("expira automáticamente fotos timed_expiry cuyo expiresAt ya venció", () => {
    const onBurn = vi.fn();
    const expiredPhotoMsg: ChatMessage = {
      id: "msg-timed-1",
      senderId: "partner-1",
      text: "",
      timestamp: "21:00",
      mediaAttachment: {
        url: "https://example.com/photo.jpg",
        mediaType: "photo",
        mode: "timed_expiry",
        expiresAt: new Date(Date.now() - 60_000).toISOString(),
      },
    };

    render(<ChatMessageItem {...baseItemProps} msg={expiredPhotoMsg} onBurn={onBurn} />);
    expect(onBurn).toHaveBeenCalledWith("msg-timed-1");
    expect(screen.getByTestId("burned-message-pill-msg-timed-1")).toBeInTheDocument();
  });

  it("renderiza tarjeta viva de Pacto Express y ejecuta aceptar -> revelar dirección -> ya nos vimos -> testimonio", () => {
    const onConfirmPact = vi.fn();
    const onRevealPactAddress = vi.fn();
    const onCompletePact = vi.fn();
    const onOpenTestimonial = vi.fn();

    const proposedPact: EncounterPact = {
      id: "pact-live-1",
      chatId: "me_partner-1",
      proposerUid: "partner-1",
      whenLabel: "Ahora",
      placeType: "host_partner",
      publicZone: "Palermo Soho",
      privateAddress: "Gorriti 4500 3B",
      isPrivateAddressRevealed: false,
      partyA: { userId: "partner-1", acceptedAt: 1000 },
      partyB: { userId: "me" },
      timeWindow: { start: 1000, end: 5000 },
      hostLocation: {
        hostUserId: "me",
        amenities: [],
        type: "private_space",
        addressPhase1: "Palermo Soho",
        addressPhase2: "Gorriti 4500 3B",
      },
      resonanceSnapshot: [],
      exitProtocol: "fast_encounter",
      status: "proposed",
      safetyCheck: {},
      createdAt: 1000,
      updatedAt: 1000,
    };

    const pactMsg: ChatMessage = {
      id: "msg-pact-live-1",
      senderId: "partner-1",
      text: "Pacto de encuentro: Ahora",
      isPactCard: true,
      pactId: proposedPact.id,
      pactSnapshot: proposedPact,
      timestamp: "22:15",
    };

    const { rerender } = render(
      <ChatMessageItem
        {...baseItemProps}
        msg={pactMsg}
        currentUserId="me"
        pactsById={{ [proposedPact.id]: proposedPact }}
        onConfirmPact={onConfirmPact}
        onRevealPactAddress={onRevealPactAddress}
        onCompletePact={onCompletePact}
        onOpenTestimonial={onOpenTestimonial}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /Aceptar encuentro/i }));
    expect(onConfirmPact).toHaveBeenCalledWith("pact-live-1");

    const confirmedPact: EncounterPact = {
      ...proposedPact,
      status: "confirmed",
      placeType: "host_me",
      updatedAt: 2000,
    };
    rerender(
      <ChatMessageItem
        {...baseItemProps}
        msg={pactMsg}
        currentUserId="me"
        pactsById={{ [proposedPact.id]: confirmedPact }}
        onConfirmPact={onConfirmPact}
        onRevealPactAddress={onRevealPactAddress}
        onCompletePact={onCompletePact}
        onOpenTestimonial={onOpenTestimonial}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /Revelar dirección/i }));
    expect(onRevealPactAddress).toHaveBeenCalledWith("pact-live-1");

    fireEvent.click(screen.getByRole("button", { name: /Ya nos vimos/i }));
    expect(onCompletePact).toHaveBeenCalledWith("pact-live-1");

    const completedPact: EncounterPact = {
      ...confirmedPact,
      status: "completed",
      isPrivateAddressRevealed: true,
      updatedAt: 3000,
    };
    rerender(
      <ChatMessageItem
        {...baseItemProps}
        msg={pactMsg}
        currentUserId="me"
        pactsById={{ [proposedPact.id]: completedPact }}
        onConfirmPact={onConfirmPact}
        onRevealPactAddress={onRevealPactAddress}
        onCompletePact={onCompletePact}
        onOpenTestimonial={onOpenTestimonial}
      />
    );

    expect(screen.getByText("Gorriti 4500 3B")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Dejar testimonio/i }));
    expect(onOpenTestimonial).toHaveBeenCalledTimes(1);
  });

  it("no renderiza botones de archivar fotos ajenas en fotos recibidas permanentes ni temporales", () => {
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
    const timedPhotoMsg: ChatMessage = {
      id: "msg-timed-photo",
      senderId: "partner-1",
      text: "Foto temporal · vence en 1h",
      mediaAttachment: {
        url: "https://example.com/timed.jpg",
        mediaType: "photo",
        mode: "timed_expiry",
        expiresInMinutes: 60,
        expiresAt,
      },
      timestamp: "22:15",
    };

    const permanentPhotoMsg: ChatMessage = {
      id: "msg-perm-photo",
      senderId: "partner-1",
      mediaAttachment: {
        url: "https://example.com/perm.jpg",
        mediaType: "photo",
        mode: "permanent",
      },
      timestamp: "22:16",
    };

    render(
      <>
        <ChatMessageItem {...baseItemProps} msg={timedPhotoMsg} />
        <ChatMessageItem {...baseItemProps} msg={permanentPhotoMsg} />
      </>
    );

    expect(screen.queryByText(/Archivar/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Archive|Archivar|Arquivar/i })).not.toBeInTheDocument();
    expect(screen.getByText(/Expira en \d+m/i)).toBeInTheDocument();
  });
});
