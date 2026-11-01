"use client";

import React, { useState } from "react";
import {
  Plus,
  Users,
  Clock,
  MapPin,
  Check,
  X,
  Moon,
  Building2,
  Ticket,
  Shield,
  Zap,
} from "lucide-react";
import { useNocheViva } from "@/context/domains/NocheVivaContext";
import { useAuth } from "@/context/domains/AuthContext";
import { SpontaneousPlanType } from "@/types/vessel";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  StealthButton,
  StealthBadge,
  StealthCard,
  StealthChoiceChip,
  GlassEffectContainer,
  LiquidMorphTransition,
} from "@/components/ui";

export const UserPlansFeed: React.FC = () => {
  const {
    userPlans,
    selectedZoneFilter,
    setSelectedZoneFilter,
    openPlanCreator,
    requestJoinPlan,
    respondToJoinRequest,
    isOrganizerEventsEnabled,
  } = useNocheViva();

  const { currentUserUid } = useAuth();
  const currentUserId = currentUserUid || "my_profile_user";

  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  const planTypeLabels: Record<SpontaneousPlanType, string> = {
    previa: "Previa",
    boliche: "Boliche",
    after: "After",
    cruising: "Cruising",
    chill: "Chill",
    sport: "Deporte",
  };

  const filteredPlans = userPlans.filter((plan) => {
    if (!isOrganizerEventsEnabled && plan.isOrganizerEvent) return false;
    if (categoryFilter !== "all" && plan.type !== categoryFilter) return false;
    if (selectedZoneFilter && plan.zoneNeighborhood !== selectedZoneFilter) return false;
    return true;
  });

  const categories = [
    { id: "all", label: "Todos" },
    { id: "previa", label: "Previas 🍸" },
    ...(isOrganizerEventsEnabled
      ? [{ id: "boliche", label: "Boliches & Fiestas 🪩" }]
      : []),
    { id: "cruising", label: "Cruising 🌑" },
    { id: "after", label: "Afters 🌙" },
    { id: "chill", label: "Chill 🛋️" },
  ];

  const formatTimeLeft = (expiresAt: number): string => {
    const diffMs = expiresAt - Date.now();
    if (diffMs <= 0) return "Expirado";
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    if (hours > 0) return `${hours}h ${mins}m`;
    return `${mins}m`;
  };

  return (
    <div data-testid="user-plans-feed" className="space-y-4">
      {/* Actions & Category Filters Bar */}
      <GlassEffectContainer namespace="nightlife-plan-filters" spacing={8} morphMode="layout" className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-transparent p-0">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
          {categories.map((cat) => (
            <LiquidMorphTransition key={cat.id} morphId={`plan-cat-${cat.id}`}>
              <StealthChoiceChip
                selected={categoryFilter === cat.id}
                size="sm"
                variant="violet"
                activeStyle="tinted"
                soundEffect="none"
                onClick={() => {
                  audioEngine.playSubBass(50, 0.1);
                  setCategoryFilter(cat.id);
                }}
                label={cat.label}
                className="shrink-0"
              />
            </LiquidMorphTransition>
          ))}
        </div>

        <LiquidMorphTransition morphId="publish-plan-btn">
          <StealthButton
            type="button"
            variant="primary"
            size="sm"
            onClick={openPlanCreator}
            className="shrink-0"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
            <span>Publicar Plan</span>
          </StealthButton>
        </LiquidMorphTransition>
      </GlassEffectContainer>

      {/* Active Zone Filter Chip */}
      {selectedZoneFilter && (
        <StealthCard
          tone="violet"
          padding="sm"
          radius="md"
          elevated={false}
          className="flex items-center gap-2 text-xs font-sans text-electricViolet-glow"
        >
          <span>Filtrando por barrio:</span>
          <span className="font-bold text-glass-primary inline-flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-electricViolet-glow" aria-hidden="true" />
            <span>{selectedZoneFilter}</span>
          </span>
          <StealthButton
            type="button"
            variant="ghost"
            size="compact-icon"
            onClick={() => setSelectedZoneFilter(null)}
            aria-label="Quitar filtro de barrio"
            title="Quitar filtro de barrio"
            className="ml-auto"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </StealthButton>
        </StealthCard>
      )}

      {/* Plans Feed */}
      {filteredPlans.length === 0 ? (
        <StealthCard
          tone="deep"
          padding="lg"
          radius="lg"
          elevated={false}
          className="text-center space-y-2"
        >
          <Moon className="w-8 h-8 text-neutral-500 mx-auto" aria-hidden="true" />
          <h4 className="font-sans text-sm font-bold text-glass-primary tracking-[-0.01em]">
            No hay planes activos en este filtro
          </h4>
          <p className="text-xs font-sans text-glass-secondary max-w-sm mx-auto">
            Sé el primero en armar una previa, salida o punto de encuentro en la ciudad.
          </p>
        </StealthCard>
      ) : (
        <div className="space-y-3">
          {filteredPlans.map((plan) => {
            const isCreator = plan.creatorUserId === currentUserId;
            const isJoined = plan.joinedUserIds.includes(currentUserId);
            const hasRequested = plan.pendingRequestUserIds.includes(currentUserId);
            const isFull = plan.status === "full" || plan.joinedUserIds.length >= plan.capacity;
            const typeLabel = planTypeLabels[plan.type] || plan.type;

            return (
              <StealthCard
                key={plan.id}
                tone={plan.isOrganizerEvent ? "amber" : "card"}
                padding="md"
                radius="lg"
                className="space-y-3"
              >
                {/* Plan Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <StealthBadge variant="violet" size="xs">
                        {typeLabel}
                      </StealthBadge>
                      {plan.isOrganizerEvent && (
                        <StealthBadge
                          variant="amber"
                          size="xs"
                          icon={<Building2 className="w-3 hand-3" />}
                        >
                          {plan.organizerBadge || "ORGANIZADOR VERIFICADO 🪩"}
                        </StealthBadge>
                      )}
                      {plan.ticketPrice && (
                        <StealthBadge variant="gold" size="xs">
                          🎟️ {plan.ticketPrice}
                        </StealthBadge>
                      )}
                      <span className="text-xs font-sans text-glass-secondary inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-glass-secondary" aria-hidden="true" />
                        <span>{plan.zoneNeighborhood}</span>
                      </span>
                    </div>

                    <h4 className="font-sans text-sm font-bold text-glass-primary leading-tight tracking-[-0.01em]">
                      {plan.title}
                    </h4>
                  </div>

                  <StealthBadge
                    variant="neutral"
                    size="xs"
                    mono
                    icon={<Clock className="w-3 h-3 text-neutral-400" />}
                    className="shrink-0 satin-well-input"
                  >
                    {formatTimeLeft(plan.expiresAt)}
                  </StealthBadge>
                </div>

                {/* Description */}
                <p className="text-xs text-glass-secondary font-sans leading-relaxed">
                  {plan.description}
                </p>

                {/* Venue Address for Organizer Events */}
                {plan.venueAddress && (
                  <div className="text-xs font-sans text-glass-secondary flex items-center gap-1.5 satin-well-input px-3 py-2 rounded-[14px]">
                    <MapPin className="w-3.5 h-3.5 text-electricViolet-glow shrink-0" aria-hidden="true" />
                    <span>
                      Local físico: <strong className="text-glass-primary font-semibold">{plan.venueAddress}</strong>
                    </span>
                  </div>
                )}

                {/* Plan Footer */}
                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="flex items-center gap-3 text-xs font-sans">
                    <div className="flex items-center gap-2">
                      <img
                        src={plan.creatorAvatarUrl}
                        alt={plan.creatorCodename}
                        className="w-6 h-6 rounded-full object-cover border-0 bg-glass-card"
                      />
                      <span className="text-glass-primary font-semibold text-xs">
                        {plan.creatorCodename}
                      </span>
                    </div>

                    <span className="text-glass-muted">•</span>

                    <span className="text-glass-secondary text-xs flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        <span className="font-mono font-semibold text-glass-primary">
                          {plan.joinedUserIds.length}/{plan.capacity}
                        </span>{" "}
                        cupos
                      </span>
                    </span>
                  </div>

                  {/* Participation Actions */}
                  <div>
                    {plan.isOrganizerEvent ? (
                      <a
                        href={plan.ticketUrl || "#"}
                        target={plan.ticketUrl ? "_blank" : undefined}
                        rel="noopener noreferrer"
                        className="w-full sm:w-auto px-4 py-2.5 min-h-[44px] rounded-[14px] bg-amber-500/20 hover:bg-amber-500/30 border-0 text-champagneGold font-sans text-xs font-semibold transition-all shadow-[0_8px_24px_rgba(0,0,0,0.45)] flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                      >
                        <Ticket className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Conseguir Entrada 🎟️</span>
                      </a>
                    ) : isCreator ? (
                      <StealthBadge variant="neutral" size="default">
                        Tu Plan • Sos anfitrión
                      </StealthBadge>
                    ) : isJoined ? (
                      <StealthBadge
                        variant="emerald"
                        size="default"
                        icon={<Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                      >
                        Confirmado en el Plan
                      </StealthBadge>
                    ) : hasRequested ? (
                      <StealthBadge
                        variant="amber"
                        size="default"
                        icon={<Clock className="w-3.5 h-3.5" />}
                      >
                        Solicitud Pendiente
                      </StealthBadge>
                    ) : isFull ? (
                      <StealthBadge variant="neutral" size="default">
                        Cupo Completo
                      </StealthBadge>
                    ) : (
                      <StealthButton
                        type="button"
                        variant="secondary"
                        size="default"
                        soundEffect="none"
                        onClick={() => requestJoinPlan(plan.id)}
                        className="w-full sm:w-auto !bg-electricViolet/20 hover:!bg-electricViolet/30 !text-electricViolet-glow"
                      >
                        <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Pedir Lugar</span>
                      </StealthButton>
                    )}
                  </div>
                </div>

                {/* Commercial Event Legal Notice */}
                {plan.isOrganizerEvent && (
                  <div className="text-[11px] font-sans text-glass-muted satin-well-input rounded-[10px] px-2.5 py-1.5 flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-glass-muted shrink-0" aria-hidden="true" />
                    <span>Tablón informativo. Admisión y evento sujetos a Ley 24.240 y Ley 26.370.</span>
                  </div>
                )}

                {/* Pending Requests Panel for Host */}
                {isCreator && plan.pendingRequestUserIds.length > 0 && (
                  <StealthCard
                    tone="violet"
                    padding="sm"
                    radius="md"
                    elevated={false}
                    className="space-y-2"
                  >
                    <span className="font-sans text-xs font-bold text-electricViolet-glow block tracking-[-0.01em]">
                      Solicitudes pendientes (<span className="font-mono">{plan.pendingRequestUserIds.length}</span>)
                    </span>
                    <div className="space-y-1.5">
                      {plan.pendingRequestUserIds.map((applicantId) => (
                        <div
                          key={applicantId}
                          className="flex items-center justify-between gap-2 p-2 rounded-[12px] satin-well-input border-0"
                        >
                          <span className="font-sans text-xs text-glass-primary">
                            Usuario: <span className="font-mono">{applicantId.slice(0, 10)}</span>
                          </span>
                          <div className="flex items-center gap-1.5">
                            <StealthButton
                              type="button"
                              variant="mint"
                              size="compact"
                              soundEffect="none"
                              onClick={() =>
                                respondToJoinRequest(plan.id, applicantId, "accept")
                              }
                            >
                              Aceptar
                            </StealthButton>
                            <StealthButton
                              type="button"
                              variant="secondary"
                              size="compact"
                              soundEffect="none"
                              onClick={() =>
                                respondToJoinRequest(plan.id, applicantId, "decline")
                              }
                            >
                              Rechazar
                            </StealthButton>
                          </div>
                        </div>
                      ))}
                    </div>
                  </StealthCard>
                )}
              </StealthCard>
            );
          })}
        </div>
      )}
    </div>
  );
};
