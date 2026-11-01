"use client";

import React, { createContext, useContext, useMemo, useCallback, useRef, useEffect } from "react";
import {
  SettingsProvider,
  useSettings,
  SettingsContextType,
  FREE_TIER_LIMITS,
  AppMode,
} from "./domains/SettingsContext";
import {
  AuthProvider,
  useAuth,
  AuthContextType,
  MyProfileState,
  CLEAN_UNAUTHENTICATED_PROFILE,
  INITIAL_MY_PROFILE,
} from "./domains/AuthContext";
import {
  SafetyProvider,
  useSafety,
  SafetyContextType,
} from "./domains/SafetyContext";
import {
  LogisticsProvider,
  useLogistics,
  useLogisticsOptional,
  LogisticsContextType,
} from "./domains/LogisticsContext";
import {
  RadarMatrixProvider,
  useRadarMatrix,
  useRadarMatrixOptional,
  RadarMatrixContextType,
  createFallbackProfile,
} from "./domains/RadarMatrixContext";
import {
  ChatProvider,
  useChat,
  ChatContextType,
} from "./domains/ChatContext";
import {
  DiaryProvider,
  useDiary,
  DiaryContextType,
} from "./domains/DiaryContext";
import {
  SignalProvider,
  useSignal,
  useSignalOptional,
  SignalContextType,
} from "./domains/SignalContext";
import {
  EcoProvider,
  useEco,
  EcoContextType,
} from "./domains/EcoContext";
import {
  ResonanceProvider,
  useResonance,
  ResonanceContextType,
} from "./domains/ResonanceContext";
import {
  PactProvider,
  usePact,
  PactContextType,
} from "./domains/PactContext";
import {
  NocheVivaProvider,
  useNocheViva,
  NocheVivaContextType,
} from "./domains/NocheVivaContext";
import {
  CircleProvider,
  useCircle,
  useCircleOptional,
  CircleContextType,
} from "./domains/CircleContext";

// Re-export types and domain utilities
export type {
  MyProfileState,
  AppMode,
  SignalContextType,
  EcoContextType,
  ResonanceContextType,
  PactContextType,
  NocheVivaContextType,
};
export { FREE_TIER_LIMITS, CLEAN_UNAUTHENTICATED_PROFILE, INITIAL_MY_PROFILE, createFallbackProfile };

// Re-export domain hooks for granular consumption in new/refactored components
export {
  useSettings,
  useAuth,
  useSafety,
  useLogistics,
  useLogisticsOptional,
  useRadarMatrix,
  useRadarMatrixOptional,
  useChat,
  useDiary,
  useSignal,
  useSignalOptional,
  useEco,
  useResonance,
  usePact,
  useNocheViva,
  useCircle,
  useCircleOptional,
};

// Composite Facade Type that unites all specialized domains
export type VesselContextType = SettingsContextType &
  AuthContextType &
  SafetyContextType &
  LogisticsContextType &
  RadarMatrixContextType &
  ChatContextType &
  DiaryContextType &
  SignalContextType &
  EcoContextType &
  ResonanceContextType &
  PactContextType &
  NocheVivaContextType &
  CircleContextType;

const VesselContext = createContext<VesselContextType | undefined>(undefined);

/**
 * VesselContextBridge: Enlaza reactivamente las mutaciones transversales entre dominios
 * (Karma de respeto en Auth, revocación de bóvedas en Diario, y avisos En Camino en Chat).
 */
const VesselContextBridge: React.FC<{
  sendChatMessageRef: React.MutableRefObject<((profileId: string, text: string) => void) | null>;
  revokeVaultRef: React.MutableRefObject<((targetProfileId: string) => void) | null>;
  respectBoostRef: React.MutableRefObject<(() => void) | null>;
}> = ({ sendChatMessageRef, revokeVaultRef, respectBoostRef }) => {
  const { myProfile, updateMyProfile } = useAuth();
  const { revokeVaultAccess } = useDiary();
  const { sendChatMessage } = useChat();

  useEffect(() => {
    sendChatMessageRef.current = (profileId: string, text: string) => {
      sendChatMessage(profileId, text);
    };
    revokeVaultRef.current = (targetProfileId: string) => {
      revokeVaultAccess(targetProfileId);
    };
    respectBoostRef.current = () => {
      const currentScore = myProfile.respectScore || 70;
      updateMyProfile({ respectScore: Math.min(100, currentScore + 5) });
    };
  }, [myProfile.respectScore, updateMyProfile, revokeVaultAccess, sendChatMessage, sendChatMessageRef, revokeVaultRef, respectBoostRef]);

  return null;
};

