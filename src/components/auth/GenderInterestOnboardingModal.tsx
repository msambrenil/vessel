"use client";

import React, { useState, useEffect } from "react";
import { useAuth, useSettings } from "@/context/VesselContext";
import { BrutalistModal } from "@/components/ui/BrutalistModal";
import { BrutalistButton } from "@/components/ui/BrutalistButton";
import { GENDER_INTEREST_OPTIONS } from "@/data/genderCatalog";
import { GenderInterest } from "@/types/vessel";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { pickLang } from "@/lib/i18n/localize";
import { Users, Check, Sparkles, ShieldCheck } from "lucide-react";

interface GenderInterestOnboardingModalProps {
  embedded?: boolean;
  onClose?: () => void;
}

export const GenderInterestOnboardingModal: React.FC<GenderInterestOnboardingModalProps> = ({
  embedded = false,
  onClose,
}) => {
  const {
    isGenderOnboardingOpen,
    closeGenderOnboarding,
    myProfile,
    updateMyProfile,
  } = useAuth();
  const { language } = useSettings();

  const handleClose = onClose || closeGenderOnboarding;

  const [selectedInterests, setSelectedInterests] = useState<GenderInterest[]>(() => {
    return myProfile.genderInterests && myProfile.genderInterests.length > 0
      ? myProfile.genderInterests
      : ["all"];
  });

  useEffect(() => {
    if (isGenderOnboardingOpen) {
      setSelectedInterests(
        myProfile.genderInterests && myProfile.genderInterests.length > 0
          ? myProfile.genderInterests
          : ["all"]
      );
    }
  }, [isGenderOnboardingOpen, myProfile.genderInterests]);

  if (!embedded && !isGenderOnboardingOpen) return null;

  const handleToggle = (id: GenderInterest) => {
    audioEngine.playPulse();
    setSelectedInterests((prev) => {
      if (id === "all") {
        return ["all"];
      }

      // Si estaba "all" y seleccionamos uno específico, quitamos "all"
      const withoutAll = prev.filter((item) => item !== "all");
      const exists = withoutAll.includes(id);

      let next: GenderInterest[];
      if (exists) {
        next = withoutAll.filter((item) => item !== id);
      } else {
        next = [...withoutAll, id];
      }

      // Si desmarcó todo, vuelve a "all" por defecto
      if (next.length === 0) {
        return ["all"];
      }

      return next;
    });
  };

  const handleSelectAll = () => {
    audioEngine.playPulse();
    setSelectedInterests(["all"]);
  };

  const handleSave = () => {
    audioEngine.playVaultUnlock();
    updateMyProfile({ genderInterests: selectedInterests });
    handleClose();
  };

  const isAllSelected = selectedInterests.includes("all");

  return (
    <BrutalistModal
      isOpen={embedded || isGenderOnboardingOpen}
      onClose={handleClose}
      embedded={embedded}
      maxWidth="md"
      title={
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-electricViolet" />
          <span className="font-mono font-black uppercase tracking-wider text-sm sm:text-base text-glass-primary">
            {pickLang(
              language,
              "¿A quiénes te interesa conocer?",
              "Who do you want to meet?",
              "Quem você tem interesse em conhecer?"
            )}
          </span>
        </div>
      }
      subtitle={pickLang(
        language,
        "Personalizá tu radar táctico. Solo verás en la matriz a los perfiles que coincidan con tus intereses.",
        "Customize your tactical radar. You will only see profiles matching your desires on the matrix.",
        "Personalize seu radar tático. Você só verá os perfis que combinam com seus interesses."
      )}
    >
      <div className="space-y-4 pt-1">
        {/* Banner Táctico Informativo */}
        <div className="flex items-start gap-2.5 p-3 rounded-xl bg-electricViolet/12 ring-1 ring-electricViolet/25 text-xs font-mono text-glass-secondary">
          <Sparkles className="w-4 h-4 text-electricViolet flex-shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            {pickLang(
              language,
              "Seleccioná una o varias opciones. Podrás modificar o abrir tus preferencias cuando quieras desde tu Perfil o Filtros.",
              "Select one or more options. You can change or expand your preferences anytime from your Profile or Filters.",
              "Selecione uma ou mais opções. Você pode alterar suas preferências quando quiser no Perfil ou Filtros."
            )}
          </p>
        </div>

        {/* Grilla de Chips de Interés */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {GENDER_INTEREST_OPTIONS.map((opt) => {
            const isSelected =
              opt.id === "all"
                ? isAllSelected
                : !isAllSelected && selectedInterests.includes(opt.id);

            return (
              <BrutalistButton
                key={opt.id}
                type="button"
                variant="glass"
                onClick={() => handleToggle(opt.id)}
                className={`flex items-center justify-between p-3 rounded-[14px] text-left transition-all ${
                  isSelected
                    ? "liquid-glass-lens-violet text-glass-primary font-bold"
                    : "satin-surface-card text-glass-secondary hover:text-glass-primary"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-lg leading-none">{opt.emoji}</span>
                  <div className="flex flex-col truncate">
                    <span className="font-semibold text-xs tracking-wide text-glass-primary">
                      {opt.label}
                    </span>
                    <span className="text-[10px] text-glass-muted truncate">
                      {opt.sublabel}
                    </span>
                  </div>
                </div>

                <div
                  className={`w-5 h-5 rounded-[8px] flex items-center justify-center transition-colors flex-shrink-0 border-0 ${
                    isSelected
                      ? "bg-electricViolet text-white shadow-sm"
                      : "satin-well-input text-transparent"
                  }`}
                >
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
              </BrutalistButton>
            );
          })}
        </div>

        {/* Botonera de Acción */}
        <div className="pt-3 border-t border-glass-rim flex flex-col sm:flex-row items-center justify-between gap-2.5">
          <BrutalistButton
            type="button"
            variant="ghost"
            size="xs"
            onClick={handleSelectAll}
            className="text-xs text-glass-muted hover:text-glass-primary"
          >
            {pickLang(language, "Seleccionar todos (ver todo)", "Select all (view all)", "Selecionar todos (ver tudo)")}
          </BrutalistButton>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <BrutalistButton
              variant="glass-prominent"
              size="default"
              onClick={handleSave}
              className="w-full sm:w-auto px-6 py-2.5 rounded-[14px] text-xs uppercase tracking-wider font-bold"
            >
              <ShieldCheck className="w-4 h-4 mr-1.5 inline" />
              {pickLang(language, "Guardar y Entrar", "Save & Enter", "Salvar e Entrar")}
            </BrutalistButton>
          </div>
        </div>
      </div>
    </BrutalistModal>
  );
};
