"use client";

import React, { useState } from "react";
import { useLogistics, useRadarMatrix, useSettings } from "@/context/VesselContext";

import { BrutalistButton, BrutalistModal } from "@/components/ui";

interface EnRouteTrackerModalProps {
  embedded?: boolean;
  onClose?: () => void;
  targetProfileId?: string;
}

export const EnRouteTrackerModal: React.FC<EnRouteTrackerModalProps> = ({
  embedded = false,
  onClose,
  targetProfileId,
}) => {
  const {
    isEnRouteModalOpen,
    closeEnRouteModal,
    enRouteState,
    startEnRoute,
    cancelEnRoute,
    arrivedEnRoute,
  } = useLogistics();
  const { profiles } = useRadarMatrix();
  const { t } = useSettings();

  const [selectedEta, setSelectedEta] = useState<number>(15);

  const effectiveTargetId = targetProfileId || enRouteState.targetProfileId;
  const targetProfile = profiles.find((p) => p.id === effectiveTargetId);
  const targetCodename = targetProfile?.codename || enRouteState.targetCodename || "VESSEL";

  const handleClose = onClose || closeEnRouteModal;

  const handleStart = () => {
    if (targetProfile) {
      startEnRoute(targetProfile, selectedEta);
    }
  };

  return (
    <BrutalistModal
      isOpen={embedded || isEnRouteModalOpen}
      onClose={handleClose}
      embedded={embedded}
      icon="🚗"
      title={t.tacticalSuite.enRoute.title}
      subtitle="Telemetría de viaje anónima sin compartir WhatsApp ni número"
      maxWidth="md"
      ariaLabel={t.tacticalSuite.enRoute.title}
      contentClassName="p-5 space-y-5 text-xs"
    >
          {enRouteState.isActive ? (
            /* Estado Activo: Viaje en curso */
            <div className="space-y-4 text-center">
              <div className="p-4 bg-electricViolet/14 ring-1 ring-electricViolet/30 rounded-xl space-y-2">
                <div className="flex items-center justify-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-electricViolet animate-ping" />
                  <span className="font-mono text-sm font-bold uppercase text-electricViolet-glow">
                    En Trayecto Hacia {targetCodename}
                  </span>
                </div>
                <div className="text-3xl font-mono font-black text-glass-primary py-1">
                  ~{enRouteState.etaMinutes} min
                </div>
                <p className="text-[11px] text-glass-muted">
                  {enRouteState.isArrived
                    ? t.tacticalSuite.enRoute.arrivedAlert
                    : "El anfitrión puede ver tu cuenta regresiva en vivo sin triangulación exacta."}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <BrutalistButton
                  type="button"
                  variant="glass-prominent"
                  size="default"
                  soundEffect="pulse"
                  onClick={arrivedEnRoute}
                  className="w-full min-h-[48px] text-xs font-mono font-bold uppercase tracking-wider !rounded-xl"
                >
                  {t.tacticalSuite.enRoute.notifyBtn}
                </BrutalistButton>
                <BrutalistButton
                  type="button"
                  variant="glass"
                  size="default"
                  soundEffect="none"
                  onClick={cancelEnRoute}
                  className="w-full min-h-[48px] text-glass-secondary hover:text-glass-primary font-mono text-xs uppercase tracking-wider !rounded-xl"
                >
                  {t.tacticalSuite.enRoute.cancelBtn}
                </BrutalistButton>
              </div>
            </div>
          ) : (
            /* Configurar Salida */
            <div className="space-y-4">
              <div>
                <span className="font-mono text-[11px] text-glass-muted uppercase tracking-wider block mb-2">
                  Destino del Encuentro:
                </span>
                <div className="p-3 satin-surface-card rounded-xl flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg satin-well-input flex items-center justify-center font-mono font-bold text-electricViolet-glow text-sm">
                    {targetCodename.slice(0, 2)}
                  </div>
                  <div>
                    <h3 className="font-mono font-bold text-glass-primary text-sm">{targetCodename}</h3>
                    <p className="text-[11px] text-glass-muted">Distancia aproximada: ~1.2 km</p>
                  </div>
                </div>
              </div>

              <div>
                <span className="font-mono text-[11px] text-glass-muted uppercase tracking-wider block mb-2">
                  {t.tacticalSuite.enRoute.etaLabel || "Tiempo Estimado de Llegada"}:
                </span>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { mins: 5, icon: "🏃" },
                    { mins: 10, icon: "🚗" },
                    { mins: 15, icon: "⏱️" },
                    { mins: 30, icon: "📍" },
                  ].map(({ mins, icon }) => (
                    <BrutalistButton
                      key={mins}
                      type="button"
                      variant={selectedEta === mins ? "glass-prominent" : "glass"}
                      soundEffect="pulse"
                      onClick={() => setSelectedEta(mins)}
                      className={`!p-3 min-h-[48px] !rounded-xl !text-center !font-mono flex-col !justify-center ${
                        selectedEta === mins
                          ? "font-bold"
                          : "text-glass-secondary"
                      }`}
                    >
                      <span className="text-xs mb-0.5">{icon}</span>
                      <span className="text-sm font-bold">{mins} min</span>
                    </BrutalistButton>
                  ))}
                </div>
              </div>

              <div className="p-3 satin-surface-card rounded-xl text-[11px] text-glass-muted space-y-1">
                <div className="flex items-center gap-1.5 text-glass-secondary font-mono">
                  <span>🔒</span>
                  <span>Privacidad Criptográfica Total</span>
                </div>
                <p>
                  No se comparten tus coordenadas exactas. Cuando estés a menos de 50 metros, se emitirá una alerta sonora de puerta para que te abran.
                </p>
              </div>

              <BrutalistButton
                type="button"
                variant="glass-prominent"
                size="lg"
                soundEffect="pulse"
                onClick={handleStart}
                className="w-full min-h-[48px] text-xs font-mono font-bold uppercase tracking-wider !rounded-xl"
              >
                Iniciar Modo &quot;Voy en Camino&quot; 🚗
              </BrutalistButton>
        </div>
      )}
    </BrutalistModal>
  );
};
