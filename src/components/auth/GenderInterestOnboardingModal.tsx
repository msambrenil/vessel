"use client";

import React, { useState, useEffect, useRef } from "react";
import { Compass, Heart, Search, ShieldCheck, User } from "lucide-react";
import { useAuth, useRadarMatrix, useSettings } from "@/context/VesselContext";
import { GENDER_INTEREST_OPTIONS } from "@/data/genderCatalog";
import { ROLE_OPTIONS } from "@/data/kinkCatalog";
import { getRoleDisplayLabel } from "@/data/roleActionCatalog";
import { GenderInterest, RoleType, SupportedLanguage } from "@/types/vessel";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { pickLang } from "@/lib/i18n/localize";
import {
  AlertBanner,
  BrutalistButton,
  BrutalistModal,
  StealthCard,
  StealthChoiceChip,
  TacticalBadge,
} from "@/components/ui";

export const INTENT_ONBOARDING_STORAGE_PREFIX = "vessel_intent_onboarding_done_";

export function markIntentOnboardingDone(uid?: string | null): void {
  if (typeof window === "undefined") return;
  const effectiveUid = uid && uid !== "local-user" ? uid : "local";
  try {
    window.localStorage.setItem(
      `${INTENT_ONBOARDING_STORAGE_PREFIX}${effectiveUid}`,
      "1"
    );
  } catch {}
}

export function hasDoneIntentOnboardingLocally(uid?: string | null): boolean {
  if (typeof window === "undefined") return false;
  const effectiveUid = uid && uid !== "local-user" ? uid : "local";
  try {
    return (
      window.localStorage.getItem(
        `${INTENT_ONBOARDING_STORAGE_PREFIX}${effectiveUid}`
      ) === "1"
    );
  } catch {
    return false;
  }
}

interface GenderInterestOnboardingModalProps {
  embedded?: boolean;
  onClose?: () => void;
}

export const GenderInterestOnboardingModal: React.FC<
  GenderInterestOnboardingModalProps
