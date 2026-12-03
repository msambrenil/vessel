"use client";

import React, { useState, useEffect, useCallback } from "react";
import { ShieldAlert, Eye, Lock, RefreshCw } from "lucide-react";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { StealthButton, StealthBadge } from "@/components/ui";

interface DrmBlackoutProtectorProps {
  isActive: boolean;
  children: React.ReactNode;
  requireHoldToReveal?: boolean;
  onSecurityAlert?: (reason: string) => void;
  className?: string;
}

export const DrmBlackoutProtector: React.FC<DrmBlackoutProtectorProps> = ({
  isActive,
  children,
  requireHoldToReveal = true,
  onSecurityAlert,
  className = "",
}) => {
  const [isDrmTriggered, setIsDrmTriggered] = useState(false);
  const [isHolding, setIsHolding] = useState(false);
  const [alertReason, setAlertReason] = useState<string>(
    "Atajo de captura interceptado"
  );

  const triggerBlackout = useCallback(
    (reason: string) => {
      setIsDrmTriggered(true);
      setIsHolding(false);
      setAlertReason(reason);
      audioEngine.playPulse();
      if (onSecurityAlert) onSecurityAlert(reason);
    },
    [onSecurityAlert]
  );

  // Multi-layer anti-capture shield (macOS, Windows, Linux, iOS, Android)
  useEffect(() => {
    if (!isActive) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const isMacScreenshot =
        (e.metaKey || e.ctrlKey) &&
        e.shiftKey &&
        ["3", "4", "5"].includes(e.key);
      const isWinScreenshot =
        (e.metaKey && e.shiftKey && (e.key === "s" || e.key === "S")) ||
        e.key === "PrintScreen";

      if (isMacScreenshot || isWinScreenshot) {
        e.preventDefault();
        e.stopPropagation();
        triggerBlackout(
          "Atajo de captura interceptado (Cmd+Shift+4 / Win+Shift+S / PrtScn)"
        );
      }
    };

    const handleBlur = () => {
      triggerBlackout(
        "Pérdida de foco de pantalla o selector de área externo"
      );
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        triggerBlackout("Cambio de pestaña o captura de miniatura del SO");
      }
    };

    const handleMouseLeave = (e: MouseEvent) => {
      if (
        e.clientY <= 0 ||
        e.clientX <= 0 ||
        e.clientX >= window.innerWidth ||
        e.clientY >= window.innerHeight
      ) {
        triggerBlackout("Puntero fuera del área de visualización");
      }
    };

    const handleBeforePrint = () => {
      triggerBlackout("Intento de impresión de pantalla bloqueado");
    };

    const handleCopy = (e: ClipboardEvent) => {
      e.preventDefault();
      triggerBlackout("Intento de copiado al portapapeles bloqueado");
    };

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      triggerBlackout("Menú contextual bloqueado");
    };

    window.addEventListener("keydown", handleKeyDown, true);
    window.addEventListener("blur", handleBlur);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    document.addEventListener("mouseleave", handleMouseLeave);
    window.addEventListener("beforeprint", handleBeforePrint);
    document.addEventListener("copy", handleCopy);
    window.addEventListener("contextmenu", handleContextMenu);

    return () => {
      window.removeEventListener("keydown", handleKeyDown, true);
      window.removeEventListener("blur", handleBlur);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      document.removeEventListener("mouseleave", handleMouseLeave);
      window.removeEventListener("beforeprint", handleBeforePrint);
      document.removeEventListener("copy", handleCopy);
      window.removeEventListener("contextmenu", handleContextMenu);
    };
  }, [isActive, triggerBlackout]);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (isDrmTriggered || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
      triggerBlackout("Intento de captura simultánea");
      return;
    }
    setIsHolding(true);
    audioEngine.playStateSwitch("occupied");
  };

  const handlePointerUp = () => {
    setIsHolding(false);
  };

  return (
    <div
      className={`relative w-full h-full select-none overflow-hidden ${className}`}
      onContextMenu={(e) => {
        e.preventDefault();
        triggerBlackout("Menú contextual bloqueado");
      }}
    >
      {/* 1. DRM Blackout Curtain */}
      {isDrmTriggered ? (
        <div className="absolute inset-0 z-50 bg-obsidian-deep flex flex-col items-center justify-center p-6 text-center select-none animate-fadeIn">
          <div className="w-14 h-14 rounded-full bg-bloodNeon/20 flex items-center justify-center mb-3.5 animate-pulse shadow-[0_0_24px_rgba(244,63,94,0.4)]">
            <ShieldAlert className="w-7 h-7 text-bloodNeon" aria-hidden="true" />
          </div>

          <h4 className="font-sans font-bold text-bloodNeon text-sm sm:text-base tracking-[-0.015em] leading-tight">
            Captura rechazada • Protocolo DRM Vessel
          </h4>

          <p className="text-xs text-neutral-400 mt-2.5 font-sans max-w-sm leading-relaxed">
            Por seguridad estricta y protección anti-extorsión, el sistema oscurece la pantalla inmediatamente ante cualquier combinación de teclas o herramienta de captura.
          </p>

          <StealthBadge variant="neutral" size="sm" className="mt-3">
            Motivo: {alertReason}
          </StealthBadge>

          <StealthButton
            type="button"
            variant="tactical"
            size="default"
            soundEffect="pulse"
            onClick={() => {
              setIsDrmTriggered(false);
              setIsHolding(false);
            }}
            className="mt-5"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>Reanudar visualización protegida</span>
          </StealthButton>
        </div>
      ) : requireHoldToReveal && !isHolding ? (
        /* 2. Hold-to-Reveal Curtain */
        <div
          onPointerDown={handlePointerDown}
          className="absolute inset-0 z-40 bg-obsidian-deep/92 backdrop-blur-xl flex flex-col items-center justify-center p-6 text-center cursor-pointer transition-all active:scale-[0.99] border-0"
        >
          <div className="w-12 h-12 rounded-[14px] bg-bloodNeon/15 text-bloodNeon flex items-center justify-center mb-3">
            <Lock className="w-6 h-6" aria-hidden="true" />
          </div>

          <h4 className="font-sans font-bold text-white text-sm tracking-[-0.015em]">
            Contenido protegido • Modo táctil
          </h4>

          <p className="text-xs text-neutral-400 font-sans mt-1.5 max-w-xs leading-relaxed">
            Mantén presionado con el dedo o ratón para ver. Al soltar o presionar cualquier atajo, la imagen se ocultará.
          </p>

          <div className="mt-4 min-h-[44px] px-4 py-2 rounded-[14px] bg-bloodNeon text-white font-sans font-semibold text-xs shadow-blood-glow flex items-center gap-2">
            <Eye className="w-4 h-4" aria-hidden="true" />
            <span>Mantener presionado para revelar</span>
          </div>
        </div>
      ) : null}

      {/* 3. Real Content */}
      <div
        className={`w-full h-full flex items-center justify-center transition-all duration-150 ${
          requireHoldToReveal && !isHolding
            ? "filter blur-2xl opacity-0 pointer-events-none"
            : "filter-none opacity-100"
        }`}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        {children}
      </div>
    </div>
  );
};
