"use client";

import React, { useState, useMemo } from "react";
import { AdminAuditLogEntry, AuditActionType } from "@/types/admin";
import {
  AdminPageHeader,
  Badge,
  BrutalistButton,
  DataTable,
  DataTableColumn,
  EmptyState,
  LiquidGlassDropdown,
  LiquidGlassDropdownOption,
  SearchInput,
} from "@/components/ui";
import { FileText, Download, Clock } from "lucide-react";

const ACTION_FILTER_OPTIONS: LiquidGlassDropdownOption[] = [
  { value: "all", label: "Todas las acciones" },
  { value: "USER_VERIFIED", label: "Verificaciones de ID" },
  { value: "USER_BANNED", label: "Baneos definitivos" },
  { value: "USER_SUSPENDED", label: "Suspensiones" },
  { value: "USER_WARNED", label: "Apercibimientos" },
  { value: "MEMBERSHIP_GRANTED", label: "Membresías concedidas" },
  { value: "REPORT_RESOLVED", label: "Reportes resueltos" },
  { value: "QUOTA_SETTINGS_UPDATED", label: "Cuotas modificadas" },
  { value: "SYSTEM_FEATURE_FLAGS_UPDATED", label: "Feature Flags actualizados" },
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
        return <Badge variant="danger" size="xs">Usuario eliminado</Badge>;
      case "USER_BANNED":
        return <Badge variant="danger" size="xs">Ban</Badge>;
      case "USER_SUSPENDED":
        return <Badge variant="amber" size="xs">Suspensión</Badge>;
      case "USER_WARNED":
        return <Badge variant="amber" size="xs">Advertencia</Badge>;
      case "USER_VERIFIED":
        return <Badge variant="emerald" size="xs">ID verificado</Badge>;
      case "USER_VERIFICATION_REJECTED":
        return <Badge variant="danger" size="xs">ID rechazado</Badge>;
      case "MEMBERSHIP_GRANTED":
        return <Badge variant="violet" size="xs">Membresía alta</Badge>;
      case "MEMBERSHIP_REVOKED":
        return <Badge variant="neutral" size="xs">Membresía baja</Badge>;
      case "REPORT_RESOLVED":
        return <Badge variant="cyan" size="xs">Reporte resuelto</Badge>;
      case "SYSTEM_FEATURE_FLAGS_UPDATED":
        return <Badge variant="violet" size="xs">Feature Flag</Badge>;
      default:
        return <Badge variant="neutral" size="xs">{action}</Badge>;
    }
  };

  const columns: DataTableColumn<AdminAuditLogEntry>[] = [
    {
      key: "timestamp",
      header: "Fecha / Hora",
      sortValue: (row) => row.timestamp,
      cell: (entry) => (
        <div className="flex items-center gap-1.5 text-glass-muted whitespace-nowrap tabular-nums">
          <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{entry.timestamp}</span>
        </div>
      ),
    },
    {
      key: "operator",
      header: "Operador",
      sortValue: (row) => row.operatorName,
      cell: (entry) => (
        <div className="whitespace-nowrap">
          <div className="font-semibold text-glass-primary">{entry.operatorName}</div>
          <div className="text-[11px] text-glass-muted capitalize">{entry.operatorRole}</div>
        </div>
      ),
    },
    {
      key: "action",
      header: "Acción",
      sortValue: (row) => row.action,
      cell: (entry) => getActionBadge(entry.action),
    },
    {
      key: "target",
      header: "Usuario afectado",
      cell: (entry) =>
        entry.targetUserCodename ? (
          <div className="whitespace-nowrap">
            <div className="font-semibold text-glass-primary">{entry.targetUserCodename}</div>
            <div className="text-[11px] text-glass-muted tabular-nums">{entry.targetUserId}</div>
          </div>
        ) : (
          <span className="text-glass-muted">—</span>
        ),
    },
    {
      key: "details",
      header: "Detalle",
      cell: (entry) => (
        <span className="text-glass-secondary leading-relaxed block max-w-xl">
          {entry.details}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6 font-sans text-xs">
      <AdminPageHeader
        title="Registro de auditoría"
        subtitle="Trazabilidad de moderaciones, cambios de cuotas y configuración de plataforma."
        icon={<FileText className="w-5 h-5" />}
        actions={
          <BrutalistButton variant="secondary" size="sm" onClick={handleExportLogs}>
            <Download className="w-4 h-4" />
            <span>Descargar JSON</span>
          </BrutalistButton>
        }
      />

      <div className="flex flex-col sm:flex-row items-center gap-3">
        <SearchInput
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Buscar por operador, usuario o detalle..."
          ariaLabel="Buscar en registro de auditoría"
          className="w-full"
        />

        <div className="w-full sm:w-64 shrink-0">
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

      <DataTable
        data={filteredLogs}
        columns={columns}
        rowKey={(entry) => entry.id}
        caption="Registro histórico de auditoría administrativa"
        emptyState={
          <EmptyState
            icon={<FileText className="w-6 h-6" />}
            title="Sin registros coincidentes"
            description="No hay eventos de auditoría para los filtros seleccionados."
          />
        }
      />
    </div>
  );
};
