"use client";

import React, { useCallback } from "react";
import { useRouter, useParams } from "@/lib/navigation/router";
import { EnRouteTrackerModal } from "@/components/radar/EnRouteTrackerModal";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";

export default function ChatEnRoutePage() {
  const router = useRouter();
  const params = useParams();
  const id = Array.isArray(params?.id) ? params.id[0] : (params?.id as string) || "";

  const handleClose = useCallback(() => {
    safeStartViewTransition(() => {
      router.push(`/chat/${id}`);
    });
  }, [router, id]);

  return (
    <div className="w-full h-full min-h-[100dvh] flex flex-col bg-glass-canvas text-glass-primary">
      <EnRouteTrackerModal
        embedded={true}
        onClose={handleClose}
        targetProfileId={id}
      />
    </div>
  );
}
