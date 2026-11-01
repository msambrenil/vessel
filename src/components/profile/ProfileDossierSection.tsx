"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import { ProfileDossier, ProfileRankingTier } from "@/types/vessel";
import { useDiary, useSettings } from "@/context/VesselContext";
import {
  PRESET_RED_FLAGS,
  PRESET_GREEN_FLAGS,
  RANKING_TIER_CONFIG,
  DOSSIER_VERDICT_CONFIG,
} from "@/data/dossierCatalog";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  Lock,
  Star,
  Flame,
  ShieldAlert,
  ShieldCheck,
  Tag,
  Plus,
  X,
  Save,
  Trash2,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Sparkles,
  Info,
} from "lucide-react";
import { BrutalistTextarea, BrutalistButton } from "@/components/ui";

interface ProfileDossierSectionProps {
  profileId: string;
  profileCodename: string;
}

export const ProfileDossierSection: React.FC<ProfileDossierSectionProps> = ({
  profileId,
  profileCodename,
}) => {
  const { getProfileDossier, saveProfileDossier, deleteProfileDossier } = useDiary();
  const { t, language } = useSettings();

  const dossier = getProfileDossier(profileId);

  const [isOpen, setIsOpen] = useState<boolean>(true);
  const [customAlias, setCustomAlias] = useState<string>(dossier?.customAlias || "");
  const [privateNotes, setPrivateNotes] = useState<string>(dossier?.privateNotes || "");
  const [rating, setRating] = useState<number | undefined>(dossier?.rating);
  const [rankingTier, setRankingTier] = useState<ProfileRankingTier | undefined>(
    dossier?.rankingTier
  );
  const [redFlags, setRedFlags] = useState<string[]>(dossier?.redFlags || []);
  const [greenFlags, setGreenFlags] = useState<string[]>(dossier?.greenFlags || []);

  const [customRedFlagInput, setCustomRedFlagInput] = useState<string>("");
  const [customGreenFlagInput, setCustomGreenFlagInput] = useState<string>("");
  const [showSavedFeedback, setShowSavedFeedback] = useState<boolean>(false);
  const [hoverRating, setHoverRating] = useState<number | null>(null);

  // Sincronizar si cambia el profileId
  useEffect(() => {
    const current = getProfileDossier(profileId);
    setCustomAlias(current?.customAlias || "");
    setPrivateNotes(current?.privateNotes || "");
    setRating(current?.rating);
    setRankingTier(current?.rankingTier);
    setRedFlags(current?.redFlags || []);
    setGreenFlags(current?.greenFlags || []);
  }, [profileId, getProfileDossier]);

  // Manejar guardado
  const handleSave = (customUpdates?: Partial<ProfileDossier>) => {
    audioEngine.playSubBass(52, 0.12);
    
    const payload: Partial<ProfileDossier> = {
      customAlias: customUpdates?.customAlias !== undefined ? customUpdates.customAlias : customAlias.trim() || undefined,
      privateNotes: customUpdates?.privateNotes !== undefined ? customUpdates.privateNotes : privateNotes.trim() || undefined,
      rating: customUpdates?.rating !== undefined ? customUpdates.rating : rating,
      rankingTier: customUpdates?.rankingTier !== undefined ? customUpdates.rankingTier : rankingTier,
      redFlags: customUpdates?.redFlags !== undefined ? customUpdates.redFlags : redFlags,
      greenFlags: customUpdates?.greenFlags !== undefined ? customUpdates.greenFlags : greenFlags,
    };

    saveProfileDossier(profileId, payload);
    setShowSavedFeedback(true);
    setTimeout(() => setShowSavedFeedback(false), 2500);
  };

  // Toggle de bandera roja
  const toggleRedFlag = (flagLabel: string) => {
    audioEngine.playSubBass(45, 0.08);
    const updated = redFlags.includes(flagLabel)
      ? redFlags.filter((f) => f !== flagLabel)
      : [...redFlags, flagLabel];
    setRedFlags(updated);
    handleSave({ redFlags: updated });
  };

  // Añadir bandera roja personalizada
  const addCustomRedFlag = () => {
    const trimmed = customRedFlagInput.trim();
    if (!trimmed) return;
    if (!redFlags.includes(trimmed)) {
      audioEngine.playSubBass(48, 0.1);
      const updated = [...redFlags, trimmed];
      setRedFlags(updated);
      handleSave({ redFlags: updated });
    }
    setCustomRedFlagInput("");
  };

  // Toggle de bandera verde
  const toggleGreenFlag = (flagLabel: string) => {
    audioEngine.playSubBass(65, 0.08);
    const updated = greenFlags.includes(flagLabel)
      ? greenFlags.filter((f) => f !== flagLabel)
      : [...greenFlags, flagLabel];
    setGreenFlags(updated);
    handleSave({ greenFlags: updated });
  };

  // Añadir bandera verde personalizada
  const addCustomGreenFlag = () => {
    const trimmed = customGreenFlagInput.trim();
    if (!trimmed) return;
    if (!greenFlags.includes(trimmed)) {
      audioEngine.playSubBass(70, 0.1);
      const updated = [...greenFlags, trimmed];
      setGreenFlags(updated);
      handleSave({ greenFlags: updated });
    }
    setCustomGreenFlagInput("");
  };

  // Seleccionar rating / veredicto
  const handleSelectRating = (stars: number) => {
    audioEngine.playSubBass(55 + stars * 4, 0.1);
    const nextRating = rating === stars ? undefined : stars;
    const tierMap: Record<number, ProfileRankingTier> = { 5: "S", 4: "A", 3: "B", 2: "D", 1: "F" };
    const nextTier = nextRating ? tierMap[nextRating] : undefined;
    setRating(nextRating);
    setRankingTier(nextTier);
    handleSave({ rating: nextRating, rankingTier: nextTier });
  };

  // Borrar dossier completo
  const handleDelete = () => {
    if (window.confirm(t.dossier.deleteConfirm)) {
      audioEngine.playSubBass(40, 0.2);
      deleteProfileDossier(profileId);
      setCustomAlias("");
      setPrivateNotes("");
      setRating(undefined);
      setRankingTier(undefined);
      setRedFlags([]);
      setGreenFlags([]);
      setShowSavedFeedback(false);
    }
  };

  const hasAnyData = !!(
    customAlias ||
    privateNotes ||
    rating ||
    rankingTier ||
    redFlags.length > 0 ||
    greenFlags.length > 0
  );

  const activeRating = hoverRating !== null ? hoverRating : rating;

  return (
    <section className="satin-surface-card rounded-2xl border-none overflow-hidden shadow-card text-glass-primary transition-all">
      {/* CABECERA COLAPSABLE CON BADGE CONFIDENCIAL */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => setIsOpen(!isOpen)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setIsOpen(!isOpen);
          }
        }}
        className="p-4 flex items-center justify-between cursor-pointer hover:bg-glass-card/10 transition-all select-none border-0"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="p-2 rounded-xl bg-electricViolet/10 border-0 text-electricViolet-glow shadow-violet-soft flex-shrink-0">
            <Lock className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-xs font-bold text-glass-primary uppercase tracking-wider font-mono">
                {t.dossier.title}
              </h2>
              {hasAnyData && (
                <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-electricViolet/20 text-electricViolet-glow border-0 shadow-sm">
                  {language === "es" ? "ACTIVO" : "ACTIVE"}
                </span>
              )}
            </div>
            <p className="text-[11px] text-glass-secondary truncate mt-0.5">
              {t.dossier.subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {rating && (
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-black border-0 shadow-sm ${DOSSIER_VERDICT_CONFIG[rating].badgeColor}`}
            >
              {DOSSIER_VERDICT_CONFIG[rating].icon} {DOSSIER_VERDICT_CONFIG[rating].shortTag[language]}
            </span>
          )}
          <BrutalistButton
            type="button"
            variant="surface"
            size="compact-icon"
            aria-label={isOpen ? "Colapsar sección" : "Expandir sección"}
            onClick={() => setIsOpen(!isOpen)}
            className="rounded-[10px] text-glass-secondary hover:text-glass-primary"
          >
            {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </BrutalistButton>
        </div>
      </div>

      {/* CONTENIDO EXPANDIBLE */}
      {isOpen && (
        <div className="p-4 space-y-5">
          
          {/* AVISO DE PRIVACIDAD CRIPTOGRÁFICA */}
          <div className="flex items-start gap-2.5 p-3 rounded-[14px] satin-well-input border-none shadow-sm text-[11px] text-glass-secondary">
            <Info className="w-4 h-4 text-electricViolet-glow flex-shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              {t.dossier.privacyNotice}
            </p>
          </div>

          {/* 1. APODO / NOMBRE PERSONALIZADO */}
          <div className="space-y-1.5">
            <label
              htmlFor={`alias-${profileId}`}
              className="text-xs font-semibold text-glass-secondary flex items-center gap-1.5"
            >
              <Tag className="w-3.5 h-3.5 text-electricViolet-glow" />
              <span>{t.dossier.customAliasLabel}</span>
            </label>
            <div className="relative">
              <input
                id={`alias-${profileId}`}
                type="text"
                value={customAlias}
                onChange={(e) => setCustomAlias(e.target.value)}
                onBlur={() => handleSave()}
                placeholder={t.dossier.customAliasPlaceholder}
                className="w-full satin-well-input border-none shadow-inner rounded-[14px] px-3.5 py-2.5 text-xs text-glass-primary placeholder-glass-muted font-sans focus:outline-none focus:ring-1 focus:ring-electricViolet transition-all"
              />
              {customAlias && (
                <BrutalistButton
                  type="button"
                  variant="surface"
                  size="compact-icon"
                  onClick={() => {
                    setCustomAlias("");
                    handleSave({ customAlias: undefined });
                  }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-glass-secondary hover:text-glass-primary rounded-[10px]"
                >
                  <X className="w-3.5 h-3.5" />
                </BrutalistButton>
              )}
            </div>
            {customAlias && (
              <div className="text-[10px] text-electricViolet-glow font-mono flex items-center gap-1 pl-1">
                <span>👁️ {t.dossier.aliasBadgePrefix}</span>
                <span className="font-bold text-glass-primary satin-well-input px-1.5 py-0.5 rounded border-none">
                  {customAlias}
                </span>
                <span className="text-glass-muted">({profileCodename})</span>
              </div>
            )}
          </div>

          {/* 2. QUÍMICA & CALIFICACIÓN (100% LIMPIO Y UNIFICADO) */}
          <div className="space-y-3 pt-1 border-0">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-glass-secondary uppercase tracking-wider flex items-center gap-1.5 font-mono">
                <Flame className="w-3.5 h-3.5 text-bloodNeon fill-bloodNeon" />
                <span>{t.dossier.rankingLabel}</span>
              </span>
              {activeRating && (
                <span className="text-[11px] font-mono font-bold text-glass-primary">
                  {activeRating}/5 ★
                </span>
              )}
            </div>

            {/* Selector de 1 a 5 Estrellas Interactivas con Feedback Semántico */}
            <div className="p-4 rounded-2xl satin-well-input border-none flex flex-col items-center justify-center gap-3 shadow-inner">
              <div className="flex items-center justify-center gap-2.5 sm:gap-3.5">
                {[1, 2, 3, 4, 5].map((starNum) => {
                  const isFilled = activeRating !== undefined && activeRating !== null && starNum <= activeRating;
                  return (
                    <BrutalistButton
                      key={starNum}
                      type="button"
                      variant="surface"
                      size="compact-icon"
                      onClick={() => handleSelectRating(starNum)}
                      onMouseEnter={() => setHoverRating(starNum)}
                      onMouseLeave={() => setHoverRating(null)}
                      aria-label={`Calificar con ${starNum} estrellas`}
                      className="rounded-full hover:bg-white/10 active:scale-90 transition-all p-2 group"
                    >
                      <Star
                        className={`w-6 h-6 sm:w-7 sm:h-7 transition-transform duration-200 ${
                          isFilled
                            ? "fill-amber-400 text-amber-400 scale-110 drop-shadow-[0_0_12px_rgba(245,158,11,0.8)]"
                            : "text-neutral-600 group-hover:text-neutral-400 group-hover:scale-105"
                        }`}
                      />
                    </BrutalistButton>
                  );
                })}
              </div>

              {/* Resumen dinámico del veredicto */}
              <div className="text-center min-h-[24px] flex items-center justify-center">
                {activeRating && DOSSIER_VERDICT_CONFIG[activeRating] ? (
                  <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold font-mono bg-white/5 border-0 shadow-sm animate-in fade-in">
                    <span>{DOSSIER_VERDICT_CONFIG[activeRating].icon}</span>
                    <span className={DOSSIER_VERDICT_CONFIG[activeRating].textColor}>
                      {DOSSIER_VERDICT_CONFIG[activeRating].title[language]}
                    </span>
                    <span className="text-neutral-400 font-normal text-[11px] hidden sm:inline">
                      — {DOSSIER_VERDICT_CONFIG[activeRating].description[language]}
                    </span>
                  </div>
                ) : (
                  <span className="text-xs text-neutral-500 font-mono">
                    {t.dossier.stars.unrated}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* 3. RED FLAGS (ALERTAS PREVENTIVAS) */}
          <div className="space-y-2.5 pt-1 border-0">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-bloodNeon uppercase tracking-wider flex items-center gap-1.5 font-mono">
                <ShieldAlert className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>{t.dossier.redFlagsLabel}</span>
              </span>
              {redFlags.length > 0 && (
                <span className="text-[10px] font-mono font-bold text-bloodNeon bg-bloodNeon/15 border-0 shadow-sm px-2 py-0.5 rounded-full">
                  {redFlags.length} {language === "es" ? "alertas" : "warnings"}
                </span>
              )}
            </div>
            <p className="text-[11px] text-neutral-400">
              {t.dossier.redFlagsSub}
            </p>

            {/* Presets Rápidos de Red Flags */}
            <div className="flex flex-wrap gap-1.5">
              {PRESET_RED_FLAGS.map((preset) => {
                const label = preset.label[language];
                const isSelected = redFlags.includes(label);
                return (
                  <BrutalistButton
                    key={preset.id}
                    type="button"
                    variant="surface"
                    size="xs"
                    onClick={() => toggleRedFlag(label)}
                    className={`rounded-[10px] text-xs font-medium transition-all flex items-center gap-1.5 ${
                      isSelected
                        ? "bg-bloodNeon text-white shadow-blood-glow font-semibold"
                        : "satin-well-input text-glass-secondary hover:text-glass-primary"
                    }`}
                  >
                    <span>{preset.icon || "🚩"}</span>
                    <span>{label}</span>
                    {isSelected && <X className="w-3.5 h-3.5 ml-0.5 stroke-[2.5]" />}
                  </BrutalistButton>
                );
              })}
            </div>

            {/* Input para agregar Red Flag personalizada */}
            <div className="flex gap-2">
              <input
                type="text"
                value={customRedFlagInput}
                onChange={(e) => setCustomRedFlagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addCustomRedFlag();
                  }
                }}
                placeholder={t.dossier.customFlagPlaceholder}
                className="flex-1 satin-well-input border-none shadow-inner rounded-[14px] px-3.5 py-2 text-xs text-glass-primary placeholder-glass-muted font-sans focus:outline-none focus:ring-1 focus:ring-bloodNeon transition-all"
              />
              <BrutalistButton
                type="button"
                variant="crimson"
                size="compact-icon"
                onClick={addCustomRedFlag}
                disabled={!customRedFlagInput.trim()}
                aria-label="Agregar bandera roja"
                className="rounded-[14px] min-w-[44px] min-h-[44px]"
              >
                <Plus className="w-4 h-4" />
              </BrutalistButton>
            </div>
          </div>

          {/* 4. GREEN FLAGS (PUNTOS A FAVOR) */}
          <div className="space-y-2.5 pt-1 border-0">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>{t.dossier.greenFlagsLabel}</span>
              </span>
              {greenFlags.length > 0 && (
                <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/15 border-0 shadow-sm px-2 py-0.5 rounded-full">
                  {greenFlags.length} {language === "es" ? "puntos" : "points"}
                </span>
              )}
            </div>
            <p className="text-[11px] text-glass-secondary">
              {t.dossier.greenFlagsSub}
            </p>

            {/* Presets Rápidos de Green Flags */}
            <div className="flex flex-wrap gap-1.5">
              {PRESET_GREEN_FLAGS.map((preset) => {
                const label = preset.label[language];
                const isSelected = greenFlags.includes(label);
                return (
                  <BrutalistButton
                    key={preset.id}
                    type="button"
                    variant="surface"
                    size="xs"
                    onClick={() => toggleGreenFlag(label)}
                    className={`rounded-[10px] text-xs font-medium transition-all flex items-center gap-1.5 ${
                      isSelected
                        ? "bg-emerald-500/25 text-emerald-100 shadow-mint-glow font-bold ring-1 ring-emerald-400/40"
                        : "satin-well-input text-glass-secondary hover:text-glass-primary"
                    }`}
                  >
                    <span>{preset.icon || "🟢"}</span>
                    <span>{label}</span>
                    {isSelected && <X className="w-3.5 h-3.5 ml-0.5 stroke-[2.5] text-emerald-300" />}
                  </BrutalistButton>
                );
              })}
            </div>

            {/* Input para agregar Green Flag personalizada */}
            <div className="flex gap-2">
              <input
                type="text"
                value={customGreenFlagInput}
                onChange={(e) => setCustomGreenFlagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addCustomGreenFlag();
                  }
                }}
                placeholder={t.dossier.customFlagPlaceholder}
                className="flex-1 satin-well-input border-none shadow-inner rounded-[14px] px-3.5 py-2 text-xs text-glass-primary placeholder-glass-muted font-sans focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all"
              />
              <BrutalistButton
                type="button"
                variant="mint"
                size="compact-icon"
                onClick={addCustomGreenFlag}
                disabled={!customGreenFlagInput.trim()}
                aria-label="Agregar bandera verde"
                className="rounded-[14px] min-w-[44px] min-h-[44px]"
              >
                <Plus className="w-4 h-4" />
              </BrutalistButton>
            </div>
          </div>

          {/* 5. NOTAS PRIVADAS & AGENDA */}
          <div className="space-y-1.5 pt-1 border-0">
            <BrutalistTextarea
              id={`notes-${profileId}`}
              label={t.dossier.privateNotesLabel}
              rows={4}
              value={privateNotes}
              onChange={(e) => setPrivateNotes(e.target.value)}
              onBlur={() => handleSave()}
              placeholder={t.dossier.privateNotesPlaceholder}
              hint={showSavedFeedback ? `✓ ${t.dossier.savedToast}` : undefined}
            />
          </div>

          {/* BOTONES DE ACCIÓN */}
          <div className="flex items-center justify-between gap-2 pt-2">
            {hasAnyData ? (
              <BrutalistButton
                type="button"
                variant="crimson"
                size="sm"
                onClick={handleDelete}
                className="rounded-[14px] text-xs font-semibold flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{t.dossier.deleteBtn}</span>
              </BrutalistButton>
            ) : <div />}

            <BrutalistButton
              type="button"
              variant="primary"
              size="sm"
              onClick={() => handleSave()}
              className="rounded-[14px] text-xs font-semibold flex items-center gap-1.5 ml-auto"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{t.dossier.saveBtn}</span>
            </BrutalistButton>
          </div>
        </div>
      )}
    </section>
  );
};
