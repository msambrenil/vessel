"use client";

import React, { useState, useMemo, useEffect } from "react";
import { ResponsiveImage } from "@/components/ui";
import { ManagedUserProfile, StaffMember, UserModerationStatus } from "@/types/admin";
import {
  CheckCircle2,
  XCircle,
  Shield,
  ShieldAlert,
  Flame,
  CreditCard,
  CloudFog,
  RefreshCw,
  Trash2,
  CameraOff,
  Users,
} from "lucide-react";
import {
  AdminPageHeader,
  Avatar,
  Badge,
  BrutalistButton,
  ConfirmDialog,
  ConnectedButtonGroup,
  DataTable,
  EmptyState,
  Input,
  SearchInput,
  StealthCard,
  StealthChoiceChip,
  StealthDrawer,
} from "@/components/ui";

interface UserManagementTabProps {
  users: ManagedUserProfile[];
  currentStaff: StaffMember;
  selectedUser: ManagedUserProfile | null;
  onSelectUser: (user: ManagedUserProfile | null) => void;
  onApplyModeration: (
    userId: string,
    status: UserModerationStatus,
    reason: string,
    hours?: number
  ) => void;
  onAdjustKarma: (userId: string, delta: number, reason: string) => void;
  onVerifyUser: (userId: string, approved: boolean, notes: string) => void;
  onToggleFogMode: (userId: string, forceFog: boolean) => void;
  onChangePlan: (userId: string, tier: "free" | "unlimited", reason: string) => void;
  onDeleteUser?: (userId: string) => Promise<void> | void;
}

type FilterOption = "all" | "verified" | "unverified" | "fog" | "unlimited" | "sanctioned" | "demo";
type DrawerSubTab = "identity" | "behavior" | "security";

