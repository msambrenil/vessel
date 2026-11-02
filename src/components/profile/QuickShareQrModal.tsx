"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import {
  useAuth,
  useRadarMatrix,
  useChat,
  useSettings,
} from "@/context/VesselContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  QrCode,
  ChevronLeft,
  X,
  Sun,
  EyeOff,
  Copy,
  Check,
  Share2,
  RefreshCw,
  Sparkles,
  ShieldCheck,
  Clock,
  UserPlus,
  AlertTriangle,
  MessageSquare,
  User,
  Zap,
} from "lucide-react";
import {
  QrExpiryPreset,
  QuickShareQrPayload,
  generateShortPartyCode,
  getExpiryDurationMs,
  buildQuickShareUrl,
  decodeQuickSharePayload,
  generateQrMatrix,
} from "@/lib/qr/tacticalQrEngine";
import { VesselProfile } from "@/types/vessel";
import { TRANSLATIONS } from "@/lib/i18n/translations";
import { BrutalistSwitch } from "@/components/ui/BrutalistSwitch";
import { BrutalistButton } from "@/components/ui/BrutalistButton";

interface QuickShareQrModalProps {
  isOpen?: boolean;
  onClose?: () => void;
  embedded?: boolean;
}

/**
 * QuickShareQrModal: Pase QR de Contacto Rápido a pantalla completa para fiestas, bares o baños.
 * Diseñado bajo Impeccable UI (Modo Operate) y Ponytail (Cero dependencias externas).
 */
interface QuickShareQrModalContentProps {
  isOpen?: boolean;
  onClose: () => void;
  embedded?: boolean;
  initialTab?: "show" | "receive";
  initialConnectedPayload?: QuickShareQrPayload | null;
  initialDecodeError?: "empty_input" | "expired_token" | "invalid_token" | null;
}

