"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Calendar,
  ExternalLink,
  Eye,
  Image as ImageIcon,
  Megaphone,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  Upload,
} from "lucide-react";
import {
  AdminPageHeader,
  Badge,
  BrutalistButton,
  BrutalistModal,
  ConfirmDialog,
  EmptyState,
  Input,
  KpiStatCard,
  LiquidGlassDropdown,
  ResponsiveImage,
  StealthCard,
  Switch,
  Textarea,
  useToast,
} from "@/components/ui";
import { CommunityAnnouncementBanner } from "@/components/announcements/CommunityAnnouncementBanner";
import {
  ANNOUNCEMENT_IMAGE_PRESETS,
  deleteCommunityAnnouncement,
  isAnnouncementVisibleNow,
  republishCommunityAnnouncement,
  sanitizeAnnouncementUrl,
  subscribeToCommunityAnnouncements,
  toggleCommunityAnnouncement,
  upsertCommunityAnnouncement,
} from "@/lib/announcements/communityAnnouncementService";
import { getLocalTodayIso } from "@/lib/calendar/dateLocale";
import type {
  AnnouncementCategory,
  AnnouncementPlacement,
  AnnouncementTone,
  CommunityAnnouncement,
  StaffMember,
} from "@/types/admin";

interface AnnouncementsManagementTabProps {
  currentStaff: StaffMember;
}

interface AnnouncementDraft {
  id?: string;
  title: string;
  bulletsText: string;
  ctaLabel: string;
  ctaUrl: string;
  imageUrl: string;
  imageAlt: string;
  category: AnnouncementCategory;
  tone: AnnouncementTone;
  placement: AnnouncementPlacement;
  isActive: boolean;
  priority: number;
  startsAt: string;
  endsAt: string;
}

const EMPTY_DRAFT: AnnouncementDraft = {
  title: "",
  bulletsText: "",
  ctaLabel: "Más información",
  ctaUrl: "",
  imageUrl: ANNOUNCEMENT_IMAGE_PRESETS[0]?.url || "",
  imageAlt: ANNOUNCEMENT_IMAGE_PRESETS[0]?.alt || "",
  category: "health",
  tone: "terracotta",
  placement: "radar_and_safety",
  isActive: true,
  priority: 80,
  startsAt: "",
  endsAt: "",
};

const CATEGORY_OPTIONS: Array<{ value: AnnouncementCategory; label: string }> = [
  { value: "health", label: "Salud y cuidado" },
  { value: "community", label: "Comunidad" },
  { value: "pride", label: "Orgullo y fecha clave" },
  { value: "safety", label: "Seguridad" },
  { value: "beta", label: "Beta VESSEL" },
];

const TONE_OPTIONS: Array<{ value: AnnouncementTone; label: string }> = [
  { value: "terracotta", label: "Terracota (VESSEL)" },
  { value: "emerald", label: "Esmeralda (Salud)" },
  { value: "violet", label: "Violeta (Comunidad)" },
  { value: "amber", label: "Ámbar (Aviso)" },
];

const PLACEMENT_OPTIONS: Array<{ value: AnnouncementPlacement; label: string }> = [
  { value: "radar_and_safety", label: "Radar + Salud y Seguridad" },
  { value: "radar", label: "Solo Radar principal" },
];

async function compressAnnouncementImage(file: File): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Error leyendo la imagen"));
    reader.readAsDataURL(file);
  });

  if (typeof document === "undefined") return dataUrl;

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Imagen inválida"));
      el.src = dataUrl;
    });

    const maxWidth = 720;
    const scale = img.width > maxWidth ? maxWidth / img.width : 1;
    const targetW = Math.max(1, Math.round(img.width * scale));
    const targetH = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return dataUrl;

    ctx.drawImage(img, 0, 0, targetW, targetH);
    const compressed = canvas.toDataURL("image/jpeg", 0.82);
    return compressed || dataUrl;
  } catch {
    return dataUrl;
  }
}

export const AnnouncementsManagementTab: React.FC<
  AnnouncementsManagementTabProps
