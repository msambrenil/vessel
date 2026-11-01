"use client";

import React, { useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import { TacticalPactSheet } from "@/components/pact/TacticalPactSheet";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";

export default function ChatPactPage() {
  const router = useRouter();
  const params = useParams();
  const id = Array.isArray(params?.id) ? params.id[0] : (params?.id as string) || "";

  const handleClose = useCallback(() => {
    safeStartViewTransition(() => {
      router.push(`/chat/${id}`);
    });
  }, [router, id]);

  return (
    <div className="w-full h-full min-h-[100dvh] flex flex-col bg-transparent text-glass-primary">
      <TacticalPactSheet
        embedded={true}
        onClose={handleClose}
        partnerId={id}
        chatId={id}
      />
    </div>
  );
}
