"use client";

import React, { useState } from "react";
import { ModerationReport, StaffMember, ManagedUserProfile } from "@/types/admin";
import {
  AdminPageHeader,
  Avatar,
  Badge,
  BrutalistButton,
  ConnectedButtonGroup,
  EmptyState,
  Input,
  StealthCard,
} from "@/components/ui";
import {
  ShieldAlert,
  CheckCircle2,
  MessageSquare,
  Clock,
  ExternalLink,
  User,
} from "lucide-react";

interface ModerationTabProps {
  reports: ModerationReport[];
  currentStaff: StaffMember;
  users: ManagedUserProfile[];
  onResolveReport: (
    reportId: string,
    newStatus: ModerationReport["status"],
    actionTaken: string,
    notes: string
  ) => void;
  onSelectUserForInspection: (user: ManagedUserProfile) => void;
}

export const ModerationTab: React.FC<ModerationTabProps> = ({
  reports,
  users,
  onResolveReport,
  onSelectUserForInspection,
}) => {
  const [activeStatusFilter, setActiveStatusFilter] = useState<
    "all" | "pending" | "investigating" | "resolved" | "dismissed"
  >("pending");
  const [resolutionNotes, setResolutionNotes] = useState<Record<string, string>>({});

  const filteredReports = reports.filter((r) => {
    if (activeStatusFilter === "all") return true;
    return r.status === activeStatusFilter;
  });

  const getReasonLabel = (reason: ModerationReport["reason"]) => {
    switch (reason) {
      case "catfish_fake_photos":
        return "Perfil trucho / Catfish";
      case "harassment_darkroom":
        return "Acoso en chat";
      case "ghosting_abuse":
        return "Ghosteo reiterado";
      case "non_consensual_content":
        return "Contenido sin consentimiento";
      case "underage_suspicion":
        return "Sospecha de menor de edad";
      case "commercial_spam":
        return "Spam comercial";
      case "safety_concern":
        return "Riesgo de seguridad";
      default:
        return "Infracción de normas";
    }
  };

  const getStatusBadge = (status: ModerationReport["status"]) => {
    switch (status) {
      case "pending":
        return <Badge variant="danger" size="xs">Pendiente</Badge>;
      case "investigating":
        return <Badge variant="amber" size="xs">En revisión</Badge>;
      case "resolved":
        return <Badge variant="emerald" size="xs">Resuelto</Badge>;
      case "dismissed":
        return <Badge variant="neutral" size="xs">Desestimado</Badge>;
    }
  };

  return (
    <div className="space-y-6 font-sans">
      <AdminPageHeader
        title="Cola de denuncias y moderación"
        subtitle="Gestión de incidentes, protección anti-catfish y cumplimiento comunitario."
        icon={<ShieldAlert className="w-5 h-5" />}
        actions={
          <ConnectedButtonGroup
            scheme="standard"
            size="sm"
            ariaLabel="Filtrar denuncias por estado"
            value={activeStatusFilter}
            onChange={setActiveStatusFilter}
            options={[
              { value: "pending", label: "Pendientes" },
              { value: "investigating", label: "En revisión" },
              { value: "resolved", label: "Resueltos" },
              { value: "dismissed", label: "Desestimados" },
              { value: "all", label: "Todos" },
            ]}
          />
        }
      />

      {filteredReports.length === 0 ? (
        <EmptyState
          icon={<CheckCircle2 className="w-6 h-6" />}
          title="Cola de moderación al día"
          description="No hay reportes en este estado en este momento."
        />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {filteredReports.map((report) => {
            const reportedUser = users.find((u) => u.id === report.reportedUserId);
            const notes = resolutionNotes[report.id] || "";

            return (
              <StealthCard
                key={report.id}
                tone="card"
                padding="md"
                radius="lg"
                className="space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  {/* Encabezado del Reporte */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-glass-rim pb-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant="neutral" size="xs" mono>
                        {report.id}
                      </Badge>
                      <span className="text-xs font-bold text-bloodNeon">
                        {getReasonLabel(report.reason)}
                      </span>
                      {getStatusBadge(report.status)}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-glass-muted tabular-nums">
                      <Clock className="w-3.5 h-3.5 shrink-0" />
                      <span>{report.createdAt}</span>
                    </div>
                  </div>

                  {/* Partes involucradas */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-xl satin-well-input space-y-1.5">
                      <span className="text-[11px] font-medium text-glass-muted block">
                        Denunciante
                      </span>
                      <div className="flex items-center gap-2.5">
                        <Avatar
                          src={report.reporterAvatar}
                          alt={report.reporterCodename}
                          codename={report.reporterCodename}
                          size="xs"
                          borderVariant="neutral"
                          soundEffect="none"
                        />
                        <div className="min-w-0">
                          <div className="font-bold text-glass-primary truncate">
                            {report.reporterCodename}
                          </div>
                          <div className="text-[11px] text-glass-muted truncate">
                            {report.reporterId}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-bloodNeon/[0.08] ring-1 ring-inset ring-bloodNeon/20 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] text-bloodNeon font-bold">
                          Denunciado
                        </span>
                        {reportedUser && (
                          <BrutalistButton
                            variant="glass"
                            size="compact"
                            onClick={() => onSelectUserForInspection(reportedUser)}
                            className="!min-h-[30px] text-[11px]"
                            title={`Abrir ficha 360° de ${report.reportedUserCodename}`}
                          >
                            <User className="w-3 h-3" />
                            <span>Ficha 360°</span>
                            <ExternalLink className="w-3 h-3" />
                          </BrutalistButton>
                        )}
                      </div>
                      <div className="flex items-center gap-2.5">
                        <Avatar
                          src={report.reportedUserAvatar}
                          alt={report.reportedUserCodename}
                          codename={report.reportedUserCodename}
                          size="xs"
                          borderVariant="blood"
                          soundEffect="none"
                        />
                        <div className="min-w-0">
                          <div className="font-bold text-glass-primary truncate">
                            {report.reportedUserCodename}
                          </div>
                          <div className="text-[11px] text-glass-muted truncate">
                            {report.reportedUserId}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Detalle */}
                  <div className="p-3.5 rounded-xl satin-well-input space-y-2 text-xs">
                    <span className="text-[11px] font-medium text-glass-muted block">
                      Declaración del denunciante
                    </span>
                    <p className="text-glass-secondary leading-relaxed m3e-text-pretty">
                      {report.details}
                    </p>

                    {report.chatSnippet && (
                      <div className="mt-2 pt-2 border-t border-glass-rim text-xs text-glass-muted italic">
                        <MessageSquare className="w-3.5 h-3.5 inline mr-1.5 text-[var(--vessel-accent-ink)]" />
                        Chat: &ldquo;{report.chatSnippet}&rdquo;
                      </div>
                    )}
                  </div>
                </div>

                {/* Acciones */}
                {report.status !== "resolved" && report.status !== "dismissed" ? (
                  <div className="space-y-3 pt-2 border-t border-glass-rim">
                    <Input
                      type="text"
                      aria-label="Notas de resolución del operador"
                      value={notes}
                      onChange={(e) =>
                        setResolutionNotes({ ...resolutionNotes, [report.id]: e.target.value })
                      }
                      placeholder="Notas de resolución del operador..."
                    />

                    <div className="flex flex-wrap items-center gap-2">
                      <BrutalistButton
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          onResolveReport(
                            report.id,
                            "resolved",
                            "Penalización de Karma (-25 pts)",
                            notes || "Sanción de respeto aplicada"
                          )
                        }
                        className="!text-[var(--vessel-amber-ink)]"
                      >
                        -25 Karma
                      </BrutalistButton>

                      <BrutalistButton
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          onResolveReport(
                            report.id,
                            "resolved",
                            "Suspensión preventiva de 48h",
                            notes || "Suspensión de cuenta por denuncia reiterada"
                          )
                        }
                        className="!text-[var(--vessel-accent-ink)]"
                      >
                        Suspender 48h
                      </BrutalistButton>

                      <BrutalistButton
                        variant="danger"
                        size="sm"
                        onClick={() =>
                          onResolveReport(
                            report.id,
                            "resolved",
                            "Baneo definitivo de cuenta",
                            notes || "Violación grave de términos de servicio"
                          )
                        }
                      >
                        Baneo definitivo
                      </BrutalistButton>

                      <BrutalistButton
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          onResolveReport(
                            report.id,
                            "dismissed",
                            "Reporte desestimado por falta de mérito",
                            notes || "Sin evidencia suficiente"
                          )
                        }
                        className="ml-auto"
                      >
                        Desestimar
                      </BrutalistButton>
                    </div>
                  </div>
                ) : (
                  <div className="p-3 rounded-xl satin-well-input text-xs text-glass-secondary space-y-1">
                    <div>
                      <span className="text-[var(--vessel-sage-ink)] font-semibold">Resuelto por:</span>{" "}
                      {report.resolvedByStaffName || "Operador"} ({report.resolvedAt})
                    </div>
                    <div className="text-[11px] text-glass-muted">
                      Acción: <strong className="text-glass-primary">{report.actionTaken}</strong> ·{" "}
                      {report.resolutionNotes}
                    </div>
                  </div>
                )}
              </StealthCard>
            );
          })}
        </div>
      )}
    </div>
  );
};
