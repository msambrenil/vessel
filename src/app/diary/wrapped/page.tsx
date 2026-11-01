"use client";

import React, { useCallback } from "react";
import { useRouter } from "next/navigation";
import { VesselWrappedModal } from "@/components/diary/VesselWrappedModal";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";

export default function DiaryWrappedPage() {
  const router = useRouter();

  const handleClose = useCallback(() => {
    safeStartViewTransition(() => {
      router.push("/diary");
    });
  }, [router]);

  return (
    <div className="w-full h-full min-h-[100dvh] flex flex-col bg-transparent text-glass-primary">
      <VesselWrappedModal embedded={true} onClose={handleClose} />
    </div>
  );
}
