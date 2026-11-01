"use client";

import React from "react";

export const NightlifeSkeleton: React.FC = () => {
  return (
    <div
      className="flex flex-col flex-1 p-3 sm:p-4 pb-32 space-y-4 bg-transparent min-h-[calc(100dvh-140px)] select-none"
      aria-busy="true"
      aria-label="Cargando Noche Viva"
    >
      {/* Hero Banner & Tabs Skeleton */}
      <div className="p-4 rounded-[20px] satin-surface-card space-y-3 liquid-glass-skeleton">
        <div className="h-5 w-40 satin-well-input rounded-lg" />
        <div className="h-3.5 w-64 satin-well-input rounded" />
        <div className="grid grid-cols-3 gap-1.5 pt-1">
          <div className="h-10 bg-electricViolet/20 rounded-xl" />
          <div className="h-10 satin-well-input rounded-xl" />
          <div className="h-10 satin-well-input rounded-xl" />
        </div>
      </div>

      {/* Category Filter Pills Skeleton */}
      <div className="flex items-center gap-2 overflow-x-hidden py-0.5">
        <div className="h-[44px] w-24 satin-well-input rounded-full liquid-glass-skeleton shrink-0" />
        <div className="h-[44px] w-28 satin-well-input rounded-full liquid-glass-skeleton shrink-0" />
        <div className="h-[44px] w-24 satin-well-input rounded-full liquid-glass-skeleton shrink-0" />
        <div className="h-[44px] w-28 satin-well-input rounded-full liquid-glass-skeleton shrink-0" />
      </div>

      {/* Venue & Event Cards Grid Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {[1, 2, 3, 4].map((idx) => (
          <div
            key={idx}
            className="p-4 rounded-[20px] satin-surface-card space-y-3 liquid-glass-skeleton"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-2 flex-1">
                <div className="h-4 w-36 satin-well-input rounded" />
                <div className="h-3 w-24 bg-electricViolet/20 rounded" />
              </div>
              <div className="h-6 w-16 satin-well-input rounded-full shrink-0" />
            </div>
            <div className="h-12 w-full satin-well-input rounded-xl" />
            <div className="flex items-center justify-between pt-1">
              <div className="h-9 w-28 bg-electricViolet/20 rounded-xl" />
              <div className="h-9 w-24 satin-well-input rounded-xl" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
