"use client";

import React, { useCallback } from "react";
import { useRouter } from "next/navigation";
import { ProposePlaceForm } from "@/components/radar/ProposePlaceForm";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";

export default function NewTacticalPlacePage() {
  const router = useRouter();

  const handleClose = useCallback(() => {
    safeStartViewTransition(() => {
      router.push("/radar");
    });
  }, [router]);

  return (
    <div className="w-full h-full min-h-[100dvh] flex flex-col bg-obsidian-deep">
      <ProposePlaceForm embedded={true} onClose={handleClose} />
    </div>
  );
}
