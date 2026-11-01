"use client";

import React, { useState } from "react";
import { useSignal } from "@/context/VesselContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  SignalIntent,
  SignalTimeframe,
  SignalLocationType,
  SignalVibeTone,
} from "@/types/vessel";
import {
  Flame,
  Radio,
  Clock,
  MapPin,
  Sparkles,
  MessageSquare,
  Wine,
  Link2,
  Users,
  Home,
  Car,
  Disc3,
  ChevronLeft,
} from "lucide-react";
import {
  StealthDrawer,
  StealthButton,
  StealthCard,
  StealthChoiceChip,
  type StealthChoiceChipVariant,
} from "@/components/ui";

const INTENT_OPTIONS: { id: SignalIntent; label: string; icon: React.ReactNode }[] = [
  { id: "encounter", label: "Encuentro", icon: <Flame className="w-4 h-4" /> },
  { id: "chat", label: "Charla", icon: <MessageSquare className="w-4 h-4" /> },
  { id: "social_plan", label: "Plan / Salida", icon: <Wine className="w-4 h-4" /> },
  { id: "kink", label: "Kink / Fetiche", icon: <Link2 className="w-4 h-4" /> },
  { id: "friendship", label: "Amistad", icon: <Users className="w-4 h-4" /> },
];

const TIMEFRAME_OPTIONS: { id: SignalTimeframe; label: string; detail: string }[] = [
  { id: "now_30m", label: "Ahora", detail: "30 min" },
  { id: "later_2h", label: "En un rato", detail: "2 horas" },
  { id: "tonight", label: "Esta noche", detail: "Hasta las 6 am" },
  { id: "weekend", label: "Este finde", detail: "24-48 hs" },
];

const LOCATION_OPTIONS: { id: SignalLocationType; label: string; icon: React.ReactNode }[] = [
  { id: "has_place", label: "Tengo lugar", icon: <Home className="w-4 h-4" /> },
  { id: "mobile", label: "Me muevo", icon: <Car className="w-4 h-4" /> },
  { id: "at_venue", label: "En un local/zona", icon: <Disc3 className="w-4 h-4" /> },
  { id: "to_decide", label: "A coordinar", icon: <MapPin className="w-4 h-4" /> },
];

const VIBE_OPTIONS: { id: SignalVibeTone; label: string; variant: StealthChoiceChipVariant }[] = [
  { id: "fiery", label: "Fogoso", variant: "crimson" },
  { id: "chill", label: "Chill", variant: "emerald" },
  { id: "playful", label: "Juguetón", variant: "amber" },
  { id: "intense", label: "Intenso", variant: "violet" },
  { id: "mysterious", label: "Misterioso", variant: "neutral" },
  { id: "after_hours", label: "After", variant: "violet" },
];

export interface SignalCreatorSheetProps {
  embedded?: boolean;
  onClose?: () => void;
}

