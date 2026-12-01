import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";

const mockPush = vi.fn();
const mockReplace = vi.fn();

vi.mock("@/lib/navigation/router", () => ({
  useRouter: () => ({
    push: mockPush,
    replace: mockReplace,
    back: vi.fn(),
    prefetch: vi.fn(),
  }),
  usePathname: () => "/account/photos",
  useParams: () => ({}),
}));

vi.mock("@/lib/ui/viewTransitions", () => ({
  safeStartViewTransition: (cb: () => void) => cb(),
}));

vi.mock("@/components/account/UserAlbumManager", () => ({
  UserAlbumManager: () => <div data-testid="user-album-manager">AlbumManager Content</div>,
}));

vi.mock("@/components/account/tabs/BioTab", () => ({
  BioTab: () => <div data-testid="bio-tab">BioTab Content</div>,
}));

vi.mock("@/components/account/tabs/KinksTab", () => ({
  KinksTab: () => <div data-testid="kinks-tab">KinksTab Content</div>,
}));

vi.mock("@/components/account/tabs/LogisticsTab", () => ({
  LogisticsTab: () => <div data-testid="logistics-tab">LogisticsTab Content</div>,
}));

vi.mock("@/components/diary/DiaryHealthSection", () => ({
  DiaryHealthSection: () => <div data-testid="diary-health-section">DiaryHealth Content</div>,
}));

vi.mock("@/components/safety/EmergencyLinesCard", () => ({
  EmergencyLinesCard: () => <div data-testid="emergency-lines-card">EmergencyLines Content</div>,
}));

vi.mock("@/components/account/LocationPrivacySection", () => ({
  LocationPrivacySection: () => <div data-testid="location-privacy-section">LocationPrivacy Content</div>,
}));

vi.mock("@/components/account/tabs/ReputationTab", () => ({
  ReputationTab: () => <div data-testid="reputation-tab">ReputationTab Content</div>,
}));

vi.mock("@/components/account/BoundariesListCard", () => ({
  BoundariesListCard: () => <div data-testid="boundaries-list-card">BoundariesList Content</div>,
}));

vi.mock("@/components/account/AppSettingsSection", () => ({
  AppSettingsSection: () => <div data-testid="app-settings-section">AppSettings Content</div>,
}));

vi.mock("@/context/VesselContext", () => ({
  useSettings: () => ({
    language: "es",
    t: {},
  }),
  useAuth: () => ({
    myProfile: {
      id: "user-test-01",
      codename: "TEST_ME",
      hivStatus: "Negativo en PrEP",
      respectScore: 98,
      verification: { isVerified: true },
    },
  }),
  useDiary: () => ({
    diaryEntries: [],
    doxyPepTrackers: [],
    addDoxyPepTracker: vi.fn(),
    toggleHealthReminderResolved: vi.fn(),
  }),
  useLogistics: () => ({
    geoPrivacyLevel: "exact_discretized",
  }),
  useChat: () => ({
    boundaries: {},
  }),
}));

import AccountPhotosPage from "@/app/account/photos/page";
import AccountVibePage from "@/app/account/vibe/page";
import AccountKinksPage from "@/app/account/kinks/page";
import AccountLogisticsPage from "@/app/account/logistics/page";
import AccountSecurityPage from "@/app/account/security/page";
import AccountSettingsPage from "@/app/account/settings/page";

describe("Zero-Modal — Fase 3 (Centro de Identidad y Ajustes)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("AccountPhotosPage debe renderizar UserAlbumManager y volver a /account", () => {
    render(<AccountPhotosPage />);
    expect(screen.getByTestId("user-album-manager")).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText("Volver a Mi Perfil"));
    expect(mockPush).toHaveBeenCalledWith("/account");
  });

  it("AccountVibePage debe renderizar BioTab + LogisticsTab unificados y volver a /account", () => {
    render(<AccountVibePage />);
    expect(screen.getByTestId("bio-tab")).toBeInTheDocument();
    expect(screen.getByTestId("logistics-tab")).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText("Volver a Mi Perfil"));
    expect(mockPush).toHaveBeenCalledWith("/account");
  });

  it("AccountKinksPage debe renderizar KinksTab y volver a /account", () => {
    render(<AccountKinksPage />);
    expect(screen.getByTestId("kinks-tab")).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText("Volver a Mi Perfil"));
    expect(mockPush).toHaveBeenCalledWith("/account");
  });

  it("AccountLogisticsPage debe redirigir a /account/vibe", () => {
    render(<AccountLogisticsPage />);
    expect(mockReplace).toHaveBeenCalledWith("/account/vibe");
  });

  it("AccountSecurityPage debe mostrar Salud Sexual de entrada, mantener jerarquía y permitir filtrar secciones", () => {
    render(<AccountSecurityPage />);

    // Todos los bloques visibles inmediatamente al entrar en orden jerárquico
    expect(screen.getByTestId("security-posture-summary")).toBeInTheDocument();
    expect(screen.getByTestId("diary-health-section")).toBeInTheDocument();
    expect(screen.getByTestId("emergency-lines-card")).toBeInTheDocument();
    expect(screen.getByTestId("location-privacy-section")).toBeInTheDocument();
    expect(screen.getByTestId("reputation-tab")).toBeInTheDocument();
    expect(screen.getByTestId("boundaries-list-card")).toBeInTheDocument();

    // Filtrar a Límites
    fireEvent.click(screen.getByTestId("security-pill-boundaries"));
    expect(screen.getByTestId("boundaries-list-card")).toBeInTheDocument();
    expect(screen.queryByTestId("diary-health-section")).not.toBeInTheDocument();

    // Volver a Todo
    fireEvent.click(screen.getByTestId("security-pill-all"));
    expect(screen.getByTestId("diary-health-section")).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText("Volver a Mi Perfil"));
    expect(mockPush).toHaveBeenCalledWith("/account");
  });

  it("AccountSettingsPage debe renderizar AppSettingsSection y volver a /account", () => {
    render(<AccountSettingsPage />);
    expect(screen.getByTestId("app-settings-section")).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText("Volver a Mi Perfil"));
    expect(mockPush).toHaveBeenCalledWith("/account");
  });
});
