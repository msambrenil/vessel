"use client";

import React, { useCallback, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Volume2,
  VolumeX,
  ShieldCheck,
  QrCode,
  HeartPulse,
  Navigation,
  WifiOff,
  CloudUpload,
} from "lucide-react";
import { subscribeOfflineQueue } from "@/lib/sync/offlineMutationQueue";
import { VesselLogo } from "./VesselLogo";
import {
  GlassEffectContainer,
  GlassEffectUnion,
  LiquidMorphTransition,
  ScrollEdgeGlassMask,
  TacticalAvatar,
  VESSEL_TOKENS,
  updateInteractiveSpecularPointer,
} from "@/components/ui";
import {
  useSettings,
  useAuth,
  useSafety,
  useChat,
} from "@/context/VesselContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";

export interface BrutalistHeaderProps {
  isCompact?: boolean;
}

export const BrutalistHeader: React.FC<BrutalistHeaderProps> = ({
  isCompact = false,
}) => {
  const router = useRouter();
  const { appSettings, updateAppSettings, language, t } = useSettings();
  const { myProfile, isAuthenticated, authUser, myBodyState } = useAuth();
  const { harmReductionSession } = useSafety();
  const { activeRendezvous, setActiveChatProfileId } = useChat();

  const [isMounted, setIsMounted] = useState<boolean>(false);
  const [isOffline, setIsOffline] = useState<boolean>(false);
  const [pendingQueueCount, setPendingQueueCount] = useState<number>(0);
  const [isAudioUnlocked, setIsAudioUnlocked] = useState<boolean>(() =>
    audioEngine.getIsAudioUnlocked()
  );

  useEffect(() => {
    setIsMounted(true);
    setIsOffline(typeof navigator !== "undefined" && navigator.onLine === false);

    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    const unsubQueue = subscribeOfflineQueue((items) => {
      setPendingQueueCount(items.length);
    });

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      unsubQueue();
    };
  }, []);

  useEffect(() => {
    const unsubscribe = audioEngine.subscribeAudioUnlocked((unlocked) => {
      setIsAudioUnlocked(unlocked);
    });
    return () => unsubscribe();
  }, []);

  const handleToggleAudio = useCallback(async () => {
    if (!isAudioUnlocked) {
      await audioEngine.unlockAudioOnUserGesture();
    }
    const nextSound = !appSettings.soundEnabled;
    updateAppSettings({ soundEnabled: nextSound });
    if (nextSound) {
      audioEngine.triggerTacticalPulse();
      audioEngine.playSubBass(65, 0.15);
    } else {
      audioEngine.triggerTacticalPulse();
    }
  }, [isAudioUnlocked, appSettings.soundEnabled, updateAppSettings]);

  const handleLogoClick = useCallback(() => {
    audioEngine.playPulse();
    safeStartViewTransition(() => {
      router.push("/radar");
    });
  }, [router]);

  const handleSafetyClick = useCallback(() => {
    audioEngine.playPulse();
    safeStartViewTransition(() => {
      router.push("/safety");
    });
  }, [router]);

  const handleQrClick = useCallback(() => {
    audioEngine.playSubBass(65);
    safeStartViewTransition(() => {
      router.push("/account/qr");
    });
  }, [router]);

  const handleProfileClick = useCallback(() => {
    audioEngine.playPulse();
    safeStartViewTransition(() => {
      router.push("/account");
    });
  }, [router]);

  const rawCodename = authUser?.email
    ? authUser.email.split("@")[0].toUpperCase()
    : language === "es"
    ? "INVITADO"
    : "GUEST";
  const userCodename = myProfile?.codename || rawCodename;
  const guestLabel = language === "es" ? "Invitado" : "Guest";

  const instrumentBtnBase =
    "relative w-11 h-9 min-w-[44px] rounded-full flex items-center justify-center border-0 bg-transparent hover:bg-obsidian-hover/65 active:scale-[0.95] text-glass-secondary hover:text-glass-primary liquid-glass-interactive transition-all duration-200 cursor-pointer after:absolute after:-inset-y-1 after:inset-x-0 after:content-[''] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";

  return (
    <header
      data-compact={isCompact ? "true" : "false"}
      className={`sticky top-0 z-[45] w-full px-2 sm:px-3 ${
        isCompact
          ? "pt-[max(env(safe-area-inset-top,0px),4px)] pb-1"
          : "pt-[max(env(safe-area-inset-top,0px),6px)] pb-1.5"
      } select-none pointer-events-none transition-[transform,opacity] duration-200`}
    >
      {/* Adaptive Liquid Glass top scroll edge diffraction mask (iOS 26 topEdgeEffect) */}
      <ScrollEdgeGlassMask
        edge="top"
        intensity="soft"
        heightClassName="h-20"
        className="absolute -z-10"
      />

      <GlassEffectContainer
        namespace="global-header"
        spacing={8}
        className={`pointer-events-auto w-full max-w-7xl mx-auto pl-2.5 sm:pl-3.5 pr-1 sm:pr-1.5 ${
          isCompact ? "h-[46px]" : "h-[52px]"
        } rounded-full ${VESSEL_TOKENS.materials.chrome} flex items-center justify-between gap-1.5 sm:gap-2.5 transform-gpu transition-[transform,opacity,box-shadow] duration-200`}
      >
        {/* =========================================================
            ZONA IZQUIERDA: Marca VESSEL
            ========================================================= */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={handleLogoClick}
            title="VESSEL · Matriz & Radar"
            aria-label="VESSEL · Matriz & Radar"
            className="min-h-[44px] px-1.5 rounded-full flex items-center justify-center border-0 bg-transparent cursor-pointer active:scale-[0.97] transition-transform duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <VesselLogo size={isCompact ? 24 : 27} />
          </button>
        </div>

        {/* =========================================================
            ZONA CENTRAL: Cápsulas Vivas de Estado (PIN, Cuidado & Red)
            ========================================================= */}
        <div className="flex items-center justify-center gap-1.5 min-w-0 overflow-hidden">
          {isMounted && (isOffline || pendingQueueCount > 0) && (
            <div
              role="status"
              data-testid="header-offline-queue-pill"
              title={
                isOffline
                  ? language === "es"
                    ? `Sin conexión · ${pendingQueueCount} acciones en cola`
                    : `Offline · ${pendingQueueCount} queued`
                  : language === "es"
                  ? `Sincronizando ${pendingQueueCount} acciones pendientes`
                  : `Syncing ${pendingQueueCount} pending actions`
              }
              className="flex items-center gap-1 bg-amber-500/18 text-amber-500 px-2.5 py-1 min-h-[30px] rounded-full ring-1 ring-inset ring-amber-500/35 text-[11px] font-mono font-bold shrink-0"
            >
              {isOffline ? (
                <WifiOff className="w-3 h-3 shrink-0" aria-hidden="true" />
              ) : (
                <CloudUpload className="w-3 h-3 shrink-0 animate-pulse" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">
                {isOffline
                  ? language === "es"
                    ? "Offline"
                    : "Offline"
                  : language === "es"
                  ? "Sync"
                  : "Sync"}
              </span>
              {pendingQueueCount > 0 && <span>({pendingQueueCount})</span>}
            </div>
          )}

          {activeRendezvous && (
            <LiquidMorphTransition morphId="header-pin-pill" springPreset="droplet">
              <button
                type="button"
                onPointerMove={updateInteractiveSpecularPointer}
                onClick={() => {
                  audioEngine.playPulse();
                  if (activeRendezvous.profileId) {
                    setActiveChatProfileId(activeRendezvous.profileId);
                    safeStartViewTransition(() => {
                      router.push(`/chat/${activeRendezvous.profileId}`);
                    });
                  }
                }}
                className={`relative flex items-center gap-1.5 bg-bloodNeon/18 hover:bg-bloodNeon/26 text-bloodNeon px-2.5 sm:px-3 py-1 min-h-[34px] rounded-full border-0 ring-1 ring-inset ring-bloodNeon/40 shadow-[inset_0_1px_0_0_var(--vessel-specular-top),0_4px_16px_rgba(244,63,94,0.22)] cursor-pointer active:scale-[0.97] liquid-glass-interactive transition-all duration-200 shrink-0 ${VESSEL_TOKENS.touch.hitSlopY} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bloodNeon`}
                title={`Punto de Encuentro Activo con ${activeRendezvous.profileCodename || "usuario"}`}
              >
                <span className="w-2 h-2 rounded-full bg-bloodNeon shadow-[0_0_8px_rgba(244,63,94,0.95)] shrink-0" />
                <span className="text-xs text-bloodNeon font-semibold font-sans tracking-[-0.01em] truncate max-w-[104px] sm:max-w-none">
                  {t.header?.pinActive || "Ubicación activa"}
                </span>
                <Navigation className="w-3 h-3 text-bloodNeon shrink-0" />
              </button>
            </LiquidMorphTransition>
          )}

          {harmReductionSession?.isActive && (
            <LiquidMorphTransition morphId="header-safety-pill" springPreset="droplet">
              <button
                type="button"
                onPointerMove={updateInteractiveSpecularPointer}
                onClick={handleSafetyClick}
                className={`relative flex items-center gap-1.5 bg-emerald-500/18 hover:bg-emerald-500/26 text-emerald-500 px-2.5 sm:px-3 py-1 min-h-[34px] rounded-full border-0 ring-1 ring-inset ring-emerald-400/35 shadow-[inset_0_1px_0_0_var(--vessel-specular-top),0_4px_16px_rgba(16,185,129,0.20)] cursor-pointer active:scale-[0.97] liquid-glass-interactive transition-all duration-200 shrink-0 ${VESSEL_TOKENS.touch.hitSlopY} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mintNeon`}
                title="Asistente de Reducción de Daños Activo"
              >
                <HeartPulse className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span className="text-xs text-emerald-500 font-semibold font-sans tracking-[-0.01em] hidden sm:inline">
                  {t.header?.harmReductionActive || "Sesión activa"}
                </span>
              </button>
            </LiquidMorphTransition>
          )}
        </div>

        {/* =========================================================
            ZONA DERECHA: Cápsula Unida [ Audio · Escudo · QR ] + Avatar Óptico
            ========================================================= */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <GlassEffectUnion
            unionId="header-instruments"
            divided={false}
            aria-label={
              language === "es"
                ? "Controles rápidos de sistema"
                : "Quick system controls"
            }
            className="p-0.5"
          >
            {/* 1. Toggle de Audio Sub-Bass */}
            <button
              type="button"
              onPointerMove={updateInteractiveSpecularPointer}
              onClick={handleToggleAudio}
              aria-pressed={Boolean(appSettings.soundEnabled)}
              className={instrumentBtnBase}
              title={
                appSettings.soundEnabled
                  ? "Audio Sub-Bass activado"
                  : "Audio desactivado"
              }
              aria-label={
                appSettings.soundEnabled ? "Silenciar audio" : "Activar audio"
              }
            >
              {appSettings.soundEnabled ? (
                <Volume2 className="w-4 h-4 text-electricViolet-glow drop-shadow-[0_0_8px_rgba(167,139,250,0.65)]" />
              ) : (
                <VolumeX className="w-4 h-4 text-glass-muted" />
              )}
            </button>

            {/* 2. Escudo de Cuidado y Reducción de Daños */}
            <button
              type="button"
              onPointerMove={updateInteractiveSpecularPointer}
              onClick={handleSafetyClick}
              className={instrumentBtnBase}
              title={
                language === "es"
                  ? "Reducción de Daños & Emergencias"
                  : "Harm Reduction & Safety"
              }
              aria-label={
                language === "es"
                  ? "Cuidado y Reducción de Daños"
                  : "Safety & Harm Reduction"
              }
            >
              <ShieldCheck
                className={`w-4 h-4 ${
                  harmReductionSession?.isActive
                    ? "text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.75)]"
                    : "text-glass-secondary"
                }`}
              />
              {harmReductionSession?.isActive && (
                <span className="absolute top-1.5 right-2.5 w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,1)] ring-1 ring-glass-canvas" />
              )}
            </button>

            {/* 3. Pase QR */}
            <button
              type="button"
              onPointerMove={updateInteractiveSpecularPointer}
              onClick={handleQrClick}
              className={instrumentBtnBase}
              title={language === "es" ? "Mi Pase QR" : "My QR Pass"}
              aria-label={language === "es" ? "Mi Pase QR" : "My QR Pass"}
            >
              <QrCode className="w-4 h-4 text-electricViolet-glow drop-shadow-[0_0_8px_rgba(167,139,250,0.65)]" />
            </button>
          </GlassEffectUnion>

          {/* Acceso a Mi Perfil — Anillo óptico circular en móvil, cápsula Liquid Glass con alias desde sm: */}
          <button
            type="button"
            onPointerMove={updateInteractiveSpecularPointer}
            onClick={handleProfileClick}
            className="relative min-w-[44px] min-h-[44px] sm:min-h-[40px] p-1 sm:pl-1.5 sm:pr-4 rounded-full flex items-center justify-center sm:gap-2.5 border-0 bg-transparent sm:liquid-glass-pill hover:bg-obsidian-hover/65 active:scale-[0.96] liquid-glass-interactive transition-all duration-200 cursor-pointer text-glass-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            aria-label={
              isAuthenticated
                ? language === "es"
                  ? `Ir al perfil de ${userCodename}`
                  : `Go to ${userCodename} profile`
                : language === "es"
                ? "Ir a perfil de invitado"
                : "Go to guest profile"
            }
            data-testid="header-user-menu-btn"
          >
            <TacticalAvatar
              src={myProfile?.avatarUrl}
              alt={userCodename}
              codename={userCodename}
              size="xs"
              borderVariant={isAuthenticated ? "violet" : "neutral"}
              bodyState={
                isMounted && isAuthenticated ? myBodyState || null : null
              }
              className="w-9 h-9"
              testId="header-user-avatar"
            />
            <span className="hidden sm:inline text-xs font-sans font-semibold text-glass-primary truncate max-w-[116px] tracking-[-0.01em]">
              {isAuthenticated ? userCodename : guestLabel}
            </span>
          </button>
        </div>
      </GlassEffectContainer>
    </header>
  );
};
