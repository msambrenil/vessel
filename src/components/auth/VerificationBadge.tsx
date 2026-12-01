"use client";

import React, { useState } from "react";
import { IdentityVerification } from "@/types/vessel";
import {
  ShieldCheck,
  EyeOff,
  CheckCircle2,
} from "lucide-react";
import {
  StealthBadge,
  StealthModal,
  StealthCard,
  StealthButton,
} from "@/components/ui";

interface VerificationBadgeProps {
  verification?: IdentityVerification;
  size?: "xs" | "sm" | "md" | "lg";
  showLabel?: boolean;
  interactive?: boolean;
  cinema?: boolean;
  className?: string;
}

export const VerificationBadge: React.FC<VerificationBadgeProps> = ({
  verification,
  size = "sm",
  showLabel = false,
  interactive = true,
  cinema = false,
  className = "",
}) => {
  const [showModal, setShowModal] = useState(false);

  if (!verification || !verification.isVerified) {
    return null;
  }

  const iconSizes = {
    xs: "w-3 h-3",
    sm: "w-3.5 h-3.5",
    md: "w-4 h-4",
    lg: "w-5 h-5",
  };

  const getMethodLabel = () => {
    switch (verification.method) {
      case "biometric_liveness":
        return "Biometría Facial Dinámica";
      case "oauth_google":
        return "Google OAuth Seguro";
      case "id_document":
        return "Documento de Identidad";
      case "email":
        return "Correo Electrónico Verificado";
      case "phone_sms":
        return "SMS / Teléfono Verificado";
      default:
        return "Identidad Digital Criptográfica";
    }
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
        cinema={cinema}
        role={interactive ? "button" : undefined}
        tabIndex={interactive ? 0 : undefined}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        className={`relative ${
          interactive
            ? "cursor-pointer hover:bg-emerald-500/25 active:scale-[0.97] after:absolute after:-inset-2 after:content-[''] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            : ""
        } ${className}`.trim()}
        title="Identidad Verificada • 100% Humano Real"
      >
        <ShieldCheck className={`${iconSizes[size]} flex-shrink-0 text-emerald-400 stroke-[2.5]`} />

        {verification.hasFacialPrivacy && (
          <span title="Privacidad Facial Activa (Avatar Estilizado Verificado)">
            <EyeOff className="w-3 h-3 text-neutral-300 flex-shrink-0" />
          </span>
        )}

        {showLabel && (
          <span className="text-[11px] font-sans font-semibold text-white">
            {verification.hasFacialPrivacy ? "ID verificado • Discreto" : "ID verificado"}
          </span>
        )}
      </StealthBadge>

      <StealthModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        maxWidth="sm"
        icon={<ShieldCheck className="w-5 h-5 text-emerald-400 stroke-[2.5]" />}
        title="Identidad verificada"
        subtitle="Protocolo Anti-Bots • Identidad auténtica"
        closeButtonAriaLabel="Cerrar modal"
      >
        <div className="space-y-3.5 text-left font-sans">
          <StealthCard tone="card" padding="md" radius="lg" elevated={false} className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-neutral-400 font-medium">
                Nivel de confianza:
              </span>
              <StealthBadge variant="emerald" size="xs">
                <span className="font-mono">{verification.trustScore}%</span> Auténtico
              </StealthBadge>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-neutral-400 font-medium">
                Método validado:
              </span>
              <span className="text-xs font-semibold text-white">
                {getMethodLabel()}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-neutral-400 font-medium">
                Fecha de validación:
              </span>
              <span className="text-xs font-mono text-neutral-300">
                {verification.verifiedAt || "AGO 2026"}
              </span>
            </div>
          </StealthCard>

          {verification.hasFacialPrivacy ? (
            <StealthCard tone="card" padding="sm" radius="lg" elevated={false} className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                <EyeOff className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>Protección de identidad visual activa</span>
              </div>
              <p className="text-xs text-neutral-300 leading-relaxed">
                Este usuario verificó su identidad humana y unicidad digital, pero optó por un <strong>avatar estilizado</strong> para proteger su rostro de miradas públicas en la cuadrícula general.
              </p>
            </StealthCard>
          ) : (
            <StealthCard tone="card" padding="sm" radius="lg" elevated={false} className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>Rostro verificado en vivo</span>
              </div>
              <p className="text-xs text-neutral-300 leading-relaxed">
                La fotografía coincide con la prueba biométrica facial en vivo realizada durante el registro.
              </p>
            </StealthCard>
          )}

          {verification.certificateHash && (
            <div className="pt-1 text-[11px] text-neutral-400 flex items-center justify-between">
              <span className="font-sans">Certificado ZK:</span>
              <span className="font-mono text-neutral-300">{verification.certificateHash}</span>
            </div>
          )}

          <StealthButton
            variant="secondary"
            onClick={() => setShowModal(false)}
            className="w-full"
          >
            Entendido
          </StealthButton>
        </div>
      </StealthModal>
    </>
  );
};
