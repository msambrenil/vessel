import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, waitFor } from "@testing-library/react";
import {
  PwaRegister,
  canTriggerReload,
  isDevEnvironment,
  buildCacheBustedUrl,
  isChunkLoadErrorMessage,
} from "@/components/pwa/PwaRegister";

describe("VESSEL // PwaRegister & Circuit Breaker", () => {
  beforeEach(() => {
    sessionStorage.clear();
    localStorage.clear();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  describe("canTriggerReload (Circuit Breaker)", () => {
    it("debe permitir la primera recarga y registrar el timestamp en sessionStorage", () => {
      const allowed = canTriggerReload("Test Primera Recarga");
      expect(allowed).toBe(true);

      const raw = sessionStorage.getItem("vessel_pwa_reload_guard");
      expect(raw).toBeTruthy();
      const record = JSON.parse(raw!);
      expect(record.count).toBe(1);
      expect(record.reason).toBe("Test Primera Recarga");
    });

    it("debe bloquear una segunda recarga si ocurre dentro de los 15 segundos (cooldown)", () => {
      const first = canTriggerReload("Primera");
      expect(first).toBe(true);

      // Intento inmediato siguiente
      const second = canTriggerReload("Segunda Inmediata");
      expect(second).toBe(false);
    });

    it("debe bloquear si se superan las 3 recargas por minuto", () => {
      const now = Date.now();
      sessionStorage.setItem(
        "vessel_pwa_reload_guard",
        JSON.stringify({
          timestamp: now - 16000, // Pasaron 16s del último, dentro de 60s
          reason: "Tercera",
          count: 3,
        })
      );

      const fourth = canTriggerReload("Cuarta Recarga");
      expect(fourth).toBe(false);
    });

    it("debe reiniciar el contador de recargas al vencer la ventana de 60 segundos", () => {
      const now = Date.now();
      sessionStorage.setItem(
        "vessel_pwa_reload_guard",
        JSON.stringify({
          timestamp: now - 61000, // Pasó más de 1 minuto
          reason: "Ventana Expirada",
          count: 3,
        })
      );

      const allowed = canTriggerReload("Nueva Actualización");
      expect(allowed).toBe(true);

      const raw = sessionStorage.getItem("vessel_pwa_reload_guard");
      const record = JSON.parse(raw!);
      expect(record.count).toBe(1);
    });
  });

  describe("Helpers de versión y recuperación de chunks", () => {
    it("buildCacheBustedUrl agrega _vessel_v preservando path y hash", () => {
      const busted = buildCacheBustedUrl("https://vessel.app/radar#top", "v2.22.0");
      expect(busted).toBe("https://vessel.app/radar?_vessel_v=v2.22.0#top");
    });

    it("isChunkLoadErrorMessage detecta errores de chunks obsoletos en Vite/Safari/Chrome", () => {
      expect(
        isChunkLoadErrorMessage("Failed to fetch dynamically imported module: /assets/RadarPage-123.js")
      ).toBe(true);
      expect(isChunkLoadErrorMessage("Importing a module script failed.")).toBe(true);
      expect(isChunkLoadErrorMessage("ChunkLoadError: Loading chunk 42 failed")).toBe(true);
      expect(isChunkLoadErrorMessage("Normal validation error")).toBe(false);
    });
  });

  describe("isDevEnvironment", () => {
    it("debe detectar localhost como entorno de desarrollo", () => {
      expect(isDevEnvironment()).toBe(true);
    });
  });

  describe("PwaRegister Component", () => {
    it("no debe registrar service worker en entorno de desarrollo", () => {
      const unregisterMock = vi.fn().mockResolvedValue(true);
      const getRegistrationsMock = vi.fn().mockResolvedValue([{ unregister: unregisterMock }]);

      Object.defineProperty(navigator, "serviceWorker", {
        value: {
          getRegistrations: getRegistrationsMock,
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
        },
        writable: true,
        configurable: true,
      });

      render(<PwaRegister />);

      expect(getRegistrationsMock).toHaveBeenCalled();
    });

    it("en producción purga CacheStorage y recarga con cache-buster al detectar nueva versión en /api/system/version", async () => {
      const originalLocation = window.location;
      const replaceMock = vi.fn();

      Object.defineProperty(window, "location", {
        value: {
          ...originalLocation,
          hostname: "app.vessel.ar",
          href: "https://app.vessel.ar/radar",
          search: "",
          replace: replaceMock,
          reload: vi.fn(),
        },
        writable: true,
        configurable: true,
      });

      const deleteCacheMock = vi.fn().mockResolvedValue(true);
      Object.defineProperty(window, "caches", {
        value: {
          keys: vi.fn().mockResolvedValue(["vessel-shell-v2.21.0"]),
          delete: deleteCacheMock,
        },
        writable: true,
        configurable: true,
      });

      Object.defineProperty(navigator, "serviceWorker", {
        value: {
          register: vi.fn().mockResolvedValue({
            update: vi.fn().mockResolvedValue(undefined),
            addEventListener: vi.fn(),
          }),
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
          controller: null,
        },
        writable: true,
        configurable: true,
      });

      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({
          ok: true,
          json: async () => ({
            version: "v99.0.0",
            buildTimestamp: "2099-01-01T00:00:00-03:00",
          }),
        })
      );

      render(<PwaRegister />);

      await waitFor(
        () => {
          expect(deleteCacheMock).toHaveBeenCalledWith("vessel-shell-v2.21.0");
          expect(replaceMock).toHaveBeenCalledWith(
            "https://app.vessel.ar/radar?_vessel_v=v99.0.0"
          );
        },
        { timeout: 2000 }
      );

      Object.defineProperty(window, "location", {
        value: originalLocation,
        writable: true,
        configurable: true,
      });
    });
  });
});
