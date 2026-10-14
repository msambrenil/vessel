"use client";

import React, { useState } from "react";
import {
  Plus,
  Users,
  Clock,
  MapPin,
  Check,
  X,
  Sparkles,
  Flame,
  Moon,
  Wine,
  Compass,
  Building2,
  Ticket,
  Shield,
} from "lucide-react";
import { useNocheViva } from "@/context/domains/NocheVivaContext";
import { useAuth } from "@/context/domains/AuthContext";
import { useSettings } from "@/context/domains/SettingsContext";
import { SpontaneousPlanType, UserSpontaneousPlan } from "@/types/vessel";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";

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
  const { language } = useSettings();
  const currentUserId = currentUserUid || "my_profile_user";

  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  const planTypeIcons: Record<SpontaneousPlanType, { icon: string; label: string }> = {
    previa: { icon: "🍸", label: "Previa" },
    boliche: { icon: "⚡", label: "Boliche" },
    after: { icon: "🌙", label: "After" },
    cruising: { icon: "🌑", label: "Cruising" },
    chill: { icon: "🛋️", label: "Chill" },
    sport: { icon: "⚽", label: "Deporte" },
  };

  const filteredPlans = userPlans.filter((plan) => {
    // Si los eventos comerciales están deshabilitados por el admin, excluir eventos de organizadores B2B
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
      {/* Barra de Acciones y Filtros */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Filtros de Categoría */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                audioEngine.playSubBass(50, 0.1);
                setCategoryFilter(cat.id);
              }}
              className={`px-3 py-1.5 rounded-xl border text-[11px] font-mono whitespace-nowrap transition-all cursor-pointer ${
                categoryFilter === cat.id
                  ? "bg-electricViolet/20 border-electricViolet text-electricViolet-glow font-bold shadow-sm"
                  : "bg-neutral-900 border-white/10 text-neutral-400 hover:text-white"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Botón Publicar Plan Táctico */}
        <button
          type="button"
          onClick={openPlanCreator}
          className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-electricViolet to-electricViolet/80 text-white font-mono font-bold text-xs flex items-center justify-center gap-1.5 shadow-[0_0_20px_rgba(139,92,246,0.35)] hover:opacity-95 transition-all shrink-0 cursor-pointer active:scale-95"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>Publicar Plan</span>
        </button>
      </div>

      {/* Chip de Filtro de Zona si está activo */}
      {selectedZoneFilter && (
        <div className="flex items-center gap-2 p-2 rounded-xl bg-electricViolet/15 border border-electricViolet/30 text-xs font-mono text-electricViolet-glow">
          <span>Filtrando por barrio:</span>
          <span className="font-bold text-white font-mono">📍 {selectedZoneFilter}</span>
          <button
            onClick={() => setSelectedZoneFilter(null)}
            className="ml-auto text-neutral-400 hover:text-white p-1 rounded-lg"
            title="Quitar filtro de barrio"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Lista de Tarjetas de Planes */}
      {filteredPlans.length === 0 ? (
        <div className="p-8 text-center rounded-2xl border border-white/10 bg-black/40 space-y-2">
          <Moon className="w-8 h-8 text-neutral-500 mx-auto" />
          <h4 className="font-mono text-sm font-bold text-neutral-300">
            No hay planes activos en este filtro
          </h4>
          <p className="text-xs text-neutral-500 max-w-sm mx-auto">
            Sé el primero en armar una previa, salida o punto de encuentro en la ciudad.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredPlans.map((plan) => {
            const isCreator = plan.creatorUserId === currentUserId;
            const isJoined = plan.joinedUserIds.includes(currentUserId);
            const hasRequested = plan.pendingRequestUserIds.includes(currentUserId);
            const isFull = plan.status === "full" || plan.joinedUserIds.length >= plan.capacity;
            const typeConfig = planTypeIcons[plan.type] || { icon: "⚡", label: plan.type };

            return (
              <div
                key={plan.id}
                className={`p-4 rounded-2xl border transition-all space-y-3 ${
                  plan.isOrganizerEvent
                    ? "border-champagneGold/40 bg-gradient-to-b from-champagneGold/10 to-obsidian-surface shadow-[0_0_20px_rgba(245,158,11,0.15)]"
                    : "border-white/10 bg-obsidian-surface hover:border-white/20"
                }`}
              >
                {/* Cabecera del Plan */}
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 rounded-lg bg-electricViolet/20 border border-electricViolet/40 text-[10px] font-mono font-bold text-electricViolet-glow">
                        {typeConfig.icon} {typeConfig.label.toUpperCase()}
                      </span>
                      {plan.isOrganizerEvent && (
                        <span className="px-2 py-0.5 rounded-lg bg-champagneGold/20 border border-champagneGold/40 text-[10px] font-mono font-bold text-champagneGold flex items-center gap-1 shadow-sm">
                          <Building2 className="w-3 h-3 text-champagneGold" />
                          <span>{plan.organizerBadge || "ORGANIZADOR VERIFICADO 🪩"}</span>
                        </span>
                      )}
                      {plan.ticketPrice && (
                        <span className="px-2 py-0.5 rounded-lg bg-amber-500/20 border border-amber-500/40 text-[10px] font-mono font-bold text-amber-300">
                          🎟️ {plan.ticketPrice}
                        </span>
                      )}
                      <span className="text-[10px] font-mono text-neutral-400 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-neutral-500" />
                        <span>{plan.zoneNeighborhood}</span>
                      </span>
                    </div>

                    <h4 className="font-mono text-sm font-bold text-white leading-tight">
                      {plan.title}
                    </h4>
                  </div>

                  <span className="text-[10px] font-mono text-neutral-400 shrink-0 flex items-center gap-1 bg-black/40 px-2 py-1 rounded-lg border border-white/5">
                    <Clock className="w-3 h-3 text-neutral-500" />
                    <span>{formatTimeLeft(plan.expiresAt)}</span>
                  </span>
                </div>

                {/* Descripción */}
                <p className="text-xs text-neutral-300 font-sans leading-relaxed">
                  {plan.description}
                </p>

                {/* Dirección de Local para eventos comerciales */}
                {plan.venueAddress && (
                  <div className="text-[11px] font-mono text-neutral-300 flex items-center gap-1.5 bg-black/40 px-2.5 py-1.5 rounded-xl border border-white/5">
                    <MapPin className="w-3.5 h-3.5 text-electricViolet-glow shrink-0" />
                    <span>Local físico: <strong className="text-white">{plan.venueAddress}</strong></span>
                  </div>
                )}

                {/* Footer del Plan */}
                <div className="pt-2 border-t border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  {/* Anfitrión y Cupos */}
                  <div className="flex items-center gap-3 text-xs font-mono">
                    <div className="flex items-center gap-1.5">
                      <img
                        src={plan.creatorAvatarUrl}
                        alt={plan.creatorCodename}
                        className="w-5 h-5 rounded-full object-cover border border-white/20"
                      />
                      <span className="text-neutral-300 font-bold text-[11px]">
                        {plan.creatorCodename}
                      </span>
                    </div>

                    <span className="text-neutral-600">•</span>

                    <span className="text-neutral-400 text-[11px] flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      <span>
                        {plan.joinedUserIds.length}/{plan.capacity} cupos
                      </span>
                    </span>
                  </div>

                  {/* Acciones de Participación */}
                  <div>
                    {plan.isOrganizerEvent ? (
                      <a
                        href={plan.ticketUrl || "#"}
                        target={plan.ticketUrl ? "_blank" : undefined}
                        rel="noopener noreferrer"
                        className="w-full sm:w-auto px-3.5 py-1.5 rounded-xl bg-champagneGold/20 hover:bg-champagneGold/30 border border-champagneGold/50 text-champagneGold font-mono text-[11px] font-bold transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
                      >
                        <Ticket className="w-3.5 h-3.5" />
                        <span>Conseguir Entrada 🎟️</span>
                      </a>
                    ) : isCreator ? (
                      <span className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-[10px] font-mono text-neutral-400 font-bold block text-center">
                        Tu Plan // Sos Anfitrión
                      </span>
                    ) : isJoined ? (
                      <span className="px-2.5 py-1 rounded-lg bg-mintNeon/20 border border-mintNeon/40 text-[10px] font-mono text-mintNeon font-bold flex items-center gap-1">
                        <Check className="w-3 h-3 stroke-[3]" />
                        <span>Confirmado en el Plan</span>
                      </span>
                    ) : hasRequested ? (
                      <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 border border-amber-500/40 text-[10px] font-mono text-amber-300 font-bold flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>Solicitud Pendiente</span>
                      </span>
                    ) : isFull ? (
                      <span className="px-2.5 py-1 rounded-lg bg-neutral-900 border border-neutral-800 text-[10px] font-mono text-neutral-500 font-bold">
                        Cupo Completo
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => requestJoinPlan(plan.id)}
                        className="w-full sm:w-auto px-3 py-1 rounded-xl bg-electricViolet/20 hover:bg-electricViolet/30 border border-electricViolet/50 text-electricViolet-glow font-mono text-[11px] font-bold transition-all cursor-pointer"
                      >
                        Pedir Lugar ⚡
                      </button>
                    )}
                  </div>
                </div>

                {/* Nota legal para eventos comerciales */}
                {plan.isOrganizerEvent && (
                  <div className="text-[9px] font-mono text-neutral-500 border-t border-white/5 pt-1.5 flex items-center gap-1">
                    <Shield className="w-3 h-3 text-neutral-400 shrink-0" />
                    <span>Tablón informativo. Admisión y evento sujetos a Ley 24.240 y Ley 26.370.</span>
                  </div>
                )}

                {/* Panel de Solicitudes Pendientes para el Anfitrión */}
                {isCreator && plan.pendingRequestUserIds.length > 0 && (
                  <div className="p-2.5 rounded-xl bg-electricViolet/15 border border-electricViolet/40 space-y-2">
                    <span className="font-mono text-[10px] uppercase font-bold text-electricViolet-glow block">
                      Solicitudes pendientes ({plan.pendingRequestUserIds.length}):
                    </span>
                    <div className="space-y-1.5">
                      {plan.pendingRequestUserIds.map((applicantId) => (
                        <div
                          key={applicantId}
                          className="flex items-center justify-between gap-2 p-1.5 rounded-lg bg-black/40 border border-white/5"
                        >
                          <span className="font-mono text-[11px] text-white">
                            Usuario: {applicantId.slice(0, 10)}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                respondToJoinRequest(plan.id, applicantId, "accept")
                              }
                              className="px-2 py-0.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-[10px] font-bold"
                            >
                              Aceptar
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                respondToJoinRequest(plan.id, applicantId, "decline")
                              }
                              className="px-2 py-0.5 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-300 font-mono text-[10px]"
                            >
                              Rechazar
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
