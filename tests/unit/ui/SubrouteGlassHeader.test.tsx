import { describe, it, expect, vi } from "vitest";
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { SubrouteGlassHeader } from "@/components/ui";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";

describe("SubrouteGlassHeader — Liquid Glass Subroute Bar (Phase 1)", () => {
  it("renders title, subtitle, icon, rightAction, bottomSlot, and triggers onBack with pulse", () => {
    const handleBack = vi.fn();
    const pulseSpy = vi.spyOn(audioEngine, "playPulse");

    render(
      <SubrouteGlassHeader
        title="Filters & Matrix"
        subtitle="18 active signals nearby"
        icon={<span data-testid="header-icon">*</span>}
        onBack={handleBack}
        backLabel="Radar"
        backAriaLabel="Back to Radar"
        rightAction={<button type="button">Reset</button>}
        bottomSlot={<div data-testid="subroute-tabs">Tabs</div>}
      />
    );

    const header = screen.getByTestId("subroute-glass-header");
    expect(header.className).toContain("liquid-glass-sticky-bar");
    expect(header.className).toContain("sticky");

    expect(screen.getByRole("heading", { name: "Filters & Matrix" })).toBeInTheDocument();
    expect(screen.getByText("18 active signals nearby")).toBeInTheDocument();
    expect(screen.getByTestId("header-icon")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reset" })).toBeInTheDocument();
    expect(screen.getByTestId("subroute-tabs")).toBeInTheDocument();

    const backBtn = screen.getByLabelText("Back to Radar");
    fireEvent.click(backBtn);

    expect(handleBack).toHaveBeenCalledTimes(1);
    expect(pulseSpy).toHaveBeenCalled();
  });

  it("honors soundEffect='none' and doesn't trigger audio pulse", () => {
    const handleBack = vi.fn();
    const pulseSpy = vi.spyOn(audioEngine, "playPulse");
    pulseSpy.mockClear();

    render(
      <SubrouteGlassHeader
        title="No Sound Bar"
        onBack={handleBack}
        soundEffect="none"
      />
    );

    const backBtn = screen.getByRole("button", { name: "Volver" });
    fireEvent.click(backBtn);

    expect(handleBack).toHaveBeenCalledTimes(1);
    expect(pulseSpy).not.toHaveBeenCalled();
  });

  it("supports non-sticky placement when sticky=false", () => {
    render(
      <SubrouteGlassHeader
        title="Static Header"
        onBack={() => {}}
        sticky={false}
      />
    );

    const header = screen.getByTestId("subroute-glass-header");
    expect(header.className).toContain("relative");
    expect(header.className).not.toContain("sticky top-0");
  });

  it("supports root view mode without onBack/back button while rendering tag, titleId and subtitleId", () => {
    render(
      <SubrouteGlassHeader
        title="Agenda de Encuentros"
        subtitle="Tus próximas citas"
        tag="Privado"
        titleId="root-title"
        subtitleId="root-subtitle"
      />
    );

    const heading = screen.getByRole("heading", { name: "Agenda de Encuentros" });
    expect(heading).toHaveAttribute("id", "root-title");
    expect(screen.getByText("Tus próximas citas")).toHaveAttribute("id", "root-subtitle");
    expect(screen.getByText("Privado")).toBeInTheDocument();
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByTestId("desktop-window-close-btn")).toBeNull();
  });
});
