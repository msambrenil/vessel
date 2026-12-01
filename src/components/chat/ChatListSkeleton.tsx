"use client";

import React from "react";
import { Skeleton, StealthCard } from "@/components/ui";

export const ChatListSkeleton: React.FC = () => {
  return (
    <div
      className="flex flex-col flex-1 p-3 sm:p-4 pb-32 space-y-3.5 bg-transparent min-h-[calc(100dvh-140px)] select-none"
      aria-busy="true"
      aria-label="Cargando bandeja de conversaciones"
    >
      {/* Nivel 1: Sticky Command Bar Skeleton (Tabs + Search + Filter Pills) */}
      <StealthCard tone="card" padding="sm" radius="lg" className="space-y-2.5">
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-[14px] satin-well-input">
          <Skeleton className="h-10 rounded-[10px]" />
          <Skeleton className="h-10 rounded-[10px]" />
        </div>
        <Skeleton className="h-11 rounded-full" />
        <div className="flex items-center gap-2">
          <Skeleton className="h-8 w-20 rounded-full" />
          <Skeleton className="h-8 w-24 rounded-full" />
          <Skeleton className="h-8 w-28 rounded-full" />
        </div>
      </StealthCard>

      {/* Nivel 3: Conversation Rows Skeleton */}
      <div className="space-y-2.5">
        {[1, 2, 3, 4, 5].map((idx) => (
          <StealthCard
            key={idx}
            tone="card"
            padding="sm"
            radius="lg"
            className="flex items-center gap-3 min-h-[72px]"
          >
            <Skeleton variant="circle" className="w-12 h-12 shrink-0" />
            <div className="flex-1 min-w-0 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Skeleton variant="text" className="w-32" />
                <Skeleton variant="text" className="w-10 h-3" />
              </div>
              <Skeleton variant="text" className="w-48 h-3" />
            </div>
          </StealthCard>
        ))}
      </div>
    </div>
  );
};
