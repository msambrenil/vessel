"use client";

import React from "react";
import { useLogistics, useAuth, useSettings } from "@/context/VesselContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { ExitProtocolSelector } from "@/components/profile/ExitProtocolSelector";
import { Home, Clock } from "lucide-react";
import {
  SectionHeroHeader,
  BrutalistSwitch,
  BrutalistInput,
  StealthChoiceChip,
} from "@/components/ui";
import { HostLivingArrangement } from "@/types/vessel";
import { hasHostingCapability } from "@/lib/geo/mobility";
import { pickLang } from "@/lib/i18n/translations";

export const LogisticsTab: React.FC = () => {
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
          1. ¿CÓMO ES MI CASA & LOGÍSTICA? (UNIFICADO)
          ========================================================================= */}
      <div className="satin-surface-card rounded-[20px] p-4 sm:p-5 border-0 space-y-4 shadow-card-elevation text-glass-primary">
        <SectionHeroHeader
          title={pickLang(language, "¿CÓMO ES MI CASA?", "HOW IS MY PLACE?", "COMO É O MEU LOCAL?")}
          tag={
            myHostCard.hasPlace
              ? pickLang(language, "PONGO CASA", "CAN HOST", "TENHO LOCAL")
              : pickLang(language, "VOY YO", "MOBILE", "POSSO IR")
          }
          subtitle={pickLang(
            language,
            "Convivencia, comodidades y cosas listas para el encuentro sin vueltas",
            "Living setup, amenities, and supplies for smooth encounters",
            "Convivência, comodidades e o que tem pronto para o encontro"
          )}
          variant="amber"
          icon={<Home className="w-4 h-4 text-amber-400" />}
        />

        {/* Disponibilidad de Lugar (Switch Táctico 1-Tap) */}
        <div className="p-3.5 satin-well-input rounded-[20px] border-0 shadow-card-elevation">
          <BrutalistSwitch
            checked={Boolean(myHostCard.hasPlace)}
            onChange={handleTogglePlace}
            variant="emerald"
            label={pickLang(language, "Tengo lugar / Pongo casa", "I have a place / Can host", "Tenho local / Recebo")}
            description={
              myHostCard.hasPlace
                ? pickLang(
                    language,
                    "Puedo recibir en mi casa o departamento",
                    "Can host at my place",
                    "Posso receber na minha casa ou apê"
                  )
                : pickLang(
                    language,
                    "No tengo lugar para recibir, voy yo o coordinamos",
                    "Cannot host, I travel or meet outside",
                    "Não posso receber, vou até você ou combinamos"
                  )
            }
          />
        </div>

        {/* Convivencia y Privacidad */}
        <div className="space-y-2">
          <label className="text-xs font-mono font-bold text-glass-primary flex items-center gap-1.5">
            <span>👤</span>
            <span>{pickLang(language, "¿Con quién vivís?", "Living arrangement", "Com quem você mora?")}</span>
          </label>
          <div className="grid grid-cols-2 gap-2">
            {[
              {
                key: "solo" as HostLivingArrangement,
                label: pickLang(language, "Vivo solo", "Live alone", "Moro sozinho"),
                icon: "👤",
              },
              {
                key: "roommates" as HostLivingArrangement,
                label: pickLang(language, "Con compas", "Roommates", "Com colegas"),
                icon: "👥",
              },
              {
                key: "partner_aware" as HostLivingArrangement,
                label: pickLang(language, "En pareja", "Partner aware", "Com parceiro"),
                icon: "🤝",
              },
              {
                key: "hotel" as HostLivingArrangement,
                label: pickLang(language, "Hotel / Alojamiento", "Hotel / Airbnb", "Hotel / Airbnb"),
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
            <span>{pickLang(language, "Comodidades del depto", "Space amenities", "Comodidades do espaço")}</span>
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {[
              {
                key: "showerReady" as const,
                label: pickLang(language, "Ducha lista", "Shower ready", "Banho liberado"),
                icon: "🚿",
              },
              {
                key: "cleanTowels" as const,
                label: pickLang(language, "Toallas limpias", "Clean towels", "Toalhas limpas"),
                icon: "🧼",
              },
              {
                key: "acOrHeating" as const,
                label: pickLang(language, "Aire / Calefa", "AC / Heating", "Ar-condicionado"),
                icon: "❄️",
              },
              {
                key: "elevator" as const,
                label: pickLang(language, "Ascensor", "Elevator", "Elevador"),
                icon: "🛗",
              },
              {
                key: "easyParking" as const,
                label: pickLang(language, "Estacionamiento", "Parking", "Estacionamento"),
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
                      <span className={`text-[11px] font-bold ml-1 ${isActive ? "text-amber-400" : "text-glass-muted"}`}>
                        {isActive ? pickLang(language, "SÍ", "YES", "SIM") : pickLang(language, "NO", "NO", "NÃO")}
                      </span>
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
            label={pickLang(
              language,
              "Instrucciones de llegada (Opcional)",
              "Arrival notes (Optional)",
              "Instruções de chegada (Opcional)"
            )}
            placeholder={pickLang(
              language,
              "Ej: Timbre 4B, ascensor al fondo, depto silencioso...",
              "E.g., Buzzer 4B, elevator in the back, quiet apartment...",
              "Ex: Interfone 4B, elevador dos fundos, apê silencioso..."
            )}
            value={myHostCard.notes || ""}
            onChange={(e) => updateMyHostCard({ notes: e.target.value })}
          />
        </div>

        {/* Protocolo de Salida // Tiempos Claros */}
        <div className="space-y-2 pt-2 border-t border-glass-rim">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-glass-primary flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-electricViolet-glow" />
              <span>
                {pickLang(
                  language,
                  "Protocolo de salida // Tiempos claros",
                  "Exit protocol // Clear time",
                  "Protocolo de saída // Tempo combinado"
                )}
              </span>
            </span>
            <span className="text-[10px] font-mono text-glass-secondary">
              {pickLang(language, "Acuerdo previo", "Pre-flight", "Combinado antes")}
            </span>
          </div>
          <div className="p-3.5 satin-well-input border-0 rounded-[14px]">
            <ExitProtocolSelector />
          </div>
        </div>
      </div>
    </div>
  );
};
