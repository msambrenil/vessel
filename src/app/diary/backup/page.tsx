"use client";

import React, { useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useDiary, useSettings } from "@/context/VesselContext";
import { DiaryBackupModal } from "@/components/diary/DiaryBackupModal";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";

export default function DiaryBackupPage() {
  const router = useRouter();
  const { diaryEntries, profileDossiers, restoreDiaryBackup } = useDiary();
  const { language, t } = useSettings();

  const handleClose = useCallback(() => {
    safeStartViewTransition(() => {
      router.push("/diary");
    });
  }, [router]);

  const exportPayload = useMemo(() => ({
    entries: diaryEntries,
    dossiers: profileDossiers || {},
  }), [diaryEntries, profileDossiers]);

  return (
    <div className="w-full h-full min-h-[100dvh] flex flex-col bg-transparent text-glass-primary">
      <DiaryBackupModal
        isOpen={true}
        embedded={true}
        onClose={handleClose}
        exportPayload={exportPayload}
        onRestoreBackup={restoreDiaryBackup}
        language={language}
        t={t}
      />
    </div>
  );
}
