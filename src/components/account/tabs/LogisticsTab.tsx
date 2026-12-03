"use client";

import React from "react";
import { useLogistics, useAuth, useSettings } from "@/context/VesselContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  Building2,
  HeartHandshake,
  Home,
  Lock,
  User,
  Users,
} from "lucide-react";
import {
  BrutalistInput,
  BrutalistSwitch,
  SectionBlockHeader,
  StealthCard,
  StealthChoiceChip,
  TacticalBadge,
} from "@/components/ui";
import { HostLivingArrangement } from "@/types/vessel";
import { hasHostingCapability } from "@/lib/geo/mobility";
import { pickLang } from "@/lib/i18n/localize";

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

  const livingOptions: {
    key: HostLivingArrangement;
    label: string;
    icon: React.ReactNode;
  }[] = [
    {
      key: "solo",
      label: pickLang(language, "Vivo solo", "Live alone", "Moro sozinho"),
      icon: <User className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    },
    {
      key: "roommates",
      label: pickLang(language, "Con compas", "Roommates", "Com colegas"),
      icon: <Users className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    },
    {
      key: "partner_aware",
      label: pickLang(language, "En pareja", "Partner aware", "Com parceiro"),
      icon: (
        <HeartHandshake className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      ),
    },
    {
      key: "hotel",
      label: pickLang(
        language,
        "Hotel / Alojamiento",
        "Hotel / Airbnb",
        "Hotel / Airbnb"
      ),
      icon: <Building2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    },
  ];

  return (
    <div className="space-y-4 animate-fade-in text-glass-primary select-none">
      <StealthCard
        as="section"
        tone="card"
        padding="md"
        radius="xl"
        className="space-y-4"
      >
        <SectionBlockHeader
          tone="amber"
          icon={<Home className="w-4.5 h-4.5" />}
          title={pickLang(
            language,
            "¿Cómo es mi casa?",
            "How is my place?",
            "Como é o meu local?"
          )}
          badge={
            <TacticalBadge
              variant={myHostCard.hasPlace ? "emerald" : "neutral"}
              size="xs"
            >
              {myHostCard.hasPlace
                ? pickLang(language, "Pongo casa", "Can host", "Tenho local")
                : pickLang(language, "Voy yo", "Mobile", "Posso ir")}
            </TacticalBadge>
          }
          subtitle={pickLang(
            language,
            "Disponibilidad de lugar, convivencia y nota rápida de llegada",
            "Hosting availability, living setup, and quick arrival note",
            "Disponibilidade de local, convivência e nota rápida de chegada"
          )}
        />

        {/* Disponibilidad de Lugar */}
        <div className="border-t border-glass-rim/25 pt-3.5">
          <BrutalistSwitch
            checked={Boolean(myHostCard.hasPlace)}
            onChange={handleTogglePlace}
            variant="emerald"
            label={pickLang(
              language,
              "Tengo lugar / Pongo casa",
              "I have a place / Can host",
              "Tenho local / Recebo"
            )}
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
        <div className="border-t border-glass-rim/25 pt-3.5 space-y-2.5">
          <label className="text-xs font-sans font-semibold text-glass-primary flex items-center gap-1.5">
            <Users
              className="w-3.5 h-3.5 text-[var(--vessel-amber-ink)]"
              aria-hidden="true"
            />
            <span>
              {pickLang(
                language,
                "¿Con quién vivís?",
                "Living arrangement",
                "Com quem você mora?"
              )}
            </span>
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {livingOptions.map((item) => {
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
                      {item.icon}
                      <span className="truncate">{item.label}</span>
                    </span>
                  }
                />
              );
            })}
          </div>
        </div>

        {/* Instrucciones / Notas de Llegada */}
        <div className="border-t border-glass-rim/25 pt-3.5 space-y-2">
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
          <p className="text-[11px] font-sans text-glass-muted flex items-center gap-1.5 leading-snug">
            <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>
              {pickLang(
                language,
                "Solo se comparte si confirmás un encuentro o lo enviás por chat.",
                "Only shared when you confirm a meetup or send it in chat.",
                "Só é compartilhado quando você confirma um encontro ou envia no chat."
              )}
            </span>
          </p>
        </div>
      </StealthCard>
    </div>
  );
};
