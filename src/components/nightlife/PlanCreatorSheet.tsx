"use client";

import React, { useState } from "react";
import {
  Clock,
  Coffee,
  EyeOff,
  MapPin,
  Moon,
  PartyPopper,
  Sparkles,
  Users,
  Wine,
} from "lucide-react";
import { useNocheViva } from "@/context/VesselContext";
import { SpontaneousPlanType } from "@/types/vessel";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  BrutalistButton,
  BrutalistInput,
  BrutalistModal,
  BrutalistTextarea,
  FilterPill,
} from "@/components/ui";

const PLAN_OPTIONS: Array<{
  type: SpontaneousPlanType;
  label: string;
  icon: React.ReactNode;
}> = [
  { type: "previa", label: "Previa", icon: <Wine className="h-3.5 w-3.5" /> },
  { type: "boliche", label: "Boliche", icon: <PartyPopper className="h-3.5 w-3.5" /> },
  { type: "cruising", label: "Cruising", icon: <EyeOff className="h-3.5 w-3.5" /> },
  { type: "after", label: "After", icon: <Moon className="h-3.5 w-3.5" /> },
  { type: "chill", label: "Chill", icon: <Coffee className="h-3.5 w-3.5" /> },
];

const CAPACITY_OPTIONS = [2, 3, 4, 6, 8];
const DURATION_OPTIONS = [2, 4, 6];

export const PlanCreatorSheet: React.FC = () => {
  const { isPlanCreatorOpen, closePlanCreator, createPlan, heatZones } =
    useNocheViva();

  const defaultZone =
    Array.isArray(heatZones) && heatZones.length > 0
      ? heatZones[0].neighborhoodName
      : "Palermo Soho";

  const [type, setType] = useState<SpontaneousPlanType>("previa");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [zoneNeighborhood, setZoneNeighborhood] = useState(defaultZone);
  const [capacity, setCapacity] = useState(4);
  const [durationHours, setDurationHours] = useState(4);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 4) {
      setErrorMsg("Escribí un título claro de al menos 4 caracteres.");
      return;
    }
    if (zoneNeighborhood.trim().length < 2) {
      setErrorMsg("Indicá el barrio o zona aproximada.");
      return;
    }

    setErrorMsg(null);
    setIsSubmitting(true);
    try {
      await createPlan({
        type,
        title: title.trim(),
        description:
          description.trim() || "Plan espontáneo abierto por sintonía mutua.",
        zoneNeighborhood: zoneNeighborhood.trim(),
        capacity,
        durationHours,
      });
      audioEngine.playSuccess();
      setTitle("");
      setDescription("");
      closePlanCreator();
    } catch {
      setErrorMsg("No pudimos publicar el plan. Probá de nuevo.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <BrutalistModal
      isOpen={isPlanCreatorOpen}
      onClose={closePlanCreator}
      title="Armar plan espontáneo"
      subtitle="Se borra automáticamente al cumplirse el horario elegido."
      icon={<Sparkles className="h-5 w-5 text-[var(--vessel-accent-ink)]" />}
      maxWidth="md"
      footer={
        <div className="flex w-full items-center gap-2">
          <BrutalistButton
            type="button"
            variant="ghost"
            size="md"
            onClick={closePlanCreator}
            className="min-h-[44px] flex-1 rounded-xl"
          >
            Cancelar
          </BrutalistButton>
          <BrutalistButton
            type="submit"
            form="plan-creator-form"
            variant="primary"
            size="md"
            disabled={isSubmitting}
            isLoading={isSubmitting}
            className="min-h-[44px] flex-1 rounded-xl"
          >
            Publicar plan
          </BrutalistButton>
        </div>
      }
    >
      <form
        id="plan-creator-form"
        onSubmit={handleSubmit}
        className="flex flex-col gap-4 py-1"
      >
        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold text-glass-secondary">
            Tipo de salida
          </span>
          <div className="flex flex-wrap gap-2">
            {PLAN_OPTIONS.map((opt) => (
              <FilterPill
                key={opt.type}
                label={opt.label}
                icon={opt.icon}
                active={type === opt.type}
                variant="violet"
                size="sm"
                onClick={() => {
                  audioEngine.playPulse();
                  setType(opt.type);
                }}
              />
            ))}
          </div>
        </div>

        <BrutalistInput
          label="Título del plan"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Ej: Previa tranquila con música antes de salir"
          maxLength={80}
          required
        />

        <BrutalistTextarea
          label="Detalles y onda"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Contá brevemente la vibra, si ya tenés lugar o qué buscás sumar..."
          rows={3}
          maxLength={240}
        />

        <BrutalistInput
          label="Barrio o zona aproximada"
          leftIcon={<MapPin className="h-4 w-4 text-[var(--vessel-accent-ink)]" />}
          value={zoneNeighborhood}
          onChange={(e) => setZoneNeighborhood(e.target.value)}
          placeholder="Palermo Soho"
          maxLength={60}
          required
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-glass-secondary">
              <Users className="h-3.5 w-3.5 text-[var(--vessel-sage-ink)]" />
              <span>Cupo máximo</span>
            </span>
            <div className="flex flex-wrap gap-1.5">
              {CAPACITY_OPTIONS.map((cap) => (
                <FilterPill
                  key={cap}
                  label={`${cap}`}
                  active={capacity === cap}
                  variant="emerald"
                  size="sm"
                  onClick={() => {
                    audioEngine.playPulse();
                    setCapacity(cap);
                  }}
                />
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-glass-secondary">
              <Clock className="h-3.5 w-3.5 text-[var(--vessel-amber-ink)]" />
              <span>Vigencia</span>
            </span>
            <div className="flex flex-wrap gap-1.5">
              {DURATION_OPTIONS.map((hrs) => (
                <FilterPill
                  key={hrs}
                  label={`${hrs}h`}
                  active={durationHours === hrs}
                  variant="amber"
                  size="sm"
                  onClick={() => {
                    audioEngine.playPulse();
                    setDurationHours(hrs);
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        {errorMsg && (
          <p className="text-xs font-semibold text-[var(--vessel-crimson-ink)]">
            {errorMsg}
          </p>
        )}
      </form>
    </BrutalistModal>
  );
};
