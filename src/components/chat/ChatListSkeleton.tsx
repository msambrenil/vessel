"use client";

import React from "react";

export const ChatListSkeleton: React.FC = () => {
  return (
    <div
      className="flex flex-col flex-1 p-3 sm:p-4 pb-32 space-y-3 bg-transparent min-h-[calc(100dvh-140px)] select-none"
      aria-busy="true"
      aria-label="Cargando bandeja de conversaciones"
    >
      {/* Segmented Tabs Skeleton */}
      <div className="p-2.5 rounded-[18px] satin-surface-card space-y-2 liquid-glass-skeleton">
        <div className="grid grid-cols-2 gap-1 p-1 rounded-[14px] satin-well-input">
          <div className="h-10 rounded-[10px] bg-electricViolet/20" />
          <div className="h-10 rounded-[10px] bg-glass-rim" />
        </div>
      </div>

      {/* Conversation Rows Skeleton */}
      <div className="space-y-2">
        {[1, 2, 3, 4, 5].map((idx) => (
          <div
            key={idx}
            className="p-3 rounded-[20px] satin-surface-card flex items-center gap-3 liquid-glass-skeleton"
          >
            <div className="w-12 h-12 rounded-2xl satin-well-input shrink-0" />
            <div className="flex-1 min-w-0 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="h-3.5 w-28 satin-well-input rounded" />
                <div className="h-2.5 w-10 bg-glass-rim rounded" />
              </div>
              <div className="h-3 w-44 bg-glass-rim rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
