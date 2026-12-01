"use client";

import React, { useMemo, useState } from "react";
import {
  Check,
  Clock,
  Coffee,
  ExternalLink,
  EyeOff,
  FilterX,
  MapPin,
  Moon,
  PartyPopper,
  Plus,
  Sparkles,
  Ticket,
  Users,
  Wine,
  X,
} from "lucide-react";
import { useAuth, useNocheViva } from "@/context/VesselContext";
import { SpontaneousPlanType, UserSpontaneousPlan } from "@/types/vessel";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  AlertBanner,
  BrutalistButton,
  EmptyState,
  FilterPill,
  HorizontalScrollRail,
  StealthCard,
  TacticalAvatar,
  TacticalBadge,
} from "@/components/ui";

type PlanFilterCategory = "all" | SpontaneousPlanType;

const PLAN_TYPE_META: Record<
  SpontaneousPlanType,
  { label: string; icon: React.ReactNode }
> = {
  previa: { label: "Previa", icon: <Wine className="h-3.5 w-3.5" /> },
  boliche: {
    label: "Boliches & Fiestas",
    icon: <PartyPopper className="h-3.5 w-3.5" />,
  },
  cruising: { label: "Cruising", icon: <EyeOff className="h-3.5 w-3.5" /> },
  after: { label: "After", icon: <Moon className="h-3.5 w-3.5" /> },
  chill: { label: "Chill", icon: <Coffee className="h-3.5 w-3.5" /> },
  sport: { label: "Deporte & aire", icon: <Sparkles className="h-3.5 w-3.5" /> },
};

function formatRemainingTime(expiresAt: number): string {
  const diffMs = Math.max(0, expiresAt - Date.now());
  const totalMins = Math.floor(diffMs / 60000);
  if (totalMins < 60) return `${Math.max(1, totalMins)}m`;
  const hours = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
}

