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

  it("renderiza la sección de configuración con selector de apariencia Dual (Claro/Oscuro/Auto), idioma y opciones generales", () => {
    render(<AppSettingsSection />);

    expect(screen.getByText("Apariencia")).toBeInTheDocument();
    expect(screen.getByTestId("settings-theme-light-btn")).toBeInTheDocument();
    expect(screen.getByTestId("settings-theme-dark-btn")).toBeInTheDocument();
    expect(screen.getByTestId("settings-theme-system-btn")).toBeInTheDocument();

    fireEvent.click(screen.getByTestId("settings-theme-light-btn"));
    expect(mockSetGlassAppearance).toHaveBeenCalledWith("light");

    expect(screen.getByText("Español")).toBeInTheDocument();
    expect(screen.getByText("Português (BR)")).toBeInTheDocument();
    expect(screen.getByText("English")).toBeInTheDocument();
    expect(screen.getByTestId("settings-lang-es-btn")).toBeInTheDocument();
    expect(screen.getByTestId("settings-lang-pt-btn")).toBeInTheDocument();
    expect(screen.getByTestId("settings-lang-en-btn")).toBeInTheDocument();
  });

  it("mantiene solo controles esenciales (apariencia, idioma, audio/háptica, purga) sin ruido técnico", () => {
    render(<AppSettingsSection />);

    // Controles eliminados en Ola 1
    expect(screen.queryByText(/entorno operativo/i)).toBeNull();
    expect(screen.queryByText(/estado de radar/i)).toBeNull();
    expect(screen.queryByText(/llegué a la fiesta/i)).toBeNull();
    expect(screen.queryByText(/exportar copia/i)).toBeNull();
    expect(screen.queryByText(/restaurar copia/i)).toBeNull();
    expect(screen.queryByText(/Sincronización.*en la Nube/i)).toBeNull();
    expect(screen.queryByText(/Copia de Seguridad/i)).toBeNull();
    expect(screen.queryByText(/Sistema de Unidades/i)).toBeNull();
    expect(screen.queryByText(/command center/i)).toBeNull();
    expect(screen.queryByText(/vessel ops/i)).toBeNull();

    // Controles esenciales conservados
    const es = getTranslations("es");
    expect(screen.getByText(es.settings.soundLabel)).toBeInTheDocument();
    expect(screen.getByText(es.settings.hapticLabel)).toBeInTheDocument();
    expect(screen.getByText(es.settings.purgeBtn)).toBeInTheDocument();
  });

  it("organiza los ajustes en 5 bloques con título claro y elimina ruido admin/técnico", () => {
    render(<AppSettingsSection />);

    expect(screen.getByText("Plan y Beneficios")).toBeInTheDocument();
    expect(screen.getByText("Apariencia e Idioma")).toBeInTheDocument();
    expect(screen.getByText("Sonido y Vibración")).toBeInTheDocument();
    expect(screen.getByText("Privacidad y Bloqueos")).toBeInTheDocument();
    expect(screen.getByText("Cuenta y Datos")).toBeInTheDocument();

    // Eliminado en la reorganización: pases VIP de admin y UID técnico
    expect(screen.queryByText(/Pases de Invitación VIP/i)).toBeNull();
    expect(screen.queryByText(/UID:/i)).toBeNull();
  });
});
