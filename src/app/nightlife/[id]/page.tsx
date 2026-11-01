"use client";

import React, { useCallback, useMemo } from "react";
import { useRouter, useParams } from "next/navigation";
import {
  ArrowLeft,
  MapPin,
  Clock,
  Music,
  Users,
  Check,
  Radio,
  Sparkles,
  Building2,
} from "lucide-react";
import {
  useLogistics,
  useRadarMatrix,
  useAuth,
  useSettings,
} from "@/context/VesselContext";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  StealthButton,
  StealthBadge,
  StealthCard,
  SubrouteGlassHeader,
  GlassEffectUnion,
} from "@/components/ui";

interface NightlifeEventDetailPageProps {
  params?: Promise<{ id: string }>;
}

export default function NightlifeEventDetailPage({
  params,
}: NightlifeEventDetailPageProps) {
  const router = useRouter();
  const routeParams = useParams();
  const rawId = routeParams?.id;
  const eventId = Array.isArray(rawId) ? rawId[0] : (rawId as string) || "";

  const { nightlifeEvents, toggleEventRsvp, checkInToEvent, activeCheckin } =
    useLogistics();
  const { profiles, setSelectedProfile } = useRadarMatrix();
  const { currentUserUid } = useAuth();
  const { language } = useSettings();

  const event = useMemo(() => {
    return nightlifeEvents.find((e) => e.id === eventId);
  }, [nightlifeEvents, eventId]);

  const handleBack = useCallback(() => {
    safeStartViewTransition(() => {
      router.push("/nightlife");
    });
  }, [router]);

  const isGoing = useMemo(() => {
    if (!event) return false;
    return (
      event.confirmedAttendees.includes("my-user-id") ||
      event.confirmedAttendees.includes(currentUserUid)
    );
  }, [event, currentUserUid]);

  const isCheckedInHere = activeCheckin?.eventId === event?.id;

  const handleToggleRsvp = () => {
    if (!event) return;
    audioEngine.playPulse();
    toggleEventRsvp(event.id);
  };

  const handleCheckin = () => {
    if (!event) return;
    audioEngine.playSignalSent();
    checkInToEvent(event.id, "dancefloor");
  };

  const attendeeProfiles = useMemo(() => {
    if (!event) return [];
    return profiles.filter((p) => event.confirmedAttendees.includes(p.id));
  }, [event, profiles]);

  if (!event) {
    return (
      <div className="w-full min-h-[100dvh] bg-transparent text-glass-primary flex flex-col items-center justify-center p-4">
        <p className="text-sm text-glass-secondary mb-4 font-sans">
          {language === "es"
            ? "No se encontró el evento o fiesta."
            : "Event or party not found."}
        </p>
        <StealthButton variant="ghost" onClick={handleBack}>
          {language === "es" ? "Volver a Noche Viva" : "Back to Nightlife"}
        </StealthButton>
      </div>
    );
  }

  return (
    <div className="w-full min-h-[100dvh] bg-transparent text-glass-primary flex flex-col font-sans">
      {/* Header Sticky Canónico de Subruta Liquid Glass */}
      <SubrouteGlassHeader
        title={event.name}
        subtitle={`${event.venueName} • ${event.neighborhood}`}
        onBack={handleBack}
        backLabel={language === "es" ? "Noche Viva" : "Nightlife"}
        backAriaLabel={language === "es" ? "Volver a Noche Viva" : "Back to Nightlife"}
        icon={<Building2 className="w-4 h-4 text-electricViolet-glow" />}
        rightAction={
          event.genre ? (
            <StealthBadge variant="purple" size="xs">
              {event.genre.toUpperCase()}
            </StealthBadge>
          ) : null
        }
      />

      {/* Cuerpo principal */}
      <main className="flex-1 overflow-y-auto p-4 space-y-4 max-w-4xl lg:max-w-5xl mx-auto w-full custom-scrollbar">
        {/* Tarjeta de Ficha */}
        <StealthCard
          tone="card"
          padding="lg"
          radius="xl"
          elevated={false}
          className="space-y-4"
        >
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-electricViolet/15 text-electricViolet-glow">
                <Building2 className="w-5 h-5" />
              </span>
              <div>
                <h2 className="text-base font-bold text-glass-primary tracking-[-0.01em]">
                  {event.name}
                </h2>
                <span className="text-xs text-glass-secondary">{event.address}</span>
              </div>
            </div>
            <StealthBadge variant="purple" size="sm">
              {event.genre}
            </StealthBadge>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="satin-well-input p-3 rounded-xl flex items-center gap-2">
              <Clock className="w-4 h-4 text-glass-secondary shrink-0" />
              <div>
                <span className="text-glass-secondary/70 block text-[10px]">
                  {language === "es" ? "HORARIO" : "TIME"}
                </span>
                <span className="text-glass-primary font-medium">
                  {event.timeRange}
                </span>
              </div>
            </div>

            <div className="satin-well-input p-3 rounded-xl flex items-center gap-2">
              <Users className="w-4 h-4 text-glass-secondary shrink-0" />
              <div>
                <span className="text-glass-secondary/70 block text-[10px]">
                  {language === "es" ? "CONFIRMADOS" : "ATTENDING"}
                </span>
                <span className="text-glass-primary font-medium">
                  {event.confirmedAttendees.length} personas
                </span>
              </div>
            </div>
          </div>

          {/* Botones de Acción: RSVP y Check-in */}
          <GlassEffectUnion unionId={`nightlife-actions-${event.id}`} shape="control" className="flex flex-col sm:flex-row gap-2 pt-2 bg-transparent p-0">
            <StealthButton
              variant={isGoing ? "primary" : "secondary"}
              size="default"
              soundEffect="none"
              onClick={handleToggleRsvp}
              className="flex-1"
            >
              <Check className="w-4 h-4" />
              <span>
                {isGoing
                  ? language === "es"
                    ? "Voy a ir ✓"
                    : "Attending ✓"
                  : language === "es"
                  ? "Anotarme que voy"
                  : "RSVP I'm going"}
              </span>
            </StealthButton>

            <StealthButton
              variant={isCheckedInHere ? "mint" : "ghost"}
              size="default"
              soundEffect="none"
              onClick={handleCheckin}
              className="flex-1"
            >
              <Radio className="w-4 h-4" />
              <span>
                {isCheckedInHere
                  ? language === "es"
                    ? "Check-in activo"
                    : "Checked in"
                  : language === "es"
                  ? "Hacer Check-in acá"
                  : "Check-in here"}
              </span>
            </StealthButton>
          </GlassEffectUnion>
        </StealthCard>

        {/* Quiénes van de la comunidad */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-glass-primary tracking-[-0.01em]">
              {language === "es"
                ? `Van de la comunidad (${attendeeProfiles.length})`
                : `Community attending (${attendeeProfiles.length})`}
            </h3>
            <span className="text-xs text-glass-secondary">
              {language === "es" ? "Perfiles visibles" : "Visible profiles"}
            </span>
          </div>

          {attendeeProfiles.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {attendeeProfiles.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setSelectedProfile(p);
                    safeStartViewTransition(() => {
                      router.push(`/radar/${p.id}`);
                    });
                  }}
                  className="p-2.5 rounded-xl satin-surface-card hover:bg-white/10 dark:hover:bg-neutral-800/60 active:scale-[0.98] transition-all flex items-center gap-2.5 text-left border-0 cursor-pointer"
                >
                  <img
                    src={p.avatarUrl}
                    alt={p.codename}
                    className="w-9 h-9 rounded-full object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-glass-primary block truncate">
                      {p.codename}
                    </span>
                    <span className="text-[10px] text-glass-secondary block truncate">
                      {p.role}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="p-6 rounded-xl satin-surface-card text-center">
              <p className="text-xs text-glass-secondary">
                {language === "es"
                  ? "Sé el primero en confirmar que vas a esta fiesta."
                  : "Be the first to RSVP for this party."}
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
