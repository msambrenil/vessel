import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { GenderInterestOnboardingModal } from "@/components/auth/GenderInterestOnboardingModal";

const mockUpdateMyProfile = vi.fn();
const mockSetFilters = vi.fn();
const mockCloseGenderOnboarding = vi.fn();
const mockOnClose = vi.fn();

vi.mock("@/context/VesselContext", () => ({
  useAuth: () => ({
    isGenderOnboardingOpen: true,
    closeGenderOnboarding: mockCloseGenderOnboarding,
    currentUserUid: "usr-first-time",
    myProfile: {
      codename: "NUEVO",
      role: "Versatile",
      seekingRoles: [],
      genderInterests: [],
    },
    updateMyProfile: mockUpdateMyProfile,
  }),
  useRadarMatrix: () => ({
    setFilters: mockSetFilters,
  }),
  useSettings: () => ({
    language: "es",
  }),
}));

vi.mock("@/lib/audio/SubBassAudioEngine", () => ({
  audioEngine: {
    playPulse: vi.fn(),
    playVaultUnlock: vi.fn(),
  },
}));

describe("GenderInterestOnboardingModal — Primer Ingreso", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
  });

  it("muestra Tu rol, Qué rol buscás e Intereses y guarda todo como filtros por defecto", () => {
    render(
      <GenderInterestOnboardingModal embedded={true} onClose={mockOnClose} />
    );

    expect(screen.getByText("1. Tu rol")).toBeInTheDocument();
    expect(screen.getByText("2. ¿Qué rol buscás?")).toBeInTheDocument();
    expect(screen.getByText("3. ¿A quiénes querés ver?")).toBeInTheDocument();

    // Elegir mi rol -> Top
    fireEvent.click(screen.getByTestId("onboarding-my-role-Top"));
    // Elegir qué rol busco -> Bottom y Versatile
    fireEvent.click(screen.getByTestId("onboarding-seeking-role-Bottom"));
    fireEvent.click(screen.getByTestId("onboarding-seeking-role-Versatile"));
    // Elegir intereses -> Gays y Trans
    fireEvent.click(screen.getByTestId("onboarding-interest-gay"));
    fireEvent.click(screen.getByTestId("onboarding-interest-trans"));

    fireEvent.click(screen.getByTestId("onboarding-save-btn"));

    expect(mockUpdateMyProfile).toHaveBeenCalledWith({
      role: "Top",
      seekingRoles: ["Bottom", "Versatile"],
      genderInterests: ["gay", "trans"],
      isProfileSetupComplete: true,
    });

    expect(mockSetFilters).toHaveBeenCalledTimes(1);
    const updater = mockSetFilters.mock.calls[0][0] as (prev: Record<string, unknown>) => Record<string, unknown>;
    const nextFilters = updater({ roles: [], genderInterests: undefined });
    expect(nextFilters).toEqual({
      roles: ["Bottom", "Versatile"],
      genderInterests: ["gay", "trans"],
    });

    expect(
      window.localStorage.getItem("vessel_intent_onboarding_done_usr-first-time")
    ).toBe("1");
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it("permite saltar por ahora marcando el setup como completado sin restringir filtros", () => {
    render(
      <GenderInterestOnboardingModal embedded={true} onClose={mockOnClose} />
    );

    fireEvent.click(screen.getByTestId("onboarding-skip-btn"));

    expect(mockUpdateMyProfile).toHaveBeenCalledWith({
      isProfileSetupComplete: true,
    });
    expect(mockSetFilters).not.toHaveBeenCalled();
    expect(
      window.localStorage.getItem("vessel_intent_onboarding_done_usr-first-time")
    ).toBe("1");
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });
});
