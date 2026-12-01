"use client";

import React, { useMemo } from "react";
import { useChat, useDiary, useSettings } from "@/context/VesselContext";
import { VesselProfile } from "@/types/vessel";
import { Calendar, Navigation, MapPin, X } from "lucide-react";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { getLocalTodayIso } from "@/lib/calendar/dateLocale";
import { pickLang } from "@/lib/i18n/translations";
import {
  BrutalistButton,
  StealthButton,
  TacticalBadge,
} from "@/components/ui";

interface EncounterContextBarProps {
  profile: VesselProfile;
  onOpenRendezvousSheet: () => void;
  onOpenEnRoute: () => void;
  onCancelRendezvousPin?: () => void;
  onOpenDossier?: () => void;
}

export const EncounterContextBar: React.FC<EncounterContextBarProps> = ({
  profile,
  onOpenEnRoute,
  onCancelRendezvousPin,
}) => {
  const { activeRendezvous } = useChat();
  const { diaryEntries } = useDiary();
  const { language } = useSettings();

  const isRendezvousActive = activeRendezvous?.profileId === profile.id;

  const todayDateWithProfile = useMemo(() => {
    const todayIso = getLocalTodayIso();
    return (diaryEntries || []).find(
      (entry) =>
        entry?.isUpcoming &&
        entry?.date === todayIso &&
        entry?.person?.profileId === profile?.id
    );
  }, [diaryEntries, profile?.id]);

  if (!isRendezvousActive && !todayDateWithProfile) {
    return null;
  }

  return (
    <div className="w-full liquid-glass-sheet border-0 shadow-card px-3 py-2 flex items-center justify-between gap-2 z-10 select-none text-glass-primary">
      {/* STATE 1: LIVE RENDEZVOUS PIN */}
      {isRendezvousActive ? (
        <div className="flex items-center justify-between w-full gap-2 min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <TacticalBadge
              variant="danger"
              size="xs"
              pulse
              icon={<MapPin className="w-3 h-3" />}
            >
              {pickLang(language, "Encuentro Activo", "Active Meeting", "Encontro Ativo")}
            </TacticalBadge>
            {activeRendezvous?.locationName && (
              <span className="text-xs font-sans font-medium text-glass-secondary truncate">
                {activeRendezvous.locationName}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            <BrutalistButton
              type="button"
              variant="glass"
              size="compact"
              onClick={() => {
                audioEngine.playPulse();
                onOpenEnRoute();
              }}
              className="gap-1.5 text-xs"
              title={pickLang(language, "Avisar que estoy en viaje", "En route", "Avisar que estou a caminho")}
            >
              <Navigation
                className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400"
                aria-hidden="true"
              />
              <span className="hidden sm:inline">
                {pickLang(language, "En camino", "En route", "A caminho")}
              </span>
            </BrutalistButton>

            {onCancelRendezvousPin && (
              <StealthButton
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => {
                  audioEngine.playPulse();
                  onCancelRendezvousPin();
                }}
                aria-label={pickLang(
                  language,
                  "Finalizar PIN de encuentro",
                  "Cancel meeting",
                  "Encerrar PIN do encontro"
                )}
                title={pickLang(
                  language,
                  "Finalizar PIN de encuentro",
                  "Cancel meeting",
                  "Encerrar PIN do encontro"
                )}
                className="text-glass-muted hover:text-bloodNeon"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </StealthButton>
            )}
          </div>
        </div>
      ) : (
        /* STATE 2: SCHEDULED DATE FOR TODAY */
        <div className="flex items-center justify-between w-full gap-2 min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <TacticalBadge
              variant="emerald"
              size="xs"
              pulse
              icon={<Calendar className="w-3 h-3" />}
            >
              {pickLang(language, "Cita hoy", "Date today", "Encontro hoje")}
            </TacticalBadge>
            {todayDateWithProfile?.time && (
              <span className="text-xs font-sans font-bold tabular-nums text-glass-primary shrink-0">
                {todayDateWithProfile.time} hs
              </span>
            )}
            {todayDateWithProfile?.location?.name && (
              <span className="text-xs font-sans text-glass-secondary truncate hidden sm:inline">
                · {todayDateWithProfile.location.name}
              </span>
            )}
          </div>

          <BrutalistButton
            type="button"
            variant="primary"
            size="compact"
            onClick={() => {
              audioEngine.playPulse();
              onOpenEnRoute();
            }}
            className="gap-1.5 text-xs shrink-0 shadow-violet-soft"
          >
            <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{pickLang(language, "Estoy yendo", "On my way", "Tô indo")}</span>
          </BrutalistButton>
        </div>
      )}
    </div>
  );
};
