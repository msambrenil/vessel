"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { QuickShareQrModal } from "@/components/profile/QuickShareQrModal";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";

export default function AccountQrPage() {
  const router = useRouter();

  const handleClose = () => {
    safeStartViewTransition(() => {
      router.push("/account");
    });
  };

  return (
    <div className="w-full flex-1 flex flex-col min-h-[100dvh] bg-transparent text-glass-primary">
      <QuickShareQrModal
        isOpen={true}
        onClose={handleClose}
        embedded={true}
      />
    </div>
  );
}
