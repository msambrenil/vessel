"use client";

import React, { useState, useEffect, useRef } from "react";
import { UserAlbum, AlbumPhoto, MediaType } from "@/types/vessel";
import { useSettings, useAuth, useChat } from "@/context/VesselContext";
import {
  X,
  Globe,
  Lock,
  Plus,
  Trash2,
  Eye,
  Clock,
  ShieldAlert,
  Calendar,
  Image as ImageIcon,
  UploadCloud,
  Film,
  Play,
  Volume2,
  VolumeX,
  Star,
  Check,
  Sparkles,
  Share2,
  ShieldOff,
} from "lucide-react";

import { uploadMediaFile } from "@/lib/firebase/storageService";
import { formatDiaryDateDisplay } from "@/lib/calendar/dateLocale";
import { pickLang } from "@/lib/i18n/localize";
import { DrmBlackoutProtector } from "@/components/security/DrmBlackoutProtector";
import { SteganographicWatermark } from "@/components/security/SteganographicWatermark";
import { TacticalBadge, BrutalistButton, BrutalistModal } from "@/components/ui";
import { lockBodyScroll, unlockBodyScroll } from "@/components/ui/BrutalistModal";

interface AlbumDetailModalProps {
  album: UserAlbum;
  onClose: () => void;
  embedded?: boolean;
}

