"use client";

import React, { useMemo } from "react";
import { useParams, useRouter } from "@/lib/navigation/router";
import {
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  Disc3,
  EyeOff,
  Flame,
  Navigation,
  Ticket,
  Users,
} from "lucide-react";
import { useAuth, useLogistics, useRadarMatrix, useSettings } from "@/context/VesselContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { pickLang } from "@/lib/i18n/localize";
import {
  BrutalistButton,
  EmptyState,
  InfoMetricTile,
  StealthCard,
  SubrouteGlassHeader,
  TacticalAvatar,
  TacticalBadge,
} from "@/components/ui";

export default function NightlifeEventDetailPage() {
  const router = useRouter();
  const routeParams = useParams();
  const eventId =
    typeof routeParams?.id === "string"
      ? routeParams.id
      : Array.isArray(routeParams?.id)
      ? routeParams.id[0]
      : "";

  const {
    nightlifeEvents,
    activeCheckin,
    toggleEventRsvp,
    checkInToEvent,
    checkOutOfEvent,
  } = useLogistics();
  const { profiles, setSelectedProfile } = useRadarMatrix();
  const { currentUserUid } = useAuth();
  const { featureFlags, language } = useSettings();

  const event = useMemo(() => {
    const list = Array.isArray(nightlifeEvents) ? nightlifeEvents : [];
    return list.find((ev) => ev.id === eventId) || null;
  }, [nightlifeEvents, eventId]);

  const confirmedProfiles = useMemo(() => {
    if (!event || !Array.isArray(profiles)) return [];
    return profiles.filter((p) => event.confirmedAttendees.includes(p.id));
  }, [event, profiles]);

  if (!featureFlags?.nocheVivaEnabled) {
    return (
      <div className="flex min-h-[100dvh] w-full flex-col items-center justify-center px-4 py-12">
        <EmptyState
          icon={<Disc3 className="h-6 w-6" />}
          iconTone="violet"
          title={pickLang(
            language,
            "Noche Viva desactivada",
            "Nightlife disabled",
            "Vida Noturna desativada"
          )}
          description={pickLang(
            language,
            "Esta sección se activa desde el panel de administración.",
            "This section is managed from the admin panel.",
            "Esta seção é ativada pelo painel administrativo."
          )}
          actions={
            <BrutalistButton
              type="button"
              variant="primary"
              size="md"
              onClick={() => router.push("/radar")}
              className="min-h-[44px] rounded-full px-5"
            >
              {pickLang(
                language,
                "Volver al Radar",
                "Back to Radar",
                "Voltar ao Radar"
              )}
            </BrutalistButton>
          }
        />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="flex min-h-[100dvh] w-full flex-col">
        <SubrouteGlassHeader
          title={pickLang(language, "Detalle del evento", "Event details", "Detalhes do evento")}
          subtitle={pickLang(language, "Noche Viva", "Nightlife", "Vida Noturna")}
          onBack={() => router.push("/nightlife")}
          backLabel={pickLang(language, "Volver", "Back", "Voltar")}
        />
        <main className="flex-1 w-full max-w-[2200px] mx-auto px-3.5 sm:px-6 lg:px-8 py-8 pb-24">
          <EmptyState
            icon={<Calendar className="h-6 w-6" />}
            iconTone="amber"
            title={pickLang(language, "Evento no encontrado", "Event not found", "Evento não encontrado")}
            description={pickLang(
              language,
              "Este evento ya terminó o dejó de estar activo en la cartelera de Noche Viva.",
              "This event has ended or is no longer active in Nightlife.",
              "Este evento já terminou ou não está mais ativo na programação de Vida Noturna."
            )}
            actions={
              <BrutalistButton
                type="button"
                variant="primary"
                size="md"
                onClick={() => router.push("/nightlife")}
                className="min-h-[44px] rounded-full px-5"
              >
                {pickLang(language, "Volver a Noche Viva", "Back to Nightlife", "Voltar para Vida Noturna")}
              </BrutalistButton>
            }
          />
        </main>
      </div>
    );
  }

  const isCheckedInHere = activeCheckin?.eventId === event.id;
  const isRsvped =
    event.confirmedAttendees.includes("my-user-id") ||
    (Boolean(currentUserUid) &&
      event.confirmedAttendees.includes(currentUserUid));

  return (
    <div className="flex min-h-[100dvh] w-full flex-col">
      <SubrouteGlassHeader
        title={event.name}
        subtitle={`${event.venueName} • ${event.neighborhood}`}
        icon={<Flame className="h-4 w-4 text-[var(--vessel-crimson-ink)]" />}
        onBack={() => router.push("/nightlife")}
        backLabel={pickLang(language, "Noche Viva", "Nightlife", "Vida Noturna")}
      />

      <main className="flex-1 w-full max-w-[2200px] mx-auto px-3.5 sm:px-6 lg:px-8 py-4 space-y-4 pb-28">
      {/* 1. Cinema Hero Card */}
      <StealthCard
        tone="card"
        padding="none"
        radius="xl"
        className="overflow-hidden"
      >
        <div
          data-cinema-surface="true"
          className="relative h-52 w-full overflow-hidden bg-gradient-to-br from-[#1b1224] via-[#120d17] to-[#261116] sm:h-60"
        >
          {event.flyerUrl ? (
            <img
              src={event.flyerUrl}
              alt={event.name}
              className="h-full w-full object-cover"
            />
          ) : null}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/15" />

          <div className="absolute inset-x-0 bottom-0 flex flex-col gap-2 p-4 sm:p-5">
            <div className="flex flex-wrap items-center gap-1.5">
              {event.isHotTonight && (
                <TacticalBadge
                  cinema
                  variant="blood"
                  size="sm"
                  pulse
                  icon={<Flame className="h-3 w-3" />}
                >
                  {pickLang(language, "Alta demanda", "High demand", "Alta procura")}
                </TacticalBadge>
              )}
              {event.hasDarkroom && (
                <TacticalBadge
                  cinema
                  variant="violet"
                  size="sm"
                  icon={<EyeOff className="h-3 w-3" />}
                >
                  {pickLang(language, "Cuarto oscuro", "Darkroom", "Darkroom")}
                </TacticalBadge>
              )}
              <TacticalBadge cinema variant="neutral" size="sm">
                {event.genre}
              </TacticalBadge>
            </div>

            <h1 className="text-xl font-bold leading-tight text-white">
              {event.name}
            </h1>
            <p className="text-xs font-medium text-white/80">
              {event.venueName} · {event.address}, {event.neighborhood}
            </p>
          </div>
        </div>

        <div className="p-4 sm:p-5">
          <p className="text-sm leading-relaxed text-glass-secondary">
            {event.description}
          </p>
        </div>
      </StealthCard>

      {/* 2. Key Metrics Grid */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <InfoMetricTile
          tone="amber"
          icon={<Clock className="h-4 w-4" />}
          label={pickLang(language, "Horario", "Schedule", "Horário")}
          value={event.timeRange}
          sublabel={event.dateLabel}
        />

        <InfoMetricTile
          tone="emerald"
          icon={<Users className="h-4 w-4" />}
          label={pickLang(language, "Confirmados", "Confirmed", "Confirmados")}
          value={`${event.confirmedAttendees.length} ${pickLang(language, "personas", "people", "pessoas")}`}
          sublabel={`${event.activeAttendeesCount} ${pickLang(language, "activos ahora", "active now", "ativos agora")}`}
        />

        {event.coverPriceEstimate ? (
          <InfoMetricTile
            tone="violet"
            icon={<Ticket className="h-4 w-4" />}
            label={pickLang(language, "Entrada estimada", "Estimated cover", "Entrada estimada")}
            value={event.coverPriceEstimate}
            sublabel={pickLang(language, "Valores de puerta", "Door pricing", "Valores na porta")}
          />
        ) : (
          <InfoMetricTile
            tone="violet"
            icon={<Navigation className="h-4 w-4" />}
            label={pickLang(language, "Ubicación", "Location", "Localização")}
            value={event.neighborhood}
            sublabel={event.city}
          />
        )}

        <InfoMetricTile
          tone="default"
          icon={<Disc3 className="h-4 w-4" />}
          label={pickLang(language, "Escena", "Scene", "Cena")}
          value={event.genre}
          sublabel={
            event.hasDarkroom
              ? pickLang(language, "Con cuarto oscuro", "With darkroom", "Com darkroom")
              : event.city
          }
        />
      </div>

      {/* 3. Primary Actions Bar (>=44px) */}
      <StealthCard
        tone="glass"
        padding="md"
        radius="xl"
        className="flex flex-col gap-2 sm:flex-row"
      >
        <BrutalistButton
          type="button"
          variant={isCheckedInHere ? "crimson" : "primary"}
          size="md"
          onClick={() => {
            audioEngine.playPulse();
            if (isCheckedInHere) {
              checkOutOfEvent();
            } else {
              checkInToEvent(event.id, "dancefloor", false);
            }
          }}
          className="min-h-[44px] flex-1 rounded-xl text-sm font-semibold"
        >
          <Flame className="h-4 w-4" />
          <span>
            {isCheckedInHere
              ? pickLang(language, "Salir del check-in", "Check out", "Sair do check-in")
              : pickLang(language, "Hacer check-in en vivo", "Live check-in", "Fazer check-in ao vivo")}
          </span>
        </BrutalistButton>

        <BrutalistButton
          type="button"
          variant={isRsvped ? "mint" : "glass"}
          size="md"
          onClick={() => {
            audioEngine.playPulse();
            toggleEventRsvp(event.id);
          }}
          className="min-h-[44px] flex-1 rounded-xl text-sm font-semibold"
        >
          <CheckCircle2 className="h-4 w-4" />
          <span>
            {isRsvped
              ? pickLang(language, "Asistencia confirmada", "Going (confirmed)", "Presença confirmada")
              : pickLang(language, "Voy a ir", "I'm going", "Eu vou")}
          </span>
        </BrutalistButton>
      </StealthCard>

      {/* 4. Confirmed Attendees Preview */}
      <section className="flex flex-col gap-3" aria-label={pickLang(language, "Perfiles confirmados", "Confirmed profiles", "Perfis confirmados")}>
        <div className="flex items-center justify-between px-1">
          <h2 className="text-sm font-bold text-glass-primary">
            {pickLang(language, "Quiénes van a esta fecha", "Who's going tonight", "Quem vai nessa festa")}
          </h2>
          <span className="text-xs font-medium text-glass-muted tabular-nums">
            {confirmedProfiles.length}{" "}
            {confirmedProfiles.length === 1
              ? pickLang(language, "perfil visible", "visible profile", "perfil visível")
              : pickLang(language, "perfiles visibles", "visible profiles", "perfis visíveis")}
          </span>
        </div>

        {confirmedProfiles.length === 0 ? (
          <StealthCard tone="card" padding="md" radius="xl">
            <p className="text-xs text-glass-secondary">
              {pickLang(
                language,
                "Todavía no hay perfiles públicos visibles para este evento. Confirmá tu asistencia para aparecer primero.",
                "No public profiles visible for this event yet. Confirm attendance to appear first.",
                "Ainda não há perfis públicos visíveis para este evento. Confirme sua presença para aparecer primeiro."
              )}
            </p>
          </StealthCard>
        ) : (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {confirmedProfiles.map((profile) => (
              <StealthCard
                key={profile.id}
                as="button"
                type="button"
                interactive
                tone="card"
                padding="sm"
                radius="xl"
                onClick={() => {
                  audioEngine.playPulse();
                  setSelectedProfile?.(profile);
                  router.push(`/radar/${profile.id}`);
                }}
                className="flex min-h-[56px] w-full items-center justify-between gap-3 text-left"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <TacticalAvatar
                    src={profile.avatarUrl}
                    alt={profile.codename}
                    codename={profile.codename}
                    size="sm"
                    bodyState={profile.bodyState}
                    borderVariant="violet"
                  />
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate text-sm font-bold text-glass-primary">
                      {profile.codename}
                    </span>
                    <span className="truncate text-xs text-glass-secondary tabular-nums">
                      {profile.age} {pickLang(language, "años", "yo", "anos")} · {profile.role}
                    </span>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-glass-muted" />
              </StealthCard>
            ))}
          </div>
        )}
      </section>
      </main>
    </div>
  );
}
