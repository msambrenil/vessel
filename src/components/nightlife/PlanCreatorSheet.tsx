"use client";

import React, { useState } from "react";
import {
  Sparkles,
  MapPin,
  Users,
  Clock,
  Wine,
  Zap,
  Moon,
  EyeOff,
  Coffee,
  Dumbbell,
} from "lucide-react";
import { SpontaneousPlanType } from "@/types/vessel";
import { useNocheViva } from "@/context/domains/NocheVivaContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  StealthDrawer,
  StealthButton,
  StealthChoiceChip,
  StealthInput,
  StealthTextarea,
  StealthSelect,
} from "@/components/ui";

const NEIGHBORHOOD_OPTIONS = [
  { value: "Palermo Soho", label: "Palermo Soho" },
  { value: "San Telmo", label: "San Telmo" },
  { value: "Recoleta", label: "Recoleta" },
  { value: "Chacarita", label: "Chacarita" },
  { value: "Almagro", label: "Almagro" },
  { value: "Saavedra / Núñez", label: "Saavedra / Núñez" },
  { value: "Río Cuarto Centro", label: "Río Cuarto Centro" },
];

const CAPACITY_OPTIONS = [
  { value: "2", label: "2 personas" },
  { value: "4", label: "4 personas" },
  { value: "6", label: "6 personas" },
  { value: "8", label: "8 personas" },
  { value: "10", label: "10 personas" },
];

const DURATION_OPTIONS = [
  { value: "2", label: "2 horas" },
  { value: "4", label: "4 horas" },
  { value: "6", label: "6 horas" },
];

export const PlanCreatorSheet: React.FC = () => {
  const { isPlanCreatorOpen, closePlanCreator, createPlan } = useNocheViva();

  const [type, setType] = useState<SpontaneousPlanType>("previa");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [zoneNeighborhood, setZoneNeighborhood] = useState("Palermo Soho");
  const [capacity, setCapacity] = useState(4);
  const [durationHours, setDurationHours] = useState(4);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const planTypes: { id: SpontaneousPlanType; label: string; icon: React.ReactNode }[] = [
    { id: "previa", label: "Previa", icon: <Wine className="w-3.5 h-3.5" /> },
    { id: "boliche", label: "Boliche", icon: <Zap className="w-3.5 h-3.5" /> },
    { id: "after", label: "After", icon: <Moon className="w-3.5 h-3.5" /> },
    { id: "cruising", label: "Cruising", icon: <EyeOff className="w-3.5 h-3.5" /> },
    { id: "chill", label: "Chill", icon: <Coffee className="w-3.5 h-3.5" /> },
    { id: "sport", label: "Deporte", icon: <Dumbbell className="w-3.5 h-3.5" /> },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await createPlan({
        type,
        title,
        description,
        zoneNeighborhood,
        capacity,
        durationHours,
      });
      setTitle("");
      setDescription("");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <StealthDrawer
      isOpen={isPlanCreatorOpen}
      onClose={closePlanCreator}
      side="bottom"
      title="Publicar plan táctico"
      subtitle="Punto de encuentro espontáneo generado por vos"
      icon={<Sparkles className="w-5 h-5 text-electricViolet-glow" />}
      closeButtonAriaLabel="Cerrar creador de plan"
      testId="plan-creator-sheet"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Plan Type */}
        <div className="space-y-2">
          <label className="font-sans text-xs font-medium tracking-[-0.01em] text-neutral-300 block">
            Tipo de plan
          </label>
          <div className="grid grid-cols-3 gap-2">
            {planTypes.map((pt) => (
              <StealthChoiceChip
                key={pt.id}
                selected={type === pt.id}
                soundEffect="none"
                onClick={() => {
                  audioEngine.playSubBass(50, 0.1);
                  setType(pt.id);
                }}
                variant="violet"
                activeStyle="tinted"
                icon={pt.icon}
                label={pt.label}
                className="w-full rounded-[14px]"
              />
            ))}
          </div>
        </div>

        {/* Title */}
        <StealthInput
          label="Título del plan"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Ej: Previa con gin & música antes de ir a Crobar"
          required
          maxLength={70}
        />

        {/* Description */}
        <StealthTextarea
          label="Detalles / qué onda"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Explicá el clima del plan, requisitos de sintonía, si hay terraza o consumición."
          rows={3}
          maxLength={200}
        />

        {/* Neighborhood & Capacity */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <StealthSelect
            label="Barrio / zona"
            icon={<MapPin className="w-3.5 h-3.5 text-electricViolet-glow" />}
            value={zoneNeighborhood}
            onChange={(val) => setZoneNeighborhood(val)}
            options={NEIGHBORHOOD_OPTIONS}
          />

          <StealthSelect
            label={`Cupos (${capacity})`}
            icon={<Users className="w-3.5 h-3.5 text-emerald-400" />}
            value={String(capacity)}
            onChange={(val) => setCapacity(Number(val))}
            options={CAPACITY_OPTIONS}
          />
        </div>

        {/* Expiration */}
        <StealthSelect
          label="Expira en"
          icon={<Clock className="w-3.5 h-3.5 text-amber-400" />}
          value={String(durationHours)}
          onChange={(val) => setDurationHours(Number(val))}
          options={DURATION_OPTIONS}
        />

        {/* Submit CTA */}
        <div className="pt-2">
          <StealthButton
            type="submit"
            variant="primary"
            size="lg"
            isLoading={isSubmitting}
            disabled={isSubmitting || !title.trim()}
            className="w-full"
          >
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>{isSubmitting ? "Publicando..." : "Publicar plan ahora"}</span>
          </StealthButton>
        </div>
      </form>
    </StealthDrawer>
  );
};