> = ({ currentStaff }) => {
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [announcements, setAnnouncements] = useState<CommunityAnnouncement[]>(
    []
  );
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [draft, setDraft] = useState<AnnouncementDraft>(EMPTY_DRAFT);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [announcementToDelete, setAnnouncementToDelete] =
    useState<CommunityAnnouncement | null>(null);

  useEffect(() => {
    const unsub = subscribeToCommunityAnnouncements((items) => {
      setAnnouncements(items);
    });
    return () => unsub();
  }, []);

  const todayIso = getLocalTodayIso();

  const stats = useMemo(() => {
    let activeNow = 0;
    let scheduled = 0;
    for (const item of announcements) {
      if (isAnnouncementVisibleNow(item, todayIso)) {
        activeNow++;
      } else if (item.isActive && item.startsAt && item.startsAt > todayIso) {
        scheduled++;
      }
    }
    return {
      total: announcements.length,
      activeNow,
      scheduled,
      pausedOrEnded: Math.max(0, announcements.length - activeNow - scheduled),
    };
  }, [announcements, todayIso]);

  const previewAnnouncement = useMemo<CommunityAnnouncement>(
    () => ({
      id: draft.id || "preview-announcement",
      title: draft.title.trim() || "Título del anuncio comunitario",
      bullets: draft.bulletsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      ctaLabel: draft.ctaLabel.trim() || undefined,
      ctaUrl: sanitizeAnnouncementUrl(draft.ctaUrl),
      imageUrl: draft.imageUrl.trim() || undefined,
      imageAlt: draft.imageAlt.trim() || draft.title.trim(),
      category: draft.category,
      tone: draft.tone,
      placement: draft.placement,
      isActive: draft.isActive,
      priority: draft.priority,
      startsAt: draft.startsAt || undefined,
      endsAt: draft.endsAt || undefined,
      revision: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }),
    [draft]
  );

  const openCreateModal = () => {
    setDraft(EMPTY_DRAFT);
    setFormError(null);
    setIsEditorOpen(true);
  };

  const openEditModal = (item: CommunityAnnouncement) => {
    setDraft({
      id: item.id,
      title: item.title,
      bulletsText: item.bullets.join("\n"),
      ctaLabel: item.ctaLabel || "Más información",
      ctaUrl: item.ctaUrl || "",
      imageUrl: item.imageUrl || "",
      imageAlt: item.imageAlt || "",
      category: item.category,
      tone: item.tone,
      placement: item.placement,
      isActive: item.isActive,
      priority: item.priority,
      startsAt: item.startsAt || "",
      endsAt: item.endsAt || "",
    });
    setFormError(null);
    setIsEditorOpen(true);
  };

  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressAnnouncementImage(file);
      setDraft((prev) => ({
        ...prev,
        imageUrl: compressed,
        imageAlt: prev.imageAlt || prev.title || file.name,
      }));
    } catch {
      setFormError("No pudimos procesar la imagen seleccionada.");
    } finally {
      e.target.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!draft.title.trim()) {
      setFormError("Ingresá un título para el anuncio.");
      return;
    }

    if (draft.ctaUrl.trim() && !sanitizeAnnouncementUrl(draft.ctaUrl)) {
      setFormError(
        "El link debe empezar con https://, http:// o una ruta interna como /safety."
      );
      return;
    }

    setIsSaving(true);
    try {
      const saved = await upsertCommunityAnnouncement(
        {
          id: draft.id,
          title: draft.title,
          bullets: draft.bulletsText.split("\n"),
          ctaLabel: draft.ctaLabel,
          ctaUrl: draft.ctaUrl,
          imageUrl: draft.imageUrl,
          imageAlt: draft.imageAlt,
          category: draft.category,
          tone: draft.tone,
          placement: draft.placement,
          isActive: draft.isActive,
          priority: draft.priority,
          startsAt: draft.startsAt,
          endsAt: draft.endsAt,
        },
        currentStaff
      );

      showToast({
        message: draft.id
          ? `Anuncio "${saved.title}" actualizado.`
          : `Anuncio "${saved.title}" publicado.`,
        tone: "success",
      });
      setIsEditorOpen(false);
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggle = async (item: CommunityAnnouncement) => {
    const nextState = await toggleCommunityAnnouncement(item.id, currentStaff);
    showToast({
      message: `${item.title} ${nextState ? "activado" : "pausado"}.`,
      tone: nextState ? "success" : "info",
    });
  };

  const handleRepublish = async (item: CommunityAnnouncement) => {
    const nextRev = await republishCommunityAnnouncement(item.id, currentStaff);
    showToast({
      message: `"${item.title}" re-mostrado a toda la comunidad (v${nextRev}).`,
      tone: "success",
    });
  };

  const handleConfirmDelete = async () => {
    if (!announcementToDelete) return;
    await deleteCommunityAnnouncement(announcementToDelete.id, currentStaff);
    showToast({
      message: `Anuncio "${announcementToDelete.title}" eliminado.`,
      tone: "info",
    });
    setAnnouncementToDelete(null);
  };

  const resolveStatusMeta = (
    item: CommunityAnnouncement
  ): { label: string; variant: "emerald" | "amber" | "neutral" } => {
    if (!item.isActive) return { label: "Pausado", variant: "neutral" };
    if (item.startsAt && item.startsAt > todayIso) {
      return { label: "Programado", variant: "amber" };
    }
    if (item.endsAt && item.endsAt < todayIso) {
      return { label: "Finalizado", variant: "neutral" };
    }
    return { label: "Activo ahora", variant: "emerald" };
  };

  return (
    <div
      data-testid="admin-announcements-tab"
      className="space-y-6 font-sans"
    >
      <AdminPageHeader
        title="Anuncios y eventos de comunidad"
        subtitle="Comunicados destacados (fechas clave, salud sexual, campañas y enlaces oficiales) visibles en Radar y Salud."
        icon={<Megaphone className="w-5 h-5" />}
        actions={
          <BrutalistButton
            type="button"
            variant="primary"
            size="sm"
            data-testid="admin-new-announcement-btn"
            onClick={openCreateModal}
          >
            <Plus className="w-4 h-4" />
            <span>Nuevo anuncio</span>
          </BrutalistButton>
        }
      />

      {/* Métricas */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KpiStatCard
          title="Activos ahora"
          value={stats.activeNow}
          footerLabel="En vivo"
          footerValue="Visibles en la app"
          icon={<Megaphone className="w-4 h-4" />}
          tone="emerald"
        />
        <KpiStatCard
          title="Programados"
          value={stats.scheduled}
          footerLabel="Calendario"
          footerValue="Con fecha futura"
          icon={<Calendar className="w-4 h-4" />}
          tone="amber"
        />
        <KpiStatCard
          title="Pausados / Total"
          value={`${stats.pausedOrEnded} / ${stats.total}`}
          footerLabel="Historial"
          footerValue="Configuración global"
          icon={<Eye className="w-4 h-4" />}
          tone="violet"
        />
      </div>

      {/* Listado de Anuncios */}
      {announcements.length > 0 ? (
        <div className="space-y-3">
          {announcements.map((item) => {
            const status = resolveStatusMeta(item);
            return (
              <StealthCard
                key={item.id}
                tone="card"
                padding="md"
                radius="xl"
                elevated={false}
                data-testid={`admin-announcement-row-${item.id}`}
                className="flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  {item.imageUrl ? (
                    <div
                      data-cinema-surface="true"
                      className="w-24 h-16 rounded-xl overflow-hidden shrink-0 bg-obsidian-deep"
                    >
                      <ResponsiveImage
                        src={item.imageUrl}
                        alt={item.imageAlt || item.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="w-24 h-16 rounded-xl satin-well-input flex items-center justify-center shrink-0 text-glass-muted">
                      <ImageIcon className="w-5 h-5" />
                    </div>
                  )}

                  <div className="min-w-0 space-y-1.5 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-bold text-glass-primary truncate">
                        {item.title}
                      </h3>
                      <Badge variant={status.variant} size="xs">
                        {status.label}
                      </Badge>
                      <Badge variant="neutral" size="xs">
                        v{item.revision ?? 1}
                      </Badge>
                      <Badge variant="violet" size="xs">
                        {item.placement === "radar_and_safety"
                          ? "Radar + Salud"
                          : "Solo Radar"}
                      </Badge>
                    </div>

                    <p className="text-xs text-glass-secondary line-clamp-2">
                      {item.bullets.map((b) => b.replace(/\*\*/g, "")).join(" · ")}
                    </p>

                    <div className="flex items-center gap-3 flex-wrap text-[11px] text-glass-muted">
                      <span>Prioridad: {item.priority}</span>
                      {(item.startsAt || item.endsAt) && (
                        <span>
                          Vigencia: {item.startsAt || "hoy"} →{" "}
                          {item.endsAt || "sin fin"}
                        </span>
                      )}
                      {item.ctaUrl && (
                        <span className="inline-flex items-center gap-1 text-[var(--vessel-accent-ink)] truncate max-w-xs">
                          <ExternalLink className="w-3 h-3 shrink-0" />
                          {item.ctaUrl}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap shrink-0">
                  <Switch
                    checked={item.isActive}
                    onChange={() => {
                      void handleToggle(item);
                    }}
                    aria-label={`Activar o pausar ${item.title}`}
                  />

                  <BrutalistButton
                    type="button"
                    variant="secondary"
                    size="compact"
                    onClick={() => {
                      void handleRepublish(item);
                    }}
                    title="Volver a mostrar incluso a quienes lo cerraron"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Re-mostrar</span>
                  </BrutalistButton>

                  <BrutalistButton
                    type="button"
                    variant="secondary"
                    size="compact"
                    data-testid={`admin-edit-announcement-${item.id}`}
                    onClick={() => openEditModal(item)}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Editar</span>
                  </BrutalistButton>

                  <BrutalistButton
                    type="button"
                    variant="danger"
                    size="compact-icon"
                    data-testid={`admin-delete-announcement-${item.id}`}
                    aria-label={`Eliminar ${item.title}`}
                    onClick={() => setAnnouncementToDelete(item)}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </BrutalistButton>
                </div>
              </StealthCard>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={<Megaphone className="w-6 h-6" />}
          iconTone="violet"
          title="Todavía no hay anuncios comunitarios"
          description="Creá un comunicado de fecha clave, campaña de salud o aviso comunitario para mostrarlo en Radar."
          actions={
            <BrutalistButton
              type="button"
              variant="primary"
              size="sm"
              onClick={openCreateModal}
            >
              <Plus className="w-4 h-4" />
              <span>Crear primer anuncio</span>
            </BrutalistButton>
          }
        />
      )}

      {/* Modal Editor con Vista Previa en Vivo */}
      <BrutalistModal
        isOpen={isEditorOpen}
        onClose={() => setIsEditorOpen(false)}
        title={draft.id ? "Editar anuncio comunitario" : "Nuevo anuncio comunitario"}
        icon={<Megaphone className="w-4 h-4 text-[var(--vessel-accent-ink)]" />}
        maxWidth="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4 font-sans">
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-glass-secondary block">
              Vista previa en vivo
            </span>
            <CommunityAnnouncementBanner
              placement="radar"
              previewAnnouncement={previewAnnouncement}
            />
          </div>

          <Input
            label="Título del anuncio *"
            type="text"
            required
            value={draft.title}
            onChange={(e) =>
              setDraft((prev) => ({ ...prev, title: e.target.value }))
            }
            placeholder="Ej: Hoy es el Día Mundial del VIH"
            data-testid="announcement-title-input"
          />

          <Textarea
            label="Puntos clave (1 línea por ítem, podés usar **negrita**)"
            rows={4}
            value={draft.bulletsText}
            onChange={(e) =>
              setDraft((prev) => ({ ...prev, bulletsText: e.target.value }))
            }
            placeholder={
              "**I = I:** una persona con VIH en tratamiento y carga indetectable no lo transmite.\nEl **test** es gratis y confidencial."
            }
            data-testid="announcement-bullets-input"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Link opcional (URL externa o ruta /...)"
              type="text"
              value={draft.ctaUrl}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, ctaUrl: e.target.value }))
              }
              placeholder="https://www.argentina.gob.ar/salud/vih-sida"
              data-testid="announcement-url-input"
            />
            <Input
              label="Texto del botón"
              type="text"
              value={draft.ctaLabel}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, ctaLabel: e.target.value }))
              }
              placeholder="Más información"
              data-testid="announcement-cta-label-input"
            />
          </div>

          {/* Imagen ilustrativa */}
          <div className="p-3.5 rounded-2xl satin-well-input space-y-2.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs font-bold text-glass-primary">
                Imagen ilustrativa
              </span>
              <div className="flex items-center gap-1.5 flex-wrap">
                {ANNOUNCEMENT_IMAGE_PRESETS.map((preset) => (
                  <BrutalistButton
                    key={preset.id}
                    type="button"
                    variant={
                      draft.imageUrl === preset.url ? "primary" : "secondary"
                    }
                    size="compact"
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        imageUrl: preset.url,
                        imageAlt: preset.alt || prev.title,
                      }))
                    }
                  >
                    {preset.label}
                  </BrutalistButton>
                ))}
                <BrutalistButton
                  type="button"
                  variant="secondary"
                  size="compact"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Subir imagen</span>
                </BrutalistButton>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageUpload}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="URL de imagen (opcional)"
                type="text"
                value={draft.imageUrl}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, imageUrl: e.target.value }))
                }
                placeholder="/announcements/world-hiv-day.jpg"
              />
              <Input
                label="Texto alternativo (accesibilidad)"
                type="text"
                value={draft.imageAlt}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, imageAlt: e.target.value }))
                }
                placeholder="Descripción breve de la imagen"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <LiquidGlassDropdown
              label="Categoría"
              value={draft.category}
              onChange={(val) =>
                setDraft((prev) => ({
                  ...prev,
                  category: val as AnnouncementCategory,
                }))
              }
              options={CATEGORY_OPTIONS}
              size="md"
              variant="well"
            />
            <LiquidGlassDropdown
              label="Tono visual"
              value={draft.tone}
              onChange={(val) =>
                setDraft((prev) => ({
                  ...prev,
                  tone: val as AnnouncementTone,
                }))
              }
              options={TONE_OPTIONS}
              size="md"
              variant="well"
            />
            <LiquidGlassDropdown
              label="Dónde mostrar"
              value={draft.placement}
              onChange={(val) =>
                setDraft((prev) => ({
                  ...prev,
                  placement: val as AnnouncementPlacement,
                }))
              }
              options={PLACEMENT_OPTIONS}
              size="md"
              variant="well"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              label="Visible desde (opcional)"
              type="date"
              value={draft.startsAt}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, startsAt: e.target.value }))
              }
            />
            <Input
              label="Visible hasta (opcional)"
              type="date"
              value={draft.endsAt}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, endsAt: e.target.value }))
              }
            />
            <Input
              label="Prioridad (mayor = primero)"
              type="number"
              value={String(draft.priority)}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  priority: Number(e.target.value) || 0,
                }))
              }
            />
          </div>

          <div className="p-3 rounded-xl satin-well-input flex items-center justify-between">
            <span className="text-xs font-semibold text-glass-primary">
              Anuncio activo
            </span>
            <Switch
              checked={draft.isActive}
              onChange={(val) =>
                setDraft((prev) => ({ ...prev, isActive: val }))
              }
              aria-label="Anuncio activo"
            />
          </div>

          {formError && (
            <p role="alert" className="text-xs font-semibold text-bloodNeon">
              {formError}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-glass-rim">
            <BrutalistButton
              type="button"
              variant="ghost"
              onClick={() => setIsEditorOpen(false)}
            >
              Cancelar
            </BrutalistButton>
            <BrutalistButton
              type="submit"
              variant="primary"
              disabled={isSaving}
              data-testid="announcement-save-btn"
            >
              {isSaving ? "Guardando..." : "Guardar anuncio"}
            </BrutalistButton>
          </div>
        </form>
      </BrutalistModal>

      <ConfirmDialog
        isOpen={Boolean(announcementToDelete)}
        onClose={() => setAnnouncementToDelete(null)}
        onConfirm={() => {
          void handleConfirmDelete();
        }}
        tone="danger"
        title="Eliminar anuncio comunitario"
        description={
          announcementToDelete
            ? `¿Seguro que querés eliminar "${announcementToDelete.title}"?`
            : ""
        }
        confirmLabel="Eliminar"
        cancelLabel="Cancelar"
      />
    </div>
  );
};
