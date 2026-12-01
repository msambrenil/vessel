"use client";

import React, { useCallback } from "react";
import { useRouter } from "@/lib/navigation/router";
import { CreateDiaryEntryModal } from "@/components/diary/CreateDiaryEntryModal";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";

export default function NewDiaryEntryPage() {
  const router = useRouter();

  const handleClose = useCallback(() => {
    safeStartViewTransition(() => {
      router.push("/diary");
    });
  }, [router]);

  return (
    <div className="w-full flex-1 flex flex-col min-h-[100dvh] bg-transparent text-glass-primary">
      <CreateDiaryEntryModal onClose={handleClose} embedded={true} />
    </div>
  );
}
