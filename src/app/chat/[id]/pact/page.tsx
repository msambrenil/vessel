"use client";

import React, { useCallback, useEffect } from "react";
import { useRouter, useParams } from "@/lib/navigation/router";
import { TacticalPactSheet } from "@/components/pact/TacticalPactSheet";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import { usePact } from "@/context/VesselContext";

export default function ChatPactPage() {
  const router = useRouter();
  const params = useParams();
  const id = Array.isArray(params?.id)
    ? params.id[0]
    : (params?.id as string) || "";
  const { closePactSheet } = usePact();

  useEffect(() => {
    closePactSheet?.();
  }, [closePactSheet]);

  const handleClose = useCallback(() => {
    closePactSheet?.();
    safeStartViewTransition(() => {
      router.push(`/chat/${id}`);
    });
  }, [closePactSheet, router, id]);

  return (
    <div className="w-full flex-1 h-full max-h-full min-h-0 flex flex-col overflow-hidden bg-transparent text-glass-primary">
      <TacticalPactSheet
        embedded={true}
        onClose={handleClose}
        partnerId={id}
        chatId={id}
      />
    </div>
  );
}
