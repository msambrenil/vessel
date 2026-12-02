"use client";

import React, { useState } from "react";
import { useRouter } from "@/lib/navigation/router";
import { useSignal, useAuth, useRadarMatrixOptional, useLogisticsOptional } from "@/context/VesselContext";
import { useSettingsOptional } from "@/context/domains/SettingsContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import { pickLang } from "@/lib/i18n/localize";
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
  MessageSquare,
  Wine,
  Link2,
  Home,
  Car,
  EyeOff,
  Zap,
} from "lucide-react";
import {
  StealthDrawer,
  StealthButton,
  StealthCard,
  StealthChoiceChip,
  SubrouteGlassHeader,
  TacticalBadge,
} from "@/components/ui";

const INTENT_OPTIONS: { id: SignalIntent; label: string; icon: React.ReactNode }[] = [
  { id: "encounter", label: "Encuentro", icon: <Flame className="w-4 h-4" /> },
  { id: "chat", label: "Charla", icon: <MessageSquare className="w-4 h-4" /> },
  { id: "kink", label: "Kink / Morbo", icon: <Link2 className="w-4 h-4" /> },
  { id: "social_plan", label: "Plan / Salida", icon: <Wine className="w-4 h-4" /> },
];

const TIMEFRAME_OPTIONS: { id: SignalTimeframe; label: string; detail: string }[] = [
  { id: "now_30m", label: "Ahora", detail: "30 min" },
  { id: "later_2h", label: "En un rato", detail: "2 horas" },
  { id: "tonight", label: "Esta noche", detail: "Hasta las 6 am" },
];

const LOCATION_OPTIONS: { id: SignalLocationType; label: string; icon: React.ReactNode }[] = [
  { id: "has_place", label: "Tengo lugar", icon: <Home className="w-4 h-4" /> },
  { id: "mobile", label: "Me muevo", icon: <Car className="w-4 h-4" /> },
  { id: "to_decide", label: "A coordinar", icon: <MapPin className="w-4 h-4" /> },
];

