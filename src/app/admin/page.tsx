"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import dynamic from "next/dynamic";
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
  getModerationReports,
  updateReportStatus,
  getGlobalQuotaSettings,
  saveGlobalQuotaSettings,
  getManagedProfiles,
  fetchRealUsersFromCloud,
  subscribeToRealUsersForAdmin,
  applyUserModeration,
  adjustUserKarma,
  verifyUserProfile,
  toggleUserForcedFogMode,
  changeUserPlan,
  clearUserDuressAlert,
  calculateDashboardMetrics,
  isTestOrMockProfileId,
  isTestOrMockProfile,
  deleteUserByAdmin,
  recordDeletedUserId,
  isDeletedUserId,
} from "@/lib/admin/adminService";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { AdminNav, AdminTabId } from "@/components/admin/AdminNav";
import { isLocalEnvironment } from "@/lib/storage/localStorageSync";
import { DashboardOverviewTab } from "@/components/admin/tabs/DashboardOverviewTab";
import { UserManagementTab } from "@/components/admin/tabs/UserManagementTab";
import { MembershipsTab } from "@/components/admin/tabs/MembershipsTab";
import { ModerationTab } from "@/components/admin/tabs/ModerationTab";
import { StaffManagementTab } from "@/components/admin/tabs/StaffManagementTab";
import { AuditLogsTab } from "@/components/admin/tabs/AuditLogsTab";
import { BetaManagementTab } from "@/components/admin/tabs/BetaManagementTab";
import { KinksManagementTab } from "@/components/admin/tabs/KinksManagementTab";
import { HotspotsManagementTab } from "@/components/admin/tabs/HotspotsManagementTab";
import { SystemVersionTab } from "@/components/admin/tabs/SystemVersionTab";
import { AdminAuthGuard } from "@/components/admin/AdminAuthGuard";
import {
  useSettings,
  useRadarMatrix,
  useLogistics,
  useAuth,
} from "@/context/VesselContext";
import { createVipInviteCode } from "@/lib/firebase/inviteService";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { getAllKinks } from "@/lib/kinks/kinkAdminService";
import {
  SegmentedTabGroup,
  StealthBadge,
  StealthButton,
  StealthCard,
} from "@/components/ui";
import {
  BatteryCharging,
  ChevronDown,
  ChevronUp,
  FlaskConical,
  Radio,
  Sparkles,
  Ticket,
  Waves,
  Wrench,
} from "lucide-react";

