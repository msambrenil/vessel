"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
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
  MOBILITY_OPTIONS,
  HIV_STATUS_OPTIONS,
} from "@/data/mockProfiles";
import { GENDER_INTEREST_OPTIONS } from "@/data/genderCatalog";
import {
  getActiveKinks,
  KINKS_UPDATED_EVENT,
  getKinkLocalizedLabel,
  getYoSoyLocalizedLabel,
} from "@/lib/kinks/kinkAdminService";
import { ALL_ROLE_TYPES, getRoleDisplayLabel } from "@/data/roleActionCatalog";
import {
  GENDER_IDENTITY_OPTIONS,
  PRONOUN_OPTIONS,
  INTENTION_OPTIONS,
  BOUNDARY_OPTIONS,
  ENERGY_VIBE_CATALOG,
  DESIRE_OPTIONS,
  KinkItemDefinition,
} from "@/data/energyCatalog";
import {
  YoSoyType,
  MobilityType,
  HivStatusType,
  EnergyVibe,
  RoleType,
  GenderInterest,
} from "@/types/vessel";
import {
  PROFILE_INTENTIONS_CATALOG,
  isIntentionActive,
} from "@/data/intentCatalog";
import {
  User,
  X,
  Flame,
  Sparkles,
  Zap,
  ShieldCheck,
  CheckCircle2,
  Sliders,
  Users,
  Heart,
  RotateCcw,
  AtSign,
  Edit3,
  Smartphone,
  Search,
  ChevronRight,
} from "lucide-react";
import {
  BrutalistButton,
  BrutalistInput,
  BrutalistSelect,
  BrutalistSwitch,
  SectionHeroHeader,
  TacticalBadge,
  StealthChoiceChip,
} from "@/components/ui";

export interface BioTabProps {
  children?: React.ReactNode;
}

const KINK_CATEGORIES = [
  { id: "all", label: "Todos", emoji: "⚡" },
  { id: "dynamics", label: "Dinámicas & Cruising", emoji: "😈" },
  { id: "bdsm", label: "BDSM & Poder", emoji: "⛓️" },
  { id: "sensual", label: "Sensual & Tacto", emoji: "🕯️" },
  { id: "roleplay", label: "Roleplay & Fantasías", emoji: "🎭" },
  { id: "gear", label: "Gear & Indumentaria", emoji: "🥾" },
  { id: "safety", label: "Salud & Cuidados", emoji: "🛡️" },
  { id: "bodily", label: "Corporal & Scent", emoji: "👃" },
];

