"use client";

import React from "react";
import { Plane } from "lucide-react";
import { useLogistics, useSettings } from "@/context/VesselContext";
import {
  AlertBanner,
  BrutalistButton,
  BrutalistModal,
  TacticalBadge,
} from "@/components/ui";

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
    { name: "Río Cuarto", country: "Argentina", coords: { lat: -33.1325, lng: -64.3470 }, code: "AR" },
    { name: "Buenos Aires", country: "Argentina", coords: { lat: -34.5885, lng: -58.4376 }, code: "AR" },
    { name: "Córdoba", country: "Argentina", coords: { lat: -31.4201, lng: -64.1888 }, code: "AR" },
    { name: "Rosario", country: "Argentina", coords: { lat: -32.9468, lng: -60.6393 }, code: "AR" },
    { name: "Mendoza", country: "Argentina", coords: { lat: -32.8895, lng: -68.8458 }, code: "AR" },
    { name: "Mar del Plata", country: "Argentina", coords: { lat: -38.0055, lng: -57.5562 }, code: "AR" },
    { name: "São Paulo", country: "Brasil", coords: { lat: -23.5505, lng: -46.6333 }, code: "BR" },
    { name: "Madrid", country: "España", coords: { lat: 40.4168, lng: -3.7038 }, code: "ES" },
    { name: "Berlín", country: "Alemania", coords: { lat: 52.52, lng: 13.405 }, code: "DE" },
  ];

  return (
    <BrutalistModal
      isOpen={embedded || isTravelModalOpen}
      onClose={handleClose}
      embedded={embedded}
      icon={<Plane className="w-4 h-4 text-[var(--vessel-accent-ink)]" aria-hidden="true" />}
      title={t.tacticalSuite.unlimited.travelMode}
      subtitle="Teleporta tu presencia a otra ciudad antes de aterrizar"
      maxWidth="md"
      ariaLabel={t.tacticalSuite.unlimited.travelMode}
      contentClassName="p-5 space-y-4 text-xs"
    >
      {travelMode.isActive && (
        <AlertBanner
          tone="warning"
          icon={<Plane className="w-4 h-4" aria-hidden="true" />}
          title="Teleportación activa"
          description={`${travelMode.cityName}, ${travelMode.country}`}
          className="!p-3"
          actions={
            <BrutalistButton
              type="button"
              variant="glass"
              size="compact"
              soundEffect="none"
              onClick={resetTravelMode}
              className="!px-3 !py-1.5 text-glass-primary font-sans font-semibold text-xs !rounded-lg min-h-[40px]"
            >
              Restablecer GPS Real
            </BrutalistButton>
          }
        />
      )}

      <div className="space-y-2">
        <span className="font-sans text-xs font-semibold text-glass-secondary block">
          Ciudades disponibles:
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
                <TacticalBadge
                  variant={isCurrent ? "neutral" : "amber"}
                  size="xs"
                  className={isCurrent ? "!bg-black/20 !text-white !ring-0" : ""}
                >
                  {city.code}
                </TacticalBadge>
                <div className="truncate min-w-0">
                  <div className="font-sans font-bold text-xs truncate">{city.name}</div>
                  <div className={`text-[11px] font-sans truncate ${isCurrent ? "text-white/85" : "text-glass-muted"}`}>
                    {city.country}
                  </div>
                </div>
              </BrutalistButton>
            );
          })}
        </div>
      </div>

      <p className="text-[11px] font-sans text-glass-muted leading-relaxed">
        Al activar Modo Viaje, el radar busca perfiles en la ciudad que elijas.
      </p>
    </BrutalistModal>
  );
};
