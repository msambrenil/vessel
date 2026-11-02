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

describe("AppSettingsSection — Configuración de Sistema", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renderiza la sección de configuración con idioma y opciones generales sin selectores de modo claro", () => {
    render(<AppSettingsSection />);

    expect(screen.queryByText(/\bapple\b/i)).toBeNull();
    expect(screen.queryByText(/claro \/ oscuro/i)).toBeNull();
    expect(screen.getByText("Español (Rioplatense)")).toBeInTheDocument();
    expect(screen.getByText("English")).toBeInTheDocument();
  });

  it("elimina entorno operativo, estado de radar, exportar/restaurar y command center; unifica sincronización y backup", () => {
    render(<AppSettingsSection />);

    // 8.1 - Sin entorno operativo
    expect(screen.queryByText(/entorno operativo/i)).toBeNull();

    // 8.2 - Sin estado de radar & GPS ni botones de fiesta en settings
    expect(screen.queryByText(/estado de radar/i)).toBeNull();
    expect(screen.queryByText(/llegué a la fiesta/i)).toBeNull();

    // 8.3 - Sin exportar ni restaurar; opciones unificadas
    expect(screen.queryByText(/exportar copia/i)).toBeNull();
    expect(screen.queryByText(/restaurar copia/i)).toBeNull();
    expect(screen.getByText(/Sincronización.*en la Nube/i)).toBeInTheDocument();
    expect(screen.getByText(/Copia de Seguridad/i)).toBeInTheDocument();

    // 8.4 - Sin command center
    expect(screen.queryByText(/command center/i)).toBeNull();
    expect(screen.queryByText(/vessel ops/i)).toBeNull();
  });
});
