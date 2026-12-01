"use client";

import React, { useCallback } from "react";
import { useRouter } from "@/lib/navigation/router";
import { TravelModeModal } from "@/components/radar/TravelModeModal";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";

export default function RadarTravelPage() {
  const router = useRouter();

  const handleClose = useCallback(() => {
    safeStartViewTransition(() => {
      router.push("/radar");
    });
  }, [router]);

  return (
    <div className="w-full h-full min-h-[100dvh] flex flex-col bg-glass-canvas text-glass-primary">
      <TravelModeModal embedded={true} onClose={handleClose} />
    </div>
  );
}
