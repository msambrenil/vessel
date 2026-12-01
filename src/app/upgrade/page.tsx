"use client";

import React, { useCallback } from "react";
import { useRouter } from "@/lib/navigation/router";
import { UnlimitedPaywallModal } from "@/components/subscription/UnlimitedPaywallModal";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";

export default function UpgradePage() {
  const router = useRouter();

  const handleClose = useCallback(() => {
    safeStartViewTransition(() => {
      if (window.history.length > 1) {
        router.back();
      } else {
        router.push("/radar");
      }
    });
  }, [router]);

  return (
    <div className="w-full flex-1 flex flex-col min-h-[100dvh] bg-transparent text-glass-primary">
      <UnlimitedPaywallModal embedded={true} onClose={handleClose} />
    </div>
  );
}
