"use client";

import React, { useCallback } from "react";
import { useRouter } from "@/lib/navigation/router";
import { IdentityVerificationModal } from "@/components/auth/IdentityVerificationModal";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";

export default function AccountVerifyPage() {
  const router = useRouter();

  const handleClose = useCallback(() => {
    safeStartViewTransition(() => {
      router.push("/account");
    });
  }, [router]);

  return (
    <div className="w-full h-full min-h-[100dvh] flex flex-col bg-transparent text-glass-primary">
      <IdentityVerificationModal embedded={true} onClose={handleClose} />
    </div>
  );
}
