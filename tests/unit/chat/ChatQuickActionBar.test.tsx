import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { ChatQuickActionBar } from "@/components/chat/ChatQuickActionBar";

const mockAudioEngine = vi.hoisted(() => ({
  playPulse: vi.fn(),
}));

vi.mock("@/lib/audio/SubBassAudioEngine", () => ({
  audioEngine: mockAudioEngine,
}));

describe("ChatQuickActionBar — Barra de Respuestas Rápidas Iniciales", () => {
  const quickReplies = ["⚡ Dale, coordinamos", "📍 Pasame tu ubicación", "🔥 Estoy cerca"];
  const onQuickReply = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renderiza chips de respuestas rápidas y permite enviar en un toque", () => {
    render(
      <ChatQuickActionBar
        quickReplies={quickReplies}
        isInputFocused={false}
        language="es"
        onQuickReply={onQuickReply}
      />
    );

    expect(screen.getByText("Rápidas")).toBeInTheDocument();
    const daleChip = screen.getByText("⚡ Dale, coordinamos");
    fireEvent.click(daleChip);
    expect(onQuickReply).toHaveBeenCalledWith("⚡ Dale, coordinamos");
  });

  it("no duplica el flujo Anti-Ghost dentro de la barra inferior (vive en /chat/[id]/boundaries)", () => {
    render(
      <ChatQuickActionBar
        quickReplies={quickReplies}
        isInputFocused={false}
        language="es"
        onQuickReply={onQuickReply}
      />
    );

    expect(screen.queryByText(/Salida con onda/i)).not.toBeInTheDocument();
    expect(screen.queryByText("+ Info")).not.toBeInTheDocument();
  });
});
