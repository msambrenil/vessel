"use client";

import React, { useEffect, useState } from "react";
import { StickyNote, Trash2 } from "lucide-react";
import { useDiary } from "@/context/VesselContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { pickLang } from "@/lib/i18n/translations";
import { SupportedLanguage } from "@/types/vessel";
import {
  BrutalistButton,
  BrutalistInput,
  BrutalistTextarea,
  TacticalBottomSheet,
} from "@/components/ui";

export interface QuickPrivateNoteSheetProps {
  isOpen: boolean;
  onClose: () => void;
  profileId: string;
  profileCodename: string;
  language: SupportedLanguage;
}

/**
 * QuickPrivateNoteSheet — Editor liviano de alias y nota privada (solo visible para el usuario actual).
 */
export const QuickPrivateNoteSheet: React.FC<QuickPrivateNoteSheetProps> = ({
  isOpen,
  onClose,
  profileId,
  profileCodename,
  language,
}) => {
  const diary = useDiary();
  const existingDossier = diary?.getProfileDossier?.(profileId);

  const [aliasInput, setAliasInput] = useState("");
  const [noteInput, setNoteInput] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    setAliasInput(existingDossier?.customAlias || "");
    setNoteInput(existingDossier?.privateNotes || "");
  }, [isOpen, profileId, existingDossier?.customAlias, existingDossier?.privateNotes]);

  const hasSavedNote = Boolean(
    existingDossier?.customAlias?.trim() || existingDossier?.privateNotes?.trim()
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    diary?.saveProfileDossier?.(profileId, {
      customAlias: aliasInput.trim(),
      privateNotes: noteInput.trim(),
    });
    audioEngine.playPulse();
    onClose();
  };

  const handleClear = () => {
    diary?.saveProfileDossier?.(profileId, {
      customAlias: "",
      privateNotes: "",
    });
    setAliasInput("");
    setNoteInput("");
    audioEngine.playPulse();
    onClose();
  };

  return (
    <TacticalBottomSheet
      isExpanded={isOpen}
      onExpandedChange={(open) => {
        if (!open) onClose();
      }}
      fullscreen={false}
      hidePeekBar={true}
      testId="quick-private-note-sheet"
      title={pickLang(
        language,
        `Nota privada · ${profileCodename}`,
        `Private note · ${profileCodename}`,
        `Nota privada · ${profileCodename}`
      )}
      footer={
        <div className="flex items-center gap-2 w-full">
          {hasSavedNote && (
            <BrutalistButton
              type="button"
              variant="ghost"
              size="icon"
              onClick={handleClear}
              aria-label={pickLang(language, "Borrar nota privada", "Clear private note", "Apagar nota privada")}
              title={pickLang(language, "Borrar nota", "Clear note", "Apagar nota")}
              className="!text-bloodNeon shrink-0"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
            </BrutalistButton>
          )}
          <BrutalistButton
            type="button"
            variant="outline"
            size="default"
            onClick={onClose}
            className="flex-1"
          >
            {pickLang(language, "Cancelar", "Cancel", "Cancelar")}
          </BrutalistButton>
          <BrutalistButton
            type="submit"
            form="quick-private-note-form"
            variant="primary"
            size="default"
            className="flex-1"
          >
            {pickLang(language, "Guardar nota", "Save note", "Salvar nota")}
          </BrutalistButton>
        </div>
      }
    >
      <form
        id="quick-private-note-form"
        onSubmit={handleSave}
        className="space-y-4 font-sans text-glass-primary"
      >
        <div className="flex items-start gap-2.5 p-3 rounded-2xl satin-well-input text-xs text-glass-secondary">
          <StickyNote
            className="w-4 h-4 text-[var(--vessel-amber-ink)] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <p className="leading-relaxed">
            {pickLang(
              language,
              "Solo vos ves esto. La otra persona nunca recibe aviso ni ve tu apodo o nota.",
              "Only visible to you. The other person is never notified and cannot see your alias or note.",
              "Só você vê isso. A outra pessoa nunca é avisada nem vê seu apelido ou nota."
            )}
          </p>
        </div>

        <BrutalistInput
          type="text"
          label={pickLang(language, "Apodo privado (opcional)", "Private alias (optional)", "Apelido privado (opcional)")}
          value={aliasInput}
          onChange={(e) => setAliasInput(e.target.value)}
          maxLength={40}
          placeholder={pickLang(language, "Ej: Tomás · Palermo", "E.g. Alex · Downtown", "Ex: Lucas · Pinheiros")}
        />

        <BrutalistTextarea
          label={pickLang(language, "Nota privada", "Private note", "Nota privada")}
          value={noteInput}
          onChange={(e) => setNoteInput(e.target.value)}
          maxLength={400}
          rows={4}
          placeholder={pickLang(
            language,
            "Dirección, timbre, preferencias o recordatorios...",
            "Address, buzzer, preferences, or reminders...",
            "Endereço, interfone, preferências ou lembretes..."
          )}
        />
      </form>
    </TacticalBottomSheet>
  );
};
