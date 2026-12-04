"use client";

import React from "react";
import Link from "@/lib/navigation/router";
import { StaffMember, StaffRole } from "@/types/admin";
import { VesselLogo } from "@/components/brand/VesselLogo";
import {
  BrutalistButton,
  StealthDrawer,
  Avatar,
  Badge,
} from "@/components/ui";
import {
  LayoutDashboard,
  Users,
  Compass,
  CreditCard,
  ShieldCheck,
  Rocket,
  ExternalLink,
  X,
} from "lucide-react";
import { CURRENT_SYSTEM_VERSION } from "@/lib/version/systemVersionMeta";

export type AdminTabId =
  | "dashboard"
  | "community"
  | "catalog"
  | "growth"
  | "governance"
  | "system";

export interface AdminNavProps {
  activeTab: AdminTabId;
  onSelectTab: (tab: AdminTabId) => void;
  staffRole: StaffRole;
  pendingReportsCount: number;
  totalUsersCount: number;
  unlimitedCount: number;
  kinksCount?: number;
  hotspotsCount?: number;
  activeUsersNow?: number;
  currentStaff?: StaffMember;
  staffList?: StaffMember[];
  onSwitchStaff?: (staffId: string) => void;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
}

interface NavItemConfig {
  id: AdminTabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number | string;
  badgeTone?: "default" | "danger" | "violet";
  roles: StaffRole[];
}

interface NavModuleGroup {
  id: string;
  name: string;
  tabs: NavItemConfig[];
}

