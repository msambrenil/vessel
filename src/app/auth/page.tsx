"use client";

import React, { useCallback } from "react";
import { useRouter } from "@/lib/navigation/router";
import { AuthModal } from "@/components/auth/AuthModal";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";

export default function AuthPage() {
  const router = useRouter();

  const handleClose = useCallback(() => {
    safeStartViewTransition(() => {
      router.push("/radar");
    });
  }, [router]);

  return (
    <div className="w-full h-full min-h-[100dvh] flex flex-col bg-transparent text-glass-primary">
      <AuthModal embedded={true} onClose={handleClose} />
    </div>
  );
}
