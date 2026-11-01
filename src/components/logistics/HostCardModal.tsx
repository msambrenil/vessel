"use client";

import React, { useState, useEffect } from "react";
import {
  useLogistics,
  useRadarMatrix,
  useSettings,
} from "@/context/VesselContext";
import {
  HostCardInfo,
  HostLivingArrangement,
  AmbientSoundVibeType,
} from "@/types/vessel";
import {
  Play,
  Pause,
  Music,
  Home,
  User,
  Users,
  Handshake,
  Building2,
  ShowerHead,
  Sparkles,
  ArrowUpDown,
  Snowflake,
  Car,
  ShieldCheck,
  Droplets,
  Zap,
} from "lucide-react";
import {
  StealthTextarea,
  StealthButton,
  StealthModal,
  StealthCard,
  StealthChoiceChip,
  StealthBadge,
} from "@/components/ui";

export const HostCardModal: React.FC = () => {
  const {
    isHostCardModalOpen,
    closeHostCardModal,
    selectedHostCardProfile,
    myHostCard,
    updateMyHostCard,
  } = useLogistics();
  const {
    playAmbientTonePreview,
    stopAmbientTonePreview,
    isPlayingAmbientTone,
  } = useRadarMatrix();
  const { t, language } = useSettings();

  const isEditingSelf = !selectedHostCardProfile;
  const currentCard = isEditingSelf
    ? myHostCard
    : selectedHostCardProfile.hostCard || myHostCard;

  const [formData, setFormData] = useState<HostCardInfo>(currentCard);

  useEffect(() => {
    if (isEditingSelf) {
      setFormData(myHostCard);
    } else if (selectedHostCardProfile?.hostCard) {
      setFormData(selectedHostCardProfile.hostCard);
    }
  }, [isEditingSelf, myHostCard, selectedHostCardProfile]);

  if (!isHostCardModalOpen) return null;

  const handleSave = () => {
    if (isEditingSelf) {
      updateMyHostCard(formData);
    }
    closeHostCardModal();
  };

  const toggleAmenity = (key: keyof typeof formData.amenities) => {
    if (!isEditingSelf) return;
    setFormData((prev) => ({
      ...prev,
      amenities: {
        ...prev.amenities,
        [key]: !prev.amenities[key],
      },
    }));
  };

  const toggleSupply = (key: keyof typeof formData.supplies) => {
    if (!isEditingSelf) return;
    setFormData((prev) => ({
      ...prev,
      supplies: {
        ...prev.supplies,
        [key]: !prev.supplies[key],
      },
    }));
  };

  return (
    <StealthModal
      isOpen={isHostCardModalOpen}
      onClose={closeHostCardModal}
      icon={<Home className="w-5 h-5 text-electricViolet-glow" aria-hidden="true" />}
      title={t.tacticalSuite.hostCard.title}
      subtitle={
        isEditingSelf
          ? "Configuración logística de tu espacio"
          : `Espacio de ${selectedHostCardProfile?.codename || ""}`
      }
      maxWidth="lg"
      ariaLabel={t.tacticalSuite.hostCard.title}
      contentClassName="space-y-4 text-xs"
      footer={
        <div className="flex items-center justify-end gap-2">
          <StealthButton
            variant="ghost"
            size="default"
            onClick={closeHostCardModal}
          >
            {isEditingSelf ? t.common.cancel : t.common.close}
          </StealthButton>
          {isEditingSelf && (
            <StealthButton
              variant="primary"
              size="default"
              onClick={handleSave}
            >
              {t.common.save}
            </StealthButton>
          )}
        </div>
      }
    >
      {/* Hosting availability */}
      <StealthCard
        tone={formData.hasPlace ? "violet" : "card"}
        padding="md"
        radius="lg"
        elevated={false}
        className="flex items-center justify-between gap-3"
      >
        <div className="min-w-0">
          <span className="font-sans text-sm font-semibold text-glass-primary block">
            {formData.hasPlace
              ? t.tacticalSuite.hostCard.hasPlace
              : t.tacticalSuite.hostCard.noPlace}
          </span>
          <span className="text-xs font-sans text-glass-muted">
            {formData.hasPlace
              ? "Puedo recibir en mi ubicación actual"
              : "No tengo lugar disponible para encuentros"}
          </span>
        </div>
        {isEditingSelf && (
          <StealthButton
            type="button"
            variant={formData.hasPlace ? "primary" : "secondary"}
            size="sm"
            onClick={() =>
              setFormData((prev) => ({ ...prev, hasPlace: !prev.hasPlace }))
            }
          >
            {formData.hasPlace
              ? language === "es"
                ? "Tengo lugar"
                : "Hosting yes"
              : language === "es"
              ? "Sin lugar"
              : "No place"}
          </StealthButton>
        )}
      </StealthCard>

      {/* Living arrangement */}
      <div className="space-y-2">
        <span className="font-sans text-xs font-semibold tracking-[-0.01em] text-neutral-300 block">
          {t.tacticalSuite.hostCard.livingArrangementTitle}
        </span>
        <div className="grid grid-cols-2 gap-2">
          {[
            {
              key: "solo" as HostLivingArrangement,
              label: t.tacticalSuite.hostCard.solo,
              icon: <User className="w-4 h-4" />,
            },
            {
              key: "roommates" as HostLivingArrangement,
              label: t.tacticalSuite.hostCard.roommates,
              icon: <Users className="w-4 h-4" />,
            },
            {
              key: "partner_aware" as HostLivingArrangement,
              label: t.tacticalSuite.hostCard.partnerAware,
              icon: <Handshake className="w-4 h-4" />,
            },
            {
              key: "hotel" as HostLivingArrangement,
              label: t.tacticalSuite.hostCard.hotel,
              icon: <Building2 className="w-4 h-4" />,
            },
          ].map((item) => {
            const isSelected = formData.livingArrangement === item.key;
            return (
              <StealthChoiceChip
                key={item.key}
                selected={isSelected}
                variant="violet"
                activeStyle="tinted"
                size="md"
                disabled={!isEditingSelf}
                icon={item.icon}
                label={item.label}
                onClick={() =>
                  setFormData((prev) => ({
                    ...prev,
                    livingArrangement: item.key,
                  }))
                }
                className="w-full justify-start rounded-[14px]"
              />
            );
          })}
        </div>
      </div>

      {/* Key amenities */}
      <div className="space-y-2">
        <span className="font-sans text-xs font-semibold tracking-[-0.01em] text-neutral-300 block">
          {t.tacticalSuite.hostCard.amenitiesTitle}
        </span>
        <div className="grid grid-cols-2 gap-2">
          {[
            {
              key: "showerReady" as const,
              label: t.tacticalSuite.hostCard.showerReady,
              icon: <ShowerHead className="w-4 h-4" />,
            },
            {
              key: "cleanTowels" as const,
              label: t.tacticalSuite.hostCard.cleanTowels,
              icon: <Sparkles className="w-4 h-4" />,
            },
            {
              key: "elevator" as const,
              label: t.tacticalSuite.hostCard.elevator,
              icon: <ArrowUpDown className="w-4 h-4" />,
            },
            {
              key: "acOrHeating" as const,
              label: t.tacticalSuite.hostCard.acOrHeating,
              icon: <Snowflake className="w-4 h-4" />,
            },
            {
              key: "easyParking" as const,
              label: t.tacticalSuite.hostCard.easyParking,
              icon: <Car className="w-4 h-4" />,
            },
          ].map((amenity) => {
            const isActive = formData.amenities[amenity.key];
            return (
              <StealthCard
                key={amenity.key}
                as="button"
                type="button"
                tone={isActive ? "violet" : "card"}
                padding="sm"
                radius="md"
                elevated={false}
                disabled={!isEditingSelf}
                onClick={() => toggleAmenity(amenity.key)}
                className="flex items-center justify-between gap-2"
              >
                <span className="flex items-center gap-2 truncate text-xs font-sans font-medium text-neutral-100">
                  <span className="text-electricViolet-glow shrink-0" aria-hidden="true">
                    {amenity.icon}
                  </span>
                  <span className="truncate">{amenity.label}</span>
                </span>
                <StealthBadge
                  variant={isActive ? "violet" : "neutral"}
                  size="xs"
                >
                  {isActive ? "Sí" : "No"}
                </StealthBadge>
              </StealthCard>
            );
          })}
        </div>
      </div>

      {/* Supplies */}
      <div className="space-y-2">
        <span className="font-sans text-xs font-semibold tracking-[-0.01em] text-neutral-300 block">
          {t.tacticalSuite.hostCard.suppliesTitle}
        </span>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[
            {
              key: "condoms" as const,
              label: t.tacticalSuite.hostCard.condoms,
              icon: <ShieldCheck className="w-4 h-4" />,
            },
            {
              key: "lube" as const,
              label: t.tacticalSuite.hostCard.lube,
              icon: <Droplets className="w-4 h-4" />,
            },
            {
              key: "poppers" as const,
              label: t.tacticalSuite.hostCard.poppers,
              icon: <Zap className="w-4 h-4" />,
            },
            {
              key: "wipes" as const,
              label: t.tacticalSuite.hostCard.wipes,
              icon: <Sparkles className="w-4 h-4" />,
            },
          ].map((supply) => {
            const isActive = formData.supplies[supply.key];
            return (
              <StealthCard
                key={supply.key}
                as="button"
                type="button"
                tone={isActive ? "violet" : "card"}
                padding="sm"
                radius="md"
                elevated={false}
                disabled={!isEditingSelf}
                onClick={() => toggleSupply(supply.key)}
                className="text-center flex flex-col items-center justify-center gap-1.5"
              >
                <span
                  className={
                    isActive ? "text-electricViolet-glow" : "text-neutral-400"
                  }
                  aria-hidden="true"
                >
                  {supply.icon}
                </span>
                <span className="font-sans text-xs font-semibold truncate max-w-full">
                  {supply.label}
                </span>
              </StealthCard>
            );
          })}
        </div>
      </div>

      {/* Ambient Sound Vibe */}
      <StealthCard
        tone="card"
        padding="md"
        radius="lg"
        elevated={false}
        className="space-y-3"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Music className="w-4 h-4 text-electricViolet shrink-0" aria-hidden="true" />
            <span className="font-sans font-semibold text-neutral-100 text-xs truncate">
              {language === "es"
                ? "Banda Sonora & Clima Acústico"
                : "Soundtrack & Ambient Vibe"}
            </span>
          </div>
          <StealthBadge variant="violet" size="xs">
            Síntesis analógica
          </StealthBadge>
        </div>

        <p className="text-xs font-sans text-neutral-400">
          Define la atmósfera acústica que sonará en el espacio durante el encuentro.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {[
            {
              id: "subbass_50hz" as AmbientSoundVibeType,
              name: "Sub-Bass 50Hz",
              sub:
                language === "es"
                  ? "Resonancia analógica profunda"
                  : "Deep analog resonance",
            },
            {
              id: "dark_techno" as AmbientSoundVibeType,
              name: language === "es" ? "Tecno Oscuro" : "Dark Techno",
              sub:
                language === "es"
                  ? "Pulsión Berghain 128 BPM"
                  : "Berghain pulse 128 BPM",
            },
            {
              id: "berlin_industrial" as AmbientSoundVibeType,
              name:
                language === "es" ? "Industrial Berlín" : "Berlin Industrial",
              sub:
                language === "es"
                  ? "Textura cruda de hangar"
                  : "Raw warehouse texture",
            },
            {
              id: "sensual_downtempo" as AmbientSoundVibeType,
              name:
                language === "es" ? "Downtempo Sensual" : "Sensual Downtempo",
              sub:
                language === "es"
                  ? "Ritmo íntimo pausado"
                  : "Paced intimate rhythm",
            },
            {
              id: "ambient_chill" as AmbientSoundVibeType,
              name: language === "es" ? "Ambiente Calmo" : "Ambient Chill",
              sub:
                language === "es"
                  ? "Texturas envolventes relajadas"
                  : "Relaxed enveloping textures",
            },
          ].map((vibe) => {
            const isSelected = formData.ambientVibe === vibe.id;

            return (
              <StealthCard
                key={vibe.id}
                tone={isSelected ? "violet" : "surface"}
                padding="sm"
                radius="md"
                elevated={false}
                className="flex items-center justify-between gap-2"
              >
                <StealthButton
                  type="button"
                  variant="surface"
                  disabled={!isEditingSelf}
                  onClick={() => {
                    if (!isEditingSelf) return;
                    setFormData((prev) => ({
                      ...prev,
                      ambientVibe: vibe.id,
                    }));
                  }}
                  className="flex-1 min-w-0 flex flex-col justify-center"
                >
                  <span className="font-sans text-xs font-semibold text-glass-primary truncate block">
                    {vibe.name}
                  </span>
                  <span className="text-[11px] font-sans text-glass-muted truncate block">
                    {vibe.sub}
                  </span>
                </StealthButton>

                <StealthButton
                  type="button"
                  variant={isPlayingAmbientTone ? "danger" : "tactical"}
                  size="icon"
                  soundEffect="none"
                  onClick={() => {
                    if (isPlayingAmbientTone) {
                      stopAmbientTonePreview();
                    } else {
                      playAmbientTonePreview(vibe.id);
                    }
                  }}
                  aria-label={isPlayingAmbientTone ? "Detener" : "Probar sonido"}
                  title={isPlayingAmbientTone ? "Detener" : "Probar sonido"}
                  className="shrink-0"
                >
                  {isPlayingAmbientTone ? (
                    <Pause className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Play className="w-4 h-4" aria-hidden="true" />
                  )}
                </StealthButton>
              </StealthCard>
            );
          })}
        </div>
      </StealthCard>

      {/* Notes */}
      <div>
        {isEditingSelf ? (
          <StealthTextarea
            label="Instrucciones & Notas del Lugar"
            value={formData.notes || ""}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, notes: e.target.value }))
            }
            placeholder={t.tacticalSuite.hostCard.notesPlaceholder}
            rows={2}
          />
        ) : (
          <div className="space-y-1.5">
            <span className="font-sans text-xs font-medium text-neutral-300 block">
              Instrucciones & Notas del Lugar
            </span>
            <StealthCard
              tone="card"
              padding="sm"
              radius="md"
              elevated={false}
              className="text-neutral-300 text-xs italic"
            >
              {formData.notes || "Sin instrucciones especiales registradas."}
            </StealthCard>
          </div>
        )}
      </div>
    </StealthModal>
  );
};
