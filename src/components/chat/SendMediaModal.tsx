"use client";

import React, { useState, useRef, useMemo, useEffect } from "react";
import {
  Camera,
  UploadCloud,
  Image as ImageIcon,
  Flame,
  CheckCircle2,
  FolderLock,
  Sparkles,
  Trash2,
  Check,
  MessageSquare,
  History,
} from "lucide-react";
import { useSettings, useChat } from "@/context/VesselContext";
import { ChatMediaAttachment, ChatMediaMode, UserAlbum } from "@/types/vessel";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { pickLang } from "@/lib/i18n/localize";
import { BrutalistModal, BrutalistButton, BrutalistInput } from "@/components/ui";

interface SendMediaModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetProfileId: string;
  targetCodename: string;
  defaultEphemeral?: boolean;
  onSent?: () => void;
}

// Fallback preset samples if no photos have been shared yet
const SAMPLE_PHOTOS = [
  {
    id: "sample-1",
    url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=1000&auto=format&fit=crop&q=80",
    badge: "ESTUDIO",
    label: "Retrato Estudio - Contraste",
    mediaType: "photo" as const,
  },
  {
    id: "sample-2",
    url: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=1000&auto=format&fit=crop&q=80",
    badge: "SILUETA",
    label: "Torso y Sombra - Silueta",
    mediaType: "photo" as const,
  },
  {
    id: "sample-3",
    url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1000&auto=format&fit=crop&q=80",
    badge: "RAW",
    label: "Perfil Brutalista - Ámbar",
    mediaType: "photo" as const,
  },
];

