"use client";

import React, { useState } from "react";
import { StaffMember } from "@/types/admin";
import { TacticalHotspot, HotspotStatus } from "@/types/vessel";
import { useLogistics } from "@/context/VesselContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  AdminPageHeader,
  AlertBanner,
  Badge,
  BrutalistButton,
  BrutalistModal,
  ConfirmDialog,
  ConnectedButtonGroup,
  EmptyState,
  KpiStatCard,
  SearchInput,
  StealthCard,
  useToast,
} from "@/components/ui";
import {
  Compass,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Trash2,
  Star,
  Users,
  ShieldCheck,
} from "lucide-react";

interface HotspotsManagementTabProps {
  currentStaff: StaffMember;
  nocheVivaEnabled?: boolean;
}

export const HotspotsManagementTab: React.FC<HotspotsManagementTabProps> = ({
  nocheVivaEnabled = false,
}) => {
  const { showToast } = useToast();
  const {
    tacticalHotspots,
    adminUpdateHotspotStatus,
    adminDismissReports,
    adminDeleteHotspot,
  } = useLogistics();

  const [statusFilter, setStatusFilter] = useState<"all" | HotspotStatus>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedReportsSpot, setSelectedReportsSpot] = useState<TacticalHotspot | null>(null);
  const [spotToDelete, setSpotToDelete] = useState<TacticalHotspot | null>(null);

  const totalSpots = tacticalHotspots.length;
  const proposedCount = tacticalHotspots.filter((h) => h.status === "proposed").length;
  const activeCount = tacticalHotspots.filter((h) => h.status === "active").length;
  const flaggedCount = tacticalHotspots.filter((h) => h.status === "flagged").length;
  const totalReportsCount = tacticalHotspots.reduce((sum, h) => sum + (h.reportsCount || 0), 0);

  const filteredHotspots = tacticalHotspots.filter((h) => {
    if (statusFilter !== "all" && h.status !== statusFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = h.name.toLowerCase().includes(q);
      const matchAddress = h.address.toLowerCase().includes(q);
      const matchCreator = h.creatorAlias?.toLowerCase().includes(q);
      if (!matchName && !matchAddress && !matchCreator) return false;
    }
    return true;
  });

  const getStatusBadge = (status: HotspotStatus) => {
    switch (status) {
      case "proposed":
        return <Badge variant="amber" size="xs">Propuesto</Badge>;
      case "flagged":
        return <Badge variant="danger" size="xs">Denunciado</Badge>;
      case "suspended":
        return <Badge variant="neutral" size="xs">Suspendido</Badge>;
      case "active":
      default:
        return <Badge variant="emerald" size="xs">Activo</Badge>;
    }
  };

  return (
    <div className="space-y-6 font-sans">
      <AdminPageHeader
        title="Lugares y puntos nocturnos"
        subtitle="Moderación de espacios y propuestas comunitarias vinculadas a Noche Viva."
        icon={<Compass className="w-5 h-5" />}
      />

      {!nocheVivaEnabled && (
        <AlertBanner
          tone="info"
          title="Noche Viva desactivada en el cliente"
          description="El módulo Noche Viva (/nightlife) está apagado en Sistema → Feature Flags. Los lugares no se muestran en la app cliente hasta activarlo."
        />
      )}

      {/* Métricas */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3">
        <KpiStatCard
          title="Total lugares"
          value={totalSpots}
          icon={<Compass className="w-4 h-4" />}
          tone="violet"
        />
        <KpiStatCard
          title="Por revisar"
          value={proposedCount}
          tone="amber"
        />
        <KpiStatCard
          title="Activos"
          value={activeCount}
          tone="emerald"
        />
        <KpiStatCard
          title="Denunciados"
          value={flaggedCount}
          tone={flaggedCount > 0 ? "crimson" : "default"}
        />
        <div className="col-span-2 sm:col-span-1">
          <KpiStatCard
            title="Reportes acumulados"
            value={totalReportsCount}
            icon={<AlertTriangle className="w-4 h-4" />}
          />
        </div>
      </div>

      {/* Filtros y buscador */}
      <StealthCard tone="card" padding="md" radius="lg" className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="overflow-x-auto pb-1 xl:pb-0">
          <ConnectedButtonGroup
            scheme="standard"
            size="sm"
            ariaLabel="Filtrar lugares por estado"
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: "all", label: `Todos (${totalSpots})` },
              { value: "proposed", label: `Propuestos (${proposedCount})` },
              { value: "active", label: `Activos (${activeCount})` },
              { value: "flagged", label: `Denunciados (${flaggedCount})` },
              { value: "suspended", label: "Suspendidos" },
            ]}
          />
        </div>

        <div className="w-full xl:w-80">
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            ariaLabel="Buscar lugares"
            placeholder="Buscar por nombre, zona o creador..."
          />
        </div>
      </StealthCard>

      {/* Grilla Full-Width */}
      {filteredHotspots.length === 0 ? (
        <EmptyState
          icon={<MapPin className="w-6 h-6" />}
          title="Sin lugares en esta vista"
          description="No hay lugares registrados que coincidan con el filtro actual."
        />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {filteredHotspots.map((spot) => (
            <StealthCard
              key={spot.id}
              tone={spot.status === "flagged" ? "crimson" : "card"}
              padding="md"
              radius="lg"
              className="flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-bold text-glass-primary">
                    {spot.name}
                  </span>
                  {getStatusBadge(spot.status)}
                  <Badge variant="neutral" size="xs">
                    {spot.category}
                  </Badge>
                  <Badge
                    variant="emerald"
                    size="xs"
                    icon={<Users className="w-3 h-3" />}
                  >
                    {spot.activeVesselsCount} en vivo
                  </Badge>
                </div>

                <div className="flex items-center gap-4 text-xs text-glass-secondary flex-wrap tabular-nums">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-glass-muted shrink-0" />
                    <span>{spot.address}</span>
                  </span>
                  <span className="flex items-center gap-1 text-[var(--vessel-amber-ink)]">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" />
                    <span>
                      {spot.rating > 0 ? spot.rating.toFixed(1) : "Sin votos"} ({spot.ratingsCount || 0})
                    </span>
                  </span>
                  <span className="text-glass-muted">
                    Confirmaciones: <strong className="text-glass-primary">{spot.confirmationsCount || 0}</strong>
                  </span>
                  {spot.creatorAlias && (
                    <span className="text-glass-muted">
                      Creado por <strong className="text-[var(--vessel-accent-ink)]">{spot.creatorAlias}</strong>
                    </span>
                  )}
                </div>

                <p className="text-xs text-glass-secondary leading-relaxed m3e-text-pretty">
                  {spot.description}
                </p>

                {spot.reports && spot.reports.length > 0 && (
                  <div className="flex items-center gap-2 pt-1">
                    <span className="text-xs text-bloodNeon font-semibold flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>{spot.reports.length} denuncias</span>
                    </span>
                    <BrutalistButton
                      variant="ghost"
                      size="compact"
                      onClick={() => {
                        audioEngine.playPulse();
                        setSelectedReportsSpot(spot);
                      }}
                      className="text-xs text-[var(--vessel-accent-ink)] underline"
                    >
                      Ver detalle
                    </BrutalistButton>
                  </div>
                )}
              </div>

              {/* Acciones */}
              <div className="flex items-center gap-2 flex-wrap pt-3 border-t border-glass-rim">
                {spot.status !== "active" && (
                  <BrutalistButton
                    variant="outline"
                    size="sm"
                    onClick={async () => {
                      await adminUpdateHotspotStatus(spot.id, "active");
                      showToast({ message: `${spot.name} aprobado y activo.`, tone: "success" });
                    }}
                    className="!text-[var(--vessel-sage-ink)]"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Aprobar</span>
                  </BrutalistButton>
                )}

                {spot.status !== "flagged" && (
                  <BrutalistButton
                    variant="outline"
                    size="sm"
                    onClick={async () => {
                      await adminUpdateHotspotStatus(spot.id, "flagged");
                      showToast({ message: `${spot.name} marcado bajo alerta.`, tone: "warning" });
                    }}
                    className="!text-[var(--vessel-amber-ink)]"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Alerta</span>
                  </BrutalistButton>
                )}

                {spot.status !== "suspended" && (
                  <BrutalistButton
                    variant="outline"
                    size="sm"
                    onClick={async () => {
                      await adminUpdateHotspotStatus(spot.id, "suspended");
                      showToast({ message: `${spot.name} suspendido.`, tone: "info" });
                    }}
                    className="!text-bloodNeon"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Suspender</span>
                  </BrutalistButton>
                )}

                {spot.reports && spot.reports.length > 0 && (
                  <BrutalistButton
                    variant="ghost"
                    size="sm"
                    onClick={async () => {
                      await adminDismissReports(spot.id);
                      showToast({ message: "Denuncias desestimadas.", tone: "success" });
                    }}
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-[var(--vessel-sage-ink)]" />
                    <span>Limpiar</span>
                  </BrutalistButton>
                )}

                <BrutalistButton
                  variant="danger"
                  size="icon"
                  onClick={() => setSpotToDelete(spot)}
                  title={`Eliminar ${spot.name}`}
                  aria-label={`Eliminar ${spot.name}`}
                  className="ml-auto"
                >
                  <Trash2 className="w-4 h-4" />
                </BrutalistButton>
              </div>
            </StealthCard>
          ))}
        </div>
      )}

      {/* Modal de inspección de denuncias */}
      <BrutalistModal
        isOpen={Boolean(selectedReportsSpot)}
        onClose={() => setSelectedReportsSpot(null)}
        title={selectedReportsSpot ? `Denuncias · ${selectedReportsSpot.name}` : "Denuncias"}
        icon={<AlertTriangle className="w-4 h-4 text-bloodNeon" />}
        maxWidth="md"
        footer={
          selectedReportsSpot ? (
            <div className="flex items-center justify-between gap-2 w-full">
              <BrutalistButton
                variant="outline"
                size="sm"
                onClick={async () => {
                  await adminDismissReports(selectedReportsSpot.id);
                  setSelectedReportsSpot(null);
                  showToast({ message: "Todas las denuncias limpiadas.", tone: "success" });
                }}
              >
                Desestimar todas
              </BrutalistButton>
              <BrutalistButton
                variant="primary"
                size="sm"
                onClick={() => setSelectedReportsSpot(null)}
              >
                Cerrar
              </BrutalistButton>
            </div>
          ) : undefined
        }
      >
        {selectedReportsSpot && (
          <div className="space-y-3 font-sans">
            {!selectedReportsSpot.reports || selectedReportsSpot.reports.length === 0 ? (
              <p className="py-4 text-center text-glass-muted text-xs">
                No hay denuncias registradas para este lugar.
              </p>
            ) : (
              selectedReportsSpot.reports.map((report, idx) => (
                <div
                  key={report.id || idx}
                  className="p-3 rounded-xl satin-well-input space-y-1.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="danger" size="xs">
                      {report.reason.replace("_", " ")}
                    </Badge>
                    <span className="text-[11px] text-glass-muted tabular-nums">
                      {new Date(report.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <div className="text-[11px] text-glass-muted">
                    Denunciante: <strong className="text-glass-primary">{report.userAlias || report.userId}</strong>
                  </div>
                  <p className="text-glass-secondary leading-relaxed">
                    &ldquo;{report.comment}&rdquo;
                  </p>
                </div>
              ))
            )}
          </div>
        )}
      </BrutalistModal>

      {/* Confirmación de eliminación */}
      <ConfirmDialog
        isOpen={Boolean(spotToDelete)}
        onClose={() => setSpotToDelete(null)}
        onConfirm={async () => {
          if (!spotToDelete) return;
          await adminDeleteHotspot(spotToDelete.id);
          showToast({ message: `${spotToDelete.name} eliminado.`, tone: "info" });
          setSpotToDelete(null);
        }}
        tone="danger"
        title="Eliminar lugar de la base de datos"
        description={
          spotToDelete
            ? `¿Seguro que querés eliminar definitivamente "${spotToDelete.name}"?`
            : ""
        }
        confirmLabel="Eliminar"
        cancelLabel="Cancelar"
      />
    </div>
  );
};
