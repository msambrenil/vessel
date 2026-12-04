"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { lazyComponent } from "@/lib/ui/lazyComponent";
import {
  StaffMember,
  ManagedUserProfile,
  ModerationReport,
  AdminAuditLogEntry,
  GlobalQuotaSettings,
  UserModerationStatus,
  AuditActionType,
} from "@/types/admin";
import {
  getStaffMembers,
  saveStaffMembers,
  getActiveStaffSession,
  setActiveStaffSession,
  fetchRealStaffFromCloud,
  getAdminAuditLogs,
  logAdminAction,
  subscribeToAdminAuditLogs,
  getModerationReports,
  updateReportStatus,
  getGlobalQuotaSettings,
  saveGlobalQuotaSettings,
  getManagedProfiles,
  subscribeToRealUsersForAdmin,
  applyUserModeration,
  adjustUserKarma,
  verifyUserProfile,
  toggleUserForcedFogMode,
  changeUserPlan,
  calculateDashboardMetrics,
  isTestOrMockProfileId,
  deleteUserByAdmin,
  recordDeletedUserId,
} from "@/lib/admin/adminService";
import { isDeletedUserId } from "@/lib/storage/deletedUsersRegistry";
import { subscribeToModerationReports } from "@/lib/firebase/reportService";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { AdminNav, AdminTabId } from "@/components/admin/AdminNav";
import { AdminAuthGuard } from "@/components/admin/AdminAuthGuard";
import { RouteErrorBoundary } from "@/components/shell/RouteErrorBoundary";
import {
  useRadarMatrix,
  useLogistics,
  useAuth,
  useSettings,
} from "@/context/VesselContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { getAllKinks, subscribeToKinksCatalog } from "@/lib/kinks/kinkAdminService";
import { useParams, useRouter, useSearchParams } from "@/lib/navigation/router";
import { isValidAdminTab } from "@/lib/validation/runtimeSchemas";
import {
  ConnectedButtonGroup,
  Skeleton,
  ToastProvider,
} from "@/components/ui";
import {
  Compass,
  CreditCard,
  FileText,
  Flame,
  Megaphone,
  ShieldAlert,
  Ticket,
  UserCog,
  Users,
} from "lucide-react";
import {
  isAnnouncementVisibleNow,
  subscribeToCommunityAnnouncements,
} from "@/lib/announcements/communityAnnouncementService";
import {
  subscribeToSystemControl,
  updateGlobalQuotaSettings,
} from "@/lib/version/systemControlService";

const TabFallback = () => (
  <div className="space-y-4 py-2">
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <Skeleton className="h-32 w-full" />
      <Skeleton className="h-32 w-full" />
      <Skeleton className="h-32 w-full" />
      <Skeleton className="h-32 w-full" />
    </div>
    <Skeleton className="h-72 w-full" />
  </div>
);

const DashboardOverviewTab = lazyComponent(
  () => import("@/components/admin/tabs/DashboardOverviewTab").then((m) => ({ default: m.DashboardOverviewTab })),
  TabFallback
);
const UserManagementTab = lazyComponent(
  () => import("@/components/admin/tabs/UserManagementTab").then((m) => ({ default: m.UserManagementTab })),
  TabFallback
);
const ModerationTab = lazyComponent(
  () => import("@/components/admin/tabs/ModerationTab").then((m) => ({ default: m.ModerationTab })),
  TabFallback
);
const HotspotsManagementTab = lazyComponent(
  () => import("@/components/admin/tabs/HotspotsManagementTab").then((m) => ({ default: m.HotspotsManagementTab })),
  TabFallback
);
const KinksManagementTab = lazyComponent(
  () => import("@/components/admin/tabs/KinksManagementTab").then((m) => ({ default: m.KinksManagementTab })),
  TabFallback
);
const MembershipsTab = lazyComponent(
  () => import("@/components/admin/tabs/MembershipsTab").then((m) => ({ default: m.MembershipsTab })),
  TabFallback
);
const BetaManagementTab = lazyComponent(
  () => import("@/components/admin/tabs/BetaManagementTab").then((m) => ({ default: m.BetaManagementTab })),
  TabFallback
);
const StaffManagementTab = lazyComponent(
  () => import("@/components/admin/tabs/StaffManagementTab").then((m) => ({ default: m.StaffManagementTab })),
  TabFallback
);
const AuditLogsTab = lazyComponent(
  () => import("@/components/admin/tabs/AuditLogsTab").then((m) => ({ default: m.AuditLogsTab })),
  TabFallback
);
const SystemVersionTab = lazyComponent(
  () => import("@/components/admin/tabs/SystemVersionTab").then((m) => ({ default: m.SystemVersionTab })),
  TabFallback
);
const AnnouncementsManagementTab = lazyComponent(
  () =>
    import("@/components/admin/tabs/AnnouncementsManagementTab").then((m) => ({
      default: m.AnnouncementsManagementTab,
    })),
  TabFallback
);

