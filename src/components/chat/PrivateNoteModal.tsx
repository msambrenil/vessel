"use client";

import React, { useState, useEffect } from "react";
import { VesselProfile } from "@/types/vessel";
import { useDiary, useSettings } from "@/context/VesselContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  BookOpen,
  Lock,
  Save,
  Star,
  Check,
} from "lucide-react";
import {
  BrutalistButton,
  BrutalistInput,
  BrutalistTextarea,
  BrutalistModal,
} from "@/components/ui";
import { TacticalAvatar } from "@/components/ui/TacticalAvatar";

interface PrivateNoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: VesselProfile;
}

export const PrivateNoteModal: React.FC<PrivateNoteModalProps> = ({
  isOpen,
  onClose,
  profile,
}) => {
  const { getProfileDossier, saveProfileDossier } = useDiary();
  const { language } = useSettings();

  const dossier = getProfileDossier(profile.id);

  const [customAlias, setCustomAlias] = useState<string>(dossier?.customAlias || "");
  const [privateNotes, setPrivateNotes] = useState<string>(dossier?.privateNotes || "");
  const [rating, setRating] = useState<number | undefined>(dossier?.rating);
  const [redFlags, setRedFlags] = useState<string[]>(dossier?.redFlags || []);
  const [greenFlags, setGreenFlags] = useState<string[]>(dossier?.greenFlags || []);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const current = getProfileDossier(profile.id);
      setCustomAlias(current?.customAlias || "");
      setPrivateNotes(current?.privateNotes || "");
      setRating(current?.rating);
      setRedFlags(current?.redFlags || []);
      setGreenFlags(current?.greenFlags || []);
      setIsSaved(false);
    }
  }, [isOpen, profile.id, getProfileDossier]);

  if (!isOpen) return null;

  const handleSave = () => {
    audioEngine.playPulse();
    saveProfileDossier(profile.id, {
      customAlias: customAlias.trim() || undefined,
      privateNotes: privateNotes.trim() || undefined,
      rating,
      redFlags,
      greenFlags,
    });
    setIsSaved(true);
    setTimeout(() => {
      setIsSaved(false);
      onClose();
    }, 800);
  };

  const PRESET_TAGS = [
    { label: "Buena onda ⚡", type: "green" },
    { label: "Lugar impecable 🏠", type: "green" },
    { label: "Puntual ⏱️", type: "green" },
    { label: "Foto real 📸", type: "green" },
    { label: "Cancelador ⚠️", type: "red" },
    { label: "Filtro viejo 📵", type: "red" },
    { label: "Mala onda 🚫", type: "red" },
  ];

  const toggleTag = (tag: string, type: "green" | "red") => {
    audioEngine.playSubBass(60, 0.08);
    if (type === "green") {
      setGreenFlags((prev) =>
        prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
      );
    } else {
      setRedFlags((prev) =>
        prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
      );
    }
  };

  return (
    <BrutalistModal
      isOpen={isOpen}
      onClose={onClose}
      title={language === "es" ? "Nota Privada" : "Private Note"}
      subtitle={
        language === "es"
          ? `Anotaciones confidenciales sobre ${profile.codename}`
          : `Confidential dossier on ${profile.codename}`
      }
      icon={<BookOpen className="w-5 h-5 text-electricViolet-glow stroke-[2.3]" />}
      maxWidth="2xl"
      closeButtonAriaLabel={language === "es" ? "Cerrar Nota Privada" : "Close Private Note"}
      testId="private-note-modal"
    >
      <div className="space-y-4">
        {/* Tarjeta de usuario ya seleccionado */}
        <div className="satin-surface-card rounded-2xl p-3 sm:p-4 border-0 flex items-center gap-3">
          <TacticalAvatar
            src={profile.avatarUrl}
            alt={profile.codename}
            codename={profile.codename}
            size="default"
            borderVariant="violet"
            soundEffect="none"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-sm sm:text-base font-bold text-glass-primary font-sans tracking-tight">
                {profile.codename}
              </span>
              {profile.age && (
                <span className="text-xs text-glass-muted font-mono">
                  · {profile.age}
                </span>
              )}
            </div>
            <p className="text-xs text-glass-muted font-mono truncate">
              {profile.role || "Versátil"} {profile.mobility ? `• ${profile.mobility}` : ""}
            </p>
          </div>
          <div className="flex items-center gap-1 satin-well-input px-2.5 py-1 rounded-full text-[10px] font-mono text-glass-muted">
            <Lock className="w-3 h-3 text-electricViolet" />
            <span>{language === "es" ? "Solo vos" : "Encrypted"}</span>
          </div>
        </div>

        {/* Apodo Privado */}
        <div>
          <label className="text-xs font-mono font-bold text-neutral-300 block mb-1">
            {language === "es" ? "Apodo o alias privado" : "Custom Alias"}
          </label>
          <BrutalistInput
            value={customAlias}
            onChange={(e) => setCustomAlias(e.target.value)}
            placeholder={
              language === "es"
                ? `Ej: ${profile.codename} (el de Palermo)`
                : `e.g. ${profile.codename} from Soho`
            }
          />
          <p className="text-[10px] text-neutral-500 font-mono mt-1">
            {language === "es"
              ? "Reemplaza el nombre en tus chats y notas. Nadie más puede verlo."
              : "Replaces their display name in your chats and notes only."}
          </p>
        </div>

        {/* Calificación y Onda */}
        <div>
          <label className="text-xs font-mono font-bold text-neutral-300 block mb-1">
            {language === "es" ? "Química & Onda" : "Vibe & Rating"}
          </label>
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => {
                  audioEngine.playPulse();
                  setRating(rating === star ? undefined : star);
                }}
                className={`p-2 rounded-xl transition-all cursor-pointer ${
                  rating && rating >= star
                    ? "bg-amber-500/20 text-amber-400"
                    : "bg-white/5 text-neutral-500 hover:text-neutral-300"
                }`}
                aria-label={`${star} estrellas`}
              >
                <Star
                  className={`w-5 h-5 ${
                    rating && rating >= star ? "fill-current" : ""
                  }`}
                />
              </button>
            ))}
            {rating && (
              <span className="text-xs font-mono font-bold text-amber-300 ml-2">
                {rating === 5
                  ? "🔥 Máxima química"
                  : rating === 4
                  ? "⚡ Muy buena onda"
                  : rating === 3
                  ? "✨ Neutral / Zafa"
                  : "🧊 Poca onda"}
              </span>
            )}
          </div>
        </div>

        {/* Etiquetas rápidas de confianza y banderas */}
        <div>
          <label className="text-xs font-mono font-bold text-neutral-300 block mb-1.5">
            {language === "es" ? "Etiquetas y Banderas" : "Tags & Flags"}
          </label>
          <div className="flex flex-wrap gap-1.5">
            {PRESET_TAGS.map((tag) => {
              const isSelected =
                tag.type === "green"
                  ? greenFlags.includes(tag.label)
                  : redFlags.includes(tag.label);
              return (
                <button
                  key={tag.label}
                  type="button"
                  onClick={() => toggleTag(tag.label, tag.type as "green" | "red")}
                  className={`px-2.5 py-1 rounded-xl text-xs font-mono transition-all cursor-pointer ${
                    isSelected
                      ? tag.type === "green"
                        ? "bg-emerald-500/25 text-emerald-300 border border-emerald-500/40 font-bold"
                        : "bg-rose-500/25 text-rose-300 border border-rose-500/40 font-bold"
                      : "satin-well-input text-glass-muted hover:text-glass-primary border border-transparent"
                  }`}
                >
                  {tag.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Notas Privadas Cifradas */}
        <div>
          <label className="text-xs font-mono font-bold text-neutral-300 block mb-1">
            {language === "es" ? "Notas privadas (solo para vos)" : "Confidential notes"}
          </label>
          <BrutalistTextarea
            value={privateNotes}
            onChange={(e) => setPrivateNotes(e.target.value)}
            rows={4}
            placeholder={
              language === "es"
                ? "Anotá detalles que querés recordar: depto, gustos, anécdotas, límites..."
                : "Record personal notes, preferences, boundaries, apartment info..."
            }
          />
        </div>

        {/* Footer Acción */}
        <div className="pt-2">
          <BrutalistButton
            type="button"
            variant="primary"
            size="default"
            onClick={handleSave}
            disabled={isSaved}
            className="w-full min-h-[48px] uppercase tracking-wider font-extrabold text-sm"
          >
            {isSaved ? (
              <span className="flex items-center gap-2">
                <Check className="w-4 h-4 stroke-[3]" />
                {language === "es" ? "¡Nota Guardada!" : "Saved!"}
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Save className="w-4 h-4" />
                {language === "es" ? "Guardar Nota Privada" : "Save Private Note"}
              </span>
            )}
          </BrutalistButton>
        </div>
      </div>
    </BrutalistModal>
  );
};