export default function AdminConsolePage() {
  const { profiles, filteredProfiles } = useRadarMatrix();
  const {
    isGpsHibernating,
    confirmPartyArrivalLock,
    checkOutOfEvent,
    tacticalHotspots,
  } = useLogistics();
  const { authUser } = useAuth();
  const [vipCopiedMsg, setVipCopiedMsg] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTabId>("dashboard");
  const [staffList, setStaffList] = useState<StaffMember[]>([]);
  const [currentStaff, setCurrentStaff] = useState<StaffMember | null>(null);
  const [users, setUsers] = useState<ManagedUserProfile[]>([]);
  const [reports, setReports] = useState<ModerationReport[]>([]);
  const [auditLogs, setAuditLogs] = useState<AdminAuditLogEntry[]>([]);
  const [quotaSettings, setQuotaSettings] = useState<GlobalQuotaSettings | null>(null);
  const [selectedUser, setSelectedUser] = useState<ManagedUserProfile | null>(null);
  const [isClientReady, setIsClientReady] = useState(false);
  const [isDevToolsOpen, setIsDevToolsOpen] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  // Perfiles reales activos (incluyendo al usuario propio real si inició sesión real)
  const liveRealProfiles = useMemo(() => {
    const map = new Map<string, (typeof profiles)[number]>();
    for (const p of filteredProfiles) {
      if (p && p.id && !isDeletedUserId(p.id)) {
        map.set(p.id, p);
      }
    }
    for (const p of profiles) {
      if (p && p.id && !isDeletedUserId(p.id)) {
        map.set(p.id, p);
      }
    }
    return Array.from(map.values());
  }, [profiles, filteredProfiles]);

  // Carga inicial y reactiva de datos en cliente
  const refreshData = useCallback(() => {
    const loadedStaff = getStaffMembers();
    const activeStaff = getActiveStaffSession();
    const rawUsers = getManagedProfiles("real", liveRealProfiles);
    const loadedReports = getModerationReports();
    const loadedLogs = getAdminAuditLogs();
    const loadedQuotas = getGlobalQuotaSettings();

    setStaffList(loadedStaff);
    setCurrentStaff(activeStaff);
    setUsers(rawUsers);
    setReports(loadedReports);
    setAuditLogs(loadedLogs);
    setQuotaSettings(loadedQuotas);
  }, [liveRealProfiles]);

  useEffect(() => {
    refreshData();
    setIsClientReady(true);
  }, [refreshData]);

  // Sincronización en la nube para personal real en Firestore
  useEffect(() => {
    fetchRealStaffFromCloud().then((cloudStaff) => {
      if (cloudStaff && cloudStaff.length > 0) {
        setStaffList(cloudStaff);
        const active = getActiveStaffSession();
        setCurrentStaff(active);
      }
    });
  }, [authUser]);

  // Sincronización en tiempo real de todos los usuarios registrados en Firestore (nunca desaparecen)
  useEffect(() => {
    fetchRealUsersFromCloud().then((cloudUsers) => {
      if (cloudUsers && cloudUsers.length > 0) {
        setUsers(cloudUsers.filter((u) => !isTestOrMockProfileId(u.id)));
      }
    });
    const unsubUsers = subscribeToRealUsersForAdmin((cloudUsers) => {
      if (cloudUsers && cloudUsers.length > 0) {
        setUsers(cloudUsers.filter((u) => !isTestOrMockProfileId(u.id)));
      }
    });
    return () => {
      unsubUsers();
    };
  }, []);

  // Manejo de cambio de operador activo (RBAC)
  const handleSwitchStaff = (staffId: string) => {
    const switched = setActiveStaffSession(staffId, "real");
    setCurrentStaff(switched);
    // Si el nuevo rol no tiene acceso a la pestaña actual, volver al dashboard
    if (switched.role !== "superadmin" && activeTab === "staff") {
      setActiveTab("dashboard");
    }
    if (switched.role === "moderator" && activeTab === "memberships") {
      setActiveTab("dashboard");
    }
  };

  // Acciones sobre usuarios
  const handleApplyModeration = (
    userId: string,
    status: UserModerationStatus,
    reason: string,
    hours?: number
  ) => {
    if (!currentStaff) return;
    applyUserModeration(userId, status, reason, currentStaff, hours, "real", users);
    refreshData();
    // Actualizar usuario seleccionado si está abierto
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
        prev ? { ...prev, respectScore: Math.min(100, Math.max(0, (prev.respectScore || 85) + delta)) } : null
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
              verification: {
                ...prev.verification,
                isVerified: approved,
              },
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
      setSelectedUser((prev) => (prev ? { ...prev, isFogMode: forceFog, forcedFogMode: forceFog } : null));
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

  const handleClearDuress = (userId: string) => {
    if (!currentStaff) return;
    clearUserDuressAlert(userId, currentStaff, "real", users);
    refreshData();
    if (selectedUser?.id === userId) {
      setSelectedUser((prev) => (prev ? { ...prev, hasSafetyAlert: false } : null));
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!currentStaff) return;
    recordDeletedUserId(userId, "real");
    setUsers((prev) => prev.filter((u) => u.id !== userId));
    if (selectedUser?.id === userId) {
      setSelectedUser(null);
    }
    audioEngine.playSubBass(45);
    await deleteUserByAdmin(userId, currentStaff, "real", users);
    refreshData();
  };

  // Resolución de reportes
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

  // Guardado de cuotas maestras
  const handleSaveQuotaSettings = (newSettings: GlobalQuotaSettings) => {
    if (!currentStaff) return;
    saveGlobalQuotaSettings(newSettings, currentStaff);
    refreshData();
  };

  // Guardado de lista de personal
  const handleSaveStaffList = (list: StaffMember[]) => {
    saveStaffMembers(list, "real");
    refreshData();
  };

  // Registro de auditoría manual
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

  // Métricas calculadas
  const metrics = useMemo(() => {
    return calculateDashboardMetrics(users, reports);
  }, [users, reports]);

  const usersWithDuress = useMemo(() => {
    return users.filter((u) => u.hasSafetyAlert);
  }, [users]);

  const pendingReportsCount = useMemo(() => {
    return reports.filter((r) => r.status === "pending" || r.status === "investigating").length;
  }, [reports]);

  const unlimitedCount = useMemo(() => {
    return users.filter((u) => u.isUnlimited || u.userPlan === "unlimited").length;
  }, [users]);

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

  return (
    <AdminAuthGuard>
      <div className="min-h-[100dvh] bg-transparent text-glass-primary flex flex-col lg:flex-row selection:bg-electricViolet selection:text-white">
        {/* Barra Lateral Ejecutiva Fija (Desktop) & Drawer Desplegable (Móvil) */}
        <AdminNav
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          staffRole={currentStaff.role}
          pendingReportsCount={pendingReportsCount}
          totalUsersCount={users.length}
          unlimitedCount={unlimitedCount}
          kinksCount={getAllKinks().length}
          hotspotsCount={tacticalHotspots.length}
          estimatedMrrUsd={metrics.estimatedMrrUsd}
          activeUsersNow={metrics.activeUsersNow}
          activeDuressCount={usersWithDuress.length}
          currentStaff={currentStaff}
          staffList={staffList}
          onSwitchStaff={handleSwitchStaff}
          isOpenMobile={isMobileNavOpen}
          onCloseMobile={() => setIsMobileNavOpen(false)}
        />

        {/* Área de Trabajo y Contenido Principal (Derecha en Escritorio) */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Cabecera Táctica con Breadcrumbs, Staff Switcher y HUD */}
          <AdminHeader
            currentStaff={currentStaff}
            staffList={staffList}
            onSwitchStaff={handleSwitchStaff}
            activeDuressCount={usersWithDuress.length}
            pendingReportsCount={pendingReportsCount}
            activeTab={activeTab}
            onOpenMobileNav={() => setIsMobileNavOpen(true)}
          />

          {/* Contenedor Principal de la Consola */}
          <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 pb-20">
        {/* Master Environment Control Bar */}
        <StealthCard
          tone="surface"
          padding="lg"
          className="mb-6 space-y-3"
        >
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-sans font-bold tracking-[-0.01em] text-electricViolet-glow">
                  Control maestro · Base de datos en vivo
                </span>
                <StealthBadge
                  variant="emerald"
                  size="sm"
                  pulse
                >
                  {`Firestore Real-Time (${profiles.length} perfiles en Matrix)`}
                </StealthBadge>
              </div>
              <p className="text-xs font-sans text-neutral-400 mt-1">
                Operando directamente sobre la base de datos Firestore y perfiles sincronizados en tiempo real.
              </p>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              <StealthBadge variant="emerald" size="lg" pulse>
                En línea real · Firestore Sync
              </StealthBadge>

              {isLocalEnvironment() && (
                <StealthButton
                  type="button"
                  variant={isDevToolsOpen ? "primary" : "secondary"}
                  onClick={() => setIsDevToolsOpen(!isDevToolsOpen)}
                  title="Herramientas de simulación para desarrollo local"
                >
                  <Wrench className="w-4 h-4" />
                  <span className="hidden sm:inline">Simulación y Dev Tools</span>
                  {isDevToolsOpen ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </StealthButton>
              )}
            </div>
          </div>

          {isLocalEnvironment() && isDevToolsOpen && (
            <div className="pt-3 mt-2 satin-well-input rounded-[14px] p-3 flex flex-wrap items-center gap-2.5 animate-in fade-in">
              <span className="text-xs font-sans font-semibold text-neutral-300 mr-1">
                Herramientas de simulación:
              </span>

              <StealthButton
                type="button"
                variant="primary"
                size="sm"
                onClick={async () => {
                  const randomSuffix = Math.floor(10 + Math.random() * 89);
                  const res = await createVipInviteCode({
                    code: `VESSEL-VIP-${randomSuffix}`,
                    maxUses: 25,
                    note: "Beta Tester Asignado desde Ops Command",
                  });
                  if (typeof navigator !== "undefined" && navigator.clipboard) {
                    await navigator.clipboard.writeText(res.shareUrl);
                  }
                  setVipCopiedMsg(`Copiado: ?vip=${res.code}`);
                  setTimeout(() => setVipCopiedMsg(null), 4000);
                }}
              >
                <Ticket className="w-3.5 h-3.5" />
                <span>{vipCopiedMsg || "Generar y copiar link VIP Beta"}</span>
              </StealthButton>

              {!isGpsHibernating ? (
                <StealthButton
                  type="button"
                  variant="mint"
                  size="sm"
                  onClick={() => confirmPartyArrivalLock("techno_bunker")}
                  title="Fija ubicación en la fiesta por 4h, apaga el GPS continuo para ahorrar batería y dispara la vibración in-crescendo VESSEL"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Llegué a la fiesta (Anclar 4h + Hibernar GPS)</span>
                </StealthButton>
              ) : (
                <StealthButton
                  type="button"
                  variant="amber"
                  size="sm"
                  onClick={() => checkOutOfEvent()}
                >
                  <BatteryCharging className="w-3.5 h-3.5" />
                  <span>GPS hibernando (Anclado 4h) · Salir de fiesta</span>
                </StealthButton>
              )}

              <StealthButton
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => audioEngine.playVesselCrescendoAlert()}
                title="Patrón Háptico [15,90,25,75,40,60,65,45,100,30,180] + Sub-Bass Sweep 45Hz ➔ 88Hz"
              >
                <Waves className="w-3.5 h-3.5" />
                <span>Probar vibración Crescendo (45Hz–88Hz)</span>
              </StealthButton>
            </div>
          )}
        </StealthCard>
        {activeTab === "dashboard" && (
          <DashboardOverviewTab
            metrics={metrics}
            usersWithDuress={usersWithDuress}
            onNavigateTab={(tab) => setActiveTab(tab)}
            onSelectUserForInspection={(u) => {
              setSelectedUser(u);
              setActiveTab("users");
            }}
          />
        )}

        {activeTab === "users" && (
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
            onClearDuress={handleClearDuress}
            onDeleteUser={handleDeleteUser}
          />
        )}

        {activeTab === "kinks" && (
          <KinksManagementTab currentStaff={currentStaff} />
        )}

        {activeTab === "hotspots" && (
          <HotspotsManagementTab currentStaff={currentStaff} />
        )}

        {activeTab === "memberships" && (
          <MembershipsTab
            users={users}
            currentStaff={currentStaff}
            quotaSettings={quotaSettings}
            onSaveQuotaSettings={handleSaveQuotaSettings}
            onChangePlan={handleChangePlan}
          />
        )}

        {activeTab === "moderation" && (
          <ModerationTab
            reports={reports}
            currentStaff={currentStaff}
            users={users}
            onResolveReport={handleResolveReport}
            onSelectUserForInspection={(u) => {
              setSelectedUser(u);
              setActiveTab("users");
            }}
          />
        )}

        {activeTab === "beta" && <BetaManagementTab />}

        {activeTab === "staff" && currentStaff.role === "superadmin" && (
          <StaffManagementTab
            staffList={staffList}
            currentStaff={currentStaff}
            onSaveStaffList={handleSaveStaffList}
            onLogAction={handleLogManualAction}
          />
        )}

        {activeTab === "audit" && <AuditLogsTab logs={auditLogs} />}

        {activeTab === "system" && (
          <SystemVersionTab currentStaff={currentStaff} />
        )}
          </main>
        </div>
      </div>
    </AdminAuthGuard>
  );
}
