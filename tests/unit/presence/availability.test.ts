import { describe, it, expect } from "vitest";
import {
  isProfileAvailableNow,
  isProfileLiveInTide,
  getAvailableNowRemainingMinutes,
  getUnifiedPresence,
  getActiveSignalPillLabel,
} from "@/lib/presence/availability";

describe("availability — Presencia Unificada (bodyState + onTheClock + Signal)", () => {
  const futureMs = (mins: number) => Date.now() + mins * 60 * 1000;
  const pastMs = (mins: number) => Date.now() - mins * 60 * 1000;
  const futureIso = (mins: number) => new Date(futureMs(mins)).toISOString();
  const pastIso = (mins: number) => new Date(pastMs(mins)).toISOString();

  it("considera disponible AHORA cuando existe una señal activa de 30m (now_30m)", () => {
    const profile = { bodyState: "dormant" as const };
    const signal = {
      isActive: true,
      timeframe: "now_30m" as const,
      expiresAt: futureMs(25),
    };

    expect(isProfileAvailableNow(profile, signal)).toBe(true);
    expect(isProfileLiveInTide(profile, signal)).toBe(true);
    expect(getUnifiedPresence(profile, signal)).toBe("now");
    const mins = getAvailableNowRemainingMinutes(profile, signal);
    expect(mins).toBeGreaterThanOrEqual(24);
    expect(mins).toBeLessThanOrEqual(26);
  });

  it("considera disponible AHORA cuando onTheClock está activo y vigente", () => {
    const profile = {
      bodyState: "open" as const,
      onTheClock: {
        isActive: true,
        durationMinutes: 60,
        startedAt: pastIso(15),
        expiresAt: futureIso(45),
      },
    };

    expect(isProfileAvailableNow(profile, null)).toBe(true);
    expect(getUnifiedPresence(profile, null)).toBe("now");
    const mins = getAvailableNowRemainingMinutes(profile, null);
    expect(mins).toBeGreaterThanOrEqual(44);
    expect(mins).toBeLessThanOrEqual(46);
  });

  it("descarta estados expirados de onTheClock o señal aunque isActive siga true", () => {
    const profile = {
      bodyState: "dormant" as const,
      onTheClock: {
        isActive: true,
        durationMinutes: 60,
        startedAt: pastIso(90),
        expiresAt: pastIso(5),
      },
    };
    const expiredSignal = {
      isActive: true,
      timeframe: "now_30m" as const,
      expiresAt: pastMs(2),
    };

    expect(isProfileAvailableNow(profile, expiredSignal)).toBe(false);
    expect(getAvailableNowRemainingMinutes(profile, expiredSignal)).toBeNull();
    expect(getUnifiedPresence(profile, expiredSignal)).toBe("quiet");
  });

  it("distingue 'today' cuando está abierto sin urgencia inmediata vs 'quiet'", () => {
    expect(getUnifiedPresence({ bodyState: "open" }, null)).toBe("today");
    expect(
      getUnifiedPresence(
        { bodyState: "dormant" },
        { isActive: true, timeframe: "later_2h", expiresAt: futureMs(90) }
      )
    ).toBe("today");
    expect(getUnifiedPresence({ bodyState: "occupied" }, null)).toBe("quiet");
  });

  it("traduce ventanas de señal activa a etiquetas humanas amigables ('En un rato', 'Esta noche', 'Este finde', 'Hoy')", () => {
    expect(getActiveSignalPillLabel("later_2h", "es")).toBe("En un rato");
    expect(getActiveSignalPillLabel("tonight", "es")).toBe("Esta noche");
    expect(getActiveSignalPillLabel("weekend", "es")).toBe("Este finde");
    expect(getActiveSignalPillLabel("now_30m", "es")).toBe("Hoy");
    expect(getActiveSignalPillLabel(undefined, "es")).toBe("Hoy");

    expect(getActiveSignalPillLabel("later_2h", "en")).toBe("Soon");
    expect(getActiveSignalPillLabel("tonight", "en")).toBe("Tonight");
    expect(getActiveSignalPillLabel("weekend", "en")).toBe("Weekend");

    expect(getActiveSignalPillLabel("later_2h", "pt")).toBe("Logo mais");
    expect(getActiveSignalPillLabel("tonight", "pt")).toBe("Hoje à noite");
    expect(getActiveSignalPillLabel("weekend", "pt")).toBe("No finde");
  });
});
