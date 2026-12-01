"use client";

import React, { useState } from "react";
import { Navigation, Footprints, Car, Timer, MapPin, Lock } from "lucide-react";
import { useLogistics, useRadarMatrix, useSettings } from "@/context/VesselContext";
import { BrutalistButton, BrutalistModal, StealthCard, TacticalBadge } from "@/components/ui";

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

  const etaPresets = [
    { mins: 5, icon: <Footprints className="w-4 h-4" aria-hidden="true" /> },
    { mins: 10, icon: <Car className="w-4 h-4" aria-hidden="true" /> },
    { mins: 15, icon: <Timer className="w-4 h-4" aria-hidden="true" /> },
    { mins: 30, icon: <MapPin className="w-4 h-4" aria-hidden="true" /> },
  ];

  return (
    <BrutalistModal
      isOpen={embedded || isEnRouteModalOpen}
      onClose={handleClose}
      embedded={embedded}
      icon={<Navigation className="w-4 h-4 text-[var(--vessel-accent-ink)]" aria-hidden="true" />}
      title={t.tacticalSuite.enRoute.title}
      subtitle="Telemetría de viaje anónima sin compartir WhatsApp ni número"
      maxWidth="md"
      ariaLabel={t.tacticalSuite.enRoute.title}
      contentClassName={embedded ? "space-y-5 text-xs" : "p-5 space-y-5 text-xs"}
    >
      {enRouteState.isActive ? (
        /* Estado Activo: Viaje en curso */
        <div className="space-y-4 text-center">
          <StealthCard tone="violet" padding="md" radius="md" elevated={false} className="space-y-2 text-center">
            <div className="flex items-center justify-center">
              <TacticalBadge variant="violet" size="sm" pulse>
                En trayecto hacia {targetCodename}
              </TacticalBadge>
            </div>
            <div className="text-3xl font-sans font-extrabold text-glass-primary tabular-nums py-1">
              ~{enRouteState.etaMinutes} min
            </div>
            <p className="text-xs font-sans text-glass-muted">
              {enRouteState.isArrived
                ? t.tacticalSuite.enRoute.arrivedAlert
                : "El anfitrión puede ver tu cuenta regresiva en vivo sin triangulación exacta."}
            </p>
          </StealthCard>

          <div className="grid grid-cols-2 gap-2">
            <BrutalistButton
              type="button"
              variant="glass-prominent"
              size="default"
              soundEffect="pulse"
              onClick={arrivedEnRoute}
              className="w-full min-h-[48px] text-xs font-sans font-bold !rounded-xl"
            >
              {t.tacticalSuite.enRoute.notifyBtn}
            </BrutalistButton>
            <BrutalistButton
              type="button"
              variant="glass"
              size="default"
              soundEffect="none"
              onClick={cancelEnRoute}
              className="w-full min-h-[48px] text-glass-secondary hover:text-glass-primary font-sans font-semibold text-xs !rounded-xl"
            >
              {t.tacticalSuite.enRoute.cancelBtn}
            </BrutalistButton>
          </div>
        </div>
      ) : (
        /* Configurar Salida */
        <div className="space-y-4">
          <div className="space-y-2">
            <span className="font-sans text-xs font-semibold text-glass-secondary block">
              Destino del encuentro:
            </span>
            <StealthCard tone="card" padding="sm" radius="md" elevated={false} className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg satin-well-input flex items-center justify-center font-sans font-bold text-[var(--vessel-accent-ink)] text-sm shrink-0">
                {targetCodename.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <h3 className="font-sans font-bold text-glass-primary text-sm">{targetCodename}</h3>
                <p className="text-[11px] font-sans text-glass-muted tabular-nums">Distancia aproximada: ~1.2 km</p>
              </div>
            </StealthCard>
          </div>

          <div className="space-y-2">
            <span className="font-sans text-xs font-semibold text-glass-secondary block">
              {t.tacticalSuite.enRoute.etaLabel || "Tiempo estimado de llegada"}:
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {etaPresets.map(({ mins, icon }) => (
                <BrutalistButton
                  key={mins}
                  type="button"
                  variant={selectedEta === mins ? "glass-prominent" : "glass"}
                  soundEffect="pulse"
                  onClick={() => setSelectedEta(mins)}
                  className={`!p-3 min-h-[54px] !rounded-xl !text-center font-sans flex-col !justify-center gap-1 ${
                    selectedEta === mins
                      ? "font-bold"
                      : "text-glass-secondary"
                  }`}
                >
                  {icon}
                  <span className="text-xs font-bold tabular-nums">{mins} min</span>
                </BrutalistButton>
              ))}
            </div>
          </div>

          <StealthCard tone="card" padding="sm" radius="md" elevated={false} className="text-[11px] font-sans text-glass-muted space-y-1">
            <div className="flex items-center gap-1.5 text-glass-secondary font-semibold">
              <Lock className="w-3.5 h-3.5 text-[var(--vessel-accent-ink)]" aria-hidden="true" />
              <span>Privacidad criptográfica total</span>
            </div>
            <p className="leading-relaxed">
              No se comparten tus coordenadas exactas. Cuando estés a menos de 50 metros, se emitirá una alerta sonora de puerta para que te abran.
            </p>
          </StealthCard>

          <BrutalistButton
            type="button"
            variant="glass-prominent"
            size="lg"
            soundEffect="pulse"
            onClick={handleStart}
            disabled={!targetProfile}
            className="w-full min-h-[48px] text-xs font-sans font-bold !rounded-xl flex items-center justify-center gap-2"
          >
            <Car className="w-4 h-4" aria-hidden="true" />
            <span>Iniciar Modo &quot;Voy en Camino&quot;</span>
          </BrutalistButton>
        </div>
      )}
    </BrutalistModal>
  );
};
