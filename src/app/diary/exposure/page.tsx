"use client";

import React, { useCallback } from "react";
import { useRouter } from "next/navigation";
import { ItsExposureModal } from "@/components/diary/ItsExposureModal";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";

export default function DiaryExposurePage() {
  const router = useRouter();

  const handleClose = useCallback(() => {
    safeStartViewTransition(() => {
      router.push("/diary");
    });
  }, [router]);

  return (
    <div className="w-full h-full min-h-[100dvh] flex flex-col bg-transparent text-glass-primary">
      <ItsExposureModal embedded={true} onClose={handleClose} />
    </div>
  );
}
