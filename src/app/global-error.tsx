"use client";

import React from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { StealthButton, StealthCard } from "@/components/ui";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="es" className="dark">
      <body className="bg-obsidian min-h-[100dvh] text-white flex flex-col items-center justify-center p-4 font-sans">
        <StealthCard
          tone="surface"
          padding="lg"
          className="w-full max-w-md flex flex-col items-center text-center space-y-4"
        >
          <div className="w-12 h-12 rounded-[20px] bg-bloodNeon/15 border-0 flex items-center justify-center text-bloodNeon shadow-blood-glow">
            <AlertTriangle className="w-6 h-6 animate-pulse" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-lg font-sans font-bold tracking-[-0.015em] text-white">
              Falla crítica de sistema
            </h1>
            <p className="text-xs font-sans text-neutral-400 mt-1">
              Ocurrió un error en el núcleo de la aplicación.
            </p>
          </div>
          <StealthButton
            type="button"
            variant="primary"
            onClick={() => reset()}
            className="w-full"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>Restablecer núcleo</span>
          </StealthButton>
        </StealthCard>
      </body>
    </html>
  );
}
