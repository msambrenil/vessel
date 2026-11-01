"use client";

import React, { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  HeartPulse,
  Droplets,
  Plus,
  AlertOctagon,
  PhoneCall,
  ClipboardList,
  ArrowLeft,
  ShieldCheck,
  ExternalLink,
} from "lucide-react";
import { useSafety, useSettings } from "@/context/VesselContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import {
  StealthButton,
  StealthInput,
  StealthCard,
  StealthBadge,
  SegmentedTabGroup,
  SubrouteGlassHeader,
  BrutalistButton,
} from "@/components/ui";

export default function SafetyPage() {
  const router = useRouter();
  const { language } = useSettings();
  const {
    harmReductionSession,
    startHarmReductionSession,
    endHarmReductionSession,
    logHarmReductionDose,
    drinkWaterAck,
  } = useSafety();

  const [activeTab, setActiveTab] = useState<"session" | "log" | "emergency">(
    "session"
  );
  const [selectedSubstance, setSelectedSubstance] = useState<string>("G");
  const [doseAmount, setDoseAmount] = useState<string>("");
  const [doseNotes, setDoseNotes] = useState<string>("");
  const [isConfirmingEnd, setIsConfirmingEnd] = useState<boolean>(false);

  const isSessionActive = harmReductionSession?.isActive;

  const handleBack = useCallback(() => {
    safeStartViewTransition(() => {
      if (window.history.length > 1) {
        router.back();
      } else {
        router.push("/radar");
      }
    });
  }, [router]);

  const handlePanicExit = useCallback(() => {
    window.location.replace("https://www.google.com");
  }, []);

  const handleStart = () => {
    audioEngine.playPulse();
    startHarmReductionSession();
  };

  const handleEnd = () => {
    audioEngine.playPulse();
    endHarmReductionSession();
    setIsConfirmingEnd(false);
  };

  const handleDrinkWater = () => {
    audioEngine.playStateSwitch("open");
    drinkWaterAck();
  };

  const handleLogDose = (substance?: string, amount?: string) => {
    const sub = substance || selectedSubstance;
    const amt = amount || doseAmount || "1 dosis";
    const note = doseNotes.trim() ? `${amt} • ${doseNotes.trim()}` : amt;
    audioEngine.playPulse();
    logHarmReductionDose(sub, note);
    setDoseAmount("");
    setDoseNotes("");
  };

  const minutesSinceWater = harmReductionSession?.lastWaterPromptAt
    ? Math.floor(
        (Date.now() -
          new Date(harmReductionSession.lastWaterPromptAt).getTime()) /
          60000
      )
    : 0;

  return (
    <div className="w-full min-h-[100dvh] bg-transparent text-glass-primary flex flex-col font-sans">
      {/* Header Sticky Canónico de Subruta Liquid Glass */}
      <SubrouteGlassHeader
        title={language === "es" ? "Reducción de Daños" : "Harm Reduction"}
        subtitle={
          language === "es"
            ? "Registro local, hidratación y emergencias sin juicio"
            : "Local log, hydration, and emergency aid without judgment"
        }
        onBack={handleBack}
        backLabel={language === "es" ? "Radar" : "Radar"}
        backAriaLabel={language === "es" ? "Volver al Radar" : "Back to Radar"}
        icon={<HeartPulse className="w-4 h-4 text-emerald-400" />}
        rightAction={
          <BrutalistButton
            variant="danger"
            size="compact"
            onClick={handlePanicExit}
            className="!bg-bloodNeon/15 hover:!bg-bloodNeon/25 !text-bloodNeon text-xs font-semibold flex items-center gap-1.5 rounded-full border-0 min-h-[44px]"
            title={language === "es" ? "Salida rápida de emergencia" : "Quick emergency exit"}
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">
              {language === "es" ? "Salida Rápida" : "Panic Exit"}
            </span>
          </BrutalistButton>
        }
      />

      {/* Tabs segmentadas */}
      <div className="px-4 py-2 bg-glass-tint shrink-0">
        <SegmentedTabGroup
          activeTab={activeTab}
          onChange={setActiveTab}
          ariaLabel="Secciones de reducción de daños"
          tabs={[
            {
              id: "session",
              label: language === "es" ? "Hidratación" : "Hydration",
              icon: <Droplets className="w-3.5 h-3.5 text-cyan-400" />,
            },
            {
              id: "log",
              label: `${language === "es" ? "Dosis" : "Doses"} (${
                harmReductionSession?.doses?.length || 0
              })`,
              icon: <ClipboardList className="w-3.5 h-3.5 text-emerald-400" />,
            },
            {
              id: "emergency",
              label: language === "es" ? "Primeros Auxilios" : "First Aid",
              icon: <AlertOctagon className="w-3.5 h-3.5 text-bloodNeon" />,
              accentClass:
                "bg-bloodNeon/20 text-bloodNeon-glow font-semibold shadow-[0_4px_14px_rgba(244,63,94,0.25)]",
            },
          ]}
        />
      </div>

      {/* Cuerpo principal scrolleable */}
      <main className="flex-1 overflow-y-auto p-4 space-y-4 max-w-5xl lg:max-w-6xl mx-auto w-full custom-scrollbar">
        {activeTab === "session" && (
          <div className="space-y-4">
            {isSessionActive ? (
              <>
                {/* Live Hydration Card */}
                <StealthCard
                  tone="emerald"
                  padding="md"
                  radius="lg"
                  elevated={false}
                  className="space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Droplets
                        className="w-5 h-5 text-cyan-400 animate-bounce shrink-0"
                        aria-hidden="true"
                      />
                      <span className="font-sans font-semibold text-glass-primary text-sm">
                        {language === "es"
                          ? "Alerta de agua cada 45 min"
                          : "Water alert every 45 min"}
                      </span>
                    </div>
                    <StealthBadge variant="emerald" size="xs" pulse>
                      {language === "es" ? "Activo" : "Active"}
                    </StealthBadge>
                  </div>

                  <p className="text-xs font-sans text-glass-secondary leading-relaxed">
                    {language === "es"
                      ? "Tu cuerpo necesita hidratación constante en ambientes de alta intensidad o fiesta. Te alertaremos con un pulso sub-bass cada 45 minutos."
                      : "Your body needs constant hydration in high-intensity party environments. We alert you with a subtle sub-bass pulse every 45 minutes."}
                  </p>

                  <div className="flex items-center justify-between text-xs font-sans text-glass-secondary satin-well-input p-3 rounded-[14px]">
                    <span>{language === "es" ? "Último vaso registrado:" : "Last glass logged:"}</span>
                    <span className="font-mono text-glass-primary font-semibold">
                      {language === "es" ? `Hace ${minutesSinceWater} min` : `${minutesSinceWater} min ago`}
                    </span>
                  </div>

                  <StealthButton
                    type="button"
                    variant="mint"
                    size="default"
                    soundEffect="none"
                    onClick={handleDrinkWater}
                    className="w-full"
                  >
                    <Droplets className="w-4 h-4 fill-current" aria-hidden="true" />
                    <span>
                      {language === "es"
                        ? "Tomé agua • Reiniciar alerta"
                        : "Drank water • Reset alert"}
                    </span>
                  </StealthButton>
                </StealthCard>

                {/* Quick Dose Logger */}
                <StealthCard
                  tone="card"
                  padding="md"
                  radius="lg"
                  elevated={false}
                  className="space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-sans font-semibold text-electricViolet-glow text-sm">
                      {language === "es"
                        ? "Registro rápido de dosis (local y secreto)"
                        : "Quick dose log (local & secret)"}
                    </span>
                    <StealthBadge variant="neutral" size="xs">
                      {language === "es" ? "Solo en tu celular" : "On your device only"}
                    </StealthBadge>
                  </div>

                  {/* 1-Tap Presets */}
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { name: "G", defaultAmt: "0.8 ml" },
                      { name: "T", defaultAmt: "1 toque" },
                      { name: "K", defaultAmt: "1 punta" },
                      { name: "Poppers", defaultAmt: "Inhalación" },
                    ].map((item) => (
                      <StealthCard
                        key={item.name}
                        as="button"
                        type="button"
                        tone="hover"
                        padding="sm"
                        radius="md"
                        elevated={false}
                        soundEffect="none"
                        onClick={() =>
                          handleLogDose(item.name, item.defaultAmt)
                        }
                        className="min-h-[48px] text-center flex flex-col items-center justify-center gap-0.5 cursor-pointer"
                      >
                        <span className="font-sans font-bold text-glass-primary text-xs">
                          {item.name}
                        </span>
                        <span className="text-[10px] font-mono text-glass-muted">
                          {item.defaultAmt}
                        </span>
                      </StealthCard>
                    ))}
                  </div>

                  {/* Manual Input */}
                  <div className="flex items-center gap-2 pt-1">
                    <StealthInput
                      type="text"
                      value={selectedSubstance}
                      onChange={(e) => setSelectedSubstance(e.target.value)}
                      placeholder={language === "es" ? "Sustancia" : "Substance"}
                      aria-label="Sustancia"
                      containerClassName="w-1/3"
                    />
                    <StealthInput
                      type="text"
                      value={doseAmount}
                      onChange={(e) => setDoseAmount(e.target.value)}
                      placeholder={language === "es" ? "Cantidad (ej: 0.5ml)" : "Amount (e.g. 0.5ml)"}
                      aria-label="Cantidad de dosis"
                      containerClassName="flex-1"
                    />
                    <StealthButton
                      variant="mint"
                      size="icon"
                      soundEffect="none"
                      onClick={() => handleLogDose()}
                      aria-label={language === "es" ? "Registrar dosis" : "Log dose"}
                      title={language === "es" ? "Registrar dosis" : "Log dose"}
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                    </StealthButton>
                  </div>
                </StealthCard>

                {isConfirmingEnd ? (
                  <StealthCard
                    tone="crimson"
                    padding="md"
                    radius="lg"
                    elevated={false}
                    className="flex flex-col gap-3 animate-in fade-in duration-150"
                  >
                    <p className="text-xs font-sans font-semibold text-glass-primary text-center">
                      {language === "es"
                        ? "¿Finalizar sesión de reducción de daños?"
                        : "End harm reduction session?"}
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <StealthButton
                        variant="ghost"
                        size="default"
                        soundEffect="none"
                        onClick={() => setIsConfirmingEnd(false)}
                      >
                        {language === "es" ? "Continuar cuidado" : "Keep going"}
                      </StealthButton>
                      <StealthButton
                        variant="danger"
                        size="default"
                        soundEffect="none"
                        onClick={handleEnd}
                      >
                        {language === "es" ? "Confirmar salida" : "Confirm exit"}
                      </StealthButton>
                    </div>
                  </StealthCard>
                ) : (
                  <StealthButton
                    variant="secondary"
                    size="default"
                    soundEffect="none"
                    onClick={() => setIsConfirmingEnd(true)}
                    className="w-full text-bloodNeon hover:text-bloodNeon-glow"
                  >
                    {language === "es" ? "Finalizar sesión de cuidado" : "End care session"}
                  </StealthButton>
                )}
              </>
            ) : (
              /* Inactive State */
              <StealthCard
                tone="card"
                padding="lg"
                radius="lg"
                elevated={false}
                className="space-y-4 text-center"
              >
                <div className="w-12 h-12 rounded-full bg-mintNeon/15 text-emerald-400 mx-auto flex items-center justify-center">
                  <HeartPulse className="w-6 h-6" aria-hidden="true" />
                </div>

                <div className="space-y-1.5">
                  <h3 className="font-sans font-bold text-glass-primary text-base tracking-[-0.015em]">
                    {language === "es" ? "Iniciá tu sesión de cuidado" : "Start your care session"}
                  </h3>
                  <p className="text-xs font-sans text-glass-secondary leading-relaxed max-w-sm mx-auto">
                    {language === "es"
                      ? "VESSEL te acompaña en tus salidas, fiestas o encuentros prolongados. Registrá tiempos exactos entre dosis para evitar accidentes y mantenerte hidratado."
                      : "VESSEL supports you during parties or long encounters. Track exact elapsed time between doses to prevent accidents and stay hydrated."}
                  </p>
                </div>

                <StealthButton
                  variant="mint"
                  size="lg"
                  soundEffect="none"
                  onClick={handleStart}
                  className="w-full"
                >
                  {language === "es" ? "Iniciar asistente de sesión" : "Start care session"}
                </StealthButton>
              </StealthCard>
            )}
          </div>
        )}

        {activeTab === "log" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between font-sans text-xs font-semibold text-glass-secondary pb-1">
              <span>{language === "es" ? "Historial de dosificación" : "Dose history"}</span>
              <StealthBadge variant="neutral" size="xs" mono>
                {harmReductionSession?.doses?.length || 0} {language === "es" ? "registros" : "records"}
              </StealthBadge>
            </div>

            {harmReductionSession?.doses && harmReductionSession.doses.length > 0 ? (
              <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                {[...harmReductionSession.doses].reverse().map((dose) => {
                  const elapsedMin = Math.floor(
                    (Date.now() - new Date(dose.timestamp).getTime()) / 60000
                  );

                  return (
                    <StealthCard
                      key={dose.id}
                      tone="card"
                      padding="sm"
                      radius="md"
                      elevated={false}
                      className="flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-2 h-2 rounded-full bg-electricViolet animate-pulse shrink-0"
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <span className="font-sans font-semibold text-glass-primary text-xs">
                            {dose.substanceLabel}
                          </span>
                          {dose.notes && (
                            <span className="font-sans text-glass-muted ml-2 text-xs">
                              ({dose.notes})
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-electricViolet-glow font-mono font-semibold text-xs block">
                          {language === "es" ? `Hace ${elapsedMin} min` : `${elapsedMin} min ago`}
                        </span>
                        <span className="text-[10px] font-mono text-glass-muted">
                          {new Date(dose.timestamp).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                    </StealthCard>
                  );
                })}
              </div>
            ) : (
              <StealthCard
                tone="card"
                padding="lg"
                radius="lg"
                elevated={false}
                className="text-center text-glass-muted font-sans text-xs"
              >
                {language === "es"
                  ? "Aún no hay dosis registradas en esta sesión."
                  : "No doses logged yet in this session."}
              </StealthCard>
            )}
          </div>
        )}

        {activeTab === "emergency" && (
          <div className="space-y-3.5">
            <StealthCard
              tone="crimson"
              padding="md"
              radius="lg"
              elevated={false}
              className="space-y-2"
            >
              <div className="flex items-center gap-2 text-bloodNeon-glow font-sans font-bold text-sm">
                <AlertOctagon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {language === "es"
                    ? "Protocolo de emergencia médica"
                    : "Medical emergency protocol"}
                </span>
              </div>
              <p className="text-xs text-glass-secondary font-sans leading-relaxed">
                {language === "es"
                  ? "Si alguien pierde la consciencia, tiene labios azulados, respiración lenta (<10 por minuto) o no responde:"
                  : "If someone loses consciousness, has bluish lips, slow breathing (<10/min), or is unresponsive:"}
              </p>
            </StealthCard>

            <div className="space-y-2 font-sans text-xs text-glass-secondary">
              <StealthCard
                tone="card"
                padding="sm"
                radius="md"
                elevated={false}
                className="space-y-1"
              >
                <span className="font-semibold text-glass-primary block">
                  {language === "es"
                    ? "1. Posición Lateral de Seguridad (PLS)"
                    : "1. Recovery Position (PLS)"}
                </span>
                <p className="text-xs text-glass-secondary leading-relaxed">
                  {language === "es"
                    ? "Colocá a la persona de costado con la cabeza inclinada hacia atrás para que la vía aérea permanezca abierta y no se asfixie ante un eventual vómito."
                    : "Place the person on their side with head tilted back so airway stays open and vomit doesn't choke them."}
                </p>
              </StealthCard>

              <StealthCard
                tone="card"
                padding="sm"
                radius="md"
                elevated={false}
                className="space-y-1"
              >
                <span className="font-semibold text-glass-primary block">
                  {language === "es"
                    ? "2. Nunca lo dejes solo ni le des café/ducha fría"
                    : "2. Never leave alone or give cold showers"}
                </span>
                <p className="text-xs text-glass-secondary leading-relaxed">
                  {language === "es"
                    ? "No induzcas el vómito. Quedate a su lado y comprobá su respiración cada 2 minutos."
                    : "Do not induce vomiting. Stay by their side and check breathing every 2 minutes."}
                </p>
              </StealthCard>

              <StealthCard
                tone="card"
                padding="sm"
                radius="md"
                elevated={false}
                className="space-y-1"
              >
                <span className="font-semibold text-glass-primary block">
                  {language === "es" ? "3. Amparo legal médico" : "3. Medical confidentiality law"}
                </span>
                <p className="text-xs text-glass-secondary leading-relaxed">
                  {language === "es"
                    ? "El personal de ambulancias y emergencias tiene secreto profesional. Su prioridad es salvar vidas, no involucrar a las fuerzas de seguridad."
                    : "Medical personnel are bound by confidentiality. Their mission is saving lives, not police enforcement."}
                </p>
              </StealthCard>
            </div>

            <a
              href="tel:107"
              className="w-full min-h-[48px] px-4 py-3 bg-bloodNeon hover:bg-bloodNeon-glow text-white font-sans font-semibold text-sm rounded-[14px] transition-all shadow-[0_8px_24px_rgba(244,63,94,0.35)] flex items-center justify-center gap-2 cursor-pointer active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bloodNeon"
            >
              <PhoneCall className="w-4 h-4" aria-hidden="true" />
              <span>{language === "es" ? "Llamar a emergencias (107 / 911)" : "Call emergency (107 / 911)"}</span>
            </a>
          </div>
        )}
      </main>
    </div>
  );
}
