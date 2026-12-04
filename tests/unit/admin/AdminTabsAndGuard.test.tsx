import React from "react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";

const { subscribeUsersSpy, subscribeReportsSpy } = vi.hoisted(() => ({
  subscribeUsersSpy: vi.fn(() => () => {}),
  subscribeReportsSpy: vi.fn(() => () => {}),
}));

vi.mock("@/context/VesselContext", () => ({
  useRadarMatrix: () => ({ profiles: [], filteredProfiles: [] }),
  useLogistics: () => ({ tacticalHotspots: [] }),
  useAuth: () => ({
    authUser: null,
    isAuthenticated: false,
    openAuthModal: vi.fn(),
  }),
  useSettings: () => ({
    language: "es",
    featureFlags: { nocheVivaEnabled: false },
  }),
}));

vi.mock("@/lib/admin/adminService", async () => {
  const actual = await vi.importActual<typeof import("@/lib/admin/adminService")>(
    "@/lib/admin/adminService"
  );
  return {
    ...actual,
    subscribeToRealUsersForAdmin: subscribeUsersSpy,
    fetchRealStaffFromCloud: vi.fn().mockResolvedValue([]),
  };
});

vi.mock("@/lib/firebase/reportService", async () => {
  const actual = await vi.importActual<typeof import("@/lib/firebase/reportService")>(
    "@/lib/firebase/reportService"
  );
  return {
    ...actual,
    subscribeToModerationReports: subscribeReportsSpy,
  };
});

import AdminConsolePage from "@/app/admin/page";
import { DashboardOverviewTab } from "@/components/admin/tabs/DashboardOverviewTab";
import { UserManagementTab } from "@/components/admin/tabs/UserManagementTab";
import { ModerationTab } from "@/components/admin/tabs/ModerationTab";
import { MembershipsTab } from "@/components/admin/tabs/MembershipsTab";
import { BetaManagementTab } from "@/components/admin/tabs/BetaManagementTab";
import { HotspotsManagementTab } from "@/components/admin/tabs/HotspotsManagementTab";
import { KinksManagementTab } from "@/components/admin/tabs/KinksManagementTab";
import { StaffManagementTab } from "@/components/admin/tabs/StaffManagementTab";
import { AuditLogsTab } from "@/components/admin/tabs/AuditLogsTab";
import {
  DEFAULT_STAFF_MEMBERS,
  DEFAULT_QUOTA_SETTINGS,
  INITIAL_MOCK_REPORTS,
  INITIAL_AUDIT_LOGS,
  calculateDashboardMetrics,
} from "@/lib/admin/adminService";
import type { ManagedUserProfile } from "@/types/admin";
import { MOCK_PROFILES } from "@/data/mockProfiles";
import { ToastProvider } from "@/components/ui";

const sampleUsers: ManagedUserProfile[] = MOCK_PROFILES.slice(0, 2).map((p) => ({
  ...p,
  moderationStatus: "active",
  moderationNotes: [],
  forcedFogMode: false,
}));

describe("Consola Admin — Aislamiento Pre-Guard y Cobertura de Tabs", () => {
  const superadmin = DEFAULT_STAFF_MEMBERS[0];

  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it("NO ejecuta suscripciones Firestore de usuarios/denuncias si AdminAuthGuard bloquea el acceso", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ authorized: false }),
    });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <MemoryRouter initialEntries={["/admin"]}>
        <AdminConsolePage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/Acceso restringido/i)).toBeInTheDocument();
    });

    expect(subscribeUsersSpy).not.toHaveBeenCalled();
    expect(subscribeReportsSpy).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it("renderiza DashboardOverviewTab, AuditLogsTab y StaffManagementTab", () => {
    const metrics = calculateDashboardMetrics(sampleUsers, INITIAL_MOCK_REPORTS);
    const onNavigateTab = vi.fn();

    render(
      <ToastProvider>
        <DashboardOverviewTab metrics={metrics} onNavigateTab={onNavigateTab} />
        <AuditLogsTab logs={INITIAL_AUDIT_LOGS} />
        <StaffManagementTab
          staffList={DEFAULT_STAFF_MEMBERS}
          currentStaff={superadmin}
          onSaveStaffList={vi.fn()}
          onLogAction={vi.fn()}
        />
      </ToastProvider>
    );

    expect(screen.getByRole("heading", { name: /Resumen operativo/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Registro de auditoría/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Equipo y roles operativos/i })).toBeInTheDocument();
  });

  it("renderiza UserManagementTab, ModerationTab, MembershipsTab, BetaManagementTab, KinksManagementTab y HotspotsManagementTab", async () => {
    const onSelectUser = vi.fn();
    render(
      <MemoryRouter>
        <ToastProvider>
          <UserManagementTab
            users={sampleUsers}
            currentStaff={superadmin}
            selectedUser={null}
            onSelectUser={onSelectUser}
            onApplyModeration={vi.fn()}
            onAdjustKarma={vi.fn()}
            onVerifyUser={vi.fn()}
            onToggleFogMode={vi.fn()}
            onChangePlan={vi.fn()}
          />
          <ModerationTab
            reports={INITIAL_MOCK_REPORTS}
            currentStaff={superadmin}
            users={sampleUsers}
            onResolveReport={vi.fn()}
            onSelectUserForInspection={vi.fn()}
          />
          <MembershipsTab
            users={sampleUsers}
            currentStaff={superadmin}
            quotaSettings={DEFAULT_QUOTA_SETTINGS}
            onSaveQuotaSettings={vi.fn()}
            onChangePlan={vi.fn()}
          />
          <BetaManagementTab />
          <KinksManagementTab currentStaff={superadmin} />
          <HotspotsManagementTab currentStaff={superadmin} nocheVivaEnabled={false} />
        </ToastProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /Invitaciones y pases VIP/i })).toBeInTheDocument();
    });

    expect(screen.getByRole("heading", { name: /Directorio de usuarios/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Cola de denuncias y moderación/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Membresías y cuotas/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Catálogo de morbos y fetiches/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Lugares y puntos nocturnos/i })).toBeInTheDocument();

    // Verificar interacción básica en UserManagementTab
    fireEvent.click(screen.getAllByText(sampleUsers[0].codename)[0]);
    expect(onSelectUser).toHaveBeenCalledWith(sampleUsers[0]);
  });
});