const QuickShareQrModalContent: React.FC<QuickShareQrModalContentProps> = ({
  isOpen = true,
  onClose: handleClose,
  embedded = false,
  initialTab = "show",
  initialConnectedPayload = null,
  initialDecodeError = null,
}) => {
  const { myProfile, currentUserUid } = useAuth();
  const {
    myFullProfile,
    profiles = [],
    favoriteProfileIds = [],
    toggleFavoriteProfile,
    transmitSignal,
    setSelectedProfile,
    setActiveView,
  } = useRadarMatrix();
  const { setActiveChatProfileId } = useChat();
  const { language = "es", t } = useSettings();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<"show" | "receive">(initialTab);
  const [expiryPreset, setExpiryPreset] = useState<QrExpiryPreset>("2h");
  const [isHighBrightness, setIsHighBrightness] = useState(false);
  const [isStealthScreen, setIsStealthScreen] = useState(false);
  const [includeAutoPulse] = useState(true);
  const [nonce, setNonce] = useState<number>(() => Date.now());
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Estado de la pestaña "Recibir / Código" y Deep-Link (?v_qr=...)
  const [inputCodeOrLink, setInputCodeOrLink] = useState("");
  const [isConnecting, setIsConnecting] = useState(false);
  const [decodeError, setDecodeError] = useState<
    "empty_input" | "expired_token" | "invalid_token" | null
  >(initialDecodeError);
  const [connectedPayload, setConnectedPayload] = useState<QuickShareQrPayload | null>(initialConnectedPayload);

  const qrStrings = t?.qrShare || TRANSLATIONS.es.qrShare;

  // Sincronizar conexiones automáticas recibidas al escanear
  useEffect(() => {
    if (connectedPayload) {
      if (toggleFavoriteProfile && !favoriteProfileIds.includes(connectedPayload.uid)) {
        toggleFavoriteProfile(connectedPayload.uid);
      }
      if (transmitSignal && connectedPayload.autoPulse) {
        transmitSignal(connectedPayload.uid);
      }
    }
  }, [connectedPayload, favoriteProfileIds, toggleFavoriteProfile, transmitSignal]);

  // Soporte de tecla Escape (WCAG 2.1 AA)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleClose]);

  const isProfileIncomplete =
    !myProfile?.codename ||
    myProfile.codename.trim().length < 2 ||
    myProfile.codename.trim().toUpperCase() === "ANON";

  // Construcción determinista del payload QR
  const myQrPayload: QuickShareQrPayload = useMemo(() => {
    const iat = nonce;
    const exp = iat + getExpiryDurationMs(expiryPreset);
    const uid = currentUserUid || "local-vessel-user";
    const codename = myProfile?.codename || "VESSEL";
    return {
      v: 1,
      uid,
      codename,
      role: myProfile?.role || undefined,
      age: myProfile?.showAge ? myProfile?.age : undefined,
      verified: Boolean(myProfile?.verification?.isVerified),
      autoPulse: includeAutoPulse,
      partyCode: generateShortPartyCode(`${uid}:${codename}`, nonce),
      iat,
      exp,
    };
  }, [
    nonce,
    expiryPreset,
    currentUserUid,
    myProfile?.codename,
    myProfile?.role,
    myProfile?.showAge,
    myProfile?.age,
    myProfile?.verification?.isVerified,
    includeAutoPulse,
  ]);

  const shareUrl = useMemo(() => buildQuickShareUrl(myQrPayload), [myQrPayload]);
  const qrMatrix = useMemo(() => generateQrMatrix(shareUrl), [shareUrl]);

  const formattedExpiryTime = useMemo(() => {
    try {
      return new Intl.DateTimeFormat(language === "es" ? "es-AR" : "en-US", {
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date(myQrPayload.exp));
    } catch {
      return "--:--";
    }
  }, [myQrPayload.exp, language]);

  const showTemporaryToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  };

  const handleCopyLink = async () => {
    audioEngine.playPulse();
    const textToCopy = `${shareUrl} (${myQrPayload.partyCode})`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(textToCopy);
      }
      setCopied(true);
      showTemporaryToast(qrStrings.linkCopiedToast);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      showTemporaryToast(qrStrings.linkCopiedToast);
    }
  };

  const handleNativeShare = async () => {
    audioEngine.playSubBass(65);
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: `VESSEL · @${myQrPayload.codename}`,
          text: `${qrStrings.shortCodeLabel}: ${myQrPayload.partyCode}`,
          url: shareUrl,
        });
        return;
      } catch {
        // Si el usuario cancela el sheet nativo, copiamos al portapapeles como fallback
      }
    }
    await handleCopyLink();
  };

  const handleRegenerateQr = () => {
    audioEngine.playSubBass(75);
    setNonce(Date.now());
    showTemporaryToast(qrStrings.regeneratedToast);
  };

  const handleSimulateScan = () => {
    audioEngine.playSignalSent();
    setActiveTab("receive");
    setInputCodeOrLink(myQrPayload.partyCode);
    setConnectedPayload(myQrPayload);
    setDecodeError(null);
  };

  const handleConnectInput = (e: React.FormEvent) => {
    e.preventDefault();
    audioEngine.playPulse();
    setDecodeError(null);
    setConnectedPayload(null);

    if (!inputCodeOrLink.trim()) {
      setDecodeError("empty_input");
      audioEngine.playError();
      return;
    }

    setIsConnecting(true);
    setTimeout(() => {
      const res = decodeQuickSharePayload(inputCodeOrLink);
      setIsConnecting(false);
      if (!res.ok) {
        setDecodeError(res.error);
        audioEngine.playError();
        return;
      }

      audioEngine.playSignalSent();
      setConnectedPayload(res.payload);
      if (!favoriteProfileIds.includes(res.payload.uid)) {
        toggleFavoriteProfile(res.payload.uid);
      }
      if (res.payload.autoPulse) {
        transmitSignal(res.payload.uid);
      }
    }, 220);
  };

  const resolveProfileFromPayload = (payload: QuickShareQrPayload): VesselProfile => {
    const existing = profiles.find((p) => p.id === payload.uid);
    if (existing) return existing;
    return {
      ...myFullProfile,
      id: payload.uid,
      codename: payload.codename,
      age: payload.age || 28,
      showAge: Boolean(payload.age),
      role: (payload.role as VesselProfile["role"]) || "Versátil",
      distanceMeters: 5,
      bodyState: "open",
      verification: {
        ...myFullProfile.verification,
        isVerified: Boolean(payload.verified),
        verifiedAt: "2026-01-01",
      },
      avatarUrl:
        payload.avatarUrl ||
        myProfile.avatarUrl ||
        "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100'><rect width='100' height='100' fill='%2318181b'/></svg>",
      respectScore: 98,
    };
  };

  if (!isOpen) return null;
  if (typeof document === "undefined" && !embedded) return null;

  const content = (
    <div
      onClick={(e) => e.stopPropagation()}
      className={`w-full ${
        embedded
          ? "max-w-5xl mx-auto flex-1 my-0 rounded-none sm:rounded-3xl"
          : "max-w-md rounded-t-3xl sm:rounded-3xl border-0 my-0 sm:my-auto max-h-[85dvh] sm:max-h-[88dvh] overflow-hidden"
      } border-0 flex flex-col transition-all relative shrink-0 ${
        isHighBrightness
          ? "bg-white text-neutral-900 shadow-[0_0_80px_rgba(255,255,255,1)]"
          : embedded
          ? "bg-transparent text-glass-primary"
          : "liquid-glass-sheet text-glass-primary"
      }`}
      style={
        embedded
          ? undefined
          : {
              maxHeight:
                "min(88dvh, calc(100dvh - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px) - 2rem))",
            }
      }
    >
      {/* Mobile Drag Handle (solo cuando es modal flotante) */}
      {!embedded && (
        <div
          onClick={handleClose}
          className="pt-2.5 pb-1 flex justify-center cursor-pointer sm:hidden shrink-0 touch-none active:opacity-75"
          aria-label="Cerrar modal"
        >
          <div
            className={`w-12 h-1.5 rounded-full ${
              isHighBrightness ? "bg-neutral-300" : "bg-glass-muted/35"
            }`}
          />
        </div>
      )}

      {/* Cabecera del Modal / Subruta (Sticky / Fija) */}
      <header
        className={`px-4 sm:px-6 py-3 flex items-center justify-between gap-3 shrink-0 sticky top-0 z-20 ${
          embedded ? "pt-[max(env(safe-area-inset-top,0px),0.75rem)]" : ""
        } ${
          isHighBrightness
            ? "bg-white/95 text-neutral-900 border-b border-neutral-200 backdrop-blur-md"
            : "liquid-glass-sticky-bar text-glass-primary"
        }`}
      >
        {embedded ? (
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center justify-start min-w-[44px]">
              <button
                type="button"
                onClick={handleClose}
                aria-label={language === "es" ? "Volver a Mi Perfil" : "Back to My Profile"}
                className={`relative inline-flex items-center justify-center gap-1.5 min-h-[38px] min-w-[40px] pl-2 pr-3.5 rounded-full transition-all duration-200 cursor-pointer ${
                  isHighBrightness
                    ? "bg-neutral-100 text-neutral-800 hover:bg-neutral-200"
                    : "liquid-glass-pill interactive text-glass-primary hover:bg-obsidian-hover/65"
                }`}
              >
                <ChevronLeft className="w-5 h-5 stroke-[2.25] shrink-0" />
                <span className="hidden sm:inline text-xs font-sans font-semibold tracking-[-0.01em]">
                  {language === "es" ? "Mi Perfil" : "Profile"}
                </span>
              </button>
            </div>

            <div className="flex flex-col items-center justify-center min-w-0 text-center px-1">
              <div className="flex items-center justify-center gap-2 min-w-0 max-w-full">
                <div
                  className={`p-1.5 rounded-[12px] flex-shrink-0 ${
                    isHighBrightness
                      ? "bg-electricViolet text-white"
                      : "bg-electricViolet/20 text-electricViolet-glow"
                  }`}
                >
                  <QrCode className="w-4 h-4" />
                </div>
                <h1
                  id="quick-share-qr-title"
                  className="text-sm sm:text-base font-sans font-bold tracking-[-0.015em] text-glass-primary truncate"
                >
                  {qrStrings.modalTitle}
                </h1>
              </div>
              <p
                className={`text-[11px] font-sans font-medium tracking-[-0.01em] line-clamp-1 max-w-full mt-0.5 ${
                  isHighBrightness ? "text-neutral-600" : "text-glass-muted"
                }`}
              >
                {qrStrings.modalSubtitle}
              </p>
            </div>

            <div className="w-[40px] sm:w-[90px] shrink-0" aria-hidden="true" />
          </div>
        ) : (
          <>
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`p-2 rounded-[14px] border-0 flex-shrink-0 ${
                  isHighBrightness
                    ? "bg-electricViolet text-white"
                    : "bg-electricViolet/20 text-electricViolet-glow"
                }`}
              >
                <QrCode className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2
                  id="quick-share-qr-title"
                  className="text-xs sm:text-sm font-semibold tracking-tight leading-none truncate"
                >
                  {qrStrings.modalTitle}
                </h2>
                <p
                  className={`text-[10px] leading-snug line-clamp-1 ${
                    isHighBrightness ? "text-neutral-600" : "text-neutral-400"
                  }`}
                >
                  {qrStrings.modalSubtitle}
                </p>
              </div>
            </div>

            <BrutalistButton
              type="button"
              variant={isHighBrightness ? "surface" : "glass"}
              size="compact-icon"
              onClick={handleClose}
              aria-label={t.common.close}
              className={`rounded-[14px] ${
                isHighBrightness
                  ? "bg-neutral-100 text-neutral-800 hover:bg-neutral-200"
                  : "text-glass-secondary hover:text-glass-primary"
              }`}
            >
              <X className="w-4 h-4" />
            </BrutalistButton>
          </>
        )}
      </header>

      {/* Selector de Pestañas (Fijo) */}
      <div
        role="tablist"
        aria-label={qrStrings.modalTitle}
        className={`mx-4 sm:mx-6 my-2 grid grid-cols-2 gap-1.5 p-1 rounded-[14px] border-0 shrink-0 ${
          isHighBrightness
            ? "bg-neutral-100"
            : "satin-well-input"
        }`}
      >
        <BrutalistButton
          type="button"
          variant="surface"
          role="tab"
          aria-selected={activeTab === "show"}
          onClick={() => {
            audioEngine.playPulse();
            setActiveTab("show");
          }}
          className={`min-h-[44px] px-3 py-2 rounded-[10px] text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
            activeTab === "show"
              ? "bg-electricViolet text-white shadow-violet-soft font-bold"
              : isHighBrightness
              ? "text-neutral-600 hover:text-black"
              : "text-glass-muted hover:text-glass-primary"
          }`}
        >
          <QrCode className="w-4 h-4" />
          <span>{qrStrings.tabShowQr}</span>
        </BrutalistButton>

        <BrutalistButton
          type="button"
          variant="surface"
          role="tab"
          aria-selected={activeTab === "receive"}
          onClick={() => {
            audioEngine.playPulse();
            setActiveTab("receive");
          }}
          className={`min-h-[44px] px-3 py-2 rounded-[10px] text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
            activeTab === "receive"
              ? "bg-electricViolet text-white shadow-violet-soft font-bold"
              : isHighBrightness
              ? "text-neutral-600 hover:text-black"
              : "text-glass-muted hover:text-glass-primary"
          }`}
        >
          <UserPlus className="w-4 h-4" />
          <span>{qrStrings.tabScanOrCode}</span>
        </BrutalistButton>
      </div>

      {/* Notificación Optimista (Toast - Fija) */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="mx-4 sm:mx-6 px-3.5 py-2.5 rounded-2xl bg-emerald-500/20 border-0 text-emerald-300 text-xs font-mono font-bold flex items-center justify-center gap-2 animate-fade-in shadow-sm shrink-0 mb-2"
        >
          <Check className="w-4 h-4 flex-shrink-0 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Contenedor scrolleable único del cuerpo */}
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 sm:px-6 py-2 space-y-4 pb-32 sm:pb-16 custom-scrollbar">
          {/* =========================================================
              PESTAÑA 1: MOSTRAR MI QR GIGANTE DE FIESTA
              ========================================================= */}
          {activeTab === "show" && (
          <>
            {isProfileIncomplete ? (
              /* EMPTY STATE: Alias no configurado */
              <div className="p-6 rounded-[20px] satin-surface-card border-0 text-center space-y-3">
                <div className="w-12 h-12 rounded-[14px] bg-electricViolet/20 border-0 flex items-center justify-center mx-auto text-electricViolet-glow">
                  <User className="w-6 h-6" />
                </div>
                <h3 className="text-sm font-semibold text-glass-primary">
                  {qrStrings.emptyProfileTitle}
                </h3>
                <p className="text-xs text-glass-muted leading-relaxed">
                  {qrStrings.emptyProfileDesc}
                </p>
                <BrutalistButton
                  type="button"
                  variant="primary"
                  onClick={() => {
                    handleClose();
                    setActiveView("account");
                    safeStartViewTransition(() => {
                      router.push("/account");
                    });
                    setTimeout(() => {
                      window.dispatchEvent(new CustomEvent("vessel:edit-codename"));
                    }, 120);
                  }}
                  className="w-full rounded-[14px]"
                >
                  {qrStrings.emptyProfileCta}
                </BrutalistButton>
              </div>
            ) : (
              <div className="w-full">
                {/* Contenedor Responsivo: 2 Columnas en Desktop (lg:grid-cols-12), 1 Columna en Móvil */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-start">
                  {/* Columna Izquierda (Desktop): Tarjeta Óptica Central del Gran QR + Instrucción */}
                  <div className="lg:col-span-5 flex flex-col items-center space-y-3">
                    <div className="w-full max-w-sm mx-auto flex flex-col items-center justify-center p-4 sm:p-5 rounded-3xl bg-white text-neutral-950 border-0 shadow-[0_0_45px_rgba(139,92,246,0.35)] relative">
                      {/* Cabecera de Identidad sobre el QR */}
                      <div className="w-full flex items-center justify-between gap-2 pb-2 mb-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-mono text-base sm:text-lg font-black tracking-tight text-neutral-950 truncate">
                            @{myQrPayload.codename}
                          </span>
                          {myQrPayload.verified && (
                            <ShieldCheck
                              className="w-4 h-4 text-electricViolet flex-shrink-0"
                              aria-label="Verificado"
                            />
                          )}
                        </div>

                        {!isStealthScreen && (
                          <div className="flex items-center gap-1.5 flex-shrink-0">
                            {myQrPayload.age && (
                              <span className="px-2 py-0.5 rounded-full bg-neutral-900 text-white font-mono text-[10px] font-bold">
                                {myQrPayload.age}
                              </span>
                            )}
                            {myQrPayload.role && (
                              <span className="px-2 py-0.5 rounded-full bg-electricViolet/15 text-electricViolet font-mono text-[10px] font-black uppercase border border-electricViolet/30">
                                {myQrPayload.role}
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {/* SVG QR GIGANTE (Alto contraste #09090B sobre #FFFFFF con Quiet Zone de 4 módulos) */}
                      <div className="w-52 h-52 sm:w-60 sm:h-60 flex items-center justify-center bg-white p-1">
                        <svg
                          viewBox="-2 -2 33 33"
                          className="w-full h-full"
                          role="img"
                          aria-label={`Código QR de contacto rápido para @${myQrPayload.codename}`}
                        >
                          <rect x="-2" y="-2" width="33" height="33" fill="#FFFFFF" />
                          {qrMatrix.map((row, rIdx) =>
                            row.map((cell, cIdx) => {
                              if (!cell) return null;
                              const isFinderCorner =
                                (rIdx < 7 && cIdx < 7) ||
                                (rIdx < 7 && cIdx >= 22) ||
                                (rIdx >= 22 && cIdx < 7);
                              return (
                                <rect
                                  key={`${rIdx}-${cIdx}`}
                                  x={cIdx}
                                  y={rIdx}
                                  width={0.94}
                                  height={0.94}
                                  rx={isFinderCorner ? 0.22 : 0.18}
                                  fill={isFinderCorner ? "#6D28D9" : "#09090B"}
                                />
                              );
                            })
                          )}
                          {/* Emblema Central VESSEL (Zona 5x5 reservada) */}
                          <rect
                            x="12.1"
                            y="12.1"
                            width="4.8"
                            height="4.8"
                            rx="1"
                            fill="#6D28D9"
                          />
                          <text
                            x="14.5"
                            y="15.4"
                            textAnchor="middle"
                            fill="#FFFFFF"
                            fontSize="2.8"
                            fontWeight="900"
                            fontFamily="monospace"
                          >
                            V
                          </text>
                        </svg>
                      </div>

                      {/* Código Corto de Fiesta (Fallback de 6 caracteres + Expiración) */}
                      <div className="w-full pt-2 mt-2 flex items-center justify-between gap-2">
                        <div>
                          <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-neutral-500 block">
                            {qrStrings.shortCodeLabel}
                          </span>
                          <span
                            data-testid="qr-party-code"
                            className="font-mono text-base sm:text-lg font-black tracking-widest text-electricViolet"
                          >
                            {myQrPayload.partyCode}
                          </span>
                        </div>

                        <div className="text-right">
                          <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-neutral-500 flex items-center justify-end gap-1">
                            <Clock className="w-3 h-3 text-electricViolet" />
                            <span>{qrStrings.expiresInPrefix}</span>
                          </span>
                          <span className="font-mono text-xs font-black text-neutral-900">
                            {formattedExpiryTime} hs
                          </span>
                        </div>
                      </div>
                    </div>

                    <p
                      className={`text-[11px] text-center font-mono max-w-sm ${
                        isHighBrightness ? "text-neutral-700" : "text-neutral-400"
                      }`}
                    >
                      {qrStrings.scanInstruction}
                    </p>
                  </div>

                  {/* Columna Derecha (Desktop): Opciones, Switches y Acciones */}
                  <div className="lg:col-span-7 space-y-4">
                    {/* Selector de Validez Temporal (15m / 2h / 24h) */}
                    <div className="space-y-1.5">
                      <label
                        className={`text-[10px] font-mono font-bold uppercase tracking-wider block ${
                          isHighBrightness ? "text-neutral-700" : "text-neutral-400"
                        }`}
                      >
                        {qrStrings.expiryLabel}
                      </label>
                      <div className="grid grid-cols-3 gap-1.5">
                        {(
                          [
                            { id: "15m", label: qrStrings.expiry15m },
                            { id: "2h", label: qrStrings.expiry2h },
                            { id: "24h", label: qrStrings.expiry24h },
                          ] as const
                        ).map((opt) => (
                          <BrutalistButton
                            key={opt.id}
                            type="button"
                            variant="surface"
                            size="sm"
                            onClick={() => {
                              audioEngine.playPulse();
                              setExpiryPreset(opt.id);
                              setNonce(Date.now());
                            }}
                            className={`min-h-[44px] px-2 py-1.5 rounded-[12px] font-mono text-[11px] font-bold border-0 transition-all ${
                              expiryPreset === opt.id
                                ? "bg-electricViolet text-white font-black shadow-violet-soft"
                                : isHighBrightness
                                ? "bg-neutral-100 text-neutral-700 shadow-sm"
                                : "satin-surface-card text-glass-muted hover:text-glass-primary"
                            }`}
                          >
                            {opt.label}
                          </BrutalistButton>
                        ))}
                      </div>
                    </div>

                    {/* Switches Rápidos Táctiles (Brillo Óptico 100% + Ocultar Datos en Pantalla) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div
                        className={`min-h-[44px] p-2.5 rounded-2xl border-0 text-left flex items-center justify-between gap-2 transition-all ${
                          isHighBrightness
                            ? "bg-amber-400/20 text-neutral-900 font-bold shadow-sm"
                            : "satin-surface-card text-glass-secondary"
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <Sun
                            className={`w-4 h-4 flex-shrink-0 ${
                              isHighBrightness ? "text-amber-600" : "text-amber-400"
                            }`}
                          />
                          <span className="text-[11px] font-mono font-bold truncate">
                            {qrStrings.highBrightnessLabel}
                          </span>
                        </div>
                        <BrutalistSwitch
                          checked={isHighBrightness}
                          onChange={(val) => {
                            audioEngine.playSubBass(80);
                            setIsHighBrightness(val);
                          }}
                          variant="emerald"
                          size="sm"
                          aria-label={qrStrings.highBrightnessLabel}
                        />
                      </div>

                      <div
                        className={`min-h-[44px] p-2.5 rounded-2xl border-0 text-left flex items-center justify-between gap-2 transition-all ${
                          isStealthScreen
                            ? "bg-electricViolet/20 text-electricViolet-glow font-bold"
                            : isHighBrightness
                            ? "bg-neutral-100 text-neutral-800 shadow-sm"
                            : "satin-surface-card text-glass-secondary"
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <EyeOff className="w-4 h-4 flex-shrink-0 text-electricViolet-glow" />
                          <span className="text-[11px] font-mono font-bold truncate">
                            {qrStrings.stealthScreenLabel}
                          </span>
                        </div>
                        <BrutalistSwitch
                          checked={isStealthScreen}
                          onChange={(val) => {
                            audioEngine.playPulse();
                            setIsStealthScreen(val);
                          }}
                          variant="violet"
                          size="sm"
                          aria-label={qrStrings.stealthScreenLabel}
                        />
                      </div>
                    </div>

                    {/* Botonera Principal de Acciones (44px Touch Targets) */}
                    <div className="grid grid-cols-3 gap-2 pt-1">
                      <BrutalistButton
                        type="button"
                        variant={isHighBrightness ? "surface" : "glass"}
                        onClick={handleCopyLink}
                        className={`min-h-[44px] px-2 sm:px-3 py-2 rounded-[14px] font-mono text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                          isHighBrightness
                            ? "bg-neutral-100 text-neutral-900 hover:bg-neutral-200 shadow-sm"
                            : "text-glass-primary"
                        }`}
                      >
                        {copied ? (
                          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                        ) : (
                          <Copy className="w-4 h-4 shrink-0" />
                        )}
                        <span className="truncate">{copied ? "¡Copiado!" : qrStrings.copyLinkBtn}</span>
                      </BrutalistButton>

                      <BrutalistButton
                        type="button"
                        variant={isHighBrightness ? "surface" : "glass"}
                        onClick={handleRegenerateQr}
                        className={`min-h-[44px] px-2 sm:px-3 py-2 rounded-[14px] font-mono text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                          isHighBrightness
                            ? "bg-neutral-100 text-neutral-900 hover:bg-neutral-200 shadow-sm"
                            : "text-glass-primary"
                        }`}
                      >
                        <RefreshCw className="w-4 h-4 shrink-0" />
                        <span className="truncate">{qrStrings.regenerateBtn}</span>
                      </BrutalistButton>

                      <BrutalistButton
                        type="button"
                        variant="primary"
                        onClick={handleNativeShare}
                        className="min-h-[44px] px-2 sm:px-3 py-2 rounded-[14px] font-mono text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1.5 shadow-violet-soft transition-all"
                      >
                        <Share2 className="w-4 h-4 shrink-0" />
                        <span className="truncate">{qrStrings.nativeShareBtn}</span>
                      </BrutalistButton>
                    </div>

                    {/* Botón de Previsualización de Escaneo */}
                    <BrutalistButton
                      type="button"
                      variant="surface"
                      onClick={handleSimulateScan}
                      className={`w-full min-h-[44px] px-3 py-2 rounded-[14px] font-mono text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-all shadow-sm ${
                        isHighBrightness
                          ? "bg-neutral-100 text-neutral-700 hover:bg-neutral-200"
                          : "bg-electricViolet/15 text-electricViolet-glow hover:bg-electricViolet/25"
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{qrStrings.simulateScanBtn}</span>
                    </BrutalistButton>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* =========================================================
            PESTAÑA 2: RECIBIR / INGRESAR CÓDIGO DE FIESTA O ENLACE QR
            ========================================================= */}
        {activeTab === "receive" && (
          <div className="max-w-xl mx-auto space-y-4 w-full">
            <div className="space-y-1">
              <h3 className="text-xs sm:text-sm font-mono font-black uppercase">
                {qrStrings.receiveTitle}
              </h3>
              <p
                className={`text-xs leading-relaxed ${
                  isHighBrightness ? "text-neutral-600" : "text-neutral-400"
                }`}
              >
                {qrStrings.receiveSubtitle}
              </p>
            </div>

            <form onSubmit={handleConnectInput} className="space-y-3">
              <div>
                <label
                  htmlFor="qr-party-code-input"
                  className="text-[11px] font-mono font-bold uppercase tracking-wider block mb-1.5"
                >
                  {qrStrings.codeInputLabel}
                </label>
                <input
                  id="qr-party-code-input"
                  type="text"
                  value={inputCodeOrLink}
                  onChange={(e) => {
                    setInputCodeOrLink(e.target.value);
                    if (decodeError) setDecodeError(null);
                  }}
                  placeholder={qrStrings.codeInputPlaceholder}
                  className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-2xl border-0 font-mono text-sm uppercase tracking-wider focus:outline-none focus:ring-1 focus:ring-electricViolet ${
                    isHighBrightness
                      ? "bg-neutral-100 text-black placeholder:text-neutral-400 shadow-inner"
                      : "satin-well-input text-glass-primary placeholder:text-glass-muted"
                  }`}
                />
              </div>

              {/* Error State Humanizado */}
              {decodeError && (
                <div
                  role="alert"
                  className="p-3 rounded-2xl bg-bloodNeon/15 border-0 text-bloodNeon text-xs font-mono flex items-start gap-2 shadow-sm"
                >
                  <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>
                    {decodeError === "empty_input"
                      ? qrStrings.errorEmptyInput
                      : decodeError === "expired_token"
                      ? qrStrings.errorExpiredToken
                      : qrStrings.errorInvalidToken}
                  </span>
                </div>
              )}

              <BrutalistButton
                type="submit"
                variant="primary"
                disabled={isConnecting}
                className="w-full min-h-[44px] rounded-[14px] text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-violet-soft"
              >
                <Zap className="w-4 h-4" />
                <span>
                  {isConnecting ? qrStrings.connectingState : qrStrings.connectNowBtn}
                </span>
              </BrutalistButton>
            </form>

            {/* Tarjeta de Éxito al Capturar Contacto por QR */}
            {connectedPayload && (
              <div
                data-testid="qr-connected-card"
                className="p-4 rounded-[20px] bg-electricViolet/15 border-0 space-y-3 animate-fade-in shadow-violet-soft"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                    <span className="font-mono text-xs font-black uppercase text-emerald-300">
                      {qrStrings.connectionSuccessTitle}
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded-full satin-well-input border-0 font-mono text-[10px] font-bold text-electricViolet-glow">
                    {connectedPayload.partyCode}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 satin-surface-card p-3 rounded-[14px] border-0">
                  <div>
                    <div className="font-mono text-base font-black text-glass-primary flex items-center gap-1.5">
                      <span>@{connectedPayload.codename}</span>
                      {connectedPayload.verified && (
                        <ShieldCheck className="w-4 h-4 text-electricViolet-glow" />
                      )}
                    </div>
                    <p className="text-[11px] text-glass-secondary mt-0.5">
                      {qrStrings.connectionSuccessDesc}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <BrutalistButton
                    type="button"
                    variant="glass"
                    onClick={() => {
                      const targetProfile = resolveProfileFromPayload(connectedPayload);
                      handleClose();
                      setSelectedProfile(targetProfile);
                    }}
                    className="min-h-[44px] px-3 py-2 rounded-[14px] text-glass-primary font-mono text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    <User className="w-4 h-4" />
                    <span>{qrStrings.viewConnectedProfileCta}</span>
                  </BrutalistButton>

                  <BrutalistButton
                    type="button"
                    variant="primary"
                    onClick={() => {
                      handleClose();
                      setActiveChatProfileId(connectedPayload.uid);
                    }}
                    className="min-h-[44px] px-3 py-2 rounded-[14px] font-mono text-xs font-bold flex items-center justify-center gap-1.5 shadow-violet-soft"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>{qrStrings.openConnectedChatCta}</span>
                  </BrutalistButton>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );

  if (embedded) {
    return (
      <div
        role="region"
        aria-labelledby="quick-share-qr-title"
        className={`w-full flex-1 flex flex-col min-h-[100dvh] transition-colors duration-200 select-none items-center justify-start ${
          isHighBrightness
            ? "bg-white text-black"
            : "bg-glass-canvas text-glass-primary"
        }`}
      >
        {content}
      </div>
    );
  }

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-share-qr-title"
      className={`fixed inset-0 z-[95] flex flex-col justify-end sm:justify-center items-center p-0 sm:p-4 transition-colors duration-200 select-none overflow-hidden overscroll-none ${
        isHighBrightness
          ? "bg-white text-black"
          : "bg-[var(--vessel-scrim-backdrop)] backdrop-blur-xl text-glass-primary"
      }`}
      onClick={handleClose}
    >
      {content}
    </div>,
    document.body
  );
};

/**
 * QuickShareQrModal: Orquestador ligero con montaje diferido (Lazy Mounting).
 * Previene la ejecución de hooks y cómputo de matrices QR en reposo cuando el modal está cerrado.
 */
export const QuickShareQrModal: React.FC<QuickShareQrModalProps> = ({
  isOpen: controlledOpen,
  onClose: controlledClose,
  embedded = false,
}) => {
  const [internalOpen, setInternalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"show" | "receive">("show");
  const [decodeError, setDecodeError] = useState<
    "empty_input" | "expired_token" | "invalid_token" | null
  >(null);
  const [connectedPayload, setConnectedPayload] = useState<QuickShareQrPayload | null>(null);

  useEffect(() => {
    const handleOpenEvent = (ev: Event) => {
      const customEv = ev as CustomEvent<{ tab?: "show" | "receive" }>;
      setActiveTab(customEv.detail?.tab || "show");
      setConnectedPayload(null);
      setDecodeError(null);
      setInternalOpen(true);
      audioEngine.playSubBass(65);
    };

    window.addEventListener("vessel:open-qr-share", handleOpenEvent);

    if (typeof window !== "undefined" && window.location.search.includes("v_qr=")) {
      const params = new URLSearchParams(window.location.search);
      const qrToken = params.get("v_qr");
      if (qrToken) {
        const res = decodeQuickSharePayload(qrToken);
        setInternalOpen(true);
        setActiveTab("receive");
        if (res.ok) {
          setConnectedPayload(res.payload);
        } else {
          setDecodeError(res.error);
        }
        window.history.replaceState({}, "", window.location.pathname);
      }
    }

    return () => {
      window.removeEventListener("vessel:open-qr-share", handleOpenEvent);
    };
  }, []);

  const isModalOpen = controlledOpen !== undefined ? controlledOpen : internalOpen;

  const handleClose = useCallback(() => {
    if (controlledClose) {
      controlledClose();
    } else {
      setInternalOpen(false);
    }
  }, [controlledClose]);

  if (!isModalOpen) return null;

  return (
    <QuickShareQrModalContent
      isOpen={isModalOpen}
      onClose={handleClose}
      embedded={embedded}
      initialTab={activeTab}
      initialConnectedPayload={connectedPayload}
      initialDecodeError={decodeError}
    />
  );
};
