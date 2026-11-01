"use client";

import React from "react";
import { useLogistics, useSettings } from "@/context/VesselContext";
import { BrutalistButton, BrutalistModal } from "@/components/ui";

interface TravelModeModalProps {
  embedded?: boolean;
  onClose?: () => void;
}

export const TravelModeModal: React.FC<TravelModeModalProps> = ({
  embedded = false,
  onClose,
}) => {
  const {
    isTravelModalOpen,
    closeTravelModal,
    travelMode,
    setTravelModeCity,
    resetTravelMode,
  } = useLogistics();
  const { t } = useSettings();

  const handleClose = onClose || closeTravelModal;

  const cities = [
    { name: "Río Cuarto", country: "Argentina", coords: { lat: -33.1325, lng: -64.3470 }, flag: "🇦🇷" },
    { name: "Buenos Aires", country: "Argentina", coords: { lat: -34.5885, lng: -58.4376 }, flag: "🇦🇷" },
    { name: "Córdoba", country: "Argentina", coords: { lat: -31.4201, lng: -64.1888 }, flag: "🇦🇷" },
    { name: "Rosario", country: "Argentina", coords: { lat: -32.9468, lng: -60.6393 }, flag: "🇦🇷" },
    { name: "Mendoza", country: "Argentina", coords: { lat: -32.8895, lng: -68.8458 }, flag: "🇦🇷" },
    { name: "Mar del Plata", country: "Argentina", coords: { lat: -38.0055, lng: -57.5562 }, flag: "🇦🇷" },
    { name: "São Paulo", country: "Brasil", coords: { lat: -23.5505, lng: -46.6333 }, flag: "🇧🇷" },
    { name: "Madrid", country: "España", coords: { lat: 40.4168, lng: -3.7038 }, flag: "🇪🇸" },
    { name: "Berlín", country: "Alemania", coords: { lat: 52.52, lng: 13.405 }, flag: "🇩🇪" },
  ];

  return (
    <BrutalistModal
      isOpen={embedded || isTravelModalOpen}
      onClose={handleClose}
      embedded={embedded}
      icon="✈️"
      title={t.tacticalSuite.unlimited.travelMode}
      subtitle="Teleporta tu presencia a otra ciudad antes de aterrizar"
      maxWidth="md"
      ariaLabel={t.tacticalSuite.unlimited.travelMode}
      contentClassName="p-5 space-y-4 text-xs"
    >
      {travelMode.isActive && (
        <div className="p-3 bg-amber-500/14 ring-1 ring-amber-500/35 rounded-xl flex items-center justify-between">
          <div>
            <span className="font-mono text-amber-400 font-bold uppercase block text-xs">
              TELEPORTACIÓN ACTIVA
            </span>
            <span className="text-[11px] text-glass-secondary font-mono">
              {travelMode.cityName}, {travelMode.country}
            </span>
          </div>
          <BrutalistButton
            type="button"
            variant="glass"
            size="compact"
            soundEffect="none"
            onClick={resetTravelMode}
            className="!px-2.5 !py-1.5 text-glass-primary font-mono text-[10px] uppercase !rounded-lg"
          >
            Restablecer GPS Real
          </BrutalistButton>
        </div>
      )}

      <div className="space-y-1.5">
        <span className="font-mono text-[11px] text-glass-muted uppercase tracking-wider block mb-2">
          Ciudades Tácticas Disponibles:
        </span>
        <div className="grid grid-cols-2 gap-2">
          {cities.map((city) => {
            const isCurrent = travelMode.isActive && travelMode.cityName === city.name;
            return (
              <BrutalistButton
                key={city.name}
                type="button"
                variant={isCurrent ? "amber" : "glass"}
                soundEffect="pulse"
                onClick={() => setTravelModeCity(city.name, city.country, city.coords)}
                className={`!p-3 min-h-[48px] !rounded-xl !justify-start !text-left flex items-center gap-2.5 transition-all ${
                  isCurrent
                    ? "font-bold"
                    : "text-glass-primary"
                }`}
              >
                <span className="text-xl shrink-0">{city.flag}</span>
                <div className="truncate min-w-0">
                  <div className="font-mono font-bold text-xs truncate">{city.name}</div>
                  <div className={`text-[10px] truncate ${isCurrent ? "text-white/80" : "text-glass-muted"}`}>{city.country}</div>
                </div>
              </BrutalistButton>
            );
          })}
        </div>
      </div>

      <p className="text-[11px] text-glass-muted">
        Al activar Modo Viaje, el radar busca perfiles en la ciudad que elijas.
      </p>
    </BrutalistModal>
  );
};
