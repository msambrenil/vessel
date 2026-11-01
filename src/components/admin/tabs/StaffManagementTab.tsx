"use client";

import React, { useState } from "react";
import { StaffMember, StaffRole, AuditActionType } from "@/types/admin";
import { BrutalistButton } from "@/components/ui/BrutalistButton";
import {
  LiquidGlassDropdown,
  LiquidGlassDropdownOption,
} from "@/components/ui/LiquidGlassDropdown";
import {
  UserCog,
  UserPlus,
  Shield,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Key,
  Lock,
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
      `Nuevo empleado creado: ${newMember.name} con rol ${newMember.role.toUpperCase()}`
    );

    setIsAddModalOpen(false);
    setNewName("");
    setNewEmail("");
    setNewRole("moderator");
    setNewNotes("");
  };

  const handleToggleStatus = (id: string) => {
    const updated = staffList.map((m) => {
      if (m.id === id) {
        return { ...m, isActive: !m.isActive };
      }
      return m;
    });
    onSaveStaffList(updated);
    onLogAction(
      "STAFF_ROLE_CHANGED",
      `Estado de activación modificado para el operador ID ${id}`
    );
  };

  const handleChangeRole = (id: string, role: StaffRole) => {
    const updated = staffList.map((m) => {
      if (m.id === id) {
        return { ...m, role };
      }
      return m;
    });
    onSaveStaffList(updated);
    onLogAction("STAFF_ROLE_CHANGED", `Rol del operador ID ${id} actualizado a ${role.toUpperCase()}`);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200 font-mono text-xs">
      {/* CABECERA & BOTÓN AGREGAR */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <UserCog className="w-5 h-5 text-electricViolet-glow" />
            Equipo & Roles Operativos (RBAC)
          </h2>
          <p className="text-neutral-400 mt-0.5">
            Administración del personal táctico, niveles de autorización y control de acceso.
          </p>
        </div>

        <BrutalistButton
          variant="primary"
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-electricViolet text-white font-bold hover:bg-electricViolet-glow transition-colors cursor-pointer shadow-violet-soft touch-manipulation"
        >
          <UserPlus className="w-4 h-4" />
          <span>Alta de Operador</span>
        </BrutalistButton>
      </div>

      {/* GUÍA DE ROLES & PERMISOS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-white/5 border border-electricViolet/30 space-y-2">
          <div className="text-xs font-bold text-electricViolet-glow flex items-center gap-2">
            <Key className="w-4 h-4" />
            SUPERADMIN (ROOT)
          </div>
          <p className="text-[11px] text-neutral-300 leading-relaxed font-sans">
            Acceso absoluto e irrestricto. Configuración de cuotas maestras, métricas financieras, altas/bajas de personal y auditoría general.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-white/5 border border-blue-500/30 space-y-2">
          <div className="text-xs font-bold text-blue-400 flex items-center gap-2">
            <Shield className="w-4 h-4" />
            MODERACIÓN & SEGURIDAD (TRUST & SAFETY)
          </div>
          <p className="text-[11px] text-neutral-300 leading-relaxed font-sans">
            Verificación biométrica de identidades, resolución de reportes, sanciones disciplinarias, ajuste de Respect Karma y forzado de Modo Niebla.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-white/5 border border-emerald-500/30 space-y-2">
          <div className="text-xs font-bold text-emerald-400 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4" />
            SOPORTE & CARE (SUPPORT)
          </div>
          <p className="text-[11px] text-neutral-300 leading-relaxed font-sans">
            Atención al usuario, consulta de perfiles 360°, resolución de problemas con cuentas y concesión de membresías VESSEL UNLIMITED de cortesía.
          </p>
        </div>
      </div>

      {/* TABLA DE PERSONAL */}
      <div className="satin-surface-card rounded-2xl overflow-hidden shadow-card-elevation text-glass-primary border-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="satin-well-input border-b border-glass-rim text-glass-muted uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-4">Operador</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Nivel / Rol</th>
                <th className="py-3 px-4">Estado</th>
                <th className="py-3 px-4">Último Acceso</th>
                <th className="py-3 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-glass-rim">
              {staffList.map((member) => (
                <tr key={member.id} className="hover:bg-white/[0.04] transition-colors">
                  {/* Operador */}
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full overflow-hidden satin-well-input border-0">
                        {member.avatarUrl ? (
                          <img
                            src={member.avatarUrl}
                            alt={member.name}
                            referrerPolicy="no-referrer"
                            crossOrigin="anonymous"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center font-bold text-electricViolet-glow">
                            {member.name[0]}
                          </div>
                        )}
                      </div>
                      <div>
                        <div className="font-bold text-glass-primary">{member.name}</div>
                        <div className="text-[10px] text-glass-muted">ID: {member.id}</div>
                      </div>
                    </div>
                  </td>

                  {/* Email */}
                  <td className="py-3 px-4 text-neutral-300">{member.email}</td>

                  {/* Selector de Rol */}
                  <td className="py-3 px-4">
                    <LiquidGlassDropdown
                      value={member.role}
                      onChange={(val) => handleChangeRole(member.id, val as StaffRole)}
                      disabled={member.id === currentStaff.id}
                      options={STAFF_ROLE_OPTIONS}
                      size="sm"
                      variant="well"
                      aria-label="Rol de personal"
                    />
                  </td>

                  {/* Estado */}
                  <td className="py-3 px-4">
                    {member.isActive ? (
                      <span className="flex items-center gap-1 text-emerald-400 font-bold text-[11px]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Activo
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-neutral-500 text-[11px]">
                        <XCircle className="w-3.5 h-3.5" />
                        Inactivo
                      </span>
                    )}
                  </td>

                  {/* Último Acceso */}
                  <td className="py-3 px-4 text-neutral-400">{member.lastLoginAt}</td>

                  {/* Acciones */}
                  <td className="py-3 px-4 text-right">
                    {member.id !== currentStaff.id && (
                      <BrutalistButton
                        variant="ghost"
                        onClick={() => handleToggleStatus(member.id)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-colors cursor-pointer ${
                          member.isActive
                            ? "bg-bloodNeon/10 text-bloodNeon border-bloodNeon/30 hover:bg-bloodNeon/20"
                            : "bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20"
                        }`}
                      >
                        {member.isActive ? "Desactivar" : "Activar"}
                      </BrutalistButton>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL DE ALTA DE EMPLEADO */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md liquid-glass-sheet border-0 rounded-2xl p-5 space-y-4 shadow-2xl text-glass-primary">
            <h3 className="text-sm font-bold text-glass-primary uppercase tracking-wider flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-electricViolet-glow" />
              Nuevo Miembro del Equipo Operativo
            </h3>

            <div className="space-y-3">
              <div>
                <label className="text-[10px] text-glass-muted uppercase font-mono font-bold">Nombre & Codename</label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Ej: FRAN - OPERACIONES_SEGURIDAD"
                  className="w-full satin-well-input border-0 rounded-xl px-3 py-2 text-glass-primary placeholder:text-glass-muted focus:outline-none focus:ring-1 focus:ring-electricViolet"
                />
              </div>

              <div>
                <label className="text-[10px] text-glass-muted uppercase font-mono font-bold">Email Corporativo</label>
                <input
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="ejemplo@vessel.network"
                  className="w-full satin-well-input border-0 rounded-xl px-3 py-2 text-glass-primary placeholder:text-glass-muted focus:outline-none focus:ring-1 focus:ring-electricViolet"
                />
              </div>

              <div>
                <LiquidGlassDropdown
                  value={newRole}
                  onChange={(val) => setNewRole(val as StaffRole)}
                  options={NEW_ROLE_OPTIONS}
                  size="md"
                  variant="well"
                  label="Rol Asignado"
                />
              </div>

              <div>
                <label className="text-[10px] text-glass-muted uppercase font-mono font-bold">Notas & Responsabilidades</label>
                <input
                  type="text"
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="Ej: Encargado de verificación nocturna..."
                  className="w-full satin-well-input border-0 rounded-xl px-3 py-2 text-glass-primary placeholder:text-glass-muted focus:outline-none focus:ring-1 focus:ring-electricViolet"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <BrutalistButton
                variant="ghost"
                onClick={() => setIsAddModalOpen(false)}
                className="flex-1 py-2 rounded-xl satin-well-input text-glass-muted hover:text-glass-primary font-bold transition-colors cursor-pointer border-0"
              >
                Cancelar
              </BrutalistButton>
              <BrutalistButton
                variant="primary"
                onClick={handleAddStaff}
                disabled={!newName.trim() || !newEmail.trim()}
                className="flex-1 py-2 rounded-xl bg-electricViolet disabled:opacity-40 text-white font-bold hover:bg-electricViolet-glow transition-colors cursor-pointer shadow-violet-soft"
              >
                Crear Cuenta
              </BrutalistButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
