"use client";

import React, { useCallback } from "react";
import { useRouter } from "@/lib/navigation/router";
import { ItsExposureModal } from "@/components/diary/ItsExposureModal";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";

export default function DiaryExposurePage() {
  const router = useRouter();

  const handleClose = useCallback(() => {
    safeStartViewTransition(() => {
      if (typeof window !== "undefined" && window.history.length > 1) {
        router.back();
      } else {
        router.push("/account/security");
      }
    });
  }, [router]);

  return (
    <div className="w-full flex-1 flex flex-col min-h-[100dvh] bg-transparent text-glass-primary p-3.5 sm:p-6 max-w-3xl mx-auto">
      <ItsExposureModal embedded={true} onClose={handleClose} />
    </div>
  );
}
