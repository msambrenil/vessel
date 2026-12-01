"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "@/lib/navigation/router";
import {
  AlertTriangle,
  ArrowUpDown,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  EyeOff,
  Flame,
  Flag,
  MapPin,
  Navigation,
  Plane,
  Plus,
  ShieldAlert,
  Sparkles,
  Star,
  ThumbsUp,
  Users,
  Wine,
} from "lucide-react";
import {
  useAuth,
  useLogistics,
} from "@/context/VesselContext";
import {
  HotspotCategory,
  HotspotReportReason,
  NightlifeEvent,
  TacticalHotspot,
} from "@/types/vessel";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  BrutalistButton,
  BrutalistModal,
  BrutalistTextarea,
  DisclosurePanel,
  EmptyState,
  FilterPill,
  HorizontalScrollRail,
  LiquidGlassPopoverMenu,
  StealthCard,
  TacticalBadge,
  TacticalSearchInput,
} from "@/components/ui";

export interface PlacesGridProps {
  /** Optional callback override when user taps Proponer (otherwise routes to /radar/places/new) */
  onProposeOpen?: () => void;
  /** When hosted inside NightlifeView, keeps the filter bar static below the sticky tab bar */
  hideStickyHeader?: boolean;
}

type SortOption = "active" | "distance" | "rating";

const SORT_LABELS: Record<SortOption, string> = {
  active: "Más concurridos",
  distance: "Más cercanos",
  rating: "Mejor puntuados",
};

const CATEGORY_OPTIONS: Array<{
  id: HotspotCategory | "all";
  label: string;
  icon: React.ReactNode;
}> = [
  { id: "all", label: "Todos", icon: <Compass className="h-3.5 w-3.5" /> },
  { id: "darkroom_club", label: "Cuarto Oscuro", icon: <EyeOff className="h-3.5 w-3.5" /> },
  { id: "sauna", label: "Sauna / Club", icon: <Flame className="h-3.5 w-3.5" /> },
  { id: "cruising_area", label: "Cruising", icon: <Navigation className="h-3.5 w-3.5" /> },
  { id: "queer_bar", label: "Bar / Club", icon: <Wine className="h-3.5 w-3.5" /> },
];

const RATING_TAGS: Array<{ id: string; label: string }> = [
  { id: "discretion", label: "Alta discreción" },
  { id: "vibe", label: "Buena onda" },
  { id: "hygiene", label: "Buena higiene" },
  { id: "safety", label: "Entorno seguro" },
  { id: "crowded", label: "Muy concurrido" },
];

const REPORT_REASONS: Array<{ id: HotspotReportReason; label: string }> = [
  { id: "safety_hazard", label: "Riesgo de seguridad / Zona peligrosa" },
  { id: "police_raid", label: "Presencia policial / Control" },
  { id: "closed_permanently", label: "Lugar cerrado o inexistente" },
  { id: "private_property", label: "Propiedad privada / No habilitado" },
  { id: "fake_troll", label: "Información falsa o spam" },
  { id: "other", label: "Otro motivo" },
];

function getCategoryMeta(category: HotspotCategory): {
  label: string;
  icon: React.ReactNode;
} {
  switch (category) {
    case "darkroom_club":
      return { label: "Cuarto Oscuro", icon: <EyeOff className="h-3 w-3" /> };
    case "sauna":
      return { label: "Sauna / Club", icon: <Flame className="h-3 w-3" /> };
    case "cruising_area":
      return { label: "Cruising", icon: <Navigation className="h-3 w-3" /> };
    case "queer_bar":
      return { label: "Bar / Club", icon: <Wine className="h-3 w-3" /> };
    default:
      return { label: "Espacio", icon: <MapPin className="h-3 w-3" /> };
  }
}

