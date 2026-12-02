import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, waitFor, cleanup } from "@testing-library/react";
import { BetaVipGateScreen } from "@/components/auth/BetaVipGateScreen";

const mockLoginWithGoogle = vi.fn();
const mockLoginWithEmail = vi.fn();
const mockRegisterWithEmail = vi.fn();
const mockResetPassword = vi.fn();
const mockValidateAndRedeemVipCode = vi.fn();

vi.mock("@/context/VesselContext", () => ({
  useSettings: () => ({
    language: "es",
    glassAppearance: "system",
    resolvedGlassTheme: "light",
    setGlassAppearance: vi.fn(),
  }),
  useAuth: () => ({
    authUser: null,
    loginWithGoogle: (...args: unknown[]) => mockLoginWithGoogle(...args),
    loginWithEmail: (...args: unknown[]) => mockLoginWithEmail(...args),
    registerWithEmail: (...args: unknown[]) => mockRegisterWithEmail(...args),
    resetPassword: (...args: unknown[]) => mockResetPassword(...args),
  }),
}));

vi.mock("@/lib/audio/SubBassAudioEngine", () => ({
  audioEngine: {
    playPulse: vi.fn(),
    playNudgeReceived: vi.fn(),
    playSignalSent: vi.fn(),
  },
}));

vi.mock("@/lib/firebase/inviteService", () => ({
  VIP_PENDING_CODE_STORAGE_KEY: "vessel_pending_vip_code",
  validateAndRedeemVipCode: (...args: unknown[]) => mockValidateAndRedeemVipCode(...args),
  getPendingUrlVipCode: () => {
    const params = new URLSearchParams(window.location.search);
    const code =
      params.get("vip") ||
      params.get("invite") ||
      params.get("promo") ||
      params.get("code");
    return code ? code.trim().toUpperCase() : null;
  },
}));

describe("BetaVipGateScreen — Login por defecto & códigos promocionales en pantalla", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
    window.history.replaceState(null, "", "/");

    mockLoginWithGoogle.mockResolvedValue({ success: true, user: { uid: "uid-google-1" } });
    mockLoginWithEmail.mockResolvedValue({ success: true, user: { uid: "uid-email-1" } });
    mockRegisterWithEmail.mockResolvedValue({ success: true, user: { uid: "uid-reg-1" } });
    mockResetPassword.mockResolvedValue({ success: true });
    mockValidateAndRedeemVipCode.mockImplementation(async (code: string) => ({
      isValid: code === "VESSEL-VIP",
      code,
      error: code === "VESSEL-VIP" ? undefined : "Código inválido.",
    }));
  });

  afterEach(() => {
    cleanup();
    window.history.replaceState(null, "", "/");
  });

  it("abre directamente en Iniciar sesión sin pedir código VIP bloqueante", () => {
    render(<BetaVipGateScreen onVipUnlocked={vi.fn()} />);

    expect(screen.getByRole("heading", { name: "Entrá a tu cuenta" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Iniciar sesión" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByLabelText("Correo electrónico")).toBeInTheDocument();
    expect(screen.getByLabelText("Contraseña (mín. 6 caracteres)")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Iniciar sesión" })).toBeInTheDocument();
    // Código promocional colapsable en Login, visible al tocar el botón
    expect(screen.getByTestId("gate-promo-toggle")).toBeInTheDocument();
    expect(screen.queryByTestId("gate-promo-panel")).toBeNull();
  });

  it("permite iniciar sesión sin código promocional", async () => {
    const onVipUnlocked = vi.fn();
    render(<BetaVipGateScreen onVipUnlocked={onVipUnlocked} />);

    fireEvent.change(screen.getByLabelText("Correo electrónico"), {
      target: { value: "cliente@vessel.app" },
    });
    fireEvent.change(screen.getByLabelText("Contraseña (mín. 6 caracteres)"), {
      target: { value: "secreto123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Iniciar sesión" }));

    await waitFor(() => {
      expect(mockLoginWithEmail).toHaveBeenCalledWith("cliente@vessel.app", "secreto123");
      expect(onVipUnlocked).toHaveBeenCalledTimes(1);
    });
    expect(mockValidateAndRedeemVipCode).not.toHaveBeenCalled();
  });

  it("muestra recuperación de contraseña inline y vuelve al login", async () => {
    render(<BetaVipGateScreen onVipUnlocked={vi.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: "¿Olvidaste tu contraseña?" }));
    expect(screen.getByRole("heading", { name: "Recuperar contraseña" })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Correo electrónico"), {
      target: { value: "olvido@vessel.app" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Enviar enlace de recuperación" }));

    await waitFor(() => {
      expect(mockResetPassword).toHaveBeenCalledWith("olvido@vessel.app");
      expect(screen.getByRole("status")).toHaveTextContent(/enlace para restablecer/i);
    });

    fireEvent.click(screen.getByRole("button", { name: "Volver a iniciar sesión" }));
    expect(screen.getByRole("heading", { name: "Entrá a tu cuenta" })).toBeInTheDocument();
  });

  it("muestra el campo de código promocional en Crear cuenta y permite registrarse con o sin código", async () => {
    const onVipUnlocked = vi.fn();
    render(<BetaVipGateScreen onVipUnlocked={onVipUnlocked} />);

    fireEvent.click(screen.getByRole("tab", { name: "Crear cuenta" }));
    expect(screen.getByRole("heading", { name: "Creá tu cuenta" })).toBeInTheDocument();
    expect(screen.getByTestId("gate-promo-panel")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Alias en el radar (Codename)"), {
      target: { value: "NUEVO_AR" },
    });
    fireEvent.change(screen.getByLabelText("Correo electrónico"), {
      target: { value: "nuevo@vessel.app" },
    });
    fireEvent.change(screen.getByLabelText("Contraseña (mín. 6 caracteres)"), {
      target: { value: "clave1234" },
    });
    fireEvent.change(screen.getByLabelText("Código promocional o invitación VIP (opcional)"), {
      target: { value: "VESSEL-VIP" },
    });
    fireEvent.click(screen.getByTestId("gate-promo-apply"));

    await waitFor(() => {
      expect(screen.getByTestId("gate-promo-applied")).toHaveTextContent("VESSEL-VIP");
    });

    fireEvent.click(screen.getByRole("button", { name: "Crear cuenta y entrar" }));

    await waitFor(() => {
      expect(mockRegisterWithEmail).toHaveBeenCalledWith(
        "nuevo@vessel.app",
        "clave1234",
        "NUEVO_AR",
        "Versatile"
      );
      expect(mockValidateAndRedeemVipCode).toHaveBeenCalledWith("VESSEL-VIP", "uid-reg-1");
      expect(onVipUnlocked).toHaveBeenCalledTimes(1);
    });
  });

  it("detecta ?promo=VESSEL-VIP en la URL y lo aplica automáticamente en la misma pantalla", async () => {
    window.history.replaceState(null, "", "/?promo=VESSEL-VIP");
    render(<BetaVipGateScreen onVipUnlocked={vi.fn()} />);

    await waitFor(() => {
      expect(mockValidateAndRedeemVipCode).toHaveBeenCalledWith("VESSEL-VIP", undefined);
      expect(screen.getByTestId("gate-promo-applied")).toHaveTextContent("VESSEL-VIP");
    });
    // Sigue en Iniciar sesión para que el usuario elija entrar o crear cuenta
    expect(screen.getByRole("heading", { name: "Entrá a tu cuenta" })).toBeInTheDocument();
  });
});
