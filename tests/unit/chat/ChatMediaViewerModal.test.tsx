import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { ChatMediaViewerModal } from "@/components/chat/ChatMediaViewerModal";
import type { ChatMediaAttachment } from "@/types/vessel";

vi.mock("@/context/VesselContext", () => ({
  useSettings: () => ({
    userAlbums: [],
  }),
  useChat: () => ({
    burnMediaMessage: vi.fn(),
    markMediaMessageAsViewed: vi.fn(),
  }),
  useAuth: () => ({
    currentUserUid: "local-user",
    myProfile: { codename: "TEST_ME" },
  }),
}));

vi.mock("@/lib/audio/SubBassAudioEngine", () => ({
  audioEngine: {
    playPulse: vi.fn(),
    playStateSwitch: vi.fn(),
  },
}));

vi.mock("@/lib/firebase/unlimitedEngagementService", () => ({
  recordVaultAuditEvent: vi.fn().mockResolvedValue(undefined),
}));

describe("ChatMediaViewerModal — Centrado en Desktop & Galería de Álbum", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("centra la foto vertical y su contenedor DRM en desktop al abrir un álbum privado", () => {
    const albumMedia: ChatMediaAttachment = {
      url: "https://example.com/photo-1.jpg",
      mediaType: "photo",
      mode: "permanent",
      sharedAlbumId: "album-private-1",
      albumTitle: "Bóveda Saavedra · Noche",
      albumPrivacy: "private",
      albumPhotosPreview: [
        "https://example.com/photo-1.jpg",
        "https://example.com/photo-2.jpg",
      ],
    };

    const { container } = render(
      <ChatMediaViewerModal
        isOpen={true}
        onClose={vi.fn()}
        media={albumMedia}
        messageId="msg-album-1"
        senderCodename="SANTI_SAAVEDRA"
        targetProfileId="partner-1"
      />
    );

    const img = screen.getByAltText("Contenido Privado");
    expect(img).toHaveClass("mx-auto", "object-contain");

    // Both DrmBlackoutProtector outer and inner wrappers keep flex centering
    const drmInnerWrapper = img.parentElement;
    expect(drmInnerWrapper).not.toBeNull();
    expect(drmInnerWrapper?.className).toContain("flex");
    expect(drmInnerWrapper?.className).toContain("items-center");
    expect(drmInnerWrapper?.className).toContain("justify-center");

    const drmOuterWrapper = drmInnerWrapper?.parentElement;
    expect(drmOuterWrapper?.className).toContain("flex");
    expect(drmOuterWrapper?.className).toContain("items-center");
    expect(drmOuterWrapper?.className).toContain("justify-center");

    // Arrow navigation updates index and keyboard works
    expect(screen.getByText("Foto 1 de 2")).toBeInTheDocument();
    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(screen.getByText("Foto 2 de 2")).toBeInTheDocument();
    expect(container.querySelector('[data-testid="chat-media-viewer-modal"]')).toBeInTheDocument();
  });
});
