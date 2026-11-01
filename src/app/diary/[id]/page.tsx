"use client";

import React, { useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import { LoverDossierModal } from "@/components/diary/LoverDossierModal";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";

interface DiaryDetailPageProps {
  params?: Promise<{ id: string }>;
}

export default function DiaryDetailPage({ params }: DiaryDetailPageProps) {
  const router = useRouter();
  const routeParams = useParams();
  const rawId = routeParams?.id;
  const profileId = Array.isArray(rawId) ? rawId[0] : (rawId as string) || "";

  const handleClose = useCallback(() => {
    safeStartViewTransition(() => {
      router.push("/diary");
    });
  }, [router]);

  return (
    <div className="w-full flex-1 flex flex-col min-h-[100dvh] bg-transparent text-glass-primary">
      <LoverDossierModal profileId={profileId} onClose={handleClose} embedded={true} />
    </div>
  );
}