export const BioTab: React.FC<BioTabProps> = ({ children }) => {
  const router = useRouter();
  const { myProfile, updateMyProfile } = useAuth();
  const { language, t } = useSettings();
  const { filters, setFilters } = useRadarMatrix();
  const { openDuoModal, myDuoLink, updateMyHostCard } = useLogistics();

  const [savedStatus, setSavedStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [isManualSaving, setIsManualSaving] = useState(false);
  const [isManualSuccess, setIsManualSuccess] = useState(false);

  // Form states
  const [myKinks, setMyKinks] = useState<string[]>(() => myProfile.kinks || []);
  const [kinksCatalog, setKinksCatalog] = useState<KinkItemDefinition[]>(() => getActiveKinks());
  const [selectedKinkCategory, setSelectedKinkCategory] = useState<string>("all");
  const [kinkSearchQuery, setKinkSearchQuery] = useState<string>("");
  const [ageInput, setAgeInput] = useState<string>(
    myProfile.age && myProfile.age > 0 ? myProfile.age.toString() : ""
  );
  const [showAge, setShowAge] = useState<boolean>(myProfile.showAge ?? true);
  const [instagramHandle, setInstagramHandle] = useState<string>(
    myProfile.instagramHandle || ""
  );
  const [telegramHandle, setTelegramHandle] = useState<string>(
    myProfile.telegramHandle || ""
  );
  const [twitterHandle, setTwitterHandle] = useState<string>(
    myProfile.twitterHandle || ""
  );
  const [phone, setPhone] = useState<string>(myProfile.phone || "");
  const [yoSoy, setYoSoy] = useState<YoSoyType>(myProfile.yoSoy || ("" as YoSoyType));
  const [mobility, setMobility] = useState<MobilityType>(myProfile.mobility || ("" as MobilityType));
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
    setInstagramHandle(myProfile.instagramHandle || "");
    setTelegramHandle(myProfile.telegramHandle || "");
    setTwitterHandle(myProfile.twitterHandle || "");
    setPhone(myProfile.phone || "");
    setYoSoy(myProfile.yoSoy || ("" as YoSoyType));
    setMobility(myProfile.mobility || ("" as MobilityType));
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
    setMyKinks(myProfile.kinks || []);
  }, [myProfile, filters]);

  useEffect(() => {
    const handleKinksUpdate = () => {
      setKinksCatalog(getActiveKinks());
    };
    window.addEventListener(KINKS_UPDATED_EVENT, handleKinksUpdate);
    return () => window.removeEventListener(KINKS_UPDATED_EVENT, handleKinksUpdate);
  }, []);

  const filteredKinksCatalog = useMemo(() => {
    return kinksCatalog.filter((kink) => {
      if (selectedKinkCategory !== "all" && kink.category !== selectedKinkCategory) {
        return false;
      }
      if (kinkSearchQuery.trim()) {
        const q = kinkSearchQuery.toLowerCase().trim();
        const localized = getKinkLocalizedLabel(kink.id, t, kink.name).toLowerCase();
        const name = (kink.name || "").toLowerCase();
        const desc = (kink.description || "").toLowerCase();
        return localized.includes(q) || name.includes(q) || desc.includes(q);
      }
      return true;
    });
  }, [kinksCatalog, selectedKinkCategory, kinkSearchQuery, t]);

  const toggleKink = (kinkId: string) => {
    audioEngine.playPulse();
    setMyKinks((prev) =>
      prev.includes(kinkId) ? prev.filter((id) => id !== kinkId) : [...prev, kinkId]
    );
  };

  const toggleGenderInterest = (interest: GenderInterest) => {
    audioEngine.playPulse();
    setGenderInterests((prev) =>
      prev.includes(interest) ? prev.filter((i) => i !== interest) : [...prev, interest]
    );
  };

  const toggleEnergyVibe = (vibe: EnergyVibe) => {
    audioEngine.playPulse();
    setEnergyVibes((prev) =>
      prev.includes(vibe) ? prev.filter((v) => v !== vibe) : [...prev, vibe]
    );
  };

  const buildProfilePayload = useCallback(() => {
    return {
      age: parseInt(ageInput) || 0,
      showAge,
      instagramHandle: instagramHandle.trim().replace(/^@/, ""),
      telegramHandle: telegramHandle.trim().replace(/^@/, ""),
      twitterHandle: twitterHandle.trim().replace(/^@/, ""),
      phone: phone.trim(),
      yoSoy,
      mobility,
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
      kinks: myKinks,
      isProfileCustomized: true,
    };
  }, [
    ageInput,
    showAge,
    instagramHandle,
    telegramHandle,
    twitterHandle,
    phone,
    yoSoy,
    mobility,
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
    myKinks,
  ]);

  const isDirty = useMemo(() => {
    const origAgeStr = myProfile.age && myProfile.age > 0 ? myProfile.age.toString() : "";
    if (ageInput !== origAgeStr) return true;
    if (showAge !== (myProfile.showAge ?? true)) return true;
    if (twitterHandle.trim().replace(/^@/, "") !== (myProfile.twitterHandle || "").replace(/^@/, "")) return true;
    if (instagramHandle.trim().replace(/^@/, "") !== (myProfile.instagramHandle || "").replace(/^@/, "")) return true;
    if (telegramHandle.trim().replace(/^@/, "") !== (myProfile.telegramHandle || "").replace(/^@/, "")) return true;
    if (phone.trim() !== (myProfile.phone || "").trim()) return true;
    if ((yoSoy || "") !== (myProfile.yoSoy || "")) return true;
    if ((mobility || "") !== (myProfile.mobility || "")) return true;
    if ((hivStatus || "") !== (myProfile.hivStatus || "")) return true;
    if ((myRole || "") !== (myProfile.role || "")) return true;

    const currentSeeking = [...seekingRoles].sort().join(",");
    const origSeeking = [...(myProfile.seekingRoles || [])].sort().join(",");
    if (currentSeeking !== origSeeking) return true;

    if ((myHeight || 0) !== (myProfile.heightCm || 0)) return true;
    if ((myWeight || 0) !== (myProfile.weightKg || 0)) return true;
    if (genderIdentity !== (myProfile.genderIdentity || "")) return true;
    if (pronouns !== (myProfile.pronouns || "")) return true;

    const currentGenderInterests = [...genderInterests].sort().join(",");
    const origGenderInterests = [...(myProfile.genderInterests || [])].sort().join(",");
    if (currentGenderInterests !== origGenderInterests) return true;

    const currentIntentions = [...intentions].sort().join(",");
    const origIntentions = [...(myProfile.intentions || [])].sort().join(",");
    if (currentIntentions !== origIntentions) return true;

    const currentVibes = [...energyVibes].sort().join(",");
    const origVibes = [...(myProfile.energyVibes || [])].sort().join(",");
    if (currentVibes !== origVibes) return true;

    const currentKinks = [...myKinks].sort().join(",");
    const origKinks = [...(myProfile.kinks || [])].sort().join(",");
    if (currentKinks !== origKinks) return true;

    return false;
  }, [
    ageInput,
    showAge,
    twitterHandle,
    instagramHandle,
    telegramHandle,
    phone,
    yoSoy,
    mobility,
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
    myKinks,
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
    setInstagramHandle(myProfile.instagramHandle || "");
    setTelegramHandle(myProfile.telegramHandle || "");
    setTwitterHandle(myProfile.twitterHandle || "");
    setPhone(myProfile.phone || "");
    setYoSoy(myProfile.yoSoy || ("" as YoSoyType));
    setMobility(myProfile.mobility || ("" as MobilityType));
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
    setMyKinks(myProfile.kinks || []);
  };

  const handleMobilityChange = (val: MobilityType) => {
    setMobility(val);
    if (updateMyHostCard) {
      const isHosting =
        val.toLowerCase().includes("casa") ||
        val.toLowerCase().includes("lugar") ||
        val.toLowerCase().includes("depto") ||
        val.toLowerCase().includes("sitio");
      updateMyHostCard({ hasPlace: isHosting });
    }
  };

  return (
    <div className="space-y-4 animate-fade-in select-none text-glass-primary">
      {/* 1. NOMBRE DE USUARIO / ALIAS EN VESSEL (Single Source of Truth) */}
      <div className="flex items-center justify-between gap-3 satin-well-input rounded-[20px] px-3.5 py-2.5 shadow-card-elevation border-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="p-2 rounded-[14px] bg-electricViolet/15 text-electricViolet-glow flex-shrink-0 border-0">
            <User className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <span className="text-[10px] font-mono text-glass-secondary uppercase tracking-wider block">
              {t.account?.codenameLabel || "Nombre de Usuario"}
            </span>
            <span className="text-xs font-mono font-bold text-glass-primary uppercase tracking-wide truncate block">
              @{myProfile.codename || "VESSEL_USER"}
            </span>
          </div>
        </div>
        <BrutalistButton
          variant="secondary"
          size="compact"
          onClick={() => {
            window.dispatchEvent(new CustomEvent("vessel:edit-codename"));
          }}
          className="text-glass-primary text-xs font-sans font-medium flex items-center gap-1.5 flex-shrink-0 border-0"
        >
          <Edit3 className="w-3.5 h-3.5 text-electricViolet-glow" />
          <span>{language === "es" ? "Cambiar Alias" : "Edit Alias"}</span>
        </BrutalistButton>
      </div>

      {/* =========================================================================
          1. DATOS VITALES & MEDIDAS
          ========================================================================= */}
      <div id="bio-sec-fisico" className="satin-surface-card rounded-[20px] p-4 sm:p-5 border-0 space-y-4 shadow-card-elevation text-glass-primary">
        <SectionHeroHeader
          title={language === "es" ? "FÍSICO & CONTEXTURA" : "BODY & VITALS"}
          tag={language === "es" ? "FÍSICO" : "PHYSICAL"}
          subtitle={language === "es" ? "Tu cuerpo, medidas y visibilidad de tu edad en el radar" : "Body parameters and age visibility"}
          variant="violet"
          icon={<Sliders className="w-4 h-4 text-electricViolet-glow" />}
        />

        {/* Edad + Switch Mostrar Edad */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
          <BrutalistInput
            label={t.account?.ageLabel || "Edad"}
            type="number"
            value={ageInput}
            onChange={(e) => setAgeInput(e.target.value)}
            placeholder="Ej: 28"
            min={18}
            max={99}
          />

          <div className="satin-well-input border-0 rounded-[14px] p-3 flex items-center justify-between min-h-[44px]">
            <div className="min-w-0 pr-2">
              <span className="text-xs font-mono font-bold text-glass-primary block truncate">
                {t.account?.showAgeLabel || "Mostrar edad públicamente"}
              </span>
              <span className="text-[10px] font-mono text-glass-secondary block truncate">
                {showAge
                  ? language === "es"
                    ? "Visible en radar y tarjetas"
                    : "Visible on radar and cards"
                  : language === "es"
                    ? "Oculta a otros usuarios"
                    : "Hidden from other users"}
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
              aria-label={t.account?.showAgeLabel || "Mostrar edad públicamente"}
            />

          </div>
        </div>

        {/* Estatura y Contextura General (1-Tap Puro, Sin Dropdown Duplicado) */}
        <div className="space-y-3">
          <div className="max-w-xs">
            <BrutalistInput
              label={language === "es" ? "Altura (cm)" : "Height (cm)"}
              type="number"
              value={myHeight > 0 ? myHeight.toString() : ""}
              onChange={(e) => setMyHeight(parseInt(e.target.value) || 0)}
              placeholder="Ej: 178"
              min={120}
              max={230}
            />
          </div>

          {/* Opciones Rápidas de Contextura (1-Tap) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider block">
                {language === "es" ? "Contextura física (1-tap):" : "Body build (1-tap):"}
              </label>
              {yoSoy && (
                <BrutalistButton
                  variant="ghost"
                  size="compact"
                  onClick={() => {
                    audioEngine.playPulse();
                    setYoSoy("" as YoSoyType);
                  }}
                  className="text-[10px] font-mono text-electricViolet-glow hover:underline cursor-pointer min-h-[32px] px-1 h-auto"
                >
                  {language === "es" ? "Limpiar selección" : "Clear selection"}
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
                const isSelected =
                  yoSoy === build.val ||
                  (yoSoy && yoSoy.toLowerCase().includes(build.label.slice(2).trim().toLowerCase()));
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
      </div>

      {/* =========================================================================
          2. ROL, IDENTIDAD & ENCUENTRO (UNIFICADO)
          ========================================================================= */}
      <div id="bio-sec-rol-identidad" className="satin-surface-card rounded-[20px] p-4 sm:p-5 border-0 space-y-4 shadow-card-elevation text-glass-primary">
        <SectionHeroHeader
          title={language === "es" ? "ROL, IDENTIDAD & ENCUENTRO" : "ROLE, IDENTITY & CONNECTIONS"}
          tag={language === "es" ? "DINÁMICA & VÍNCULOS" : "DYNAMICS & CONNECTIONS"}
          subtitle={language === "es" ? "Tu identidad, dinámica sexual, afinidad y perfiles compartidos" : "Identity, sexual dynamics, attraction, and shared profiles"}
          variant="violet"
          icon={<Users className="w-4 h-4 text-electricViolet-glow" />}
        />

        {/* 1. Identidad de Género & Pronombres */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <BrutalistSelect
            label={t.account?.genderLabel || "Identidad de Género"}
            value={genderIdentity}
            onChange={(val) => setGenderIdentity(val)}
            placeholder={language === "es" ? "Seleccionar..." : "Select..."}
            options={GENDER_IDENTITY_OPTIONS.map((g) => ({ value: g, label: g }))}
          />

          <BrutalistSelect
            label={t.account?.pronounsLabel || "Pronombres"}
            value={pronouns}
            onChange={(val) => setPronouns(val)}
            placeholder={language === "es" ? "Seleccionar..." : "Select..."}
            options={PRONOUN_OPTIONS.map((p) => ({ value: p, label: p }))}
          />
        </div>

        {/* 2. Tu Rol, Lugar & Salud Sexual */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 border-t border-glass-rim">
          <BrutalistSelect
            label={t.account?.roleLabel || "Tu Rol"}
            value={myRole}
            onChange={(val) => setMyRole(val as RoleType)}
            placeholder={language === "es" ? "Definí tu rol..." : "Set your role..."}
            options={ALL_ROLE_TYPES.map((r) => ({
              value: r,
              label: getRoleDisplayLabel(r, language, t),
            }))}
          />

          <BrutalistSelect
            label={t.account?.mobilityLabel || "Lugar / Movilidad"}
            value={mobility}
            onChange={(val) => handleMobilityChange(val as MobilityType)}
            placeholder={language === "es" ? "Tengo depto / voy yo..." : "Hosting / mobile..."}
            options={MOBILITY_OPTIONS.map((m) => ({
              value: m,
              label: m,
            }))}
          />

          <BrutalistSelect
            label={t.account?.hivLabel || "Salud Sexual & PrEP"}
            value={hivStatus}
            onChange={(val) => setHivStatus(val as HivStatusType)}
            placeholder={language === "es" ? "Seleccionar..." : "Select..."}
            options={HIV_STATUS_OPTIONS.map((h) => ({
              value: h,
              label: h,
            }))}
          />
        </div>

        {/* 3. ¿Qué Pinta Hoy? (Sintonía e Intenciones Inmediatas) */}
        <div className="space-y-2 pt-2 border-t border-glass-rim">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-glass-primary flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-electricViolet-glow" />
              <span>{language === "es" ? "¿QUÉ PINTA HOY?" : "WHAT ARE YOU DOWN FOR?"}</span>
            </span>
            <span className="text-[10px] font-mono text-glass-secondary">
              {intentions.length} {language === "es" ? "activas" : "active"}
            </span>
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
                      next = intentions.filter(
                        (i) =>
                          i !== pill.id &&
                          i !== pill.labelEs &&
                          i !== pill.labelEn &&
                          !pill.matchKeys.some((k) => i.toLowerCase().includes(k))
                      );
                    } else {
                      next = [...intentions, pill.id];
                    }
                    setIntentions(next);
                    updateMyProfile({ intentions: next });
                  }}
                  label={
                    <span>
                      {pill.icon}{" "}
                      {language === "es"
                        ? pill.shortLabelEs || pill.labelEs
                        : pill.shortLabelEn || pill.labelEn}
                    </span>
                  }
                />
              );
            })}
          </div>
        </div>

        {/* 4. Qué Roles Buscás para Encuentros */}
        <div className="space-y-2 pt-2 border-t border-glass-rim">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-glass-primary flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-bloodNeon" />
              <span>{language === "es" ? "Roles que buscás para encuentros" : "Seeking roles"}</span>
            </span>
            <BrutalistButton
              variant="ghost"
              size="compact"
              onClick={() => {
                audioEngine.playPulse();
                setSeekingRoles([]);
              }}
              className="text-[10px] font-mono text-bloodNeon hover:underline cursor-pointer min-h-[32px] px-1 flex items-center h-auto"
            >
              {seekingRoles.length === 0
                ? (language === "es" ? "✓ Abierto a todos" : "✓ Open to all")
                : (language === "es" ? "Limpiar filtro" : "Clear filter")}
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

        {/* 5. Intereses de Encuentro (Chips visuales) */}
        <div className="space-y-2 pt-2 border-t border-glass-edge">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-glass-primary flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-electricViolet-glow" />
              <span>{language === "es" ? "Intereses de Encuentro" : "Attracted To"}</span>
            </span>
            <span className="text-[10px] font-mono text-glass-secondary">
              {genderInterests.length} {language === "es" ? "marcados" : "selected"}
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

        {/* 6. Perfil de Pareja // Modo Dúo */}
        <div className="satin-well-input border-0 rounded-[20px] p-3.5 flex items-center justify-between gap-3 shadow-card-elevation">
          <div className="min-w-0 space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-glass-primary">
                {language === "es" ? "Modo Dúo // Pareja" : "Duo Mode"}
              </span>
              <TacticalBadge variant={myDuoLink?.isLinked ? "violet" : "neutral"} size="sm">
                {myDuoLink?.isLinked ? (language === "es" ? "Vinculado" : "Linked") : (language === "es" ? "Individual" : "Solo")}
              </TacticalBadge>
            </div>
            <p className="text-[10px] text-glass-secondary font-mono truncate">
              {myDuoLink?.isLinked
                ? `@${myDuoLink.partnerCodename}`
                : language === "es"
                ? "Mostrate en pareja en el radar y reciban juntos"
                : "Link partner profile"}
            </p>
          </div>

          <BrutalistButton
            variant={myDuoLink?.isLinked ? "secondary" : "ghost"}
            size="sm"
            onClick={openDuoModal}
            className="flex-shrink-0 min-h-[44px]"
          >
            {myDuoLink?.isLinked
              ? language === "es"
                ? "Gestionar"
                : "Manage"
              : language === "es"
              ? "+ Vincular"
              : "+ Link"}
          </BrutalistButton>
        </div>
      </div>

      {/* =========================================================================
          3. REDES DE CONTACTO & CELULAR (LÍMITES ELIMINADOS)
          ========================================================================= */}
      <div id="bio-sec-redes" className="satin-surface-card rounded-[20px] p-4 sm:p-5 border-0 space-y-4 shadow-card-elevation text-glass-primary">
        <SectionHeroHeader
          title={language === "es" ? "REDES DE CONTACTO & CELULAR" : "CONTACT & SOCIAL HANDLES"}
          tag={language === "es" ? "CONTACTO DIRECTO" : "DIRECT CONTACT"}
          subtitle={language === "es" ? "Tus canales directos para conectar fuera del radar con discreción" : "Your direct channels to connect off-radar with discretion"}
          variant="mint"
          icon={<Smartphone className="w-4 h-4 text-mintNeon" />}
        />

        <div className="space-y-3 pt-1 border-0">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-glass-primary block">
              {language === "es" ? "REDES DE CONTACTO & CELULAR (OPCIONALES)" : "CONTACT HANDLES & PHONE (OPTIONAL)"}
            </span>
            <span className="text-[10px] font-mono text-neutral-400">
              {language === "es" ? "Discreción absoluta" : "Full discretion"}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <BrutalistInput
              label={language === "es" ? "Teléfono Celular" : "Phone Number"}
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+54 9 11 1234-5678"
              leftIcon={<Smartphone className="w-4 h-4 text-emerald-400" />}
              hint={language === "es" ? "1 Persona = 1 Cuenta" : "1 Person = 1 Account"}
            />

            <BrutalistInput
              label={language === "es" ? "Instagram (@usuario)" : "Instagram"}
              type="text"
              value={instagramHandle}
              onChange={(e) => setInstagramHandle(e.target.value)}
              placeholder="tu_usuario"
              leftIcon={<AtSign className="w-4 h-4 text-pink-400" />}
            />

            <BrutalistInput
              label={language === "es" ? "Telegram (@usuario)" : "Telegram"}
              type="text"
              value={telegramHandle}
              onChange={(e) => setTelegramHandle(e.target.value)}
              placeholder="tu_usuario"
              leftIcon={<AtSign className="w-4 h-4 text-cyan-400" />}
            />

            <BrutalistInput
              label={language === "es" ? "𝕏 / Twitter (@usuario)" : "𝕏 / Twitter"}
              type="text"
              value={twitterHandle}
              onChange={(e) => setTwitterHandle(e.target.value)}
              placeholder="tu_usuario"
              leftIcon={<AtSign className="w-4 h-4 text-neutral-400" />}
            />
          </div>
        </div>
      </div>

      {children}

      {/* Barra flotante si hay cambios sin guardar */}
      {(isDirty || savedStatus === "saved") && (
        <div className="sticky bottom-20 z-40 pt-2 animate-fade-in">
          <div className="liquid-glass-prominent border border-electricViolet/50 rounded-2xl p-3 shadow-2xl flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0 pl-1">
              <span
                className={`w-2 h-2 rounded-full flex-shrink-0 ${
                  savedStatus === "saved" ? "bg-emerald-400" : "bg-amber-400 animate-pulse"
                }`}
              />
              <span className="text-xs font-mono font-bold text-white truncate">
                {savedStatus === "saved"
                  ? (t.account?.savedSuccess || "¡PERFIL GUARDADO!")
                  : (t.account?.unsavedChangesLabel || "Cambios sin guardar")}
              </span>
            </div>
            {isDirty && (
              <div className="flex items-center gap-2 flex-shrink-0">
                <BrutalistButton
                  variant="secondary"
                  size="sm"
                  onClick={handleResetForm}
                  className="min-h-[44px] text-xs"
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
                  savingText={language === "es" ? "Guardando..." : "Saving..."}
                  successText={language === "es" ? "¡Guardado!" : "Saved!"}
                  className="min-h-[44px] text-xs shadow-violet-soft"
                >
                  <CheckCircle2 className="w-4 h-4 mr-1" />
                  <span>{t.account?.saveNowBtn || (language === "es" ? "Guardar cambios" : "Save Changes")}</span>
                </BrutalistButton>

              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
