"use client";

import React, { useState, useEffect, useMemo } from "react";
import { StaffMember } from "@/types/admin";
import { KinkItemDefinition } from "@/data/energyCatalog";
import {
  AdminPageHeader,
  Badge,
  BrutalistButton,
  BrutalistModal,
  Checkbox,
  ConfirmDialog,
  ConnectedButtonGroup,
  EmptyState,
  FilterPill,
  Input,
  KpiStatCard,
  LiquidGlassDropdown,
  SearchInput,
  StealthCard,
  Switch,
  Textarea,
  useToast,
} from "@/components/ui";
import {
  getAllKinks,
  addCustomKink,
  toggleKinkActiveStatus,
  deleteKink,
  resetKinksToDefault,
} from "@/lib/kinks/kinkAdminService";
import { logAdminAction } from "@/lib/admin/adminAuditLogger";
import {
  Flame,
  Plus,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Trash2,
  Eye,
  EyeOff,
} from "lucide-react";

interface KinksManagementTabProps {
  currentStaff: StaffMember;
}

const CATEGORY_LABELS: Record<
  string,
  { label: string; variant: "violet" | "pink" | "amber" | "emerald" | "cyan" | "blood" }
> = {
  bdsm: { label: "BDSM y poder", variant: "violet" },
  sensual: { label: "Sensual y tacto", variant: "pink" },
  roleplay: { label: "Roleplay y fantasías", variant: "amber" },
  dynamics: { label: "Dinámicas y cruising", variant: "emerald" },
  safety: { label: "Salud y cuidados", variant: "cyan" },
  gear: { label: "Gear e indumentaria", variant: "cyan" },
  bodily: { label: "Corporal", variant: "blood" },
};

