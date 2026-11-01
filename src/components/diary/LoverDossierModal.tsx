"use client";

import React, { useState, useMemo, useRef } from "react";
import {
  useDiary,
  useRadarMatrix,
  useAuth,
  useChat,
  useSettings,
} from "@/context/VesselContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { uploadAndEncryptVaultPhoto, VaultEncryptedImage } from "@/lib/security/encryptedPhotoService";
import {
  X,
  Star,
  Flame,
  Lock,
  Trash2,
  Plus,
  Zap,
  MessageCircle,
  Calendar,
  Sparkles,
  Camera,
  CheckCircle2,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { BrutalistModal, BrutalistTextarea, BrutalistButton } from "@/components/ui";

const INTIMATE_BADGES = [
  { id: "chem_nuclear", label: "🔥 Química Nuclear", desc: "Atracción animal fuera de serie" },
  { id: "oral_god", label: "👑 Gran Sexo Oral", desc: "Técnica y entrega excepcional" },
  { id: "hot_kisses", label: "⚡ Besos Inolvidables", desc: "Conexión perfecta" },
  { id: "punctual", label: "🎯 Puntualidad Exacta", desc: "Llegó en el horario acordado" },
  { id: "impeccable_place", label: "🛋️ Lugar Impecable", desc: "Espacio limpio, toallas y buena onda" },
  { id: "kink_master", label: "⛓️ Maestro de Fetiches", desc: "Dominio absoluto del juego acordado" },
  { id: "post_cuddle", label: "🫂 Sobremesa y Mimos", desc: "Charla, ducha y trato digno" },
];

interface LoverDossierModalProps {
  profileId?: string;
  onClose?: () => void;
  embedded?: boolean;
}

export const LoverDossierModal: React.FC<LoverDossierModalProps> = ({
  profileId: propProfileId,
  onClose: propOnClose,
  embedded = false,
}) => {
  const {
    isDossierModalOpen,
    closeLoverDossierModal,
    selectedDossierProfileId: contextProfileId,
    getProfileDossier,
    saveProfileDossier,
    archivePhotosToDossier,
    removePhotoFromDossier,
    unlockedVaults,
    openCreateDiaryModal,
    diaryEntries,
  } = useDiary();
  const selectedDossierProfileId = propProfileId || contextProfileId;
  const handleClose = propOnClose || closeLoverDossierModal;
  const { profiles, getProfileById } = useRadarMatrix();
  const { myProfile } = useAuth();
  const { chatMessages, setActiveChatProfileId } = useChat();
  const { userAlbums, language, t } = useSettings();

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Perfil vinculado (por ID directo o por alias normalizado si fue agendado como externo)
  const linkedProfile = useMemo(() => {
    if (!selectedDossierProfileId) return undefined;
    const direct = profiles.find((p) => p.id === selectedDossierProfileId) || getProfileById(selectedDossierProfileId);
    if (direct) return direct;
    const normalizedAlias = selectedDossierProfileId.replace(/^ext-/, "").toLowerCase();
    return profiles.find((p) => p.codename.toLowerCase() === normalizedAlias) || getProfileById(normalizedAlias);
  }, [profiles, selectedDossierProfileId, getProfileById]);

  // Encuentros históricos con esta persona
  const loverEncounters = useMemo(() => {
    if (!selectedDossierProfileId) return [];
    return diaryEntries.filter(
      (e) =>
        e.person.profileId === selectedDossierProfileId ||
        (linkedProfile && e.person.profileId === linkedProfile.id) ||
        (linkedProfile && e.person.codename.toLowerCase() === linkedProfile.codename.toLowerCase())
    );
  }, [diaryEntries, selectedDossierProfileId, linkedProfile]);

  // 1. Fotos enviadas en el Chat (tanto fotos comunes como álbumes enviados en la conversación)
  const availableChatPhotos = useMemo(() => {
    if (!selectedDossierProfileId) return [];
    const threadIds = Array.from(
      new Set([selectedDossierProfileId, linkedProfile?.id].filter(Boolean) as string[])
    );
    const items: { url: string; label: string }[] = [];
    const seen = new Set<string>();

    const addItem = (url: string | undefined, label: string) => {
      if (!url || seen.has(url)) return;
      seen.add(url);
      items.push({ url, label });
    };

    threadIds.forEach((tid) => {
      const msgs = chatMessages?.[tid] || [];
      msgs.forEach((m) => {
        if (m.isRevoked || m.mediaAttachment?.isRevoked) return;

        // Foto común enviada en el chat
        if (m.mediaUrl) {
          addItem(m.mediaUrl, "Chat");
        }
        if (m.mediaAttachment?.url && !m.mediaAttachment?.sharedAlbumId) {
          addItem(m.mediaAttachment.url, "Chat");
        }

        // Álbum público o privado enviado dentro del chat
        if (m.mediaAttachment?.albumPhotosPreview?.length) {
          const isPublicAlbum = m.mediaAttachment.albumPrivacy === "public";
          m.mediaAttachment.albumPhotosPreview.forEach((previewUrl) =>
            addItem(previewUrl, isPublicAlbum ? "Álbum Público Chat" : "Álbum en Chat")
          );
        } else if (m.mediaAttachment?.sharedAlbumId && m.mediaAttachment?.url) {
          addItem(m.mediaAttachment.url, "Álbum en Chat");
        }

        // Si se compartió un álbum propio o del contacto con ID referenciado
        if (m.mediaAttachment?.sharedAlbumId && userAlbums?.length) {
          const matchedAlbum = userAlbums.find((a) => a.id === m.mediaAttachment?.sharedAlbumId);
          matchedAlbum?.photos?.forEach((p) =>
            addItem(p.url, matchedAlbum.privacy === "public" ? "Álbum Público Chat" : "Álbum en Chat")
          );
        }
      });
    });

    return items;
  }, [chatMessages, selectedDossierProfileId, linkedProfile, userAlbums]);

  // 2. Fotos de Álbumes Públicos del Perfil (Galería pública, Avatar y Bóveda desbloqueada)
  const availablePublicAlbumPhotos = useMemo(() => {
    const items: { url: string; label: string }[] = [];
    const seen = new Set<string>(availableChatPhotos.map((c) => c.url));

    const addItem = (url: string | undefined, label: string) => {
      if (!url || seen.has(url)) return;
      seen.add(url);
      items.push({ url, label });
    };

    if (linkedProfile) {
      addItem(linkedProfile.avatarUrl, "Foto Perfil");
      (linkedProfile.galleryUrls || []).forEach((url, idx) =>
        addItem(url, `Álbum Público #${idx + 1}`)
      );

      // Si algún ítem del álbum del perfil está desbloqueado o accesible, incluirlo
      (linkedProfile.privateVault || []).forEach((v) => {
        if (v.isUnlocked || unlockedVaults?.[v.id] || unlockedVaults?.[linkedProfile.id]) {
          addItem(v.url, "Álbum Desbloqueado");
        }
      });
    }

    // Fotos adjuntas en citas previas con esta persona
    loverEncounters.forEach((enc) => {
      addItem(enc.person.avatarUrl, "Foto Cita");
      (enc.person.sharedPhotos || []).forEach((u) => addItem(u, "Foto Cita"));
      (enc.attachedPhotos || []).forEach((u) => addItem(u, "Foto Cita"));
    });

    return items;
  }, [linkedProfile, unlockedVaults, loverEncounters, availableChatPhotos]);

  // Dossier existente o inicial
  const dossier = useMemo(() => {
    if (!selectedDossierProfileId) return undefined;
    return getProfileDossier(selectedDossierProfileId);
  }, [getProfileDossier, selectedDossierProfileId]);

  // Estados locales de edición reactiva (Escala de Química 1 a 5 unificada)
  const normalizedInitChemistry = useMemo(() => {
    const raw = dossier?.chemistryLevel || 5;
    return raw > 5 ? Math.min(5, Math.max(1, Math.round(raw / 2))) : Math.min(5, Math.max(1, raw));
  }, [dossier?.chemistryLevel]);

  const [privateNotes, setPrivateNotes] = useState(dossier?.privateNotes || "");
  const [chemistryLevel, setChemistryLevel] = useState(normalizedInitChemistry);
  const [rating, setRating] = useState(dossier?.rating || 5);
  const [selectedBadges, setSelectedBadges] = useState<string[]>(dossier?.badges || ["🔥 Química Nuclear"]);
  const [revealedPhotoUrl, setRevealedPhotoUrl] = useState<string | null>(null);
  const [isAddingPhoto, setIsAddingPhoto] = useState<boolean>(
    () => (dossier?.sharedPhotos?.length || 0) === 0
  );
  const [isEncryptingPhoto, setIsEncryptingPhoto] = useState(false);
  const [photoToDelete, setPhotoToDelete] = useState<string | null>(null);

  if (!isDossierModalOpen || !selectedDossierProfileId) return null;

  const codename = linkedProfile?.codename || dossier?.customAlias || "Amante VESSEL";
  const avatarUrl =
    linkedProfile?.avatarUrl ||
    (dossier?.sharedPhotos && dossier.sharedPhotos[0]) ||
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&auto=format&fit=crop&q=80";

  const sharedPhotos = dossier?.sharedPhotos || [];

  // Guardar cambios al vuelo
  const persistChanges = (updates: Record<string, unknown>) => {
    if (!selectedDossierProfileId) return;
    saveProfileDossier(selectedDossierProfileId, updates);
  };

  const handleToggleBadge = (badgeLabel: string) => {
    audioEngine.playPulse();
    const exists = selectedBadges.includes(badgeLabel);
    const next = exists
      ? selectedBadges.filter((b) => b !== badgeLabel)
      : [...selectedBadges, badgeLabel];
    setSelectedBadges(next);
    persistChanges({ badges: next });
  };

  const handleChemistryChange = (val: number) => {
    const clamped = Math.min(5, Math.max(1, val));
    setChemistryLevel(clamped);
    audioEngine.playSubBass(55 + clamped * 4);
    persistChanges({ chemistryLevel: clamped });
  };

  const handleRatingChange = (val: number) => {
    setRating(val);
    audioEngine.playPulse();
    persistChanges({ rating: val });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedDossierProfileId) return;
    try {
      setIsEncryptingPhoto(true);
      const { encryptedPayload } = await uploadAndEncryptVaultPhoto(file, "local-sovereign-user");
      archivePhotosToDossier(selectedDossierProfileId, [encryptedPayload]);
      audioEngine.playSubBass(65);
      setIsAddingPhoto(false);
    } catch (err) {
      console.error("Error al cifrar y subir foto a la ficha:", err);
      audioEngine.playError();
    } finally {
      setIsEncryptingPhoto(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  if ((!isDossierModalOpen && !propProfileId) || !selectedDossierProfileId) return null;

  return (
    <BrutalistModal
      isOpen={propProfileId ? true : isDossierModalOpen}
      onClose={handleClose}
      embedded={embedded}
      title={codename}
      subtitle={`${loverEncounters.length} encuentros registrados · Química ${chemistryLevel}/5`}
      icon={
        <div className="relative flex-shrink-0">
          <VaultEncryptedImage
            src={avatarUrl}
            alt={codename}
            className="w-10 h-10 rounded-xl object-cover border-0 shadow-md"
          />
          <div className="absolute -bottom-1 -right-1 p-0.5 rounded bg-electricViolet text-white shadow-sm">
            <Flame className="w-2.5 h-2.5" />
          </div>
        </div>
      }
      maxWidth="2xl"
      testId="lover-dossier-modal"
      closeButtonAriaLabel="Cerrar Ficha del Amante"
    >
      <div className="space-y-6">
          {/* 1. BÓVEDA VISUAL DEL AMANTE (CIFRADA EN SERVIDOR AES-GCM 256) */}
          <div className="satin-surface-card border-0 rounded-3xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-xl bg-electricViolet/15 text-electricViolet border-0 shadow-sm">
                  <Lock className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-xs sm:text-sm font-bold font-mono text-glass-primary uppercase tracking-wider">
                      {t.diary?.loverVaultTitle || "Bóveda Visual del Amante"}
                    </h3>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-mintNeon/15 text-emerald-500 border-0 font-bold shadow-sm">
                      ☁️🔒 AES-256 SERVER
                    </span>
                  </div>
                  <p className="text-[10px] text-glass-muted">
                    {language === "es"
                      ? "Fotos cifradas en el servidor y protegidas (mantené presionado para ver)"
                      : "Server-encrypted photos protected with Hold to Reveal"}
                  </p>
                </div>
              </div>

              <BrutalistButton
                type="button"
                variant="glass"
                size="compact"
                onClick={() => {
                  audioEngine.playPulse();
                  setIsAddingPhoto(!isAddingPhoto);
                }}
                className="px-3 py-1.5 min-h-[44px] rounded-xl bg-electricViolet/15 hover:bg-electricViolet/25 text-electricViolet border-0 font-mono text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Agregar</span>
              </BrutalistButton>
            </div>

            {/* Panel para subir fotos cifradas al servidor o archivar desde el chat */}
            {isAddingPhoto && (
              <div className="p-3.5 rounded-2xl satin-well-input border-0 space-y-3 animate-fade-in">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-mono text-glass-secondary flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Cifrado extremo a extremo (AES-GCM 256 bits) en el servidor de VESSEL:</span>
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <BrutalistButton
                    type="button"
                    variant="glass-prominent"
                    size="compact"
                    disabled={isEncryptingPhoto}
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3.5 py-2 min-h-[44px] rounded-xl text-white font-mono text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all disabled:opacity-50"
                  >
                    {isEncryptingPhoto ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Cifrando y subiendo al servidor...</span>
                      </>
                    ) : (
                      <>
                        <Camera className="w-3.5 h-3.5" />
                        <span>Subir Foto Cifrada desde Dispositivo</span>
                      </>
                    )}
                  </BrutalistButton>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </div>

                {/* 1. Fotos enviadas en el Chat (comunes y álbumes compartidos en chat) */}
                {availableChatPhotos.length > 0 && (
                  <div className="space-y-2 pt-2.5 border-0">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-[11px] font-mono font-bold text-electricViolet flex items-center gap-1.5">
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>
                          {language === "es"
                            ? `Fotos y álbumes enviados en el chat (${availableChatPhotos.length}):`
                            : `Photos & albums sent in chat (${availableChatPhotos.length}):`}
                        </span>
                      </span>
                      <BrutalistButton
                        type="button"
                        variant="ghost"
                        size="xs"
                        onClick={() => {
                          const unsaved = availableChatPhotos
                            .map((item) => item.url)
                            .filter((u) => !sharedPhotos.includes(u));
                          if (unsaved.length > 0 && selectedDossierProfileId) {
                            archivePhotosToDossier(selectedDossierProfileId, unsaved);
                            audioEngine.playSubBass(65);
                          }
                        }}
                        className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-lg bg-electricViolet/15 hover:bg-electricViolet text-electricViolet hover:text-white border-0 transition-all cursor-pointer shadow-sm"
                      >
                        {language === "es" ? "+ Archivar todas del chat" : "+ Archive all chat photos"}
                      </BrutalistButton>
                    </div>
                    <div data-cinema-surface="true" className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                      {availableChatPhotos.map((item, i) => {
                        const alreadySaved = sharedPhotos.includes(item.url);
                        return (
                          <BrutalistButton
                            key={`chat-photo-${i}`}
                            type="button"
                            variant="ghost"
                            size="compact"
                            onClick={() => {
                              if (!selectedDossierProfileId) return;
                              if (alreadySaved) {
                                removePhotoFromDossier(selectedDossierProfileId, item.url);
                              } else {
                                archivePhotosToDossier(selectedDossierProfileId, [item.url]);
                              }
                              audioEngine.playPulse();
                            }}
                            className={`relative aspect-square rounded-2xl overflow-hidden border-0 cursor-pointer transition-all group shadow-sm p-0 ${
                              alreadySaved
                                ? "ring-2 ring-mintNeon shadow-[0_0_12px_rgba(16,185,129,0.3)]"
                                : "hover:scale-[1.02]"
                            }`}
                          >
                            <VaultEncryptedImage
                              src={item.url}
                              alt={item.label}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                            />
                            <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/80 text-[8px] font-mono font-bold text-white uppercase shadow-sm">
                              {item.label}
                            </span>
                            <div
                              className={`absolute bottom-1.5 right-1.5 px-2 py-0.5 rounded-lg text-[9px] font-mono font-bold flex items-center gap-1 shadow-sm ${
                                alreadySaved
                                  ? "bg-mintNeon text-obsidian-deep"
                                  : "bg-black/80 text-white border-0"
                              }`}
                            >
                              {alreadySaved ? (
                                <>
                                  <CheckCircle2 className="w-3 h-3" />
                                  <span>{language === "es" ? "En Bóveda" : "Saved"}</span>
                                </>
                              ) : (
                                <>
                                  <Plus className="w-3 h-3" />
                                  <span>{language === "es" ? "Agregar" : "Add"}</span>
                                </>
                              )}
                            </div>
                          </BrutalistButton>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 2. Fotos de Álbumes Públicos y Galería del Perfil */}
                {availablePublicAlbumPhotos.length > 0 && (
                  <div className="space-y-2 pt-2.5 border-0">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-[11px] font-mono font-bold text-amber-500 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                        <span>
                          {language === "es"
                            ? `Fotos de sus Álbumes Públicos y Perfil (${availablePublicAlbumPhotos.length}):`
                            : `Public Albums & Profile Photos (${availablePublicAlbumPhotos.length}):`}
                        </span>
                      </span>
                      <BrutalistButton
                        type="button"
                        variant="ghost"
                        size="xs"
                        onClick={() => {
                          const unsaved = availablePublicAlbumPhotos
                            .map((item) => item.url)
                            .filter((u) => !sharedPhotos.includes(u));
                          if (unsaved.length > 0 && selectedDossierProfileId) {
                            archivePhotosToDossier(selectedDossierProfileId, unsaved);
                            audioEngine.playSubBass(65);
                          }
                        }}
                        className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500 text-amber-600 hover:text-white border-0 transition-all cursor-pointer shadow-sm"
                      >
                        {language === "es" ? "+ Archivar álbum público" : "+ Archive public album"}
                      </BrutalistButton>
                    </div>
                    <div data-cinema-surface="true" className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                      {availablePublicAlbumPhotos.map((item, i) => {
                        const alreadySaved = sharedPhotos.includes(item.url);
                        return (
                          <BrutalistButton
                            key={`public-photo-${i}`}
                            type="button"
                            variant="ghost"
                            size="compact"
                            onClick={() => {
                              if (!selectedDossierProfileId) return;
                              if (alreadySaved) {
                                removePhotoFromDossier(selectedDossierProfileId, item.url);
                              } else {
                                archivePhotosToDossier(selectedDossierProfileId, [item.url]);
                              }
                              audioEngine.playPulse();
                            }}
                            className={`relative aspect-square rounded-2xl overflow-hidden border-0 cursor-pointer transition-all group shadow-sm p-0 ${
                              alreadySaved
                                ? "ring-2 ring-mintNeon shadow-[0_0_12px_rgba(16,185,129,0.3)]"
                                : "hover:scale-[1.02]"
                            }`}
                          >
                            <VaultEncryptedImage
                              src={item.url}
                              alt={item.label}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                            />
                            <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/80 text-[8px] font-mono font-bold text-amber-200 uppercase shadow-sm">
                              {item.label}
                            </span>
                            <div
                              className={`absolute bottom-1.5 right-1.5 px-2 py-0.5 rounded-lg text-[9px] font-mono font-bold flex items-center gap-1 shadow-sm ${
                                alreadySaved
                                  ? "bg-mintNeon text-obsidian-deep"
                                  : "bg-black/80 text-white border-0"
                              }`}
                            >
                              {alreadySaved ? (
                                <>
                                  <CheckCircle2 className="w-3 h-3" />
                                  <span>{language === "es" ? "En Bóveda" : "Saved"}</span>
                                </>
                              ) : (
                                <>
                                  <Plus className="w-3 h-3" />
                                  <span>{language === "es" ? "Agregar" : "Add"}</span>
                                </>
                              )}
                            </div>
                          </BrutalistButton>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Cuadrícula de fotos con Hold to Reveal */}
            {sharedPhotos.length === 0 ? (
              <div className="p-6 rounded-2xl satin-well-input border-0 text-center space-y-1">
                <p className="text-xs font-mono text-glass-secondary">
                  Sin fotos archivadas en esta ficha aún.
                </p>
                <p className="text-[10px] text-glass-muted">
                  Las fotos se cifran con AES-GCM 256 bits antes de guardarse en el servidor de la app.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <div data-cinema-surface="true" className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                  {sharedPhotos.map((photoUrl, idx) => {
                    const isRevealed = revealedPhotoUrl === photoUrl;
                    const isConfirmingDelete = photoToDelete === photoUrl;
                    return (
                      <div
                        key={idx}
                        className="group relative aspect-square rounded-2xl overflow-hidden border-0 bg-[#040406] cursor-pointer select-none shadow-sm"
                        onMouseDown={() => {
                          setRevealedPhotoUrl(photoUrl);
                          audioEngine.playSubBass(65);
                        }}
                        onMouseUp={() => setRevealedPhotoUrl(null)}
                        onMouseLeave={() => setRevealedPhotoUrl(null)}
                        onTouchStart={() => {
                          setRevealedPhotoUrl(photoUrl);
                          audioEngine.playSubBass(65);
                        }}
                        onTouchEnd={() => setRevealedPhotoUrl(null)}
                      >
                        <VaultEncryptedImage
                          src={photoUrl}
                          alt={`Recuerdo de ${codename}`}
                          className={`w-full h-full object-cover transition-all duration-300 ${
                            isRevealed ? "blur-0 scale-105" : "blur-md opacity-80"
                          }`}
                        />
                        {!isRevealed && (
                          <div className="absolute inset-0 flex flex-col items-center justify-center p-2 bg-black/30 pointer-events-none">
                            <Lock className="w-5 h-5 text-white/80 drop-shadow" />
                            <span className="text-[8px] font-mono text-white/70 uppercase tracking-widest mt-1">
                              {language === "es" ? "Mantener" : "Hold"}
                            </span>
                          </div>
                        )}
                        {/* Botón borrar foto accesible en mobile y desktop */}
                        {isConfirmingDelete ? (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            onMouseDown={(e) => e.stopPropagation()}
                            onTouchStart={(e) => e.stopPropagation()}
                            className="absolute inset-0 bg-black/85 flex flex-col items-center justify-center gap-1.5 p-2 z-10"
                          >
                            <span className="text-[9px] font-mono font-bold text-red-300 text-center">
                              {language === "es" ? "¿Borrar foto?" : "Delete?"}
                            </span>
                            <div className="flex items-center gap-1.5">
                              <BrutalistButton
                                type="button"
                                variant="crimson"
                                size="xs"
                                onClick={() => {
                                  removePhotoFromDossier(selectedDossierProfileId, photoUrl);
                                  setPhotoToDelete(null);
                                  audioEngine.playPulse();
                                }}
                                className="px-2 py-1 rounded bg-red-500 text-white font-mono text-[10px] font-black cursor-pointer"
                              >
                                {language === "es" ? "Sí" : "Yes"}
                              </BrutalistButton>
                              <BrutalistButton
                                type="button"
                                variant="ghost"
                                size="xs"
                                onClick={() => setPhotoToDelete(null)}
                                className="px-2 py-1 rounded bg-white/15 text-neutral-200 font-mono text-[10px] font-bold cursor-pointer"
                              >
                                No
                              </BrutalistButton>
                            </div>
                          </div>
                        ) : (
                          <BrutalistButton
                            type="button"
                            variant="ghost"
                            size="compact-icon"
                            onClick={(e) => {
                              e.stopPropagation();
                              setPhotoToDelete(photoUrl);
                            }}
                            onMouseDown={(e) => e.stopPropagation()}
                            onTouchStart={(e) => e.stopPropagation()}
                            className="absolute top-1.5 right-1.5 p-1.5 min-w-[28px] min-h-[28px] rounded-lg bg-black/75 hover:bg-bloodNeon/80 text-white/90 transition-opacity flex items-center justify-center"
                            title="Eliminar foto"
                            aria-label="Eliminar foto"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </BrutalistButton>
                        )}
                      </div>
                    );
                  })}
                </div>
                <p className="text-center text-[10px] font-mono text-glass-muted tracking-wider">
                  👆 {t.diary?.holdToRevealHint || (language === "es" ? "MANTENÉ PRESIONADO PARA REVELAR" : "HOLD TO REVEAL")}
                </p>
              </div>
            )}
          </div>

          {/* 2. TELEMETRÍA DE QUÍMICA & DESEMPEÑO (ESCALA UNIFICADA 1 A 5) */}
          <div className="satin-surface-card border-0 rounded-3xl p-4 sm:p-5 space-y-4">
            <h3 className="text-xs sm:text-sm font-bold font-mono text-glass-primary uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-champagneGold" />
              <span>Dossier de Química Corporal & Satisfacción</span>
            </h3>

            {/* Slider de Química (1 a 5) */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs font-mono">
                <span className="text-glass-secondary flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5 text-amber-500" />
                  <span>Química & Intensidad Carnal</span>
                </span>
                <span className="font-bold text-amber-500">{chemistryLevel} / 5</span>
              </div>
              <input
                type="range"
                min="1"
                max="5"
                step="1"
                value={chemistryLevel}
                onChange={(e) => handleChemistryChange(Number(e.target.value))}
                className="w-full h-2 satin-well-input rounded-lg appearance-none cursor-pointer accent-amber-500"
              />
            </div>

            {/* Calificación en Estrellas */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs font-mono">
                <span className="text-glass-secondary flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 text-amber-500" />
                  <span>Valoración General</span>
                </span>
                <span className="font-bold text-amber-500">{rating} ★</span>
              </div>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((val) => (
                  <BrutalistButton
                    key={val}
                    type="button"
                    variant="ghost"
                    size="compact"
                    onClick={() => handleRatingChange(val)}
                    className={`p-2 rounded-xl border-0 transition-all cursor-pointer flex-1 flex justify-center shadow-sm ${
                      val <= rating
                        ? "bg-amber-500/20 text-amber-500"
                        : "satin-well-input text-glass-muted"
                    }`}
                  >
                    <Star className="w-4 h-4 fill-current" />
                  </BrutalistButton>
                ))}
              </div>
            </div>

            {/* Medallas de desempeño íntimo */}
            <div className="space-y-2 pt-1">
              <span className="text-xs font-mono font-bold text-glass-secondary block">
                {t.diary?.topBadges || "Medallas de Desempeño Íntimo"}:
              </span>
              <div className="flex flex-wrap gap-2">
                {INTIMATE_BADGES.map((b) => {
                  const isSelected = selectedBadges.includes(b.label);
                  return (
                    <BrutalistButton
                      key={b.id}
                      type="button"
                      variant="ghost"
                      size="compact"
                      onClick={() => handleToggleBadge(b.label)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold border-0 transition-all cursor-pointer flex items-center gap-1.5 shadow-sm ${
                        isSelected
                          ? "bg-electricViolet text-white shadow-violet-soft"
                          : "satin-well-input text-glass-muted hover:text-glass-primary"
                      }`}
                    >
                      <span>{b.label}</span>
                    </BrutalistButton>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 3. NOTAS PRIVADAS CONFIDENCIALES */}
          <div className="satin-surface-card border-0 rounded-3xl p-4 sm:p-5 space-y-3">
            <BrutalistTextarea
              label="Notas Tácticas Secretas (Solo para vos)"
              rows={3}
              value={privateNotes}
              onChange={(e) => {
                setPrivateNotes(e.target.value);
                persistChanges({ privateNotes: e.target.value });
              }}
              placeholder="Ej: Le gusta el juego con arnés, perfume Tom Ford, piso 14 en Palermo..."
            />
          </div>

          {/* 4. BOTONERA DE REVANCHA */}
          <div className="p-4 rounded-3xl liquid-glass-lens-violet border-0 space-y-2.5">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-electricViolet animate-pulse" />
              <h4 className="text-xs font-mono font-bold text-glass-primary uppercase tracking-wider">
                {t.diary?.revanchaTactical || "Quiero la Revancha"}
              </h4>
            </div>
            <p className="text-[11px] font-mono text-glass-secondary">
              {language === "es"
                ? "Coordiná un nuevo encuentro con este amante sin perder tiempo en el radar."
                : "Coordinate a new encounter with this lover without losing time on radar."}
            </p>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <BrutalistButton
                type="button"
                variant="glass"
                size="compact"
                onClick={() => {
                  audioEngine.playPulse();
                  handleClose();
                  if (linkedProfile) {
                    setActiveChatProfileId(linkedProfile.id);
                  }
                }}
                className="py-2.5 px-3 min-h-[44px] rounded-2xl text-glass-primary font-mono text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>{language === "es" ? "Abrir Chat" : "Open Chat"}</span>
              </BrutalistButton>

              <BrutalistButton
                type="button"
                variant="glass-prominent"
                size="compact"
                onClick={() => {
                  audioEngine.playSubBass(70);
                  handleClose();
                  openCreateDiaryModal(selectedDossierProfileId);
                }}
                className="py-2.5 px-3 min-h-[44px] rounded-2xl text-white font-mono text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>{t.diary?.revanchaBtn || "Quiero la Revancha"}</span>
              </BrutalistButton>
            </div>
          </div>
        </div>
      </BrutalistModal>
    );
  };
