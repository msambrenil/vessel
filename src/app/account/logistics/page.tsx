"use client";

import { useEffect } from "react";
import { useRouter } from "@/lib/navigation/router";

/**
 * Ruta unificada en /account/vibe ("Mi Ficha & Lugar").
 * Mantiene compatibilidad de enlaces antiguos redirigiendo sin bloquear.
 */
export default function AccountLogisticsPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/account/vibe");
  }, [router]);

  return null;
}
