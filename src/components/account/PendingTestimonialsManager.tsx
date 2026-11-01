"use client";

import React, { useState } from "react";
import { useDiary, useAuth, useSettings } from "@/context/VesselContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { formatDiaryDateDisplay } from "@/lib/calendar/dateLocale";
import {
  MessageSquareHeart,
  Check,
  X,
  ShieldCheck,
  Clock,
  Trash2,
  Eye,
  EyeOff,
  CheckCircle2,
  Lock,
  Sparkles,
} from "lucide-react";
import { SegmentedTabGroup, SegmentedTabItem, BrutalistButton } from "@/components/ui";

export const PendingTestimonialsManager: React.FC = () => {
  const {
    myReceivedTestimonials,
    approveTestimonial,
    hideTestimonial,
    toggleTestimonialVisibility,
    rejectTestimonial,
  } = useDiary();
  const { myProfile } = useAuth();
  const { t, language } = useSettings();

  const [tab, setTab] = useState<"pending" | "approved" | "hidden">("pending");

  const pendingList = myReceivedTestimonials.filter((t) => t.status === "pending");
  const approvedList = myReceivedTestimonials.filter((t) => t.status === "approved");
  const hiddenList = myReceivedTestimonials.filter((t) => t.status === "hidden");

  const totalVerifiedEncounters = Math.max(
    myProfile.totalEncountersVerified || 0,
    approvedList.length + hiddenList.length
  );

  return (
    <div className="satin-surface-card rounded-2xl p-4 border-0 space-y-4 select-none shadow-card-elevation text-glass-primary">
      {/* Cabecera & Métricas de Doble Consentimiento */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-electricViolet/15 text-electricViolet-glow">
              <MessageSquareHeart className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-glass-primary uppercase tracking-wider">
                Testimonios & Doble Consentimiento
              </h3>
              <p className="text-[10px] text-glass-secondary">
                Visibilidad Selectiva • Carta de Presentación Real
              </p>
            </div>
          </div>

          <span className="text-[10px] font-mono font-bold text-mintNeon bg-mintNeon/15 border-0 px-2.5 py-1 rounded-full flex items-center gap-1 shadow-mint-glow">
            <CheckCircle2 className="w-3 h-3" />
            <span>{totalVerifiedEncounters} Verificados</span>
          </span>
        </div>

        {/* Resumen de Contadores */}
        <div className="grid grid-cols-3 gap-2 satin-well-input rounded-xl p-2 border-0 text-center text-xs shadow-inner">
          <div>
            <span className="text-sm font-extrabold text-glass-primary font-mono block">
              {totalVerifiedEncounters}
            </span>
            <span className="text-[9px] text-glass-secondary uppercase">Total Verificados</span>
          </div>
          <div className="px-1">
            <span className="text-sm font-extrabold text-electricViolet-glow font-mono block">
              {approvedList.length}
            </span>
            <span className="text-[9px] text-glass-secondary uppercase">Públicos</span>
          </div>
          <div>
            <span className="text-sm font-extrabold text-glass-secondary font-mono block">
              {hiddenList.length}
            </span>
            <span className="text-[9px] text-glass-secondary uppercase">Ocultos</span>
          </div>
        </div>

        {/* Selector de Pestañas con SegmentedTabGroup */}
        <SegmentedTabGroup<"pending" | "approved" | "hidden">
          tabs={[
            {
              id: "pending",
              label: "Pendientes",
              badge:
                pendingList.length > 0 ? (
                  <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-electricViolet text-white font-bold ml-1">
                    {pendingList.length}
                  </span>
                ) : undefined,
            },
            {
              id: "approved",
              label: `Públicos (${approvedList.length})`,
            },
            {
              id: "hidden",
              label: `Ocultos (${hiddenList.length})`,
            },
          ]}
          activeTab={tab}
          onChange={(newTab) => setTab(newTab)}
          variant="glass"
          size="default"
        />
      </div>

      {/* PESTAÑA 1: TESTIMONIOS PENDIENTES */}
      {tab === "pending" && (
        <div className="space-y-3">
          {pendingList.length > 0 ? (
            pendingList.map((item) => (
              <div
                key={item.id}
                className="satin-surface-card border-0 rounded-2xl p-4 space-y-3 shadow-card-elevation"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={item.authorAvatar}
                      alt={item.authorCodename}
                      className="w-10 h-10 rounded-full object-cover border-0 shadow-sm"
                    />
                    <div>
                      <span className="text-xs font-bold text-glass-primary block">
                        {item.authorCodename}
                      </span>
                      <span className="text-[10px] text-glass-secondary font-mono">
                        {formatDiaryDateDisplay(item.createdAt, language)} •{" "}
                        {item.validationMethod === "geofencing"
                          ? (t.account.proximityVerified || "Proximidad verificada (<50m)")
                          : "PIN de Encuentro"}
                      </span>
                    </div>
                  </div>

                  <span className="text-[9px] font-bold bg-electricViolet/20 text-electricViolet-glow border-0 px-2 py-0.5 rounded-full flex items-center gap-1 uppercase font-mono shadow-sm">
                    <Clock className="w-3 h-3" />
                    <span>Requiere Consentimiento</span>
                  </span>
                </div>

                <p className="text-xs text-glass-primary leading-relaxed italic satin-well-input p-3 rounded-xl border-0 font-sans shadow-inner">
                  "{item.content}"
                </p>

                {item.tags && item.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded-md bg-electricViolet/15 border-0 text-[10px] text-electricViolet-glow font-medium shadow-sm"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                {/* Acciones de Doble Consentimiento y Visibilidad Selectiva (44px) */}
                <div className="grid grid-cols-3 gap-2 pt-1">
                  <BrutalistButton
                    variant="ghost"
                    size="compact"
                    onClick={() => rejectTestimonial("me", item.id)}
                    className="border-0 text-glass-secondary hover:text-bloodNeon"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Rechazar</span>
                  </BrutalistButton>

                  <BrutalistButton
                    variant="secondary"
                    size="compact"
                    onClick={() => hideTestimonial("me", item.id)}
                    className="border-0"
                    title="Mantiene el texto privado pero suma al contador de encuentros verificados"
                  >
                    <EyeOff className="w-3.5 h-3.5 text-glass-secondary" />
                    <span>Guardar Privado</span>
                  </BrutalistButton>

                  <BrutalistButton
                    variant="primary"
                    size="compact"
                    onClick={() => approveTestimonial("me", item.id, true)}
                    className="shadow-violet-soft border-0"
                  >
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                    <span>Publicar</span>
                  </BrutalistButton>
                </div>
              </div>
            ))
          ) : (
            <div className="p-6 satin-surface-card rounded-2xl border-0 text-center text-xs text-glass-secondary space-y-1 shadow-sm">
              <p className="font-semibold text-glass-primary">Bandeja al día</p>
              <p>No tenés testimonios pendientes por moderar.</p>
            </div>
          )}
        </div>
      )}

      {/* PESTAÑA 2: TESTIMONIOS PÚBLICOS */}
      {tab === "approved" && (
        <div className="space-y-3">
          {approvedList.length > 0 ? (
            approvedList.map((item) => (
              <div
                key={item.id}
                className="satin-surface-card border-0 rounded-2xl p-3.5 space-y-2.5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={item.authorAvatar}
                      alt={item.authorCodename}
                      className="w-8 h-8 rounded-full object-cover border-0 shadow-sm"
                    />
                    <div>
                      <span className="text-xs font-bold text-glass-primary block">
                        {item.authorCodename}
                      </span>
                      <span className="text-[10px] text-glass-secondary font-mono">
                        {item.createdAt} • Visible en tu perfil público
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <BrutalistButton
                      variant="ghost"
                      size="compact"
                      onClick={() => toggleTestimonialVisibility("me", item.id)}
                      className="text-[10px] text-glass-secondary hover:text-glass-primary"
                      title="Ocultar de tu perfil público manteniendo la verificación de actividad"
                    >
                      <EyeOff className="w-3.5 h-3.5 text-glass-secondary" />
                      <span className="hidden sm:inline">Ocultar</span>
                    </BrutalistButton>
                    <BrutalistButton
                      variant="danger"
                      size="compact-icon"
                      onClick={() => rejectTestimonial("me", item.id)}
                      title="Eliminar de mi perfil"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </BrutalistButton>
                  </div>
                </div>

                <p className="text-xs text-glass-primary leading-relaxed italic satin-well-input p-3 rounded-xl border-0 shadow-inner">
                  "{item.content}"
                </p>

                {item.tags && item.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded-md bg-electricViolet/15 border-0 text-[10px] text-electricViolet-glow font-medium shadow-sm"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="p-6 satin-surface-card rounded-2xl border-0 text-center text-xs text-glass-secondary shadow-sm">
              Todavía no tenés testimonios públicos activos en tu perfil.
            </div>
          )}
        </div>
      )}

      {/* PESTAÑA 3: TESTIMONIOS OCULTOS PERO VERIFICADOS */}
      {tab === "hidden" && (
        <div className="space-y-3">
          <div className="p-3 bg-purple-950/20 border-0 rounded-xl text-xs space-y-1 shadow-sm">
            <div className="font-bold text-electricViolet-glow flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5" />
              <span>Visibilidad Selectiva Activa</span>
            </div>
            <p className="text-[11px] text-glass-secondary font-sans leading-relaxed">
              Estas reseñas permanecen privadas para vos. <strong>Validadas por Doble Consentimiento</strong>, continúan sumando al contador público de tus encuentros reales sin exponer el texto.
            </p>
          </div>

          {hiddenList.length > 0 ? (
            hiddenList.map((item) => (
              <div
                key={item.id}
                className="satin-surface-card border-0 rounded-2xl p-3.5 space-y-2.5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={item.authorAvatar}
                      alt={item.authorCodename}
                      className="w-8 h-8 rounded-full object-cover border-0 opacity-70 shadow-sm"
                    />
                    <div>
                      <span className="text-xs font-bold text-glass-primary block">
                        {item.authorCodename}
                      </span>
                      <span className="text-[10px] text-glass-secondary font-mono">
                        {item.createdAt} • Privado
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <BrutalistButton
                      variant="secondary"
                      size="compact"
                      onClick={() => toggleTestimonialVisibility("me", item.id)}
                      className="text-[10px] text-electricViolet-glow font-bold"
                      title="Hacer visible este testimonio en tu perfil"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Hacer Público</span>
                    </BrutalistButton>
                    <BrutalistButton
                      variant="danger"
                      size="compact-icon"
                      onClick={() => rejectTestimonial("me", item.id)}
                      title="Eliminar registro"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </BrutalistButton>
                  </div>
                </div>

                <p className="text-xs text-glass-primary leading-relaxed italic satin-well-input p-3 rounded-xl border-0 shadow-inner">
                  "{item.content}"
                </p>

                {item.tags && item.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded-md bg-white/5 border-0 text-[10px] text-glass-secondary font-medium shadow-sm"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="p-6 satin-surface-card rounded-2xl border-0 text-center text-xs text-glass-secondary shadow-sm">
              No tenés reseñas en modo oculto.
            </div>
          )}
        </div>
      )}
    </div>
  );
};
