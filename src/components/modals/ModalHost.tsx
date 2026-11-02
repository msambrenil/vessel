"use client";

import React, { memo } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import {
  useAuth,
  useLogistics,
  useSignal,
  useResonance,
  usePact,
  useDiary,
} from "@/context/VesselContext";

// ==========================================
// 1. Auth, Identidad & Onboarding
// ==========================================
const IdentityVerificationModal = dynamic(
  () => import("@/components/auth/IdentityVerificationModal").then((m) => m.IdentityVerificationModal),
  { ssr: false }
);
const AuthModal = dynamic(
  () => import("@/components/auth/AuthModal").then((m) => m.AuthModal),
  { ssr: false }
);
const GenderInterestOnboardingModal = dynamic(
  () => import("@/components/auth/GenderInterestOnboardingModal").then((m) => m.GenderInterestOnboardingModal),
  { ssr: false }
);
const LivenessVerificationModal = dynamic(
  () => import("@/components/auth/LivenessVerificationModal").then((m) => m.LivenessVerificationModal),
  { ssr: false }
);

// ==========================================
// 2. Suite Táctica & Logística
// ==========================================
const EnRouteTrackerModal = dynamic(
  () => import("@/components/radar/EnRouteTrackerModal").then((m) => m.EnRouteTrackerModal),
  { ssr: false }
);
const TravelModeModal = dynamic(
  () => import("@/components/radar/TravelModeModal").then((m) => m.TravelModeModal),
  { ssr: false }
);
const GeoBatteryModal = dynamic(
  () => import("@/components/radar/GeoBatteryModal").then((m) => m.GeoBatteryModal),
  { ssr: false }
);
const DuoLinkModal = dynamic(
  () => import("@/components/profile/DuoLinkModal").then((m) => m.DuoLinkModal),
  { ssr: false }
);
const VoiceVibeRecorderModal = dynamic(
  () =>
    import("@/components/profile/VoiceVibeRecorderModal").then(
      (m) => m.VoiceVibeRecorderModal
    ),
  { ssr: false }
);

// ==========================================
// 3. Señal, Resonancia & El Pacto
// ==========================================
const SignalCreatorSheet = dynamic(
  () => import("@/components/signal/SignalCreatorSheet"),
  { ssr: false }
);
const DesireMapConfigSheet = dynamic(
  () =>
    import("@/components/account/sheets/DesireMapConfigSheet").then(
      (m) => m.DesireMapConfigSheet
    ),
  { ssr: false }
);
const SparkIcebreakerModal = dynamic(
  () =>
    import("@/components/chat/SparkIcebreakerModal").then(
      (m) => m.SparkIcebreakerModal
    ),
  { ssr: false }
);
const TacticalPactSheet = dynamic(
  () =>
    import("@/components/pact/TacticalPactSheet").then(
      (m) => m.TacticalPactSheet
    ),
  { ssr: false }
);
const CreateDiaryEntryModal = dynamic(
  () =>
    import("@/components/diary/CreateDiaryEntryModal").then(
      (m) => m.CreateDiaryEntryModal
    ),
  { ssr: false }
);

const AuthModalHost = memo(function AuthModalHost() {
  const {
    isAuthModalOpen,
    authModalMode,
    closeAuthModal,
    isLivenessModalOpen,
    isGenderOnboardingOpen,
  } = useAuth();

  if (!isAuthModalOpen && !isGenderOnboardingOpen && !isLivenessModalOpen) {
    return null;
  }

  return (
    <>
      {isAuthModalOpen && (
        authModalMode === "verify" ? (
          <IdentityVerificationModal onClose={closeAuthModal} />
        ) : (
          <AuthModal onClose={closeAuthModal} initialMode={authModalMode} />
        )
      )}
      {isGenderOnboardingOpen && <GenderInterestOnboardingModal />}
      {isLivenessModalOpen && <LivenessVerificationModal />}
    </>
  );
});

const LogisticsModalHost = memo(function LogisticsModalHost() {
  const pathname = usePathname();
  const {
    isEnRouteModalOpen,
    isTravelModalOpen,
    isGeoBatteryModalOpen,
    closeGeoBatteryModal,
    isDuoModalOpen,
    isVoiceRecorderOpen,
  } = useLogistics();

  const isTravelRoute = pathname === "/radar/travel";
  const isEnRouteRoute = pathname?.includes("/en-route");

  if (!isEnRouteModalOpen && !isTravelModalOpen && !isGeoBatteryModalOpen && !isDuoModalOpen && !isVoiceRecorderOpen) {
    return null;
  }

  return (
    <>
      {isEnRouteModalOpen && !isEnRouteRoute && <EnRouteTrackerModal />}
      {isTravelModalOpen && !isTravelRoute && <TravelModeModal />}
      {isGeoBatteryModalOpen && (
        <GeoBatteryModal onClose={closeGeoBatteryModal} />
      )}
      {isDuoModalOpen && <DuoLinkModal />}
      {isVoiceRecorderOpen && <VoiceVibeRecorderModal />}
    </>
  );
});

const SignalModalHost = memo(function SignalModalHost() {
  const { isSignalCreatorOpen } = useSignal();
  return <>{isSignalCreatorOpen && <SignalCreatorSheet />}</>;
});

const ResonanceModalHost = memo(function ResonanceModalHost() {
  const { isDesireMapOpen, isSparkModalOpen } = useResonance();
  return (
    <>
      {isDesireMapOpen && <DesireMapConfigSheet />}
      {isSparkModalOpen && <SparkIcebreakerModal />}
    </>
  );
});

const PactModalHost = memo(function PactModalHost() {
  const pathname = usePathname();
  const { isPactSheetOpen } = usePact();
  const isPactRoute = pathname?.endsWith("/pact");
  return <>{isPactSheetOpen && !isPactRoute && <TacticalPactSheet />}</>;
});

const DiaryModalHost = memo(function DiaryModalHost() {
  const pathname = usePathname();
  const { isDiaryModalOpen, closeCreateDiaryModal } = useDiary();
  const isDiaryNewRoute = pathname === "/diary/new";
  if (!isDiaryModalOpen || isDiaryNewRoute) return null;
  return <CreateDiaryEntryModal onClose={closeCreateDiaryModal} />;
});

/**
 * ModalHost: Orquestador residual táctico para transiciones que aún no tienen ruta dedicada.
 * Radar, Chat, Ajustes, QR, Salud y Noche han sido erradicados a rutas nativas de Next.js App Router.
 */
export const ModalHost: React.FC = memo(function ModalHost() {
  return (
    <>
      {/* 1. Auth & Identidad */}
      <AuthModalHost />

      {/* 2. Suite Táctica & Logística Residual */}
      <LogisticsModalHost />

      {/* 3. Emisor de Señal */}
      <SignalModalHost />

      {/* 4. Resonancia Recíproca & Chispa */}
      <ResonanceModalHost />

      {/* 5. El Pacto — Consolidación Táctica de Encuentros */}
      <PactModalHost />

      {/* 6. Bitácora & Citas — Agendar Salida y Documentar */}
      <DiaryModalHost />
    </>
  );
});
