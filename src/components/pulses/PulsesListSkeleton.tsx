"use client";

import React from "react";

export const PulsesListSkeleton: React.FC = () => {
  return (
    <div
      className="flex flex-col flex-1 p-3 sm:p-4 pb-48 space-y-4 bg-transparent min-h-[calc(100dvh-140px)] select-none"
      aria-busy="true"
      aria-label="Cargando bandeja de toques"
    >
      {/* Cabecera Táctica Skeleton */}
      <div className="space-y-3 border-b border-glass-rim pb-3">
        <div className="flex items-center justify-between">
          <div className="h-5 w-32 satin-well-input rounded-lg liquid-glass-skeleton" />
          <div className="h-7 w-20 satin-well-input rounded-xl liquid-glass-skeleton" />
        </div>
        <div className="flex items-center gap-1 p-1 border-0 satin-well-input rounded-[14px]">
          <div className="flex-1 h-9 bg-electricViolet/20 rounded-[10px]" />
          <div className="flex-1 h-9 bg-glass-rim rounded-[10px]" />
          <div className="flex-1 h-9 bg-glass-rim rounded-[10px]" />
        </div>
      </div>

      {/* Tarjetas de Toques Skeleton */}
      <div className="space-y-3">
        {[1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="p-3.5 sm:p-4 rounded-[20px] border-0 satin-surface-card space-y-3 liquid-glass-skeleton"
          >
            <div className="flex items-start gap-3">
              <div className="w-14 h-14 rounded-2xl satin-well-input shrink-0" />
              <div className="flex-1 space-y-2 min-w-0">
                <div className="flex items-center justify-between">
                  <div className="h-4 w-28 satin-well-input rounded" />
                  <div className="h-3 w-16 bg-glass-rim rounded" />
                </div>
                <div className="h-3 w-24 bg-electricViolet/20 rounded" />
                <div className="flex gap-1.5 pt-0.5">
                  <div className="h-5 w-16 satin-well-input rounded-full" />
                  <div className="h-5 w-20 satin-well-input rounded-full" />
                </div>
              </div>
            </div>

            {/* Tira de compatibilidad compacta Skeleton (Alternativa A) */}
            <div className="p-2.5 rounded-[12px] satin-well-input border-0 space-y-2">
              <div className="flex justify-between items-center">
                <div className="h-3 w-28 bg-glass-rim rounded" />
                <div className="h-2.5 w-20 bg-glass-rim rounded" />
              </div>
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                <div className="h-6 w-16 bg-glass-rim rounded-lg" />
                <div className="h-6 w-24 bg-glass-rim rounded-lg" />
                <div className="h-6 w-20 bg-glass-rim rounded-lg" />
              </div>
            </div>

            {/* Botonera de 2 botones Skeleton */}
            <div className="pt-2 mt-2.5 border-t border-glass-rim grid grid-cols-2 gap-2">
              <div className="h-11 satin-well-input rounded-[14px]" />
              <div className="h-11 bg-electricViolet/20 rounded-[14px]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
