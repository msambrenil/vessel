"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  Flame,
  ChevronLeft,
  ChevronRight,
  FolderLock,
  FolderOpen,
  Camera,
  Film,
  Sparkles,
  ShieldAlert,
  Flag,
} from "lucide-react";
import { useSettings, useChat, useAuth } from "@/context/VesselContext";
import { ChatMediaAttachment, UserAlbum } from "@/types/vessel";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { recordVaultAuditEvent } from "@/lib/firebase/unlimitedEngagementService";
import { DrmBlackoutProtector } from "@/components/security/DrmBlackoutProtector";
import { SteganographicWatermark } from "@/components/security/SteganographicWatermark";
import { BrutalistButton } from "@/components/ui";

interface ChatMediaViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  media: ChatMediaAttachment;
  messageId: string;
  senderCodename: string;
  targetProfileId: string;
  isMine?: boolean;
  onReportMedia?: (payload: {
    messageId: string;
    senderCodename: string;
  }) => void;
}

export const ChatMediaViewerModal: React.FC<ChatMediaViewerModalProps> = ({
  isOpen,
  onClose,
  media,
  messageId,
  senderCodename,
  targetProfileId,
  isMine = false,
  onReportMedia,
}) => {
  const { userAlbums } = useSettings();
  const { burnMediaMessage, markMediaMessageAsViewed } = useChat();
  const { currentUserUid, myProfile } = useAuth();

  const isExpiredAccess = Boolean(
    !isMine &&
      media.albumAccessExpiresAt &&
      !Number.isNaN(Date.parse(media.albumAccessExpiresAt)) &&
      Date.parse(media.albumAccessExpiresAt) <= Date.now()
  );
  const isVaultBlocked = Boolean(media.isRevoked || isExpiredAccess);

  // If viewing a shared album, resolve local album or fallback to shared preview photos
  const sharedAlbum: UserAlbum | undefined = media.sharedAlbumId
    ? userAlbums.find((a) => a.id === media.sharedAlbumId)
    : undefined;

  const albumPhotos = React.useMemo(() => {
    if (sharedAlbum && sharedAlbum.photos.length > 0) {
      return sharedAlbum.photos;
    }
    if (
      media.sharedAlbumId &&
      Array.isArray(media.albumPhotosPreview) &&
      media.albumPhotosPreview.length > 0
    ) {
      return media.albumPhotosPreview.map((url, idx) => ({
        id: `${media.sharedAlbumId}-preview-${idx}`,
        url,
      }));
    }
    if (media.sharedAlbumId && media.url) {
      return [{ id: `${media.sharedAlbumId}-cover`, url: media.url }];
    }
    return [];
  }, [sharedAlbum, media.sharedAlbumId, media.albumPhotosPreview, media.url]);

  const hasAlbumGallery = Boolean(media.sharedAlbumId) && albumPhotos.length > 1;
  const [currentAlbumIndex, setCurrentAlbumIndex] = useState<number>(0);

  // View-once timer
  const [remainingSeconds, setRemainingSeconds] = useState<number>(15);
  const [isDrmTriggered, setIsDrmTriggered] = useState<boolean>(false);
  const isViewOnce = media.mode === "view_once";
  const canBurnThisMedia = isViewOnce && !isMine;
  const isPrivateMedia = isViewOnce || media.albumPrivacy === "private";

  const handleBurnAndCloseRef = React.useRef<() => void>(() => {});
  const loggedAuditKeyRef = React.useRef<string | null>(null);
  handleBurnAndCloseRef.current = () => {
    if (!isMine) {
      burnMediaMessage(targetProfileId, messageId);
    }
    onClose();
  };

  // Keyboard navigation for gallery & Escape close
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        if (canBurnThisMedia) {
          handleBurnAndCloseRef.current();
        } else {
          onClose();
        }
      } else if (hasAlbumGallery && e.key === "ArrowLeft") {
        e.preventDefault();
        setCurrentAlbumIndex((prev) => (prev > 0 ? prev - 1 : albumPhotos.length - 1));
        audioEngine.playPulse();
      } else if (hasAlbumGallery && e.key === "ArrowRight") {
        e.preventDefault();
        setCurrentAlbumIndex((prev) => (prev < albumPhotos.length - 1 ? prev + 1 : 0));
        audioEngine.playPulse();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, hasAlbumGallery, albumPhotos.length, canBurnThisMedia, onClose]);

  // DRM Anti-Capture: Detección de atajos de captura, pérdida de foco y visibilidad
  useEffect(() => {
    if (!isOpen || !isPrivateMedia) return;

    const handleKeyDown = (e: KeyboardEvent) => {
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
        if (canBurnThisMedia) {
          handleBurnAndCloseRef.current();
        }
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
  }, [isOpen, isPrivateMedia, canBurnThisMedia]);

  useEffect(() => {
    if (!isOpen) {
      loggedAuditKeyRef.current = null;
      return;
    }

    // Mark as viewed in context
    markMediaMessageAsViewed(targetProfileId, messageId);

    const auditKey = `${media.sharedAlbumId || ""}:${messageId}`;
    if (
      !isMine &&
      !isVaultBlocked &&
      media.sharedAlbumId &&
      media.albumPrivacy === "private" &&
      currentUserUid &&
      currentUserUid !== "local-user" &&
      targetProfileId &&
      targetProfileId !== currentUserUid &&
      loggedAuditKeyRef.current !== auditKey
    ) {
      loggedAuditKeyRef.current = auditKey;
      void recordVaultAuditEvent(targetProfileId, {
        albumId: media.sharedAlbumId,
        albumTitle: media.albumTitle || "Bóveda privada",
        viewerId: currentUserUid,
        viewerCodename: myProfile.codename || "VESSEL",
      });
    }

    if (canBurnThisMedia) {
      setRemainingSeconds(15);
      const interval = setInterval(() => {
        setRemainingSeconds((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            handleBurnAndCloseRef.current();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [
    isOpen,
    isMine,
    isVaultBlocked,
    media.sharedAlbumId,
    media.albumPrivacy,
    media.albumTitle,
    currentUserUid,
    myProfile.codename,
    canBurnThisMedia,
    targetProfileId,
    messageId,
    markMediaMessageAsViewed,
  ]);

  if (!isOpen) return null;

  const handleBurnAndClose = () => {
    handleBurnAndCloseRef.current();
  };

  const handleManualClose = () => {
    if (canBurnThisMedia) {
      handleBurnAndCloseRef.current();
    } else {
      onClose();
    }
  };

  // Determine current active display URL
  const activeUrl =
    albumPhotos.length > 0
      ? albumPhotos[currentAlbumIndex]?.url || media.url
      : media.url;

  const isVideo = media.mediaType === "video" && !media.sharedAlbumId;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="media-viewer-title"
      data-cinema-surface="true"
      data-testid="chat-media-viewer-modal"
      className="fixed inset-0 z-[75] bg-[#040406]/95 flex flex-col items-center justify-between p-3 sm:p-5 backdrop-blur-2xl animate-fade-in select-none"
      onClick={handleManualClose}
    >
      {/* BARRA TÁCTICA SUPERIOR (Smoked Cinema Liquid Glass) */}
      <div
        className="w-full max-w-4xl flex items-center justify-between py-2 px-3 rounded-full liquid-glass-chrome border-0 z-10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 min-w-0">
          {isViewOnce ? (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-bloodNeon/20 border-0 text-bloodNeon shadow-blood-glow">
              <Flame className="w-4 h-4 animate-pulse text-bloodNeon" />
              <span
                id="media-viewer-title"
                className="text-xs font-mono font-bold tracking-widest uppercase"
              >
                {canBurnThisMedia
                  ? `VISTA ÚNICA // AUTODESTRUCCIÓN EN ${remainingSeconds}s`
                  : "VISTA ÚNICA // ENVIADA"}
              </span>
            </div>
          ) : media.sharedAlbumId ? (
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="p-2 rounded-xl bg-electricViolet/15 text-electricViolet-glow border-0 flex-shrink-0 shadow-violet-soft">
                {media.albumPrivacy === "private" ? (
                  <FolderLock className="w-4 h-4" />
                ) : (
                  <FolderOpen className="w-4 h-4" />
                )}
              </div>
              <div className="min-w-0">
                <h4
                  id="media-viewer-title"
                  className="text-xs font-mono font-bold text-white uppercase truncate"
                >
                  {media.albumTitle || "Álbum Compartido"}
                </h4>
                <p className="text-[10px] font-mono text-neutral-400">
                  Foto {currentAlbumIndex + 1} de {albumPhotos.length}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-white/[0.04] text-electricViolet-glow border-0">
                {isVideo ? <Film className="w-4 h-4" /> : <Camera className="w-4 h-4" />}
              </div>
              <span id="media-viewer-title" className="text-xs font-mono text-neutral-300">
                // TRANSMISIÓN DE: <strong className="text-electricViolet-glow font-bold">{senderCodename}</strong>
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          {!isMine && onReportMedia && (
            <BrutalistButton
              type="button"
              variant="ghost"
              size="icon"
              onClick={(e) => {
                e.stopPropagation();
                onReportMedia({ messageId, senderCodename });
              }}
              data-testid="media-viewer-report-btn"
              className="w-11 h-11 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-bloodNeon/20 text-neutral-300 hover:text-bloodNeon transition-colors cursor-pointer"
              aria-label="Reportar contenido"
              title="Reportar contenido"
            >
              <Flag className="w-4 h-4" aria-hidden="true" />
            </BrutalistButton>
          )}
          {canBurnThisMedia && (
            <BrutalistButton
              variant="crimson"
              size="compact"
              onClick={handleBurnAndClose}
              className="px-3.5 py-1.5 min-h-[44px] rounded-xl bg-bloodNeon hover:bg-bloodNeon-glow text-white border-0 text-xs font-mono font-bold uppercase tracking-wider transition-all shadow-blood-glow flex items-center gap-1.5 cursor-pointer active:scale-95"
            >
              <Flame className="w-3.5 h-3.5" />
              Quemar Ahora
            </BrutalistButton>
          )}
          <BrutalistButton
            variant="ghost"
            size="icon"
            onClick={handleManualClose}
            className="w-11 h-11 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-white/10 text-neutral-400 hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electricViolet"
            aria-label="Cerrar visor"
          >
            <X className="w-5 h-5" />
          </BrutalistButton>
        </div>
      </div>

      {/* ÁREA CENTRAL DE VISUALIZACIÓN CINEMATOGRÁFICA */}
      <div
        className={`relative w-full max-w-5xl flex-1 min-h-0 flex items-center justify-center py-4 ${
          hasAlbumGallery ? "px-14 sm:px-16" : "px-2"
        } select-none overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
        onContextMenu={(e) => e.preventDefault()}
      >
        {isVaultBlocked ? (
          <div className="flex flex-col items-center justify-center p-8 bg-black/90 border border-bloodNeon/50 rounded-3xl max-w-md text-center space-y-4 shadow-blood-glow animate-fade-in">
            <div className="p-4 rounded-2xl bg-bloodNeon/15 text-bloodNeon border border-bloodNeon/40">
              <FolderLock className="w-12 h-12" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-sm font-mono font-bold text-white uppercase tracking-wider">
                {isExpiredAccess
                  ? "Llave Temporal Expirada // Bóveda Cerrada"
                  : "Acceso Revocado // Bóveda Cerrada"}
              </h3>
              <p className="text-xs font-mono text-neutral-400">
                {isExpiredAccess
                  ? "El tiempo de acceso temporal a esta bóveda privada venció automáticamente."
                  : "El remitente ha dejado de compartir esta galería en esta conversación. Las fotos y videos ya no están disponibles."}
              </p>
            </div>
            <BrutalistButton
              type="button"
              variant="crimson"
              size="compact"
              onClick={handleManualClose}
              className="px-5 py-2.5 rounded-xl bg-bloodNeon/20 hover:bg-bloodNeon/30 border border-bloodNeon/50 text-white font-mono text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
            >
              Cerrar Visor
            </BrutalistButton>
          </div>
        ) : isPrivateMedia ? (
          <DrmBlackoutProtector
            isActive={isOpen && isPrivateMedia}
            requireHoldToReveal={isViewOnce}
            className="w-full h-full max-h-[72dvh] flex items-center justify-center rounded-2xl overflow-hidden border-0"
          >
            {isVideo ? (
              <video
                src={activeUrl}
                controls
                autoPlay
                loop
                playsInline
                className="max-h-[72dvh] max-w-full w-auto mx-auto rounded-2xl border-0 shadow-card-elevation bg-black pointer-events-none select-none"
              />
            ) : (
              <img
                src={activeUrl}
                alt="Contenido Privado"
                className="max-h-[72dvh] max-w-full w-auto h-auto mx-auto object-contain rounded-2xl shadow-card-elevation pointer-events-none select-none"
              />
            )}
          </DrmBlackoutProtector>
        ) : (
          <div className="relative group max-h-[72dvh] max-w-full flex items-center justify-center overflow-hidden rounded-2xl border-0 shadow-card-elevation">
            {isVideo ? (
              <video
                src={activeUrl}
                controls
                autoPlay
                loop
                playsInline
                className="max-h-[72dvh] max-w-full w-auto mx-auto rounded-2xl border-0 shadow-card-elevation bg-black pointer-events-none select-none"
              />
            ) : (
              <img
                src={activeUrl}
                alt="Contenido"
                className="max-h-[72dvh] max-w-full w-auto h-auto mx-auto object-contain rounded-2xl shadow-card-elevation pointer-events-none select-none"
              />
            )}
            {/* Escudo Esteganográfico Sutil */}
            <SteganographicWatermark
              ownerCodename={senderCodename}
              variant="subtle"
              showBadge={false}
            />
          </div>
        )}

        {/* Flechas de Navegación para Álbum */}
        {hasAlbumGallery && (
          <>
            <BrutalistButton
              variant="ghost"
              size="icon"
              onClick={(e) => {
                e.stopPropagation();
                setCurrentAlbumIndex((prev) => (prev > 0 ? prev - 1 : albumPhotos.length - 1));
                audioEngine.playPulse();
              }}
              className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-black/80 hover:bg-electricViolet text-white border-0 transition-all shadow-2xl cursor-pointer active:scale-95 shadow-violet-soft"
              aria-label="Foto anterior"
            >
              <ChevronLeft className="w-6 h-6" />
            </BrutalistButton>
            <BrutalistButton
              variant="ghost"
              size="icon"
              onClick={(e) => {
                e.stopPropagation();
                setCurrentAlbumIndex((prev) => (prev < albumPhotos.length - 1 ? prev + 1 : 0));
                audioEngine.playPulse();
              }}
              className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-black/80 hover:bg-electricViolet text-white border-0 transition-all shadow-2xl cursor-pointer active:scale-95 shadow-violet-soft"
              aria-label="Foto siguiente"
            >
              <ChevronRight className="w-6 h-6" />
            </BrutalistButton>
          </>
        )}
      </div>

      {/* PIE DEL VISOR // BARRA DE PROGRESO Y TIRA DE MINIATURAS */}
      <div
        className="w-full max-w-4xl flex flex-col items-center gap-2.5 z-10"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Epígrafe */}
        {media.caption && (
          <div className="px-4 py-2 rounded-full liquid-glass-hud border-0 text-xs font-mono text-white max-w-md text-center">
            "{media.caption}"
          </div>
        )}

        {/* Barra de progreso de autodestrucción */}
        {canBurnThisMedia && (
          <div className="w-full max-w-md bg-black/80 rounded-full h-2 overflow-hidden border border-bloodNeon/40 p-0.5 shadow-blood-glow">
            <div
              className="bg-bloodNeon h-full rounded-full transition-all duration-1000 ease-linear shadow-sm"
              style={{ width: `${(remainingSeconds / 15) * 100}%` }}
            />
          </div>
        )}

        {/* Tira de Miniaturas para Álbum Compartido */}
        {hasAlbumGallery && (
          <div className="flex gap-2 overflow-x-auto max-w-full p-2 liquid-glass-hud rounded-2xl border-0 custom-scrollbar">
            {albumPhotos.map((photo, idx) => (
              <BrutalistButton
                key={photo.id}
                variant="ghost"
                size="compact"
                onClick={() => {
                  setCurrentAlbumIndex(idx);
                  audioEngine.playPulse();
                }}
                className={`w-12 h-12 p-0 rounded-xl overflow-hidden border-0 flex-shrink-0 transition-all cursor-pointer ${
                  currentAlbumIndex === idx
                    ? "ring-2 ring-electricViolet shadow-violet-soft scale-105"
                    : "opacity-60 hover:opacity-100"
                }`}
              >
                <img src={photo.url} alt="Miniatura" loading="lazy" decoding="async" className="w-full h-full object-cover" />
              </BrutalistButton>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