export const KinksManagementTab: React.FC<KinksManagementTabProps> = ({ currentStaff }) => {
  const { showToast } = useToast();
  const [kinks, setKinks] = useState<KinkItemDefinition[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const [kinkToDelete, setKinkToDelete] = useState<{ id: string; name: string } | null>(null);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);

  const [newName, setNewName] = useState("");
  const [newEmoji, setNewEmoji] = useState("•");
  const [newCategory, setNewCategory] = useState<KinkItemDefinition["category"]>("dynamics");
  const [newDescription, setNewDescription] = useState("");
  const [newIsActive, setNewIsActive] = useState(true);

  const loadKinks = () => {
    setKinks(getAllKinks());
  };

  useEffect(() => {
    loadKinks();
  }, []);

  const handleToggleStatus = (id: string, name: string) => {
    const nextState = toggleKinkActiveStatus(id);
    loadKinks();
    logAdminAction({
      operatorId: currentStaff.id,
      operatorName: currentStaff.name,
      operatorRole: currentStaff.role,
      action: "KINK_TOGGLED",
      details: `${nextState ? "Activó" : "Pausó"} el morbo/fetiche '${name}' (ID: ${id})`,
    });
    showToast({
      message: `${name} ${nextState ? "activado" : "pausado"} en la app.`,
      tone: nextState ? "success" : "info",
    });
  };

  const confirmDeleteKink = () => {
    if (!kinkToDelete) return;
    deleteKink(kinkToDelete.id);
    loadKinks();
    logAdminAction({
      operatorId: currentStaff.id,
      operatorName: currentStaff.name,
      operatorRole: currentStaff.role,
      action: "KINK_DELETED",
      details: `Eliminó el morbo/fetiche personalizado '${kinkToDelete.name}' (ID: ${kinkToDelete.id})`,
    });
    showToast({ message: `${kinkToDelete.name} eliminado del catálogo.`, tone: "info" });
    setKinkToDelete(null);
  };

  const confirmResetDefaults = () => {
    resetKinksToDefault();
    loadKinks();
    logAdminAction({
      operatorId: currentStaff.id,
      operatorName: currentStaff.name,
      operatorRole: currentStaff.role,
      action: "KINK_UPDATED",
      details: "Restableció el catálogo maestro de morbos a la configuración predeterminada.",
    });
    showToast({ message: "Catálogo restablecido a valores predeterminados.", tone: "success" });
    setIsResetConfirmOpen(false);
  };

  const handleCreateKink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const created = addCustomKink({
      name: newName.trim(),
      emoji: newEmoji.trim() || "•",
      category: newCategory,
      description:
        newDescription.trim() || "Etiqueta configurada por el equipo operativo.",
      isActive: newIsActive,
    });

    logAdminAction({
      operatorId: currentStaff.id,
      operatorName: currentStaff.name,
      operatorRole: currentStaff.role,
      action: "KINK_CREATED",
      details: `Creó el morbo/fetiche '${created.name}' en la categoría '${created.category}'`,
    });

    showToast({ message: `Etiqueta "${created.name}" agregada al catálogo.`, tone: "success" });
    setNewName("");
    setNewDescription("");
    setNewEmoji("•");
    setIsCreateModalOpen(false);
    loadKinks();
  };

  const filteredKinks = useMemo(() => {
    return kinks.filter((k) => {
      const q = searchQuery.toLowerCase();
      const matchSearch =
        k.name.toLowerCase().includes(q) || k.description.toLowerCase().includes(q);
      const matchCategory = selectedCategory === "all" || k.category === selectedCategory;
      const isAct = k.isActive !== false;
      const matchStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && isAct) ||
        (statusFilter === "inactive" && !isAct);

      return matchSearch && matchCategory && matchStatus;
    });
  }, [kinks, searchQuery, selectedCategory, statusFilter]);

  const activeCount = kinks.filter((k) => k.isActive !== false).length;
  const inactiveCount = kinks.length - activeCount;

  return (
    <div className="space-y-6 font-sans">
      <AdminPageHeader
        title="Catálogo de morbos y fetiches"
        subtitle="Etiquetas activas para la Matriz de Deseo y coincidencias mutuas del Radar."
        icon={<Flame className="w-5 h-5" />}
        actions={
          <div className="flex items-center gap-2">
            <BrutalistButton
              variant="ghost"
              size="icon"
              onClick={() => setIsResetConfirmOpen(true)}
              title="Restablecer catálogo predeterminado"
              aria-label="Restablecer catálogo predeterminado"
            >
              <RotateCcw className="w-4 h-4" />
            </BrutalistButton>
            <BrutalistButton
              variant="primary"
              size="sm"
              onClick={() => setIsCreateModalOpen(true)}
            >
              <Plus className="w-4 h-4" />
              <span>Nuevo morbo</span>
            </BrutalistButton>
          </div>
        }
      />

      {/* Métricas */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KpiStatCard
          title="Total en catálogo"
          value={kinks.length}
          footerLabel="Sistema"
          footerValue="Disponibles para matriz"
          icon={<Flame className="w-4 h-4" />}
          tone="violet"
        />
        <KpiStatCard
          title="Activos en app"
          value={activeCount}
          footerLabel="Visibilidad"
          footerValue="Seleccionables por usuarios"
          icon={<CheckCircle2 className="w-4 h-4" />}
          tone="emerald"
        />
        <KpiStatCard
          title="Pausados"
          value={inactiveCount}
          footerLabel="Visibilidad"
          footerValue="Ocultos del catálogo"
          icon={<XCircle className="w-4 h-4" />}
          tone="default"
        />
      </div>

      {/* Buscador y filtros */}
      <StealthCard tone="card" padding="md" radius="lg" className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="w-full lg:max-w-md">
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              ariaLabel="Buscar morbos o fetiches"
              placeholder="Buscá por nombre o descripción..."
            />
          </div>

          <ConnectedButtonGroup
            scheme="standard"
            size="sm"
            ariaLabel="Filtrar por estado"
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: "all", label: `Todos (${kinks.length})` },
              { value: "active", label: `Activos (${activeCount})` },
              { value: "inactive", label: `Pausados (${inactiveCount})` },
            ]}
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-glass-rim">
          <FilterPill
            label="Todas"
            count={kinks.length}
            active={selectedCategory === "all"}
            size="sm"
            onClick={() => setSelectedCategory("all")}
          />
          {Object.entries(CATEGORY_LABELS).map(([catKey, catMeta]) => {
            const count = kinks.filter((k) => k.category === catKey).length;
            return (
              <FilterPill
                key={catKey}
                label={catMeta.label}
                count={count}
                active={selectedCategory === catKey}
                size="sm"
                variant="violet"
                onClick={() => setSelectedCategory(catKey)}
              />
            );
          })}
        </div>
      </StealthCard>

      {/* Grilla Full-Width */}
      {filteredKinks.length === 0 ? (
        <EmptyState
          icon={<Flame className="w-6 h-6" />}
          title="Sin resultados"
          description="No se encontraron morbos que coincidan con los filtros seleccionados."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-3.5">
          {filteredKinks.map((kink) => {
            const isActive = kink.isActive !== false;
            const catMeta = CATEGORY_LABELS[kink.category];

            return (
              <StealthCard
                key={kink.id}
                tone={isActive ? "card" : "deep"}
                padding="md"
                radius="lg"
                className={`flex flex-col justify-between gap-3 transition-opacity ${
                  isActive ? "" : "opacity-65 hover:opacity-100"
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-lg w-9 h-9 rounded-xl satin-well-input flex items-center justify-center shrink-0">
                        {kink.emoji}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h4 className="font-bold text-glass-primary text-sm truncate">
                            {kink.name}
                          </h4>
                          {kink.isCustom && (
                            <Badge variant="violet" size="xs">
                              Custom
                            </Badge>
                          )}
                        </div>
                        <div className="mt-1">
                          <Badge variant={catMeta?.variant || "neutral"} size="xs">
                            {catMeta?.label || kink.category}
                          </Badge>
                        </div>
                      </div>
                    </div>

                    <Switch
                      checked={isActive}
                      onChange={() => handleToggleStatus(kink.id, kink.name)}
                      aria-label={isActive ? `Desactivar ${kink.name}` : `Activar ${kink.name}`}
                    />
                  </div>

                  <p className="text-xs text-glass-secondary line-clamp-2 leading-relaxed m3e-text-pretty">
                    {kink.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2.5 border-t border-glass-rim text-xs text-glass-muted">
                  <span className="flex items-center gap-1.5">
                    {isActive ? (
                      <span className="text-[var(--vessel-sage-ink)] font-semibold flex items-center gap-1">
                        <Eye className="w-3.5 h-3.5" /> Activo en app
                      </span>
                    ) : (
                      <span className="text-glass-muted flex items-center gap-1">
                        <EyeOff className="w-3.5 h-3.5" /> Pausado
                      </span>
                    )}
                  </span>

                  {kink.isCustom && (
                    <BrutalistButton
                      variant="ghost"
                      size="compact-icon"
                      onClick={() => setKinkToDelete({ id: kink.id, name: kink.name })}
                      className="text-glass-muted hover:text-bloodNeon"
                      title={`Eliminar ${kink.name}`}
                      aria-label={`Eliminar ${kink.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </BrutalistButton>
                  )}
                </div>
              </StealthCard>
            );
          })}
        </div>
      )}

      {/* Modal Crear Morbo */}
      <BrutalistModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Agregar morbo o fetiche"
        icon={<Plus className="w-4 h-4 text-[var(--vessel-accent-ink)]" />}
        maxWidth="md"
      >
        <form onSubmit={handleCreateKink} className="space-y-4 font-sans">
          <Input
            label="Nombre *"
            type="text"
            required
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Ej: Cuero, Jockstrap, Masajes..."
          />

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Símbolo / Etiqueta corta"
              type="text"
              value={newEmoji}
              onChange={(e) => setNewEmoji(e.target.value)}
              placeholder="•"
              className="text-center"
            />

            <LiquidGlassDropdown
              value={newCategory}
              onChange={(val) => setNewCategory(val as KinkItemDefinition["category"])}
              options={Object.entries(CATEGORY_LABELS).map(([k, meta]) => ({
                value: k,
                label: meta.label,
              }))}
              size="md"
              variant="well"
              label="Categoría"
            />
          </div>

          <Textarea
            label="Descripción corta"
            autoGrow
            rows={2}
            value={newDescription}
            onChange={(e) => setNewDescription(e.target.value)}
            placeholder="Breve explicación visible para los usuarios..."
          />

          <div className="p-3 rounded-xl satin-well-input">
            <Checkbox
              checked={newIsActive}
              onChange={setNewIsActive}
              label="Activar de inmediato en la app"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-glass-rim">
            <BrutalistButton
              type="button"
              variant="ghost"
              onClick={() => setIsCreateModalOpen(false)}
            >
              Cancelar
            </BrutalistButton>
            <BrutalistButton type="submit" variant="primary">
              Guardar y publicar
            </BrutalistButton>
          </div>
        </form>
      </BrutalistModal>

      {/* Confirmación de eliminación */}
      <ConfirmDialog
        isOpen={Boolean(kinkToDelete)}
        onClose={() => setKinkToDelete(null)}
        onConfirm={confirmDeleteKink}
        tone="danger"
        title="Eliminar etiqueta personalizada"
        description={
          kinkToDelete
            ? `¿Seguro que querés eliminar definitivamente '${kinkToDelete.name}' del catálogo?`
            : ""
        }
        confirmLabel="Eliminar"
        cancelLabel="Cancelar"
      />

      {/* Confirmación de reseteo */}
      <ConfirmDialog
        isOpen={isResetConfirmOpen}
        onClose={() => setIsResetConfirmOpen(false)}
        onConfirm={confirmResetDefaults}
        tone="primary"
        title="Restablecer catálogo predeterminado"
        description="Se restaurará el catálogo base de VESSEL reemplazando los cambios personalizados."
        confirmLabel="Restablecer"
        cancelLabel="Cancelar"
      />
    </div>
  );
};
