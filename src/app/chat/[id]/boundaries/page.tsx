"use client";

import React, { useCallback } from "react";
import { useRouter, useParams } from "@/lib/navigation/router";
import { BoundaryManagerModal } from "@/components/chat/BoundaryManagerModal";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";

export default function ChatBoundariesPage() {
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
      <BoundaryManagerModal
        profileId={id}
        onClose={handleClose}
        embedded={true}
      />
    </div>
  );
}
