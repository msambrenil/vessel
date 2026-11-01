import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { getTranslations } from "@/lib/i18n/translations";

const mockSetGlassAppearance = vi.fn();
const mockUpdateAppSettings = vi.fn();

vi.mock("@/context/VesselContext", () => ({
  useSettings: () => ({
    appSettings: {
      language: "es",
      unitSystem: "metric",
      glassAppearance: "dark",
      cloudSyncEnabled: true,
      lastCloudSyncAt: "Hoy",
      autoBackupEnabled: true,
      lastBackupAt: "Hoy",
      soundEnabled: true,
      hapticFeedbackEnabled: true,
      highPrecisionGps: true,
      antiTriangulationStrict: false,
      contextPreset: "home",
    },
    glassAppearance: "dark",
    resolvedGlassTheme: "dark",
    setGlassAppearance: mockSetGlassAppearance,
    updateAppSettings: mockUpdateAppSettings,
    language: "es",
    t: getTranslations("es"),
  }),
  useAuth: () => ({
    authUser: { uid: "user-123", email: "mauricio@vessel.app" },
    myProfile: { codename: "MAURICIO" },
  }),
  useLogistics: () => ({
    tacticalHotspots: [],
  }),
  useRadarMatrix: () => ({
    profiles: [],
  }),
}));

import { AppSettingsSection } from "@/components/account/AppSettingsSection";

describe("AppSettingsSection — Liquid Glass Dual Appearance Selector", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renderiza el selector de apariencia con Oscuro, Claro y Automático", () => {
    render(<AppSettingsSection />);

    expect(screen.getByText("Apariencia // Apple Liquid Glass")).toBeInTheDocument();
    expect(screen.getAllByText("Oscuro").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("Claro").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("Automático")).toBeInTheDocument();
  });

  it("al hacer clic en la tarjeta interactiva de Modo Claro llama a setGlassAppearance('light')", () => {
    render(<AppSettingsSection />);

    const lightCardBtn = screen.getByRole("button", {
      name: /Alabastro & Cristal Perlado/i,
    });
    fireEvent.click(lightCardBtn);

    expect(mockSetGlassAppearance).toHaveBeenCalledWith("light");
  });

  it("al hacer clic en la tarjeta interactiva de Modo Oscuro llama a setGlassAppearance('dark')", () => {
    render(<AppSettingsSection />);

    const darkCardBtn = screen.getByRole("button", {
      name: /Obsidiana & Cristal Ahumado/i,
    });
    fireEvent.click(darkCardBtn);

    expect(mockSetGlassAppearance).toHaveBeenCalledWith("dark");
  });
});