export const AdminNav: React.FC<AdminNavProps> = ({
  activeTab,
  onSelectTab,
  staffRole,
  pendingReportsCount,
  totalUsersCount,
  unlimitedCount,
  kinksCount = 0,
  hotspotsCount = 0,
  activeUsersNow = 0,
  currentStaff,
  isOpenMobile = false,
  onCloseMobile,
}) => {
  const modules: NavModuleGroup[] = [
    {
      id: "overview",
      name: "Operación diaria",
      tabs: [
        {
          id: "dashboard",
          label: "Resumen",
          icon: LayoutDashboard,
          roles: ["superadmin", "moderator", "support"],
        },
        {
          id: "community",
          label: "Comunidad y denuncias",
          icon: Users,
          badge: pendingReportsCount > 0 ? pendingReportsCount : totalUsersCount,
          badgeTone: pendingReportsCount > 0 ? "danger" : "default",
          roles: ["superadmin", "moderator", "support"],
        },
      ],
    },
    {
      id: "product",
      name: "Producto y crecimiento",
      tabs: [
        {
          id: "catalog",
          label: "Catálogo y lugares",
          icon: Compass,
          badge: kinksCount + hotspotsCount,
          roles: ["superadmin", "moderator", "support"],
        },
        {
          id: "growth",
          label: "VIP y membresías",
          icon: CreditCard,
          badge: unlimitedCount,
          roles: ["superadmin", "support"],
        },
      ],
    },
    {
      id: "governance",
      name: "Plataforma",
      tabs: [
        {
          id: "system",
          label: "Sistema y flags",
          icon: Rocket,
          badge: CURRENT_SYSTEM_VERSION,
          badgeTone: "violet",
          roles: ["superadmin", "moderator", "support"],
        },
        {
          id: "governance",
          label: "Equipo y auditoría",
          icon: ShieldCheck,
          roles: ["superadmin", "moderator", "support"],
        },
      ],
    },
  ];

  const visibleModules = modules
    .map((mod) => ({
      ...mod,
      tabs: mod.tabs.filter((t) => t.roles.includes(staffRole)),
    }))
    .filter((mod) => mod.tabs.length > 0);

  const renderNavContent = () => (
    <div className="flex flex-col h-full justify-between p-4 space-y-5 font-sans">
      <div className="space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-glass-rim">
          <Link
            href="/"
            className="flex items-center gap-2.5 group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl"
            title="Ir a VESSEL"
          >
            <div className="p-2 rounded-xl liquid-glass-pill group-hover:ring-1 group-hover:ring-electricViolet/50 transition-all">
              <VesselLogo size={22} showWordmark={false} />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-extrabold tracking-tight text-glass-primary">
                  VESSEL
                </span>
                <Badge variant="violet" size="xs">
                  Ops
                </Badge>
              </div>
              <p className="text-[11px] text-glass-muted">Consola operativa</p>
            </div>
          </Link>

          {onCloseMobile && (
            <BrutalistButton
              variant="ghost"
              size="icon"
              onClick={onCloseMobile}
              aria-label="Cerrar menú lateral"
              className="lg:hidden"
            >
              <X className="w-5 h-5" />
            </BrutalistButton>
          )}
        </div>

        <Link
          href="/"
          className="flex items-center justify-between px-3.5 py-2.5 min-h-[44px] rounded-xl bg-electricViolet/12 hover:bg-electricViolet/20 ring-1 ring-inset ring-electricViolet/30 text-glass-primary text-xs font-semibold transition-colors cursor-pointer group"
        >
          <span className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-mintNeon animate-pulse" />
            <span>Abrir app cliente</span>
          </span>
          <ExternalLink className="w-4 h-4 text-[var(--vessel-accent-ink)] group-hover:translate-x-0.5 transition-transform" />
        </Link>

        {/* Pulso Compacto en Vivo */}
        <div className="px-3.5 py-2.5 rounded-xl satin-surface-card flex items-center justify-between">
          <span className="text-xs font-medium text-glass-secondary flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-mintNeon animate-pulse" />
            Radar en vivo
          </span>
          <Badge variant="emerald" size="xs">
            {activeUsersNow} activos
          </Badge>
        </div>
      </div>

      {/* Módulos ordenados por frecuencia de uso */}
      <nav aria-label="Navegación administrativa" className="flex-1 space-y-5 overflow-y-auto scrollbar-none pr-1">
        {visibleModules.map((mod) => (
          <div key={mod.id} className="space-y-1.5">
            <div className="px-3 text-[11px] font-semibold text-glass-muted tracking-tight">
              {mod.name}
            </div>

            <div className="space-y-1">
              {mod.tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;

                return (
                  <BrutalistButton
                    key={tab.id}
                    variant={isActive ? "primary" : "ghost"}
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => {
                      onSelectTab(tab.id);
                      onCloseMobile?.();
                    }}
                    className="w-full justify-between px-3.5 py-2.5 text-left"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? "text-white" : "text-glass-muted"
                        }`}
                      />
                      <span className="truncate text-xs font-semibold">{tab.label}</span>
                    </div>

                    {tab.badge !== undefined && (
                      <Badge
                        variant={
                          tab.badgeTone === "danger"
                            ? "danger"
                            : tab.badgeTone === "violet"
                            ? "violet"
                            : "neutral"
                        }
                        size="xs"
                        className={isActive ? "!bg-black/25 !text-white !ring-white/20" : ""}
                      >
                        {tab.badge}
                      </Badge>
                    )}
                  </BrutalistButton>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Operador conectado */}
      {currentStaff && (
        <div className="pt-3 border-t border-glass-rim">
          <div className="p-3 rounded-xl satin-surface-card flex items-center gap-3">
            <Avatar
              src={currentStaff.avatarUrl}
              alt={currentStaff.name}
              codename={currentStaff.name}
              size="sm"
            />
            <div className="flex-1 min-w-0">
              <div className="text-[11px] text-glass-muted leading-none truncate">
                Operador activo
              </div>
              <div className="text-xs font-bold text-glass-primary mt-1 truncate">
                {currentStaff.name}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      <aside className="hidden lg:flex flex-col w-72 shrink-0 h-[100dvh] sticky top-0 liquid-glass-sheet border-r border-glass-rim z-30 select-none overflow-y-auto scrollbar-none">
        {renderNavContent()}
      </aside>

      <StealthDrawer
        isOpen={isOpenMobile}
        onClose={onCloseMobile || (() => {})}
        side="left"
        hideCloseButton
        noBodyPadding
        ariaLabel="Menú de administración"
        widthClassName="w-72 max-w-[85vw]"
        className="lg:hidden"
        testId="admin-mobile-hamburger-drawer"
      >
        {renderNavContent()}
      </StealthDrawer>
    </>
  );
};
