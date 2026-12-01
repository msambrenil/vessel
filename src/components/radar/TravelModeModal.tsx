"use client";

import React, { useMemo, useState } from "react";
import { Building2, Calendar, Crown, MapPin, Plane, Sparkles } from "lucide-react";
import {
  useLogistics,
  useRadarMatrixOptional,
  useSettings,
} from "@/context/VesselContext";
import { pickLang } from "@/lib/i18n/localize";
import {
  countActiveProfilesNearDestination,
  filterArgentinaDestinations,
  formatTripDateRange,
  TravelDestinationKind,
} from "@/lib/geo/argentinaDestinations";
import {
  AlertBanner,
  BrutalistButton,
  BrutalistInput,
  BrutalistModal,
  BrutalistSwitch,
  SegmentedTabGroup,
  StealthCard,
  TacticalBadge,
  TacticalSearchInput,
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
    updateTravelTripSchedule,
    resetTravelMode,
  } = useLogistics();
  const settings = useSettings();
  const { t, openUnlimitedModal } = settings;
  const language = settings?.language ?? "es";
  const isUnlimited = Boolean(settings?.isUnlimited);

  const radarCtx = useRadarMatrixOptional();
  const knownProfiles = useMemo(() => radarCtx?.profiles ?? [], [radarCtx?.profiles]);

  const [searchQuery, setSearchQuery] = useState("");
  const [kindFilter, setKindFilter] = useState<"all" | TravelDestinationKind>("all");

  const handleClose = onClose || closeTravelModal;

  const filteredDestinations = useMemo(
    () => filterArgentinaDestinations(searchQuery, kindFilter),
    [searchQuery, kindFilter]
  );

  const activeCountsById = useMemo(() => {
    const map = new Map<string, number>();
    for (const dest of filteredDestinations) {
      map.set(dest.id, countActiveProfilesNearDestination(knownProfiles, dest));
    }
    return map;
  }, [filteredDestinations, knownProfiles]);

  const tripDateSummary = formatTripDateRange(
    travelMode?.arrivalDate,
    travelMode?.departureDate,
    language
  );

  const todayIso = useMemo(() => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }, []);

  const handleAnnounceToggle = (checked: boolean) => {
    if (!isUnlimited) {
      openUnlimitedModal?.();
      return;
    }
    updateTravelTripSchedule?.({ announceTrip: checked });
  };

  return (
    <BrutalistModal
      isOpen={embedded || isTravelModalOpen}
      onClose={handleClose}
      embedded={embedded}
      icon={<Plane className="w-4 h-4 text-[var(--vessel-accent-ink)]" aria-hidden="true" />}
      title={t.tacticalSuite.unlimited.travelMode}
      subtitle={pickLang(
        language,
        "Explorá ciudades de Argentina o barrios antes de moverte",
        "Explore Argentine cities or neighborhoods before heading out",
        "Explore cidades da Argentina ou bairros antes de sair"
      )}
      maxWidth="xl"
      ariaLabel={t.tacticalSuite.unlimited.travelMode}
      contentClassName={embedded ? "space-y-4 text-xs" : "p-5 space-y-4 text-xs"}
    >
      {travelMode?.isActive && (
        <AlertBanner
          tone="warning"
          testId="travel-active-status-banner"
          icon={<Plane className="w-4 h-4" aria-hidden="true" />}
          title={pickLang(
            language,
            `Explorando ${travelMode.cityName}`,
            `Exploring ${travelMode.cityName}`,
            `Explorando ${travelMode.cityName}`
          )}
          description={
            tripDateSummary
              ? `${travelMode.province ? `${travelMode.province}, ` : ""}${travelMode.country} · ${tripDateSummary}`
              : `${travelMode.province ? `${travelMode.province}, ` : ""}${travelMode.country}`
          }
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
              {pickLang(language, "Restablecer GPS Real", "Restore Real GPS", "Restaurar GPS Real")}
            </BrutalistButton>
          }
        />
      )}

      {/* Buscador de ciudades y barrios + filtro rápido */}
      <div className="space-y-2.5">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
          <TacticalSearchInput
            testId="travel-destination-search"
            value={searchQuery}
            onChange={setSearchQuery}
            shape="capsule"
            placeholder={pickLang(
              language,
              "Buscar ciudad, provincia o barrio (ej. Río Cuarto, Palermo)...",
              "Search city, province or zone (e.g. Río Cuarto, Palermo)...",
              "Buscar cidade, província ou bairro..."
            )}
            ariaLabel={pickLang(
              language,
              "Buscar ciudad o zona en Argentina",
              "Search Argentine city or zone",
              "Buscar cidade ou região"
            )}
          />

          <SegmentedTabGroup<"all" | TravelDestinationKind>
            size="sm"
            variant="obsidian"
            testId="travel-kind-filter-tabs"
            ariaLabel={pickLang(language, "Tipo de destino", "Destination type", "Tipo de destino")}
            activeTab={kindFilter}
            onChange={setKindFilter}
            tabs={[
              {
                id: "all",
                label: pickLang(language, "Todas", "All", "Todas"),
              },
              {
                id: "city",
                label: pickLang(language, "Ciudades", "Cities", "Cidades"),
                icon: <Building2 className="w-3.5 h-3.5" />,
              },
              {
                id: "neighborhood",
                label: pickLang(language, "Barrios", "Zones", "Bairros"),
                icon: <MapPin className="w-3.5 h-3.5" />,
              },
            ]}
          />
        </div>

        <span className="font-sans text-xs font-semibold text-glass-secondary block">
          {pickLang(
            language,
            "Destinos disponibles en Argentina:",
            "Available destinations in Argentina:",
            "Destinos disponíveis na Argentina:"
          )}
        </span>

        {filteredDestinations.length > 0 ? (
          <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
            {filteredDestinations.map((city) => {
              const isCurrent =
                Boolean(travelMode?.isActive) && travelMode.cityName === city.name;
              const liveCount = activeCountsById.get(city.id) ?? 0;
              return (
                <BrutalistButton
                  key={city.id}
                  type="button"
                  variant={isCurrent ? "amber" : "glass"}
                  soundEffect="pulse"
                  data-testid={`travel-city-${city.id}`}
                  onClick={() => setTravelModeCity(city.name, city.country, city.coords)}
                  className={`!p-3 min-h-[52px] !rounded-xl !justify-start !text-left flex items-center gap-2.5 transition-all ${
                    isCurrent ? "font-bold" : "text-glass-primary"
                  }`}
                >
                  <TacticalBadge
                    variant={isCurrent ? "neutral" : city.kind === "neighborhood" ? "violet" : "amber"}
                    size="xs"
                    className={isCurrent ? "!bg-black/20 !text-white !ring-0" : ""}
                  >
                    {city.code}
                  </TacticalBadge>
                  <div className="truncate min-w-0 flex-1">
                    <div className="font-sans font-bold text-xs truncate">{city.name}</div>
                    <div
                      className={`text-[11px] font-sans truncate flex items-center gap-1.5 ${
                        isCurrent ? "text-white/85" : "text-glass-muted"
                      }`}
                    >
                      <span className="truncate">
                        {city.parentCity ? `${city.parentCity} · ${city.province}` : city.province}
                      </span>
                      {liveCount > 0 && (
                        <span
                          className={`font-semibold tabular-nums shrink-0 ${
                            isCurrent ? "text-white" : "text-[var(--vessel-sage-ink)]"
                          }`}
                        >
                          · {liveCount} {pickLang(language, "activos", "active", "ativos")}
                        </span>
                      )}
                    </div>
                  </div>
                </BrutalistButton>
              );
            })}
          </div>
        ) : (
          <StealthCard tone="card" padding="md" radius="lg" className="text-center text-glass-secondary">
            {pickLang(
              language,
              "No encontramos esa ciudad o barrio en la lista de Argentina.",
              "No matching Argentine city or neighborhood found.",
              "Nenhuma cidade ou bairro correspondente na Argentina."
            )}
          </StealthCard>
        )}
      </div>

      {/* Planificación de viaje: "Viajo pronto" */}
      <StealthCard
        tone="card"
        padding="md"
        radius="lg"
        data-testid="travel-trip-schedule-card"
        className="space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[var(--vessel-amber-ink)] shrink-0" aria-hidden="true" />
            <div>
              <h4 className="font-sans font-bold text-xs sm:text-sm text-glass-primary">
                {pickLang(
                  language,
                  "Viajo pronto (fechas opcionales)",
                  "Upcoming trip (optional dates)",
                  "Viajo em breve (datas opcionais)"
                )}
              </h4>
              <p className="text-[11px] font-sans text-glass-muted">
                {pickLang(
                  language,
                  "Avisá cuándo llegás al destino para coordinar antes de aterrizar.",
                  "Let locals know your dates to plan ahead of arrival.",
                  "Avise suas datas para combinar antes de chegar."
                )}
              </p>
            </div>
          </div>

          {!isUnlimited && (
            <TacticalBadge variant="amber" size="xs" icon={<Crown className="w-3 h-3" />}>
              Unlimited
            </TacticalBadge>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <BrutalistInput
            type="date"
            label={pickLang(language, "Fecha de llegada", "Arrival date", "Data de chegada")}
            min={todayIso}
            value={travelMode?.arrivalDate || ""}
            data-testid="travel-arrival-date-input"
            onChange={(e) =>
              updateTravelTripSchedule?.({
                arrivalDate: e.target.value || null,
              })
            }
          />
          <BrutalistInput
            type="date"
            label={pickLang(language, "Fecha de regreso", "Return date", "Data de retorno")}
            min={travelMode?.arrivalDate || todayIso}
            value={travelMode?.departureDate || ""}
            data-testid="travel-departure-date-input"
            onChange={(e) =>
              updateTravelTripSchedule?.({
                departureDate: e.target.value || null,
              })
            }
          />
        </div>

        <div className="pt-1 flex items-center justify-between gap-3">
          <div className="space-y-0.5 min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <Sparkles className="w-3.5 h-3.5 text-[var(--vessel-amber-ink)] shrink-0" aria-hidden="true" />
              <span className="font-sans font-semibold text-xs text-glass-primary">
                {pickLang(
                  language,
                  "Mostrar insignia “Viajo pronto” en mi perfil",
                  "Show “Traveling soon” badge on my profile",
                  "Mostrar selo “Viajando em breve” no perfil"
                )}
              </span>
            </div>
            {travelMode?.announceTrip && isUnlimited && travelMode?.isActive && (
              <p className="text-[11px] font-sans text-[var(--vessel-amber-ink)] font-medium">
                {pickLang(
                  language,
                  `Visible en tu tarjeta: Viaja a ${travelMode.cityName}${tripDateSummary ? ` · ${tripDateSummary}` : ""}`,
                  `Visible on your card: Trip to ${travelMode.cityName}${tripDateSummary ? ` · ${tripDateSummary}` : ""}`,
                  `Visível no card: Viaja para ${travelMode.cityName}${tripDateSummary ? ` · ${tripDateSummary}` : ""}`
                )}
              </p>
            )}
          </div>

          <BrutalistSwitch
            checked={Boolean(travelMode?.announceTrip && isUnlimited)}
            onChange={handleAnnounceToggle}
            variant="amber"
            aria-label={pickLang(
              language,
              "Mostrar insignia Viajo pronto en mi perfil",
              "Show Traveling soon badge on profile",
              "Mostrar selo Viajando em breve no perfil"
            )}
          />
        </div>
      </StealthCard>

      <p className="text-[11px] font-sans text-glass-muted leading-relaxed">
        Al activar Modo Viaje, el radar busca perfiles en la ciudad que elijas.
      </p>

      {embedded && !isUnlimited && (
        <AlertBanner
          tone="warning"
          icon={<Crown className="w-4 h-4" aria-hidden="true" />}
          title={pickLang(
            language,
            "Conectate antes de viajar con Vessel Unlimited",
            "Connect ahead of your trip with Vessel Unlimited",
            "Conecte-se antes de viajar com o Vessel Unlimited"
          )}
          description={pickLang(
            language,
            "Plan Free: podés explorar zonas cercanas y mandar pulsos. Unlimited desbloquea fotos nítidas a +10 km, chat directo y la insignia “Viajo pronto”.",
            "Free plan: browse nearby zones and send pulses. Unlimited unlocks sharp photos beyond 10 km, direct chat, and the “Traveling soon” badge.",
            "Plano grátis: explore bairros e envie toques. O Unlimited libera fotos nítidas a +10 km, chat direto e o selo “Viajando em breve”."
          )}
          actions={
            <BrutalistButton
              type="button"
              variant="amber"
              size="compact"
              onClick={() => openUnlimitedModal?.()}
              className="!rounded-full text-xs font-bold min-h-[38px]"
            >
              {pickLang(language, "Ver planes", "View plans", "Ver planos")}
            </BrutalistButton>
          }
        />
      )}
    </BrutalistModal>
  );
};
