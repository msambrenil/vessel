"use client";

import React from "react";

export const ProfileGridSkeleton: React.FC = () => {
  return (
    <div
      className="flex flex-col w-full select-none"
      aria-busy="true"
      aria-label="Cargando perfiles cercanos"
    >
      {/* Skeleton de la barra táctica compacta (Botón ECO + Carrusel de Filtros — Cero CLS 1:1 con ProfileGrid) */}
      <div className="px-2 sm:px-3 pt-2 pb-1">
        <div className="flex items-center gap-2 overflow-x-hidden py-1">
          <div className="h-[40px] sm:h-[34px] w-28 satin-well-input rounded-full liquid-glass-skeleton shrink-0" />
          <div className="h-[44px] w-24 satin-well-input rounded-full liquid-glass-skeleton shrink-0" />
          <div className="h-[44px] w-24 satin-well-input rounded-full liquid-glass-skeleton shrink-0" />
          <div className="h-[44px] w-28 satin-well-input rounded-full liquid-glass-skeleton shrink-0" />
          <div className="h-[40px] sm:h-[34px] w-20 satin-well-input rounded-full liquid-glass-skeleton shrink-0 ml-auto" />
        </div>
      </div>

      {/* Skeleton de la grilla de perfiles (4:5 concéntrico rounded-[20px] -> rounded-[12px]) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 sm:gap-3.5 p-2 sm:p-3">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="aspect-[4/5] satin-surface-card rounded-[20px] border-0 overflow-hidden relative p-2 flex flex-col justify-between liquid-glass-skeleton"
          >
            {/* Badge superior */}
            <div className="flex items-center justify-between px-0.5 pt-0.5">
              <div className="h-5 w-14 bg-electricViolet/15 rounded-full" />
              <div className="h-5 w-12 satin-well-input rounded-full" />
            </div>

            {/* HUD inferior concéntrico */}
            <div className="satin-well-input rounded-[12px] p-2.5 space-y-1.5">
              <div className="h-3.5 w-24 bg-electricViolet/20 rounded" />
              <div className="h-2.5 w-16 bg-glass-rim rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
