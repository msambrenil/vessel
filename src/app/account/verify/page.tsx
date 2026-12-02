"use client";

import React, { useCallback, useMemo } from "react";
import { useRouter } from "@/lib/navigation/router";
import { IdentityVerificationModal } from "@/components/auth/IdentityVerificationModal";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";

export default function AccountVerifyPage() {
  const router = useRouter();

  const initialStep = useMemo<"oauth" | "liveness">(() => {
    if (typeof window === "undefined") return "oauth";
    const method = new URLSearchParams(window.location.search).get("method");
    return method === "liveness" ? "liveness" : "oauth";
  }, []);

  const handleClose = useCallback(() => {
    safeStartViewTransition(() => {
      router.push("/account");
    });
  }, [router]);

  return (
    <div className="w-full h-full min-h-[100dvh] flex flex-col bg-transparent text-glass-primary">
      <IdentityVerificationModal
        embedded={true}
        initialStep={initialStep}
        onClose={handleClose}
      />
    </div>
  );
}
