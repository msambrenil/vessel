"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useRouter } from "@/lib/navigation/router";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import {
  useAuth,
  useSettings,
  useRadarMatrix,
  useLogistics,
} from "@/context/VesselContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  YO_SOY_OPTIONS,
  HIV_STATUS_OPTIONS,
} from "@/data/mockProfiles";
import { GENDER_INTEREST_OPTIONS } from "@/data/genderCatalog";
import { ALL_ROLE_TYPES, getRoleDisplayLabel } from "@/data/roleActionCatalog";
import { pickLang } from "@/lib/i18n/localize";
import {
  GENDER_IDENTITY_OPTIONS,
  PRONOUN_OPTIONS,
} from "@/data/energyCatalog";
import {
  YoSoyType,
  HivStatusType,
  EnergyVibe,
  RoleType,
  GenderInterest,
} from "@/types/vessel";
import {
  PROFILE_INTENTIONS_CATALOG,
  isIntentionActive,
  matchesIntentionItem,
} from "@/data/intentCatalog";
import {
  User,
  UserCheck,
  Flame,
  Sparkles,
  Zap,
  CheckCircle2,
  Sliders,
  Users,
  RotateCcw,
  Edit3,
} from "lucide-react";
import {
  BrutalistButton,
  BrutalistInput,
  BrutalistSelect,
  BrutalistSwitch,
  SectionBlockHeader,
  StealthCard,
  TacticalBadge,
  StealthChoiceChip,
} from "@/components/ui";

export interface BioTabProps {
  children?: React.ReactNode;
}