export const SignalCreatorSheet: React.FC<SignalCreatorSheetProps> = ({
  embedded = false,
  onClose,
}) => {
  const {
    isSignalActive,
    isSignalCreatorOpen,
    setIsSignalCreatorOpen,
    emitSignal,
    quickEmitSignal,
    deactivateSignal,
    mySignal,
  } = useSignal();

  const [intent, setIntent] = useState<SignalIntent>(mySignal?.intent || "encounter");
  const [timeframe, setTimeframe] = useState<SignalTimeframe>(mySignal?.timeframe || "now_30m");
  const [locationType, setLocationType] = useState<SignalLocationType>(
    mySignal?.locationType || "has_place"
  );
  const [vibeTone, setVibeTone] = useState<SignalVibeTone>(mySignal?.vibeTone || "fiery");

  const handleClose = () => {
    audioEngine.playPulse();
    if (embedded) {
      if (onClose) onClose();
    } else {
      setIsSignalCreatorOpen(false);
      if (onClose) onClose();
    }
  };

  const handleQuickActivate = () => {
    audioEngine.triggerTacticalPulse();
    quickEmitSignal("later_2h", "encounter");
    handleClose();
  };

  const handleDeactivate = () => {
    audioEngine.playSubBass(45, 0.3);
    deactivateSignal();
    handleClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    audioEngine.triggerTacticalPulse();
    emitSignal({
      intent,
      timeframe,
      locationType,
      vibeTone,
    });
    handleClose();
  };

  const innerContent = (
    <div className="space-y-4">
      {/* Acceso Rápido 1-Tap: Pinta Ya o Desactivar */}
      {isSignalActive ? (
        <StealthCard
          as="button"
          tone="crimson"
          padding="sm"
          radius="md"
          onClick={handleDeactivate}
          className="w-full flex items-center justify-between border-0 text-left transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <span className="text-xl">🌫️</span>
            <div>
              <div className="text-xs font-sans font-bold text-glass-primary">Desactivar Señal / Modo Tranqui</div>
              <div className="text-[11px] font-sans text-glass-muted">Pasar a modo invisible en el radar</div>
            </div>
          </div>
          <span className="text-xs font-mono font-bold text-bloodNeon">Apagar</span>
        </StealthCard>
      ) : (
        <StealthCard
          as="button"
          tone="violet"
          padding="sm"
          radius="md"
          onClick={handleQuickActivate}
          className="w-full flex items-center justify-between border-0 text-left transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <span className="text-xl">⚡</span>
            <div>
              <div className="text-xs font-sans font-bold text-glass-primary">Activarme "Pinta Ya" (1 Tap)</div>
              <div className="text-[11px] font-sans text-electricViolet-glow">Visible como disponible de inmediato por 2 hs</div>
            </div>
          </div>
          <span className="text-xs font-mono font-bold text-white bg-electricViolet px-2.5 py-1 rounded-full">Activar</span>
        </StealthCard>
      )}

      <div className="h-px bg-glass-rim" />
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Token 1: Intent */}
        <div className="space-y-2">
          <label className="text-xs font-sans font-semibold tracking-[-0.01em] text-glass-secondary flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-bloodNeon" aria-hidden="true" />
            <span>1. ¿Qué pinta hoy?</span>
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {INTENT_OPTIONS.map((item) => (
              <StealthChoiceChip
                key={item.id}
                selected={intent === item.id}
                onClick={() => setIntent(item.id)}
                variant="violet"
                icon={item.icon}
                label={item.label}
                className="w-full justify-start rounded-[14px]"
              />
            ))}
          </div>
        </div>

        {/* Token 2: Timeframe */}
        <div className="space-y-2">
          <label className="text-xs font-sans font-semibold tracking-[-0.01em] text-glass-secondary flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
            <span>2. Ventana de tiempo (caducidad automática)</span>
          </label>
          <div className="grid grid-cols-2 gap-2">
            {TIMEFRAME_OPTIONS.map((item) => {
              const isSelected = timeframe === item.id;
              return (
                <StealthCard
                  key={item.id}
                  onClick={() => setTimeframe(item.id)}
                  tone={isSelected ? "amber" : "glass"}
                  padding="sm"
                  radius="md"
                  elevated={isSelected}
                  aria-pressed={isSelected}
                  className="cursor-pointer"
                >
                  <div className="text-xs font-sans font-semibold text-glass-primary tracking-[-0.01em]">
                    {item.label}
                  </div>
                  <div className="text-[11px] font-mono text-glass-muted mt-0.5">
                    {item.detail}
                  </div>
                </StealthCard>
              );
            })}
          </div>
        </div>

        {/* Token 3: Location */}
        <div className="space-y-2">
          <label className="text-xs font-sans font-semibold tracking-[-0.01em] text-glass-secondary flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
            <span>3. Logística de lugar</span>
          </label>
          <div className="grid grid-cols-2 gap-2">
            {LOCATION_OPTIONS.map((item) => (
              <StealthChoiceChip
                key={item.id}
                selected={locationType === item.id}
                onClick={() => setLocationType(item.id)}
                variant="emerald"
                activeStyle="tinted"
                icon={item.icon}
                label={item.label}
                className="w-full justify-start rounded-[14px]"
              />
            ))}
          </div>
        </div>

        {/* Token 4: Vibe */}
        <div className="space-y-2">
          <label className="text-xs font-sans font-semibold tracking-[-0.01em] text-glass-secondary flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-electricViolet-glow" aria-hidden="true" />
            <span>4. Tono / energía</span>
          </label>
          <div className="flex items-center gap-2 flex-wrap">
            {VIBE_OPTIONS.map((item) => (
              <StealthChoiceChip
                key={item.id}
                selected={vibeTone === item.id}
                onClick={() => setVibeTone(item.id)}
                variant={item.variant}
                activeStyle="tinted"
                label={item.label}
              />
            ))}
          </div>
        </div>

        {/* Submit CTA */}
        <div className="pt-2">
          <StealthButton
            type="submit"
            variant="glass-prominent"
            size="lg"
            soundEffect="none"
            className="w-full cursor-pointer"
          >
            <Radio className="w-5 h-5 animate-pulse" aria-hidden="true" />
            <span>Emitir eco ahora</span>
          </StealthButton>
          <p className="text-xs font-sans text-glass-muted text-center mt-3 leading-relaxed">
            Tu eco caducará automáticamente al finalizar la ventana elegida.
          </p>
        </div>
      </form>
    </div>
  );

  if (embedded) {
    return (
      <div className="w-full flex-1 flex flex-col min-h-[100dvh] bg-glass-canvas text-glass-primary select-none">
        {/* Header de 48px sticky */}
        <header className="sticky top-0 z-20 flex items-center justify-between px-3 h-12 liquid-glass-sticky-bar">
          <button
            type="button"
            onClick={handleClose}
            aria-label="Volver al Radar"
            className="flex items-center justify-center w-11 h-11 -ml-1 text-glass-secondary hover:text-glass-primary rounded-xl active:bg-glass-hover transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <Radio className="w-4 h-4 text-electricViolet animate-pulse" />
            <h1 className="text-sm font-bold font-mono uppercase tracking-wider text-glass-primary">
              Sintonía & ECO Táctico
            </h1>
          </div>
          <div className="w-11" />
        </header>

        {/* Contenido scrolleable */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 max-w-lg mx-auto w-full pb-[calc(5rem+env(safe-area-inset-bottom,0px))]">
          {innerContent}
        </div>
      </div>
    );
  }

  return (
    <StealthDrawer
      isOpen={isSignalCreatorOpen}
      onClose={handleClose}
      side="bottom"
      title="Sintonía & Señal Táctica"
      subtitle="Definí tu disponibilidad y lo que buscás en tiempo real"
      icon={<Radio className="w-5 h-5 text-electricViolet animate-pulse" />}
      closeButtonAriaLabel="Cerrar sintonía"
      testId="signal-creator-sheet"
    >
      {innerContent}
    </StealthDrawer>
  );
};

export default SignalCreatorSheet;