export default function AdminConsolePage() {
  return (
    <ToastProvider>
      <AdminAuthGuard>
        <AdminConsoleWorkspace />
      </AdminAuthGuard>
    </ToastProvider>
  );
}

function AdminConsoleWorkspace() {
  const params = useParams<{ tab?: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();

  const { profiles, filteredProfiles } = useRadarMatrix();
  const { tacticalHotspots } = useLogistics();
  const { authUser } = useAuth();
  const { featureFlags } = useSettings();

  const initialTab: AdminTabId = isValidAdminTab(params?.tab)
    ? params.tab
    : isValidAdminTab(searchParams?.get("tab"))
    ? (searchParams.get("tab") as AdminTabId)
    : "dashboard";

  const [activeTab, setActiveTabState] = useState<AdminTabId>(initialTab);
  const [communityView, setCommunityView] = useState<
    "users" | "moderation" | "announcements"
  >("users");
  const [activeAnnouncementsCount, setActiveAnnouncementsCount] = useState(0);
  const [kinksCount, setKinksCount] = useState<number>(() => getAllKinks().length);
  const [catalogView, setCatalogView] = useState<"kinks" | "hotspots">("kinks");
  const [growthView, setGrowthView] = useState<"beta" | "memberships">("beta");
  const [governanceView, setGovernanceView] = useState<"staff" | "audit">("staff");

  const setActiveTab = useCallback(
    (tab: AdminTabId) => {
      setActiveTabState(tab);
      const target = tab === "dashboard" ? "/admin" : `/admin/${tab}`;
      try {
        router.replace(target);
      } catch {
        // Fallback seguro en entornos de test sin router montado
      }
    },
    [router]
  );

  useEffect(() => {
    if (isValidAdminTab(params?.tab) && params.tab !== activeTab) {
      setActiveTabState(params.tab);
    }
  }, [params?.tab, activeTab]);

  const [staffList, setStaffList] = useState<StaffMember[]>([]);
  const [currentStaff, setCurrentStaff] = useState<StaffMember | null>(null);
  const [users, setUsers] = useState<ManagedUserProfile[]>([]);
  const [reports, setReports] = useState<ModerationReport[]>([]);
  const [auditLogs, setAuditLogs] = useState<AdminAuditLogEntry[]>([]);
  const [quotaSettings, setQuotaSettings] = useState<GlobalQuotaSettings | null>(null);
  const [selectedUser, setSelectedUser] = useState<ManagedUserProfile | null>(null);
  const [isClientReady, setIsClientReady] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  const liveRealProfiles = useMemo(() => {
    const map = new Map<string, (typeof profiles)[number]>();
    for (const p of filteredProfiles) {
      if (p && p.id && !isDeletedUserId(p.id)) map.set(p.id, p);
    }
    for (const p of profiles) {
      if (p && p.id && !isDeletedUserId(p.id)) map.set(p.id, p);
    }
    return Array.from(map.values());
  }, [profiles, filteredProfiles]);

  const refreshData = useCallback(() => {
    setStaffList(getStaffMembers());
    setCurrentStaff(getActiveStaffSession());
    setUsers(getManagedProfiles("real", liveRealProfiles));
    setReports(getModerationReports("real"));
    setAuditLogs(getAdminAuditLogs("real"));
    setQuotaSettings(getGlobalQuotaSettings());
  }, [liveRealProfiles]);

  useEffect(() => {
    refreshData();
    setIsClientReady(true);
  }, [refreshData]);

  useEffect(() => {
    fetchRealStaffFromCloud().then((cloudStaff) => {
      if (cloudStaff && cloudStaff.length > 0) {
        setStaffList(cloudStaff);
        setCurrentStaff(getActiveStaffSession());
      }
    });
  }, [authUser]);

  useEffect(() => {
    const unsubUsers = subscribeToRealUsersForAdmin((cloudUsers) => {
      if (cloudUsers && cloudUsers.length > 0) {
        setUsers(cloudUsers.filter((u) => !isTestOrMockProfileId(u.id)));
      }
    });
    return () => unsubUsers();
  }, []);

  useEffect(() => {
    const unsubKinks = subscribeToKinksCatalog((items) => {
      setKinksCount(items.length);
    });
    return () => unsubKinks();
  }, []);

  useEffect(() => {
    const unsubAudit = subscribeToAdminAuditLogs((logs) => {
      setAuditLogs(logs);
    }, "real");
    return () => unsubAudit();
  }, []);

  useEffect(() => {
    const unsubAnnouncements = subscribeToCommunityAnnouncements((items) => {
      setActiveAnnouncementsCount(
        items.filter((a) => isAnnouncementVisibleNow(a)).length
      );
    });
    return () => unsubAnnouncements();
  }, []);

  useEffect(() => {
    const unsubReports = subscribeToModerationReports((cloudReports) => {
      setReports(cloudReports);
    });
    return () => unsubReports();
  }, []);

  useEffect(() => {
    const unsubControl = subscribeToSystemControl((state) => {
      if (state.quotaSettings) {
        setQuotaSettings({
          ...getGlobalQuotaSettings(),
          ...state.quotaSettings,
        });
      }
    }, "real");
    return () => unsubControl();
  }, []);

  const handleNavigateLegacyOrModule = useCallback(
    (target: AdminTabId | "users" | "moderation" | "memberships" | "beta" | "kinks") => {
      if (target === "users") {
        setActiveTab("community");
        setCommunityView("users");
      } else if (target === "moderation") {
        setActiveTab("community");
        setCommunityView("moderation");
      } else if (target === "memberships") {
        setActiveTab("growth");
        setGrowthView("memberships");
      } else if (target === "beta") {
        setActiveTab("growth");
        setGrowthView("beta");
      } else if (target === "kinks") {
        setActiveTab("catalog");
        setCatalogView("kinks");
      } else {
        setActiveTab(target);
      }
    },
    [setActiveTab]
  );

  const handleSwitchStaff = (staffId: string) => {
    const switched = setActiveStaffSession(staffId, "real");
    setCurrentStaff(switched);
    if (switched.role !== "superadmin" && activeTab === "governance") {
      setGovernanceView("audit");
    }
    if (switched.role === "moderator" && activeTab === "growth") {
      setActiveTab("dashboard");
    }
  };

  const handleApplyModeration = (
    userId: string,
    status: UserModerationStatus,
    reason: string,
    hours?: number
  ) => {
    if (!currentStaff) return;
    applyUserModeration(userId, status, reason, currentStaff, hours, "real", users);
    refreshData();
    if (selectedUser?.id === userId) {
      setSelectedUser((prev) => (prev ? { ...prev, moderationStatus: status } : null));
    }
  };

  const handleAdjustKarma = (userId: string, delta: number, reason: string) => {
    if (!currentStaff) return;
    adjustUserKarma(userId, delta, reason, currentStaff, "real", users);
    refreshData();
    if (selectedUser?.id === userId) {
      setSelectedUser((prev) =>
        prev
          ? { ...prev, respectScore: Math.min(100, Math.max(0, (prev.respectScore || 85) + delta)) }
          : null
      );
    }
  };

  const handleVerifyUser = (userId: string, approved: boolean, notes: string) => {
    if (!currentStaff) return;
    verifyUserProfile(userId, approved, notes, currentStaff, "real", users);
    refreshData();
    if (selectedUser?.id === userId) {
      setSelectedUser((prev) =>
        prev
          ? {
              ...prev,
              verification: { ...prev.verification, isVerified: approved },
            }
          : null
      );
    }
  };

  const handleToggleFogMode = (userId: string, forceFog: boolean) => {
    if (!currentStaff) return;
    toggleUserForcedFogMode(userId, forceFog, currentStaff, "real", users);
    refreshData();
    if (selectedUser?.id === userId) {
      setSelectedUser((prev) =>
        prev ? { ...prev, isFogMode: forceFog, forcedFogMode: forceFog } : null
      );
    }
  };

  const handleChangePlan = (userId: string, tier: "free" | "unlimited", reason: string) => {
    if (!currentStaff) return;
    changeUserPlan(userId, tier, reason, currentStaff, "real", users);
    refreshData();
    if (selectedUser?.id === userId) {
      setSelectedUser((prev) =>
        prev ? { ...prev, userPlan: tier, isUnlimited: tier === "unlimited" } : null
      );
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!currentStaff) return;
    recordDeletedUserId(userId, "real");
    setUsers((prev) => prev.filter((u) => u.id !== userId));
    if (selectedUser?.id === userId) setSelectedUser(null);
    audioEngine.playSubBass(45);
    await deleteUserByAdmin(userId, currentStaff, "real", users);
    refreshData();
  };

  const handleResolveReport = (
    reportId: string,
    newStatus: ModerationReport["status"],
    actionTaken: string,
    notes: string
  ) => {
    if (!currentStaff) return;
    updateReportStatus(reportId, newStatus, actionTaken, notes, currentStaff);
    refreshData();
  };

  const handleSaveQuotaSettings = async (newSettings: GlobalQuotaSettings) => {
    if (!currentStaff) return;
    saveGlobalQuotaSettings(newSettings, currentStaff);
    await updateGlobalQuotaSettings(newSettings, currentStaff, "real");
    refreshData();
  };

  const handleSaveStaffList = (list: StaffMember[]) => {
    saveStaffMembers(list, "real");
    refreshData();
  };

  const handleLogManualAction = (action: AuditActionType, details: string) => {
    if (!currentStaff) return;
    logAdminAction({
      operatorId: currentStaff.id,
      operatorName: currentStaff.name,
      operatorRole: currentStaff.role,
      action,
      details,
    });
    refreshData();
  };

  const metrics = useMemo(() => calculateDashboardMetrics(users, reports), [users, reports]);
  const pendingReportsCount = useMemo(
    () => reports.filter((r) => r.status === "pending" || r.status === "investigating").length,
    [reports]
  );
  const unlimitedCount = useMemo(
    () => users.filter((u) => u.isUnlimited || u.userPlan === "unlimited").length,
    [users]
  );

  if (!isClientReady || !currentStaff || !quotaSettings) {
    return (
      <div className="min-h-[100dvh] bg-transparent text-glass-primary flex items-center justify-center font-sans text-xs">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 rounded-full bg-electricViolet animate-ping" />
          <span className="font-semibold text-glass-secondary">
            Inicializando consola operativa...
          </span>
        </div>
      </div>
    );
  }

  const nocheVivaEnabled = Boolean(featureFlags?.nocheVivaEnabled);

  return (
    <div className="min-h-[100dvh] bg-transparent text-glass-primary flex flex-col lg:flex-row selection:bg-electricViolet selection:text-white font-sans">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[120] focus:px-4 focus:py-2 focus:rounded-xl focus:bg-electricViolet focus:text-white focus:text-xs focus:font-semibold focus:shadow-lg"
      >
        Saltar al contenido principal
      </a>
      <AdminNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        staffRole={currentStaff.role}
        pendingReportsCount={pendingReportsCount}
        totalUsersCount={users.length}
        unlimitedCount={unlimitedCount}
        kinksCount={kinksCount}
        hotspotsCount={tacticalHotspots.length}
        activeUsersNow={metrics.activeUsersNow}
        currentStaff={currentStaff}
        staffList={staffList}
        onSwitchStaff={handleSwitchStaff}
        isOpenMobile={isMobileNavOpen}
        onCloseMobile={() => setIsMobileNavOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader
          currentStaff={currentStaff}
          staffList={staffList}
          onSwitchStaff={handleSwitchStaff}
          pendingReportsCount={pendingReportsCount}
          activeTab={activeTab}
          onOpenMobileNav={() => setIsMobileNavOpen(true)}
        />

        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 w-full max-w-[2200px] mx-auto px-4 sm:px-6 lg:px-8 py-5 pb-20 space-y-6 focus:outline-none"
        >
          <RouteErrorBoundary scope={`AdminTab:${activeTab}`} resetKey={activeTab}>
            {activeTab === "dashboard" && (
              <DashboardOverviewTab
                metrics={metrics}
                onNavigateTab={handleNavigateLegacyOrModule}
              />
            )}

            {activeTab === "community" && (
              <div className="space-y-5">
                <ConnectedButtonGroup
                  scheme="standard"
                  variant="violet"
                  ariaLabel="Vistas de comunidad"
                  value={communityView}
                  onChange={setCommunityView}
                  className="max-w-2xl"
                  options={[
                    {
                      value: "users",
                      label: `Usuarios (${users.length})`,
                      icon: <Users className="w-4 h-4" />,
                    },
                    ...(currentStaff.role !== "support"
                      ? [
                          {
                            value: "moderation" as const,
                            label: `Denuncias (${pendingReportsCount})`,
                            icon: <ShieldAlert className="w-4 h-4" />,
                          },
                        ]
                      : []),
                    {
                      value: "announcements" as const,
                      label: `Anuncios (${activeAnnouncementsCount})`,
                      icon: <Megaphone className="w-4 h-4" />,
                    },
                  ]}
                />

                {communityView === "users" ? (
                  <UserManagementTab
                    users={users}
                    currentStaff={currentStaff}
                    selectedUser={selectedUser}
                    onSelectUser={setSelectedUser}
                    onApplyModeration={handleApplyModeration}
                    onAdjustKarma={handleAdjustKarma}
                    onVerifyUser={handleVerifyUser}
                    onToggleFogMode={handleToggleFogMode}
                    onChangePlan={handleChangePlan}
                    onDeleteUser={handleDeleteUser}
                  />
                ) : communityView === "moderation" ? (
                  <ModerationTab
                    reports={reports}
                    currentStaff={currentStaff}
                    users={users}
                    onResolveReport={handleResolveReport}
                    onSelectUserForInspection={(u) => {
                      setSelectedUser(u);
                      setCommunityView("users");
                    }}
                  />
                ) : (
                  <AnnouncementsManagementTab currentStaff={currentStaff} />
                )}
              </div>
            )}

            {activeTab === "catalog" && (
              <div className="space-y-5">
                <ConnectedButtonGroup
                  scheme="standard"
                  variant="violet"
                  ariaLabel="Catálogos de plataforma"
                  value={catalogView}
                  onChange={setCatalogView}
                  className="max-w-md"
                  options={[
                    {
                      value: "kinks",
                      label: `Morbos y fetiches (${kinksCount})`,
                      icon: <Flame className="w-4 h-4" />,
                    },
                    {
                      value: "hotspots",
                      label: `Lugares (${tacticalHotspots.length})`,
                      icon: <Compass className="w-4 h-4" />,
                    },
                  ]}
                />

                {catalogView === "kinks" ? (
                  <KinksManagementTab currentStaff={currentStaff} />
                ) : (
                  <HotspotsManagementTab
                    currentStaff={currentStaff}
                    nocheVivaEnabled={nocheVivaEnabled}
                  />
                )}
              </div>
            )}

            {activeTab === "growth" && (
              <div className="space-y-5">
                <ConnectedButtonGroup
                  scheme="standard"
                  variant="violet"
                  ariaLabel="Invitaciones VIP y membresías"
                  value={growthView}
                  onChange={setGrowthView}
                  className="max-w-md"
                  options={[
                    {
                      value: "beta",
                      label: "Invitaciones VIP",
                      icon: <Ticket className="w-4 h-4" />,
                    },
                    {
                      value: "memberships",
                      label: "Membresías y cuotas",
                      icon: <CreditCard className="w-4 h-4" />,
                    },
                  ]}
                />

                {growthView === "beta" ? (
                  <BetaManagementTab />
                ) : (
                  <MembershipsTab
                    users={users}
                    currentStaff={currentStaff}
                    quotaSettings={quotaSettings}
                    onSaveQuotaSettings={handleSaveQuotaSettings}
                    onChangePlan={handleChangePlan}
                  />
                )}
              </div>
            )}

            {activeTab === "system" && (
              <SystemVersionTab currentStaff={currentStaff} />
            )}

            {activeTab === "governance" && (
              <div className="space-y-5">
                <ConnectedButtonGroup
                  scheme="standard"
                  variant="violet"
                  ariaLabel="Gobernanza y auditoría"
                  value={currentStaff.role === "superadmin" ? governanceView : "audit"}
                  onChange={setGovernanceView}
                  className="max-w-md"
                  options={[
                    ...(currentStaff.role === "superadmin"
                      ? [
                          {
                            value: "staff" as const,
                            label: "Equipo y roles",
                            icon: <UserCog className="w-4 h-4" />,
                          },
                        ]
                      : []),
                    {
                      value: "audit",
                      label: "Registro de auditoría",
                      icon: <FileText className="w-4 h-4" />,
                    },
                  ]}
                />

                {governanceView === "staff" && currentStaff.role === "superadmin" ? (
                  <StaffManagementTab
                    staffList={staffList}
                    currentStaff={currentStaff}
                    onSaveStaffList={handleSaveStaffList}
                    onLogAction={handleLogManualAction}
                  />
                ) : (
                  <AuditLogsTab logs={auditLogs} />
                )}
              </div>
            )}
          </RouteErrorBoundary>
        </main>
      </div>
    </div>
  );
}
