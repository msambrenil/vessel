"use client";

import React, { useState } from "react";
import { GlobalQuotaSettings, ManagedUserProfile, StaffMember } from "@/types/admin";
import {
  AdminPageHeader,
  Avatar,
  Badge,
  BrutalistButton,
  DataTable,
  EmptyState,
  Input,
  KpiStatCard,
  LiquidGlassDropdown,
  StealthCard,
  useToast,
} from "@/components/ui";
import { SUBSCRIPTION_PRICING } from "@/lib/business/freeTierLimits";
import {
  CreditCard,
  Sliders,
  Crown,
  Save,
  Radio,
  Layers,
  UserPlus,
} from "lucide-react";

interface MembershipsTabProps {
  users: ManagedUserProfile[];
  currentStaff: StaffMember;
  quotaSettings: GlobalQuotaSettings;
  onSaveQuotaSettings: (settings: GlobalQuotaSettings) => void;
  onChangePlan: (userId: string, tier: "free" | "unlimited", reason: string) => void;
}

export const MembershipsTab: React.FC<MembershipsTabProps> = ({
  users,
  quotaSettings,
  onSaveQuotaSettings,
  onChangePlan,
}) => {
  const [quotas, setQuotas] = useState<GlobalQuotaSettings>(quotaSettings);
  const [selectedUserId, setSelectedUserId] = useState<string>("");
  const [grantTier, setGrantTier] = useState<"unlimited" | "free">("unlimited");
  const [grantReason, setGrantReason] = useState<string>("");
  const { showToast } = useToast();

  const unlimitedUsers = users.filter((u) => u.isUnlimited || u.userPlan === "unlimited");
  const freeUsers = users.filter((u) => !u.isUnlimited && u.userPlan !== "unlimited");

  const handleSaveQuotas = () => {
    onSaveQuotaSettings(quotas);
    showToast({ message: "Límites del Plan Free guardados con éxito.", tone: "success" });
  };

  const handleGrantPlan = () => {
    if (!selectedUserId) return;
    onChangePlan(
      selectedUserId,
      grantTier,
      grantReason || "Asignación directa desde panel de membresías"
    );
    showToast({
      message: `Plan '${grantTier.toUpperCase()}' asignado al usuario con éxito.`,
      tone: "success",
    });
    setSelectedUserId("");
    setGrantReason("");
  };

  return (
    <div className="space-y-6 font-sans">
      <AdminPageHeader
        title="Membresías y cuotas"
        subtitle="Gestión de cortesías Unlimited y umbrales del Plan Free."
        icon={<CreditCard className="w-5 h-5" />}
      />

      {/* Métricas */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KpiStatCard
          title="Suscriptores VESSEL Unlimited"
          value={unlimitedUsers.length}
          icon={<Crown className="w-4 h-4" />}
          footerLabel="Conversión"
          footerValue={`${Math.round((unlimitedUsers.length / (users.length || 1)) * 100)}% de la base`}
          tone="emerald"
        />
        <KpiStatCard
          title="MRR estimado"
          value={`$${(unlimitedUsers.length * SUBSCRIPTION_PRICING.monthlyUsd).toFixed(2)}`}
          valueSuffix={`${SUBSCRIPTION_PRICING.currency} / mes`}
          icon={<CreditCard className="w-4 h-4" />}
          footerLabel="Tarifa oficial"
          footerValue={`$${SUBSCRIPTION_PRICING.monthlyUsd} ${SUBSCRIPTION_PRICING.currency} / mes`}
          tone="violet"
        />
        <KpiStatCard
          title="Usuarios en Plan Free"
          value={freeUsers.length}
          icon={<Layers className="w-4 h-4" />}
          footerLabel="Régimen"
          footerValue="Sujetos a cuotas base"
          tone="default"
        />
      </div>

      {/* Asignador manual de membresía */}
      <StealthCard tone="card" padding="md" radius="lg" className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-[var(--vessel-accent-ink)]" />
            <h3 className="text-sm font-bold text-glass-primary">
              Otorgar o revocar membresía
            </h3>
          </div>
          <Badge variant="violet" size="xs">
            Inmediato
          </Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs items-end">
          <div className="md:col-span-2">
            <LiquidGlassDropdown
              value={selectedUserId}
              onChange={(val) => setSelectedUserId(val)}
              options={[
                { value: "", label: "-- Seleccioná un usuario --" },
                ...users.map((u) => ({
                  value: u.id,
                  label: u.codename,
                  description: `ID: ${u.id.slice(0, 8)} · Plan: ${u.isUnlimited ? "UNLIMITED" : "FREE"}`,
                  badge: u.isUnlimited ? "UNLIMITED" : "FREE",
                })),
              ]}
              searchable
              searchPlaceholder="Buscá usuario..."
              size="md"
              variant="well"
              label="Elegí un perfil"
            />
          </div>

          <LiquidGlassDropdown
            value={grantTier}
            onChange={(val) => setGrantTier(val as "unlimited" | "free")}
            options={[
              { value: "unlimited", label: "VESSEL Unlimited", description: "Bóvedas y radar ilimitado" },
              { value: "free", label: "Plan Free", description: "Cuotas base" },
            ]}
            size="md"
            variant="well"
            label="Plan a asignar"
          />

          <BrutalistButton
            variant="primary"
            disabled={!selectedUserId}
            onClick={handleGrantPlan}
            className="w-full"
          >
            Aplicar cambio
          </BrutalistButton>
        </div>

        <Input
          type="text"
          value={grantReason}
          onChange={(e) => setGrantReason(e.target.value)}
          aria-label="Motivo o justificación del cambio de plan"
          placeholder="Motivo o justificación (ej: Embajador VIP, Cortesía de soporte)..."
        />
      </StealthCard>

      {/* Límites del Plan Free en Full-Width */}
      <StealthCard tone="card" padding="md" radius="lg" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[var(--vessel-accent-ink)]" />
            <div>
              <h3 className="text-sm font-bold text-glass-primary">
                Límites de uso del Plan Free
              </h3>
              <p className="text-xs text-glass-secondary">
                Reglas de cuotas para usuarios gratuitos.
              </p>
            </div>
          </div>

          <BrutalistButton
            variant="mint"
            onClick={handleSaveQuotas}
            className="shrink-0"
          >
            <Save className="w-4 h-4" />
            <span>Guardar límites</span>
          </BrutalistButton>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6 gap-4 text-xs">
          <div className="p-3.5 rounded-xl satin-well-input">
            <Input
              label="Radio Radar Free (m)"
              hint="Distancia máxima visible en Plan Free."
              hintPosition="top"
              type="number"
              leftIcon={<Radio className="w-4 h-4 text-[var(--vessel-accent-ink)]" />}
              value={quotas.maxFreeRadarDistanceMeters}
              onChange={(e) =>
                setQuotas({
                  ...quotas,
                  maxFreeRadarDistanceMeters: Number(e.target.value),
                })
              }
            />
          </div>

          <div className="p-3.5 rounded-xl satin-well-input">
            <Input
              label="Álbumes públicos"
              hint="Tope de galerías públicas."
              hintPosition="top"
              type="number"
              value={quotas.maxPublicAlbumsFree}
              onChange={(e) =>
                setQuotas({
                  ...quotas,
                  maxPublicAlbumsFree: Number(e.target.value),
                })
              }
            />
          </div>

          <div className="p-3.5 rounded-xl satin-well-input">
            <Input
              label="Bóvedas privadas"
              hint="Máximo de álbumes privados."
              hintPosition="top"
              type="number"
              value={quotas.maxPrivateAlbumsFree}
              onChange={(e) =>
                setQuotas({
                  ...quotas,
                  maxPrivateAlbumsFree: Number(e.target.value),
                })
              }
            />
          </div>

          <div className="p-3.5 rounded-xl satin-well-input">
            <Input
              label="Fotos por álbum"
              hint="Límite por álbum gratuito."
              hintPosition="top"
              type="number"
              value={quotas.maxPhotosPerAlbumFree}
              onChange={(e) =>
                setQuotas({
                  ...quotas,
                  maxPhotosPerAlbumFree: Number(e.target.value),
                })
              }
            />
          </div>

          <div className="p-3.5 rounded-xl satin-well-input">
            <Input
              label="Máx. caracteres bio"
              hint="Largo máximo de descripción."
              hintPosition="top"
              type="number"
              value={quotas.maxBioLengthFree}
              onChange={(e) =>
                setQuotas({
                  ...quotas,
                  maxBioLengthFree: Number(e.target.value),
                })
              }
            />
          </div>

          <div className="p-3.5 rounded-xl satin-well-input">
            <Input
              label="Umbral Karma boost"
              hint="Mínimo para insignia Anti-Ghost."
              hintPosition="top"
              type="number"
              value={quotas.respectKarmaBoostThreshold}
              onChange={(e) =>
                setQuotas({
                  ...quotas,
                  respectKarmaBoostThreshold: Number(e.target.value),
                })
              }
            />
          </div>
        </div>
      </StealthCard>

      {/* Directorio de Suscriptores Unlimited */}
      <div className="satin-surface-card rounded-2xl overflow-hidden shadow-card-elevation">
        <div className="p-4 border-b border-glass-rim flex items-center justify-between">
          <div className="text-sm font-bold text-glass-primary">
            Suscriptores VESSEL Unlimited ({unlimitedUsers.length})
          </div>
        </div>

        <DataTable
          data={unlimitedUsers}
          rowKey={(u) => u.id}
          caption="Suscriptores VESSEL Unlimited"
          emptyState={
            <EmptyState
              icon={<Crown className="w-6 h-6" />}
              title="Sin suscriptores activos"
              description="No hay usuarios con membresía VESSEL Unlimited en este momento."
            />
          }
          columns={[
            {
              key: "user",
              header: "Usuario",
              sortValue: (u) => u.codename,
              cell: (user) => (
                <div className="flex items-center gap-2.5">
                  <Avatar
                    src={user.avatarUrl}
                    alt={user.codename}
                    codename={user.codename}
                    size="xs"
                    borderVariant="emerald"
                    soundEffect="none"
                  />
                  <div>
                    <div className="font-bold text-glass-primary">{user.codename}</div>
                    <div className="text-[11px] text-glass-muted tabular-nums">ID: {user.id}</div>
                  </div>
                </div>
              ),
            },
            {
              key: "plan",
              header: "Plan activo",
              cell: () => <Badge variant="emerald" size="xs">VESSEL Unlimited</Badge>,
            },
            {
              key: "benefits",
              header: "Beneficios habilitados",
              cell: () => (
                <span className="text-xs text-glass-secondary">
                  Bóvedas ilimitadas · Radar global · Medios sin tope
                </span>
              ),
            },
            {
              key: "actions",
              header: "Acción",
              align: "right",
              cell: (user) => (
                <BrutalistButton
                  variant="danger"
                  size="sm"
                  onClick={() => {
                    onChangePlan(
                      user.id,
                      "free",
                      "Revocado desde panel de membresías por operador"
                    );
                    showToast({ message: `Plan revocado a ${user.codename}`, tone: "info" });
                  }}
                >
                  Pasar a Free
                </BrutalistButton>
              ),
            },
          ]}
        />
      </div>
    </div>
  );
};
