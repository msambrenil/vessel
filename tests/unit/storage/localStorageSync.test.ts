import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  loadFromStorage,
  saveToStorage,
  removeFromStorage,
  scheduleDeferredSave,
  flushDeferredSave,
  STORAGE_KEYS,
} from "@/lib/storage/localStorageSync";

describe("localStorageSync — Persistencia Local y Tareas Diferidas", () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.clearAllTimers();
  });

  it("debe retornar fallback si la clave no existe en localStorage", () => {
    const data = loadFromStorage("test_inexistent_key", { count: 0 });
    expect(data).toEqual({ count: 0 });
  });

  it("debe guardar y recuperar datos correctamente de forma síncrona", () => {
    const payload = { id: "p1", name: "OBSIDIAN" };
    saveToStorage("test_profile_key", payload);

    const retrieved = loadFromStorage("test_profile_key", null);
    expect(retrieved).toEqual(payload);
  });

  it("debe eliminar una clave correctamente", () => {
    saveToStorage("test_temp_key", { active: true });
    expect(loadFromStorage("test_temp_key", null)).toEqual({ active: true });

    removeFromStorage("test_temp_key");
    expect(loadFromStorage("test_temp_key", null)).toBeNull();
  });

  it("debe ejecutar guardado diferido con scheduleDeferredSave tras el retardo especificado", async () => {
    vi.useFakeTimers();

    scheduleDeferredSave("test_deferred_key", { deferred: true }, 100);

    // Antes de que pase el tiempo no debe estar aún en localStorage
    expect(loadFromStorage("test_deferred_key", null)).toBeNull();

    // Avanzamos el tiempo
    vi.advanceTimersByTime(150);

    expect(loadFromStorage("test_deferred_key", null)).toEqual({ deferred: true });

    vi.useRealTimers();
  });

  it("debe permitir cancelar un guardado diferido con flushDeferredSave", () => {
    vi.useFakeTimers();

    scheduleDeferredSave("test_cancelled_key", { cancelled: false }, 100);
    flushDeferredSave("test_cancelled_key");

    vi.advanceTimersByTime(150);

    expect(loadFromStorage("test_cancelled_key", null)).toBeNull();

    vi.useRealTimers();
  });

  it("debe contener las claves estándar del sistema en STORAGE_KEYS", () => {
    expect(STORAGE_KEYS.PROFILE).toBe("vessel_user_profile_v1");
    expect(STORAGE_KEYS.CHAT_MESSAGES).toBe("vessel_chat_messages_v1");
    expect(STORAGE_KEYS.SETTINGS).toBe("vessel_app_settings_v1");
    expect(STORAGE_KEYS.BETA_SIMULATED_LOCATION).toBe("vessel_beta_simulated_location_v1");
  });

  it("debe compartir la clave BETA_SIMULATED_LOCATION globalmente entre entornos", () => {
    saveToStorage(STORAGE_KEYS.BETA_SIMULATED_LOCATION, true, "test");
    expect(loadFromStorage(STORAGE_KEYS.BETA_SIMULATED_LOCATION, false, "real")).toBe(true);

    saveToStorage(STORAGE_KEYS.BETA_SIMULATED_LOCATION, false, "real");
    expect(loadFromStorage(STORAGE_KEYS.BETA_SIMULATED_LOCATION, true, "test")).toBe(false);
  });

  it("debe utilizar almacenamiento unificado sin prefijos particionados", () => {
    const profile = { codename: "VESSEL_USER" };

    saveToStorage(STORAGE_KEYS.PROFILE, profile);
    expect(window.localStorage.getItem(STORAGE_KEYS.PROFILE)).toBeTruthy();
    expect(loadFromStorage(STORAGE_KEYS.PROFILE, null)).toEqual(profile);
  });

  it("debe migrar automáticamente claves legadas con prefijo real_ o test_", () => {
    window.localStorage.setItem("real_" + STORAGE_KEYS.SETTINGS, JSON.stringify({ theme: "obsidian" }));

    const loaded = loadFromStorage(STORAGE_KEYS.SETTINGS, null);
    expect(loaded).toEqual({ theme: "obsidian" });
    // Debe haber migrado a la clave unificada y limpiado la clave prefijada
    expect(window.localStorage.getItem(STORAGE_KEYS.SETTINGS)).toBeTruthy();
    expect(window.localStorage.getItem("real_" + STORAGE_KEYS.SETTINGS)).toBeNull();
  });

  it("debe guardar y cargar colecciones pesadas con loadHeavyCollection y saveHeavyCollection", async () => {
    const { loadHeavyCollection, saveHeavyCollection } = await import("@/lib/storage/localStorageSync");

    const heavyData = [{ id: "album_1", name: "DARKROOM_VAULT", photos: ["photo_1", "photo_2"] }];
    await saveHeavyCollection("test_heavy_album", heavyData);

    const loaded = await loadHeavyCollection("test_heavy_album", []);
    expect(loaded).toEqual(heavyData);
  });
});
