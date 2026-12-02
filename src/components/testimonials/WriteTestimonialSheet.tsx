"use client";

import React, { useState } from "react";
import { Send, ShieldCheck } from "lucide-react";
import { EncounterValidationMethod, SupportedLanguage } from "@/types/vessel";
import { useDiary } from "@/context/VesselContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { pickLang } from "@/lib/i18n/localize";
import {
  BrutalistButton,
  BrutalistTextarea,
  StealthChoiceChip,
  TacticalBadge,
  TacticalBottomSheet,
} from "@/components/ui";

const QUICK_VIBE_TAGS = [
  { id: "Respetuoso", es: "Respetuoso", en: "Respectful", pt: "Respeitoso" },
  { id: "Cero vueltas", es: "Cero vueltas", en: "No-nonsense", pt: "Direto ao ponto" },
  { id: "Buena onda", es: "Buena onda", en: "Great vibe", pt: "Gente boa" },
  { id: "Puntual", es: "Puntual", en: "On time", pt: "Pontual" },
  { id: "Buena química", es: "Buena química", en: "Great chemistry", pt: "Química absurda" },
];

export interface WriteTestimonialSheetProps {
  isOpen: boolean;
  onClose: () => void;
  targetProfile: { id: string; codename: string };
  validationMethod: EncounterValidationMethod;
  language: SupportedLanguage;
  onSubmitted?: () => void;
}

export const WriteTestimonialSheet: React.FC<WriteTestimonialSheetProps> = ({
  isOpen,
  onClose,
  targetProfile,
  validationMethod,
  language,
  onSubmitted,
}) => {
  const diary = useDiary();
  const addTestimonial = diary?.addTestimonial;

  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [content, setContent] = useState("");
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) => {
      if (prev.includes(tag)) return prev.filter((t) => t !== tag);
      if (prev.length >= 3) return prev;
      return [...prev, tag];
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || !addTestimonial) return;

    addTestimonial(
      targetProfile.id,
      content.trim(),
      selectedTags,
      validationMethod
    );
    audioEngine.playSuccess();
    setContent("");
    setSelectedTags([]);
    setSubmittedSuccess(true);
    onSubmitted?.();

    setTimeout(() => {
      setSubmittedSuccess(false);
      onClose();
    }, 850);
  };

  const isFromPact = validationMethod === "pact_completed";

  return (
    <TacticalBottomSheet
      isExpanded={isOpen}
      onExpandedChange={(open) => {
        if (!open) onClose();
      }}
      fullscreen={false}
      hidePeekBar={true}
      testId="write-testimonial-sheet"
      title={pickLang(
        language,
        `Testimonio para ${targetProfile.codename}`,
        `Testimonial for ${targetProfile.codename}`,
        `Depoimento para ${targetProfile.codename}`
      )}
      footer={
        <div className="flex items-center gap-2 w-full">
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
            form="write-testimonial-form"
            variant="primary"
            size="default"
            disabled={!content.trim() || submittedSuccess}
            data-testid="submit-testimonial-btn"
            className="flex-1"
          >
            <Send className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {submittedSuccess
                ? pickLang(language, "Enviado", "Sent", "Enviado")
                : pickLang(language, "Enviar", "Submit", "Enviar")}
            </span>
          </BrutalistButton>
        </div>
      }
    >
      <form
        id="write-testimonial-form"
        onSubmit={handleSubmit}
        className="space-y-4 font-sans text-glass-primary"
      >
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <p className="text-xs text-glass-secondary leading-relaxed flex-1">
            {pickLang(
              language,
              `Solo se publica si ${targetProfile.codename} lo aprueba en su perfil (Doble Consentimiento).`,
              `Only published if ${targetProfile.codename} approves it on their profile (Double Consent).`,
              `Só é publicado se ${targetProfile.codename} aprovar no perfil dele (Duplo Consentimento).`
            )}
          </p>
          {isFromPact && (
            <TacticalBadge variant="emerald" size="xs" icon={<ShieldCheck className="w-3 h-3" />}>
              {pickLang(language, "Encuentro pactado", "Pact verified", "Encontro pactado")}
            </TacticalBadge>
          )}
        </div>

        <div className="space-y-2">
          <span className="text-xs font-semibold text-glass-secondary block">
            {pickLang(
              language,
              "Elegí hasta 3 etiquetas (opcional)",
              "Pick up to 3 tags (optional)",
              "Escolha até 3 tags (opcional)"
            )}
          </span>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_VIBE_TAGS.map((tag) => {
              const label = pickLang(language, tag.es, tag.en, tag.pt);
              return (
                <StealthChoiceChip
                  key={tag.id}
                  type="button"
                  size="sm"
                  selected={selectedTags.includes(label)}
                  onClick={() => toggleTag(label)}
                >
                  {label}
                </StealthChoiceChip>
              );
            })}
          </div>
        </div>

        <BrutalistTextarea
          label={pickLang(
            language,
            `Tu experiencia (${content.length}/180)`,
            `Your experience (${content.length}/180)`,
            `Sua experiência (${content.length}/180)`
          )}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          maxLength={180}
          rows={3}
          placeholder={pickLang(
            language,
            "Ej: Excelente onda, muy respetuoso y cero vueltas.",
            "E.g. Great vibe, very respectful and easygoing.",
            "Ex: Energia incrível, muito respeitoso e direto ao ponto."
          )}
        />
      </form>
    </TacticalBottomSheet>
  );
};
