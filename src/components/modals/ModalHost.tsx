"use client";

import React, { memo } from "react";
import { lazyComponent } from "@/lib/ui/lazyComponent";
import { useLogistics, useSettings } from "@/context/VesselContext";

const VoiceVibeRecorderModal = lazyComponent(() =>
  import("@/components/profile/VoiceVibeRecorderModal").then((m) => ({
    default: m.VoiceVibeRecorderModal,
  }))
);
const DuoLinkModal = lazyComponent(() =>
  import("@/components/profile/DuoLinkModal").then((m) => ({ default: m.DuoLinkModal }))
);

const LogisticsModalHost = memo(function LogisticsModalHost() {
  const { featureFlags } = useSettings();
  const duoModeEnabled = Boolean(featureFlags?.duoModeEnabled);
  const { isDuoModalOpen, isVoiceRecorderOpen } = useLogistics();

  if (!(duoModeEnabled && isDuoModalOpen) && !isVoiceRecorderOpen) {
    return null;
  }

  return (
    <>
      {isVoiceRecorderOpen && <VoiceVibeRecorderModal />}
      {duoModeEnabled && isDuoModalOpen && <DuoLinkModal />}
    </>
  );
});

/**
 * ModalHost: Orquestador minimalista exclusivamente para overlays globales de audio y Dúo.
 * Todo flujo con subruta App Router (/auth, /account/verify, /onboarding/intent,
 * /radar/travel, /radar/echo, /chat/[id]/pact, /chat/[id]/boundaries, /chat/[id]/en-route, /diary/new)
 * se resuelve por navegación nativa Zero-Modal.
 */
export const ModalHost: React.FC = memo(function ModalHost() {
  return <LogisticsModalHost />;
});
