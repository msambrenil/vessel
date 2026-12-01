"use client";

import React, { useState, useEffect } from "react";
import { PrivateVaultItem } from "@/types/vessel";
import { useDiary } from "@/context/VesselContext";
import { Lock, Eye, Clock, Film, Volume2, VolumeX } from "lucide-react";
import { BrutalistModal, BrutalistButton, StealthCard, TacticalBadge } from "@/components/ui";
import { TacticalMorphingLock } from "@/components/ui/TacticalMorphingLock";
import { DrmBlackoutProtector } from "@/components/security/DrmBlackoutProtector";

interface PrivateVaultProps {
  items: PrivateVaultItem[];
  profileCodename: string;
  isOwner?: boolean;
}

export const PrivateVault: React.FC<PrivateVaultProps> = ({
  items,
  profileCodename,
  isOwner = false,
}) => {
  const { unlockedVaults, unlockVault } = useDiary();
  const [activeItem, setActiveItem] = useState<PrivateVaultItem | null>(null);
  const [countdown, setCountdown] = useState<number>(10);
  const [isViewing, setIsViewing] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isDrmTriggered, setIsDrmTriggered] = useState(false);

  const handleUnlock = (item: PrivateVaultItem) => {
    if (!isOwner) {
      unlockVault(item.id);
    }
    setActiveItem(item);
    setIsViewing(true);
    setIsDrmTriggered(false);
    if (!isOwner) {
      setCountdown(item.durationSeconds ? Math.max(10, item.durationSeconds) : 10);
    }
  };

  // DRM Anti-Capture: Detección de atajos de captura, pérdida de foco y cambios de visibilidad
  useEffect(() => {
    if (!isViewing) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Detección de PrintScreen, Cmd+Shift+3/4 en Mac, Ctrl+Shift+I
      if (
        e.key === "PrintScreen" ||
        ((e.metaKey || e.ctrlKey) && e.shiftKey && ["3", "4", "5", "i", "I", "s", "S"].includes(e.key))
      ) {
        e.preventDefault();
        setIsDrmTriggered(true);
      }
    };

    const handleVisibility = () => {
      if (document.hidden) {
        setIsDrmTriggered(true);
      }
    };

    const handleBlur = () => {
      setIsDrmTriggered(true);
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("blur", handleBlur);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("blur", handleBlur);
    };
  }, [isViewing]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (!isOwner && isViewing && !isDrmTriggered && countdown > 0) {
      timer = setTimeout(() => {
        setCountdown((prev) => prev - 1);
      }, 1000);
    } else if (!isOwner && countdown === 0) {
      setIsViewing(false);
      setActiveItem(null);
    }
    return () => clearTimeout(timer);
  }, [isOwner, isViewing, isDrmTriggered, countdown]);

  if (!items || items.length === 0) return null;

  return (
    <StealthCard
      tone="card"
      padding="md"
      radius="lg"
      elevated={false}
      className="select-none space-y-3"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-[10px] bg-bloodNeon/15 text-[var(--vessel-crimson-ink)] flex items-center justify-center shrink-0">
            <TacticalMorphingLock isLocked={true} size="sm" variant="blood" soundEffect={false} />
          </div>
          <div>
            <div className="text-xs sm:text-sm font-bold text-glass-primary font-sans">
              Álbum privado ({items.length})
            </div>
            <div className="text-[11px] font-sans text-glass-muted">
              {isOwner
                ? "Tus fotos y videos de bóveda privada · Acceso permanente de propietario"
                : "Fotos y videos protegidos con temporizador de visualización"}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {items.map((item) => {
          const isAccessible = isOwner || unlockedVaults[item.id];
          const isVideo = item.mediaType === "video";

          return (
            <div
              key={item.id}
              data-cinema-surface="true"
              className="relative aspect-square rounded-xl bg-black border-0 group overflow-hidden shadow-sm"
            >
              {isVideo && isAccessible ? (
                <video
                  src={item.url}
                  muted
                  loop
                  playsInline
                  className="w-full h-full object-cover"
                />
              ) : (
                <img
                  src={isAccessible ? item.url : item.blurredUrl}
                  alt={item.caption}
                  className={`w-full h-full object-cover transition-all duration-300 ${
                    isOwner
                      ? "scale-100 group-hover:scale-105"
                      : isAccessible
                      ? "blur-[6px] scale-105"
                      : "blur-xl scale-110 grayscale"
                  }`}
                />
              )}

              {isVideo && (
                <TacticalBadge
                  variant="blood"
                  size="xs"
                  icon={<Film className="w-2.5 h-2.5" aria-hidden="true" />}
                  className="absolute top-2 left-2 z-10 cinema-satin-pill !ring-0"
                >
                  Video
                </TacticalBadge>
              )}

              <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center p-3 text-center">
                {isOwner ? (
                  <BrutalistButton
                    type="button"
                    variant="danger"
                    onClick={() => handleUnlock(item)}
                    aria-label="Ver archivo en pantalla completa"
                    className="!px-4 !py-2.5 !min-h-[44px] !bg-bloodNeon text-white font-bold text-xs !rounded-full font-sans flex items-center gap-1.5 hover:!bg-bloodNeon/80 shadow-lg"
                  >
                    <Eye className="w-4 h-4" />
                    <span>Ver</span>
                  </BrutalistButton>
                ) : isAccessible ? (
                  <BrutalistButton
                    type="button"
                    variant="primary"
                    onClick={() => handleUnlock(item)}
                    aria-label={`Ver archivo desbloqueado por ${item.durationSeconds || 10} segundos`}
                    className="!px-4 !py-2.5 !min-h-[44px] !bg-electricViolet text-white font-bold text-xs !rounded-full font-sans tabular-nums flex items-center gap-1.5 hover:!bg-electricViolet-glow shadow-violet-soft"
                  >
                    <Eye className="w-4 h-4" />
                    <span>Ver ({item.durationSeconds || 10}s)</span>
                  </BrutalistButton>
                ) : (
                  <BrutalistButton
                    type="button"
                    variant="danger"
                    onClick={() => handleUnlock(item)}
                    aria-label="Desbloquear foto o video de bóveda privada"
                    className="!px-4 !py-2.5 !min-h-[44px] !bg-bloodNeon/90 hover:!bg-bloodNeon text-white border-0 !rounded-full font-bold text-xs font-sans flex items-center gap-1.5 shadow-lg"
                  >
                    <TacticalMorphingLock isLocked={true} size="sm" variant="blood" soundEffect={false} />
                    <span>Desbloquear</span>
                  </BrutalistButton>
                )}
                <span className="text-[11px] font-sans text-neutral-300 mt-2 line-clamp-1">
                  {item.caption}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal de visualización Liquid Glass Cinema */}
      <BrutalistModal
        isOpen={Boolean(isViewing && activeItem)}
        onClose={() => {
          setIsViewing(false);
          setActiveItem(null);
        }}
        cinemaSurface={true}
        maxWidth="sm"
        title={`BÓVEDA PRIVADA // ${activeItem?.mediaType === "video" ? "VIDEO" : "FOTO"}`}
        subtitle={
          !isOwner && countdown !== null ? (
            <span className="inline-flex items-center gap-1 text-bloodNeon font-mono text-xs font-bold">
              <Clock className="w-3 h-3" />
              <span>{countdown}s restantes</span>
            </span>
          ) : (
            profileCodename
          )
        }
        closeButtonAriaLabel="Cerrar visor"
      >
        {activeItem && (
          <div className="space-y-3">
            <DrmBlackoutProtector
              isActive={isViewing}
              requireHoldToReveal={!isOwner}
              className="aspect-[4/5] rounded-xl"
            >
              {activeItem.mediaType === "video" ? (
                <div className="relative w-full h-full">
                  <video
                    src={activeItem.url}
                    autoPlay
                    loop
                    playsInline
                    muted={isMuted}
                    className="w-full h-full object-cover pointer-events-none select-none"
                  />
                  <BrutalistButton
                    type="button"
                    variant="ghost"
                    size="compact-icon"
                    onClick={() => setIsMuted(!isMuted)}
                    aria-label={isMuted ? "Activar audio" : "Silenciar audio"}
                    className="!absolute bottom-3 right-3 !p-2.5 !min-w-[44px] !min-h-[44px] flex items-center justify-center !rounded-full cinema-satin-pill !text-white border-0 hover:!bg-black/90 shadow-md"
                  >
                    {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </BrutalistButton>
                </div>
              ) : (
                <img
                  src={activeItem.url}
                  alt={activeItem.caption}
                  decoding="async"
                  className="w-full h-full object-cover pointer-events-none select-none"
                  onContextMenu={(e) => e.preventDefault()}
                />
              )}
            </DrmBlackoutProtector>

            <div className="flex items-center justify-between text-xs">
              <span className="text-neutral-300 font-medium truncate">
                {activeItem.caption || "Sin descripción"}
              </span>
              <span className="text-[10px] text-bloodNeon font-mono font-bold flex-shrink-0 ml-2 inline-flex items-center gap-1">
                <Lock className="w-3 h-3" />
                <span>{isOwner ? "Visualización Permanente" : "Vista Única Protegida"}</span>
              </span>
            </div>
          </div>
        )}
      </BrutalistModal>
    </StealthCard>
  );
};
