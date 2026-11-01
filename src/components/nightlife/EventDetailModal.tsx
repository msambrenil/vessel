"use client";

import React from "react";
import { useLogistics, useRadarMatrix, useAuth, useSettings } from "@/context/VesselContext";
import { NightlifeEvent } from "@/types/vessel";
import {
  StealthModal,
  StealthButton,
  StealthBadge,
  StealthCard,
  GlassEffectUnion,
} from "@/components/ui";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { getRoleDisplayLabel } from "@/data/roleActionCatalog";
import {
  MapPin,
  Clock,
  Music,
  DollarSign,
  Users,
  Check,
  Radio,
  Sparkles,
  ShieldCheck,
  Flame,
  Moon,
} from "lucide-react";

interface Props {
  event: NightlifeEvent;
  onClose: () => void;
  onOpenFloorRadar?: () => void;
}

export const EventDetailModal: React.FC<Props> = ({ event, onClose }) => {
  const {
    toggleEventRsvp,
    checkInToEvent,
    activeCheckin,
  } = useLogistics();
  const { profiles, setSelectedProfile } = useRadarMatrix();
  const { currentUserUid } = useAuth();
  const { language } = useSettings();

  const isGoing =
    event.confirmedAttendees.includes("my-user-id") ||
    event.confirmedAttendees.includes(currentUserUid);

  const isCheckedInHere = activeCheckin?.eventId === event.id;

  const handleToggleRsvp = () => {
    toggleEventRsvp(event.id);
  };

  const handleCheckin = () => {
    checkInToEvent(event.id, "dancefloor");
    audioEngine.playSignalSent();
  };

  const attendeeProfiles = profiles.filter((p) =>
    event.confirmedAttendees.includes(p.id)
  );

  return (
    <StealthModal
      isOpen={true}
      onClose={onClose}
      title={event.name}
      subtitle={`${event.venueName} • ${event.neighborhood}`}
      icon={<MapPin className="w-5 h-5 text-electricViolet-glow" />}
      maxWidth="lg"
      testId="event-detail-modal"
      closeButtonAriaLabel="Cerrar detalle del evento"
      noBodyPadding={true}
    >
      <div className="flex flex-col">
        {/* Flyer Hero */}
        <div className="relative h-44 sm:h-52 w-full overflow-hidden flex-shrink-0 bg-obsidian-deep" data-cinema-surface="true">
          <img
            src={event.flyerUrl}
            alt={event.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian-surface via-obsidian/45 to-transparent" />

          {/* Top Badges */}
          <div className="absolute top-3 left-3 flex items-center gap-2">
            {event.isHotTonight && (
              <StealthBadge
                variant="danger"
                size="sm"
                icon={<Flame className="w-3 h-3" />}
              >
                Hot tonight
              </StealthBadge>
            )}
            {event.hasDarkroom && (
              <StealthBadge
                variant="purple"
                size="sm"
                icon={<Moon className="w-3 h-3" />}
                className="bg-obsidian-deep/85"
              >
                Darkroom
              </StealthBadge>
            )}
          </div>

          {/* Hero Title */}
          <div className="absolute bottom-3 left-4 right-4">
            <h2 className="text-xl font-sans font-bold text-white tracking-[-0.015em] leading-tight drop-shadow-md">
              {event.name}
            </h2>
            <div className="flex items-center gap-1.5 text-xs font-sans text-neutral-300 mt-1">
              <MapPin className="w-3.5 h-3.5 text-electricViolet-glow flex-shrink-0" aria-hidden="true" />
              <span className="font-semibold text-white">{event.venueName}</span>
              <span className="text-neutral-500">•</span>
              <span>{event.neighborhood}</span>
            </div>
          </div>
        </div>

        {/* Event Body */}
        <div className="p-4 overflow-y-auto space-y-4">
          {/* Tactical Info Tiles */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
            <StealthCard
              tone="card"
              padding="sm"
              radius="md"
              elevated={false}
              className="flex items-center gap-2.5"
            >
              <Clock className="w-4 h-4 text-electricViolet-glow flex-shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <span className="text-[11px] text-glass-muted block font-sans">Horario</span>
                <span className="font-semibold text-glass-primary text-xs font-mono truncate block">
                  {event.timeRange}
                </span>
              </div>
            </StealthCard>

            <StealthCard
              tone="card"
              padding="sm"
              radius="md"
              elevated={false}
              className="flex items-center gap-2.5"
            >
              <Music className="w-4 h-4 text-purple-400 flex-shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <span className="text-[11px] text-glass-muted block font-sans">Género</span>
                <span className="font-semibold text-glass-primary text-xs font-sans truncate block">
                  {event.genre}
                </span>
              </div>
            </StealthCard>

            <StealthCard
              tone="card"
              padding="sm"
              radius="md"
              elevated={false}
              className="flex items-center gap-2.5 col-span-2 sm:col-span-1"
            >
              <DollarSign className="w-4 h-4 text-emerald-400 flex-shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <span className="text-[11px] text-glass-muted block font-sans">Entrada</span>
                <span className="font-semibold text-glass-primary text-xs font-sans truncate block">
                  {event.coverPriceEstimate || "A confirmar"}
                </span>
              </div>
            </StealthCard>
          </div>

          {/* Description */}
          <StealthCard tone="deep" padding="sm" radius="md" elevated={false}>
            <p className="text-xs font-sans text-glass-secondary leading-relaxed">
              {event.description}
            </p>
          </StealthCard>

          {/* Party Actions */}
          <GlassEffectUnion unionId={`event-actions-${event.id}`} shape="control" className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 bg-transparent p-0">
            <StealthButton
              type="button"
              variant={isGoing ? "mint" : "primary"}
              onClick={handleToggleRsvp}
              className="w-full"
            >
              {isGoing ? (
                <>
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>Confirmado: Voy esta noche ✓</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>Voy esta noche • Pre-matching</span>
                </>
              )}
            </StealthButton>

            {isCheckedInHere ? (
              <StealthCard
                tone="emerald"
                padding="none"
                radius="md"
                elevated={false}
                className="min-h-[44px] px-4 py-2.5 flex items-center justify-center gap-2 text-xs font-sans font-semibold text-emerald-300"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                <span>Estás presente en este evento</span>
              </StealthCard>
            ) : (
              <StealthButton
                type="button"
                variant="secondary"
                soundEffect="none"
                onClick={handleCheckin}
                className="w-full"
              >
                <Radio className="w-4 h-4 text-electricViolet-glow" aria-hidden="true" />
                <span>Estoy en el lugar • Marcar presencia</span>
              </StealthButton>
            )}
          </GlassEffectUnion>

          {/* Confirmed Attendees Gallery */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <span className="font-sans text-xs font-bold text-glass-primary tracking-[-0.01em] flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-electricViolet-glow" aria-hidden="true" />
                <span>¿Quién va hoy?</span>
              </span>
              <span className="text-xs font-sans text-glass-muted">
                <span className="font-mono font-semibold text-glass-secondary">
                  {event.activeAttendeesCount}
                </span>{" "}
                Vessels confirmados
              </span>
            </div>

            {attendeeProfiles.length === 0 ? (
              <StealthCard
                tone="deep"
                padding="md"
                radius="md"
                elevated={false}
                className="text-center text-glass-muted text-xs font-sans"
              >
                Sé el primero en confirmar asistencia para coordinar previa.
              </StealthCard>
            ) : (
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
                {attendeeProfiles.map((p) => (
                  <StealthButton
                    key={p.id}
                    type="button"
                    variant="surface"
                    onClick={() => setSelectedProfile(p)}
                    aria-label={`Ver perfil de ${p.codename}`}
                    data-cinema-surface="true"
                    className="relative aspect-[2/3] rounded-[14px] overflow-hidden bg-obsidian-card group shadow-[0_8px_24px_rgba(0,0,0,0.5)] p-0"
                  >
                    <img
                      src={p.avatarUrl}
                      alt={p.codename}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-obsidian-deep/95 via-transparent to-transparent" />
                    <div className="absolute bottom-1.5 left-1.5 right-1.5">
                      <span className="font-sans text-[11px] font-bold text-white block truncate tracking-[-0.01em]">
                        {p.codename}
                      </span>
                      <span className="font-sans text-[10px] text-electricViolet-glow block truncate">
                        {getRoleDisplayLabel(p.role, language)}
                      </span>
                    </div>
                  </StealthButton>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </StealthModal>
  );
};
