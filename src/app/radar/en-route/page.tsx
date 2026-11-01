"use client";

import React, { useCallback } from "react";
import { useRouter } from "next/navigation";
import { EnRouteTrackerModal } from "@/components/radar/EnRouteTrackerModal";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";

export default function RadarEnRoutePage() {
  const router = useRouter();

  const handleClose = useCallback(() => {
    safeStartViewTransition(() => {
      router.push("/radar");
    });
  }, [router]);

  return (
    <div className="w-full h-full min-h-[100dvh] flex flex-col bg-obsidian-deep">
      <EnRouteTrackerModal
        embedded={true}
        onClose={handleClose}
      />
    </div>
  );
}
