"use client";

import React, { useState } from "react";
import { StaffMember, StaffRole, AuditActionType } from "@/types/admin";
import {
  AdminPageHeader,
  Avatar,
  Badge,
  BrutalistButton,
  BrutalistModal,
  DataTable,
  Input,
  LiquidGlassDropdown,
  LiquidGlassDropdownOption,
  StealthCard,
} from "@/components/ui";
import {
  UserCog,
  UserPlus,
  Shield,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Key,
} from "lucide-react";

interface StaffManagementTabProps {
  staffList: StaffMember[];
  currentStaff: StaffMember;
  onSaveStaffList: (list: StaffMember[]) => void;
  onLogAction: (action: AuditActionType, details: string) => void;
}

const STAFF_ROLE_OPTIONS: LiquidGlassDropdownOption[] = [
  { value: "superadmin", label: "Superadmin" },
  { value: "moderator", label: "Moderator" },
  { value: "support", label: "Support" },
];

const NEW_ROLE_OPTIONS: LiquidGlassDropdownOption[] = [
  { value: "moderator", label: "Moderator", description: "Trust & Safety" },
  { value: "support", label: "Support", description: "Care & Ops" },
  { value: "superadmin", label: "Superadmin", description: "Root" },
];

export const StaffManagementTab: React.FC<StaffManagementTabProps> = ({
  staffList,
  currentStaff,
  onSaveStaffList,
  onLogAction,
}) => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newRole, setNewRole] = useState<StaffRole>("moderator");
  const [newNotes, setNewNotes] = useState("");

  const handleAddStaff = () => {
    if (!newName.trim() || !newEmail.trim()) return;

    const newMember: StaffMember = {
      id: `staff-${Date.now().toString().slice(-4)}`,
      name: newName.toUpperCase(),
      email: newEmail.toLowerCase(),
      role: newRole,
      isActive: true,
      createdAt: new Date().toISOString(),
      lastLoginAt: "Nunca",
      notes: newNotes,
    };

    const updated = [...staffList, newMember];
    onSaveStaffList(updated);
    onLogAction(
      "STAFF_CREATED",
      `Nuevo operador creado: ${newMember.name} con rol ${newMember.role.toUpperCase()}`
    );

    setIsAddModalOpen(false);
    setNewName("");
    setNewEmail("");
    setNewRole("moderator");
    setNewNotes("");
  };

  const handleToggleStatus = (id: string) => {
    const updated = staffList.map((m) => (m.id === id ? { ...m, isActive: !m.isActive } : m));
    onSaveStaffList(updated);
    onLogAction(
      "STAFF_ROLE_CHANGED",
      `Estado de activación modificado para el operador ID ${id}`
    );
  };

  const handleChangeRole = (id: string, role: StaffRole) => {
    const updated = staffList.map((m) => (m.id === id ? { ...m, role } : m));
    onSaveStaffList(updated);
    onLogAction("STAFF_ROLE_CHANGED", `Rol del operador ID ${id} actualizado a ${role.toUpperCase()}`);
  };

  return (
    <div className="space-y-6 font-sans text-xs">
      <AdminPageHeader
        title="Equipo y roles operativos (RBAC)"
        subtitle="Administración del personal operativo, niveles de autorización y control de acceso."
        icon={<UserCog className="w-5 h-5" />}
        actions={
          <BrutalistButton
            variant="primary"
            size="sm"
            onClick={() => setIsAddModalOpen(true)}
          >
            <UserPlus className="w-4 h-4" />
            <span>Alta de operador</span>
          </BrutalistButton>
        }
      />

      {/* Guía de roles */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StealthCard tone="violet" padding="md" radius="lg" className="space-y-1.5">
          <div className="text-xs font-bold text-[var(--vessel-accent-ink)] flex items-center gap-2">
            <Key className="w-4 h-4" />
            <span>Superadmin (Root)</span>
          </div>
          <p className="text-xs text-glass-secondary leading-relaxed">
            Acceso completo: Feature Flags, cuotas, equipo, moderación y control remoto de versión.
          </p>
        </StealthCard>

        <StealthCard tone="card" padding="md" radius="lg" className="space-y-1.5">
          <div className="text-xs font-bold text-[var(--vessel-accent-ink)] flex items-center gap-2">
            <Shield className="w-4 h-4" />
            <span>Moderación (Trust & Safety)</span>
          </div>
          <p className="text-xs text-glass-secondary leading-relaxed">
            Verificación de identidades, resolución de denuncias, sanciones, Respect Karma y Modo Niebla.
          </p>
        </StealthCard>

        <StealthCard tone="emerald" padding="md" radius="lg" className="space-y-1.5">
          <div className="text-xs font-bold text-[var(--vessel-sage-ink)] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4" />
            <span>Soporte (Care & Ops)</span>
          </div>
          <p className="text-xs text-glass-secondary leading-relaxed">
            Consulta de fichas 360°, asistencia de cuentas, invitaciones VIP y cortesías de membresía.
          </p>
        </StealthCard>
      </div>

      {/* Tabla de personal */}
      <div className="satin-surface-card rounded-2xl overflow-hidden shadow-card-elevation">
        <DataTable
          data={staffList}
          rowKey={(m) => m.id}
          caption="Equipo operativo de plataforma"
          columns={[
            {
              key: "operator",
              header: "Operador",
              sortValue: (m) => m.name,
              cell: (member) => (
                <div className="flex items-center gap-3">
                  <Avatar
                    src={member.avatarUrl}
                    alt={member.name}
                    codename={member.name}
                    size="xs"
                    borderVariant="violet"
                    soundEffect="none"
                  />
                  <div>
                    <div className="font-bold text-glass-primary">{member.name}</div>
                    <div className="text-[11px] text-glass-muted tabular-nums">ID: {member.id}</div>
                  </div>
                </div>
              ),
            },
            {
              key: "email",
              header: "Email",
              sortValue: (m) => m.email,
              cell: (member) => <span className="text-glass-secondary">{member.email}</span>,
            },
            {
              key: "role",
              header: "Rol",
              cell: (member) => (
                <LiquidGlassDropdown
                  value={member.role}
                  onChange={(val) => handleChangeRole(member.id, val as StaffRole)}
                  disabled={member.id === currentStaff.id}
                  options={STAFF_ROLE_OPTIONS}
                  size="sm"
                  variant="well"
                  aria-label="Rol de personal"
                />
              ),
            },
            {
              key: "status",
              header: "Estado",
              cell: (member) =>
                member.isActive ? (
                  <Badge variant="emerald" size="xs" icon={<CheckCircle2 className="w-3 h-3" />}>
                    Activo
                  </Badge>
                ) : (
                  <Badge variant="neutral" size="xs" icon={<XCircle className="w-3 h-3" />}>
                    Inactivo
                  </Badge>
                ),
            },
            {
              key: "lastLogin",
              header: "Último acceso",
              cell: (member) => <span className="text-glass-muted tabular-nums">{member.lastLoginAt}</span>,
            },
            {
              key: "actions",
              header: "Acciones",
              align: "right",
              cell: (member) =>
                member.id !== currentStaff.id ? (
                  <BrutalistButton
                    variant={member.isActive ? "danger" : "secondary"}
                    size="sm"
                    onClick={() => handleToggleStatus(member.id)}
                  >
                    {member.isActive ? "Desactivar" : "Activar"}
                  </BrutalistButton>
                ) : null,
            },
          ]}
        />
      </div>

      {/* Modal Alta de Empleado */}
      <BrutalistModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Nuevo operador"
        icon={<UserPlus className="w-4 h-4 text-[var(--vessel-accent-ink)]" />}
        maxWidth="md"
      >
        <div className="space-y-4 font-sans">
          <div className="space-y-3">
            <Input
              label="Nombre y alias *"
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Ej: FRAN · MODERACIÓN"
            />

            <Input
              label="Email corporativo *"
              type="email"
              required
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="ejemplo@vessel.network"
            />

            <LiquidGlassDropdown
              value={newRole}
              onChange={(val) => setNewRole(val as StaffRole)}
              options={NEW_ROLE_OPTIONS}
              size="md"
              variant="well"
              label="Rol asignado"
            />

            <Input
              label="Notas y responsabilidades"
              type="text"
              value={newNotes}
              onChange={(e) => setNewNotes(e.target.value)}
              placeholder="Ej: Verificación nocturna..."
            />
          </div>

          <div className="flex items-center gap-2 pt-2">
            <BrutalistButton
              type="button"
              variant="ghost"
              onClick={() => setIsAddModalOpen(false)}
              className="flex-1"
            >
              Cancelar
            </BrutalistButton>
            <BrutalistButton
              type="button"
              variant="primary"
              onClick={handleAddStaff}
              disabled={!newName.trim() || !newEmail.trim()}
              className="flex-1"
            >
              Crear operador
            </BrutalistButton>
          </div>
        </div>
      </BrutalistModal>
    </div>
  );
};
