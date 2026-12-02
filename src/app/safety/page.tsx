"use client";

import React, { useEffect } from "react";
import { useRouter } from "@/lib/navigation/router";
import { Skeleton } from "@/components/ui";

/**
 * Ruta de compatibilidad: unificada con /account/security?section=health
 */
export default function SafetyPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/account/security?section=health");
  }, [router]);

  return (
    <div className="px-3.5 sm:px-6 lg:px-8 py-4 max-w-[2200px] mx-auto w-full space-y-4">
      <Skeleton className="h-14 w-full rounded-2xl" />
      <Skeleton className="h-44 w-full rounded-3xl" />
    </div>
  );
}
