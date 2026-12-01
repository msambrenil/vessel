"use client";

import React from "react";
import { useRouter } from "@/lib/navigation/router";
import { Radio, Compass } from "lucide-react";
import { StealthBadge, StealthButton, StealthCard } from "@/components/ui";

export default function NotFound() {
  const router = useRouter();

  return (
    <div className="min-h-[100dvh] bg-glass-canvas text-glass-primary flex flex-col items-center justify-center p-4 selection:bg-electricViolet selection:text-white">
      <StealthCard
        tone="glass"
        padding="lg"
        className="w-full max-w-md flex flex-col items-center text-center space-y-5 animate-in fade-in zoom-in-95"
      >
        <div className="w-14 h-14 rounded-[20px] bg-electricViolet/15 border-0 flex items-center justify-center text-electricViolet-glow shadow-violet-soft">
          <Compass className="w-7 h-7 animate-spin-slow" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <StealthBadge variant="violet" size="sm" mono>
            404 · Fuera de rango
          </StealthBadge>
          <h1 className="text-xl font-sans font-bold text-glass-primary tracking-[-0.015em]">
            Cuadrante no encontrado
          </h1>
          <p className="text-xs font-sans text-glass-muted max-w-xs mx-auto leading-relaxed">
            La coordenada o ruta a la que intentás acceder no existe en la matriz espacial de VESSEL.
          </p>
        </div>

        <div className="w-full pt-2">
          <StealthButton
            type="button"
            variant="primary"
            onClick={() => router.push("/")}
            className="w-full"
          >
            <Radio className="w-4 h-4" aria-hidden="true" />
            <span>Volver a la matriz principal</span>
          </StealthButton>
        </div>
      </StealthCard>
    </div>
  );
}
