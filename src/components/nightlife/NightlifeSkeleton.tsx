"use client";

import React from "react";
import { Skeleton, StealthCard } from "@/components/ui";

/**
 * Dual-Theme Apple Liquid Glass loading skeleton mirroring the NightlifeView hierarchy:
 * 1. Compact hero header + QR action
 * 2. Segmented 3-tab navigation bar
 * 3. Two-row compact search/filter bar
 * 4. Event & tactical venue cards grid
 */
export const NightlifeSkeleton: React.FC = () => {
  return (
    <div
      className="flex w-full flex-col gap-4 px-2 pb-28 pt-2 sm:px-4"
      aria-busy="true"
      aria-label="Cargando Noche Viva"
    >
      {/* Hero header skeleton */}
      <StealthCard tone="glass" padding="md" radius="xl" className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex items-center gap-2">
            <Skeleton variant="circle" className="h-7 w-7 shrink-0" />
            <Skeleton variant="text" className="h-5 w-32" />
          </div>
          <Skeleton variant="text" className="h-3.5 w-56 max-w-full" />
        </div>
        <Skeleton variant="rect" className="h-11 w-24 shrink-0 rounded-full" />
      </StealthCard>

      {/* Sticky 3-tab bar skeleton */}
      <StealthCard tone="glass" padding="sm" radius="xl" className="grid grid-cols-3 gap-2">
        <Skeleton variant="rect" className="h-10 w-full rounded-full" />
        <Skeleton variant="rect" className="h-10 w-full rounded-full" />
        <Skeleton variant="rect" className="h-10 w-full rounded-full" />
      </StealthCard>

      {/* Compact 2-row filter skeleton */}
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center gap-2">
          <Skeleton variant="rect" className="h-11 flex-1 rounded-full" />
          <Skeleton variant="rect" className="h-11 w-28 shrink-0 rounded-full" />
        </div>
        <div className="flex items-center gap-2 overflow-hidden">
          <Skeleton variant="rect" className="h-9 w-24 shrink-0 rounded-full" />
          <Skeleton variant="rect" className="h-9 w-20 shrink-0 rounded-full" />
          <Skeleton variant="rect" className="h-9 w-28 shrink-0 rounded-full" />
          <Skeleton variant="rect" className="h-9 w-24 shrink-0 rounded-full" />
        </div>
      </div>

      {/* Primary nightlife cards skeleton */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <StealthCard
            key={index}
            tone="card"
            padding="md"
            radius="xl"
            className="flex flex-col gap-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex flex-1 flex-col gap-1.5">
                <Skeleton variant="text" className="h-3 w-20" />
                <Skeleton variant="text" className="h-5 w-40" />
              </div>
              <Skeleton variant="rect" className="h-7 w-16 rounded-full" />
            </div>
            <Skeleton variant="text" className="h-3.5 w-36" />
            <div className="flex items-center justify-between gap-2 pt-1">
              <Skeleton variant="rect" className="h-10 flex-1 rounded-xl" />
              <Skeleton variant="rect" className="h-10 w-24 rounded-xl" />
            </div>
          </StealthCard>
        ))}
      </div>
    </div>
  );
};
