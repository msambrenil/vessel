import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { TRANSLATIONS } from "@/lib/i18n/translations";

const mockRemoveBoundaryProtocol = vi.fn();
const mockDeleteAccount = vi.fn();
const mockRouterPush = vi.fn();

const mockState = {
  boundaries: {
    "user-blocked-1": {
      targetProfileId: "user-blocked-1",
      protocol: "hard_boundary",
      chatStatus: "disconnected",
      publicAlbumsVisible: false,
      privateVaultRevoked: true,
      radarVisibility: "hidden",
      appliedAt: "01 dic 2026",
    },
    "user-soft-2": {
      targetProfileId: "user-soft-2",
      protocol: "polite_archive",
      chatStatus: "readonly",
      publicAlbumsVisible: true,
      privateVaultRevoked: true,
      radarVisibility: "attenuated",
    },
  },
  profiles: [
    { id: "user-blocked-1", codename: "SANTI_BA", avatarUrl: "" },
    { id: "user-soft-2", codename: "LUCAS_CABA", avatarUrl: "" },
  ],
};

vi.mock("@/context/VesselContext", () => ({
  useChat: () => ({
    boundaries: mockState.boundaries,
    removeBoundaryProtocol: mockRemoveBoundaryProtocol,
  }),
  useChatOptional: () => ({
    boundaries: mockState.boundaries,
    removeBoundaryProtocol: mockRemoveBoundaryProtocol,
  }),
  useRadarMatrix: () => ({
    profiles: mockState.profiles,
  }),
  useSettings: () => ({
    appSettings: {
      language: "es",
      unitSystem: "metric",
      glassAppearance: "system",
      soundEnabled: true,
      hapticFeedbackEnabled: true,
    },
    glassAppearance: "system",
    resolvedGlassTheme: "dark",
    setGlassAppearance: vi.fn(),
    updateAppSettings: vi.fn(),
    language: "es",
    setLanguage: vi.fn(),
    t: TRANSLATIONS.es,
    cleanupUserSessionData: vi.fn(),
  }),
  useAuth: () => ({
    authUser: { uid: "uid-owner", email: "user@vessel.app", providerData: [] },
    currentUserUid: "uid-owner",
    isAuthenticated: true,
    logout: vi.fn(),
    deleteAccount: mockDeleteAccount,
    openAuthModal: vi.fn(),
  }),
}));

vi.mock("@/context/domains/ChatContext", () => ({
  useChatOptional: () => ({
    boundaries: mockState.boundaries,
    removeBoundaryProtocol: mockRemoveBoundaryProtocol,
  }),
}));

vi.mock("@/lib/navigation/router", () => ({
  useRouter: () => ({
    push: mockRouterPush,
    replace: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    prefetch: vi.fn(),
    refresh: vi.fn(),
  }),
}));

import { BoundariesListCard } from "@/components/account/BoundariesListCard";
import { AppSettingsSection } from "@/components/account/AppSettingsSection";
import { deleteCurrentUserAccount } from "@/lib/firebase/accountDeletionService";
import { auth } from "@/lib/firebase/config";

describe("Blocked Users Management & Delete Account Flow", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockDeleteAccount.mockResolvedValue({ success: true });
  });

  it("BoundariesListCard separa usuarios bloqueados (hard_boundary) y permite desbloquearlos", () => {
    render(<BoundariesListCard />);

    expect(screen.getByTestId("blocked-users-section")).toBeInTheDocument();
    expect(screen.getByText("SANTI_BA")).toBeInTheDocument();
    expect(screen.getByText("LUCAS_CABA")).toBeInTheDocument();

    const unblockBtn = screen.getByTestId("unblock-user-btn-user-blocked-1");
    fireEvent.click(unblockBtn);

    expect(mockRemoveBoundaryProtocol).toHaveBeenCalledWith("user-blocked-1");
  });

  it("AppSettingsSection muestra lista desplegable de bloqueados y permite desbloquear", () => {
    render(<AppSettingsSection />);

    expect(screen.getByTestId("settings-blocked-users-card")).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("settings-blocked-toggle-btn"));

    expect(screen.getByTestId("settings-blocked-row-user-blocked-1")).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("settings-unblock-btn-user-blocked-1"));

    expect(mockRemoveBoundaryProtocol).toHaveBeenCalledWith("user-blocked-1");
  });

  it("AppSettingsSection exige confirmar con BORRAR antes de invocar deleteAccount y redirigir", async () => {
    render(<AppSettingsSection />);

    fireEvent.click(screen.getByTestId("settings-delete-account-btn"));
    expect(screen.getByTestId("delete-account-confirm-panel")).toBeInTheDocument();

    const confirmBtn = screen.getByTestId("settings-delete-account-confirm-btn");
    expect(confirmBtn).toBeDisabled();

    fireEvent.change(screen.getByTestId("delete-account-keyword-input"), {
      target: { value: "BORRAR" },
    });
    expect(confirmBtn).not.toBeDisabled();

    fireEvent.click(confirmBtn);

    await waitFor(() => {
      expect(mockDeleteAccount).toHaveBeenCalledTimes(1);
    });
    await waitFor(() => {
      expect(mockRouterPush).toHaveBeenCalledWith("/");
    });
  });

  it("deleteCurrentUserAccount purga almacenamiento local cuando no hay usuario en Firebase Auth", async () => {
    const prevUser = auth.currentUser;
    Object.defineProperty(auth, "currentUser", {
      value: null,
      configurable: true,
    });
    window.localStorage.setItem("vessel_test_key", "123");

    const result = await deleteCurrentUserAccount({ lang: "es" });

    expect(result.success).toBe(true);
    expect(window.localStorage.getItem("vessel_test_key")).toBeNull();

    Object.defineProperty(auth, "currentUser", {
      value: prevUser,
      configurable: true,
    });
  });
});
