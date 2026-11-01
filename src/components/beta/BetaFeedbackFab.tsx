"use client";

import React, { useState } from "react";
import { useSettings, useLogistics } from "@/context/VesselContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { BetaFeedbackModal } from "./BetaFeedbackModal";
import { BetaDiagnosticsModal } from "./BetaDiagnosticsModal";
import { Bug, Terminal, Wrench, Loader2 } from "lucide-react";
import { StealthButton, StealthBadge, StealthCard } from "@/components/ui";

export interface BetaFeedbackMenuSectionProps {
  onCloseMenu?: () => void;
}

export const BetaFeedbackMenuSection: React.FC<BetaFeedbackMenuSectionProps> = ({ onCloseMenu }) => {
  const { language } = useSettings();
  const {
    isSimulatedLocationActive,
    setSimulatedLocationActive,
    myCoordinates,
    isLocating,
  } = useLogistics();

  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const [isDiagnosticsOpen, setIsDiagnosticsOpen] = useState(false);
  const [isSwitchingLocation, setIsSwitchingLocation] = useState(false);

  const handleOpenFeedback = () => {
    onCloseMenu?.();
    audioEngine.playPulse();
    setIsFeedbackOpen(true);
  };

  const handleOpenDiagnostics = () => {
    onCloseMenu?.();
    audioEngine.playPulse();
    setIsDiagnosticsOpen(true);
  };

  const handleToggleSimulatedLocation = async () => {
    setIsSwitchingLocation(true);
    try {
      await setSimulatedLocationActive(!isSimulatedLocationActive);
    } finally {
      setIsSwitchingLocation(false);
    }
  };

  return (
    <>
      {/* Tactical Beta Tester Lab section integrated in menu */}
      <StealthCard
        testId="beta-tester-lab-section"
        tone="glass"
        padding="sm"
        radius="md"
        elevated={false}
        className="space-y-2 mb-1"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-sans font-semibold tracking-[-0.01em] text-glass-primary">
            <Wrench className="w-3.5 h-3.5 text-electricViolet-glow flex-shrink-0" />
            <span>BETA TESTER LAB</span>
          </div>
          <StealthBadge
            role="button"
            tabIndex={0}
            data-testid="beta-toggle-location-pill"
            onClick={handleToggleSimulatedLocation}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleToggleSimulatedLocation();
              }
            }}
            variant={isSimulatedLocationActive ? "violet" : "emerald"}
            size="xs"
            pulse
            glass
            className={`relative cursor-pointer active:scale-[0.97] transition-all after:absolute after:-inset-2 after:content-[''] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              isSwitchingLocation || isLocating ? "opacity-50 pointer-events-none" : ""
            }`}
            title={isSimulatedLocationActive ? "Fija en Saavedra 620 · Tocá para usar GPS Real" : "GPS Real activo · Tocá para fijar en Saavedra 620"}
            aria-label={isSimulatedLocationActive ? "Desactivar y usar GPS Real" : "Fijar en Saavedra 620"}
          >
            <span>{isSimulatedLocationActive ? "RÍO CUARTO" : "GPS REAL"}</span>
          </StealthBadge>
        </div>

        {/* Compact location telemetry */}
        <div className="text-[11px] text-glass-secondary flex items-center justify-between satin-well-input px-2.5 py-1.5 rounded-[10px] border-0">
          <span className="truncate font-mono">
            {isSimulatedLocationActive
              ? "Saavedra 620 · Río IV"
              : myCoordinates
              ? `${myCoordinates.lat.toFixed(4)}, ${myCoordinates.lng.toFixed(4)}`
              : "GPS Activo"}
          </span>
          <StealthButton
            variant="ghost"
            size="compact"
            soundEffect="none"
            disabled={isSwitchingLocation || isLocating}
            onClick={handleToggleSimulatedLocation}
            className="!px-2 !py-1 text-[11px] text-electricViolet-glow ml-1 flex-shrink-0"
          >
            {isSwitchingLocation || isLocating ? (
              <Loader2 className="w-3 h-3 animate-spin inline" />
            ) : isSimulatedLocationActive ? (
              language === "es" ? "GPS Real" : "Real GPS"
            ) : (
              language === "es" ? "Fijar Río IV" : "Set Río IV"
            )}
          </StealthButton>
        </div>

        {/* Quick actions: Report Bug + Diagnostics */}
        <div className="grid grid-cols-2 gap-1.5 pt-0.5">
          <StealthButton
            variant="glass"
            size="sm"
            soundEffect="none"
            onClick={handleOpenFeedback}
            className="min-h-[44px] text-xs"
          >
            <Bug className="w-3.5 h-3.5 text-electricViolet-glow flex-shrink-0" />
            <span className="truncate">{language === "es" ? "Reportar Bug" : "Report Bug"}</span>
          </StealthButton>

          <StealthButton
            variant="glass"
            size="sm"
            soundEffect="none"
            onClick={handleOpenDiagnostics}
            className="min-h-[44px] text-xs"
          >
            <Terminal className="w-3.5 h-3.5 text-mintNeon flex-shrink-0" />
            <span className="truncate">{language === "es" ? "Sensores" : "Sensors"}</span>
          </StealthButton>
        </div>
      </StealthCard>

      <BetaFeedbackModal isOpen={isFeedbackOpen} onClose={() => setIsFeedbackOpen(false)} />
      <BetaDiagnosticsModal isOpen={isDiagnosticsOpen} onClose={() => setIsDiagnosticsOpen(false)} />
    </>
  );
};

// Deprecated FAB kept as null to prevent floating elements over the radar grid
export const BetaFeedbackFab: React.FC = () => null;
