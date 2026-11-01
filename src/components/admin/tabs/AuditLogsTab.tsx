"use client";

import React, { useState, useMemo } from "react";
import { AdminAuditLogEntry, AuditActionType } from "@/types/admin";
import { BrutalistButton } from "@/components/ui/BrutalistButton";
import {
  LiquidGlassDropdown,
  LiquidGlassDropdownOption,
} from "@/components/ui/LiquidGlassDropdown";
import {
  FileText,
  Search,
  Download,
  Filter,
  Shield,
  Clock,
  User,
  CheckCircle2,
} from "lucide-react";

const ACTION_FILTER_OPTIONS: LiquidGlassDropdownOption[] = [
  { value: "all", label: "Todas las acciones" },
  { value: "USER_VERIFIED", label: "Verificaciones de ID" },
  { value: "USER_BANNED", label: "Baneos definitivos" },
  { value: "USER_SUSPENDED", label: "Suspensiones" },
  { value: "USER_WARNED", label: "Apercibimientos" },
  { value: "MEMBERSHIP_GRANTED", label: "Membresías Concedidas" },
  { value: "REPORT_RESOLVED", label: "Reportes Resueltos" },
  { value: "QUOTA_SETTINGS_UPDATED", label: "Cuotas Modificadas" },
  { value: "DURESS_ALERT_CLEARED", label: "Alertas Duress Limpiadas" },
];

interface AuditLogsTabProps {
  logs: AdminAuditLogEntry[];
}

