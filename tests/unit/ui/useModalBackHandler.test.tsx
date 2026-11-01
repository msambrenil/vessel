import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import React from "react";
import { render, act } from "@testing-library/react";
import { useModalBackHandler } from "@/hooks/useModalBackHandler";

function TestComponent({
  isOpen,
  onClose,
  modalId,
}: {
  isOpen: boolean;
  onClose: () => void;
  modalId: string;
}) {
  useModalBackHandler(isOpen, onClose, modalId);
  return <div>Modal Content</div>;
}

describe("useModalBackHandler — Sincronización de Historial & Gesto Atrás", () => {
  let pushStateSpy: ReturnType<typeof vi.spyOn>;
  let backSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.clearAllMocks();
    pushStateSpy = vi.spyOn(window.history, "pushState");
    backSpy = vi.spyOn(window.history, "back");
  });

  afterEach(() => {
    pushStateSpy.mockRestore();
    backSpy.mockRestore();
  });

  it("debe insertar una entrada en el historial cuando el modal se abre", () => {
    render(<TestComponent isOpen={true} onClose={vi.fn()} modalId="chat-123" />);

    expect(pushStateSpy).toHaveBeenCalledWith(
      { "vessel_modal_chat-123": true },
      ""
    );
  });

  it("no debe insertar entradas si isOpen es falso", () => {
    render(<TestComponent isOpen={false} onClose={vi.fn()} modalId="chat-123" />);

    expect(pushStateSpy).not.toHaveBeenCalled();
  });

  it("debe invocar onClose cuando se dispara el evento popstate (botón físico o gesto)", () => {
    const onClose = vi.fn();
    render(<TestComponent isOpen={true} onClose={onClose} modalId="chat-123" />);

    act(() => {
      window.dispatchEvent(new PopStateEvent("popstate"));
    });

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("debe llamar a window.history.back al desmontarse si se cerró por UI sin popstate previo", () => {
    // Simular que window.history.state contiene la clave del modal
    Object.defineProperty(window.history, "state", {
      value: { "vessel_modal_chat-123": true },
      configurable: true,
      writable: true,
    });

    const { unmount } = render(
      <TestComponent isOpen={true} onClose={vi.fn()} modalId="chat-123" />
    );

    unmount();

    expect(backSpy).toHaveBeenCalledTimes(1);
  });

  it("NO debe llamar a window.history.back al desmontarse si ya se cerró por popstate", () => {
    const { unmount } = render(
      <TestComponent isOpen={true} onClose={vi.fn()} modalId="chat-123" />
    );

    act(() => {
      window.dispatchEvent(new PopStateEvent("popstate"));
    });

    unmount();

    expect(backSpy).not.toHaveBeenCalled();
  });
});
