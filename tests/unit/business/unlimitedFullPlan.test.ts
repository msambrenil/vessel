import { describe, it, expect } from "vitest";
import {
  FREE_TIER_LIMITS,
  SUBSCRIPTION_PRICING,
  canUnsendMessage,
  getWeeklyFlashDaysRemaining,
  isAlbumGrantActive,
  isWeeklyFlashAvailable,
} from "@/lib/business/freeTierLimits";
import { hasSurgicalFiltersActive } from "@/lib/radar/radarFilters";
import { FilterState } from "@/types/vessel";

const BASE_FILTERS: FilterState = {
  bodyStates: ["open", "occupied", "dormant"],
  roles: [],
  minIntensity: 1,
  maxDistanceKm: 5,
  immediateHostOnly: false,
  selectedKinks: [],
  energyVibes: [],
  onlyAntiGhost: false,
  searchQuery: "",
  onlyVerified: false,
  onlyMutualKinks: false,
  onlyFavorites: false,
  clearPhotoOnly: false,
  hasPrivateVaultOnly: false,
  prepOnly: false,
  minAge: null,
  maxAge: null,
};

describe("VESSEL UNLIMITED Full Plan — Reglas y Helpers", () => {
  it("alinea todos los precios en SUBSCRIPTION_PRICING con el paywall oficial", () => {
    expect(SUBSCRIPTION_PRICING.monthlyUsd).toBe(9.99);
    expect(SUBSCRIPTION_PRICING.annualUsd).toBe(59.99);
    expect(SUBSCRIPTION_PRICING.annualMonthlyEquivalentUsd).toBe(4.99);
    expect(SUBSCRIPTION_PRICING.partyPassUsd).toBe(1.99);
    expect(SUBSCRIPTION_PRICING.weekendPassUsd).toBe(2.99);
    expect(SUBSCRIPTION_PRICING.flashBoostUsd).toBe(0.99);
  });

  it("hasSurgicalFiltersActive detecta filtros quirúrgicos sin bloquear filtros gratuitos básicos", () => {
    expect(hasSurgicalFiltersActive(BASE_FILTERS)).toBe(false);
    expect(hasSurgicalFiltersActive({ ...BASE_FILTERS, onlyVerified: true })).toBe(false);
    expect(hasSurgicalFiltersActive({ ...BASE_FILTERS, onlyFavorites: true })).toBe(false);

    expect(hasSurgicalFiltersActive({ ...BASE_FILTERS, immediateHostOnly: true })).toBe(true);
    expect(hasSurgicalFiltersActive({ ...BASE_FILTERS, selectedKinks: ["leather"] })).toBe(true);
    expect(hasSurgicalFiltersActive({ ...BASE_FILTERS, clearPhotoOnly: true })).toBe(true);
    expect(hasSurgicalFiltersActive({ ...BASE_FILTERS, hasPrivateVaultOnly: true })).toBe(true);
    expect(hasSurgicalFiltersActive({ ...BASE_FILTERS, prepOnly: true })).toBe(true);
    expect(hasSurgicalFiltersActive({ ...BASE_FILTERS, minAge: 25, maxAge: 35 })).toBe(true);
  });

  it("isAlbumGrantActive valida llaves permanentes y llaves temporales vigentes/expiradas", () => {
    const now = Date.UTC(2026, 11, 2, 12, 0, 0);
    const twoHoursLater = new Date(now + 2 * 3600_000).toISOString();
    const oneMinuteAgo = new Date(now - 60_000).toISOString();

    expect(
      isAlbumGrantActive({ sharedWithProfileIds: ["u-perm"] }, "u-perm", now)
    ).toBe(true);

    expect(
      isAlbumGrantActive(
        {
          sharedGrants: {
            "u-temp": { expiresAt: twoHoursLater },
          },
        },
        "u-temp",
        now
      )
    ).toBe(true);

    expect(
      isAlbumGrantActive(
        {
          sharedWithProfileIds: ["u-expired"],
          sharedGrants: {
            "u-expired": { expiresAt: oneMinuteAgo },
          },
        },
        "u-expired",
        now
      )
    ).toBe(false);
  });

  it("isWeeklyFlashAvailable y getWeeklyFlashDaysRemaining respetan el cooldown de 7 días", () => {
    const now = Date.UTC(2026, 11, 10, 12, 0, 0);
    expect(isWeeklyFlashAvailable(null, now)).toBe(true);
    expect(getWeeklyFlashDaysRemaining(null, now)).toBe(0);

    const twoDaysAgo = new Date(now - 2 * 24 * 3600_000).toISOString();
    expect(isWeeklyFlashAvailable(twoDaysAgo, now)).toBe(false);
    expect(getWeeklyFlashDaysRemaining(twoDaysAgo, now)).toBe(
      FREE_TIER_LIMITS.weeklyFlashCooldownDays - 2
    );

    const eightDaysAgo = new Date(now - 8 * 24 * 3600_000).toISOString();
    expect(isWeeklyFlashAvailable(eightDaysAgo, now)).toBe(true);
    expect(getWeeklyFlashDaysRemaining(eightDaysAgo, now)).toBe(0);
  });

  it("canUnsendMessage permite anular solo en Unlimited dentro de la ventana de 15 minutos", () => {
    const now = Date.UTC(2026, 11, 2, 12, 0, 0);
    const fiveMinAgo = new Date(now - 5 * 60_000).toISOString();
    const twentyMinAgo = new Date(now - 20 * 60_000).toISOString();

    expect(canUnsendMessage(fiveMinAgo, false, now)).toBe(false);
    expect(canUnsendMessage(fiveMinAgo, true, now)).toBe(true);
    expect(canUnsendMessage(twentyMinAgo, true, now)).toBe(false);
  });
});
