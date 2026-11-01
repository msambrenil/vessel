"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useLogistics, useAuth, useSettings } from "@/context/VesselContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { ExitProtocolSelector } from "@/components/profile/ExitProtocolSelector";
import { SubstanceAtmosphereSelector } from "@/components/profile/SubstanceAtmosphereSelector";
import { Home, Clock, Sparkles, Flame, ChevronRight } from "lucide-react";
import {
  SectionHeroHeader,
  TacticalBadge,
  BrutalistSwitch,
  BrutalistInput,
  StealthChoiceChip,
  BrutalistButton,
} from "@/components/ui";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import { HostLivingArrangement } from "@/types/vessel";
import { hasHostingCapability } from "@/lib/geo/mobility";

export const LogisticsTab: React.FC = () => {
  const router = useRouter();
  const { myHostCard, updateMyHostCard } = useLogistics();
  const { myProfile, updateMyProfile } = useAuth();
  const { language } = useSettings();

  const handleTogglePlace = (hasPlace: boolean) => {
    updateMyHostCard({ hasPlace });
    if (updateMyProfile) {
      if (hasPlace && !hasHostingCapability(myProfile?.mobility)) {
        updateMyProfile({ mobility: "Pongo casa 🏠" });
      } else if (!hasPlace && hasHostingCapability(myProfile?.mobility)) {
        updateMyProfile({ mobility: "Voy a la tuya / Viajo 🚗" });
      }
    }
  };

  return (
    <div className="space-y-4 animate-fade-in">
      {/* =========================================================================
          1. ¿CÓMO ES MI CASA? (LOGÍSTICA INTEGRADA DIRECTA)
          ========================================================================= */}
      <div className="satin-surface-card rounded-[20px] p-4 sm:p-5 border-0 space-y-4 shadow-card-elevation text-glass-primary">
        <SectionHeroHeader
          title={language === "es" ? "¿CÓMO ES MI CASA?" : "HOW IS MY PLACE?"}
          tag={
            myHostCard.hasPlace
              ? (language === "es" ? "PONGO CASA" : "CAN HOST")
              : (language === "es" ? "VOY YO" : "MOBILE")
          }
          subtitle={
            language === "es"
              ? "Convivencia, comodidades y cosas listas para el encuentro sin vueltas"
              : "Living setup, amenities, and supplies for smooth encounters"
          }
          variant="amber"
          icon={<Home className="w-4 h-4 text-amber-400" />}
        />

        {/* Disponibilidad de Lugar (Switch Táctico 1-Tap) */}
        <div className="p-3.5 satin-well-input rounded-[20px] border-0 shadow-card-elevation">
          <BrutalistSwitch
            checked={Boolean(myHostCard.hasPlace)}
            onChange={handleTogglePlace}
            variant="emerald"
            label={language === "es" ? "Tengo lugar / Pongo casa" : "I have a place / Can host"}
            description={
              myHostCard.hasPlace
                ? (language === "es"
                    ? "Puedo recibir en mi casa o departamento"
                    : "Can host at my place")
                : (language === "es"
                    ? "No tengo lugar para recibir, voy yo o coordinamos"
                    : "Cannot host, I travel or meet outside")
            }
          />
        </div>

        {/* Convivencia y Privacidad */}
        <div className="space-y-2">
          <label className="text-xs font-mono font-bold text-glass-primary flex items-center gap-1.5">
            <span>👤</span>
            <span>{language === "es" ? "¿Con quién vivís?" : "Living arrangement"}</span>
          </label>
          <div className="grid grid-cols-2 gap-2">
            {[
              {
                key: "solo" as HostLivingArrangement,
                label: language === "es" ? "Vivo solo" : "Live alone",
                icon: "👤",
              },
              {
                key: "roommates" as HostLivingArrangement,
                label: language === "es" ? "Con compas" : "Roommates",
                icon: "👥",
              },
              {
                key: "partner_aware" as HostLivingArrangement,
                label: language === "es" ? "En pareja" : "Partner aware",
                icon: "🤝",
              },
              {
                key: "hotel" as HostLivingArrangement,
                label: language === "es" ? "Hotel / Alojamiento" : "Hotel / Airbnb",
                icon: "🏨",
              },
            ].map((item) => {
              const isSelected = myHostCard.livingArrangement === item.key;
              return (
                <StealthChoiceChip
                  key={item.key}
                  selected={isSelected}
                  variant="amber"
                  size="sm"
                  onClick={() => {
                    audioEngine.playPulse();
                    updateMyHostCard({ livingArrangement: item.key });
                  }}
                  label={
                    <span className="flex items-center gap-2">
                      <span className="text-sm">{item.icon}</span>
                      <span className="truncate">{item.label}</span>
                    </span>
                  }
                />
              );
            })}
          </div>
        </div>

        {/* Comodidades Clave (Amenities) */}
        <div className="space-y-2">
          <label className="text-xs font-mono font-bold text-glass-primary flex items-center gap-1.5">
            <span>🚿</span>
            <span>{language === "es" ? "Comodidades del depto" : "Space amenities"}</span>
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {[
              {
                key: "showerReady" as const,
                label: language === "es" ? "Ducha lista" : "Shower ready",
                icon: "🚿",
              },
              {
                key: "cleanTowels" as const,
                label: language === "es" ? "Toallas limpias" : "Clean towels",
                icon: "🧼",
              },
              {
                key: "acOrHeating" as const,
                label: language === "es" ? "Aire / Calefa" : "AC / Heating",
                icon: "❄️",
              },
              {
                key: "elevator" as const,
                label: language === "es" ? "Ascensor" : "Elevator",
                icon: "🛗",
              },
              {
                key: "easyParking" as const,
                label: language === "es" ? "Estacionamiento" : "Parking",
                icon: "🅿️",
              },
            ].map((amenity) => {
              const isActive = Boolean(myHostCard.amenities?.[amenity.key]);
              return (
                <StealthChoiceChip
                  key={amenity.key}
                  selected={isActive}
                  variant="amber"
                  size="sm"
                  onClick={() => {
                    audioEngine.playPulse();
                    updateMyHostCard({
                      amenities: {
                        ...myHostCard.amenities,
                        [amenity.key]: !isActive,
                      },
                    });
                  }}
                  label={
                    <span className="flex items-center justify-between w-full">
                      <span className="flex items-center gap-1.5 truncate">
                        <span>{amenity.icon}</span>
                        <span className="truncate">{amenity.label}</span>
                      </span>
                      <span className={`text-[10px] font-bold ml-1 ${isActive ? "text-amber-400" : "text-neutral-500"}`}>
                        {isActive ? (language === "es" ? "SÍ" : "YES") : "NO"}
                      </span>
                    </span>
                  }
                />
              );
            })}
          </div>
        </div>

        {/* Insumos Listos para el Encuentro (Supplies) */}
        <div className="space-y-2">
          <label className="text-xs font-mono font-bold text-glass-primary flex items-center gap-1.5">
            <span>🛡️</span>
            <span>{language === "es" ? "Cosas a mano en casa" : "Supplies ready"}</span>
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              {
                key: "condoms" as const,
                label: language === "es" ? "Preservativos" : "Condoms",
                icon: "🛡️",
              },
              {
                key: "lube" as const,
                label: language === "es" ? "Geles / Lube" : "Lube",
                icon: "💧",
              },
              {
                key: "poppers" as const,
                label: language === "es" ? "Poppers" : "Poppers",
                icon: "⚡",
              },
              {
                key: "wipes" as const,
                label: language === "es" ? "Toallitas" : "Wipes",
                icon: "🧻",
              },
            ].map((supply) => {
              const isActive = Boolean(myHostCard.supplies?.[supply.key]);
              return (
                <StealthChoiceChip
                  key={supply.key}
                  selected={isActive}
                  variant="violet"
                  size="sm"
                  onClick={() => {
                    audioEngine.playPulse();
                    updateMyHostCard({
                      supplies: {
                        ...myHostCard.supplies,
                        [supply.key]: !isActive,
                      },
                    });
                  }}
                  label={
                    <span className="flex flex-col items-center justify-center gap-1 text-center w-full">
                      <span className="text-base">{supply.icon}</span>
                      <span className="truncate text-xs">{supply.label}</span>
                    </span>
                  }
                />
              );
            })}
          </div>
        </div>

        {/* Instrucciones / Notas de Llegada */}
        <div className="space-y-1.5">
          <BrutalistInput
            label={
              language === "es"
                ? "Instrucciones de llegada (Opcional)"
                : "Arrival notes (Optional)"
            }
            placeholder={
              language === "es"
                ? "Ej: Timbre 4B, ascensor al fondo, depto silencioso..."
                : "E.g., Buzzer 4B, elevator in the back, quiet apartment..."
            }
            value={myHostCard.notes || ""}
            onChange={(e) => updateMyHostCard({ notes: e.target.value })}
          />
        </div>
      </div>

      {/* =========================================================================
          2. ENLACE DIRECTO A MORBOS Y FETICHES (DESACOPLADO SIN DUPLICACIÓN)
          ========================================================================= */}
      <div className="satin-surface-card rounded-[20px] p-4 sm:p-5 border-0 flex items-center justify-between gap-3 shadow-card-elevation text-glass-primary">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-bloodNeon/15 text-bloodNeon border-0 flex items-center justify-center shrink-0 shadow-sm">
            <Flame className="w-5 h-5 fill-current" />
          </div>
          <div className="min-w-0 space-y-0.5">
            <div className="flex items-center gap-2">
              <h4 className="text-xs sm:text-sm font-sans font-bold text-glass-primary tracking-wide">
                {language === "es" ? "Tus Morbos y Fetiches" : "Your Kinks & Desires"}
              </h4>
              <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded-full bg-bloodNeon/20 text-bloodNeon">
                {language === "es" ? "SECCIÓN PROPIA" : "DEDICATED"}
              </span>
            </div>
            <p className="text-[11px] text-glass-secondary font-sans truncate">
              {language === "es"
                ? "Configurá tus prácticas y fetiches en la pestaña dedicada con coincidencia ciega."
                : "Manage your kinks and practices in the dedicated blind-matching tab."}
            </p>
          </div>
        </div>

        <BrutalistButton
          type="button"
          variant="ghost"
          size="compact"
          onClick={() => {
            audioEngine.playPulse();
            safeStartViewTransition(() => {
              router.push("/account/kinks");
            });
          }}
          className="text-xs font-sans font-bold text-bloodNeon hover:text-white shrink-0 flex items-center gap-1 border-0"
        >
          <span>{language === "es" ? "Ver Morbos" : "View Kinks"}</span>
          <ChevronRight className="w-4 h-4" />
        </BrutalistButton>
      </div>

      {/* =========================================================================
          3. PROTOCOLO DE SALIDA ACORDADO (PRE-FLIGHT)
          ========================================================================= */}
      <div className="satin-surface-card rounded-[20px] p-4 sm:p-5 border-0 space-y-3.5 shadow-card-elevation text-glass-primary">
        <SectionHeroHeader
          title={language === "es" ? "PROTOCOLO DE SALIDA // TIEMPOS CLAROS" : "EXIT PROTOCOL // CLEAR TIME"}
          tag={language === "es" ? "ACUERDO PREVIO" : "PRE-AGREEMENT"}
          subtitle={
            language === "es"
              ? "Evitá situaciones incómodas acordando cómo termina el encuentro de antemano"
              : "Avoid awkward moments by agreeing on how the encounter concludes"
          }
          variant="violet"
          icon={<Clock className="w-4 h-4 text-electricViolet-glow" />}
        />
        <div className="p-3.5 satin-well-input border-0 rounded-[14px]">
          <ExitProtocolSelector />
        </div>
      </div>

      {/* =========================================================================
          4. ATMÓSFERA DE SUSTANCIAS Y CONSUMO
          ========================================================================= */}
      <div className="satin-surface-card rounded-[20px] p-4 sm:p-5 border-0 space-y-3.5 shadow-card-elevation text-glass-primary">
        <SectionHeroHeader
          title={language === "es" ? "ATMÓSFERA Y CONSUMO // ZERO-KNOWLEDGE" : "SUBSTANCE ATMOSPHERE // ZERO-KNOWLEDGE"}
          tag={language === "es" ? "DISCRECIÓN TOTAL" : "ZERO-KNOWLEDGE"}
          subtitle={
            language === "es"
              ? "Sintonía de contexto (alcohol, humo, chill o sobriedad) sin revelar nada en tu perfil público"
              : "Context alignment (alcohol, 420, chill, or sober) without exposing anything publicly"
          }
          variant="mint"
          icon={<Sparkles className="w-4 h-4 text-mintNeon" />}
        />
        <div className="p-3.5 satin-well-input border-0 rounded-[14px]">
          <SubstanceAtmosphereSelector />
        </div>
      </div>
    </div>
  );
};