export const BioTab: React.FC<BioTabProps> = ({ children }) => {
  const router = useRouter();
  const { myProfile, updateMyProfile } = useAuth();
  const { language, t, featureFlags } = useSettings();
  const duoModeEnabled = Boolean(featureFlags?.duoModeEnabled);
  const { filters } = useRadarMatrix();
  const { openDuoModal, myDuoLink } = useLogistics();

  const [savedStatus, setSavedStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [isManualSaving, setIsManualSaving] = useState(false);
  const [isManualSuccess, setIsManualSuccess] = useState(false);

  // Form states
  const [ageInput, setAgeInput] = useState<string>(
    myProfile.age && myProfile.age > 0 ? myProfile.age.toString() : ""
  );
  const [showAge, setShowAge] = useState<boolean>(myProfile.showAge ?? true);
  const [yoSoy, setYoSoy] = useState<YoSoyType>(myProfile.yoSoy || ("" as YoSoyType));
  const [hivStatus, setHivStatus] = useState<HivStatusType>(myProfile.hivStatus || ("" as HivStatusType));
  const [myRole, setMyRole] = useState<RoleType>(myProfile.role || ("" as RoleType));
  const [seekingRoles, setSeekingRoles] = useState<RoleType[]>(
    () => myProfile.seekingRoles || filters?.roles || []
  );
  const [myHeight, setMyHeight] = useState<number>(myProfile.heightCm || 0);
  const [myWeight, setMyWeight] = useState<number>(myProfile.weightKg || 0);

  const [genderIdentity, setGenderIdentity] = useState<string>(
    myProfile.genderIdentity || ""
  );
  const [pronouns, setPronouns] = useState<string>(
    myProfile.pronouns || ""
  );
  const [genderInterests, setGenderInterests] = useState<GenderInterest[]>(
    myProfile.genderInterests || []
  );
  const [energyVibes, setEnergyVibes] = useState<EnergyVibe[]>(
    myProfile.energyVibes || []
  );
  const [intentions, setIntentions] = useState<string[]>(
    () => myProfile.intentions || []
  );

  // Sync when profile hydrates or updates externally
  useEffect(() => {
    setAgeInput(myProfile.age && myProfile.age > 0 ? myProfile.age.toString() : "");
    setShowAge(myProfile.showAge ?? true);
    setYoSoy(myProfile.yoSoy || ("" as YoSoyType));
    setHivStatus(myProfile.hivStatus || ("" as HivStatusType));
    setMyRole(myProfile.role || ("" as RoleType));
    setSeekingRoles(myProfile.seekingRoles || filters?.roles || []);
    setMyHeight(myProfile.heightCm || 0);
    setMyWeight(myProfile.weightKg || 0);
    setGenderIdentity(myProfile.genderIdentity || "");
    setPronouns(myProfile.pronouns || "");
    setGenderInterests(myProfile.genderInterests || []);
    setEnergyVibes(myProfile.energyVibes || []);
    setIntentions(myProfile.intentions || []);
  }, [myProfile, filters]);

  const toggleGenderInterest = (interest: GenderInterest) => {
    audioEngine.playPulse();
    setGenderInterests((prev) =>
      prev.includes(interest) ? prev.filter((i) => i !== interest) : [...prev, interest]
    );
  };

  const buildProfilePayload = useCallback(() => {
    return {
      age: parseInt(ageInput) || 0,
      showAge,
      yoSoy,
      hivStatus,
      role: myRole,
      seekingRoles,
      heightCm: myHeight || 0,
      weightKg: myWeight || 0,
      genderIdentity,
      pronouns,
      genderInterests,
      desires: myProfile.desires || [],
      intentions,
      boundaries: myProfile.boundaries || [],
      energyVibes,
      isProfileCustomized: true,
    };
  }, [
    ageInput,
    showAge,
    yoSoy,
    hivStatus,
    myRole,
    seekingRoles,
    myHeight,
    myWeight,
    genderIdentity,
    pronouns,
    genderInterests,
    myProfile.desires,
    intentions,
    myProfile.boundaries,
    energyVibes,
  ]);

  const isDirty = useMemo(() => {
    const origAgeStr = myProfile.age && myProfile.age > 0 ? myProfile.age.toString() : "";
    if (ageInput !== origAgeStr) return true;
    if (showAge !== (myProfile.showAge ?? true)) return true;
    if ((yoSoy || "") !== (myProfile.yoSoy || "")) return true;
    if ((hivStatus || "") !== (myProfile.hivStatus || "")) return true;
    if ((myRole || "") !== (myProfile.role || "")) return true;

    const currentSeeking = seekingRoles.toSorted().join(",");
    const origSeeking = (myProfile.seekingRoles || []).toSorted().join(",");
    if (currentSeeking !== origSeeking) return true;

    if ((myHeight || 0) !== (myProfile.heightCm || 0)) return true;
    if ((myWeight || 0) !== (myProfile.weightKg || 0)) return true;
    if (genderIdentity !== (myProfile.genderIdentity || "")) return true;
    if (pronouns !== (myProfile.pronouns || "")) return true;

    const currentGenderInterests = genderInterests.toSorted().join(",");
    const origGenderInterests = (myProfile.genderInterests || []).toSorted().join(",");
    if (currentGenderInterests !== origGenderInterests) return true;

    const currentIntentions = intentions.toSorted().join(",");
    const origIntentions = (myProfile.intentions || []).toSorted().join(",");
    if (currentIntentions !== origIntentions) return true;

    const currentVibes = energyVibes.toSorted().join(",");
    const origVibes = (myProfile.energyVibes || []).toSorted().join(",");
    if (currentVibes !== origVibes) return true;

    return false;
  }, [
    ageInput,
    showAge,
    yoSoy,
    hivStatus,
    myRole,
    seekingRoles,
    myHeight,
    myWeight,
    genderIdentity,
    pronouns,
    genderInterests,
    intentions,
    energyVibes,
    myProfile,
  ]);

  // Flush pasivo únicamente al desmontar la vista si quedaron cambios sin guardar (cero loops reactivos)
  const latestPayloadRef = useRef<ReturnType<typeof buildProfilePayload> | null>(null);
  const isDirtyRef = useRef(false);

  useEffect(() => {
    latestPayloadRef.current = buildProfilePayload();
    isDirtyRef.current = isDirty;
  }, [buildProfilePayload, isDirty]);

  useEffect(() => {
    return () => {
      if (isDirtyRef.current && latestPayloadRef.current) {
        try {
          updateMyProfile(latestPayloadRef.current);
        } catch {
          // Fallback silencioso en desmontaje
        }
      }
    };
  }, [updateMyProfile]);

  const handleManualSave = () => {
    audioEngine.playSignalSent();
    setIsManualSaving(true);
    setSavedStatus("saving");
    const payload = buildProfilePayload();
    updateMyProfile(payload);
    setTimeout(() => {
      setIsManualSaving(false);
      setIsManualSuccess(true);
      setSavedStatus("saved");
      setTimeout(() => {
        setIsManualSuccess(false);
        setSavedStatus("idle");
      }, 2000);
    }, 400);
  };


  const handleResetForm = () => {
    audioEngine.playPulse();
    setAgeInput(myProfile.age && myProfile.age > 0 ? myProfile.age.toString() : "");
    setShowAge(myProfile.showAge ?? true);
    setYoSoy(myProfile.yoSoy || ("" as YoSoyType));
    setHivStatus(myProfile.hivStatus || ("" as HivStatusType));
    setMyRole(myProfile.role || ("" as RoleType));
    setSeekingRoles(myProfile.seekingRoles || filters?.roles || []);
    setMyHeight(myProfile.heightCm || 0);
    setMyWeight(myProfile.weightKg || 0);
    setGenderIdentity(myProfile.genderIdentity || "");
    setPronouns(myProfile.pronouns || "");
    setGenderInterests(myProfile.genderInterests || []);
    setEnergyVibes(myProfile.energyVibes || []);
    setIntentions(myProfile.intentions || []);
  };

  return (
    <div className="space-y-4 animate-fade-in select-none text-glass-primary">
      {/* 1. NOMBRE DE USUARIO / ALIAS EN VESSEL (Single Source of Truth) */}
      <StealthCard
        as="section"
        tone="card"
        padding="sm"
        radius="xl"
        className="flex items-center justify-between gap-3"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-primary/15 text-[var(--vessel-accent-ink)] flex items-center justify-center shrink-0">
            <User className="w-4.5 h-4.5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <span className="text-[11px] font-sans font-medium text-glass-secondary block">
              {t.account?.codenameLabel || "Nombre de Usuario"}
            </span>
            <span className="text-sm font-sans font-bold text-glass-primary truncate block">
              @{myProfile.codename || "VESSEL_USER"}
            </span>
          </div>
        </div>
        <BrutalistButton
          variant="secondary"
          size="compact"
          onClick={() => {
            audioEngine.playPulse();
            safeStartViewTransition(() => {
              router.push("/account?edit=codename");
            });
          }}
          className="text-glass-primary text-xs font-sans font-semibold flex items-center gap-1.5 shrink-0 min-h-[40px]"
        >
          <Edit3 className="w-3.5 h-3.5 text-[var(--vessel-accent-ink)]" aria-hidden="true" />
          <span>{pickLang(language, "Cambiar Alias", "Edit Alias", "Mudar Apelido")}</span>
        </BrutalistButton>
      </StealthCard>

      {/* 2. FÍSICO Y MEDIDAS */}
      <StealthCard
        as="section"
        id="bio-sec-fisico"
        tone="card"
        padding="md"
        radius="xl"
        className="space-y-4"
      >
        <SectionBlockHeader
          tone="primary"
          icon={<Sliders className="w-4.5 h-4.5" />}
          title={pickLang(language, "Físico y medidas", "Body & vitals", "Corpo e medidas")}
          subtitle={pickLang(
            language,
            "Tu cuerpo, altura y visibilidad de tu edad en el radar",
            "Body parameters and age visibility",
            "Seu corpo, medidas e visibilidade da sua idade no radar"
          )}
        />

        {/* Edad + Switch Mostrar Edad */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center border-t border-glass-rim/25 pt-3.5">
          <BrutalistInput
            label={t.account?.ageLabel || pickLang(language, "Edad", "Age", "Idade")}
            type="number"
            value={ageInput}
            onChange={(e) => setAgeInput(e.target.value)}
            placeholder={pickLang(language, "Ej: 28", "E.g. 28", "Ex: 28")}
            min={18}
            max={99}
          />

          <div className="satin-well-input rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2 min-h-[54px]">
            <div className="min-w-0">
              <span className="text-xs font-sans font-semibold text-glass-primary block truncate">
                {t.account?.showAgeLabel || pickLang(language, "Mostrar edad públicamente", "Show age publicly", "Mostrar idade publicamente")}
              </span>
              <span className="text-[11px] font-sans text-glass-secondary block truncate">
                {showAge
                  ? pickLang(language, "Visible en radar y tarjetas", "Visible on radar and cards", "Visível no radar e nos cards")
                  : pickLang(language, "Oculta a otros usuarios", "Hidden from other users", "Oculta para outros usuários")}
              </span>
            </div>
            <BrutalistSwitch
              checked={showAge}
              onChange={(checked) => {
                setShowAge(checked);
                audioEngine.playPulse();
              }}
              variant="violet"
              icon="eye"
              size="sm"
              aria-label={t.account?.showAgeLabel || pickLang(language, "Mostrar edad públicamente", "Show age publicly", "Mostrar idade publicamente")}
            />
          </div>
        </div>

        {/* Estatura + Contextura General (1-Tap) */}
        <div className="border-t border-glass-rim/25 pt-3.5 space-y-3.5">
          <div className="sm:max-w-[220px]">
            <BrutalistInput
              label={pickLang(language, "Altura (cm)", "Height (cm)", "Altura (cm)")}
              type="number"
              value={myHeight > 0 ? myHeight.toString() : ""}
              onChange={(e) => setMyHeight(parseInt(e.target.value) || 0)}
              placeholder={pickLang(language, "Ej: 178", "E.g. 178", "Ex: 178")}
              min={120}
              max={230}
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-sans font-semibold text-glass-primary">
                {pickLang(language, "Contextura física (1-tap):", "Body build (1-tap):", "Biotipo (1-tap):")}
              </label>
              {yoSoy && (
                <BrutalistButton
                  variant="ghost"
                  size="compact"
                  onClick={() => {
                    audioEngine.playPulse();
                    setYoSoy("" as YoSoyType);
                  }}
                  className="text-xs font-sans font-medium text-[var(--vessel-accent-ink)] min-h-[32px] px-2 h-auto"
                >
                  {pickLang(language, "Limpiar selección", "Clear selection", "Limpar seleção")}
                </BrutalistButton>
              )}
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              {[
                { label: "🏃 Atlético", val: "Atlético / Deportista" },
                { label: "💪 Grandote", val: "Musculoso / Gym" },
                { label: "⚡ Flaco", val: "Twink / Joven" },
                { label: "🐻 Oso", val: "Oso / Bear" },
                { label: "🐺 Peludo", val: "Nutria / Peludo" },
                { label: "🧔 Maduro", val: "Maduro / Daddy" },
                { label: "⛓️ Leather", val: "Leather / Arnés" },
                { label: "🐶 Pup", val: "Pup / Fetish" },
                { label: "👤 Discreto", val: "Discreto / Perfil bajo" },
                { label: "👑 Dominante", val: "Dominante / Amo" },
                { label: "🧎 Sumiso", val: "Sumiso / Entregado" },
                { label: "🔥 Morbo", val: "Morbo / Carnal" },
              ].map((build) => {
                const normalizedYoSoy = (yoSoy || "").trim().toLowerCase();
                const yoSoyTokens = normalizedYoSoy
                  .split(/\s*\/\s*/)
                  .map((token) => token.trim())
                  .filter(Boolean);
                const cleanBuildLabel = build.label
                  .replace(/^[\p{Extended_Pictographic}\uFE0F\u200D\s]+/u, "")
                  .trim()
                  .toLowerCase();
                const isSelected =
                  yoSoy === build.val ||
                  (normalizedYoSoy !== "" && yoSoyTokens.includes(cleanBuildLabel));
                return (
                  <StealthChoiceChip
                    key={build.val}
                    selected={isSelected}
                    variant="violet"
                    size="sm"
                    onClick={() => {
                      audioEngine.playPulse();
                      setYoSoy(isSelected ? ("" as YoSoyType) : (build.val as YoSoyType));
                    }}
                    label={build.label}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </StealthCard>

      {/* 3. IDENTIDAD, ROL Y SALUD */}
      <StealthCard
        as="section"
        id="bio-sec-rol-identidad"
        tone="card"
        padding="md"
        radius="xl"
        className="space-y-4"
      >
        <SectionBlockHeader
          tone="emerald"
          icon={<UserCheck className="w-4.5 h-4.5" />}
          title={pickLang(language, "Identidad, rol y salud", "Identity, role & health", "Identidade, posição e saúde")}
          subtitle={pickLang(
            language,
            "Cómo te identificás, tu dinámica sexual y estado preventivo",
            "How you identify, your sexual role and preventive status",
            "Como você se identifica, posição e status preventivo"
          )}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-glass-rim/25 pt-3.5">
          <BrutalistSelect
            label={t.account?.genderLabel || pickLang(language, "Identidad de Género", "Gender Identity", "Identidade de Gênero")}
            value={genderIdentity}
            onChange={(val) => setGenderIdentity(val)}
            placeholder={pickLang(language, "Seleccionar...", "Select...", "Selecionar...")}
            options={GENDER_IDENTITY_OPTIONS.map((g) => ({ value: g, label: g }))}
          />

          <BrutalistSelect
            label={t.account?.pronounsLabel || pickLang(language, "Pronombres", "Pronouns", "Pronomes")}
            value={pronouns}
            onChange={(val) => setPronouns(val)}
            placeholder={pickLang(language, "Seleccionar...", "Select...", "Selecionar...")}
            options={PRONOUN_OPTIONS.map((p) => ({ value: p, label: p }))}
          />

          <BrutalistSelect
            label={t.account?.roleLabel || pickLang(language, "Tu Rol", "Your Role", "Sua Posição")}
            value={myRole}
            onChange={(val) => setMyRole(val as RoleType)}
            placeholder={pickLang(language, "Definí tu rol...", "Set your role...", "Defina sua posição...")}
            options={ALL_ROLE_TYPES.map((r) => ({
              value: r,
              label: getRoleDisplayLabel(r, language, t),
            }))}
          />

          <BrutalistSelect
            label={t.account?.hivLabel || pickLang(language, "Salud Sexual & PrEP", "Sexual Health & PrEP", "Saúde Sexual & PrEP")}
            value={hivStatus}
            onChange={(val) => setHivStatus(val as HivStatusType)}
            placeholder={pickLang(language, "Seleccionar...", "Select...", "Selecionar...")}
            options={HIV_STATUS_OPTIONS.map((h) => ({
              value: h,
              label: h,
            }))}
          />
        </div>
      </StealthCard>

      {/* 4. AFINIDAD Y QUÉ PINTA HOY */}
      <StealthCard
        as="section"
        tone="card"
        padding="md"
        radius="xl"
        className="space-y-4"
      >
        <SectionBlockHeader
          tone="blood"
          icon={<Flame className="w-4.5 h-4.5" />}
          title={pickLang(language, "Afinidad y qué pinta hoy", "Affinity & what you're down for", "Afinidade e o que rola hoje")}
          subtitle={pickLang(
            language,
            "Tus intenciones de hoy, roles que buscás e intereses de encuentro",
            "Today's mood, seeking roles and who you want to connect with",
            "Suas intenções hoje, posições buscadas e interesses"
          )}
        />

        {/* ¿Qué pinta hoy? */}
        <div className="space-y-2.5 border-t border-glass-rim/25 pt-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-sans font-semibold text-glass-primary flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-[var(--vessel-accent-ink)]" aria-hidden="true" />
              <span>{pickLang(language, "¿Qué pinta hoy?", "What are you down for?", "O que rola hoje?")}</span>
            </span>
            <TacticalBadge variant={intentions.length > 0 ? "violet" : "neutral"} size="xs" className="tabular-nums">
              {intentions.length} {pickLang(language, "activas", "active", "ativas")}
            </TacticalBadge>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {PROFILE_INTENTIONS_CATALOG.map((pill) => {
              const isSelected = isIntentionActive(intentions, pill);
              return (
                <StealthChoiceChip
                  key={pill.id}
                  selected={isSelected}
                  variant="crimson"
                  size="sm"
                  onClick={() => {
                    audioEngine.playPulse();
                    const isCurrentlyActive = isIntentionActive(intentions, pill);
                    let next: string[];
                    if (isCurrentlyActive) {
                      next = intentions.filter((i) => !matchesIntentionItem(i, pill));
                    } else {
                      next = [...intentions, pill.id];
                    }
                    setIntentions(next);
                    updateMyProfile({ intentions: next });
                  }}
                  label={
                    <span>
                      {pill.icon}{" "}
                      {pickLang(
                        language,
                        pill.shortLabelEs || pill.labelEs,
                        pill.shortLabelEn || pill.labelEn,
                        pill.shortLabelEn || pill.labelEn
                      )}
                    </span>
                  }
                />
              );
            })}
          </div>
        </div>

        {/* Qué roles buscás */}
        <div className="space-y-2.5 border-t border-glass-rim/25 pt-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-sans font-semibold text-glass-primary flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-bloodNeon" aria-hidden="true" />
              <span>{pickLang(language, "Roles que buscás para encuentros", "Seeking roles", "Posições que você busca")}</span>
            </span>
            <BrutalistButton
              variant="ghost"
              size="compact"
              onClick={() => {
                audioEngine.playPulse();
                setSeekingRoles([]);
              }}
              className="text-xs font-sans font-medium text-[var(--vessel-crimson-ink)] min-h-[32px] px-2 flex items-center h-auto"
            >
              {seekingRoles.length === 0
                ? pickLang(language, "✓ Abierto a todos", "✓ Open to all", "✓ Aberto a todos")
                : pickLang(language, "Limpiar filtro", "Clear filter", "Limpar filtro")}
            </BrutalistButton>
          </div>

          <div className="flex flex-wrap gap-2">
            {ALL_ROLE_TYPES.map((role) => {
              const isSelected = seekingRoles.includes(role);
              const metaMap: Record<string, { icon: string; short: string }> = {
                Top: { icon: "⚡", short: "Activo" },
                "Vers Top": { icon: "🔼", short: "Versa Activo" },
                Versatile: { icon: "🔄", short: "Versa" },
                "Vers Bottom": { icon: "🔽", short: "Versa Pasivo" },
                Bottom: { icon: "🧎", short: "Pasivo" },
                Side: { icon: "🚫", short: "Side" },
                "Oral Focus": { icon: "👅", short: "Oral" },
                Dominant: { icon: "👑", short: "Dominante" },
                Submissive: { icon: "⛓️", short: "Sumiso" },
              };
              const meta = metaMap[role] || { icon: "⚡", short: role };
              return (
                <StealthChoiceChip
                  key={role}
                  selected={isSelected}
                  variant="crimson"
                  size="sm"
                  onClick={() => {
                    audioEngine.playPulse();
                    setSeekingRoles((prev) =>
                      prev.includes(role)
                        ? prev.filter((r) => r !== role)
                        : [...prev, role]
                    );
                  }}
                  label={`${meta.icon} ${language === "es" ? meta.short : getRoleDisplayLabel(role, language, t)}${isSelected ? " ✓" : ""}`}
                />
              );
            })}
          </div>
        </div>

        {/* Intereses de Encuentro */}
        <div className="space-y-2.5 border-t border-glass-rim/25 pt-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-sans font-semibold text-glass-primary flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[var(--vessel-accent-ink)]" aria-hidden="true" />
              <span>{pickLang(language, "Intereses de Encuentro", "Attracted To", "Interesses")}</span>
            </span>
            <span className="text-xs font-sans text-glass-secondary tabular-nums">
              {genderInterests.length} {pickLang(language, "marcados", "selected", "selecionados")}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {GENDER_INTEREST_OPTIONS.map((interest) => {
              const isSelected = genderInterests.includes(interest.id);
              return (
                <StealthChoiceChip
                  key={interest.id}
                  selected={isSelected}
                  variant="violet"
                  size="sm"
                  onClick={() => toggleGenderInterest(interest.id)}
                  label={
                    <span className="flex items-center gap-2">
                      <span className="text-base">{interest.emoji}</span>
                      <span className="truncate">{interest.label}</span>
                    </span>
                  }
                />
              );
            })}
          </div>
        </div>

        {/* Modo Dúo (controlado por Admin) */}
        {duoModeEnabled && (
          <div className="border-t border-glass-rim/25 pt-3.5 flex items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <Users className="w-4 h-4 text-[var(--vessel-accent-ink)] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="min-w-0 space-y-0.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-sans font-semibold text-glass-primary">
                    {pickLang(language, "Modo Dúo · Pareja", "Duo Mode", "Modo Dupla · Casal")}
                  </span>
                  <TacticalBadge variant={myDuoLink?.isLinked ? "violet" : "neutral"} size="xs">
                    {myDuoLink?.isLinked
                      ? pickLang(language, "Vinculado", "Linked", "Vinculado")
                      : pickLang(language, "Individual", "Solo", "Individual")}
                  </TacticalBadge>
                </div>
                <p className="text-[11px] font-sans text-glass-secondary truncate">
                  {myDuoLink?.isLinked
                    ? `@${myDuoLink.partnerCodename}`
                    : pickLang(
                        language,
                        "Mostrate en pareja en el radar y reciban juntos",
                        "Link partner profile",
                        "Apareça em casal no radar e recebam juntos"
                      )}
                </p>
              </div>
            </div>

            <BrutalistButton
              variant={myDuoLink?.isLinked ? "secondary" : "ghost"}
              size="compact"
              onClick={openDuoModal}
              className="shrink-0 min-h-[40px]"
            >
              {myDuoLink?.isLinked
                ? pickLang(language, "Gestionar", "Manage", "Gerenciar")
                : pickLang(language, "+ Vincular", "+ Link", "+ Vincular")}
            </BrutalistButton>
          </div>
        )}
      </StealthCard>

      {children}

      {/* Barra flotante si hay cambios sin guardar */}
      {(isDirty || savedStatus === "saved") && (
        <div className="sticky bottom-20 z-40 pt-2 animate-fade-in">
          <div
            data-testid="bio-unsaved-changes-bar"
            className={`rounded-2xl p-3 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 transition-colors ${
              savedStatus === "saved" && !isDirty
                ? "satin-surface-card bg-emerald-500/15 ring-1 ring-inset ring-emerald-500/35 shadow-card-elevation"
                : "liquid-glass-chrome border-0 ring-1 ring-inset ring-glass-rim shadow-glass-chrome"
            }`}
          >
            <div className="flex items-center gap-2 min-w-0 pl-1">
              <span
                className={`w-2 h-2 rounded-full flex-shrink-0 ${
                  savedStatus === "saved" && !isDirty
                    ? "bg-[var(--vessel-sage-ink)]"
                    : "bg-[var(--vessel-amber-ink)] animate-pulse"
                }`}
              />
              <span
                className={`text-xs font-sans font-semibold truncate ${
                  savedStatus === "saved" && !isDirty
                    ? "text-[var(--vessel-sage-ink)]"
                    : "text-glass-primary"
                }`}
              >
                {savedStatus === "saved" && !isDirty
                  ? (t.account?.savedSuccess || "¡Perfil guardado!")
                  : (t.account?.unsavedChangesLabel || "Tenés cambios sin guardar")}
              </span>
            </div>
            {isDirty && (
              <div className="flex items-center gap-2 flex-shrink-0 ml-auto">
                <BrutalistButton
                  variant="ghost"
                  size="sm"
                  onClick={handleResetForm}
                  className="min-h-[44px] text-xs text-glass-secondary hover:text-glass-primary"
                >
                  <RotateCcw className="w-3.5 h-3.5 mr-1" />
                  <span>{t.account?.discardBtn || "Descartar"}</span>
                </BrutalistButton>
                <BrutalistButton
                  variant="primary"
                  size="sm"
                  onClick={handleManualSave}
                  isSaving={isManualSaving}
                  isSuccess={isManualSuccess}
                  savingText={pickLang(language, "Guardando...", "Saving...", "Salvando...")}
                  successText={pickLang(language, "¡Guardado!", "Saved!", "Salvo!")}
                  data-testid="bio-save-changes-btn"
                  className={`min-h-[44px] text-xs shadow-violet-soft ${
                    !isManualSaving && !isManualSuccess ? "m3e-cta-breathe" : ""
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4 mr-1" />
                  <span>{t.account?.saveNowBtn || pickLang(language, "Guardar cambios", "Save Changes", "Salvar alterações")}</span>
                </BrutalistButton>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
