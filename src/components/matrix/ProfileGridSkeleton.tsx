"use client";

import React from "react";
import { Skeleton } from "@/components/ui/Skeleton";

export const ProfileGridSkeleton: React.FC = () => {
  return (
    <div
      className="flex flex-col w-full select-none"
      aria-busy="true"
      aria-label="Cargando perfiles cercanos"
    >
      {/* Nivel 1: Barra de Comando (Zona + Contador | Orden + Publicar estado) */}
      <div className="px-2.5 sm:px-3.5 pt-2 pb-1.5 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Skeleton className="h-[40px] sm:h-[36px] w-24 !rounded-full shrink-0" />
            <Skeleton className="h-4 w-16 !rounded-full shrink-0" />
          </div>
          <div className="flex items-center gap-1.5">
            <Skeleton className="h-[40px] sm:h-[36px] w-10 sm:w-24 !rounded-full shrink-0" />
            <Skeleton className="h-[40px] sm:h-[36px] w-32 !rounded-full shrink-0" />
          </div>
        </div>

        {/* Nivel 2: Riel de Refinamiento (Filtros fijo + 4 chips rápidos) */}
        <div className="flex items-center gap-2 overflow-x-hidden py-0.5">
          <Skeleton className="h-[40px] sm:h-[36px] w-20 !rounded-full shrink-0" />
          <Skeleton className="h-[36px] w-24 !rounded-full shrink-0" />
          <Skeleton className="h-[36px] w-24 !rounded-full shrink-0" />
          <Skeleton className="h-[36px] w-28 !rounded-full shrink-0" />
          <Skeleton className="h-[36px] w-24 !rounded-full shrink-0" />
        </div>
      </div>

      {/* Nivel 3: Grilla de Perfiles 4:5 (2 / 3 / 4 columnas) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 sm:gap-3.5 px-2.5 sm:px-3.5 pt-1">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="aspect-[4/5] satin-surface-card rounded-[20px] border-0 overflow-hidden relative p-2.5 flex flex-col justify-between liquid-glass-skeleton"
          >
            {/* Cabecera de la tarjeta */}
            <div className="flex items-center justify-between">
              <Skeleton className="h-7 w-7 !rounded-full" />
              <Skeleton className="h-5 w-14 !rounded-full" />
            </div>

            {/* Pie editorial de 2 líneas */}
            <div className="satin-well-input rounded-[12px] p-2.5 space-y-2">
              <Skeleton variant="text" className="w-24 bg-electricViolet/20" />
              <div className="flex items-center justify-between gap-2">
                <Skeleton variant="text" className="w-16 h-2.5" />
                <div className="flex items-center gap-2 shrink-0">
                  <Skeleton variant="circle" className="w-7 h-7" />
                  <Skeleton variant="circle" className="w-7 h-7" />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
