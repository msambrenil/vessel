import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { ChatInputBar } from "@/components/chat/ChatInputBar";

import { TRANSLATIONS } from "@/lib/i18n/translations";

describe("ChatInputBar — Microinteracciones y Morphing de Estados", () => {
  const mockProps = {
    activeBoundary: null,
    isVoiceRecording: false,
    setIsVoiceRecording: vi.fn(),
    isBurnMode: false,
    setIsBurnMode: vi.fn(),
    inputMessage: "",
    setInputMessage: vi.fn(),
    isInputFocused: false,
    setIsInputFocused: vi.fn(),
    isSendingMessage: false,
    language: "es" as const,
    t: TRANSLATIONS.es,
    onSend: vi.fn(),
    onSendVoiceMessage: vi.fn(),
    onOpenSendMedia: vi.fn(),
    onOpenBoundaryModal: vi.fn(),
    onOpenActionHub: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("debe mostrar el botón de micrófono cuando el input está vacío", () => {
    render(<ChatInputBar {...mockProps} inputMessage="" />);
    const micBtn = screen.getByRole("button", { name: /grabar.*voz/i });
    expect(micBtn).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /enviar mensaje/i })).not.toBeInTheDocument();
  });

  it("debe mutar al botón de enviar (Send) cuando hay texto escrito", () => {
    render(<ChatInputBar {...mockProps} inputMessage="Hola, estás cerca?" />);
    const sendBtn = screen.getByRole("button", { name: /enviar mensaje/i });
    expect(sendBtn).toBeInTheDocument();
    expect(sendBtn).toHaveAttribute("type", "submit");
    expect(screen.queryByRole("button", { name: /grabar.*voz/i })).not.toBeInTheDocument();
  });

  it("debe permitir conmutar el modo efímero (isBurnMode) y disparar el callback", () => {
    render(<ChatInputBar {...mockProps} isBurnMode={false} />);
    const burnBtn = screen.getByRole("button", { name: /activar modo efímero/i });
    expect(burnBtn).toBeInTheDocument();

    fireEvent.click(burnBtn);
    expect(mockProps.setIsBurnMode).toHaveBeenCalledWith(true);
  });

  it("debe renderizar el botón de Action Hub (+) para el Pacto Táctico y disparar onOpenActionHub", () => {
    render(<ChatInputBar {...mockProps} />);
    const actionBtn = screen.getByRole("button", { name: /herramientas de encuentro|tactical actions/i });
    expect(actionBtn).toBeInTheDocument();

    fireEvent.click(actionBtn);
    expect(mockProps.onOpenActionHub).toHaveBeenCalledTimes(1);
  });

  it("alinea verticalmente el textarea y el botón de llama en ![min-block-size:36px] dentro de chat-composer-shell", () => {
    render(<ChatInputBar {...mockProps} isBurnMode={false} />);
    const shell = screen.getByTestId("chat-composer-shell");
    const burnBtn = screen.getByTestId("chat-burn-toggle-btn");
    const textarea = screen.getByLabelText(/escribir mensaje/i);

    expect(shell).toContainElement(burnBtn);
    expect(shell.className).toContain("flex");
    expect(burnBtn.className.split(/\s+/)).not.toContain("absolute");
    expect(burnBtn.className).toContain("items-center");
    expect(textarea.className).toContain("![min-block-size:36px]");
  });

  it("muestra el botón de mensajes preferidos (Bookmark) con contador y dispara onOpenSavedReplies", () => {
    const onOpenSavedReplies = vi.fn();
    render(
      <ChatInputBar
        {...mockProps}
        onOpenSavedReplies={onOpenSavedReplies}
        savedRepliesCount={3}
      />
    );

    const bookmarkBtn = screen.getByTestId("chat-saved-replies-btn");
    expect(bookmarkBtn).toHaveAttribute("aria-label", expect.stringContaining("3/5"));
    fireEvent.click(bookmarkBtn);
    expect(onOpenSavedReplies).toHaveBeenCalledTimes(1);
  });

  it("muestra la barra efímera con selector 15s / 60s cuando isBurnMode está activo", () => {
    const onChangeBurnDuration = vi.fn();
    render(
      <ChatInputBar
        {...mockProps}
        isBurnMode={true}
        burnDurationSeconds={15}
        onChangeBurnDuration={onChangeBurnDuration}
      />
    );

    expect(screen.getByTestId("ephemeral-mode-bar")).toBeInTheDocument();
    const btn60 = screen.getByRole("button", { name: /60 segundos/i });
    fireEvent.click(btn60);
    expect(onChangeBurnDuration).toHaveBeenCalledWith(60);
  });
});
