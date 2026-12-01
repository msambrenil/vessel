"use client";

import React, { memo } from "react";
import { lazyComponent } from "@/lib/ui/lazyComponent";
import { useAuth, useLogistics, useSettings } from "@/context/VesselContext";

// Overlays verdaderamente globales (sin subruta dedicada)
const AuthModal = lazyComponent(() =>
  import("@/components/auth/AuthModal").then((m) => ({ default: m.AuthModal }))
);
const LivenessVerificationModal = lazyComponent(() =>
  import("@/components/auth/LivenessVerificationModal").then((m) => ({
    default: m.LivenessVerificationModal,
  }))
);
const VoiceVibeRecorderModal = lazyComponent(() =>
  import("@/components/profile/VoiceVibeRecorderModal").then((m) => ({
    default: m.VoiceVibeRecorderModal,
  }))
);
const DuoLinkModal = lazyComponent(() =>
  import("@/components/profile/DuoLinkModal").then((m) => ({ default: m.DuoLinkModal }))
);

const AuthModalHost = memo(function AuthModalHost() {
  const {
    isAuthModalOpen,
    authModalMode,
    closeAuthModal,
    isLivenessModalOpen,
  } = useAuth();

  const shouldShowAuthModal = isAuthModalOpen && authModalMode !== "verify";

  if (!shouldShowAuthModal && !isLivenessModalOpen) {
    return null;
  }

  return (
    <>
      {shouldShowAuthModal && (
        <AuthModal onClose={closeAuthModal} initialMode={authModalMode} />
      )}
      {isLivenessModalOpen && <LivenessVerificationModal />}
    </>
  );
});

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
 * ModalHost: Orquestador minimalista exclusivamente para overlays globales reales.
 * Todo flujo con subruta App Router (/auth, /account/verify, /onboarding/intent,
 * /radar/travel, /radar/echo, /chat/[id]/pact, /chat/[id]/en-route, /diary/new)
 * se resuelve por navegación nativa Zero-Modal.
 */
export const ModalHost: React.FC = memo(function ModalHost() {
  return (
    <>
      <AuthModalHost />
      <LogisticsModalHost />
    </>
  );
});