> = ({ embedded = false, onClose }) => {
  const {
    isGenderOnboardingOpen,
    closeGenderOnboarding,
    currentUserUid,
    myProfile,
    updateMyProfile,
  } = useAuth();
  const { setFilters } = useRadarMatrix();
  const { language } = useSettings();
  const lang: SupportedLanguage =
    language === "en" ? "en" : language === "pt" ? "pt" : "es";

  const handleClose = onClose || closeGenderOnboarding;

  const [selectedRole, setSelectedRole] = useState<RoleType>(
    () => myProfile.role || "Versatile"
  );
  const [selectedSeekingRoles, setSelectedSeekingRoles] = useState<RoleType[]>(
    () => (Array.isArray(myProfile.seekingRoles) ? myProfile.seekingRoles : [])
  );
  const [selectedInterests, setSelectedInterests] = useState<GenderInterest[]>(
    () =>
      myProfile.genderInterests && myProfile.genderInterests.length > 0
        ? myProfile.genderInterests
        : ["all"]
  );

  const isVisible = embedded || isGenderOnboardingOpen;
  const wasVisibleRef = useRef(false);

  useEffect(() => {
    if (isVisible && !wasVisibleRef.current) {
      setSelectedRole(myProfile.role || "Versatile");
      setSelectedSeekingRoles(
        Array.isArray(myProfile.seekingRoles) ? myProfile.seekingRoles : []
      );
      setSelectedInterests(
        myProfile.genderInterests && myProfile.genderInterests.length > 0
          ? myProfile.genderInterests
          : ["all"]
      );
    }
    wasVisibleRef.current = isVisible;
  }, [
    isVisible,
    myProfile.role,
    myProfile.seekingRoles,
    myProfile.genderInterests,
  ]);

  if (!isVisible) return null;

  const handleSelectMyRole = (role: RoleType) => {
    audioEngine.playPulse();
    setSelectedRole(role);
  };

  const handleToggleSeekingRole = (role: RoleType) => {
    audioEngine.playPulse();
    setSelectedSeekingRoles((prev) =>
      prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]
    );
  };

  const handleToggleInterest = (id: GenderInterest) => {
    audioEngine.playPulse();
    setSelectedInterests((prev) => {
      if (id === "all") {
        return ["all"];
      }
      const withoutAll = prev.filter((item) => item !== "all");
      const exists = withoutAll.includes(id);
      const next = exists
        ? withoutAll.filter((item) => item !== id)
        : [...withoutAll, id];
      return next.length === 0 ? ["all"] : next;
    });
  };

  const handleSave = () => {
    audioEngine.playPulse();
    updateMyProfile({
      role: selectedRole,
      seekingRoles: selectedSeekingRoles,
      genderInterests: selectedInterests,
      isProfileSetupComplete: true,
    });
    setFilters((prev) => ({
      ...prev,
      roles: selectedSeekingRoles,
      genderInterests: selectedInterests,
    }));
    markIntentOnboardingDone(currentUserUid);
    handleClose();
  };

  const handleSkip = () => {
    audioEngine.playPulse();
    updateMyProfile({ isProfileSetupComplete: true });
    markIntentOnboardingDone(currentUserUid);
    handleClose();
  };

  const isAllInterestsSelected = selectedInterests.includes("all");

  return (
    <BrutalistModal
      isOpen={embedded || isGenderOnboardingOpen}
      onClose={handleSkip}
      embedded={embedded}
      maxWidth="lg"
      title={
        <span className="inline-flex items-center gap-2">
          <Compass
            className="w-5 h-5 text-[var(--vessel-accent-ink)] shrink-0"
            aria-hidden="true"
          />
          <span>
            {pickLang(
              lang,
              "Configurá tu Radar en 10 segundos",
              "Set up your Radar in 10 seconds",
              "Configure seu Radar em 10 segundos"
            )}
          </span>
        </span>
      }
      subtitle={pickLang(
        lang,
        "Elegí tu rol, qué buscás y tus intereses. Queda como filtro inicial y podés cambiarlo o limpiarlo cuando quieras.",
        "Pick your role, who you're looking for, and your interests. Saved as default Radar filters—editable anytime.",
        "Escolha seu papel, o que procura e seus interesses. Fica como filtro padrão no Radar e pode mudar quando quiser."
      )}
    >
      <div className="space-y-4 pt-1 pb-2 max-w-2xl mx-auto">
        <AlertBanner
          tone="info"
          compact
          title={pickLang(
            lang,
            "Esto queda aplicado como filtro por defecto en tu Radar. Si querés ver todo, podés limpiarlo desde Filtros.",
            "Applied as your default Radar filter. Clear it anytime from Filters to browse everyone.",
            "Fica aplicado como filtro padrão no Radar. Você pode limpar nos Filtros quando quiser."
          )}
        />

        {/* 1. TU ROL */}
        <StealthCard
          tone="card"
          padding="md"
          radius="xl"
          elevated={false}
          className="space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <User
                className="w-4 h-4 text-[var(--vessel-accent-ink)]"
                aria-hidden="true"
              />
              <h2 className="text-sm font-sans font-bold text-glass-primary">
                {pickLang(lang, "1. Tu rol", "1. Your role", "1. Seu papel")}
              </h2>
            </div>
            <TacticalBadge variant="violet" size="xs">
              {getRoleDisplayLabel(selectedRole, lang)}
            </TacticalBadge>
          </div>

          <div
            className="flex flex-wrap gap-2"
            role="radiogroup"
            aria-label={pickLang(lang, "Tu rol", "Your role", "Seu papel")}
          >
            {ROLE_OPTIONS.map((opt) => {
              const roleKey = opt as RoleType;
              const isSelected = selectedRole === roleKey;
              return (
                <StealthChoiceChip
                  key={opt}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  label={getRoleDisplayLabel(roleKey, lang)}
                  selected={isSelected}
                  variant="violet"
                  activeStyle="solid"
                  size="sm"
                  soundEffect="none"
                  data-testid={`onboarding-my-role-${opt}`}
                  onClick={() => handleSelectMyRole(roleKey)}
                />
              );
            })}
          </div>
        </StealthCard>

        {/* 2. QUÉ ROL BUSCÁS */}
        <StealthCard
          tone="card"
          padding="md"
          radius="xl"
          elevated={false}
          className="space-y-3"
        >
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <Search
                className="w-4 h-4 text-[var(--vessel-sage-ink)]"
                aria-hidden="true"
              />
              <h2 className="text-sm font-sans font-bold text-glass-primary">
                {pickLang(
                  lang,
                  "2. ¿Qué rol buscás?",
                  "2. What role are you looking for?",
                  "2. Qual papel você procura?"
                )}
              </h2>
            </div>
            <TacticalBadge
              variant={selectedSeekingRoles.length === 0 ? "neutral" : "emerald"}
              size="xs"
            >
              {selectedSeekingRoles.length === 0
                ? pickLang(lang, "Todos los roles", "All roles", "Todos os papéis")
                : `${selectedSeekingRoles.length} ${pickLang(
                    lang,
                    "elegidos",
                    "selected",
                    "selecionados"
                  )}`}
            </TacticalBadge>
          </div>

          <div className="flex flex-wrap gap-2">
            <StealthChoiceChip
              type="button"
              label={pickLang(
                lang,
                "Todos los roles",
                "All roles",
                "Todos os papéis"
              )}
              selected={selectedSeekingRoles.length === 0}
              variant="emerald"
              activeStyle="solid"
              size="sm"
              soundEffect="none"
              data-testid="onboarding-seeking-all"
              onClick={() => {
                audioEngine.playPulse();
                setSelectedSeekingRoles([]);
              }}
            />
            {ROLE_OPTIONS.map((opt) => {
              const roleKey = opt as RoleType;
              const isSelected = selectedSeekingRoles.includes(roleKey);
              return (
                <StealthChoiceChip
                  key={opt}
                  type="button"
                  label={getRoleDisplayLabel(roleKey, lang)}
                  selected={isSelected}
                  variant="emerald"
                  activeStyle="solid"
                  size="sm"
                  soundEffect="none"
                  data-testid={`onboarding-seeking-role-${opt}`}
                  onClick={() => handleToggleSeekingRole(roleKey)}
                />
              );
            })}
          </div>
        </StealthCard>

        {/* 3. QUÉ INTERESES (GAY, BI, TRANS, ETC.) */}
        <StealthCard
          tone="card"
          padding="md"
          radius="xl"
          elevated={false}
          className="space-y-3"
        >
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <Heart
                className="w-4 h-4 text-[var(--vessel-amber-ink)]"
                aria-hidden="true"
              />
              <h2 className="text-sm font-sans font-bold text-glass-primary">
                {pickLang(
                  lang,
                  "3. ¿A quiénes querés ver?",
                  "3. Who do you want to see?",
                  "3. Quem você quer ver?"
                )}
              </h2>
            </div>
            <TacticalBadge
              variant={isAllInterestsSelected ? "neutral" : "amber"}
              size="xs"
            >
              {isAllInterestsSelected
                ? pickLang(lang, "Todos", "Everyone", "Todos")
                : `${selectedInterests.length} ${pickLang(
                    lang,
                    "marcados",
                    "selected",
                    "selecionados"
                  )}`}
            </TacticalBadge>
          </div>

          <div className="flex flex-wrap gap-2">
            {GENDER_INTEREST_OPTIONS.map((opt) => {
              const isSelected =
                opt.id === "all"
                  ? isAllInterestsSelected
                  : !isAllInterestsSelected &&
                    selectedInterests.includes(opt.id);

              return (
                <StealthChoiceChip
                  key={opt.id}
                  type="button"
                  label={opt.label}
                  selected={isSelected}
                  variant="amber"
                  activeStyle="solid"
                  size="sm"
                  soundEffect="none"
                  data-testid={`onboarding-interest-${opt.id}`}
                  onClick={() => handleToggleInterest(opt.id)}
                />
              );
            })}
          </div>
        </StealthCard>

        {/* ACCIONES */}
        <div className="pt-2 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
          <BrutalistButton
            type="button"
            variant="ghost"
            size="default"
            onClick={handleSkip}
            data-testid="onboarding-skip-btn"
            className="min-h-[44px] text-glass-secondary hover:text-glass-primary"
          >
            {pickLang(
              lang,
              "Saltar por ahora",
              "Skip for now",
              "Pular por enquanto"
            )}
          </BrutalistButton>

          <BrutalistButton
            type="button"
            variant="primary"
            size="default"
            onClick={handleSave}
            data-testid="onboarding-save-btn"
            className="min-h-[48px] px-6 shadow-violet-soft m3e-cta-breathe"
          >
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>
              {pickLang(
                lang,
                "Guardar y entrar al Radar",
                "Save & enter Radar",
                "Salvar e entrar no Radar"
              )}
            </span>
          </BrutalistButton>
        </div>
      </div>
    </BrutalistModal>
  );
};