export const SendMediaModal: React.FC<SendMediaModalProps> = ({
  isOpen,
  onClose,
  targetProfileId,
  targetCodename,
  defaultEphemeral = false,
  onSent,
}) => {
  const { t, language, userAlbums, registerAlbumSharedWith, isUnlimited, openUnlimitedModal } = useSettings();
  const { sendMediaChatMessage, chatMessages } = useChat();

  const [activeTab, setActiveTab] = useState<"albums" | "device">("albums");
  const [selectedFileUrl, setSelectedFileUrl] = useState<string>("");
  const [selectedMediaType, setSelectedMediaType] = useState<"photo" | "video">("photo");
  const [selectedSampleId, setSelectedSampleId] = useState<string | null>(null);
  const [caption, setCaption] = useState<string>("");
  const [mediaMode, setMediaMode] = useState<ChatMediaMode>(
    defaultEphemeral ? "view_once" : "permanent"
  );
  const [vaultDurationHours, setVaultDurationHours] = useState<number | null>(null);
  const [videoGateError, setVideoGateError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setMediaMode(defaultEphemeral ? "view_once" : "permanent");
      setVaultDurationHours(null);
      setVideoGateError(null);
    }
  }, [isOpen, defaultEphemeral]);

  // Album selection state
  const [selectedAlbum, setSelectedAlbum] = useState<UserAlbum | null>(null);
  const [selectedAlbumPhotos, setSelectedAlbumPhotos] = useState<string[]>([]);
  const [sendWholeAlbum, setSendWholeAlbum] = useState<boolean>(true);

  // Calcular las últimas fotos compartidas en los mensajes (o álbumes / presets si no hay suficientes)
  const recentSharedPhotos = useMemo(() => {
    const list: {
      id: string;
      url: string;
      badge: string;
      label: string;
      mediaType: "photo" | "video";
    }[] = [];
    const seenUrls = new Set<string>();

    // 1. Fotos enviadas por el usuario en cualquier chat
    if (chatMessages) {
      Object.values(chatMessages).forEach((thread) => {
        thread.forEach((msg) => {
          if (
            msg.senderId === "me" &&
            msg.mediaAttachment?.url &&
            !msg.isBurned &&
            msg.mediaAttachment.mediaType === "photo"
          ) {
            if (!seenUrls.has(msg.mediaAttachment.url)) {
              seenUrls.add(msg.mediaAttachment.url);
              list.push({
                id: msg.id,
                url: msg.mediaAttachment.url,
                badge: "ENVIADA",
                label: msg.mediaAttachment.caption || "Foto compartida en chat",
                mediaType: "photo",
              });
            }
          }
        });
      });
    }

    // 2. Fotos de álbumes del usuario
    userAlbums.forEach((album) => {
      album.photos.forEach((photo) => {
        if (!seenUrls.has(photo.url) && list.length < 3) {
          seenUrls.add(photo.url);
          list.push({
            id: photo.id,
            url: photo.url,
            badge: album.privacy === "private" ? "BÓVEDA" : "ÁLBUM",
            label: album.title,
            mediaType: "photo",
          });
        }
      });
    });

    // 3. Relleno con muestras de estudio si hay menos de 3
    SAMPLE_PHOTOS.forEach((sample) => {
      if (!seenUrls.has(sample.url) && list.length < 3) {
        seenUrls.add(sample.url);
        list.push(sample);
      }
    });

    return list.slice(0, 3);
  }, [chatMessages, userAlbums]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isVideo = file.type.startsWith("video/");
    if (isVideo && !isUnlimited) {
      setVideoGateError(
        pickLang(
          language,
          "Los clips de video HD en chat son exclusivos de Vessel Unlimited.",
          "HD video clips in chat require Vessel Unlimited.",
          "Clipes de vídeo HD no chat exigem Vessel Unlimited."
        )
      );
      if (fileInputRef.current) fileInputRef.current.value = "";
      audioEngine.playError();
      return;
    }

    setVideoGateError(null);
    setSelectedMediaType(isVideo ? "video" : "photo");
    setSelectedSampleId(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setSelectedFileUrl(event.target.result as string);
        audioEngine.playPulse();
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSelectSample = (sample: {
    id: string;
    url: string;
    mediaType: "photo" | "video";
  }) => {
    setSelectedFileUrl(sample.url);
    setSelectedMediaType(sample.mediaType);
    setSelectedSampleId(sample.id);
    audioEngine.playPulse();
  };

  const handleClearSelectedMedia = () => {
    setSelectedFileUrl("");
    setSelectedSampleId(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    audioEngine.playError();
  };

  const handleSend = () => {
    if (activeTab === "device") {
      if (!selectedFileUrl) return;

      const attachment: ChatMediaAttachment = {
        url: selectedFileUrl,
        mediaType: selectedMediaType,
        caption: caption.trim() || undefined,
        mode: mediaMode,
        isViewed: false,
        isBurned: false,
      };

      sendMediaChatMessage(targetProfileId, attachment, caption.trim());
      audioEngine.playSuccess();
      onSent?.();
      onClose();
      resetForm();
    } else {
      // Send from albums
      if (!selectedAlbum) return;

      if (sendWholeAlbum) {
        const albumAccessExpiresAt =
          isUnlimited && vaultDurationHours && vaultDurationHours > 0
            ? new Date(Date.now() + vaultDurationHours * 60 * 60 * 1000).toISOString()
            : null;
        const attachment: ChatMediaAttachment = {
          url: selectedAlbum.coverUrl || selectedAlbum.photos[0]?.url || "",
          mediaType: "photo",
          caption: caption.trim() || undefined,
          mode: mediaMode,
          sharedAlbumId: selectedAlbum.id,
          albumTitle: selectedAlbum.title,
          albumPhotoCount: selectedAlbum.photos.length,
          albumPrivacy: selectedAlbum.privacy,
          albumPhotosPreview: selectedAlbum.photos.slice(0, 4).map((p) => p.url),
          albumAccessExpiresAt,
        };

        sendMediaChatMessage(targetProfileId, attachment, caption.trim());
        registerAlbumSharedWith(selectedAlbum.id, targetProfileId, vaultDurationHours);
        audioEngine.playSuccess();
        onSent?.();
        onClose();
        resetForm();
      } else if (selectedAlbumPhotos.length > 0) {
        // Send selected photos individually
        const cleanCaption = caption.trim();
        selectedAlbumPhotos.forEach((photoUrl) => {
          const attachment: ChatMediaAttachment = {
            url: photoUrl,
            mediaType: "photo",
            caption: cleanCaption || undefined,
            mode: mediaMode,
            isViewed: false,
            isBurned: false,
          };
          sendMediaChatMessage(targetProfileId, attachment, cleanCaption);
        });
        audioEngine.playSuccess();
        onSent?.();
        onClose();
        resetForm();
      }
    }
  };

  const resetForm = () => {
    setActiveTab("albums");
    setSelectedFileUrl("");
    setSelectedSampleId(null);
    setCaption("");
    setMediaMode("permanent");
    setSelectedAlbum(null);
    setSelectedAlbumPhotos([]);
    setSendWholeAlbum(true);
  };

  const isFormValid =
    (activeTab === "device" && !!selectedFileUrl) ||
    (activeTab === "albums" && !!selectedAlbum && (sendWholeAlbum || selectedAlbumPhotos.length > 0));

  return (
    <BrutalistModal
      isOpen={isOpen}
      onClose={onClose}
      title={t.chat.sendMediaTitle}
      subtitle={`${language === "en" ? "RECIPIENT:" : "DESTINATARIO:"} ${targetCodename}`}
      icon={<Camera className="w-5 h-5 text-electricViolet-glow" />}
      maxWidth="lg"
      testId="send-media-modal"
      closeButtonAriaLabel={language === "en" ? "Close modal" : "Cerrar modal"}
      noBodyPadding={true}
      footer={
        <div className="flex gap-3 w-full">
          <BrutalistButton
            variant="ghost"
            onClick={onClose}
            className="min-h-[44px]"
          >
            {language === "en" ? "Cancel" : "Cancelar"}
          </BrutalistButton>
          <BrutalistButton
            variant="primary"
            onClick={handleSend}
            disabled={!isFormValid}
            className="flex-1 min-h-[44px] flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>{t.chat.sendMediaButton}</span>
          </BrutalistButton>
        </div>
      }
    >
      <div className="flex flex-col">

        {/* CONMUTADOR SEGMENTADO DE PESTAÑAS (MIS ÁLBUMES PRIMERO PARA FLUJO RÁPIDO) */}
        <div className="p-2.5 bg-obsidian-deep/60">
          <div className="bg-obsidian-surface p-1 rounded-2xl flex gap-1.5 shadow-sm">
            <BrutalistButton
              type="button"
              variant={activeTab === "albums" ? "primary" : "ghost"}
              size="sm"
              data-testid="send-media-tab-albums"
              onClick={() => {
                setActiveTab("albums");
                audioEngine.playPulse();
              }}
              className={`flex-1 py-2.5 px-3 text-xs font-sans font-semibold rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer ${
                activeTab === "albums"
                  ? "bg-electricViolet text-white shadow-violet-soft"
                  : "text-glass-muted hover:text-glass-primary hover:bg-glass-hover"
              }`}
            >
              <FolderLock className="w-4 h-4" />
              <span>{t.chat.tabMyAlbums} ({userAlbums.length})</span>
            </BrutalistButton>
            <BrutalistButton
              type="button"
              variant={activeTab === "device" ? "primary" : "ghost"}
              size="sm"
              data-testid="send-media-tab-device"
              onClick={() => {
                setActiveTab("device");
                audioEngine.playPulse();
              }}
              className={`flex-1 py-2.5 px-3 text-xs font-sans font-semibold rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer ${
                activeTab === "device"
                  ? "bg-electricViolet text-white shadow-violet-soft"
                  : "text-glass-muted hover:text-glass-primary hover:bg-glass-hover"
              }`}
            >
              <UploadCloud className="w-4 h-4" />
              <span>{t.chat.tabDevice}</span>
            </BrutalistButton>
          </div>
        </div>

        {/* CUERPO MODAL CON SCROLL FLUIDO */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-5 flex-1 custom-scrollbar">
          {/* ============================================================ */}
          {/* TAB 1: SUBIDA DESDE DISPOSITIVO / CÁMARA */}
          {/* ============================================================ */}
          {activeTab === "device" && (
            <div className="space-y-4">
              {/* Dropzone / Preview de Archivo */}
              {!selectedFileUrl ? (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  role="button"
                  tabIndex={0}
                  className="rounded-2xl p-5 sm:p-6 flex flex-col items-center justify-center gap-3 cursor-pointer satin-well-input hover:bg-glass-hover transition-all group shadow-card-elevation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electricViolet"
                >
                  <div className="w-12 h-12 rounded-2xl bg-electricViolet/15 group-hover:bg-electricViolet/25 flex items-center justify-center text-[var(--vessel-accent-ink)] transition-all shadow-sm">
                    <UploadCloud className="w-6 h-6" />
                  </div>
                  <div className="text-center space-y-1">
                    <p className="text-xs font-sans font-bold text-glass-primary group-hover:text-[var(--vessel-accent-ink)] transition-colors">
                      {t.chat.uploadOrPick}
                    </p>
                    <p className="text-[10px] font-sans text-glass-muted">
                      {isUnlimited ? "PNG, JPG, WEBP, MP4 · Máx. 25 MB" : "PNG, JPG, WEBP · Video: Unlimited"}
                    </p>
                  </div>
                  <div className="mt-1 px-3 py-1.5 rounded-full bg-electricViolet/15 group-hover:bg-electricViolet/25 text-[10px] font-sans font-semibold text-[var(--vessel-accent-ink)] transition-colors flex items-center gap-1.5">
                    <Camera className="w-3.5 h-3.5" />
                    <span>Explorar / Cámara</span>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept={isUnlimited ? "image/*,video/*" : "image/*"}
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </div>
              ) : (
                /* Previsualización del archivo cargado */
                <div data-cinema-surface="true" className="relative rounded-2xl overflow-hidden bg-black group shadow-card-elevation">
                  {selectedMediaType === "video" ? (
                    <video
                      src={selectedFileUrl}
                      controls
                      className="w-full max-h-56 object-cover bg-black"
                    />
                  ) : (
                    <img
                      src={selectedFileUrl}
                      alt="Vista previa de archivo seleccionado"
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                      className="w-full max-h-56 object-cover bg-black"
                    />
                  )}
                  <BrutalistButton
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={handleClearSelectedMedia}
                    className="absolute top-2.5 right-2.5 p-2 rounded-xl bg-obsidian-deep/90 hover:bg-bloodNeon text-white border-0 transition-all shadow-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bloodNeon"
                    title="Eliminar archivo seleccionado"
                  >
                    <Trash2 className="w-4 h-4" />
                  </BrutalistButton>
                  <div className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-xl bg-obsidian-deep/90 border-0 text-[10px] font-mono font-bold text-white flex items-center gap-1.5 backdrop-blur-md">
                    {selectedMediaType === "video" ? "📹 VIDEO MP4" : "📷 FOTO HD"}
                  </div>
                </div>
              )}

              {videoGateError && (
                <div className="p-3 rounded-xl bg-amber-500/12 flex items-center justify-between gap-2 text-xs text-[var(--vessel-amber-ink)]">
                  <span>{videoGateError}</span>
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

              {/* Grid de Últimas Fotos Compartidas en Mensajes */}
              {!selectedFileUrl && (
                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-sans font-semibold text-glass-secondary flex items-center gap-1.5">
                      <History className="w-3.5 h-3.5 text-[var(--vessel-accent-ink)]" />
                      {t.chat.selectRecentPhotos}:
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2.5">
                    {recentSharedPhotos.map((photo) => {
                      const isSelected = selectedSampleId === photo.id;
                      return (
                        <BrutalistButton
                          key={photo.id}
                          type="button"
                          variant="ghost"
                          onClick={() => handleSelectSample(photo)}
                          className={`group relative rounded-2xl overflow-hidden aspect-[3/4] p-0 border-0 transition-all cursor-pointer text-left ${
                            isSelected
                              ? "ring-2 ring-electricViolet shadow-violet-soft scale-[1.02]"
                              : "hover:scale-[1.02] shadow-sm"
                          }`}
                        >
                          <img
                            src={photo.url}
                            alt={photo.label}
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div data-cinema-surface="true" className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/30 to-transparent flex flex-col justify-between p-2">
                            <span className="self-end px-1.5 py-0.5 rounded-lg bg-black/80 border-0 text-[8px] font-mono font-bold text-electricViolet-glow uppercase shadow-sm">
                              {photo.badge}
                            </span>
                            <span className="text-[9px] font-sans font-bold text-white line-clamp-2 leading-tight">
                              {photo.label.split(" - ")[0].trim()}
                            </span>
                          </div>
                        </BrutalistButton>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ============================================================ */}
          {/* TAB 2: MIS ÁLBUMES DE LA BÓVEDA & GALERÍA */}
          {/* ============================================================ */}
          {activeTab === "albums" && (
            <div className="space-y-4">
              {userAlbums.length === 0 ? (
                <div className="p-8 text-center rounded-2xl satin-surface-card space-y-2">
                  <FolderLock className="w-8 h-8 text-glass-muted mx-auto" />
                  <p className="text-xs font-sans font-bold text-glass-secondary">
                    {t.chat.noAlbumsAvailable}
                  </p>
                </div>
              ) : !selectedAlbum ? (
                <div className="space-y-2.5">
                  <span className="text-[10px] font-sans font-semibold text-glass-muted uppercase tracking-widest block">
                    {language === "en" ? "Select an album to share:" : "Seleccioná un álbum para compartir:"}
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {userAlbums.map((album) => {
                      const cover = album.coverUrl || album.photos[0]?.url || "";
                      const isPrivate = album.privacy === "private";

                      return (
                        <BrutalistButton
                          key={album.id}
                          type="button"
                          variant="ghost"
                          onClick={() => {
                            setSelectedAlbum(album);
                            setSelectedFileUrl(cover);
                            audioEngine.playPulse();
                          }}
                          className="flex gap-3 p-3 rounded-2xl border-0 satin-surface-card hover:bg-glass-hover transition-all text-left group cursor-pointer active:scale-[0.98] h-auto"
                        >
                          <div data-cinema-surface="true" className="w-16 h-16 rounded-xl overflow-hidden bg-[#040406] border-0 flex-shrink-0 relative">
                            {cover ? (
                              <img
                                src={cover}
                                alt={album.title}
                                loading="lazy"
                                decoding="async"
                                referrerPolicy="no-referrer"
                                onError={(e) => {
                                  e.currentTarget.style.display = "none";
                                }}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-neutral-500">
                                <ImageIcon className="w-6 h-6" />
                              </div>
                            )}
                            {isPrivate && (
                              <div className="absolute top-1 left-1 p-1 rounded-md bg-black/90 text-purple-400 border-0">
                                <FolderLock className="w-3 h-3" />
                              </div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0 flex flex-col justify-center">
                            <h4 className="text-xs font-sans font-bold text-glass-primary truncate group-hover:text-electricViolet-glow transition-colors">
                              {album.title}
                            </h4>
                            <div className="flex items-center gap-1.5 mt-1.5">
                              <span
                                className={`text-[9px] font-sans px-1.5 py-0.5 rounded font-bold border-0 ${
                                  isPrivate
                                    ? "bg-electricViolet/14 text-[var(--vessel-accent-ink)]"
                                    : "bg-electricViolet/14 text-[var(--vessel-accent-ink)]"
                                }`}
                              >
                                {isPrivate ? t.chat.privateVaultBadge : t.chat.publicAlbumBadge}
                              </span>
                              <span className="text-[10px] font-sans text-glass-muted">
                                {album.photos.length} {t.chat.photosCount}
                              </span>
                            </div>
                          </div>
                        </BrutalistButton>
                      );
                    })}
                  </div>
                </div>
              ) : (
                /* Configuración del Álbum Seleccionado */
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3.5 rounded-2xl satin-surface-card border-0">
                    <div className="flex items-center gap-3 min-w-0">
                      <div data-cinema-surface="true" className="w-12 h-12 rounded-xl overflow-hidden border-0 flex-shrink-0 bg-[#040406]">
                        <img
                          src={selectedAlbum.coverUrl || selectedAlbum.photos[0]?.url || ""}
                          alt={selectedAlbum.title}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-xs font-sans font-bold text-glass-primary truncate">
                          {selectedAlbum.title}
                        </h4>
                        <p className="text-[10px] font-sans text-glass-muted">
                          {selectedAlbum.photos.length} {t.chat.photosCount} •{" "}
                          {selectedAlbum.privacy === "private"
                            ? t.chat.privateVaultBadge
                            : t.chat.publicAlbumBadge}
                        </p>
                      </div>
                    </div>
                    <BrutalistButton
                      type="button"
                      variant="ghost"
                      size="xs"
                      onClick={() => {
                        setSelectedAlbum(null);
                        setSelectedFileUrl("");
                        setSelectedAlbumPhotos([]);
                      }}
                      className="px-2.5 py-1 rounded-lg text-[10px] font-sans font-bold uppercase text-electricViolet-glow bg-electricViolet/15 hover:bg-electricViolet/25 border-0 transition-colors cursor-pointer flex-shrink-0"
                    >
                      {language === "en" ? "Change" : "Cambiar"}
                    </BrutalistButton>
                  </div>

                  {/* Conmutador: Enviar Álbum Completo vs Seleccionar Fotos */}
                  <div className="grid grid-cols-2 gap-2">
                    <BrutalistButton
                      type="button"
                      variant={sendWholeAlbum ? "primary" : "ghost"}
                      size="sm"
                      onClick={() => {
                        setSendWholeAlbum(true);
                        audioEngine.playPulse();
                      }}
                      className={`py-2.5 px-3 rounded-xl text-xs font-sans font-semibold tracking-wide border-0 transition-all cursor-pointer ${
                        sendWholeAlbum
                          ? "bg-electricViolet text-white shadow-violet-soft"
                          : "satin-surface-card text-glass-muted hover:text-glass-primary"
                      }`}
                    >
                      {t.chat.sendAlbumTitle}
                    </BrutalistButton>
                    <BrutalistButton
                      type="button"
                      variant={!sendWholeAlbum ? "primary" : "ghost"}
                      size="sm"
                      onClick={() => {
                        setSendWholeAlbum(false);
                        audioEngine.playPulse();
                      }}
                      className={`py-2.5 px-3 rounded-xl text-xs font-sans font-semibold tracking-wide border-0 transition-all cursor-pointer ${
                        !sendWholeAlbum
                          ? "bg-electricViolet text-white shadow-violet-soft"
                          : "satin-surface-card text-glass-muted hover:text-glass-primary"
                      }`}
                    >
                      {t.chat.sendSelectedPhotos}
                    </BrutalistButton>
                  </div>

                  {/* Duración de llave temporal para Bóvedas Privadas */}
                  {sendWholeAlbum && selectedAlbum.privacy === "private" && (
                    <div className="space-y-1.5 pt-1">
                      <span className="text-[10px] font-sans font-semibold text-glass-muted uppercase tracking-wider block">
                        {pickLang(
                          language,
                          "Vencimiento de la llave privada:",
                          "Private vault key expiry:",
                          "Validade da chave privada:"
                        )}
                      </span>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { hours: null as number | null, label: pickLang(language, "Permanente", "Permanent", "Permanente"), pro: false },
                          { hours: 2, label: "2 horas", pro: true },
                          { hours: 24, label: "24 horas", pro: true },
                        ].map((opt) => {
                          const active = vaultDurationHours === opt.hours;
                          return (
                            <BrutalistButton
                              key={String(opt.hours)}
                              type="button"
                              variant={active ? "primary" : "ghost"}
                              size="sm"
                              onClick={() => {
                                if (opt.pro && !isUnlimited) {
                                  audioEngine.playSubBass(60);
                                  openUnlimitedModal();
                                  return;
                                }
                                setVaultDurationHours(opt.hours);
                                audioEngine.playPulse();
                              }}
                              className={`text-[11px] font-sans font-semibold ${
                                active ? "" : "satin-surface-card text-glass-secondary"
                              }`}
                            >
                              {opt.label}
                              {opt.pro && !isUnlimited ? " · Pro" : ""}
                            </BrutalistButton>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Cuadrícula de Selección Individual de Fotos */}
                  {!sendWholeAlbum && (
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center px-1">
                        <span className="text-[10px] font-sans text-glass-muted tabular-nums">
                          {selectedAlbumPhotos.length} de {selectedAlbum.photos.length} seleccionadas
                        </span>
                        {selectedAlbumPhotos.length > 0 && (
                          <BrutalistButton
                            type="button"
                            variant="ghost"
                            size="xs"
                            onClick={() => setSelectedAlbumPhotos([])}
                            className="text-[10px] font-sans text-glass-muted hover:text-glass-primary p-0 h-auto"
                          >
                            Deseleccionar todas
                          </BrutalistButton>
                        )}
                      </div>
                      <div className="grid grid-cols-4 gap-2 max-h-48 overflow-y-auto custom-scrollbar p-1">
                        {selectedAlbum.photos.map((photo) => {
                          const isSelected = selectedAlbumPhotos.includes(photo.url);

                          return (
                            <BrutalistButton
                              key={photo.id}
                              type="button"
                              variant="ghost"
                              onClick={() => {
                                setSelectedAlbumPhotos((prev) =>
                                  isSelected
                                    ? prev.filter((u) => u !== photo.url)
                                    : [...prev, photo.url]
                                );
                                audioEngine.playPulse();
                              }}
                              className={`relative rounded-xl overflow-hidden border-0 aspect-square p-0 transition-all cursor-pointer ${
                                isSelected
                                  ? "ring-2 ring-electricViolet shadow-violet-soft"
                                  : "opacity-70 hover:opacity-100 shadow-sm"
                              }`}
                            >
                              <img
                                src={photo.url}
                                alt="Foto de álbum"
                                loading="lazy"
                                decoding="async"
                                referrerPolicy="no-referrer"
                                onError={(e) => {
                                  e.currentTarget.style.display = "none";
                                }}
                                className="w-full h-full object-cover"
                              />
                              {isSelected && (
                                <div className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-electricViolet text-white flex items-center justify-center shadow-md">
                                  <Check className="w-3 h-3 stroke-[3]" />
                                </div>
                              )}
                            </BrutalistButton>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ============================================================ */}
          {/* MODO DE VISUALIZACIÓN (2 CAMINOS CLAROS)                     */}
          {/* ============================================================ */}
          <div className="space-y-2.5 pt-3">
            <span className="text-[10px] font-sans font-semibold text-glass-muted uppercase tracking-widest block">
              {pickLang(
                language,
                "Modo de visualización:",
                "Viewing mode:",
                "Modo de visualização:"
              )}
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              {/* 1. NORMAL */}
              <BrutalistButton
                type="button"
                variant="ghost"
                data-testid="send-media-mode-permanent"
                onClick={() => {
                  setMediaMode("permanent");
                  audioEngine.playPulse();
                }}
                className={`p-3 rounded-2xl border-0 flex flex-col items-center text-center gap-1.5 transition-all cursor-pointer select-none active:scale-[0.98] h-auto ${
                  mediaMode === "permanent"
                    ? "bg-emerald-500/15 ring-1 ring-emerald-500/60 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.15)]"
                    : "satin-surface-card text-glass-muted hover:text-glass-primary"
                }`}
              >
                <CheckCircle2
                  className={`w-4 h-4 ${mediaMode === "permanent" ? "text-emerald-400" : "text-glass-muted"}`}
                />
                <span className="text-xs font-sans font-bold">
                  {pickLang(language, "Normal", "Normal", "Normal")}
                </span>
                <span className="text-[10px] font-sans text-glass-muted leading-tight">
                  {pickLang(
                    language,
                    "Queda en el chat",
                    "Stays in the chat",
                    "Fica na conversa"
                  )}
                </span>
              </BrutalistButton>

              {/* 2. EFÍMERA · 1 SOLA VISTA */}
              <BrutalistButton
                type="button"
                variant="ghost"
                data-testid="send-media-mode-view-once"
                onClick={() => {
                  setMediaMode("view_once");
                  audioEngine.playPulse();
                }}
                className={`p-3 rounded-2xl border-0 flex flex-col items-center text-center gap-1.5 transition-all cursor-pointer select-none active:scale-[0.98] h-auto ${
                  mediaMode === "view_once"
                    ? "bg-bloodNeon/18 ring-1 ring-bloodNeon/60 text-bloodNeon shadow-[0_0_15px_rgba(230,25,55,0.2)]"
                    : "satin-surface-card text-glass-muted hover:text-glass-primary"
                }`}
              >
                <Flame
                  className={`w-4 h-4 ${mediaMode === "view_once" ? "text-bloodNeon animate-pulse" : "text-glass-muted"}`}
                />
                <span className="text-xs font-sans font-bold">
                  {pickLang(
                    language,
                    "Efímera · 1 sola vista",
                    "Ephemeral · View once",
                    "Efêmera · 1 visualização"
                  )}
                </span>
                <span className="text-[10px] font-sans text-glass-muted leading-tight">
                  {pickLang(
                    language,
                    "Se borra al cerrarla",
                    "Deletes right after closing",
                    "Apaga ao fechar"
                  )}
                </span>
              </BrutalistButton>
            </div>
          </div>

          {/* ============================================================ */}
          {/* EPÍGRAFE O MENSAJE ADJUNTO */}
          {/* ============================================================ */}
          <BrutalistInput
            label={language === "en" ? "Caption or note (optional):" : "Epígrafe o mensaje adjunto (opcional):"}
            type="text"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder={t.chat.captionPlaceholder}
            leftIcon={<MessageSquare className="w-4 h-4" />}
          />
        </div>
      </div>
    </BrutalistModal>
  );
};