export const UserPlansFeed: React.FC = () => {
  const { currentUserUid } = useAuth();
  const currentUserId = currentUserUid || "my_profile_user";

  const {
    userPlans,
    selectedZoneFilter,
    setSelectedZoneFilter,
    openPlanCreator,
    requestJoinPlan,
    respondToJoinRequest,
    isOrganizerEventsEnabled,
  } = useNocheViva();

  const [selectedCategory, setSelectedCategory] =
    useState<PlanFilterCategory>("all");

  const filterCategories = useMemo(() => {
    const items: Array<{
      id: PlanFilterCategory;
      label: string;
      icon: React.ReactNode;
    }> = [
      { id: "all", label: "Todos", icon: <Sparkles className="h-3.5 w-3.5" /> },
      { id: "previa", label: "Previa", icon: PLAN_TYPE_META.previa.icon },
      ...(isOrganizerEventsEnabled
        ? [
            {
              id: "boliche" as const,
              label: "Boliches & Fiestas",
              icon: PLAN_TYPE_META.boliche.icon,
            },
          ]
        : []),
      { id: "cruising", label: "Cruising", icon: PLAN_TYPE_META.cruising.icon },
      { id: "after", label: "After", icon: PLAN_TYPE_META.after.icon },
      { id: "chill", label: "Chill", icon: PLAN_TYPE_META.chill.icon },
    ];
    return items;
  }, [isOrganizerEventsEnabled]);

  const filteredAndSortedPlans = useMemo(() => {
    const safePlans = Array.isArray(userPlans) ? userPlans : [];
    return safePlans
      .filter((plan) => {
        if (!isOrganizerEventsEnabled && plan.isOrganizerEvent) return false;
        if (selectedCategory !== "all" && plan.type !== selectedCategory) {
          return false;
        }
        if (
          selectedZoneFilter &&
          plan.zoneNeighborhood.toLowerCase() !==
            selectedZoneFilter.toLowerCase()
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        // Open/active plans before full/expired plans
        const aFull = a.status === "full" || a.status === "expired" ? 1 : 0;
        const bFull = b.status === "full" || b.status === "expired" ? 1 : 0;
        if (aFull !== bFull) return aFull - bFull;
        return (b.createdAt ?? 0) - (a.createdAt ?? 0);
      });
  }, [
    userPlans,
    isOrganizerEventsEnabled,
    selectedCategory,
    selectedZoneFilter,
  ]);

  return (
    <div data-testid="user-plans-feed" className="flex flex-col gap-4">
      {/* 1. Primary Action Bar + Category Filters */}
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 flex-col">
            <h2 className="text-sm font-bold text-glass-primary">
              Planes abiertos ahora
            </h2>
            <p className="text-xs text-glass-secondary tabular-nums">
              {filteredAndSortedPlans.length}{" "}
              {filteredAndSortedPlans.length === 1
                ? "plan disponible"
                : "planes disponibles"}
            </p>
          </div>

          <BrutalistButton
            type="button"
            variant="primary"
            size="sm"
            onClick={() => {
              audioEngine.playPulse();
              openPlanCreator();
            }}
            className="min-h-[44px] shrink-0 rounded-full px-4 text-xs font-semibold"
          >
            <Plus className="h-4 w-4" />
            <span>Armar plan</span>
          </BrutalistButton>
        </div>

        <HorizontalScrollRail
          ariaLabel="Filtrar planes por tipo"
          className="items-center gap-1.5 pb-0.5"
        >
          {filterCategories.map((cat) => (
            <FilterPill
              key={cat.id}
              label={cat.label}
              icon={cat.icon}
              active={selectedCategory === cat.id}
              variant="violet"
              size="sm"
              onClick={() => {
                audioEngine.playPulse();
                setSelectedCategory(cat.id);
              }}
            />
          ))}
        </HorizontalScrollRail>

        {selectedZoneFilter && (
          <AlertBanner
            tone="info"
            compact
            icon={<MapPin className="h-4 w-4 text-[var(--vessel-accent-ink)]" />}
            title={`Filtrado por barrio: ${selectedZoneFilter}`}
            actions={
              <BrutalistButton
                type="button"
                variant="glass"
                size="sm"
                onClick={() => setSelectedZoneFilter(null)}
                className="min-h-[36px] rounded-full px-3 text-xs font-semibold"
              >
                <FilterX className="h-3.5 w-3.5" />
                <span>Ver todos</span>
              </BrutalistButton>
            }
          />
        )}
      </div>

      {/* 2. Plans Stream */}
      {filteredAndSortedPlans.length === 0 ? (
        <EmptyState
          icon={<Users className="h-6 w-6" />}
          iconTone="violet"
          title="Todavía no hay planes con este filtro"
          description="Podés limpiar el filtro actual o armar tu propia salida para que personas cercanas pidan lugar."
          actions={
            <div className="flex flex-wrap items-center justify-center gap-2">
              {(selectedZoneFilter || selectedCategory !== "all") && (
                <BrutalistButton
                  type="button"
                  variant="glass"
                  size="sm"
                  onClick={() => {
                    setSelectedZoneFilter(null);
                    setSelectedCategory("all");
                  }}
                  className="min-h-[44px] rounded-full px-4"
                >
                  Limpiar filtros
                </BrutalistButton>
              )}
              <BrutalistButton
                type="button"
                variant="primary"
                size="sm"
                onClick={() => {
                  audioEngine.playPulse();
                  openPlanCreator();
                }}
                className="min-h-[44px] rounded-full px-4"
              >
                <Plus className="h-4 w-4" />
                <span>Armar plan ahora</span>
              </BrutalistButton>
            </div>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {filteredAndSortedPlans.map((plan: UserSpontaneousPlan) => {
            const typeMeta = PLAN_TYPE_META[plan.type] || PLAN_TYPE_META.previa;
            const isCreator = plan.creatorUserId === currentUserId;
            const isJoined = plan.joinedUserIds.includes(currentUserId);
            const isPending = plan.pendingRequestUserIds.includes(currentUserId);
            const isFull =
              plan.status === "full" ||
              plan.joinedUserIds.length >= plan.capacity;

            return (
              <StealthCard
                key={plan.id}
                tone={
                  plan.isOrganizerEvent
                    ? "amber"
                    : isJoined || isCreator
                    ? "violet"
                    : "card"
                }
                padding="md"
                radius="xl"
                className="flex flex-col gap-3"
              >
                {/* Header: Author + Category & Status */}
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <TacticalAvatar
                      src={plan.creatorAvatarUrl}
                      alt={plan.creatorCodename}
                      codename={plan.creatorCodename}
                      size="sm"
                      borderVariant={plan.isOrganizerEvent ? "amber" : "violet"}
                    />
                    <div className="flex min-w-0 flex-col">
                      <span className="truncate text-xs font-bold text-glass-primary">
                        {plan.creatorCodename}
                      </span>
                      <span className="flex items-center gap-1 text-[11px] font-medium text-glass-secondary">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--vessel-accent-ink)]" />
                        <span className="truncate">{plan.zoneNeighborhood}</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
                    {plan.isOrganizerEvent && (
                      <TacticalBadge
                        variant="amber"
                        size="sm"
                        icon={<Sparkles className="h-3 w-3" />}
                      >
                        {plan.organizerBadge || "Organizador verificado"}
                      </TacticalBadge>
                    )}

                    <TacticalBadge
                      variant={plan.isOrganizerEvent ? "amber" : "violet"}
                      size="sm"
                      icon={typeMeta.icon}
                    >
                      {typeMeta.label}
                    </TacticalBadge>
                  </div>
                </div>

                {/* Title & Description */}
                <div className="flex flex-col gap-1">
                  <h3 className="text-base font-bold leading-snug text-glass-primary">
                    {plan.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-glass-secondary">
                    {plan.description}
                  </p>
                </div>

                {/* Metrics row */}
                <div className="flex flex-wrap items-center gap-2 text-xs text-glass-muted tabular-nums">
                  <span className="inline-flex items-center gap-1.5 rounded-full satin-well-input px-2.5 py-1 font-semibold text-glass-primary">
                    <Users className="h-3.5 w-3.5 text-[var(--vessel-sage-ink)]" />
                    {plan.joinedUserIds.length}/{plan.capacity} cupos
                  </span>

                  <span className="inline-flex items-center gap-1.5 rounded-full satin-well-input px-2.5 py-1 font-medium text-glass-secondary">
                    <Clock className="h-3.5 w-3.5 text-[var(--vessel-amber-ink)]" />
                    Expira en {formatRemainingTime(plan.expiresAt)}
                  </span>

                  {plan.ticketPrice && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/12 px-2.5 py-1 font-semibold text-[var(--vessel-amber-ink)]">
                      <Ticket className="h-3.5 w-3.5" />
                      {plan.ticketPrice}
                    </span>
                  )}

                  {plan.venueAddress && (
                    <span className="inline-flex items-center gap-1 text-xs text-glass-secondary">
                      <MapPin className="h-3.5 w-3.5 shrink-0" />
                      <span>{plan.venueAddress}</span>
                    </span>
                  )}
                </div>

                {/* Pending join requests management for plan creator */}
                {isCreator && plan.pendingRequestUserIds.length > 0 && (
                  <div className="flex flex-col gap-2 rounded-2xl satin-well-input p-3">
                    <span className="text-xs font-bold text-[var(--vessel-accent-ink)]">
                      Solicitudes pendientes ({plan.pendingRequestUserIds.length})
                    </span>
                    <div className="flex flex-col gap-2">
                      {plan.pendingRequestUserIds.map((applicantId) => (
                        <div
                          key={applicantId}
                          className="flex items-center justify-between gap-2"
                        >
                          <span className="truncate text-xs font-semibold text-glass-primary">
                            {applicantId}
                          </span>
                          <div className="flex shrink-0 items-center gap-1.5">
                            <BrutalistButton
                              type="button"
                              variant="mint"
                              size="sm"
                              onClick={() =>
                                respondToJoinRequest(plan.id, applicantId, "accept")
                              }
                              className="min-h-[44px] rounded-xl px-3 text-xs font-semibold"
                            >
                              <Check className="h-3.5 w-3.5" />
                              <span>Aceptar</span>
                            </BrutalistButton>
                            <BrutalistButton
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                respondToJoinRequest(plan.id, applicantId, "decline")
                              }
                              aria-label={`Rechazar a ${applicantId}`}
                              className="min-h-[44px] min-w-[44px] rounded-xl px-2.5 text-xs text-[var(--vessel-crimson-ink)]"
                            >
                              <X className="h-3.5 w-3.5" />
                            </BrutalistButton>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Thumb-first actions footer */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {plan.isOrganizerEvent && plan.ticketUrl ? (
                    <BrutalistButton
                      type="button"
                      variant="amber"
                      size="sm"
                      onClick={() => {
                        audioEngine.playPulse();
                        window.open(plan.ticketUrl, "_blank", "noopener,noreferrer");
                      }}
                      className="min-h-[44px] flex-1 rounded-xl text-xs font-semibold"
                    >
                      <Ticket className="h-3.5 w-3.5" />
                      <span>Conseguir Entrada</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </BrutalistButton>
                  ) : isCreator ? (
                    <TacticalBadge variant="violet" size="default">
                      Sos anfitrión de este plan
                    </TacticalBadge>
                  ) : isJoined ? (
                    <TacticalBadge
                      variant="emerald"
                      size="default"
                      icon={<Check className="h-3.5 w-3.5" />}
                    >
                      Ya estás sumado al plan
                    </TacticalBadge>
                  ) : isPending ? (
                    <TacticalBadge
                      variant="amber"
                      size="default"
                      icon={<Clock className="h-3.5 w-3.5" />}
                    >
                      Solicitud enviada · Esperando OK
                    </TacticalBadge>
                  ) : (
                    <BrutalistButton
                      type="button"
                      variant={isFull ? "ghost" : "primary"}
                      size="sm"
                      disabled={isFull}
                      onClick={() => {
                        audioEngine.playPulse();
                        requestJoinPlan(plan.id);
                      }}
                      className="min-h-[44px] flex-1 rounded-xl text-xs font-semibold"
                    >
                      <Users className="h-3.5 w-3.5" />
                      <span>{isFull ? "Cupo completo" : "Pedir lugar"}</span>
                    </BrutalistButton>
                  )}
                </div>
              </StealthCard>
            );
          })}
        </div>
      )}
    </div>
  );
};
