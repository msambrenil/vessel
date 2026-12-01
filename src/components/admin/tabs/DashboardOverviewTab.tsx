"use client";

import React from "react";
import { AdminDashboardMetrics } from "@/types/admin";
import {
  AdminPageHeader,
  BrutalistButton,
  KpiStatCard,
  ProgressIndicator,
  StealthCard,
} from "@/components/ui";
import { SUBSCRIPTION_PRICING } from "@/lib/business/freeTierLimits";
import {
  Users,
  CreditCard,
  ShieldCheck,
  ShieldAlert,
  Flame,
  Activity,
  ArrowUpRight,
  Zap,
  LayoutDashboard,
} from "lucide-react";

interface DashboardOverviewTabProps {
  metrics: AdminDashboardMetrics;
  onNavigateTab: (tabId: "users" | "memberships" | "moderation" | "beta") => void;
}

export const DashboardOverviewTab: React.FC<DashboardOverviewTabProps> = ({
  metrics,
  onNavigateTab,
}) => {
  const totalBodyStates =
    metrics.bodyStateDistribution.open +
      metrics.bodyStateDistribution.occupied +
      metrics.bodyStateDistribution.dormant || 1;

  const pctOpen = Math.round((metrics.bodyStateDistribution.open / totalBodyStates) * 100);
  const pctOccupied = Math.round((metrics.bodyStateDistribution.occupied / totalBodyStates) * 100);
  const pctDormant = Math.round((metrics.bodyStateDistribution.dormant / totalBodyStates) * 100);

  const verifiedCount = Math.max(0, metrics.totalUsers - metrics.pendingVerificationsCount);

  return (
    <div className="space-y-6 font-sans">
      <AdminPageHeader
        title="Resumen operativo"
        subtitle="Salud de la comunidad, colas pendientes de moderación y estado del radar en tiempo real."
        icon={<LayoutDashboard className="w-5 h-5" />}
      />

      {/* 1. KPIs Ejecutivos ordenados por prioridad operativa */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiStatCard
          tone="violet"
          title="Comunidad y presencia"
          value={metrics.totalUsers}
          trend={`${metrics.activeUsersNow} en línea`}
          icon={<Users className="w-4 h-4" />}
          footerLabel="Perfiles verificados"
          footerValue={`${verifiedCount} de ${metrics.totalUsers}`}
        />

        <KpiStatCard
          tone={metrics.pendingReportsCount > 0 ? "crimson" : "default"}
          title="Cola operativa"
          value={metrics.pendingReportsCount + metrics.pendingVerificationsCount}
          icon={<ShieldAlert className="w-4 h-4" />}
          footerLabel="Denuncias / Sin verificar"
          footerValue={`${metrics.pendingReportsCount} · ${metrics.pendingVerificationsCount}`}
        />

        <KpiStatCard
          tone="emerald"
          title="Encuentros PIN (24h)"
          value={metrics.encountersValidated24h}
          icon={<ShieldCheck className="w-4 h-4" />}
          footerLabel="Karma Anti-Ghost prom."
          footerValue={`${metrics.avgRespectKarma}%`}
        />

        <KpiStatCard
          title="Unlimited & MRR"
          value={`$${metrics.estimatedMrrUsd.toFixed(2)}`}
          valueSuffix="USD / mes"
          icon={<CreditCard className="w-4 h-4" />}
          footerLabel={`${metrics.unlimitedUsers} Unlimited (${metrics.conversionRatePercent}%)`}
          footerValue={`$${SUBSCRIPTION_PRICING.monthlyUsd}/mes`}
        />
      </div>

      {/* 2. Telemetría de disponibilidad y distribución por rol */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <StealthCard tone="card" padding="lg" radius="lg" className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-[var(--vessel-accent-ink)]" aria-hidden="true" />
              <h3 className="text-sm font-bold text-glass-primary">
                Disponibilidad en el radar
              </h3>
            </div>
            <span className="text-xs font-medium text-glass-muted">En tiempo real</span>
          </div>

          <div className="w-full h-3.5 satin-well-input rounded-full overflow-hidden flex">
            <div
              style={{ width: `${pctOpen}%` }}
              className="bg-emerald-500 transition-[width] duration-300"
              title={`Disponible: ${metrics.bodyStateDistribution.open} (${pctOpen}%)`}
            />
            <div
              style={{ width: `${pctOccupied}%` }}
              className="bg-electricViolet transition-[width] duration-300"
              title={`Ocupado: ${metrics.bodyStateDistribution.occupied} (${pctOccupied}%)`}
            />
            <div
              style={{ width: `${pctDormant}%` }}
              className="bg-glass-muted/40 transition-[width] duration-300"
              title={`En pausa: ${metrics.bodyStateDistribution.dormant} (${pctDormant}%)`}
            />
          </div>

          <div className="grid grid-cols-3 gap-3 pt-1">
            <div className="p-3 rounded-xl satin-well-input">
              <div className="flex items-center gap-1.5 text-xs text-[var(--vessel-sage-ink)] font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>Disponible</span>
              </div>
              <div className="text-lg font-extrabold text-glass-primary mt-1 tabular-nums">
                {metrics.bodyStateDistribution.open}{" "}
                <span className="text-xs text-glass-muted font-normal">({pctOpen}%)</span>
              </div>
            </div>

            <div className="p-3 rounded-xl satin-well-input">
              <div className="flex items-center gap-1.5 text-xs text-[var(--vessel-accent-ink)] font-semibold">
                <span className="w-2 h-2 rounded-full bg-electricViolet" />
                <span>Ocupado</span>
              </div>
              <div className="text-lg font-extrabold text-glass-primary mt-1 tabular-nums">
                {metrics.bodyStateDistribution.occupied}{" "}
                <span className="text-xs text-glass-muted font-normal">({pctOccupied}%)</span>
              </div>
            </div>

            <div className="p-3 rounded-xl satin-well-input">
              <div className="flex items-center gap-1.5 text-xs text-glass-muted font-semibold">
                <span className="w-2 h-2 rounded-full bg-glass-muted" />
                <span>En pausa</span>
              </div>
              <div className="text-lg font-extrabold text-glass-primary mt-1 tabular-nums">
                {metrics.bodyStateDistribution.dormant}{" "}
                <span className="text-xs text-glass-muted font-normal">({pctDormant}%)</span>
              </div>
            </div>
          </div>
        </StealthCard>

        <StealthCard tone="card" padding="lg" radius="lg" className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-[var(--vessel-accent-ink)]" aria-hidden="true" />
              <h3 className="text-sm font-bold text-glass-primary">
                Distribución por rol
              </h3>
            </div>
            <span className="text-xs font-medium text-glass-muted">Demografía</span>
          </div>

          <div className="space-y-2.5 text-xs">
            {Object.entries(metrics.roleDistribution).map(([role, count]) => {
              const pct = metrics.totalUsers > 0 ? Math.round((count / metrics.totalUsers) * 100) : 0;
              return (
                <div key={role} className="flex items-center justify-between gap-3">
                  <span className="text-glass-secondary w-28 truncate font-medium">{role}</span>
                  <div className="flex-1">
                    <ProgressIndicator value={pct} size="sm" label={`${role} ${pct}%`} />
                  </div>
                  <span className="text-glass-primary font-semibold w-16 text-right tabular-nums">
                    {count} <span className="text-glass-muted font-normal">({pct}%)</span>
                  </span>
                </div>
              );
            })}
          </div>
        </StealthCard>
      </div>

      {/* 3. Accesos rápidos */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <BrutalistButton
          variant="surface"
          onClick={() => onNavigateTab("users")}
          className="p-4 rounded-2xl satin-surface-card hover:bg-obsidian-hover/60 flex flex-col items-start gap-1.5 text-left"
        >
          <div className="flex items-center justify-between w-full text-[var(--vessel-accent-ink)] mb-1">
            <Users className="w-5 h-5" />
            <ArrowUpRight className="w-4 h-4 text-glass-muted" />
          </div>
          <div className="text-sm font-bold text-glass-primary">Usuarios y verificación</div>
          <p className="text-xs text-glass-muted m3e-text-pretty">
            {metrics.pendingVerificationsCount} perfiles pendientes de validación.
          </p>
        </BrutalistButton>

        <BrutalistButton
          variant="surface"
          onClick={() => onNavigateTab("moderation")}
          className="p-4 rounded-2xl satin-surface-card hover:bg-obsidian-hover/60 flex flex-col items-start gap-1.5 text-left"
        >
          <div className="flex items-center justify-between w-full text-bloodNeon mb-1">
            <ShieldAlert className="w-5 h-5" />
            <ArrowUpRight className="w-4 h-4 text-glass-muted" />
          </div>
          <div className="text-sm font-bold text-glass-primary">Cola de denuncias</div>
          <p className="text-xs text-glass-muted m3e-text-pretty">
            {metrics.pendingReportsCount} reportes pendientes de revisión.
          </p>
        </BrutalistButton>

        <BrutalistButton
          variant="surface"
          onClick={() => onNavigateTab("beta")}
          className="p-4 rounded-2xl satin-surface-card hover:bg-obsidian-hover/60 flex flex-col items-start gap-1.5 text-left"
        >
          <div className="flex items-center justify-between w-full text-[var(--vessel-sage-ink)] mb-1">
            <Flame className="w-5 h-5" />
            <ArrowUpRight className="w-4 h-4 text-glass-muted" />
          </div>
          <div className="text-sm font-bold text-glass-primary">Invitaciones VIP y cuotas</div>
          <p className="text-xs text-glass-muted m3e-text-pretty">
            Emití pases de acceso VIP y ajustá límites del Plan Free.
          </p>
        </BrutalistButton>
      </div>
    </div>
  );
};
