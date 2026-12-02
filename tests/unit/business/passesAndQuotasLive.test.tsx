import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import React from "react";
import { render, screen, act, fireEvent, waitFor } from "@testing-library/react";
import { isTemporaryPassActive } from "@/lib/business/freeTierLimits";
import {
  DEFAULT_LIVE_QUOTA_SETTINGS,
  getSystemControlState,
} from "@/lib/version/systemControlService";
import { STORAGE_KEYS } from "@/lib/storage/localStorageSync";

vi.mock("@/lib/audio/SubBassAudioEngine", () => ({
  audioEngine: {
    playSubBass: vi.fn(),
    playPulse: vi.fn(),
    playSignalSent: vi.fn(),
    playSuccess: vi.fn(),
    playError: vi.fn(),
    playMilestoneConfirm: vi.fn(),
    playVaultUnlock: vi.fn(),
    setSoundEnabled: vi.fn(),
    setMuted: vi.fn(),
    setHapticsEnabled: vi.fn(),
  },
}));

vi.mock("@/lib/firebase/userDataService", () => ({
  saveFullUserDataToCloud: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("@/lib/firebase/authService", () => ({
  onAuthChange: vi.fn((cb: (u: unknown) => void) => {
    cb(null);
    return () => {};
  }),
}));

vi.mock("@/lib/firebase/albumService", () => ({
  syncCloudAlbums: vi.fn().mockResolvedValue([]),
  saveCloudAlbum: vi.fn().mockResolvedValue(undefined),
  deleteCloudAlbum: vi.fn().mockResolvedValue(undefined),
  addMediaToCloudAlbum: vi.fn().mockResolvedValue(undefined),
  deleteMediaFromCloudAlbum: vi.fn().mockResolvedValue(undefined),
}));

import { I18nProvider } from "@/context/domains/I18nContext";
import { SettingsProvider, useSettings } from "@/context/domains/SettingsContext";

const Probe: React.FC = () => {
  const {
    userPlan,
    isUnlimited,
    partyPass,
    weekendPass,
    quotaSettings,
    activatePartyPass,
    activateWeekendPass,
  } = useSettings();

  return (
    <div>
      <span data-testid="user-plan">{userPlan}</span>
      <span data-testid="is-unlimited">{String(isUnlimited)}</span>
      <span data-testid="party-active">{String(Boolean(partyPass?.isActive))}</span>
      <span data-testid="weekend-active">{String(Boolean(weekendPass?.isActive))}</span>
      <span data-testid="quota-matrix">{quotaSettings.maxFreeProfilesInMatrix}</span>
      <span data-testid="quota-favs">{quotaSettings.maxFreeFavorites}</span>
      <button onClick={() => activatePartyPass()}>Activar Fiesta</button>
      <button onClick={() => activateWeekendPass()}>Activar Finde</button>
    </div>
  );
};

describe("FEAT-268 — Pases Temporales (Expiración) y Cuotas Live desde Admin", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("isTemporaryPassActive valida vigencia real contra expiresAt", () => {
    const now = Date.UTC(2026, 11, 2, 12, 0, 0);
    expect(isTemporaryPassActive(null, now)).toBe(false);
    expect(isTemporaryPassActive({ isActive: false, expiresAt: null }, now)).toBe(false);
    expect(
      isTemporaryPassActive(
        { isActive: true, expiresAt: new Date(now + 60_000).toISOString() },
        now
      )
    ).toBe(true);
    expect(
      isTemporaryPassActive(
        { isActive: true, expiresAt: new Date(now - 60_000).toISOString() },
        now
      )
    ).toBe(false);
  });

  it("activatePartyPass y activateWeekendPass otorgan isUnlimited sin mutar userPlan permanentemente", async () => {
    render(
      <I18nProvider>
        <SettingsProvider>
          <Probe />
        </SettingsProvider>
      </I18nProvider>
    );

    expect(screen.getByTestId("user-plan")).toHaveTextContent("free");
    expect(screen.getByTestId("is-unlimited")).toHaveTextContent("false");

    fireEvent.click(screen.getByText("Activar Fiesta"));
    expect(screen.getByTestId("is-unlimited")).toHaveTextContent("true");
    expect(screen.getByTestId("party-active")).toHaveTextContent("true");
    expect(screen.getByTestId("user-plan")).toHaveTextContent("free");

    fireEvent.click(screen.getByText("Activar Finde"));
    expect(screen.getByTestId("is-unlimited")).toHaveTextContent("true");
    expect(screen.getByTestId("weekend-active")).toHaveTextContent("true");
    expect(screen.getByTestId("user-plan")).toHaveTextContent("free");
  });

  it("revoca isUnlimited automáticamente cuando un pase guardado en storage ya expiró", async () => {
    const expiredIso = new Date(Date.now() - 10_000).toISOString();
    localStorage.setItem(
      STORAGE_KEYS.PARTY_PASS,
      JSON.stringify({ isActive: true, expiresAt: expiredIso })
    );
    localStorage.setItem(
      STORAGE_KEYS.WEEKEND_PASS,
      JSON.stringify({ isActive: true, expiresAt: expiredIso })
    );

    render(
      <I18nProvider>
        <SettingsProvider>
          <Probe />
        </SettingsProvider>
      </I18nProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId("is-unlimited")).toHaveTextContent("false");
    });
    expect(screen.getByTestId("user-plan")).toHaveTextContent("free");
  });

  it("propaga en vivo las cuotas editadas vía vessel:system-control-updated", async () => {
    render(
      <I18nProvider>
        <SettingsProvider>
          <Probe />
        </SettingsProvider>
      </I18nProvider>
    );

    expect(screen.getByTestId("quota-matrix")).toHaveTextContent(
      String(DEFAULT_LIVE_QUOTA_SETTINGS.maxFreeProfilesInMatrix)
    );

    const baseState = await getSystemControlState();
    act(() => {
      window.dispatchEvent(
        new CustomEvent("vessel:system-control-updated", {
          detail: {
            ...baseState,
            quotaSettings: {
              ...DEFAULT_LIVE_QUOTA_SETTINGS,
              maxFreeProfilesInMatrix: 24,
              maxFreeFavorites: 7,
            },
          },
        })
      );
    });

    await waitFor(() => {
      expect(screen.getByTestId("quota-matrix")).toHaveTextContent("24");
      expect(screen.getByTestId("quota-favs")).toHaveTextContent("7");
    });
  });
});
