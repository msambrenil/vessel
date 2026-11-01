"use client";

import React, { useMemo } from "react";
import { useChat, useDiary, useSettings } from "@/context/VesselContext";
import { VesselProfile } from "@/types/vessel";
import {
  Calendar,
  Navigation,
  MapPin,
  Clock,
  X,
  Sparkles,
} from "lucide-react";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { getLocalTodayIso } from "@/lib/calendar/dateLocale";
import { BrutalistButton } from "@/components/ui/BrutalistButton";

interface EncounterContextBarProps {
  profile: VesselProfile;
  onOpenRendezvousSheet: () => void;
  onOpenEnRoute: () => void;
  onCancelRendezvousPin?: () => void;
  onOpenDossier?: () => void;
}

export const EncounterContextBar: React.FC<EncounterContextBarProps> = ({
  profile,
  onOpenRendezvousSheet,
  onOpenEnRoute,
  onCancelRendezvousPin,
  onOpenDossier,
}) => {
  const { activeRendezvous } = useChat();
  const { diaryEntries } = useDiary();
  const { language, t } = useSettings();

  const isRendezvousActive = activeRendezvous?.profileId === profile.id;

  // Cita de hoy con este perfil específico
  const todayDateWithProfile = useMemo(() => {
    const todayIso = getLocalTodayIso();
    return (diaryEntries || []).find(
      (entry) =>
        entry?.isUpcoming &&
        entry?.date === todayIso &&
        entry?.person?.profileId === profile?.id
    );
  }, [diaryEntries, profile?.id]);

  // Si no hay cita hoy ni PIN activo, no mostramos barra invasiva
  if (!isRendezvousActive && !todayDateWithProfile) {
    return null;
  }

  return (
    <div className="w-full liquid-glass-sheet border-b border-glass-rim shadow-card px-3 py-1.5 flex items-center justify-between gap-2 z-10 select-none animate-in fade-in duration-200 text-glass-primary">
      {/* ESTADO 1: PIN ACTIVO (MÁXIMA PRIORIDAD) */}
      {isRendezvousActive ? (
        <div className="flex items-center justify-between w-full gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2.5 h-2.5 rounded-full bg-bloodNeon animate-ping flex-shrink-0" />
            <div className="min-w-0">
              <span className="text-xs font-mono font-black text-bloodNeon uppercase tracking-wider flex items-center gap-1 truncate">
                <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
                <span>
                  {language === "es" ? "Encuentro Activo" : "Active Meeting"}
                </span>
              </span>
              {activeRendezvous?.locationName && (
                <span className="text-[10px] text-glass-muted font-mono block truncate">
                  {activeRendezvous.locationName}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            <BrutalistButton
              type="button"
              variant="glass"
              size="xs"
              onClick={() => {
                audioEngine.playPulse();
                onOpenEnRoute();
              }}
              className="px-2.5 py-1 rounded-xl text-glass-primary font-mono text-[10px] font-bold uppercase transition-all flex items-center gap-1 cursor-pointer active:scale-95 h-auto"
              title={language === "es" ? "Avisar que estoy en viaje" : "En route"}
            >
              <Navigation className="w-3 h-3 text-cyan-400" />
              <span className="hidden sm:inline">{language === "es" ? "En camino" : "En route"}</span>
            </BrutalistButton>

            {onCancelRendezvousPin && isRendezvousActive && (
              <BrutalistButton
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => {
                  audioEngine.playPulse();
                  onCancelRendezvousPin();
                }}
                className="p-1.5 rounded-xl hover:bg-white/10 text-neutral-400 hover:text-white transition-all cursor-pointer h-7 w-7"
                title={language === "es" ? "Finalizar PIN de encuentro" : "Cancel meeting"}
              >
                <X className="w-3.5 h-3.5" />
              </BrutalistButton>
            )}
          </div>
        </div>
      ) : (
        /* ESTADO 2: CITA PACTADA PARA HOY */
        <div className="flex items-center justify-between w-full gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2 h-2 rounded-full bg-electricViolet animate-pulse flex-shrink-0" />
            <div className="flex items-center gap-1.5 text-xs font-mono truncate">
              <span className="text-electricViolet-glow font-black uppercase tracking-wider flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-electricViolet flex-shrink-0" />
                <span>{language === "es" ? "Cita hoy" : "Date today"}</span>
              </span>
              {todayDateWithProfile?.time && (
                <span className="text-glass-primary font-bold">
                  {todayDateWithProfile.time} hs
                </span>
              )}
              {todayDateWithProfile?.location?.name && (
                <span className="text-glass-muted truncate hidden sm:inline">
                  · {todayDateWithProfile.location.name}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            <BrutalistButton
              type="button"
              variant="glass"
              size="xs"
              onClick={() => {
                audioEngine.playPulse();
                onOpenEnRoute();
              }}
              className="px-2.5 py-1 rounded-xl bg-electricViolet/20 hover:bg-electricViolet/30 ring-1 ring-electricViolet/40 text-electricViolet-glow font-mono text-[10px] font-bold uppercase transition-all flex items-center gap-1 cursor-pointer active:scale-95 shadow-violet-soft h-auto border-0"
            >
              <Navigation className="w-3 h-3" />
              <span>{language === "es" ? "Estoy yendo" : "On my way"}</span>
            </BrutalistButton>
          </div>
        </div>
      )}
    </div>
  );
};