const deriveVibeTone = (intent: SignalIntent): SignalVibeTone => {
  switch (intent) {
    case "encounter":
    case "kink":
      return "fiery";
    case "chat":
      return "chill";
    case "social_plan":
    case "friendship":
    default:
      return "playful";
  }
};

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
  const { setMyBodyState } = useAuth();
  const radar = useRadarMatrixOptional();
  const logistics = useLogisticsOptional();
  const settings = useSettingsOptional();
  const router = useRouter();
  const language = settings?.language ?? "es";
  const isUnlimited = Boolean(settings?.isUnlimited);

  const [intent, setIntent] = useState<SignalIntent>(mySignal?.intent || "encounter");
  const [timeframe, setTimeframe] = useState<SignalTimeframe>(mySignal?.timeframe || "now_30m");
  const [locationType, setLocationType] = useState<SignalLocationType>(
    mySignal?.locationType ||
      (logistics?.myHostCard?.hasPlace === true
        ? "has_place"
        : logistics?.myHostCard?.hasPlace === false
        ? "mobile"
        : "to_decide")
  );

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
    setMyBodyState?.("open");
    radar?.stopOnTheClock?.();
    quickEmitSignal("later_2h", "encounter");
    handleClose();
  };

  const handleDeactivate = () => {
    audioEngine.playSubBass(45, 0.3);
    setMyBodyState?.("dormant");
    radar?.stopOnTheClock?.();
    deactivateSignal();
    handleClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    audioEngine.triggerTacticalPulse();
    setMyBodyState?.("open");
    if (timeframe === "now_30m") {
      radar?.startOnTheClock?.(60);
    } else {
      radar?.stopOnTheClock?.();
    }
    emitSignal({
      intent,
      timeframe,
      locationType,
      vibeTone: deriveVibeTone(intent),
    });
    handleClose();
  };

  const innerContent = (
    <div className="space-y-4">
      {/* Acceso Rápido 1-Tap: Pinta Ya o Modo Tranqui */}
      {isSignalActive ? (
        <StealthCard
          as="button"
          tone="crimson"
          padding="sm"
          radius="md"
          onClick={handleDeactivate}
          className="w-full flex items-center justify-between gap-3 border-0 text-left transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-bloodNeon/15 text-[var(--vessel-crimson-ink)] flex items-center justify-center shrink-0">
              <EyeOff className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-sans font-bold text-glass-primary">
                Pasar a Modo Tranqui
              </div>
              <div className="text-[11px] font-sans text-glass-muted">
                Ocultar disponibilidad inmediata en el radar
              </div>
            </div>
          </div>
          <TacticalBadge variant="blood" size="sm">Apagar</TacticalBadge>
        </StealthCard>
      ) : (
        <StealthCard
          as="button"
          tone="violet"
          padding="sm"
          radius="md"
          onClick={handleQuickActivate}
          className="w-full flex items-center justify-between gap-3 border-0 text-left transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-electricViolet/15 text-[var(--vessel-accent-ink)] flex items-center justify-center shrink-0">
              <Zap className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-sans font-bold text-glass-primary">
                Activarme &quot;Pinta Ya&quot; (1 Tap)
              </div>
              <div className="text-[11px] font-sans text-[var(--vessel-accent-ink)]">
                Visible como disponible ahora por 2 hs
              </div>
            </div>
          </div>
          <TacticalBadge variant="violet" size="sm" className="!bg-electricViolet !text-white !ring-0">
            Activar
          </TacticalBadge>
        </StealthCard>
      )}

      <div className="h-px bg-glass-rim" />
      <form
        onSubmit={handleSubmit}
        className={
          embedded
            ? "space-y-5 lg:grid lg:grid-cols-12 lg:gap-6 lg:space-y-0 lg:items-start"
            : "space-y-5"
        }
      >
        <div className={embedded ? "space-y-5 lg:col-span-7" : "space-y-5"}>
          {/* Paso 1: Intent */}
          <div className="space-y-2">
            <label className="text-xs font-sans font-semibold tracking-[-0.01em] text-glass-secondary flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-bloodNeon" aria-hidden="true" />
              <span>1. ¿Qué pinta hoy?</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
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

          {/* Paso 2: Timeframe */}
          <div className="space-y-2">
            <label className="text-xs font-sans font-semibold tracking-[-0.01em] text-glass-secondary flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
              <span>2. ¿Hasta cuándo?</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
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
                    className="cursor-pointer text-center"
                  >
                    <div className="text-xs font-sans font-semibold text-glass-primary tracking-[-0.01em]">
                      {item.label}
                    </div>
                    <div className="text-[11px] font-sans font-medium tabular-nums text-glass-muted mt-0.5">
                      {item.detail}
                    </div>
                  </StealthCard>
                );
              })}
            </div>
          </div>
        </div>

        <div className={embedded ? "space-y-5 lg:col-span-5" : "space-y-5"}>
          {/* Paso 3: Location */}
          <div className="space-y-2">
            <label className="text-xs font-sans font-semibold tracking-[-0.01em] text-glass-secondary flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
              <span>3. Lugar</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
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
              <span>Activar mi estado</span>
            </StealthButton>
            <p className="text-xs font-sans text-glass-muted text-center mt-3 leading-relaxed">
              Tu disponibilidad caduca automáticamente al finalizar la ventana elegida.
            </p>
          </div>

          {embedded && !isUnlimited && (
            <StealthCard
              tone="amber"
              padding="sm"
              radius="lg"
              testId="echo-flash-upsell-card"
              className="flex items-center justify-between gap-3"
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-champagneGold/20 text-[var(--vessel-amber-ink)] flex items-center justify-center shrink-0">
                  <Zap className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-sans font-bold text-glass-primary">
                    {pickLang(
                      language,
                      "¿Querés destacar ahora? Destello 30 min ($0.99)",
                      "Want instant spotlight? 30m Boost ($0.99)",
                      "Quer destaque agora? Destaque 30 min ($0.99)"
                    )}
                  </p>
                  <p className="text-[11px] font-sans text-glass-secondary mt-0.5 leading-snug">
                    {pickLang(
                      language,
                      "Subí al frente del radar o pasate a Vessel Unlimited.",
                      "Jump to the top of the radar or go Vessel Unlimited.",
                      "Suba para o topo do radar ou assine o Vessel Unlimited."
                    )}
                  </p>
                </div>
              </div>
              <StealthButton
                type="button"
                variant="amber"
                size="sm"
                data-testid="echo-flash-upgrade-btn"
                onClick={() => {
                  audioEngine.playPulse();
                  safeStartViewTransition(() => {
                    router.push("/upgrade?tier=flash");
                  });
                }}
                className="shrink-0 !rounded-full text-xs font-bold"
              >
                {pickLang(language, "Activar Destello", "Boost Now", "Ativar")}
              </StealthButton>
            </StealthCard>
          )}
        </div>
      </form>
    </div>
  );

  if (embedded) {
    return (
      <div className="w-full flex-1 flex flex-col min-h-[100dvh] bg-transparent text-glass-primary select-none">
        <SubrouteGlassHeader
          title="Tu Disponibilidad"
          subtitle="Definí si estás disponible ahora y qué buscás"
          icon={<Radio className="w-4 h-4 text-[var(--vessel-accent-ink)] animate-pulse" aria-hidden="true" />}
          onBack={handleClose}
          backLabel="Radar"
          backAriaLabel="Volver al Radar"
        />

        <div className="flex-1 px-3.5 sm:px-6 lg:px-8 py-4 max-w-[2200px] mx-auto w-full vessel-pb-dock lg:pb-10">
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
      title="Tu Disponibilidad"
      subtitle="Definí si estás disponible ahora y qué buscás"
      icon={<Radio className="w-5 h-5 text-electricViolet animate-pulse" />}
      closeButtonAriaLabel="Cerrar disponibilidad"
      testId="signal-creator-sheet"
    >
      {innerContent}
    </StealthDrawer>
  );
};

export default SignalCreatorSheet;