export const UserManagementTab: React.FC<UserManagementTabProps> = ({
  users,
  selectedUser,
  onSelectUser,
  onApplyModeration,
  onAdjustKarma,
  onVerifyUser,
  onToggleFogMode,
  onChangePlan,
  onDeleteUser,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterOption>("all");
  const [drawerTab, setDrawerTab] = useState<DrawerSubTab>("identity");
  const [actionReason, setActionReason] = useState("");
  const [sanctionFeedback, setSanctionFeedback] = useState<string | null>(null);
  const [userToDelete, setUserToDelete] = useState<ManagedUserProfile | null>(null);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  useEffect(() => {
    setAvatarError(false);
  }, [selectedUser?.id]);

  const reasonPresets = [
    "Perfil trucho / Catfish",
    "Desubicado / Acoso en el chat",
    "Ghosteo reiterado / Dejó plantado",
    "Fotos íntimas sin consentimiento",
    "Sospecha de menor de edad",
    "Spam comercial o cobro de servicios",
    "Riesgo de seguridad personal",
  ];

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesQuery =
        !q ||
        u.codename.toLowerCase().includes(q) ||
        u.id.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q) ||
        (u.yoSoy && u.yoSoy.toLowerCase().includes(q));

      if (!matchesQuery) return false;

      switch (activeFilter) {
        case "verified":
          return Boolean(u.verification?.isVerified);
        case "unverified":
          return !u.verification?.isVerified;
        case "fog":
          return Boolean(u.isFogMode || u.forcedFogMode);
        case "unlimited":
          return Boolean(u.isUnlimited || u.userPlan === "unlimited");
        case "sanctioned":
          return u.moderationStatus && u.moderationStatus !== "active";
        case "demo":
          return Boolean(u.isDemo);
        default:
          return true;
      }
    });
  }, [users, searchQuery, activeFilter]);

  const getKarmaColor = (score: number = 85) => {
    if (score >= 85) return "text-[var(--vessel-sage-ink)]";
    if (score >= 60) return "text-[var(--vessel-accent-ink)]";
    return "text-bloodNeon";
  };

  const getStatusBadge = (status?: UserModerationStatus) => {
    switch (status) {
      case "banned":
        return <Badge variant="danger" size="xs">Baneado</Badge>;
      case "warned":
        return <Badge variant="amber" size="xs">Apercibido</Badge>;
      case "suspended":
        return <Badge variant="violet" size="xs">Suspendido</Badge>;
      case "active":
      default:
        return <Badge variant="emerald" size="xs">Activo</Badge>;
    }
  };

  const handleApplySanctionWithValidation = (
    status: UserModerationStatus,
    hours?: number
  ) => {
    if (!selectedUser) return;
    const finalReason = actionReason.trim();
    if (!finalReason) {
      setSanctionFeedback("Escribí o elegí un motivo obligatorio antes de aplicar la sanción.");
      return;
    }
    onApplyModeration(selectedUser.id, status, finalReason, hours);
    setSanctionFeedback(`Sanción aplicada: ${status}`);
    setActionReason("");
    setTimeout(() => setSanctionFeedback(null), 3500);
  };

  return (
    <div className="space-y-6 font-sans">
      <AdminPageHeader
        title="Directorio de usuarios"
        subtitle="Inspección 360° de perfiles, validación de identidad, Karma Anti-Ghost y sanciones."
        icon={<Users className="w-5 h-5" />}
        badge={
          <Badge variant="neutral" size="xs">
            {filteredUsers.length} visibles
          </Badge>
        }
      />

      {/* Buscador y filtros */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="w-full xl:max-w-md">
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            ariaLabel="Buscar usuarios"
            placeholder="Buscá por codename, ID, rol o descripción..."
          />
        </div>

        <div className="overflow-x-auto pb-1 xl:pb-0">
          <ConnectedButtonGroup
            scheme="standard"
            size="sm"
            ariaLabel="Filtrar usuarios"
            value={activeFilter}
            onChange={setActiveFilter}
            options={[
              { value: "all", label: "Todos" },
              { value: "verified", label: "Verificados" },
              { value: "unverified", label: "Sin verificar" },
              { value: "fog", label: "Modo Niebla" },
              { value: "unlimited", label: "Unlimited" },
              { value: "sanctioned", label: "Sancionados" },
              { value: "demo", label: "Demos" },
            ]}
          />
        </div>
      </div>

      {/* Tabla Full-Width */}
      <div className="satin-surface-card border-0 rounded-2xl overflow-hidden shadow-card-elevation">
        <DataTable
          data={filteredUsers}
          rowKey={(u) => u.id}
          caption="Directorio de usuarios de VESSEL"
          onRowClick={onSelectUser}
          emptyState={
            <EmptyState
              icon={<Shield className="w-6 h-6" />}
              title="Sin usuarios encontrados"
              description="No se encontraron usuarios con los criterios seleccionados."
            />
          }
          columns={[
            {
              key: "user",
              header: "Usuario",
              sortValue: (u) => u.codename,
              cell: (user) => {
                const isFog = user.isFogMode || user.forcedFogMode;
                return (
                  <div className="flex items-center gap-3">
                    <Avatar
                      src={user.avatarUrl}
                      alt={user.codename}
                      codename={user.codename}
                      size="xs"
                      isFogMode={Boolean(isFog)}
                      borderVariant="neutral"
                      soundEffect="none"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-glass-primary flex items-center gap-1.5">
                        <span className="truncate">{user.codename}</span>
                        {user.isDemo && (
                          <Badge variant="violet" size="xs">
                            Demo
                          </Badge>
                        )}
                      </div>
                      <div className="text-[11px] text-glass-muted tabular-nums truncate">
                        {user.id.slice(0, 12)} · {user.age} años
                      </div>
                    </div>
                  </div>
                );
              },
            },
            {
              key: "role",
              header: "Rol y disponibilidad",
              sortValue: (u) => u.role,
              cell: (user) => (
                <div className="space-y-0.5">
                  <div className="text-xs font-semibold text-glass-primary">{user.role}</div>
                  <div className="text-[11px] text-glass-muted flex items-center gap-1.5">
                    <span
                      className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                        user.bodyState === "open"
                          ? "bg-emerald-500"
                          : user.bodyState === "occupied"
                          ? "bg-amber-500"
                          : "bg-glass-muted"
                      }`}
                    />
                    <span>
                      {user.bodyState === "open"
                        ? "Disponible"
                        : user.bodyState === "occupied"
                        ? "Ocupado"
                        : "En pausa"}
                    </span>
                  </div>
                </div>
              ),
            },
            {
              key: "biometry",
              header: "Identidad",
              cell: (user) => {
                const isVerified = user.verification?.isVerified;
                const isFog = user.isFogMode || user.forcedFogMode;
                return (
                  <div className="space-y-1">
                    {isVerified ? (
                      <Badge
                        variant="emerald"
                        size="xs"
                        icon={<CheckCircle2 className="w-3 h-3" />}
                      >
                        Verificado
                      </Badge>
                    ) : (
                      <Badge
                        variant="neutral"
                        size="xs"
                        icon={<XCircle className="w-3 h-3" />}
                      >
                        Pendiente
                      </Badge>
                    )}
                    {isFog && (
                      <div className="text-[11px] text-glass-muted flex items-center gap-1">
                        <CloudFog className="w-3 h-3" />
                        <span>Modo Niebla</span>
                      </div>
                    )}
                  </div>
                );
              },
            },
            {
              key: "karma",
              header: "Respect Karma",
              sortValue: (u) => u.respectScore || 85,
              cell: (user) => (
                <div>
                  <div className="flex items-center gap-1.5 tabular-nums">
                    <Flame className={`w-3.5 h-3.5 ${getKarmaColor(user.respectScore)}`} />
                    <span className={`font-bold ${getKarmaColor(user.respectScore)}`}>
                      {user.respectScore || 85}%
                    </span>
                  </div>
                  <div className="text-[11px] text-glass-muted tabular-nums">
                    {user.totalEncountersVerified || 0} validados
                  </div>
                </div>
              ),
            },
            {
              key: "plan",
              header: "Plan",
              cell: (user) =>
                user.isUnlimited || user.userPlan === "unlimited" ? (
                  <Badge variant="emerald" size="xs">
                    Unlimited
                  </Badge>
                ) : (
                  <Badge variant="neutral" size="xs">
                    Free
                  </Badge>
                ),
            },
            {
              key: "status",
              header: "Estado",
              cell: (user) => getStatusBadge(user.moderationStatus),
            },
            {
              key: "actions",
              header: "Acción",
              align: "right",
              cell: (user) => (
                <div className="flex items-center justify-end gap-1.5">
                  <BrutalistButton
                    variant="secondary"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectUser(user);
                    }}
                    className="min-h-[44px]"
                  >
                    Inspeccionar
                  </BrutalistButton>
                  {onDeleteUser && (
                    <BrutalistButton
                      variant="danger"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation();
                        setUserToDelete(user);
                      }}
                      title={`Eliminar a ${user.codename}`}
                      aria-label={`Eliminar a ${user.codename}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </BrutalistButton>
                  )}
                </div>
              ),
            },
          ]}
        />
      </div>

      {/* Confirmación de eliminación */}
      <ConfirmDialog
        isOpen={Boolean(userToDelete)}
        onClose={() => setUserToDelete(null)}
        onConfirm={async () => {
          if (!onDeleteUser || !userToDelete) return;
          setIsDeleting(true);
          try {
            await onDeleteUser(userToDelete.id);
            setUserToDelete(null);
          } finally {
            setIsDeleting(false);
          }
        }}
        tone="danger"
        isLoading={isDeleting}
        title="Eliminación permanente de usuario"
        description={
          userToDelete
            ? `¿Estás seguro de que querés eliminar definitivamente la cuenta de ${userToDelete.codename}? Esta acción eliminará el perfil de Firestore de forma irrevocable.`
            : ""
        }
        confirmLabel={isDeleting ? "Eliminando..." : "Sí, Eliminar"}
        cancelLabel="Cancelar"
      >
        {userToDelete && (
          <div className="satin-well-input rounded-xl p-3 text-xs space-y-1 text-glass-secondary tabular-nums">
            <div><strong className="text-glass-primary">ID:</strong> {userToDelete.id}</div>
            <div><strong className="text-glass-primary">Rol:</strong> {userToDelete.role} · {userToDelete.age} años</div>
            <div><strong className="text-glass-primary">Karma:</strong> {userToDelete.respectScore || 85}%</div>
          </div>
        )}
      </ConfirmDialog>

      {/* Drawer lateral de inspección 360° */}
      <StealthDrawer
        isOpen={Boolean(selectedUser)}
        onClose={() => onSelectUser(null)}
        side="right"
        widthClassName="w-full max-w-xl xl:max-w-2xl"
        noBodyPadding
        ariaLabel={selectedUser ? `Ficha 360° de ${selectedUser.codename}` : "Ficha 360°"}
        customHeader={
          selectedUser ? (
            <div className="p-4 border-b border-glass-rim flex items-center justify-between satin-well-input font-sans">
              <div className="flex items-center gap-3 min-w-0">
                <Avatar
                  src={selectedUser.avatarUrl}
                  alt={selectedUser.codename}
                  codename={selectedUser.codename}
                  size="default"
                  isFogMode={Boolean(selectedUser.isFogMode || selectedUser.forcedFogMode)}
                  borderVariant="violet"
                  soundEffect="none"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base font-bold text-glass-primary truncate">
                      {selectedUser.codename}
                    </h3>
                    {getStatusBadge(selectedUser.moderationStatus)}
                  </div>
                  <p className="text-xs text-glass-muted tabular-nums truncate">
                    ID: {selectedUser.id} · {selectedUser.age} años · {selectedUser.role}
                  </p>
                </div>
              </div>
            </div>
          ) : undefined
        }
      >
        {selectedUser && (
          <div className="flex flex-col h-full font-sans">
            <div className="px-4 py-2.5 border-b border-glass-rim satin-well-input">
              <ConnectedButtonGroup
                scheme="standard"
                size="sm"
                ariaLabel="Solapas de inspección 360"
                value={drawerTab}
                onChange={setDrawerTab}
                className="w-full"
                options={[
                  { value: "identity", label: "1. Identidad", icon: <Shield className="w-3.5 h-3.5" /> },
                  { value: "behavior", label: "2. Conducta", icon: <Flame className="w-3.5 h-3.5" /> },
                  { value: "security", label: "3. Plan y cuenta", icon: <CreditCard className="w-3.5 h-3.5" /> },
                ]}
              />
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs pb-[calc(2rem+env(safe-area-inset-bottom,0px))]">
              {sanctionFeedback && (
                <div className="p-3 rounded-xl bg-electricViolet/15 text-[var(--vessel-accent-ink)] font-semibold ring-1 ring-inset ring-electricViolet/30">
                  {sanctionFeedback}
                </div>
              )}

              {/* Solapa 1: Identidad real sin duplicar avatar como falsa selfie 3D */}
              {drawerTab === "identity" && (
                <div className="space-y-4">
                  <StealthCard tone="card" padding="md" radius="lg" className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[var(--vessel-accent-ink)] flex items-center gap-1.5">
                        <Shield className="w-4 h-4" />
                        Verificación de identidad
                      </span>
                      <Badge
                        variant={(selectedUser.verification?.trustScore ?? 0) > 70 ? "emerald" : "amber"}
                        size="xs"
                      >
                        Confianza:{" "}
                        {selectedUser.verification?.trustScore ??
                          (selectedUser.verification?.isVerified ? 88 : 0)}
                        %
                      </Badge>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                      <div className="aspect-square rounded-2xl overflow-hidden satin-well-input relative flex items-center justify-center max-w-[240px] w-full mx-auto">
                        {selectedUser.avatarUrl && !avatarError ? (
                          <ResponsiveImage
                            src={selectedUser.avatarUrl}
                            alt={`Foto pública de ${selectedUser.codename}`}
                            fill
                            unoptimized
                            sizes="240px"
                            onError={() => setAvatarError(true)}
                            className="object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center p-3 text-center text-glass-muted">
                            <CameraOff className="w-7 h-7 mb-1.5" />
                            <span className="text-xs font-semibold">Sin foto pública</span>
                            <span className="text-[11px] mt-0.5">
                              {avatarError ? "Error al cargar imagen externa" : "Usuario sin avatar"}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="space-y-2.5 satin-well-input p-4 rounded-2xl">
                        <div>
                          <span className="text-[11px] text-glass-muted block">Estado actual</span>
                          <strong className="text-sm text-glass-primary">
                            {selectedUser.verification?.isVerified
                              ? "Verificado oficial"
                              : "Pendiente de verificación"}
                          </strong>
                        </div>
                        <div>
                          <span className="text-[11px] text-glass-muted block">Liveness biométrico 3D</span>
                          <strong className="text-glass-primary">
                            {selectedUser.isLivenessVerified
                              ? "Escaneo completado en dispositivo"
                              : "Sin escaneo 3D registrado"}
                          </strong>
                        </div>
                        <div>
                          <span className="text-[11px] text-glass-muted block">Yo soy</span>
                          <strong className="text-glass-primary">
                            {selectedUser.yoSoy || "Sin especificar"}
                          </strong>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                      <BrutalistButton
                        variant="mint"
                        size="md"
                        onClick={() =>
                          onVerifyUser(
                            selectedUser.id,
                            true,
                            actionReason || "Identidad aprobada en consola"
                          )
                        }
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Aprobar verificación</span>
                      </BrutalistButton>

                      <BrutalistButton
                        variant="outline"
                        size="md"
                        onClick={() =>
                          onVerifyUser(
                            selectedUser.id,
                            false,
                            actionReason || "Requiere nueva validación por falta de nitidez"
                          )
                        }
                      >
                        <RefreshCw className="w-4 h-4" />
                        <span>Pedir nueva selfie</span>
                      </BrutalistButton>
                    </div>
                  </StealthCard>
                </div>
              )}

              {/* Solapa 2: Conducta y sanciones */}
              {drawerTab === "behavior" && (
                <div className="space-y-4">
                  <StealthCard tone="card" padding="md" radius="lg" className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[var(--vessel-accent-ink)] flex items-center gap-1.5">
                        <Flame className="w-4 h-4" />
                        Puntuación de Respect Karma
                      </span>
                      <span className={`text-base font-extrabold tabular-nums ${getKarmaColor(selectedUser.respectScore)}`}>
                        {selectedUser.respectScore || 85}%
                      </span>
                    </div>

                    <p className="text-xs text-glass-secondary">
                      Ajustá el puntaje de respeto según la conducta en chats y citas confirmadas:
                    </p>

                    <div className="grid grid-cols-3 gap-2">
                      <BrutalistButton
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          onAdjustKarma(selectedUser.id, 15, actionReason || "Premio por buena conducta")
                        }
                        className="!text-[var(--vessel-sage-ink)]"
                      >
                        +15 Karma
                      </BrutalistButton>
                      <BrutalistButton
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          onAdjustKarma(selectedUser.id, -10, actionReason || "Llamado de atención leve")
                        }
                        className="!text-[var(--vessel-amber-ink)]"
                      >
                        -10 Karma
                      </BrutalistButton>
                      <BrutalistButton
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          onAdjustKarma(selectedUser.id, -25, actionReason || "Penalización por ghosteo grave")
                        }
                        className="!text-bloodNeon"
                      >
                        -25 Karma
                      </BrutalistButton>
                    </div>
                  </StealthCard>

                  <StealthCard tone="crimson" padding="md" radius="lg" className="space-y-3">
                    <span className="text-xs font-bold text-bloodNeon flex items-center gap-1.5">
                      <ShieldAlert className="w-4 h-4" />
                      Régimen sancionatorio
                    </span>

                    <div className="space-y-2">
                      <span className="text-xs font-medium text-glass-secondary block">
                        Elegí un motivo o escribilo abajo:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {reasonPresets.map((preset) => (
                          <StealthChoiceChip
                            key={preset}
                            type="button"
                            size="sm"
                            selected={actionReason === preset}
                            onClick={() => setActionReason(preset)}
                          >
                            {preset}
                          </StealthChoiceChip>
                        ))}
                      </div>
                    </div>

                    <Input
                      type="text"
                      aria-label="Motivo de la sanción"
                      value={actionReason}
                      onChange={(e) => setActionReason(e.target.value)}
                      placeholder="Motivo de la sanción (obligatorio)..."
                    />

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <BrutalistButton
                        variant="outline"
                        size="sm"
                        onClick={() => handleApplySanctionWithValidation("warned")}
                        className="!text-[var(--vessel-amber-ink)]"
                      >
                        Apercibir
                      </BrutalistButton>

                      <BrutalistButton
                        variant="outline"
                        size="sm"
                        onClick={() => handleApplySanctionWithValidation("suspended", 24)}
                        className="!text-[var(--vessel-accent-ink)]"
                      >
                        Suspender 24h
                      </BrutalistButton>

                      <BrutalistButton
                        variant="outline"
                        size="sm"
                        onClick={() => handleApplySanctionWithValidation("suspended", 168)}
                        className="!text-[var(--vessel-accent-ink)]"
                      >
                        Suspender 7d
                      </BrutalistButton>

                      <BrutalistButton
                        variant="danger"
                        size="sm"
                        onClick={() => handleApplySanctionWithValidation("banned")}
                      >
                        Baneo definitivo
                      </BrutalistButton>
                    </div>

                    {selectedUser.moderationStatus && selectedUser.moderationStatus !== "active" && (
                      <BrutalistButton
                        variant="mint"
                        size="sm"
                        onClick={() => {
                          onApplyModeration(
                            selectedUser.id,
                            "active",
                            actionReason || "Sanción levantada tras revisión de soporte"
                          );
                          setSanctionFeedback("Cuenta reactivada exitosamente.");
                          setActionReason("");
                          setTimeout(() => setSanctionFeedback(null), 3500);
                        }}
                        className="w-full"
                      >
                        Levantar sanción / Reactivar cuenta
                      </BrutalistButton>
                    )}
                  </StealthCard>
                </div>
              )}

              {/* Solapa 3: Plan, Modo Niebla y Zona de Peligro */}
              {drawerTab === "security" && (
                <div className="space-y-4">
                  <StealthCard tone="card" padding="md" radius="lg" className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[var(--vessel-accent-ink)] flex items-center gap-1.5">
                        <CreditCard className="w-4 h-4" />
                        Plan de membresía
                      </span>
                      <Badge
                        variant={
                          selectedUser.isUnlimited || selectedUser.userPlan === "unlimited"
                            ? "emerald"
                            : "neutral"
                        }
                        size="xs"
                      >
                        {selectedUser.isUnlimited || selectedUser.userPlan === "unlimited"
                          ? "VESSEL Unlimited"
                          : "Plan Free"}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <BrutalistButton
                        variant="mint"
                        size="sm"
                        onClick={() =>
                          onChangePlan(
                            selectedUser.id,
                            "unlimited",
                            actionReason || "Asignación Unlimited de cortesía VIP"
                          )
                        }
                      >
                        Asignar Unlimited
                      </BrutalistButton>
                      <BrutalistButton
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          onChangePlan(
                            selectedUser.id,
                            "free",
                            actionReason || "Revocación a plan gratuito"
                          )
                        }
                      >
                        Pasar a Free
                      </BrutalistButton>
                    </div>
                  </StealthCard>

                  <StealthCard tone="card" padding="md" radius="lg" className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-glass-primary flex items-center gap-1.5">
                        <CloudFog className="w-4 h-4 text-[var(--vessel-accent-ink)]" />
                        Control de Modo Niebla
                      </span>
                      <Badge
                        variant={selectedUser.isFogMode || selectedUser.forcedFogMode ? "violet" : "neutral"}
                        size="xs"
                      >
                        {selectedUser.isFogMode || selectedUser.forcedFogMode ? "Activo" : "Desactivado"}
                      </Badge>
                    </div>

                    <p className="text-xs text-glass-secondary leading-relaxed">
                      Forzar Modo Niebla difumina la foto pública del usuario en el radar.
                    </p>

                    <BrutalistButton
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        onToggleFogMode(
                          selectedUser.id,
                          !selectedUser.isFogMode && !selectedUser.forcedFogMode
                        )
                      }
                      className="w-full"
                    >
                      <CloudFog className="w-4 h-4" />
                      <span>
                        {selectedUser.isFogMode || selectedUser.forcedFogMode
                          ? "Quitar Modo Niebla"
                          : "Forzar Modo Niebla"}
                      </span>
                    </BrutalistButton>
                  </StealthCard>

                  {onDeleteUser && (
                    <StealthCard tone="crimson" padding="md" radius="lg" className="space-y-3">
                      <div className="flex items-center gap-2 text-bloodNeon text-xs font-bold">
                        <Trash2 className="w-4 h-4" />
                        <span>Zona de peligro · Eliminar cuenta</span>
                      </div>
                      <p className="text-xs text-glass-secondary leading-relaxed">
                        Elimina al usuario permanentemente de la base de datos y del sistema. Esta acción no se puede deshacer.
                      </p>

                      <BrutalistButton
                        variant="danger"
                        size="sm"
                        onClick={() => setIsConfirmingDelete(true)}
                        className="w-full"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>Eliminar usuario definitivamente</span>
                      </BrutalistButton>

                      <ConfirmDialog
                        isOpen={isConfirmingDelete}
                        onClose={() => setIsConfirmingDelete(false)}
                        onConfirm={async () => {
                          setIsDeleting(true);
                          try {
                            await onDeleteUser(selectedUser.id);
                            setIsConfirmingDelete(false);
                            onSelectUser(null);
                          } finally {
                            setIsDeleting(false);
                          }
                        }}
                        tone="danger"
                        isLoading={isDeleting}
                        title="Confirmar eliminación definitiva"
                        description={`¿Confirmás eliminar definitivamente a ${selectedUser.codename}? Esta acción no se puede deshacer.`}
                        confirmLabel={isDeleting ? "Eliminando..." : "Sí, Eliminar"}
                        cancelLabel="Cancelar"
                      />
                    </StealthCard>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </StealthDrawer>
    </div>
  );
};
