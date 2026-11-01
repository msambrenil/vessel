"use client";

import React from "react";

export const DiarySkeleton: React.FC = () => {
  return (
    <div
      className="flex flex-col flex-1 p-3 sm:p-4 pb-32 space-y-4 bg-transparent min-h-[calc(100dvh-140px)] select-none"
      aria-busy="true"
      aria-label="Cargando agenda de citas"
    >
      {/* Header & Tabs Skeleton */}
      <div className="p-4 rounded-[20px] satin-surface-card space-y-3 liquid-glass-skeleton">
        <div className="flex items-center justify-between">
          <div className="h-5 w-36 satin-well-input rounded-lg" />
          <div className="h-9 w-28 bg-electricViolet/20 rounded-xl" />
        </div>
        <div className="grid grid-cols-4 gap-1 p-1 rounded-[14px] satin-well-input">
          <div className="h-10 rounded-[10px] bg-electricViolet/20" />
          <div className="h-10 rounded-[10px] bg-glass-rim" />
          <div className="h-10 rounded-[10px] bg-glass-rim" />
          <div className="h-10 rounded-[10px] bg-glass-rim" />
        </div>
      </div>

      {/* Diary Entries Skeleton */}
      <div className="space-y-3">
        {[1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="p-4 rounded-[20px] satin-surface-card space-y-3 liquid-glass-skeleton"
          >
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-2xl satin-well-input shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-32 satin-well-input rounded" />
                <div className="h-3 w-24 bg-electricViolet/20 rounded" />
              </div>
              <div className="h-6 w-14 satin-well-input rounded-full shrink-0" />
            </div>
            <div className="h-10 w-full satin-well-input rounded-xl" />
          </div>
        ))}
      </div>
    </div>
  );
};