/**
 * VesselProvider
 * Hierarchical composition of all specialized domain providers in dependency order:
 * SettingsProvider -> AuthProvider -> SafetyProvider -> LogisticsProvider -> DiaryProvider -> ChatProvider -> RadarMatrixProvider -> SignalProvider -> EcoProvider -> ResonanceProvider -> PactProvider -> NocheVivaProvider -> CircleProvider
 *
 * 2026 Architecture: Atomic domain providers prevent monolithic re-render cascades.
 */
export const VesselProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const sendChatMessageRef = useRef<((profileId: string, text: string) => void) | null>(null);
  const revokeVaultRef = useRef<((targetProfileId: string) => void) | null>(null);
  const respectBoostRef = useRef<(() => void) | null>(null);

  const handleSendChatMessage = useCallback((profileId: string, text: string) => {
    sendChatMessageRef.current?.(profileId, text);
  }, []);

  const handleRevokeVault = useCallback((targetProfileId: string) => {
    revokeVaultRef.current?.(targetProfileId);
  }, []);

  const handleRespectBoost = useCallback(() => {
    respectBoostRef.current?.();
  }, []);

  const handleSendItsAlertMessages = useCallback((alertData: any, label: string) => {
    if (alertData.notifiedProfileIds && Array.isArray(alertData.notifiedProfileIds)) {
      alertData.notifiedProfileIds.forEach((pid: string) => {
        sendChatMessageRef.current?.(
          pid,
          `⚠️ ALERTA DE SALUD COMUNITARIA: Un contacto reciente informó exposición preventiva a ${label}. Te recomendamos realizarte un chequeo médico de rutina.`
        );
      });
    }
  }, []);

  return (
    <SettingsProvider>
      <AuthProvider>
        <SafetyProvider>
          <LogisticsProvider onSendChatMessage={handleSendChatMessage}>
            <DiaryProvider onSendItsAlertMessages={handleSendItsAlertMessages}>
              <ChatProvider onRevokeVault={handleRevokeVault} onRespectBoost={handleRespectBoost}>
                <RadarMatrixProvider>
                  <SignalProvider initialViewMode="grid">
                    <EcoProvider>
                      <ResonanceProvider>
                        <PactProvider>
                          <NocheVivaProvider>
                            <CircleProvider>
                              <VesselContextBridge
                                sendChatMessageRef={sendChatMessageRef}
                                revokeVaultRef={revokeVaultRef}
                                respectBoostRef={respectBoostRef}
                              />
                              {children}
                            </CircleProvider>
                          </NocheVivaProvider>
                        </PactProvider>
                      </ResonanceProvider>
                    </EcoProvider>
                  </SignalProvider>
                </RadarMatrixProvider>
              </ChatProvider>
            </DiaryProvider>
          </LogisticsProvider>
        </SafetyProvider>
      </AuthProvider>
    </SettingsProvider>
  );
};



/**
 * @deprecated PROHIBIDO en arquitectura 2026 (Rule 11).
 * Consumir exclusivamente hooks atómicos por dominio:
 * useAuth, useSettings, useRadarMatrix, useChat, useLogistics, useDiary, useSafety.
 */
export const useVessel = (): VesselContextType => {
  const context = useContext(VesselContext);
  if (!context) {
    throw new Error(
      "[VESSEL 2026] useVessel() está deprecado y prohibido para evitar Context Hell y cascadas de re-renders. Usá hooks atómicos (useAuth, useRadarMatrix, useChat, etc.)."
    );
  }
  return context;
};
