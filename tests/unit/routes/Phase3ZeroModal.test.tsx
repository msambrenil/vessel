import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";

const mockPush = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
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

vi.mock("@/components/account/tabs/BoundariesTab", () => ({
  BoundariesTab: () => <div data-testid="boundaries-tab">BoundariesTab Content</div>,
}));

vi.mock("@/components/account/tabs/ReputationTab", () => ({
  ReputationTab: () => <div data-testid="reputation-tab">ReputationTab Content</div>,
}));

vi.mock("@/components/account/AppSettingsSection", () => ({
  AppSettingsSection: () => <div data-testid="app-settings-section">AppSettings Content</div>,
}));

vi.mock("@/components/profile/QuickShareQrModal", () => ({
  QuickShareQrModal: ({ onClose }: { onClose: () => void }) => (
    <div data-testid="quick-share-qr">
      <span>QR Content</span>
      <button data-testid="btn-close-qr" onClick={onClose}>
        Cerrar
      </button>
    </div>
  ),
}));

vi.mock("@/context/VesselContext", () => ({
  useSettings: () => ({
    language: "es",
    t: {},
  }),
}));

import AccountPhotosPage from "@/app/account/photos/page";
import AccountVibePage from "@/app/account/vibe/page";
import AccountKinksPage from "@/app/account/kinks/page";
import AccountLogisticsPage from "@/app/account/logistics/page";
import AccountSecurityPage from "@/app/account/security/page";
import AccountSettingsPage from "@/app/account/settings/page";
import AccountQrPage from "@/app/account/qr/page";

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

  it("AccountVibePage debe renderizar BioTab y volver a /account", () => {
    render(<AccountVibePage />);
    expect(screen.getByTestId("bio-tab")).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText("Volver a Mi Perfil"));
    expect(mockPush).toHaveBeenCalledWith("/account");
  });

  it("AccountKinksPage debe renderizar KinksTab y volver a /account", () => {
    render(<AccountKinksPage />);
    expect(screen.getByTestId("kinks-tab")).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText("Volver a Mi Perfil"));
    expect(mockPush).toHaveBeenCalledWith("/account");
  });

  it("AccountLogisticsPage debe renderizar LogisticsTab y volver a /account", () => {
    render(<AccountLogisticsPage />);
    expect(screen.getByTestId("logistics-tab")).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText("Volver a Mi Perfil"));
    expect(mockPush).toHaveBeenCalledWith("/account");
  });

  it("AccountSecurityPage debe renderizar tabs y sub-componentes", () => {
    render(<AccountSecurityPage />);
    expect(screen.getByTestId("reputation-tab")).toBeInTheDocument();
    fireEvent.click(screen.getByText("Límites & Privacidad"));
    expect(screen.getByTestId("boundaries-tab")).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText("Volver a Mi Perfil"));
    expect(mockPush).toHaveBeenCalledWith("/account");
  });

  it("AccountSettingsPage debe renderizar AppSettingsSection y volver a /account", () => {
    render(<AccountSettingsPage />);
    expect(screen.getByTestId("app-settings-section")).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText("Volver a Mi Perfil"));
    expect(mockPush).toHaveBeenCalledWith("/account");
  });

  it("AccountQrPage debe renderizar QuickShareQrModal y volver a /account", () => {
    render(<AccountQrPage />);
    expect(screen.getByTestId("quick-share-qr")).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("btn-close-qr"));
    expect(mockPush).toHaveBeenCalledWith("/account");
  });
});