export const PlacesGrid: React.FC<PlacesGridProps> = ({
  onProposeOpen,
  hideStickyHeader = false,
}) => {
  const router = useRouter();
  const auth = useAuth();
  const logistics = useLogistics();

  const currentUserUid = auth?.currentUserUid || "anon_user";
  const hotspots = useMemo(
    () => (Array.isArray(logistics?.tacticalHotspots) ? logistics.tacticalHotspots : []),
    [logistics?.tacticalHotspots]
  );
  const events = useMemo(
    () => (Array.isArray(logistics?.nightlifeEvents) ? logistics.nightlifeEvents : []),
    [logistics?.nightlifeEvents]
  );
  const activeCheckin = logistics?.activeCheckin || null;
  const travelMode = logistics?.travelMode;

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<HotspotCategory | "all">("all");
  const [sortBy, setSortBy] = useState<SortOption>("active");
  const [feedbackBanner, setFeedbackBanner] = useState<{
    message: string;
    tone: "emerald" | "amber" | "crimson";
  } | null>(null);

  // Sheet states for Rating and Reporting a hotspot
  const [ratingTarget, setRatingTarget] = useState<TacticalHotspot | null>(null);
  const [ratingScore, setRatingScore] = useState(5);
  const [ratingTags, setRatingTags] = useState<string[]>([]);
  const [isSubmittingRating, setIsSubmittingRating] = useState(false);

  const [reportTarget, setReportTarget] = useState<TacticalHotspot | null>(null);
  const [reportReason, setReportReason] = useState<HotspotReportReason>("safety_hazard");
  const [reportComment, setReportComment] = useState("");
  const [isSubmittingReport, setIsSubmittingReport] = useState(false);

  const showToast = (message: string, tone: "emerald" | "amber" | "crimson" = "emerald") => {
    setFeedbackBanner({ message, tone });
    setTimeout(() => {
      setFeedbackBanner((prev) => (prev?.message === message ? null : prev));
    }, 3500);
  };

  const handleOpenPropose = () => {
    audioEngine.playPulse();
    if (onProposeOpen) {
      onProposeOpen();
      return;
    }
    router.push("/radar/places/new");
  };

  const handleOpenTravel = () => {
    audioEngine.playPulse();
    router.push("/radar/travel");
  };

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return events;
    return events.filter(
      (ev) =>
        ev.name.toLowerCase().includes(q) ||
        ev.venueName.toLowerCase().includes(q) ||
        ev.neighborhood.toLowerCase().includes(q) ||
        ev.genre.toLowerCase().includes(q)
    );
  }, [events, searchQuery]);

  const filteredHotspots = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = hotspots.filter((spot) => {
      if (spot.status === "suspended") return false;
      if (selectedCategory !== "all" && spot.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        spot.name.toLowerCase().includes(q) ||
        spot.address.toLowerCase().includes(q) ||
        spot.description.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === "distance") {
        return (a.computedDistance ?? 9999) - (b.computedDistance ?? 9999);
      }
      if (sortBy === "rating") {
        return (b.rating ?? 0) - (a.rating ?? 0);
      }
      return (b.activeVesselsCount ?? 0) - (a.activeVesselsCount ?? 0);
    });
  }, [hotspots, selectedCategory, searchQuery, sortBy]);

  const handleToggleCheckIn = (spot: TacticalHotspot) => {
    audioEngine.playPulse();
    if (spot.isCheckedIn) {
      logistics?.checkOutHotspot?.(spot.id);
      showToast(`Saliste de ${spot.name}.`, "amber");
    } else {
      logistics?.checkInHotspot?.(spot.id);
      showToast(`Check-in activo en ${spot.name}.`, "emerald");
    }
  };

  const handleConfirmHotspot = async (spot: TacticalHotspot) => {
    audioEngine.playPulse();
    const res = await logistics?.confirmHotspot?.(spot.id);
    if (res?.alreadyConfirmed) {
      showToast("Ya habías confirmado este espacio.", "amber");
    } else if (res?.activated) {
      showToast(`${spot.name} quedó verificado para toda la comunidad.`, "emerald");
    } else if (res?.success) {
      showToast("Confirmación registrada. Faltan pocas validaciones más.", "emerald");
    }
  };

  const handleSubmitRating = async () => {
    if (!ratingTarget || !logistics?.rateHotspot) return;
    setIsSubmittingRating(true);
    const ok = await logistics.rateHotspot(ratingTarget.id, ratingScore, ratingTags);
    setIsSubmittingRating(false);
    if (ok) {
      showToast(`Calificación guardada para ${ratingTarget.name}.`, "emerald");
      setRatingTarget(null);
      setRatingTags([]);
      setRatingScore(5);
    } else {
      showToast("No pudimos guardar tu calificación.", "crimson");
    }
  };

  const handleSubmitReport = async () => {
    if (!reportTarget || !logistics?.reportHotspot) return;
    const trimmed = reportComment.trim();
    if (trimmed.length < 5) {
      showToast("Sumá una breve aclaración para alertar a la comunidad.", "amber");
      return;
    }
    setIsSubmittingReport(true);
    const res = await logistics.reportHotspot(reportTarget.id, reportReason, trimmed);
    setIsSubmittingReport(false);
    if (res.success) {
      showToast(`Alerta enviada sobre ${reportTarget.name}.`, "amber");
      setReportTarget(null);
      setReportComment("");
    } else {
      showToast(res.error || "No pudimos enviar el reporte.", "crimson");
    }
  };

  const filterBarWrapperClass = hideStickyHeader
    ? "flex flex-col gap-2.5"
    : "sticky top-[calc(env(safe-area-inset-top,0px)+0.5rem)] z-20 flex flex-col gap-2.5 liquid-glass-material rounded-3xl p-3 border-0";

  return (
    <div className="flex flex-col gap-5">
      {/* Compact 2-row controls bar */}
      <div className={filterBarWrapperClass}>
        {/* Row 1: Search + Compact Sort Menu + Primary Proponer CTA */}
        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1">
            <TacticalSearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              onClear={() => setSearchQuery("")}
              placeholder="Buscar fiesta, barrio o espacio..."
              ariaLabel="Buscar fiestas y espacios"
              shape="capsule"
            />
          </div>

          <LiquidGlassPopoverMenu
            align="end"
            width={208}
            aria-label="Ordenar espacios"
            renderTrigger={({ ref, toggle, ariaProps }) => (
              <BrutalistButton
                ref={ref}
                type="button"
                variant="glass"
                size="sm"
                onClick={toggle}
                aria-label={`Ordenar: ${SORT_LABELS[sortBy]}`}
                className="min-h-[44px] shrink-0 rounded-full px-3 text-xs font-semibold"
                {...ariaProps}
              >
                <ArrowUpDown className="h-3.5 w-3.5 text-[var(--vessel-accent-ink)]" />
                <span className="hidden sm:inline">{SORT_LABELS[sortBy]}</span>
                <span className="sm:hidden">Ordenar</span>
              </BrutalistButton>
            )}
            sections={[
              {
                id: "sort-options",
                title: "Ordenar lugares por",
                items: (["active", "distance", "rating"] as SortOption[]).map((opt) => ({
                  id: opt,
                  label: SORT_LABELS[opt],
                  active: sortBy === opt,
                  icon:
                    sortBy === opt ? (
                      <Check className="h-4 w-4 text-[var(--vessel-accent-ink)]" />
                    ) : (
                      <ArrowUpDown className="h-3.5 w-3.5 opacity-60" />
                    ),
                  onSelect: () => {
                    audioEngine.playPulse();
                    setSortBy(opt);
                  },
                })),
              },
            ]}
          />

          <BrutalistButton
            type="button"
            variant="primary"
            size="sm"
            onClick={handleOpenPropose}
            className="min-h-[44px] shrink-0 rounded-full px-3.5 text-xs font-semibold"
          >
            <Plus className="h-4 w-4" />
            <span>Proponer</span>
          </BrutalistButton>
        </div>

        {/* Row 2: Travel Mode uniform glass pill + Horizontal category filters */}
        <HorizontalScrollRail ariaLabel="Categorías y modo viajero" className="items-center gap-1.5 pb-0.5">
          <FilterPill
            label={travelMode?.isActive ? travelMode.cityName || "Viajero activo" : "Modo viajero"}
            icon={<Plane className="h-3.5 w-3.5" />}
            active={Boolean(travelMode?.isActive)}
            variant="violet"
            size="sm"
            onClick={handleOpenTravel}
            testId="places-travel-pill"
          />

          {CATEGORY_OPTIONS.map((cat) => (
            <FilterPill
              key={cat.id}
              label={cat.label}
              icon={cat.icon}
              active={selectedCategory === cat.id}
              variant="default"
              size="sm"
              onClick={() => {
                audioEngine.playPulse();
                setSelectedCategory(cat.id);
              }}
            />
          ))}
        </HorizontalScrollRail>
      </div>

      {/* Transient action feedback */}
      {feedbackBanner && (
        <StealthCard
          tone={feedbackBanner.tone}
          padding="sm"
          radius="lg"
          className="flex items-center justify-between gap-2 text-xs font-medium"
        >
          <span>{feedbackBanner.message}</span>
        </StealthCard>
      )}

      {/* Primary Hierarchy 1: Tonight's Parties & Events */}
      {filteredEvents.length > 0 && (
        <section className="flex flex-col gap-3" aria-label="Salidas y fiestas de hoy">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[var(--vessel-crimson-ink)]" />
              <h2 className="text-sm font-bold tracking-tight text-glass-primary">
                Frecuencias de esta noche
              </h2>
            </div>
            <span className="text-xs font-medium text-glass-muted tabular-nums">
              {filteredEvents.length} eventos
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredEvents.map((ev: NightlifeEvent) => {
              const isCheckedInHere = activeCheckin?.eventId === ev.id;
              const isConfirmed =
                Array.isArray(ev.confirmedAttendees) &&
                ev.confirmedAttendees.includes(currentUserUid);

              return (
                <StealthCard
                  key={ev.id}
                  as="article"
                  tone={isCheckedInHere ? "crimson" : "card"}
                  padding="md"
                  radius="xl"
                  className="flex flex-col justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playPulse();
                      router.push(`/nightlife/${ev.id}`);
                    }}
                    className="flex w-full cursor-pointer flex-col gap-2 rounded-2xl text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electricViolet"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {ev.isHotTonight && (
                          <TacticalBadge
                            variant="blood"
                            size="sm"
                            pulse
                            icon={<Flame className="h-3 w-3" />}
                          >
                            Alta demanda
                          </TacticalBadge>
                        )}
                        {ev.hasDarkroom && (
                          <TacticalBadge
                            variant="violet"
                            size="sm"
                            icon={<EyeOff className="h-3 w-3" />}
                          >
                            Cuarto oscuro
                          </TacticalBadge>
                        )}
                      </div>
                      <TacticalBadge
                        variant="neutral"
                        size="sm"
                        icon={<Users className="h-3 w-3" />}
                      >
                        <span className="tabular-nums">{ev.activeAttendeesCount}</span>
                      </TacticalBadge>
                    </div>

                    <div className="flex flex-col gap-1">
                      <h3 className="text-base font-bold leading-snug text-glass-primary">
                        {ev.name}
                      </h3>
                      <p className="text-xs font-semibold text-[var(--vessel-accent-ink)]">
                        {ev.venueName} · {ev.neighborhood}
                      </p>
                      <p className="flex items-center gap-1.5 text-xs font-medium text-[var(--vessel-amber-ink)] tabular-nums">
                        <Calendar className="h-3.5 w-3.5 shrink-0" />
                        <span>
                          {ev.dateLabel} · {ev.timeRange}
                        </span>
                      </p>
                    </div>

                    <p className="line-clamp-2 text-xs leading-relaxed text-glass-secondary">
                      {ev.description}
                    </p>
                  </button>

                  <div className="flex items-center gap-2 pt-1">
                    <BrutalistButton
                      type="button"
                      variant={isCheckedInHere ? "crimson" : isConfirmed ? "mint" : "secondary"}
                      size="sm"
                      onClick={() => {
                        audioEngine.playPulse();
                        if (isCheckedInHere) {
                          logistics?.checkOutOfEvent?.();
                        } else {
                          logistics?.toggleEventRsvp?.(ev.id);
                        }
                      }}
                      className="min-h-[44px] flex-1 gap-1.5 whitespace-nowrap rounded-xl text-xs font-semibold"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        {isCheckedInHere
                          ? "Check-in activo"
                          : isConfirmed
                          ? "Confirmado"
                          : "Voy a ir"}
                      </span>
                    </BrutalistButton>

                    <BrutalistButton
                      type="button"
                      variant="glass"
                      size="sm"
                      onClick={() => router.push(`/nightlife/${ev.id}`)}
                      className="min-h-[44px] shrink-0 gap-1.5 whitespace-nowrap rounded-xl px-3.5 text-xs font-semibold"
                    >
                      Ver detalle
                    </BrutalistButton>
                  </div>
                </StealthCard>
              );
            })}
          </div>
        </section>
      )}

      {/* Primary Hierarchy 2: Verified Tactical Hotspots & Cruising */}
      <section className="flex flex-col gap-3" aria-label="Espacios y puntos tácticos">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-[var(--vessel-accent-ink)]" />
            <h2 className="text-sm font-bold tracking-tight text-glass-primary">
              Radar de espacios tácticos
            </h2>
          </div>
          <span className="text-xs font-medium text-glass-muted tabular-nums">
            {filteredHotspots.length} lugares
          </span>
        </div>

        {filteredHotspots.length === 0 ? (
          <EmptyState
            icon={<Compass className="h-6 w-6" />}
            iconTone="violet"
            title="Sin espacios para este filtro"
            description="No encontramos lugares que coincidan con tu búsqueda o categoría actual. Probá limpiar los filtros o proponer un nuevo punto."
            actions={
              <div className="flex flex-wrap items-center justify-center gap-2">
                <BrutalistButton
                  type="button"
                  variant="glass"
                  size="sm"
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedCategory("all");
                  }}
                  className="min-h-[44px] rounded-full px-4"
                >
                  Limpiar filtros
                </BrutalistButton>
                <BrutalistButton
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={handleOpenPropose}
                  className="min-h-[44px] rounded-full px-4"
                >
                  <Plus className="h-4 w-4" />
                  <span>Proponer espacio</span>
                </BrutalistButton>
              </div>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
            {filteredHotspots.map((spot) => {
              const catMeta = getCategoryMeta(spot.category);
              const isProposed = spot.status === "proposed";
              const isFlagged = spot.status === "flagged";
              const hasConfirmed = spot.confirmedByUserIds?.includes(currentUserUid);

              return (
                <StealthCard
                  key={spot.id}
                  tone={spot.isCheckedIn ? "violet" : isFlagged ? "crimson" : "card"}
                  padding="md"
                  radius="xl"
                  className="flex flex-col gap-3"
                >
                  {/* Top status & metrics badges */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <TacticalBadge variant="violet" size="sm" icon={catMeta.icon}>
                        {catMeta.label}
                      </TacticalBadge>

                      {spot.status === "active" && (
                        <TacticalBadge
                          variant="emerald"
                          size="sm"
                          icon={<CheckCircle2 className="h-3 w-3" />}
                        >
                          Verificado
                        </TacticalBadge>
                      )}
                      {isProposed && (
                        <TacticalBadge
                          variant="amber"
                          size="sm"
                          icon={<Clock className="h-3 w-3" />}
                        >
                          En validación ({spot.confirmationsCount}/3)
                        </TacticalBadge>
                      )}
                      {isFlagged && (
                        <TacticalBadge
                          variant="blood"
                          size="sm"
                          pulse
                          icon={<ShieldAlert className="h-3 w-3" />}
                        >
                          Con alertas
                        </TacticalBadge>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      {typeof spot.computedDistance === "number" && (
                        <TacticalBadge variant="neutral" size="sm">
                          <span className="tabular-nums">
                            {spot.computedDistance < 1000
                              ? `${Math.round(spot.computedDistance)} m`
                              : `${(spot.computedDistance / 1000).toFixed(1)} km`}
                          </span>
                        </TacticalBadge>
                      )}
                      <TacticalBadge
                        variant={spot.activeVesselsCount > 0 ? "emerald" : "neutral"}
                        size="sm"
                        icon={<Users className="h-3 w-3" />}
                      >
                        <span className="tabular-nums">{spot.activeVesselsCount} aquí</span>
                      </TacticalBadge>
                    </div>
                  </div>

                  {/* Title, location, description */}
                  <div className="flex flex-col gap-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base font-bold leading-snug text-glass-primary">
                        {spot.name}
                      </h3>
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-500/12 px-2 py-0.5 text-xs font-semibold text-[var(--vessel-amber-ink)] tabular-nums">
                        <Star className="h-3.5 w-3.5 fill-current" />
                        {spot.rating > 0 ? spot.rating.toFixed(1) : "Nuevo"}
                      </span>
                    </div>

                    <p className="flex items-center gap-1.5 text-xs font-medium text-glass-secondary">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--vessel-accent-ink)]" />
                      <span>{spot.address}</span>
                    </p>

                    {spot.description && (
                      <p className="pt-0.5 text-xs leading-relaxed text-glass-secondary">
                        {spot.description}
                      </p>
                    )}

                    {spot.bestHours && (
                      <p className="flex items-center gap-1.5 pt-0.5 text-xs text-glass-muted tabular-nums">
                        <Clock className="h-3 w-3 shrink-0" />
                        <span>Mejor franja: {spot.bestHours}</span>
                      </p>
                    )}
                  </div>

                  {/* Progressive disclosure for community safety reports (native <details>/<summary>) */}
                  {spot.reports && spot.reports.length > 0 && (
                    <DisclosurePanel
                      tone="danger"
                      icon={<AlertTriangle className="h-3.5 w-3.5" />}
                      summary={`${spot.reports.length} ${
                        spot.reports.length === 1
                          ? "alerta de la comunidad"
                          : "alertas de la comunidad"
                      }`}
                      badge={
                        <span className="text-[11px] font-semibold tabular-nums">Ver detalle</span>
                      }
                    >
                      <div className="flex flex-col gap-2">
                        {spot.reports.slice(0, 4).map((rep) => {
                          const reasonLabel =
                            REPORT_REASONS.find((r) => r.id === rep.reason)?.label ||
                            "Alerta comunitaria";
                          return (
                            <div
                              key={rep.id}
                              className="flex flex-col gap-0.5 rounded-xl satin-well-input p-2.5"
                            >
                              <span className="text-xs font-semibold text-[var(--vessel-crimson-ink)]">
                                {reasonLabel}
                              </span>
                              <p className="text-xs text-glass-secondary">{rep.comment}</p>
                            </div>
                          );
                        })}
                      </div>
                    </DisclosurePanel>
                  )}

                  {/* Thumb-first action bar (>=44px touch targets) */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <BrutalistButton
                      type="button"
                      variant={spot.isCheckedIn ? "crimson" : "primary"}
                      size="sm"
                      onClick={() => handleToggleCheckIn(spot)}
                      className="min-h-[44px] flex-1 rounded-xl text-xs font-semibold"
                    >
                      <MapPin className="h-3.5 w-3.5" />
                      <span>{spot.isCheckedIn ? "Salir de acá" : "Estoy aquí"}</span>
                    </BrutalistButton>

                    {isProposed && !hasConfirmed && (
                      <BrutalistButton
                        type="button"
                        variant="mint"
                        size="sm"
                        onClick={() => handleConfirmHotspot(spot)}
                        className="min-h-[44px] shrink-0 rounded-xl px-3.5 text-xs font-semibold"
                      >
                        <ThumbsUp className="h-3.5 w-3.5" />
                        <span>Confirmar</span>
                      </BrutalistButton>
                    )}

                    <BrutalistButton
                      type="button"
                      variant="glass"
                      size="sm"
                      onClick={() => {
                        setRatingTarget(spot);
                        setRatingScore(5);
                        setRatingTags([]);
                      }}
                      aria-label={`Calificar ${spot.name}`}
                      className="min-h-[44px] shrink-0 rounded-xl px-3 text-xs font-semibold"
                    >
                      <Star className="h-3.5 w-3.5 text-[var(--vessel-amber-ink)]" />
                      <span>Puntuar</span>
                    </BrutalistButton>

                    <BrutalistButton
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setReportTarget(spot);
                        setReportReason("safety_hazard");
                        setReportComment("");
                      }}
                      aria-label={`Reportar novedad en ${spot.name}`}
                      className="min-h-[44px] min-w-[44px] shrink-0 rounded-xl px-2.5 text-xs font-semibold text-[var(--vessel-crimson-ink)]"
                    >
                      <Flag className="h-3.5 w-3.5" />
                    </BrutalistButton>
                  </div>
                </StealthCard>
              );
            })}
          </div>
        )}
      </section>

      {/* Rating tactical dialog */}
      <BrutalistModal
        isOpen={Boolean(ratingTarget)}
        onClose={() => setRatingTarget(null)}
        title={ratingTarget ? `Puntuar ${ratingTarget.name}` : "Puntuar espacio"}
        subtitle="Tu valoración anónima ayuda a mantener la calidad de la red."
        icon={<Star className="h-5 w-5 text-[var(--vessel-amber-ink)]" />}
        maxWidth="md"
        footer={
          <div className="flex w-full items-center gap-2">
            <BrutalistButton
              type="button"
              variant="ghost"
              size="md"
              onClick={() => setRatingTarget(null)}
              className="min-h-[44px] flex-1 rounded-xl"
            >
              Cancelar
            </BrutalistButton>
            <BrutalistButton
              type="button"
              variant="primary"
              size="md"
              disabled={isSubmittingRating}
              isLoading={isSubmittingRating}
              onClick={handleSubmitRating}
              className="min-h-[44px] flex-1 rounded-xl"
            >
              Guardar puntuación
            </BrutalistButton>
          </div>
        }
      >
        <div className="flex flex-col gap-4 py-1">
          <div className="flex items-center justify-center gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <BrutalistButton
                key={star}
                type="button"
                variant={star <= ratingScore ? "amber" : "glass"}
                size="icon"
                aria-label={`${star} estrellas`}
                onClick={() => {
                  audioEngine.playPulse();
                  setRatingScore(star);
                }}
                className="min-h-[44px] min-w-[44px] rounded-full"
              >
                <Star className={`h-5 w-5 ${star <= ratingScore ? "fill-current" : ""}`} />
              </BrutalistButton>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            {RATING_TAGS.map((tag) => {
              const selected = ratingTags.includes(tag.id);
              return (
                <FilterPill
                  key={tag.id}
                  label={tag.label}
                  active={selected}
                  variant="violet"
                  size="sm"
                  onClick={() => {
                    audioEngine.playPulse();
                    setRatingTags((prev) =>
                      prev.includes(tag.id)
                        ? prev.filter((item) => item !== tag.id)
                        : [...prev, tag.id]
                    );
                  }}
                />
              );
            })}
          </div>
        </div>
      </BrutalistModal>

      {/* Safety report tactical dialog */}
      <BrutalistModal
        isOpen={Boolean(reportTarget)}
        onClose={() => setReportTarget(null)}
        title={reportTarget ? `Alertar sobre ${reportTarget.name}` : "Alertar novedad"}
        subtitle="Informá cierres, controles o situaciones de riesgo para cuidar a la comunidad."
        icon={<AlertTriangle className="h-5 w-5 text-[var(--vessel-crimson-ink)]" />}
        maxWidth="md"
        footer={
          <div className="flex w-full items-center gap-2">
            <BrutalistButton
              type="button"
              variant="ghost"
              size="md"
              onClick={() => setReportTarget(null)}
              className="min-h-[44px] flex-1 rounded-xl"
            >
              Cancelar
            </BrutalistButton>
            <BrutalistButton
              type="button"
              variant="crimson"
              size="md"
              disabled={isSubmittingReport}
              isLoading={isSubmittingReport}
              onClick={handleSubmitReport}
              className="min-h-[44px] flex-1 rounded-xl"
            >
              Enviar alerta
            </BrutalistButton>
          </div>
        }
      >
        <div className="flex flex-col gap-3 py-1">
          <div className="flex flex-wrap gap-2">
            {REPORT_REASONS.map((reason) => (
              <FilterPill
                key={reason.id}
                label={reason.label}
                active={reportReason === reason.id}
                variant="blood"
                size="sm"
                onClick={() => {
                  audioEngine.playPulse();
                  setReportReason(reason.id);
                }}
              />
            ))}
          </div>

          <BrutalistTextarea
            value={reportComment}
            onChange={(e) => setReportComment(e.target.value)}
            placeholder="Contanos brevemente qué pasó en este espacio..."
            rows={3}
            maxLength={240}
          />
        </div>
      </BrutalistModal>
    </div>
  );
};
