import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { ContextPresetSelector } from "@/components/brand/ContextPresetSelector";

const mockAudioEngine = vi.hoisted(() => ({
  playPulse: vi.fn(),
  triggerTacticalPulse: vi.fn(),
  playSubBass: vi.fn(),
  playStateSwitch: vi.fn(),
  getIsAudioUnlocked: vi.fn(() => true),
  subscribeAudioUnlocked: vi.fn(() => () => {}),
  unlockAudioOnUserGesture: vi.fn(async () => {}),
}));

vi.mock("@/lib/audio/SubBassAudioEngine", () => ({
  audioEngine: mockAudioEngine,
}));

describe("ContextPresetSelector — Selector Táctico de Contexto en 1 Tap", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renderiza el botón trigger con el preset activo inicial", () => {
    const handleSelect = vi.fn();
    render(
      <ContextPresetSelector
        contextPreset="home"
        onSelectContext={handleSelect}
        language="es"
      />
    );

    const trigger = screen.getByTestId("context-preset-trigger");
    expect(trigger).toBeInTheDocument();
    expect(trigger).toHaveTextContent(/Casa/i);
  });

  it("despliega el menú de 4 presets al hacer clic en el trigger", () => {
    const handleSelect = vi.fn();
    render(
      <ContextPresetSelector
        contextPreset="home"
        onSelectContext={handleSelect}
        language="es"
      />
    );

    const trigger = screen.getByTestId("context-preset-trigger");
    fireEvent.click(trigger);

    expect(screen.getByTestId("context-preset-popover")).toBeInTheDocument();
    expect(screen.getByTestId("context-preset-option-home")).toBeInTheDocument();
    expect(screen.getByTestId("context-preset-option-street")).toBeInTheDocument();
    expect(screen.getByTestId("context-preset-option-work")).toBeInTheDocument();
    expect(screen.getByTestId("context-preset-option-party")).toBeInTheDocument();
  });

  it("al seleccionar un preset, llama al callback y cierra el popover", () => {
    const handleSelect = vi.fn();
    render(
      <ContextPresetSelector
        contextPreset="home"
        onSelectContext={handleSelect}
        language="es"
      />
    );

    fireEvent.click(screen.getByTestId("context-preset-trigger"));
    const streetOption = screen.getByTestId("context-preset-option-street");
    fireEvent.click(streetOption);

    expect(handleSelect).toHaveBeenCalledWith("street");
    expect(screen.queryByTestId("context-preset-popover")).not.toBeInTheDocument();
  });

  it("cierra el selector al presionar la tecla Escape", () => {
    const handleSelect = vi.fn();
    render(
      <ContextPresetSelector
        contextPreset="home"
        onSelectContext={handleSelect}
        language="es"
      />
    );

    fireEvent.click(screen.getByTestId("context-preset-trigger"));
    expect(screen.getByTestId("context-preset-popover")).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByTestId("context-preset-popover")).not.toBeInTheDocument();
  });
});
