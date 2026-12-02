"use client";

import React, { useCallback, useMemo } from "react";
import { useRouter } from "@/lib/navigation/router";
import { AuthModal } from "@/components/auth/AuthModal";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";

type AllowedAuthInitialMode =
  | "login"
  | "register"
  | "forgot_password"
  | "link"
  | "session";

export default function AuthPage() {
  const router = useRouter();

  const initialMode = useMemo<AllowedAuthInitialMode>(() => {
    if (typeof window === "undefined") return "login";
    const mode = new URLSearchParams(window.location.search).get("mode");
    if (
      mode === "login" ||
      mode === "register" ||
      mode === "forgot_password" ||
      mode === "link" ||
      mode === "session"
    ) {
      return mode;
    }
    return "login";
  }, []);

  const handleClose = useCallback(() => {
    safeStartViewTransition(() => {
      router.push("/radar");
    });
  }, [router]);

  return (
    <div className="w-full h-full min-h-[100dvh] flex flex-col bg-transparent text-glass-primary">
      <AuthModal embedded={true} initialMode={initialMode} onClose={handleClose} />
    </div>
  );
}
