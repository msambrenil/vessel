"use client";

import React, { useCallback } from "react";
import { useRouter } from "@/lib/navigation/router";
import { GenderInterestOnboardingModal } from "@/components/auth/GenderInterestOnboardingModal";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";

export default function OnboardingIntentPage() {
  const router = useRouter();

  const handleClose = useCallback(() => {
    safeStartViewTransition(() => {
      router.push("/radar");
    });
  }, [router]);

  return (
    <div className="w-full h-full min-h-[100dvh] flex flex-col bg-transparent text-glass-primary">
      <GenderInterestOnboardingModal embedded={true} onClose={handleClose} />
    </div>
  );
}