export const AlbumDetailModal: React.FC<AlbumDetailModalProps> = ({
  album: initialAlbum,
  onClose,
  embedded = false,
}) => {
  const {
    userAlbums,
    deleteAlbum,
    addPhotoToAlbum,
    updatePhotoInAlbum,
    removePhotoFromAlbum,
    setProfileCoverPhoto,
    unshareAlbumGlobally,
    userPlan,
    isUnlimited: settingsIsUnlimited,
    openUnlimitedModal,
    language,
  } = useSettings();
  const isUnlimited = Boolean(
    settingsIsUnlimited || userPlan === "unlimited" || userPlan === "pro"
  );
  const { currentUserUid, myProfile } = useAuth();
  const {
    revokeAlbumAccessGlobally,
    getSharedChatIdsForAlbum,
  } = useChat();

  // Obtener el álbum vivo y reactivo desde el estado global
  const album = userAlbums.find((a) => a.id === initialAlbum.id) || initialAlbum;

  // Calcular usuarios y chats donde este álbum está activamente compartido
  const sharedChatIds = getSharedChatIdsForAlbum(album.id);
  const allSharedIds = Array.from(new Set([...(album.sharedWithProfileIds || []), ...sharedChatIds]));

  // Estados para gestión de accesos compartidos
  const [confirmRevokeGlobal, setConfirmRevokeGlobal] = useState(false);
  const [revokeFeedback, setRevokeFeedback] = useState<string | null>(null);

  // Estados para visualización en detalle de fotos/videos (sin restricciones para el propietario)
  const [activePhoto, setActivePhoto] = useState<AlbumPhoto | null>(null);
  const [isMuted, setIsMuted] = useState(true);

  // Estados para añadir fotos/videos
  const [showAddSection, setShowAddSection] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Bloqueo ref-counted de scroll solo cuando se monta como modal (nunca embedded)
  useEffect(() => {
    if (embedded) return;
    lockBodyScroll();
    return () => {
      unlockBodyScroll();
    };
  }, [embedded]);

  // Manejo de tecla Escape para cerrar visor o modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (activePhoto) {
          setActivePhoto(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activePhoto, onClose]);

  const [videoGateMessage, setVideoGateMessage] = useState<string | null>(null);

  const processUploadedFiles = async (files: FileList | File[]) => {
    setIsProcessing(true);
    setVideoGateMessage(null);
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const isVideo = file.type.startsWith("video/");
      const isImage = file.type.startsWith("image/");

      if (!isImage && !isVideo) continue;

      if (isVideo && !isUnlimited) {
        setVideoGateMessage(
          pickLang(
            language,
            "Los clips de video HD son exclusivos de Vessel Unlimited.",
            "HD video clips require Vessel Unlimited.",
            "Clipes de vídeo HD exigem Vessel Unlimited."
          )
        );
        continue;
      }

      const tempId = `media-${Date.now()}-${i}-${Math.random().toString(36).substr(2, 4)}`;
      const previewUrl = URL.createObjectURL(file);
      const cleanCaption = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ");

      let durationSeconds: number | undefined = undefined;
      if (isVideo) {
        durationSeconds = await getVideoDuration(previewUrl);
      }

      // 1. Mostrar de inmediato en la UI con barra de progreso inicial
      addPhotoToAlbum(album.id, {
        id: tempId,
        url: previewUrl,
        blurredUrl: previewUrl,
        caption: cleanCaption,
        mediaType: isVideo ? "video" : "photo",
        durationSeconds,
        isUploading: true,
        uploadProgress: 15,
      });

      // 2. Subir y optimizar para Firestore / Cloud Storage
      try {
        const uploadResult = await uploadMediaFile(
          currentUserUid,
          album.id,
          file,
          (percent) => {
            updatePhotoInAlbum(album.id, tempId, {
              uploadProgress: Math.max(15, percent),
            });
          }
        );

        // 3. Completar al 100% y persistir
        updatePhotoInAlbum(album.id, tempId, {
          url: uploadResult.url,
          blurredUrl: uploadResult.url,
          uploadProgress: 100,
        });

        // Breve transición para desvanecer la barra
        setTimeout(() => {
          updatePhotoInAlbum(album.id, tempId, {
            isUploading: false,
          });
        }, 200);
      } catch (err) {
        console.error("Error al procesar archivo:", err);
        updatePhotoInAlbum(album.id, tempId, {
          isUploading: false,
          uploadProgress: 100,
        });
      }
    }
    setIsProcessing(false);
    setShowAddSection(false);
  };

  const readFileAsDataUrl = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const getVideoDuration = (url: string): Promise<number> => {
    return new Promise((resolve) => {
      const video = document.createElement("video");
      video.src = url;
      video.onloadedmetadata = () => resolve(Math.round(video.duration));
      video.onerror = () => resolve(15);
    });
  };

  const handleDeleteAlbum = () => {
    deleteAlbum(album.id);
    onClose();
  };

  const isPrivate = album.privacy === "private";
  const videoCount = album.photos.filter((p) => p.mediaType === "video").length;
  const photoCount = album.photos.filter((p) => p.mediaType !== "video").length;

  const modalContent = (
    <>
      <BrutalistModal
        isOpen={true}
        onClose={onClose}
        embedded={embedded}
        title={album.title}
        subtitle={`${formatDiaryDateDisplay(album.createdAt, language)} • ${album.photos.length} medios (${photoCount} fotos, ${videoCount} videos)`}
        icon={
          isPrivate ? (
            <Lock className="w-5 h-5 text-bloodNeon" />
          ) : (
            <Globe className="w-5 h-5 text-electricViolet-glow" />
          )
        }
        maxWidth="xl"
        testId="album-detail-modal"
        closeButtonAriaLabel="Cerrar modal"
        noBodyPadding={true}
      >
        <div className="p-4 space-y-4 text-xs">
          {/* Descripción si existe */}
          {album.description && (
            <div className="p-3 satin-surface-card rounded-2xl border-0 text-glass-secondary leading-relaxed">
              {album.description}
            </div>
          )}

          {/* Barra de Acciones del Álbum */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-glass-primary uppercase tracking-wider">
                Galería del Álbum ({album.photos.length})
              </span>
              <BrutalistButton
                variant="glass-prominent"
                size="sm"
                onClick={() => setShowAddSection(!showAddSection)}
                className="rounded-[14px]"
              >
                <Plus className="w-3.5 h-3.5 stroke-[3]" />
                <span>
                  {showAddSection
                    ? "Cerrar"
                    : isUnlimited
                    ? "Subir fotos o videos"
                    : "Subir fotos"}
                </span>
              </BrutalistButton>
            </div>

            {videoGateMessage && (
              <div className="p-3 rounded-xl bg-amber-500/12 flex items-center justify-between gap-2 text-xs text-[var(--vessel-amber-ink)]">
                <span>{videoGateMessage}</span>
                <BrutalistButton
                  type="button"
                  variant="amber"
                  size="xs"
                  onClick={() => openUnlimitedModal()}
                >
                  {pickLang(language, "Activar", "Unlock", "Assinar")}
                </BrutalistButton>
              </div>
            )}

            {/* Sección Desplegable para Añadir Medios */}
            {showAddSection && (
              <div className="p-4 satin-surface-card border-0 rounded-[20px] space-y-4 animate-in fade-in">
                {/* Subida Directa de Archivos */}
                <div>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={(e) => e.target.files && processUploadedFiles(e.target.files)}
                    accept={isUnlimited ? "image/*,video/*" : "image/*"}
                    multiple
                    className="hidden"
                  />
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={(e) => {
                      e.preventDefault();
                      setIsDragging(false);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDragging(false);
                      if (e.dataTransfer.files) {
                        processUploadedFiles(e.dataTransfer.files);
                      }
                    }}
                    onClick={() => fileInputRef.current?.click()}
                    className={`p-4 rounded-[14px] border-0 transition-all cursor-pointer flex flex-col items-center justify-center text-center gap-1.5 ${
                      isDragging
                        ? "bg-electricViolet/20 shadow-violet-soft"
                        : "bg-electricViolet/10 hover:bg-electricViolet/15"
                    }`}
                  >
                    <UploadCloud className="w-6 h-6 text-electricViolet-glow" />
                    <span className="text-xs font-bold text-glass-primary">
                      Subir Fotos o Videos desde tu Dispositivo
                    </span>
                    <span className="text-[10px] text-glass-muted">
                      Tocá para elegir de tu galería o arrastrá archivos aquí
                    </span>
                  </div>
                  {isProcessing && (
                    <div className="text-center text-xs text-electricViolet-glow font-bold animate-pulse mt-2 font-mono">
                      {pickLang(language, "Procesando y optimizando medios...", "Processing media...", "Processando e otimizando mídias...")}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Listado de Fotos y Videos */}
            {album.photos.length === 0 ? (
              <div className="p-8 text-center satin-surface-card rounded-[20px] border-0 flex flex-col items-center justify-center gap-2">
                <ImageIcon className="w-8 h-8 text-glass-muted" />
                <span className="text-xs text-glass-muted font-medium">
                  Este álbum no tiene fotos ni videos todavía.
                </span>
                <BrutalistButton
                  variant="glass"
                  size="sm"
                  onClick={() => setShowAddSection(true)}
                  className="mt-1 rounded-[14px]"
                >
                  Cargar primer archivo
                </BrutalistButton>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                {album.photos.map((photo) => {
                  const isVideo = photo.mediaType === "video";

                  return (
                    <div
                      key={photo.id}
                      data-cinema-surface="true"
                      className="relative aspect-square rounded-2xl overflow-hidden bg-[#040406] border-0 group shadow-card-elevation"
                    >
                      {isVideo ? (
                        <div className="w-full h-full relative bg-neutral-950">
                          <video
                            src={photo.url}
                            muted
                            loop
                            playsInline
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                          <div className="absolute top-2 left-2 z-10 px-1.5 py-0.5 rounded bg-black/70 border-0 text-[9px] font-mono text-bloodNeon flex items-center gap-1 shadow-sm">
                            <Film className="w-2.5 h-2.5" />
                            <span>VIDEO</span>
                          </div>
                        </div>
                      ) : (
                        <img
                          src={photo.url}
                          alt={photo.caption || album.title}
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                          className="w-full h-full object-cover transition-all duration-300 group-hover:scale-105"
                        />
                      )}

                      {/* Watermark esteganográfica sobre fotos de álbum público */}
                      {!isPrivate && (
                        <SteganographicWatermark variant="subtle" showBadge={false} />
                      )}

                      {/* Overlay interactivo para el Propietario (Acceso permanente sin temporizadores) */}
                      <div
                        onClick={() => setActivePhoto(photo)}
                        className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent flex flex-col justify-end p-2.5 cursor-pointer opacity-90 group-hover:opacity-100 transition-all z-10"
                        title="Toca para ver en pantalla completa"
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          {photo.caption ? (
                            <span className="text-[10px] text-white font-medium line-clamp-1 drop-shadow-sm">
                              {photo.caption}
                            </span>
                          ) : (
                            <span className="text-[9px] text-neutral-400 font-mono">
                              {isVideo ? "Clip de video" : "Foto"}
                            </span>
                          )}
                          <span
                            className={`text-[9px] font-mono px-2 py-0.5 rounded-full border flex-shrink-0 flex items-center gap-1 font-bold ${
                              isPrivate
                                ? "text-white bg-bloodNeon/80 border-bloodNeon hover:bg-bloodNeon"
                                : "text-white bg-electricViolet border-electricViolet hover:bg-electricViolet-glow shadow-violet-soft"
                            }`}
                          >
                            <Eye className="w-3 h-3" />
                            <span>Ver</span>
                          </span>
                        </div>
                      </div>

                      {/* Badge / Botón de Foto de Portada Principal */}
                      {!isVideo && (
                        <>
                          {myProfile.avatarUrl === photo.url ? (
                            <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-electricViolet text-white font-mono font-black text-[9px] shadow-violet-soft flex items-center gap-1 z-20 border border-electricViolet/80 uppercase tracking-wider">
                              <Star className="w-3 h-3 fill-current" />
                              <span>Foto de Portada</span>
                            </div>
                          ) : (
                            <BrutalistButton
                              variant="secondary"
                              size="compact"
                              onClick={(e) => {
                                e.stopPropagation();
                                setProfileCoverPhoto(photo.url);
                              }}
                              className="absolute top-2 left-2 !h-6 !px-2 rounded-full !text-[9px] font-mono z-20 border-0"
                              title="Establecer como Foto de Portada Principal"
                            >
                              <Star className="w-3 h-3" />
                              <span>Elegir como Portada</span>
                            </BrutalistButton>
                          )}
                        </>
                      )}

                      {/* Botón Eliminar Foto/Video */}
                      <BrutalistButton
                        variant="danger"
                        size="compact-icon"
                        onClick={(e) => {
                          e.stopPropagation();
                          removePhotoFromAlbum(album.id, photo.id);
                        }}
                        className="absolute top-2 right-2 !w-8 !h-8 rounded-full z-20 border-0 shadow-lg"
                        title="Eliminar archivo"
                        aria-label="Eliminar archivo"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </BrutalistButton>

                      {/* Barrita de progreso super fina en la parte inferior durante la carga */}
                      {photo.isUploading && (
                        <div className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-black/80 overflow-hidden z-30 pointer-events-none">
                          <div
                            className="h-full bg-electricViolet transition-all duration-150 shadow-[0_0_8px_#E05A47]"
                            style={{ width: `${Math.max(8, photo.uploadProgress || 0)}%` }}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Sección de Control de Accesos Compartidos */}
          <div className="pt-4 border-0 space-y-2">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2.5">
                <div className={`p-2 rounded-[14px] border-0 ${
                  allSharedIds.length > 0
                    ? "bg-electricViolet/15 text-electricViolet-glow"
                    : "satin-well-input text-glass-muted"
                }`}>
                  <Share2 className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs font-bold text-glass-primary block uppercase tracking-wider font-mono">
                    Control de Accesos Compartidos
                  </span>
                  <span className="text-[10px] text-glass-muted font-mono">
                    {allSharedIds.length > 0
                      ? `Compartido activamente con ${allSharedIds.length} contacto(s) / chat(s)`
                      : "Este álbum no está compartido con ningún usuario actualmente"}
                  </span>
                </div>
              </div>

              {allSharedIds.length > 0 && (
                confirmRevokeGlobal ? (
                  <div className="flex items-center gap-2">
                    <BrutalistButton
                      variant="secondary"
                      size="sm"
                      onClick={() => setConfirmRevokeGlobal(false)}
                      className="rounded-[14px]"
                    >
                      Cancelar
                    </BrutalistButton>
                    <BrutalistButton
                      variant="danger"
                      size="sm"
                      onClick={() => {
                        revokeAlbumAccessGlobally(album.id);
                        unshareAlbumGlobally(album.id);
                        setConfirmRevokeGlobal(false);
                        setRevokeFeedback("Acceso revocado en todas las conversaciones.");
                        setTimeout(() => setRevokeFeedback(null), 3000);
                      }}
                      className="rounded-[14px] shadow-blood-glow"
                    >
                      Confirmar Revocación
                    </BrutalistButton>
                  </div>
                ) : (
                  <BrutalistButton
                    variant="danger"
                    size="sm"
                    onClick={() => setConfirmRevokeGlobal(true)}
                    className="rounded-[14px] !bg-bloodNeon/15 hover:!bg-bloodNeon/25 !text-bloodNeon border-0"
                  >
                    <ShieldOff className="w-3.5 h-3.5" />
                    <span>Dejar de compartir con todos</span>
                  </BrutalistButton>
                )
              )}
            </div>

            {revokeFeedback && (
              <div className="px-3 py-2 rounded-[14px] bg-bloodNeon/10 border-0 text-bloodNeon text-[11px] font-mono font-bold animate-in fade-in shadow-sm">
                ✓ {revokeFeedback}
              </div>
            )}
          </div>

          {/* Sección de Eliminación de Álbum */}
          <div className="pt-4 border-0 flex items-center justify-between flex-wrap gap-2">
            <div>
              <span className="text-xs font-bold text-bloodNeon block">
                Zona de Peligro
              </span>
              <span className="text-[10px] text-glass-muted">
                Eliminar este álbum liberará tu cuota de la versión gratuita.
              </span>
            </div>

            {confirmDelete ? (
              <div className="flex items-center gap-2">
                <BrutalistButton
                  variant="glass"
                  size="sm"
                  onClick={() => setConfirmDelete(false)}
                  className="rounded-[14px]"
                >
                  Cancelar
                </BrutalistButton>
                <BrutalistButton
                  variant="danger"
                  size="sm"
                  onClick={handleDeleteAlbum}
                  className="rounded-[14px]"
                >
                  Confirmar Eliminación
                </BrutalistButton>
              </div>
            ) : (
              <BrutalistButton
                variant="danger"
                size="sm"
                onClick={() => setConfirmDelete(true)}
                aria-label="Eliminar este álbum"
                className="rounded-[14px] !bg-bloodNeon/15 hover:!bg-bloodNeon/25 !text-bloodNeon border-0"
              >
                <Trash2 className="w-3.5 h-3.5 text-bloodNeon" />
                <span>Eliminar Álbum</span>
              </BrutalistButton>
            )}
          </div>
        </div>
      </BrutalistModal>

      {/* Lightbox Cinema de Vista en Detalle de Fotos/Videos para el Propietario (z-[100] Cinema Isolated) */}
      {activePhoto && (
        <div
          data-cinema-surface="true"
          data-testid="album-lightbox-viewer"
          onClick={() => setActivePhoto(null)}
          className="fixed inset-0 z-[100] bg-[#040406]/95 backdrop-blur-2xl flex flex-col items-center justify-center p-2 sm:p-4 select-none animate-in fade-in overflow-hidden overscroll-none"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg liquid-glass-sheet rounded-3xl border-0 p-4 sm:p-5 my-auto flex flex-col relative overflow-hidden max-h-[88dvh] sm:max-h-[92dvh] shrink-0"
            style={{
              maxHeight: "min(92dvh, calc(100dvh - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px) - 1rem))",
            }}
          >
            {/* Header de Vista en Detalle */}
            <div className="flex items-center justify-between mb-3 pb-2.5 border-0 flex-shrink-0">
              <div className="flex items-center gap-2">
                {isPrivate ? (
                  <div className="flex items-center gap-1.5 text-bloodNeon font-bold">
                    <Lock className="w-4 h-4" />
                    <span className="text-xs font-mono uppercase tracking-wider">
                      {pickLang(language, "ÁLBUM CON LLAVE 🔑", "KEY-LOCKED ALBUM", "ÁLBUM COM CHAVE 🔑")} // {album.title}
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5 text-electricViolet-glow font-bold">
                    <Globe className="w-4 h-4" />
                    <span className="text-xs font-mono uppercase tracking-wider">
                      {pickLang(language, "ÁLBUM PÚBLICO", "PUBLIC ALBUM", "ÁLBUM PÚBLICO")} // {album.title}
                    </span>
                  </div>
                )}
                <span className="px-2 py-0.5 rounded-full bg-white/10 text-[9px] font-mono text-neutral-300 border-0 shadow-sm">
                  ACCESO PROPIETARIO
                </span>
              </div>
              <BrutalistButton
                variant="ghost"
                size="compact-icon"
                onClick={() => setActivePhoto(null)}
                aria-label="Cerrar visor"
                className="!w-9 !h-9 rounded-full text-neutral-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </BrutalistButton>
            </div>

            {/* Contenedor Multimedia */}
            <div
              className="relative aspect-[4/5] rounded-[20px] overflow-hidden mb-3 bg-black flex items-center justify-center select-none flex-1 min-h-0 border-0 shadow-inner"
              onContextMenu={(e) => e.preventDefault()}
            >
              {activePhoto.mediaType === "video" ? (
                <div className="relative w-full h-full flex items-center justify-center">
                  <video
                    src={activePhoto.url}
                    autoPlay
                    loop
                    playsInline
                    muted={isMuted}
                    className="w-full h-full object-contain pointer-events-auto"
                  />
                  <BrutalistButton
                    variant="secondary"
                    size="compact-icon"
                    onClick={() => setIsMuted(!isMuted)}
                    aria-label={isMuted ? "Activar audio" : "Silenciar audio"}
                    className="absolute bottom-3 right-3 !w-9 !h-9 rounded-full bg-black/70 backdrop-blur-md text-white border-0 z-10 shadow-sm"
                  >
                    {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </BrutalistButton>
                </div>
              ) : (
                <img
                  src={activePhoto.url}
                  alt={activePhoto.caption || "Foto de Álbum"}
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                  className="w-full h-full object-contain pointer-events-none select-none"
                  onContextMenu={(e) => e.preventDefault()}
                />
              )}

              {/* Trama Esteganográfica Sutil */}
              <SteganographicWatermark
                ownerCodename={myProfile.codename}
                variant="subtle"
                showBadge={false}
              />
            </div>

            {/* Footer con Metadatos y Acciones */}
            <div className="flex items-center justify-between text-xs flex-shrink-0 pt-2 border-0">
              <div className="flex items-center gap-2 truncate mr-2">
                <span className="text-neutral-200 font-medium truncate">
                  {activePhoto.caption || (activePhoto.mediaType === "video" ? "Clip de Video" : "Foto")}
                </span>
                <span className="text-[10px] text-neutral-500 font-mono">
                  {activePhoto.createdAt || "Hoy"}
                </span>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                {activePhoto.mediaType !== "video" && myProfile.avatarUrl !== activePhoto.url && (
                  <BrutalistButton
                    variant="primary"
                    size="compact"
                    onClick={() => {
                      setProfileCoverPhoto(activePhoto.url);
                    }}
                    className="!h-7 !px-2.5 rounded-[14px] text-[10px] font-sans font-medium transition-all shadow-violet-soft border-0"
                  >
                    <Star className="w-3 h-3" />
                    <span>Hacer Portada</span>
                  </BrutalistButton>
                )}
                <span className="text-[10px] text-neutral-400 font-mono">
                  Visualización Permanente
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );

  return modalContent;
};
