"use client";

import React, { useRef, useState } from "react";
import { useAuth, useSettings } from "@/context/VesselContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { uploadMediaFile, compressImage } from "@/lib/firebase/storageService";
import { pickLang } from "@/lib/i18n/translations";
import {
  X,
  Camera,
  Star,
  Check,
  Plus,
  UploadCloud,
  FolderLock,
  Sparkles,
  Image as ImageIcon,
} from "lucide-react";
import { BrutalistButton, BrutalistModal } from "@/components/ui";

interface CoverPhotoSelectorModalProps {
  onClose: () => void;
  onGoToAlbums: () => void;
}

export const CoverPhotoSelectorModal: React.FC<CoverPhotoSelectorModalProps> = ({
  onClose,
  onGoToAlbums,
}) => {
  const {
    myProfile,
    updateUserAvatar,
    currentUserUid,
  } = useAuth();
  const {
    userAlbums,
    setProfileCoverPhoto,
    createAlbum,
    addPhotoToAlbum,
    language,
    t,
  } = useSettings();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  // Obtener todas las fotos disponibles en los álbumes del usuario
  const albumPhotos = userAlbums
    .flatMap((a) => a.photos)
    .filter((p) => p.mediaType !== "video");

  const publicAlbum = userAlbums.find((a) => a.privacy === "public") || userAlbums[0];

  const handleSelectPhoto = (url: string) => {
    setProfileCoverPhoto(url);
    updateUserAvatar(url, false);
    setSuccessToast("¡Foto de portada actualizada!");
    audioEngine.playVaultUnlock();
    setTimeout(() => {
      setSuccessToast(null);
      onClose();
    }, 600);
  };

  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    setIsUploading(true);
    audioEngine.playPulse();

    try {
      const file = files[0];
      const targetAlbumId = publicAlbum?.id || "album-pub-01";

      // 1. Si no existe álbum público, crearlo automáticamente
      if (!publicAlbum) {
        createAlbum({
          title: "Galería Pública Principal",
          privacy: "public",
          description: "Fotos visibles para todos en el radar y la matriz.",
        });
      }

      // 2. Comprimir en WebP de alta definición (1080x1080 a 85% calidad)
      const { blob, dataUrl } = await compressImage(file, 1080, 1080, 0.85);
      const tempId = `media-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;

      // 3. Asignar inmediatamente la foto HD como avatar y portada
      updateUserAvatar(dataUrl, false);
      setProfileCoverPhoto(dataUrl);

      // 4. Agregar a la galería pública del usuario
      addPhotoToAlbum(targetAlbumId, {
        id: tempId,
        url: dataUrl,
        blurredUrl: dataUrl,
        caption: "Foto de Portada",
        mediaType: "photo",
      });

      // 5. Subida a Firebase Storage en segundo plano
      try {
        const uploadResult = await uploadMediaFile(
          currentUserUid,
          targetAlbumId,
          blob
        );
        if (uploadResult?.url) {
          updateUserAvatar(uploadResult.url, false);
          setProfileCoverPhoto(uploadResult.url);
        }
      } catch (cloudErr) {
        console.warn("Subida en nube con fallback local HD:", cloudErr);
      }

      setSuccessToast("¡Foto en alta definición asignada como portada!");
      audioEngine.playVaultUnlock();
      setTimeout(() => {
        setIsUploading(false);
        onClose();
      }, 700);
    } catch (err) {
      console.error("Error al procesar archivo:", err);
      setIsUploading(false);
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  return (
    <BrutalistModal
      isOpen={true}
      onClose={onClose}
      title="Foto Principal de Portada"
      subtitle="Esta es la foto que todos verán en tu tarjeta de la matriz y el radar"
      icon={<Camera className="w-5 h-5 text-electricViolet" />}
      maxWidth="2xl"
      className="border-0 shadow-card-elevation"
      testId="cover-photo-selector-modal"
      closeButtonAriaLabel="Cerrar selector de portada"
    >
      <div className="space-y-4 text-xs">
          {successToast && (
            <div className="p-3 bg-emerald-500/14 ring-1 ring-emerald-500/30 rounded-2xl flex items-center gap-2 text-emerald-300 text-xs font-bold animate-in fade-in">
              <Check className="w-4 h-4 text-emerald-400 stroke-[3]" />
              <span>{successToast}</span>
            </div>
          )}

          {/* Opciones 1-Tap: Sacar Foto Directa o Elegir del Carrete */}
          <div className="space-y-2">
            <input
              type="file"
              ref={fileInputRef}
              onChange={(e) => handleFileUpload(e.target.files)}
              accept="image/*"
              className="hidden"
            />
            <input
              type="file"
              ref={cameraInputRef}
              onChange={(e) => handleFileUpload(e.target.files)}
              accept="image/*"
              capture="user"
              className="hidden"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <BrutalistButton
                variant="primary"
                size="default"
                disabled={isUploading}
                onClick={() => cameraInputRef.current?.click()}
                className="w-full min-h-[52px] justify-start text-left px-3.5"
              >
                <div className="p-2 rounded-xl bg-white/20 text-white mr-2 flex-shrink-0">
                  <Camera className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className="block font-bold text-xs uppercase font-mono truncate">
                    {isUploading
                      ? pickLang(language, "Subiendo...", "Uploading...", "Enviando...")
                      : pickLang(language, "Sacar Foto Ya", "Take Photo Now", "Tirar Foto Agora")}
                  </span>
                  <span className="block text-[10px] opacity-80 font-normal truncate">
                    {pickLang(language, "1 toque con tu cámara", "1 tap with camera", "1 toque com sua câmera")}
                  </span>
                </div>
              </BrutalistButton>

              <BrutalistButton
                variant="glass"
                size="default"
                disabled={isUploading}
                onClick={() => fileInputRef.current?.click()}
                className="w-full min-h-[52px] justify-start text-left px-3.5"
              >
                <div className="p-2 rounded-xl bg-electricViolet/20 text-electricViolet-glow mr-2 flex-shrink-0">
                  {isUploading ? (
                    <Sparkles className="w-4 h-4 animate-spin" />
                  ) : (
                    <UploadCloud className="w-4 h-4" />
                  )}
                </div>
                <div className="min-w-0">
                  <span className="block font-bold text-xs uppercase font-mono truncate text-glass-primary">
                    {isUploading
                      ? pickLang(language, "Optimizando...", "Optimizing...", "Otimizando...")
                      : pickLang(language, "Elegir de Galería", "Choose from Gallery", "Escolher da Galeria")}
                  </span>
                  <span className="block text-[10px] text-glass-muted font-normal truncate">
                    {pickLang(language, "JPG, PNG o WebP en HD", "JPG, PNG or WebP in HD", "JPG, PNG ou WebP em HD")}
                  </span>
                </div>
              </BrutalistButton>
            </div>
          </div>

          {/* Sección 1: Fotos de tus Álbumes */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <FolderLock className="w-3.5 h-3.5 text-electricViolet-glow" />
                <span className="text-xs font-bold text-glass-primary uppercase font-mono tracking-wider">
                  {pickLang(
                    language,
                    `Fotos de tus Álbumes (${albumPhotos.length})`,
                    `Photos in Albums (${albumPhotos.length})`,
                    `Fotos dos seus Álbuns (${albumPhotos.length})`
                  )}
                </span>
              </div>
              <BrutalistButton
                variant="ghost"
                size="compact"
                onClick={() => {
                  onClose();
                  onGoToAlbums();
                }}
                className="text-[10px] text-electricViolet-glow font-bold"
              >
                {pickLang(language, "+ Ver Todos los Álbumes", "+ View All Albums", "+ Ver Todos os Álbuns")}
              </BrutalistButton>
            </div>

            {albumPhotos.length === 0 ? (
              <div className="p-4 satin-surface-card border-0 rounded-2xl text-center space-y-1">
                <ImageIcon className="w-6 h-6 text-glass-muted mx-auto" />
                <p className="text-[11px] text-glass-secondary">
                  {pickLang(
                    language,
                    "No tenés fotos en tus álbumes todavía.",
                    "No photos in your albums yet.",
                    "Você ainda não tem fotos nos seus álbuns."
                  )}
                </p>
                <p className="text-[10px] text-glass-muted">
                  {pickLang(
                    language,
                    "Sacate una foto o subí una desde tu galería con los botones de arriba.",
                    "Take a photo or upload from gallery with the buttons above.",
                    "Tire uma foto ou envie da galeria pelos botões acima."
                  )}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
                {albumPhotos.map((photo) => {
                  const isCurrent = myProfile.avatarUrl === photo.url;
                  return (
                    <BrutalistButton
                      key={photo.id}
                      type="button"
                      variant="ghost"
                      data-cinema-surface="true"
                      onClick={() => handleSelectPhoto(photo.url)}
                      aria-label={isCurrent ? "Foto de portada actual" : "Elegir foto de portada"}
                      className={`relative !aspect-[3/4] !h-auto !w-full !min-h-0 !p-0 !rounded-2xl overflow-hidden border-0 !bg-[#040406] group shadow-card-elevation ${
                        isCurrent
                          ? "ring-2 ring-electricViolet shadow-violet-soft scale-102"
                          : "opacity-85 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={photo.url}
                        alt="foto de álbum"
                        className="w-full h-full object-cover"
                      />
                      {isCurrent ? (
                        <div className="absolute inset-x-0 bottom-0 bg-electricViolet text-white py-0.5 text-[8px] font-mono font-bold uppercase text-center flex items-center justify-center gap-0.5 shadow-violet-soft">
                          <Star className="w-2.5 h-2.5 fill-current" />
                          <span>Portada</span>
                        </div>
                      ) : (
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                          <span className="text-[9px] font-mono font-bold text-electricViolet-glow bg-black/80 px-1.5 py-0.5 rounded border-0 shadow-sm">
                            Elegir
                          </span>
                        </div>
                      )}
                    </BrutalistButton>
                  );
                })}
              </div>
            )}
          </div>
        </div>
    </BrutalistModal>
  );
};