export const AuditLogsTab: React.FC<AuditLogsTabProps> = ({ logs }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedActionFilter, setSelectedActionFilter] = useState<string>("all");

  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesQuery =
        !q ||
        log.operatorName.toLowerCase().includes(q) ||
        log.action.toLowerCase().includes(q) ||
        (log.targetUserCodename && log.targetUserCodename.toLowerCase().includes(q)) ||
        (log.targetUserId && log.targetUserId.toLowerCase().includes(q)) ||
        log.details.toLowerCase().includes(q);

      if (!matchesQuery) return false;

      if (selectedActionFilter !== "all" && log.action !== selectedActionFilter) {
        return false;
      }

      return true;
    });
  }, [logs, searchQuery, selectedActionFilter]);

  const handleExportLogs = () => {
    const json = JSON.stringify(logs, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `vessel-audit-log-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getActionBadge = (action: AuditActionType) => {
    switch (action) {
      case "USER_DELETED":
        return (
          <span className="px-2 py-0.5 rounded bg-red-600/25 text-red-300 border border-red-500/50 font-bold text-[10px]">
            USUARIO ELIMINADO
          </span>
        );
      case "USER_BANNED":
        return (
          <span className="px-2 py-0.5 rounded bg-bloodNeon/20 text-bloodNeon border border-bloodNeon/40 font-bold text-[10px]">
            BAN
          </span>
        );
      case "USER_SUSPENDED":
        return (
          <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/40 font-bold text-[10px]">
            SUSPENSIÓN
          </span>
        );
      case "USER_WARNED":
        return (
          <span className="px-2 py-0.5 rounded bg-yellow-500/20 text-yellow-400 border border-yellow-500/40 font-bold text-[10px]">
            ADVERTENCIA
          </span>
        );
      case "USER_VERIFIED":
        return (
          <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 font-bold text-[10px]">
            ID VERIFICADO
          </span>
        );
      case "USER_VERIFICATION_REJECTED":
        return (
          <span className="px-2 py-0.5 rounded bg-red-500/20 text-red-400 border border-red-500/40 font-bold text-[10px]">
            ID RECHAZADO
          </span>
        );
      case "MEMBERSHIP_GRANTED":
        return (
          <span className="px-2 py-0.5 rounded bg-electricViolet/20 text-electricViolet-glow border border-electricViolet/40 font-bold text-[10px]">
            MEMBRESÍA ALTA
          </span>
        );
      case "MEMBERSHIP_REVOKED":
        return (
          <span className="px-2 py-0.5 rounded bg-neutral-700 text-neutral-300 font-bold text-[10px]">
            MEMBRESÍA BAJA
          </span>
        );
      case "REPORT_RESOLVED":
        return (
          <span className="px-2 py-0.5 rounded bg-blue-500/20 text-blue-400 border border-blue-500/40 font-bold text-[10px]">
            REPORTE RESUELTO
          </span>
        );
      case "DURESS_ALERT_CLEARED":
        return (
          <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 font-bold text-[10px]">
            DURESS RESET
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded satin-well-input text-glass-secondary font-bold text-[10px]">
            {action}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200 font-mono text-xs">
      {/* CABECERA & ACCIONES */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-glass-primary uppercase tracking-wider flex items-center gap-2">
            <FileText className="w-5 h-5 text-electricViolet-glow" />
            Registro de Auditoría (Audit Trail)
          </h2>
          <p className="text-glass-muted mt-0.5">
            Trazabilidad completa de operaciones, moderaciones y cambios de cuotas del sistema.
          </p>
        </div>

        <BrutalistButton
          variant="secondary"
          onClick={handleExportLogs}
          className="flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl satin-surface-card hover:bg-white/10 dark:hover:bg-neutral-800/60 text-glass-primary font-bold transition-colors cursor-pointer touch-manipulation shadow-card-elevation flex-shrink-0 border-0"
        >
          <Download className="w-4 h-4" />
          <span>Descargar Registro (JSON)</span>
        </BrutalistButton>
      </div>

      {/* BARRA DE BÚSQUEDA & FILTRO DE ACCIÓN */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-glass-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscá por operador, usuario afectado o detalle..."
            className="w-full min-h-[44px] satin-well-input rounded-xl pl-10 pr-4 py-2 text-glass-primary placeholder-glass-muted focus:outline-none focus:ring-1 focus:ring-electricViolet text-base sm:text-xs"
          />
        </div>

        <div className="w-full sm:w-64">
          <LiquidGlassDropdown
            value={selectedActionFilter}
            onChange={(val) => setSelectedActionFilter(val)}
            options={ACTION_FILTER_OPTIONS}
            size="md"
            variant="well"
            aria-label="Filtro de acciones de auditoría"
          />
        </div>
      </div>

      {/* TABLA DE AUDITORÍA */}
      <div className="satin-surface-card border-0 rounded-2xl overflow-hidden shadow-card-elevation">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="satin-well-input border-b border-glass-rim text-glass-muted uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-4">Fecha / Hora</th>
                <th className="py-3 px-4">Operador</th>
                <th className="py-3 px-4">Acción</th>
                <th className="py-3 px-4">Usuario Destino</th>
                <th className="py-3 px-4">Detalles de Operación</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-glass-rim">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-10 text-glass-muted">
                    No se encontraron registros de auditoría que coincidan con la búsqueda.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((entry) => (
                  <tr key={entry.id} className="hover:bg-white/5 dark:hover:bg-white/[0.02] transition-colors">
                    {/* Timestamp */}
                    <td className="py-3 px-4 whitespace-nowrap text-glass-muted">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-glass-muted" />
                        <span>{entry.timestamp}</span>
                      </div>
                    </td>

                    {/* Operador */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="font-bold text-glass-primary">{entry.operatorName}</div>
                      <div className="text-[10px] text-glass-muted uppercase">
                        {entry.operatorRole}
                      </div>
                    </td>

                    {/* Acción */}
                    <td className="py-3 px-4 whitespace-nowrap">{getActionBadge(entry.action)}</td>

                    {/* Usuario Afectado */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      {entry.targetUserCodename ? (
                        <div>
                          <div className="font-bold text-glass-primary">
                            {entry.targetUserCodename}
                          </div>
                          <div className="text-[10px] text-glass-muted">ID: {entry.targetUserId}</div>
                        </div>
                      ) : (
                        <span className="text-glass-muted">—</span>
                      )}
                    </td>

                    {/* Detalles */}
                    <td className="py-3 px-4 text-glass-secondary leading-relaxed max-w-md">
                      {entry.details}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
