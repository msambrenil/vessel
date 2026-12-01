"use client";

import React, { useCallback } from "react";
import { useRouter } from "@/lib/navigation/router";
import { SignalCreatorSheet } from "@/components/signal/SignalCreatorSheet";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";

export default function RadarEchoPage() {
  const router = useRouter();

  const handleClose = useCallback(() => {
    safeStartViewTransition(() => {
      router.push("/radar");
    });
  }, [router]);

  return (
    <div className="w-full flex-1 flex flex-col min-h-[100dvh] bg-transparent text-glass-primary">
      <SignalCreatorSheet embedded={true} onClose={handleClose} />
    </div>
  );
}
