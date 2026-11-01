"use client";

import React, { useState } from "react";
import { useSettings } from "@/context/VesselContext";
import {
  Ghost,
  HeartHandshake,
  Clock,
  Zap,
} from "lucide-react";
import {
  StealthBadge,
  StealthModal,
  StealthCard,
  StealthButton,
} from "@/components/ui";

interface AntiGhostBadgeProps {
  respectScore?: number;
  responseRateMinutes?: number;
  size?: "xs" | "sm" | "md" | "lg";
  showLabel?: boolean;
  interactive?: boolean;
  className?: string;
}

export const AntiGhostBadge: React.FC<AntiGhostBadgeProps> = ({
  respectScore = 98,
  responseRateMinutes = 3,
  size = "sm",
  showLabel = false,
  interactive = true,
  className = "",
}) => {
  const [showModal, setShowModal] = useState(false);

  let language = "es";
  try {
    const settings = useSettings();
    if (settings?.language) language = settings.language;
  } catch {
    // Fallback if rendered outside VesselProvider in isolated tests
  }

  const isEs = language === "es";

  const iconSizes = {
    xs: "w-3 h-3",
    sm: "w-3.5 h-3.5",
    md: "w-4 h-4",
    lg: "w-5 h-5",
  };

  const handleClick = (e: React.MouseEvent) => {
    if (interactive) {
      e.stopPropagation();
      setShowModal(true);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (interactive && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      e.stopPropagation();
      setShowModal(true);
    }
  };

  return (
    <>
      <StealthBadge
        variant="emerald"
        size={size === "xs" ? "xs" : "sm"}
        role={interactive ? "button" : undefined}
        tabIndex={interactive ? 0 : undefined}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        className={`relative ${
          interactive
            ? "cursor-pointer hover:bg-emerald-500/25 active:scale-[0.97] after:absolute after:-inset-2 after:content-[''] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            : ""
        } ${className}`.trim()}
        title={
          isEs
            ? `Insignia Sin Plantones - ${respectScore}% Nivel de Respeto`
            : `Anti-Ghost Badge - ${respectScore}% Respect Score`
        }
      >
        <span className="relative inline-flex items-center justify-center">
          <Ghost className={`${iconSizes[size]} text-emerald-400 stroke-[2.3]`} />
          <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" />
        </span>

        {showLabel && (
          <span className="text-[11px] font-sans font-semibold text-white">
            {isEs ? "Sin plantones" : "Anti-Ghost"} •{" "}
            <span className="font-mono">{respectScore}%</span>
          </span>
        )}
      </StealthBadge>

      <StealthModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        maxWidth="sm"
        icon={<Ghost className="w-5 h-5 text-emerald-400 stroke-[2.5]" />}
        title={isEs ? "Insignia sin plantones" : "Anti-Ghost badge"}
        subtitle={
          isEs
            ? "Cultura del respeto y cero plantones"
            : "Respect culture & zero ghosting"
        }
        closeButtonAriaLabel={isEs ? "Cerrar modal" : "Close modal"}
      >
        <div className="space-y-3.5 text-left font-sans">
          <StealthCard tone="card" padding="md" radius="lg" elevated={false} className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-neutral-400 font-medium">
                {isEs ? "Puntaje de respeto:" : "Respect score:"}
              </span>
              <StealthBadge variant="emerald" size="xs">
                <span className="font-mono">{respectScore}%</span>{" "}
                {isEs ? "Excelencia" : "Excellence"}
              </StealthBadge>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-neutral-400 font-medium">
                {isEs ? "Respuesta rápida:" : "Fast response:"}
              </span>
              <span className="text-xs font-semibold text-white flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-emerald-400" />
                <span>
                  <span className="font-mono">~{responseRateMinutes}</span>{" "}
                  {isEs ? "min promedio" : "min avg"}
                </span>
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-neutral-400 font-medium">
                {isEs ? "Modo cero plantones:" : "Anti-Ghost mode:"}
              </span>
              <span className="text-xs text-emerald-300 font-semibold">
                {isEs ? "Activado por defecto" : "Enabled by default"}
              </span>
            </div>
          </StealthCard>

          <StealthCard tone="card" padding="sm" radius="lg" elevated={false} className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-white">
              <HeartHandshake className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span>
                {isEs
                  ? "Pacto de transparencia y salidas amables"
                  : "Transparency pact & polite exits"}
              </span>
            </div>
            <p className="text-xs text-neutral-300 leading-relaxed">
              {isEs ? (
                <>
                  Este perfil utiliza el <strong>Protocolo Cero Plantones</strong> de VESSEL. Si no hay química o desea cerrar una conversación, envía una salida amable en lugar de desaparecer, ganando puntos de visibilidad y respeto mutuo.
                </>
              ) : (
                <>
                  This profile uses VESSEL&apos;s <strong>Anti-Ghost Protocol</strong>. If there is no chemistry or they wish to close a conversation, they send a polite exit message instead of disappearing, earning visibility and mutual respect.
                </>
              )}
            </p>
          </StealthCard>

          <StealthCard tone="violet" padding="sm" radius="lg" elevated={false} className="flex items-center gap-2.5">
            <Zap className="w-4 h-4 text-electricViolet-glow flex-shrink-0" />
            <div className="text-xs text-neutral-200 leading-relaxed">
              {isEs ? (
                <>
                  <strong className="text-electricViolet-glow">Visibilidad aumentada:</strong> Los usuarios con insignia Sin Plantones tienen prioridad de transmisión en el radar y la matriz de cuerpos.
                </>
              ) : (
                <>
                  <strong className="text-electricViolet-glow">Increased visibility:</strong> Users with the Anti-Ghost badge have transmission priority on the radar and matrix.
                </>
              )}
            </div>
          </StealthCard>

          <StealthButton
            variant="secondary"
            onClick={() => setShowModal(false)}
            className="w-full"
          >
            {isEs ? "Comprendido" : "Understood"}
          </StealthButton>
        </div>
      </StealthModal>
    </>
  );
};
