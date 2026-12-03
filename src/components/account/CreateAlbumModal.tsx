"use client";

import React, { useState, useRef } from "react";
import { useSettings, FREE_TIER_LIMITS } from "@/context/VesselContext";
import { AlbumPrivacy, MediaType } from "@/types/vessel";
import { compressImage } from "@/lib/firebase/storageService";
import { getLocalTodayIso } from "@/lib/calendar/dateLocale";
import { pickLang } from "@/lib/i18n/localize";
import {
  X,
  Globe,
  Lock,
  Plus,
  Trash2,
  AlertTriangle,
  UploadCloud,
  Play,
  Crown,
} from "lucide-react";
import {
  BrutalistButton,
  BrutalistInput,
  BrutalistModal,
  BrutalistTextarea,
  TacticalBadge,
  TacticalMorphingLock,
} from "@/components/ui";


interface CreateAlbumModalProps {
  onClose: () => void;
  defaultPrivacy?: AlbumPrivacy;
  embedded?: boolean;
}

interface MediaItemDraft {
  url: string;
  caption?: string;
  mediaType: MediaType;
  durationSeconds?: number;
  fileName?: string;
}

export const CreateAlbumModal: React.FC<CreateAlbumModalProps> = ({
  onClose,
  defaultPrivacy = "public",
  embedded = false,
}) => {
  const {
    userAlbums,
    userPlan,
    createAlbum,
    isUnlimited: settingsIsUnlimited,
    quotaSettings,
    openUnlimitedModal,
    language,
    t,
  } = useSettings();
  const isUnlimited = Boolean(
    settingsIsUnlimited ?? (userPlan === "unlimited" || userPlan === "pro")
  );
  const maxPublicAlbums =
    quotaSettings?.maxPublicAlbumsFree ?? FREE_TIER_LIMITS.maxPublicAlbums;
  const maxPrivateAlbums =
    quotaSettings?.maxPrivateAlbumsFree ?? FREE_TIER_LIMITS.maxPrivateAlbums;

  const [privacy, setPrivacy] = useState<AlbumPrivacy>(defaultPrivacy);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedMedia, setSelectedMedia] = useState<MediaItemDraft[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessingFiles, setIsProcessingFiles] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const publicCount = userAlbums.filter((a) => a.privacy === "public").length;
  const privateCount = userAlbums.filter((a) => a.privacy === "private").length;

  const isPublicLimitReached =
    !isUnlimited && publicCount >= maxPublicAlbums;
  const isPrivateLimitReached =
    !isUnlimited && privateCount >= maxPrivateAlbums;

  const isCurrentSelectionBlocked =
    (privacy === "public" && isPublicLimitReached) ||
    (privacy === "private" && isPrivateLimitReached);

  const processFiles = async (files: FileList | File[]) => {
    setIsProcessingFiles(true);
    setErrorMessage(null);

    const newItems: MediaItemDraft[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const isVideo = file.type.startsWith("video/");
      const isImage = file.type.startsWith("image/");

      if (!isImage && !isVideo) {
        continue;
      }

      if (isVideo && !isUnlimited) {
        setErrorMessage(
          pickLang(
            language,
            "Los clips de video HD en álbumes son exclusivos de Vessel Unlimited.",
            "HD video clips in albums require Vessel Unlimited.",
            "Clipes de vídeo HD em álbuns exigem Vessel Unlimited."
          )
        );
        continue;
      }

      if (file.size > 50 * 1024 * 1024) {
        setErrorMessage(
          pickLang(
            language,
            `El archivo "${file.name}" supera el límite máximo de 50MB.`,
            `File "${file.name}" exceeds 50MB limit.`,
            `O arquivo "${file.name}" ultrapassa o limite máximo de 50MB.`
          )
        );
        continue;
      }

      try {
        let fileUrl = "";
        let durationSeconds: number | undefined = undefined;

        if (isImage) {
          try {
            const compressed = await compressImage(file);
            fileUrl = compressed.dataUrl;
          } catch {
            fileUrl = await readFileAsDataUrl(file);
          }
        } else if (isVideo) {
          fileUrl = URL.createObjectURL(file);
          try {
            durationSeconds = await getVideoDuration(fileUrl);
          } catch {
            durationSeconds = undefined;
          }
        }

        if (fileUrl) {
          newItems.push({
            url: fileUrl,
            mediaType: isVideo ? "video" : "photo",
            caption: "",
            durationSeconds,
            fileName: file.name,
          });
        }
      } catch (err) {
        console.error("Error processing file:", err);
      }
    }

    if (newItems.length > 0) {
      setSelectedMedia((prev) => [...prev, ...newItems]);
    }
    setIsProcessingFiles(false);
  };

  const readFileAsDataUrl = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const getVideoDuration = (url: string): Promise<number> => {
    return new Promise((resolve) => {
      const video = document.createElement("video");
      video.preload = "metadata";
      video.onloadedmetadata = () => {
        resolve(Math.round(video.duration));
      };
      video.onerror = () => resolve(0);
      video.src = url;
    });
  };

  const handleRemoveMedia = (index: number) => {
    setSelectedMedia((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (isCurrentSelectionBlocked) {
      setErrorMessage(
        pickLang(
          language,
          "Alcanzaste el límite de álbumes para tu plan actual.",
          "You have reached the album limit for your current plan.",
          "Você atingiu o limite de álbuns do seu plano atual."
        )
      );
      return;
    }

    const finalTitle = title.trim();
    if (!finalTitle) {
      setErrorMessage(
        pickLang(
          language,
          "Por favor ingresá un nombre para el álbum.",
          "Please enter a name for the album.",
          "Digite um nome para o álbum."
        )
      );
      return;
    }

    const coverUrl = selectedMedia.length > 0 ? selectedMedia[0].url : "";

    createAlbum({
      title: finalTitle,
      description: description.trim() || undefined,
      privacy,
      coverUrl,
      photos: selectedMedia.map((item, idx) => ({
        id: `photo-${Date.now()}-${idx}`,
        url: item.url,
        caption: item.caption,
        isLocked: privacy === "private",
        mediaType: item.mediaType,
        durationSeconds: item.durationSeconds,
        createdAt: getLocalTodayIso(),
      })),
    });

    onClose();
  };

  return (
    <BrutalistModal
      isOpen={true}
      onClose={onClose}
      embedded={embedded}
      title={
        t?.account?.createAlbumModalTitle ||
        pickLang(
          language,
          "Crear Nuevo Álbum",
          "Create New Album",
          "Criar Novo Álbum"
        )
      }
      subtitle={pickLang(
        language,
        "Fotos y videos desde tu galería o cámara",
        "Photos and videos from your gallery",
        "Fotos e vídeos da sua galeria ou câmera"
      )}
      icon={<UploadCloud className="w-5 h-5 text-electricViolet-glow" />}
      maxWidth="xl"
      testId="create-album-modal"
      closeButtonAriaLabel={pickLang(
        language,
        "Cerrar modal",
        "Close modal",
        "Fechar modal"
      )}
      noBodyPadding={true}
    >
      <form onSubmit={handleSubmit} className="p-4 space-y-4 text-xs font-sans">
          {/* Mensaje de Error */}
          {errorMessage && (
            <div className="bg-bloodNeon/12 ring-1 ring-inset ring-bloodNeon/35 p-3 rounded-2xl flex items-center justify-between gap-2 text-[var(--vessel-crimson-ink)] text-xs animate-fade-in">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5 text-bloodNeon" />
                <span>{errorMessage}</span>
              </div>
              {!isUnlimited && (
                <BrutalistButton
                  type="button"
                  variant="amber"
                  size="xs"
                  onClick={() => openUnlimitedModal()}
                >
                  {pickLang(language, "Unlimited", "Unlimited", "Unlimited")}
                </BrutalistButton>
              )}
            </div>
          )}

          {/* Banner de Límite Superado */}
          {isCurrentSelectionBlocked && (
            <div className="satin-surface-card ring-1 ring-inset ring-electricViolet/30 p-3.5 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-card-elevation">
              <div>
                <div className="flex items-center gap-1.5 text-[var(--vessel-accent-ink)] font-bold text-xs uppercase tracking-wider">
                  <Crown className="w-4 h-4 text-electricViolet" />
                  <span>{pickLang(language, "Cuota Gratuita Alcanzada", "Free Quota Reached", "Limite Gratuito Atingido")}</span>
                </div>
                <p className="text-[11px] text-glass-secondary mt-0.5">
                  {pickLang(
                    language,
                    "Activá VESSEL UNLIMITED para álbumes públicos y privados ilimitados.",
                    "Upgrade to VESSEL UNLIMITED for unlimited public and private albums.",
                    "Ative o VESSEL UNLIMITED para ter álbuns públicos e privados ilimitados."
                  )}
                </p>
              </div>
              <BrutalistButton
                type="button"
                variant="primary"
                size="sm"
                onClick={() => openUnlimitedModal()}
              >
                <Crown className="w-3.5 h-3.5 mr-1" />
                <span>{pickLang(language, "Activar Unlimited", "Activate Unlimited", "Ativar Unlimited")}</span>
              </BrutalistButton>
            </div>
          )}

          {/* 1. Selector de Privacidad */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-glass-primary uppercase tracking-wider block">
              {pickLang(language, "Tipo de Álbum", "Album Type", "Tipo de Álbum")}
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {/* Opción Pública */}
              <BrutalistButton
                type="button"
                variant="ghost"
                onClick={() => {
                  setPrivacy("public");
                  setErrorMessage(null);
                }}
                aria-pressed={privacy === "public"}
                className={`!min-h-[44px] !p-3 !rounded-2xl border-0 !text-left transition-all relative !flex !flex-col !items-stretch !justify-between ${
                  privacy === "public"
                    ? "!bg-emerald-600 hover:!bg-emerald-500 text-white shadow-[0_8px_22px_-6px_rgba(16,185,129,0.48)] ring-1 ring-inset ring-white/20 font-bold"
                    : "satin-well-input text-glass-secondary hover:text-glass-primary shadow-sm"
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div
                    className={`p-1.5 rounded-lg ${
                      privacy === "public"
                        ? "bg-white/20 text-white"
                        : "bg-emerald-500/14 text-[var(--vessel-sage-ink)]"
                    }`}
                  >
                    <Globe className="w-4 h-4" />
                  </div>
                  <TacticalBadge
                    variant={privacy === "public" ? "neutral" : "emerald"}
                    size="sm"
                    className={
                      privacy === "public"
                        ? "!bg-white/20 !text-white !ring-white/30"
                        : undefined
                    }
                  >
                    {isUnlimited
                      ? pickLang(language, "Ilimitado", "Unlimited", "Ilimitado")
                      : isPublicLimitReached
                      ? pickLang(language, `${publicCount}/${maxPublicAlbums} Límite`, `${publicCount}/${maxPublicAlbums} Limit`, `${publicCount}/${maxPublicAlbums} Limite`)
                      : `${publicCount}/${maxPublicAlbums}`}
                  </TacticalBadge>
                </div>
                <div>
                  <div className={`font-bold text-xs ${privacy === "public" ? "text-white" : "text-glass-primary"}`}>
                    {pickLang(language, "Álbum Público", "Public Album", "Álbum Público")}
                  </div>
                  <div className={`text-[10px] mt-0.5 leading-tight ${privacy === "public" ? "text-white/90" : "text-glass-muted"}`}>
                    {pickLang(
                      language,
                      "Visible en tu ficha para quienes te vean en la matrix.",
                      "Visible on your card for all matches.",
                      "Visível no seu perfil para quem vê você no radar."
                    )}
                  </div>
                </div>
              </BrutalistButton>

              {/* Opción Privada */}
              <BrutalistButton
                type="button"
                variant={privacy === "private" ? "danger" : "ghost"}
                onClick={() => {
                  setPrivacy("private");
                  setErrorMessage(null);
                }}
                aria-pressed={privacy === "private"}
                className={`!min-h-[44px] !p-3 !rounded-2xl border-0 !text-left transition-all relative !flex !flex-col !items-stretch !justify-between ${
                  privacy === "private"
                    ? "!bg-bloodNeon text-white shadow-blood-glow font-bold"
                    : "satin-well-input text-glass-secondary hover:text-glass-primary shadow-sm"
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div
                    className={`p-1.5 rounded-lg flex items-center justify-center ${
                      privacy === "private"
                        ? "bg-white/20 text-white"
                        : "bg-glass-hover text-glass-secondary"
                    }`}
                  >
                    <TacticalMorphingLock
                      isLocked={privacy === "private"}
                      size="sm"
                      variant="blood"
                      soundEffect={true}
                    />

                  </div>

                  <TacticalBadge
                    variant="neutral"
                    size="sm"
                    className={
                      privacy === "private"
                        ? "!bg-white/20 !text-white !ring-white/30"
                        : undefined
                    }
                  >
                    {isUnlimited
                      ? pickLang(language, "Ilimitado", "Unlimited", "Ilimitado")
                      : isPrivateLimitReached
                      ? pickLang(language, `${privateCount}/${maxPrivateAlbums} Límite`, `${privateCount}/${maxPrivateAlbums} Limit`, `${privateCount}/${maxPrivateAlbums} Limite`)
                      : `${privateCount}/${maxPrivateAlbums}`}
                  </TacticalBadge>
                </div>
                <div>
                  <div className={`font-bold text-xs ${privacy === "private" ? "text-white" : "text-glass-primary"}`}>
                    {pickLang(language, "Álbum Privado", "Private Album", "Álbum Privado")}
                  </div>
                  <div className={`text-[10px] mt-0.5 leading-tight ${privacy === "private" ? "text-white/90" : "text-glass-muted"}`}>
                    {pickLang(
                      language,
                      "Protegido. Solo visible si das llave en un chat.",
                      "Protected. Only visible if you grant a key.",
                      "Protegido. Só aparece se você liberar a chave no chat."
                    )}
                  </div>
                </div>
              </BrutalistButton>
            </div>
          </div>

          {/* 2. Título del Álbum */}
          <BrutalistInput
            label={pickLang(language, "Nombre del Álbum", "Album Name", "Nome do Álbum")}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={
              privacy === "public"
                ? pickLang(language, "Ej: Salida de noche, Palermo...", "e.g., Night out...", "Ex: Rolê à noite, Pinheiros...")
                : pickLang(language, "Ej: Fotos íntimas, arnés...", "e.g., Intimate, gear...", "Ex: Fotos íntimas, harness...")
            }
          />

          {/* 3. Descripción */}
          <BrutalistTextarea
            label={pickLang(language, "Descripción (Opcional)", "Description (Optional)", "Descrição (Opcional)")}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={pickLang(
              language,
              "Agregá detalles o requisitos de acceso...",
              "Add details or access context...",
              "Adicione detalhes ou contexto de acesso..."
            )}
            rows={2}
          />

          {/* 4. Carga de Archivos */}
          <div className="space-y-2.5 pt-2 border-0">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-glass-primary uppercase tracking-wider flex items-center gap-1.5">
                <UploadCloud className="w-4 h-4 text-[var(--vessel-accent-ink)]" />
                <span>{pickLang(language, "Fotos o Videos", "Photos or Videos", "Fotos ou Vídeos")}</span>
              </label>
              <span className="text-[10px] text-glass-muted tabular-nums">
                {selectedMedia.length} {pickLang(language, "archivos listos", "ready", "arquivos prontos")}
              </span>
            </div>

            <input
              type="file"
              ref={fileInputRef}
              onChange={(e) => e.target.files && processFiles(e.target.files)}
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
                  processFiles(e.dataTransfer.files);
                }
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`p-5 rounded-2xl border-0 transition-all cursor-pointer flex flex-col items-center justify-center text-center gap-2 shadow-sm ${
                isDragging
                  ? "bg-electricViolet/20 shadow-violet-soft"
                  : "bg-electricViolet/10 hover:bg-electricViolet/15"
              }`}
            >
              <UploadCloud className="w-8 h-8 text-[var(--vessel-accent-ink)]" />
              <span className="text-xs font-bold text-glass-primary">
                {pickLang(
                  language,
                  "Tocá para elegir fotos o videos de tu galería",
                  "Tap to select photos or videos",
                  "Toque para escolher fotos ou vídeos da galeria"
                )}
              </span>
              <span className="text-[10px] text-glass-muted">
                {pickLang(
                  language,
                  "Compresión optimizada en tu dispositivo",
                  "Optimized compression",
                  "Compressão otimizada no seu aparelho"
                )}
              </span>

              {isProcessingFiles && (
                <div className="text-xs text-[var(--vessel-accent-ink)] font-bold animate-pulse mt-1">
                  {pickLang(language, "Optimizando archivos...", "Optimizing files...", "Otimizando arquivos...")}
                </div>
              )}
            </div>
          </div>

          {/* Previsualización de Medios */}
          {selectedMedia.length > 0 && (
            <div className="space-y-2 pt-2 border-0">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-glass-secondary uppercase font-bold tracking-wider">
                  {pickLang(
                    language,
                    `Contenido (${selectedMedia.length}):`,
                    `Content (${selectedMedia.length}):`,
                    `Conteúdo (${selectedMedia.length}):`
                  )}
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {selectedMedia.map((item, index) => (
                  <div
                    key={index}
                    data-cinema-surface="true"
                    className="relative aspect-square rounded-xl overflow-hidden border-0 group bg-[#040406] shadow-card-elevation"
                  >
                    {item.mediaType === "video" ? (
                      <div className="w-full h-full relative bg-neutral-900 flex items-center justify-center">
                        <video
                          src={item.url}
                          muted
                          loop
                          playsInline
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                          <div className="p-1 rounded-full bg-bloodNeon/80 text-white">
                            <Play className="w-3 h-3 fill-current" />
                          </div>
                        </div>
                      </div>
                    ) : (
                      <img
                        src={item.url}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                    )}

                    <BrutalistButton
                      type="button"
                      variant="ghost"
                      size="compact-icon"
                      onClick={() => handleRemoveMedia(index)}
                      aria-label="Eliminar archivo"
                      className="!absolute inset-0 !w-full !h-full !rounded-none !bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center !text-red-400 transition-opacity border-0"
                    >
                      <Trash2 className="w-5 h-5" />
                    </BrutalistButton>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Botones de Acción */}
          <div className="pt-3 border-0 flex items-center gap-2.5">
            <BrutalistButton
              variant="secondary"
              onClick={onClose}
              className="flex-1"
            >
              {pickLang(language, "Cancelar", "Cancel", "Cancelar")}
            </BrutalistButton>
            <BrutalistButton
              variant="primary"
              type="submit"
              disabled={isCurrentSelectionBlocked}
              className="flex-1 shadow-violet-soft font-bold"
            >
              <Plus className="w-4 h-4 mr-1 stroke-[3]" />
              <span>
                {pickLang(
                  language,
                  `Guardar Álbum (${selectedMedia.length})`,
                  `Save Album (${selectedMedia.length})`,
                  `Salvar Álbum (${selectedMedia.length})`
                )}
              </span>
            </BrutalistButton>
          </div>
        </form>
    </BrutalistModal>
  );
};
