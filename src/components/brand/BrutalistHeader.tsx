"use client";

import React from "react";
import { createPortal } from "react-dom";
import { VesselLogo } from "./VesselLogo";
import {
  useSettings,
  useAuth,
  useSafety,
  useRadarMatrix,
  useChat,
  useLogistics,
  useDiary,
} from "@/context/VesselContext";
import {
  ShieldCheck,
  Navigation,
  HeartPulse,
  QrCode,
  Volume2,
  VolumeX,
  ChevronDown,
  User,
  Crown,
  Zap,
  Sliders,
  X,
  Activity,
  UserCheck,
  Eye,
  Edit3,
  Flame,
  Moon,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";

import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { OnTheClockState } from "@/types/vessel";
import { BetaFeedbackMenuSection } from "@/components/beta/BetaFeedbackFab";
import { TestEnvironmentMenuSection } from "@/components/beta/TestEnvironmentMenuSection";
import { BrutalistButton, TacticalMenuItem } from "@/components/ui";
import { ContextPresetSelector } from "./ContextPresetSelector";
import { MyProfileBentoHub } from "@/components/profile/MyProfileBentoHub";
import {
  PhotosSheet,
  SafetySheet,
  LogisticsSheet,
} from "@/components/account/sheets";

interface ActiveReadyNowBadgeProps {
  myOnTheClock: OnTheClockState;
  stopOnTheClock: () => void;
  language: string;
}

const ActiveReadyNowBadge: React.FC<ActiveReadyNowBadgeProps> = React.memo(({
  myOnTheClock,
  stopOnTheClock,
  language,
}) => {
  const [now, setNow] = React.useState<number>(() => Date.now());
  const [isHovered, setIsHovered] = React.useState<boolean>(false);


  React.useEffect(() => {
    if (!myOnTheClock?.isActive || !myOnTheClock?.expiresAt) return;

    const updateTick = () => {
      if (typeof document !== "undefined" && document.hidden) return;
      setNow(Date.now());
    };

    const interval = setInterval(updateTick, 1000);

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        setNow(Date.now());
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [myOnTheClock?.isActive, myOnTheClock?.expiresAt]);

  const { elapsedDegrees, countdownLabel } = React.useMemo(() => {
    if (!myOnTheClock?.expiresAt) {
      return { elapsedDegrees: 0, countdownLabel: "" };
    }

    const expiresAtMs = new Date(myOnTheClock.expiresAt).getTime();
    const durationMinutes = myOnTheClock.durationMinutes || 60;
    const totalDurationMs = durationMinutes * 60 * 1000;
    const startedAtMs = myOnTheClock.startedAt
      ? new Date(myOnTheClock.startedAt).getTime()
      : expiresAtMs - totalDurationMs;

    const effectiveTotalMs =
      expiresAtMs > startedAtMs ? expiresAtMs - startedAtMs : totalDurationMs;
    const remainingMs = Math.max(0, expiresAtMs - now);

    const remainingFraction =
      effectiveTotalMs > 0 ? remainingMs / effectiveTotalMs : 0;
    const elapsedFraction = 1 - remainingFraction;

    const deg = Math.min(360, Math.max(0, elapsedFraction * 360));

    const remainingMinutes = Math.ceil(remainingMs / 60000);
    const remainingSeconds = Math.ceil(remainingMs / 1000);

    const label =
      remainingMinutes > 1
        ? `${remainingMinutes}m`
        : remainingSeconds > 0
        ? `${remainingSeconds}s`
        : "0m";

    return { elapsedDegrees: deg, countdownLabel: label };
  }, [
    myOnTheClock?.expiresAt,
    myOnTheClock?.durationMinutes,
    myOnTheClock?.startedAt,
    now,
  ]);

  const clockGradient = React.useMemo(() => {
    const deg = Math.round(elapsedDegrees * 10) / 10;

    if (deg <= 0.5) {
      return `conic-gradient(from 0deg at 50% 50%, #8b5cf6 0deg, #a855f7 180deg, #8b5cf6 360deg)`;
    }

    if (deg >= 359.5) {
      return `rgba(139, 92, 246, 0.15)`;
    }

    const sparkEnd = Math.min(360, deg + 4);

    return `conic-gradient(
      from 0deg at 50% 50%,
      rgba(255, 255, 255, 0.12) 0deg,
      rgba(255, 255, 255, 0.12) ${deg}deg,
      #ffffff ${deg}deg,
      #c084fc ${sparkEnd}deg,
      #8b5cf6 ${sparkEnd}deg,
      #8b5cf6 360deg
    )`;
  }, [elapsedDegrees]);

  return (
    <button
      type="button"
      onClick={() => {
        audioEngine.playSubBass(60, 0.15);
        stopOnTheClock();
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group relative inline-flex items-center gap-2 px-3 py-1.5 h-[36px] sm:h-[38px] rounded-full bg-obsidian-surface border border-electricViolet/50 shadow-[0_0_16px_rgba(139,92,246,0.35)] hover:border-bloodNeon hover:shadow-[0_0_20px_rgba(230,25,55,0.4)] active:scale-95 transition-all duration-200 select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electricViolet overflow-hidden flex-shrink-0"
      title={
        language === "es"
          ? `Listo ahora activo • Restan ${countdownLabel} • Tocá para pausar`
          : `Ready now active • ${countdownLabel} left • Tap to pause`
      }
      aria-label={
        language === "es"
          ? `Listo ahora activo. Restan ${countdownLabel}. Tocá para desactivar.`
          : `Ready now active. ${countdownLabel} left. Tap to deactivate.`
      }
    >
      {/* Borde dinámico con progreso cónico sin superposición de contenedores */}
      <div
        data-testid="header-on-the-clock-border"
        className="absolute inset-0 rounded-full pointer-events-none p-[1.5px] z-10 transition-opacity duration-300"
        style={{
          background: clockGradient,
          WebkitMask:
            "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
          mask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
        }}
      />

      {/* Halo de pulso ambiental */}
      <span className="absolute inset-0 bg-electricViolet/10 group-hover:bg-bloodNeon/10 transition-colors duration-200 pointer-events-none" />

      {/* Indicador de estado y Morphing Icon */}
      <div className="relative z-20 flex items-center gap-1.5 flex-shrink-0">
        <span className="relative flex h-2 w-2 items-center justify-center">
          <span
            className={`absolute inline-flex h-full w-full rounded-full animate-ping opacity-75 ${
              isHovered ? "bg-bloodNeon" : "bg-electricViolet"
            }`}
          />
          <span
            className={`relative inline-flex rounded-full h-1.5 w-1.5 ${
              isHovered ? "bg-bloodNeon" : "bg-electricViolet"
            }`}
          />
        </span>

        {/* Morphing Icon: Rayo (Activo) <-> X (Desactivar al hacer hover) */}
        <AnimatePresence mode="wait" initial={false}>
          {isHovered ? (
            <motion.span
              key="stop-icon"
              initial={{ scale: 0.4, rotate: -90, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              exit={{ scale: 0.4, rotate: 90, opacity: 0 }}
              transition={{ type: "spring", stiffness: 140, damping: 15, mass: 0.9 }}
              className="text-bloodNeon flex items-center justify-center drop-shadow-[0_0_8px_rgba(230,25,55,0.85)]"
            >
              <X className="w-3.5 h-3.5 stroke-[3]" />
            </motion.span>
          ) : (
            <motion.span
              key="zap-icon"
              initial={{ scale: 0.4, rotate: 90, opacity: 0 }}
              animate={{ scale: [1, 1.25, 1], rotate: 0, opacity: 1 }}
              exit={{ scale: 0.4, rotate: -90, opacity: 0 }}
              transition={{
                rotate: { duration: 0.45, ease: "easeOut" },
                scale: { repeat: Infinity, duration: 2.2, ease: "easeInOut" },
                opacity: { duration: 0.35 },
              }}
              className="text-electricViolet-glow flex items-center justify-center drop-shadow-[0_0_8px_rgba(167,139,250,0.85)]"
            >
              <Zap className="w-3.5 h-3.5 fill-electricViolet stroke-[2]" />
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* Contenido tipográfico y micro-pill con cuenta regresiva */}
      <div className="relative z-20 flex items-center gap-1.5">
        <span
          className={`font-mono text-[11px] font-black tracking-wider uppercase transition-colors duration-500 ${
            isHovered ? "text-bloodNeon" : "text-white"
          }`}
        >
          {isHovered
            ? language === "es"
              ? "PAUSAR"
              : "STOP"
            : language === "es"
            ? "LISTO"
            : "READY"}
        </span>

        {countdownLabel && (
          <span
            className={`font-mono font-black text-[9px] sm:text-[10px] px-1.5 py-0.5 rounded-full border transition-all duration-500 ${
              isHovered
                ? "bg-bloodNeon/20 text-bloodNeon border-bloodNeon/40"
                : "bg-electricViolet/20 text-electricViolet-glow border-electricViolet/30 shadow-violet-soft"
            }`}
          >
            {countdownLabel}
          </span>
        )}
      </div>
    </button>
  );
});
ActiveReadyNowBadge.displayName = "ActiveReadyNowBadge";


interface HeaderReadyNowButtonProps {
  myOnTheClock?: OnTheClockState;
  startOnTheClock: (durationMinutes: number, note?: string) => void;
  stopOnTheClock: () => void;
  language: string;
}

const HeaderReadyNowButton: React.FC<HeaderReadyNowButtonProps> = React.memo(({
  myOnTheClock,
  startOnTheClock,
  stopOnTheClock,
  language,
}) => {
  if (myOnTheClock?.isActive) {
    return (
      <ActiveReadyNowBadge
        myOnTheClock={myOnTheClock}
        stopOnTheClock={stopOnTheClock}
        language={language}
      />
    );
  }

  return (
    <BrutalistButton
      type="button"
      variant="ghost"
      size="compact"
      soundEffect="none"
      onClick={() => {
        audioEngine.playSubBass(70, 0.15);
        startOnTheClock(60, language === "es" ? "Disponible ahora" : "Available now");
      }}
      className="group flex items-center gap-1.5 !px-2.5 sm:!px-3 !py-1 min-h-[36px] sm:min-h-[38px] !rounded-full !bg-white/5 !border-white/10 hover:!border-electricViolet/60 hover:!bg-electricViolet/15 text-neutral-300 hover:text-white font-mono text-[10px] sm:text-[11px] font-semibold transition-all duration-500 hover:shadow-[0_0_16px_rgba(139,92,246,0.35)] cursor-pointer active:scale-95"
      title={language === "es" ? "Activar disponibilidad inmediata (1 hora)" : "Activate immediate availability (1 hour)"}
      aria-label={language === "es" ? "Activarme disponible" : "Activate availability"}
    >
      <Zap className="w-3.5 h-3.5 text-electricViolet animate-morph-breathe drop-shadow-[0_0_6px_rgba(139,92,246,0.6)]" />
      <span className="font-mono font-black tracking-wider uppercase text-[10px] sm:text-[11px]">
        {language === "es" ? "Listo Ya" : "Ready Now"}
      </span>
    </BrutalistButton>
  );
});
HeaderReadyNowButton.displayName = "HeaderReadyNowButton";

export interface BrutalistHeaderProps {
  isCompact?: boolean;
}

export const BrutalistHeader: React.FC<BrutalistHeaderProps> = ({ isCompact = false }) => {
  const {
    openUnlimitedModal,
    appSettings,
    updateAppSettings,
    openAppSettingsModal,
    t,
    language,
    userPlan,
    contextPreset,
    setContextPreset,
  } = useSettings();

  const {
    myProfile,
    openAuthModal,
    authUser,
    isAuthenticated,
    myBodyState,
    setMyBodyState,
  } = useAuth();

  const {
    harmReductionSession,
    openHarmReductionModal,
  } = useSafety();

  const {
    setActiveView,
    myOnTheClock,
    startOnTheClock,
    stopOnTheClock,
    setIsFilterDrawerOpen,
    filters,
    unreadPulsesCount,
    setSelectedProfile,
    myFullProfile,
  } = useRadarMatrix();

  const { diaryEntries } = useDiary();
  const router = useRouter();

  const upcomingDatesCount = React.useMemo(() => {
    return diaryEntries ? diaryEntries.filter((e) => e.isUpcoming).length : 0;
  }, [diaryEntries]);

  const {
    activeRendezvous,
    setActiveChatProfileId,
  } = useChat();

  const { travelMode, openTravelModal } = useLogistics();

  const [isAudioUnlocked, setIsAudioUnlocked] = React.useState<boolean>(() =>
    audioEngine.getIsAudioUnlocked()
  );

  React.useEffect(() => {
    const unsubscribe = audioEngine.subscribeAudioUnlocked((unlocked) => {
      setIsAudioUnlocked(unlocked);
    });
    return () => unsubscribe();
  }, []);



  const [isMounted, setIsMounted] = React.useState<boolean>(false);
  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  const [isMenuOpen, setIsMenuOpen] = React.useState<boolean>(false);
  const [activeProfileSheet, setActiveProfileSheet] = React.useState<
    "photos" | "safety" | "logistics" | null
  >(null);
  const menuRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLDivElement>(null);
  const menuScrollRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (isMenuOpen) {
      menuScrollRef.current?.scrollTo({ top: 0 });
    }
  }, [isMenuOpen]);

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        menuRef.current &&
        !menuRef.current.contains(target) &&
        triggerRef.current &&
        !triggerRef.current.contains(target)
      ) {
        setIsMenuOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
      }
    };

    if (isMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleEscape);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isMenuOpen]);

  React.useEffect(() => {
    const handleOpenUserMenu = () => {
      setIsMenuOpen(true);
    };
    window.addEventListener("vessel:open-user-menu", handleOpenUserMenu);
    return () => {
      window.removeEventListener("vessel:open-user-menu", handleOpenUserMenu);
    };
  }, []);

  const handleToggleAudio = React.useCallback(async () => {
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

  const isVerified = isAuthenticated && Boolean(myProfile.verification?.isVerified);
  const isUnlimited = userPlan === "unlimited";
  const rawCodename = authUser?.email
    ? authUser.email.split("@")[0].toUpperCase()
    : myProfile.codename || "VESSEL";
  const userCodename =
    (t.nav?.grid === "Radar" || t.nav?.grid === "Cerca") && rawCodename.endsWith(".TOP")
      ? rawCodename.replace(/\.TOP$/, ".ACT")
      : rawCodename;

  const activeFiltersCount = React.useMemo(() => {
    if (!filters) return 0;
    return (
      (filters.bodyStates?.length < 3 ? 1 : 0) +
      (filters.roles?.length || 0) +
      (filters.minIntensity > 1 ? 1 : 0) +
      (filters.energyVibes?.length || 0) +
      (filters.selectedKinks?.length || 0) +
      (filters.substanceAtmospheres?.length || 0) +
      (filters.immediateHostOnly ? 1 : 0) +
      (filters.onlyVerified ? 1 : 0) +
      (filters.onlyAntiGhost ? 1 : 0) +
      (filters.onlyMutualKinks ? 1 : 0)
    );
  }, [filters]);

  const renderTacticalMenu = () => {
    if (!isMenuOpen || !isMounted || typeof document === "undefined") return null;
    return createPortal(
      <>
        {/* Backdrop oscuro interactivo en mobile y desktop */}
        <div
          style={{ zIndex: 9998 }}
          className="fixed inset-0 bg-black/75 backdrop-blur-xs animate-in fade-in duration-200"
          onClick={() => setIsMenuOpen(false)}
          aria-hidden="true"
        />

        <div
          ref={menuRef}
          role="menu"
          aria-orientation="vertical"
          data-testid="header-tactical-menu"
          style={{ zIndex: 9999 }}
          className="tactical-user-menu fixed inset-x-0 bottom-0 sm:bottom-auto sm:top-[56px] sm:right-4 sm:inset-x-auto w-full sm:w-[420px] max-h-[85dvh] sm:max-h-[calc(100dvh-72px)] rounded-t-3xl sm:rounded-2xl border-t sm:border border-white/20 bg-obsidian-surface/98 backdrop-blur-2xl shadow-[0_-16px_50px_rgba(0,0,0,0.98)] sm:shadow-[0_16px_40px_rgba(0,0,0,0.95)] flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-200 sm:zoom-in-95 select-none"
        >
          {/* Mobile Tactical Drag Handle */}
          <div
            onClick={() => setIsMenuOpen(false)}
            className="pt-2.5 pb-1 px-4 flex flex-col items-center justify-center cursor-pointer select-none sm:hidden shrink-0 touch-none active:opacity-75"
            aria-label="Cerrar menú"
          >
            <div className="w-12 h-1.5 bg-neutral-600 hover:bg-neutral-500 rounded-full transition-colors" />
          </div>

          {/* Contenedor Interior Scrollable con flex-1 min-h-0 */}
          <div
            ref={menuScrollRef}
            className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y p-3 pb-[calc(4.5rem+env(safe-area-inset-bottom,24px))] sm:p-3 sm:pb-3 flex flex-col gap-1.5 custom-scrollbar"
          >

          {/* Header Bento del Perfil: Ficha Táctica & 4 Módulos Desenterrados */}
          <MyProfileBentoHub
            onOpenPhotos={() => {
              setIsMenuOpen(false);
              setActiveProfileSheet("photos");
            }}
            onOpenSafety={() => {
              setIsMenuOpen(false);
              setActiveProfileSheet("safety");
            }}
            onOpenLogistics={() => {
              setIsMenuOpen(false);
              setActiveProfileSheet("logistics");
            }}
            onPreviewCard={() => {
              setIsMenuOpen(false);
              if (myFullProfile) {
                setSelectedProfile(myFullProfile);
              }
            }}
            onOpenQr={() => {
              setIsMenuOpen(false);
              window.dispatchEvent(new CustomEvent("vessel:open-qr-share"));
            }}
          />

          {/* =========================================================
              ACCESO A VISTAS NUCLEARES: TOQUES & MI AGENDA
              ========================================================= */}
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-black/40 rounded-xl border border-white/5">
            {/* Toques / Pulses */}
            <button
              type="button"
              onClick={() => {
                setIsMenuOpen(false);
                audioEngine.playPulse();
                safeStartViewTransition(() => {
                  router.push("/pulses");
                });
              }}
              className="flex items-center gap-2 p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 hover:border-electricViolet/50 transition-all text-left cursor-pointer group"
            >
              <div className="relative w-7 h-7 rounded-lg bg-electricViolet/20 border border-electricViolet/40 flex items-center justify-center text-electricViolet-glow flex-shrink-0">
                <Activity className="w-4 h-4" />
                {unreadPulsesCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-bloodNeon text-white font-mono text-[9px] font-black flex items-center justify-center animate-pulse shadow-[0_0_6px_rgba(255,0,85,0.8)]">
                    {unreadPulsesCount > 9 ? "9+" : unreadPulsesCount}
                  </span>
                )}
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-mono text-xs font-bold text-white uppercase group-hover:text-electricViolet-glow transition-colors truncate">
                  {language === "es" ? "Toques" : "Pulses"}
                </span>
                <span className="font-mono text-[9px] text-neutral-400 truncate">
                  {unreadPulsesCount > 0 ? `${unreadPulsesCount} nuevos` : (language === "es" ? "Sin nuevos" : "None")}
                </span>
              </div>
            </button>

            {/* Agenda & Citas */}
            <button
              type="button"
              onClick={() => {
                setIsMenuOpen(false);
                audioEngine.playPulse();
                safeStartViewTransition(() => {
                  router.push("/diary");
                });
              }}
              className="flex items-center gap-2 p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 hover:border-mintNeon/50 transition-all text-left cursor-pointer group"
            >
              <div className="relative w-7 h-7 rounded-lg bg-mintNeon/20 border border-mintNeon/40 flex items-center justify-center text-mintNeon flex-shrink-0">
                <UserCheck className="w-4 h-4" />
                {upcomingDatesCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-mintNeon text-black font-mono text-[9px] font-black flex items-center justify-center">
                    {upcomingDatesCount}
                  </span>
                )}
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-mono text-xs font-bold text-white uppercase group-hover:text-mintNeon transition-colors truncate">
                  {language === "es" ? "Mi Agenda" : "My Diary"}
                </span>
                <span className="font-mono text-[9px] text-neutral-400 truncate">
                  {upcomingDatesCount > 0 ? `${upcomingDatesCount} citas` : (language === "es" ? "Historial" : "History")}
                </span>
              </div>
            </button>
          </div>

          {/* Mi Perfil & Identidad */}
          <TacticalMenuItem
            icon={<User className="w-4 h-4" />}
            iconBgClass="bg-electricViolet/20 border-electricViolet/40 text-electricViolet-glow"
            title={language === "es" ? "Mi Perfil & Identidad" : "My Profile & Identity"}
            subtitle={language === "es" ? "Fotos, atributos, kinks y límites" : "Photos, bio, kinks & boundaries"}
            badge={language === "es" ? "VER PERFIL" : "VIEW PROFILE"}
            badgeClassName="text-electricViolet-glow border border-electricViolet/30 bg-electricViolet/10 font-mono"
            soundEffect="pulse"
            onClick={() => {
              setIsMenuOpen(false);
              audioEngine.playPulse();
              safeStartViewTransition(() => {
                router.push("/account");
              });
            }}
          />

          <div className="border-t border-white/10 my-0.5" />

          {/* Opción 1: Audio Sub-Bass (45-80Hz) */}
          <TacticalMenuItem
            icon={!appSettings.soundEnabled ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            iconBgClass={
              !appSettings.soundEnabled
                ? "bg-white/5 border-white/10 text-neutral-400"
                : "bg-electricViolet/20 border-electricViolet/40 text-electricViolet-glow shadow-[0_0_8px_rgba(139,92,246,0.3)]"
            }
            title="Audio Sub-Bass (45-80Hz)"
            subtitle={
              !appSettings.soundEnabled
                ? "Silenciado • Tocá para activar"
                : !isAudioUnlocked
                ? "Requiere toque para calibrar"
                : "Resonancia analógica activa"
            }
            badge={appSettings.soundEnabled ? "ON" : "OFF"}
            badgeClassName={
              appSettings.soundEnabled
                ? "bg-electricViolet/20 text-electricViolet-glow border border-electricViolet/30"
                : "bg-white/5 text-neutral-500"
            }
            soundEffect="none"
            onClick={handleToggleAudio}
          />

          {/* Opción 2: Mi Pase QR de Fiesta */}
          <TacticalMenuItem
            icon={<QrCode className="w-4 h-4" />}
            iconBgClass="bg-cyan-950/40 border-cyan-500/30 text-cyan-400"
            title="Mi Pase QR de Fiesta"
            subtitle="Compartir perfil en 1 segundo"
            badge="⚡ ABRIR"
            badgeClassName="text-cyan-400 font-mono"
            soundEffect="none"
            onClick={() => {
              setIsMenuOpen(false);
              audioEngine.playSubBass(65);
              window.dispatchEvent(new CustomEvent("vessel:open-qr-share"));
            }}
          />

          {/* Opción 3: Verificación 3D */}
          <TacticalMenuItem
            icon={<ShieldCheck className="w-4 h-4" />}
            iconBgClass={
              isVerified
                ? "bg-mintNeon/20 border-mintNeon/40 text-mintNeon shadow-mint-glow"
                : "bg-white/5 border-white/10 text-neutral-400"
            }
            title={isVerified ? "Identidad Verificada 3D" : "Verificar Identidad 3D"}
            subtitle={isVerified ? "Biometría auténtica activa" : "Protocolo anti-bots y estafas"}
            badge={isVerified ? "✓ OK" : "VERIFICAR"}
            badgeVariant={isVerified ? "emerald" : "neutral"}
            badgeClassName={
              isVerified
                ? "bg-mintNeon/20 text-mintNeon border border-mintNeon/30"
                : "bg-white/5 text-neutral-400"
            }
            soundEffect="pulse"
            onClick={() => {
              setIsMenuOpen(false);
              openAuthModal("verify");
            }}
          />

          {/* Opción 4: VESSEL UNLIMITED */}
          <TacticalMenuItem
            icon={<Crown className="w-4 h-4" />}
            iconBgClass="bg-champagneGold/20 border-champagneGold/40 text-champagneGold shadow-[0_0_8px_rgba(245,158,11,0.3)]"
            title={isUnlimited ? "Membresía Unlimited" : "Mejorar a Unlimited"}
            subtitle={isUnlimited ? "Álbumes con llave y radar global" : "Álbumes con llave y chat sin límite"}
            badge={isUnlimited ? "ACTIVO" : "UPGRADE"}
            badgeClassName="text-champagneGold bg-champagneGold/10 border border-champagneGold/30"
            soundEffect="pulse"
            onClick={() => {
              setIsMenuOpen(false);
              openUnlimitedModal();
            }}
          />

          {/* Opción 5: Configuración de la Aplicación */}
          <TacticalMenuItem
            icon={<Sliders className="w-4 h-4" />}
            iconBgClass="bg-white/5 border-white/10 text-neutral-300"
            title={language === "es" ? "Ajustes de la App" : "App Settings"}
            subtitle={
              language === "es"
                ? "Sonido, backups, idioma y cuenta"
                : "Audio, backups, cloud, language & account"
            }
            badge="SISTEMA"
            badgeClassName="text-neutral-400 font-mono"
            soundEffect="pulse"
            onClick={() => {
              setIsMenuOpen(false);
              openAppSettingsModal();
            }}
          />

          <div className="border-t border-white/10 my-0.5" />

          {/* Sección Táctica Beta Tester Lab Integrada */}
          <BetaFeedbackMenuSection onCloseMenu={() => setIsMenuOpen(false)} />

          {/* Sección Táctica Versión de Prueba & Entorno */}
          <TestEnvironmentMenuSection onCloseMenu={() => setIsMenuOpen(false)} />

          {/* Acceso para Invitados / Sin Sesión */}
          {!isAuthenticated && (
            <>
              <div className="border-t border-white/10 my-0.5" />
              <TacticalMenuItem
                icon={<User className="w-4 h-4" />}
                iconBgClass="bg-white/5 border-white/10 text-neutral-300"
                title={language === "es" ? "Entrar con mi Cuenta" : "Sign In"}
                subtitle={language === "es" ? "Acceder a tu perfil guardado" : "Access your saved profile"}
                badge="LOGIN"
                badgeClassName="text-neutral-400 font-mono"
                soundEffect="pulse"
                onClick={() => {
                  setIsMenuOpen(false);
                  openAuthModal("login");
                }}
              />
            </>
          )}
          </div>
        </div>
      </>,
      document.body
    );
  };

  return (
    <div
      className={`w-full px-2.5 sm:px-4 py-2 pt-[max(env(safe-area-inset-top,0px),0.5rem)] select-none transition-colors duration-200 ${
        isCompact ? "bg-obsidian-deep/98" : ""
      }`}
    >
      <div className="flex items-center justify-between gap-2 max-w-4xl mx-auto min-h-[40px] sm:min-h-[44px]">
        {/* =========================================================
            ZONA IZQUIERDA: Marca & Identidad del Sistema
            ========================================================= */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
          <BrutalistButton
            type="button"
            variant="ghost"
            size="compact"
            soundEffect="none"
            onClick={() => {
              audioEngine.playPulse();
              setActiveView("grid");
            }}
            className="flex items-center gap-1.5 sm:gap-2 hover:opacity-90 !p-1 -ml-1 min-h-[38px] sm:min-h-[40px] !rounded-xl hover:!bg-white/5 group !border-transparent"
            title="VESSEL · Matriz & Radar"
            aria-label="Ir al inicio de VESSEL"
          >
            <VesselLogo size={22} showWordmark={true} className="inline-flex" />
            <span className="text-white/20 text-xs font-mono font-light select-none hidden min-[360px]:inline">·</span>
            <span
              onClick={(e) => {
                e.stopPropagation();
                openTravelModal();
              }}
              className="text-[10px] sm:text-[11px] font-mono font-black uppercase tracking-wider text-neutral-300 hover:text-white transition-colors cursor-pointer truncate max-w-[70px] min-[360px]:max-w-[95px] sm:max-w-none"
              title={language === "es" ? "Cambiar ubicación o ciudad" : "Change location or city"}
            >
              {travelMode?.cityName ? travelMode.cityName.toUpperCase() : "PALERMO SOHO"}
            </span>
          </BrutalistButton>
        </div>

        {/* =========================================================
            ZONA CENTRAL: Alertas Tácticas Activas (PIN & Reducción de Daños)
            ========================================================= */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-1 justify-center min-w-0 overflow-x-auto no-scrollbar py-0.5">

          {/* Rendezvous PIN Activo */}
          {activeRendezvous && (
            <BrutalistButton
              type="button"
              variant="ghost"
              size="compact"
              soundEffect="none"
              onClick={() => {
                audioEngine.playPulse();
                if (activeRendezvous.profileId) {
                  setActiveChatProfileId(activeRendezvous.profileId);
                }
              }}
              aria-label={`Punto de Encuentro Activo con ${activeRendezvous.profileCodename || "usuario"}. Tocá para abrir chat`}
              className="flex items-center gap-1.5 !bg-bloodNeon/20 !border-bloodNeon/60 hover:!bg-bloodNeon/30 hover:!border-bloodNeon text-bloodNeon !px-2.5 !py-1 min-h-[36px] !rounded-full shadow-[0_0_15px_rgba(230,25,55,0.35)] group flex-shrink-0"
              title={`Punto de Encuentro Activo con ${activeRendezvous.profileCodename || "usuario"} - Tocá para abrir chat`}
            >
              <span className="w-2 h-2 rounded-full bg-bloodNeon animate-ping flex-shrink-0" />
              <span className="text-[10px] text-bloodNeon font-black font-mono tracking-wider uppercase group-hover:text-white transition-colors truncate max-w-[90px] sm:max-w-none">
                {t.header?.pinActive || "UBICACIÓN ACTIVA"}
              </span>
              <Navigation className="w-3 h-3 text-bloodNeon group-hover:text-white transition-colors ml-0.5 flex-shrink-0" />
            </BrutalistButton>
          )}

          {/* Reducción de Daños Activa */}
          {harmReductionSession?.isActive && (
            <BrutalistButton
              type="button"
              variant="mint"
              size="compact"
              soundEffect="none"
              onClick={openHarmReductionModal}
              className="flex items-center gap-1.5 !px-2.5 !py-1 min-h-[36px] !rounded-full shadow-mint-glow font-mono text-[10px] font-bold uppercase tracking-wider animate-pulse flex-shrink-0"
              title="Asistente de Reducción de Daños Activo"
            >
              <HeartPulse className="w-3 h-3 text-mintNeon" />
              <span className="hidden sm:inline">{t.header?.harmReductionActive || "SESIÓN ACTIVA"}</span>
            </BrutalistButton>
          )}
        </div>

        {/* =========================================================
            ZONA DERECHA: Selector de Contexto + Listo Ya + Menú de Usuario
            ========================================================= */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
          {/* Quick Toggle On-The-Clock / Estoy Listo: visible en desktop, o en mobile si está activo */}
          <div className={myOnTheClock?.isActive ? "flex" : "hidden md:flex"}>
            <HeaderReadyNowButton
              myOnTheClock={myOnTheClock}
              startOnTheClock={startOnTheClock}
              stopOnTheClock={stopOnTheClock}
              language={language}
            />
          </div>

          {/* Selector de Contexto en 1 Tap (Casa, Calle, Trabajo, Fiesta) */}
          <ContextPresetSelector
            contextPreset={contextPreset || "home"}
            onSelectContext={setContextPreset}
            language={language}
          />

          <div className="relative flex items-center flex-shrink-0" ref={triggerRef}>
            <BrutalistButton
              type="button"
              variant="ghost"
              size="compact"
              soundEffect="none"
              data-testid="header-user-menu-btn"
              onClick={() => {
                audioEngine.playSubBass(60, 0.1);
                setIsMenuOpen((prev) => !prev);
              }}
              aria-expanded={isMenuOpen}
              aria-haspopup="true"
              aria-label={
                isAuthenticated
                  ? `Menú de opciones de ${userCodename}`
                  : "Menú de opciones de usuario invitado"
              }
              title={`Opciones: Audio, QR, Verificación y Cuenta (${userCodename})`}
              className={`min-h-[38px] sm:min-h-[40px] flex items-center gap-1 sm:gap-2 !px-1.5 min-[360px]:!px-2 sm:!px-2.5 !rounded-full border transition-all ${
                isMenuOpen
                  ? "!bg-white/15 !border-electricViolet shadow-violet-soft text-white"
                  : isUnlimited
                  ? "!bg-amber-950/20 !border-champagneGold/40 text-amber-200 hover:!border-champagneGold hover:!bg-amber-950/30"
                  : "!bg-white/5 !border-white/10 text-neutral-200 hover:text-white hover:!border-white/20 hover:!bg-white/10"
              }`}
            >
              {/* Avatar / Status Dot */}
              <div className="relative flex items-center justify-center flex-shrink-0">
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center font-mono text-[10px] font-black uppercase overflow-hidden border ${
                    myBodyState === "open"
                      ? "border-mintNeon shadow-mint-glow text-mintNeon bg-mintNeon/10"
                      : myBodyState === "occupied"
                      ? "border-bloodNeon shadow-blood-glow text-bloodNeon bg-bloodNeon/10"
                      : "border-electricViolet shadow-violet-soft text-electricViolet-glow bg-electricViolet/10"
                  }`}
                >
                  {myProfile?.avatarUrl ? (
                    <img
                      src={myProfile.avatarUrl}
                      alt={userCodename}
                      className="w-full h-full object-cover"
                    />
                  ) : isUnlimited ? (
                    "👑"
                  ) : (
                    userCodename.slice(0, 2)
                  )}
                </div>
                <span
                  className={`absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full border border-black ${
                    myBodyState === "open"
                      ? "bg-mintNeon animate-pulse"
                      : myBodyState === "occupied"
                      ? "bg-bloodNeon"
                      : "bg-electricViolet"
                  }`}
                />
                {unreadPulsesCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 bg-bloodNeon text-white font-mono text-[8px] font-black rounded-full flex items-center justify-center animate-pulse pointer-events-none shadow-[0_0_6px_rgba(255,0,85,0.8)]">
                    {unreadPulsesCount > 9 ? "9+" : unreadPulsesCount}
                  </span>
                )}
              </div>

              {/* Indicador de Respeto / Karma si autenticado */}
              {isAuthenticated && (
                <span
                  className="hidden min-[400px]:inline-flex items-center text-[9px] font-mono font-black text-mintNeon bg-mintNeon/10 border border-mintNeon/30 px-1.5 py-0.2 rounded-full"
                  title="Karma de Respeto Comunitario"
                >
                  ★ {myProfile?.respectScore ?? 98}%
                </span>
              )}

              {/* Nombre de Usuario / Invitado */}
              <span className="text-[10px] sm:text-[11px] font-mono font-bold tracking-tight uppercase truncate max-w-[65px] min-[360px]:max-w-[90px] sm:max-w-[125px]">
                {isAuthenticated ? userCodename : (t.header?.guestSession || "Invitado")}
              </span>

              {/* Chevron Indicador */}
              <ChevronDown
                className={`w-3.5 h-3.5 text-neutral-400 transition-transform duration-200 flex-shrink-0 ${
                  isMenuOpen ? "rotate-180 text-white" : ""
                }`}
              />
            </BrutalistButton>

            {/* Menú Desplegable Táctico Zen (Bottom Sheet en mobile / Popover en desktop) */}
            {renderTacticalMenu()}
          </div>
        </div>
      </div>

      {/* =========================================================
          BOTTOM SHEETS DESENTERRADOS DE MI PERFIL (Directo en vista activa)
          ========================================================= */}
      <PhotosSheet
        isOpen={activeProfileSheet === "photos"}
        onClose={() => setActiveProfileSheet(null)}
      />
      <SafetySheet
        isOpen={activeProfileSheet === "safety"}
        onClose={() => setActiveProfileSheet(null)}
      />
      <LogisticsSheet
        isOpen={activeProfileSheet === "logistics"}
        onClose={() => setActiveProfileSheet(null)}
      />
    </div>
  );
};
