"use client";

import React, { useState } from "react";
import { useLogistics, useSettings, useAuth } from "@/context/VesselContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  StealthModal,
  StealthCard,
  StealthButton,
  StealthChoiceChip,
  StealthBadge,
} from "@/components/ui";
import {
  Terminal,
  Volume2,
  Navigation,
  Battery,
  Play,
} from "lucide-react";

interface BetaDiagnosticsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BetaDiagnosticsModal: React.FC<BetaDiagnosticsModalProps> = ({ isOpen, onClose }) => {
  const {
    myCoordinates,
    setMyCoordinates,
    batteryEngineState,
  } = useLogistics();
  const { language } = useSettings();
  const { currentUserUid, myProfile } = useAuth();

  const [simulatedFreq, setSimulatedFreq] = useState(55);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const GPS_PRESETS = [
    { name: "Saavedra 620 (Río Cuarto)", lat: -33.1325, lng: -64.3470 },
    { name: "Plaza Roca (Centro)", lat: -33.1275, lng: -64.3490 },
    { name: "Barrio Alberdi", lat: -33.1365, lng: -64.3410 },
    { name: "Banda Norte", lat: -33.1160, lng: -64.3480 },
    { name: "Palermo Soho", lat: -34.5875, lng: -58.4289 },
  ];

  const handleTeleportGps = (lat: number, lng: number, name: string) => {
    setMyCoordinates({ lat, lng });
    audioEngine.playSubBass(70);
    setToastMessage(
      language === "es"
        ? `GPS simulado: Teletransportado a ${name}`
        : `Simulated GPS: Teleported to ${name}`
    );
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handlePlaySubBass = (freq: number) => {
    setSimulatedFreq(freq);
    audioEngine.playSubBass(freq);
  };

  return (
    <StealthModal
      isOpen={isOpen}
      onClose={onClose}
      title={language === "es" ? "Diagnóstico táctico · Beta Lab" : "Tactical diagnostics · Beta Lab"}
      subtitle={
        language === "es"
          ? "Herramientas de simulación de sensores y telemetría de hardware."
          : "Sensor simulation and hardware telemetry toolset."
      }
      icon={<Terminal className="w-5 h-5 text-mintNeon stroke-[2.5]" />}
      maxWidth="lg"
      testId="beta-diagnostics-modal"
      closeButtonAriaLabel="Cerrar modal"
    >
      <div className="space-y-4 text-xs font-sans">
        {/* 1. Generador de Audio Sub-Bass */}
        <StealthCard tone="card" padding="md" radius="lg" elevated={false} className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-neutral-200 font-semibold flex items-center gap-1.5 text-xs">
              <Volume2 className="w-4 h-4 text-electricViolet-glow" />
              <span>Oscilador Sub-Bass (45–80Hz)</span>
            </span>
            <StealthBadge variant="violet" size="xs" mono>
              {simulatedFreq} Hz
            </StealthBadge>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {[45, 55, 70, 80].map((f) => (
              <StealthChoiceChip
                key={f}
                selected={simulatedFreq === f}
                variant="violet"
                size="sm"
                soundEffect="none"
                onClick={() => handlePlaySubBass(f)}
                icon={<Play className="w-2.5 h-2.5 fill-current" />}
                className="w-full"
              >
                <span className="font-mono">{f}Hz</span>
              </StealthChoiceChip>
            ))}
          </div>
          <div className="flex gap-2 pt-1">
            <StealthButton
              variant="secondary"
              size="sm"
              soundEffect="none"
              onClick={() => audioEngine.playPulse()}
              className="flex-1 bg-obsidian-surface hover:bg-obsidian-hover"
            >
              Pulso háptico
            </StealthButton>
            <StealthButton
              variant="secondary"
              size="sm"
              soundEffect="none"
              onClick={() => audioEngine.playVesselCrescendoAlert()}
              className="flex-1 bg-obsidian-surface hover:bg-obsidian-hover"
            >
              Crescendo alert
            </StealthButton>
          </div>
        </StealthCard>

        {/* 2. Simulador GPS / Teletransportación */}
        <StealthCard tone="card" padding="md" radius="lg" elevated={false} className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-neutral-200 font-semibold flex items-center gap-1.5 text-xs">
              <Navigation className="w-4 h-4 text-mintNeon" />
              <span>Simulador GPS (Distancias radar)</span>
            </span>
            <span className="text-mintNeon text-[10px] font-mono">
              {myCoordinates.lat.toFixed(4)}, {myCoordinates.lng.toFixed(4)}
            </span>
          </div>
          <p className="text-xs text-neutral-400 font-sans leading-relaxed">
            {language === "es"
              ? "Teletransportá tus coordenadas para auditar cómo se ordenan los perfiles en el Radar."
              : "Teleport coordinates to test Radar profile ordering."}
          </p>
          <div className="grid grid-cols-2 gap-2">
            {GPS_PRESETS.map((p) => (
              <StealthCard
                key={p.name}
                tone="surface"
                padding="sm"
                radius="md"
                elevated={false}
                soundEffect="none"
                onClick={() => handleTeleportGps(p.lat, p.lng, p.name)}
                className="flex flex-col justify-center"
              >
                <div className="font-sans font-semibold text-xs text-neutral-200">{p.name}</div>
                <div className="text-[10px] font-mono text-neutral-400 mt-0.5">
                  {p.lat.toFixed(3)}, {p.lng.toFixed(3)}
                </div>
              </StealthCard>
            ))}
          </div>
        </StealthCard>

        {/* 3. Telemetría de Dispositivo */}
        <StealthCard tone="card" padding="md" radius="lg" elevated={false} className="space-y-2.5 text-xs">
          <div className="flex items-center justify-between text-neutral-200 font-semibold">
            <span className="flex items-center gap-1.5">
              <Battery className="w-4 h-4 text-amber-400" />
              <span>Telemetría activa</span>
            </span>
            <StealthBadge variant="emerald" size="xs">
              live firestore
            </StealthBadge>
          </div>
          <div className="grid grid-cols-2 gap-2 text-neutral-400 pt-1 text-[11px]">
            <div>
              Tester UID:{" "}
              <span className="text-glass-primary font-mono">{currentUserUid?.slice(0, 10)}...</span>
            </div>
            <div>
              Codename: <span className="text-glass-primary font-semibold">{myProfile.codename}</span>
            </div>
            <div>
              Verificado:{" "}
              <span className={myProfile.verification?.isVerified ? "text-mintNeon font-semibold" : "text-neutral-500"}>
                {myProfile.verification?.isVerified ? "Sí" : "No"}
              </span>
            </div>
            <div>
              Batería:{" "}
              <span className="text-glass-primary font-mono">
                {batteryEngineState ? `${batteryEngineState.level}% (${batteryEngineState.mode})` : "OK"}
              </span>
            </div>
          </div>

          {toastMessage && (
            <div className="p-2.5 rounded-[14px] bg-mintNeon/15 border-0 text-mintNeon text-xs text-center font-semibold animate-in fade-in">
              {toastMessage}
            </div>
          )}
        </StealthCard>
      </div>
    </StealthModal>
  );
};
