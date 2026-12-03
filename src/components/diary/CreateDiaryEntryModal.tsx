"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Flame,
  Home,
  KeyRound,
  MapPin,
  Star,
  User,
  Wine,
} from "lucide-react";
import {
  createFallbackProfile,
  useAuth,
  useDiary,
  useRadarMatrix,
  useSettings,
} from "@/context/VesselContext";
import {
  DiaryLocationCategory,
  DiaryWouldRepeat,
  RoleType,
  VesselProfile,
} from "@/types/vessel";
import { ALL_ROLE_TYPES, getRoleDisplayLabel } from "@/data/roleActionCatalog";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { getLocalDaysOffsetIso, getLocalTodayIso } from "@/lib/calendar/dateLocale";
import { pickLang } from "@/lib/i18n/localize";
import {
  BrutalistButton,
  BrutalistInput,
  BrutalistModal,
  BrutalistSelect,
  BrutalistTextarea,
  SearchInput,
  StealthCard,
  TacticalAvatar,
} from "@/components/ui";

interface CreateDiaryEntryModalProps {
  onClose: () => void;
  embedded?: boolean;
}

const getNextRoundedHalfHourTime = (offsetMinutes = 30): string => {
  const d = new Date(Date.now() + offsetMinutes * 60_000);
  const mins = d.getMinutes();
  const roundedMins = mins < 30 ? 30 : 0;
  if (mins >= 30) {
    d.setHours(d.getHours() + 1);
  }
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(roundedMins).padStart(2, "0");
  return `${hh}:${mm}`;
};

export const CreateDiaryEntryModal: React.FC<CreateDiaryEntryModalProps> = ({
  onClose,
  embedded = false,
}) => {
  const {
    profiles,
    knownProfiles,
    getProfileById,
    favoriteProfileIds: favIdsProp,
    isFavoriteProfile: isFavProp,
  } = useRadarMatrix();
  const { myProfile } = useAuth();
  const {
    diaryModalPreselectedProfileId,
    editingDiaryEntry,
    addDiaryEntry,
    updateDiaryEntry,
  } = useDiary();
  const { language, t } = useSettings();

  const favoriteProfileIds = favIdsProp || [];
  const isFavoriteProfile = useMemo(
    () => isFavProp || (() => false),
    [isFavProp]
  );

  // Mode: Upcoming schedule vs Past encounter log
  const [isUpcoming, setIsUpcoming] = useState<boolean>(
    editingDiaryEntry ? editingDiaryEntry.isUpcoming : true
  );

  // Who: VESSEL profile vs External contact
  const [profileMode, setProfileMode] = useState<"vessel_profile" | "custom">(
    editingDiaryEntry?.person.isExternalProfile ? "custom" : "vessel_profile"
  );
  const [showOnlyFavorites, setShowOnlyFavorites] = useState<boolean>(false);
  const [searchProfileQuery, setSearchProfileQuery] = useState<string>("");
  const [selectedProfileId, setSelectedProfileId] = useState<string>(
    diaryModalPreselectedProfileId ||
      editingDiaryEntry?.person.profileId ||
      profiles[0]?.id ||
      ""
  );
  const [customCodename, setCustomCodename] = useState<string>(
    editingDiaryEntry?.person.isExternalProfile
      ? editingDiaryEntry.person.codename
      : ""
  );
  const [customRole, setCustomRole] = useState<RoleType>(
    editingDiaryEntry?.person.role || "Versatile"
  );

  // When & Where
  const todayStr = getLocalTodayIso();
  const tomorrowStr = getLocalDaysOffsetIso(1);

  const preselectedProfileObj = profiles.find(
    (p) => p.id === diaryModalPreselectedProfileId
  );
  const theirHasPlace = Boolean(
    preselectedProfileObj?.mobility?.toLowerCase().includes("tengo")
  );
  const myHasPlace = Boolean(
    myProfile?.mobility?.toLowerCase().includes("tengo")
  );
  const inferredDefaultLocation: DiaryLocationCategory = theirHasPlace
    ? "their_place"
    : myHasPlace
      ? "my_place"
      : "their_place";

  const [date, setDate] = useState<string>(editingDiaryEntry?.date || todayStr);
  const [time, setTime] = useState<string>(
    editingDiaryEntry?.time || getNextRoundedHalfHourTime(30)
  );
  const [locationCategory, setLocationCategory] = useState<DiaryLocationCategory>(
    editingDiaryEntry?.location.category || inferredDefaultLocation
  );
  const [locationName, setLocationName] = useState<string>(
    editingDiaryEntry?.location.name ||
      (diaryModalPreselectedProfileId && preselectedProfileObj
        ? theirHasPlace
          ? pickLang(
              language,
              `Lugar de ${preselectedProfileObj.codename}`,
              `${preselectedProfileObj.codename}'s place`,
              `Local de ${preselectedProfileObj.codename}`
            )
          : pickLang(language, "Mi casa", "My place", "Minha casa")
        : "")
  );

  // Quick rating (only when logging a past encounter)
  const [expectationsRating, setExpectationsRating] = useState<number>(
    editingDiaryEntry?.satisfaction?.overallScore ||
      editingDiaryEntry?.satisfaction?.expectationsRating ||
      5
  );
  const [wouldRepeat, setWouldRepeat] = useState<DiaryWouldRepeat>(
    editingDiaryEntry?.satisfaction?.wouldRepeat || "yes"
  );

  // Private note (visible only to current user)
  const [privateNotes, setPrivateNotes] = useState<string>(
    editingDiaryEntry?.privateNotes || ""
  );

  useEffect(() => {
    if (diaryModalPreselectedProfileId) {
      setSelectedProfileId(diaryModalPreselectedProfileId);
      setProfileMode("vessel_profile");
    } else if (editingDiaryEntry) {
      if (editingDiaryEntry.person.isExternalProfile) {
        setProfileMode("custom");
        setCustomCodename(editingDiaryEntry.person.codename || "");
        setCustomRole(editingDiaryEntry.person.role || "Versatile");
      } else if (editingDiaryEntry.person.profileId) {
        setProfileMode("vessel_profile");
        setSelectedProfileId(editingDiaryEntry.person.profileId);
      }
    }
  }, [diaryModalPreselectedProfileId, editingDiaryEntry]);

  const availableProfiles = useMemo(() => {
    const map = new Map<string, VesselProfile>();
    if (diaryModalPreselectedProfileId) {
      const pre =
        (getProfileById ? getProfileById(diaryModalPreselectedProfileId) : undefined) ||
        profiles.find((p) => p.id === diaryModalPreselectedProfileId) ||
        createFallbackProfile(diaryModalPreselectedProfileId);
      if (pre) map.set(pre.id, pre);
    }
    Object.values(knownProfiles || {}).forEach((p) => map.set(p.id, p));
    profiles.forEach((p) => map.set(p.id, p));
    return Array.from(map.values());
  }, [profiles, knownProfiles, diaryModalPreselectedProfileId, getProfileById]);

  const filteredProfiles = useMemo(() => {
    return availableProfiles
      .filter((p) => {
        if (showOnlyFavorites && !isFavoriteProfile(p.id)) return false;
        if (!searchProfileQuery.trim()) return true;
        const q = searchProfileQuery.toLowerCase().trim();
        return (
          p.codename.toLowerCase().includes(q) ||
          p.role?.toLowerCase().includes(q) ||
          p.yoSoy?.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (diaryModalPreselectedProfileId) {
          if (a.id === diaryModalPreselectedProfileId) return -1;
          if (b.id === diaryModalPreselectedProfileId) return 1;
        }
        const aFav = isFavoriteProfile(a.id) ? 1 : 0;
        const bFav = isFavoriteProfile(b.id) ? 1 : 0;
        if (aFav !== bFav) return bFav - aFav;
        return a.codename.localeCompare(b.codename);
      });
  }, [
    availableProfiles,
    showOnlyFavorites,
    searchProfileQuery,
    isFavoriteProfile,
    diaryModalPreselectedProfileId,
  ]);

  const placeOptions: {
    id: DiaryLocationCategory;
    label: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: "my_place",
      label: pickLang(language, "Mi casa", "My place", "Minha casa"),
      icon: <Home className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    },
    {
      id: "their_place",
      label: pickLang(language, "Su casa", "Their place", "Casa dele"),
      icon: <KeyRound className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    },
    {
      id: "hotel",
      label: "Hotel",
      icon: <Building2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    },
    {
      id: "bar_lounge",
      label: pickLang(language, "Bar / Café", "Bar / Cafe", "Bar / Café"),
      icon: <Wine className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    },
    {
      id: "other",
      label: pickLang(language, "Otro", "Other", "Outro"),
      icon: <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    },
  ];

  const handleSave = () => {
    audioEngine.playSubBass(55, 0.25);

    const linkedVesselProfile =
      profileMode === "vessel_profile"
        ? availableProfiles.find((p) => p.id === selectedProfileId) || null
        : null;

    const person = {
      profileId: linkedVesselProfile ? linkedVesselProfile.id : undefined,
      codename: linkedVesselProfile
        ? linkedVesselProfile.codename
        : customCodename.trim() ||
          pickLang(language, "Contacto externo", "External contact", "Contato externo"),
      avatarUrl: linkedVesselProfile ? linkedVesselProfile.avatarUrl : undefined,
      age: linkedVesselProfile ? linkedVesselProfile.age : undefined,
      role: linkedVesselProfile ? linkedVesselProfile.role : customRole,
      yoSoy: linkedVesselProfile ? linkedVesselProfile.yoSoy : undefined,
      isExternalProfile: profileMode === "custom",
    };

    const selectedPlaceLabel =
      placeOptions.find((p) => p.id === locationCategory)?.label ||
      pickLang(language, "Encuentro", "Meet", "Encontro");

    const entryData = {
      person,
      date,
      time,
      isUpcoming,
      location: {
        name: locationName.trim() || selectedPlaceLabel,
        category: locationCategory,
      },
      encounterType: editingDiaryEntry?.encounterType || ("casual" as const),
      satisfaction: !isUpcoming
        ? {
            expectationsRating,
            chemistryLevel: expectationsRating,
            boundariesRespect: editingDiaryEntry?.satisfaction?.boundariesRespect || 5,
            overallScore: expectationsRating,
            wouldRepeat,
          }
        : undefined,
      privateNotes: privateNotes.trim(),
      tags: editingDiaryEntry?.tags || [],
      ticketId: editingDiaryEntry?.ticketId,
    };

    if (editingDiaryEntry) {
      updateDiaryEntry(editingDiaryEntry.id, entryData);
    } else {
      addDiaryEntry(entryData);
    }

    onClose();
  };

  const modalTitle = editingDiaryEntry
    ? isUpcoming
      ? t.diary?.modalEditScheduleTitle ||
        pickLang(language, "Editar salida", "Edit scheduled meet", "Editar encontro")
      : t.diary?.modalEditLogTitle ||
        pickLang(language, "Editar encuentro", "Edit encounter", "Editar encontro")
    : isUpcoming
      ? t.diary?.modalScheduleTitle ||
        pickLang(language, "Agendar salida", "Schedule meet", "Agendar encontro")
      : t.diary?.modalLogTitle ||
        pickLang(language, "Registrar encuentro", "Log encounter", "Registrar encontro");

  const modalSubtitle = pickLang(
    language,
    "Todo queda guardado en tu agenda privada.",
    "Saved privately to your encounter diary.",
    "Salvo de forma privada na sua agenda."
  );

  const modalFooter = (
    <div className="w-full flex items-center justify-between gap-3">
      <BrutalistButton type="button" variant="ghost" onClick={onClose}>
        {t.diary?.modalBtnCancel || pickLang(language, "Cancelar", "Cancel", "Cancelar")}
      </BrutalistButton>

      <BrutalistButton
        type="button"
        variant="primary"
        data-testid="diary-modal-submit-btn"
        onClick={handleSave}
        className="ml-auto"
      >
        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
        <span>
          {editingDiaryEntry
            ? t.diary?.modalBtnSaveChanges ||
              pickLang(language, "Guardar cambios", "Save changes", "Salvar alterações")
            : isUpcoming
              ? pickLang(language, "Agendar salida", "Schedule", "Agendar")
              : pickLang(language, "Guardar encuentro", "Save encounter", "Salvar encontro")}
        </span>
      </BrutalistButton>
    </div>
  );

  return (
    <BrutalistModal
      isOpen={true}
      onClose={onClose}
      embedded={embedded}
      title={modalTitle}
      subtitle={modalSubtitle}
      icon={
        <div className="text-[var(--vessel-accent-ink)]">
          {isUpcoming ? (
            <Calendar className="w-5 h-5" aria-hidden="true" />
          ) : (
            <Flame className="w-5 h-5" aria-hidden="true" />
          )}
        </div>
      }
      maxWidth="3xl"
      testId="create-diary-modal"
      footer={modalFooter}
      noBodyPadding={true}
    >
      <div className="p-4 sm:p-5 space-y-4">
        {/* 1. Mode switch when creating a new entry */}
        {!editingDiaryEntry && (
          <div className="grid grid-cols-2 gap-1.5 p-1 satin-well-input rounded-2xl">
            <BrutalistButton
              type="button"
              data-testid="diary-modal-tab-schedule"
              onClick={() => {
                setIsUpcoming(true);
                audioEngine.playPulse();
              }}
              aria-pressed={isUpcoming}
              variant={isUpcoming ? "primary" : "ghost"}
              size="compact"
              className="rounded-xl text-xs font-sans font-semibold"
            >
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{pickLang(language, "Agendar salida", "Schedule meet", "Agendar")}</span>
            </BrutalistButton>

            <BrutalistButton
              type="button"
              data-testid="diary-modal-tab-log"
              onClick={() => {
                setIsUpcoming(false);
                audioEngine.playPulse();
              }}
              aria-pressed={!isUpcoming}
              variant={!isUpcoming ? "primary" : "ghost"}
              size="compact"
              className="rounded-xl text-xs font-sans font-semibold"
            >
              <Flame className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {pickLang(language, "Registrar encuentro", "Log past meet", "Registrar passado")}
              </span>
            </BrutalistButton>
          </div>
        )}

        {/* 2. Who */}
        <StealthCard tone="card" padding="md" radius="xl" className="space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <label className="text-xs font-sans font-bold text-glass-primary flex items-center gap-1.5">
              <User className="w-4 h-4 text-[var(--vessel-accent-ink)]" aria-hidden="true" />
              <span>{pickLang(language, "¿Con quién?", "Who?", "Com quem?")}</span>
            </label>

            <div className="flex items-center gap-1 p-0.5 satin-well-input rounded-full">
              <BrutalistButton
                type="button"
                variant={profileMode === "vessel_profile" ? "primary" : "ghost"}
                size="xs"
                onClick={() => {
                  setProfileMode("vessel_profile");
                  audioEngine.playPulse();
                }}
                aria-pressed={profileMode === "vessel_profile"}
                className="!rounded-full text-[11px]"
              >
                {pickLang(language, "De VESSEL", "VESSEL", "Do app")}
              </BrutalistButton>
              <BrutalistButton
                type="button"
                variant={profileMode === "custom" ? "primary" : "ghost"}
                size="xs"
                onClick={() => {
                  setProfileMode("custom");
                  audioEngine.playPulse();
                }}
                aria-pressed={profileMode === "custom"}
                className="!rounded-full text-[11px]"
              >
                {pickLang(language, "Externo", "External", "Externo")}
              </BrutalistButton>
            </div>
          </div>

          {profileMode === "vessel_profile" ? (
            <div className="space-y-2.5">
              <div className="flex items-center gap-2">
                <div className="flex-1">
                  <SearchInput
                    value={searchProfileQuery}
                    onChange={setSearchProfileQuery}
                    placeholder={
                      t.diary?.modalSearchPlaceholder ||
                      pickLang(language, "Buscar por nombre...", "Search by name...", "Buscar por nome...")
                    }
                    ariaLabel={
                      t.diary?.modalSearchPlaceholder ||
                      pickLang(language, "Buscar por nombre", "Search by name", "Buscar por nome")
                    }
                  />
                </div>

                <BrutalistButton
                  type="button"
                  variant="favorite"
                  size="sm"
                  data-testid="diary-modal-toggle-only-favorites"
                  onClick={() => setShowOnlyFavorites((prev) => !prev)}
                  aria-pressed={showOnlyFavorites}
                  className={
                    showOnlyFavorites
                      ? "!bg-amber-500/25 !text-amber-500 font-bold !border-0"
                      : ""
                  }
                >
                  <Star
                    className={`w-3.5 h-3.5 ${
                      showOnlyFavorites ? "fill-amber-400 text-amber-500" : "text-amber-500/70"
                    }`}
                    aria-hidden="true"
                  />
                  <span>{t.diary?.filterFavoritesOnly || "Favoritos"}</span>
                  {favoriteProfileIds.length > 0 && (
                    <span className="text-[10px] px-1 rounded-full bg-white/10 text-glass-primary tabular-nums">
                      {favoriteProfileIds.length}
                    </span>
                  )}
                </BrutalistButton>
              </div>

              <div className="grid grid-cols-1 gap-1.5 max-h-48 overflow-y-auto pr-1">
                {filteredProfiles.length === 0 ? (
                  <p className="text-center py-4 text-glass-muted text-xs font-sans">
                    {pickLang(
                      language,
                      "No encontramos contactos con ese nombre.",
                      "No matching contacts found.",
                      "Nenhum contato encontrado."
                    )}
                  </p>
                ) : (
                  filteredProfiles.map((p) => {
                    const isSelected = selectedProfileId === p.id;
                    const isFav = isFavoriteProfile(p.id);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setSelectedProfileId(p.id);
                          audioEngine.playPulse();
                        }}
                        aria-label={`Seleccionar a ${p.codename}`}
                        aria-pressed={isSelected}
                        className={`w-full p-2.5 min-h-[48px] rounded-2xl flex items-center justify-between gap-2 text-left cursor-pointer transition-all border-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                          isSelected
                            ? "bg-primary/20 text-glass-primary font-semibold"
                            : "satin-well-input text-glass-secondary hover:text-glass-primary"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <TacticalAvatar
                            src={p.avatarUrl}
                            alt={p.codename}
                            codename={p.codename}
                            size="xs"
                            borderVariant={isSelected ? "emerald" : isFav ? "amber" : "neutral"}
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-sans font-bold text-glass-primary flex items-center gap-1.5 truncate">
                              <span className="truncate">{p.codename}</span>
                              {p.age && (
                                <span className="text-[11px] font-normal text-glass-muted tabular-nums">
                                  ({p.age})
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] font-sans text-glass-muted truncate">
                              {p.role ? getRoleDisplayLabel(p.role as RoleType, language, t) : "Versátil"}
                              {p.mobility ? ` · ${p.mobility}` : ""}
                            </div>
                          </div>
                        </div>

                        {isSelected && (
                          <Check className="w-4 h-4 text-emerald-500 shrink-0" aria-hidden="true" />
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <BrutalistInput
                label={
                  t.diary?.modalExternalNameLabel ||
                  pickLang(language, "Nombre o apodo", "Name or alias", "Nome ou apelido")
                }
                type="text"
                value={customCodename}
                onChange={(e) => setCustomCodename(e.target.value)}
                placeholder={
                  t.diary?.modalExternalNamePlaceholder ||
                  pickLang(language, "Ej: Lucas del gym...", "E.g. Alex from gym...", "Ex: Lucas da academia...")
                }
              />

              <BrutalistSelect
                label={
                  t.diary?.modalExternalRoleLabel ||
                  pickLang(language, "Rol (opcional)", "Role (optional)", "Papel (opcional)")
                }
                value={customRole}
                onChange={(val) => setCustomRole(val as RoleType)}
                options={ALL_ROLE_TYPES.map((r) => ({
                  value: r,
                  label: getRoleDisplayLabel(r, language, t),
                }))}
              />
            </div>
          )}
        </StealthCard>

        {/* 3. When & Where */}
        <StealthCard tone="card" padding="md" radius="xl" className="space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <label className="text-xs font-sans font-bold text-glass-primary flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[var(--vessel-accent-ink)]" aria-hidden="true" />
              <span>{pickLang(language, "Cuándo y dónde", "When & where", "Quando e onde")}</span>
            </label>

            <div className="flex items-center gap-1.5 flex-wrap">
              <BrutalistButton
                type="button"
                variant={date === todayStr ? "primary" : "ghost"}
                size="xs"
                onClick={() => setDate(todayStr)}
                className="!rounded-full text-[11px]"
              >
                {t.diary?.modalDateToday || pickLang(language, "Hoy", "Today", "Hoje")}
              </BrutalistButton>
              <BrutalistButton
                type="button"
                variant={date === tomorrowStr ? "primary" : "ghost"}
                size="xs"
                onClick={() => setDate(tomorrowStr)}
                className="!rounded-full text-[11px]"
              >
                {t.diary?.modalDateTomorrow || pickLang(language, "Mañana", "Tomorrow", "Amanhã")}
              </BrutalistButton>
              {isUpcoming && (
                <>
                  <BrutalistButton
                    type="button"
                    variant="ghost"
                    size="xs"
                    onClick={() => setTime(getNextRoundedHalfHourTime(30))}
                    className="!rounded-full text-[11px] tabular-nums"
                  >
                    +30m
                  </BrutalistButton>
                  <BrutalistButton
                    type="button"
                    variant={time === "22:00" ? "primary" : "ghost"}
                    size="xs"
                    onClick={() => setTime("22:00")}
                    className="!rounded-full text-[11px] tabular-nums"
                  >
                    22:00
                  </BrutalistButton>
                </>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <BrutalistInput
              type="date"
              aria-label={pickLang(language, "Fecha del encuentro", "Encounter date", "Data do encontro")}
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
            <BrutalistInput
              type="time"
              aria-label={pickLang(language, "Hora del encuentro", "Encounter time", "Horário do encontro")}
              value={time}
              onChange={(e) => setTime(e.target.value)}
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {placeOptions.map((loc) => {
              const isSelected = locationCategory === loc.id;
              return (
                <BrutalistButton
                  key={loc.id}
                  type="button"
                  variant={isSelected ? "primary" : "ghost"}
                  size="compact"
                  onClick={() => {
                    setLocationCategory(loc.id);
                    audioEngine.playPulse();
                  }}
                  aria-pressed={isSelected}
                  className={`!rounded-full text-xs ${
                    !isSelected ? "satin-well-input text-glass-secondary" : ""
                  }`}
                >
                  {loc.icon}
                  <span>{loc.label}</span>
                </BrutalistButton>
              );
            })}
          </div>

          <BrutalistInput
            type="text"
            aria-label={t.diary?.modalWhereLocationNamePlaceholder || "Nombre del lugar"}
            value={locationName}
            onChange={(e) => setLocationName(e.target.value)}
            placeholder={
              t.diary?.modalWhereLocationNamePlaceholder ||
              pickLang(
                language,
                "Zona, nombre del lugar o referencia (opcional)",
                "Area, venue or landmark (optional)",
                "Bairro, local ou referência (opcional)"
              )
            }
          />
        </StealthCard>

        {/* 4. Quick Rating (past encounters only) */}
        {!isUpcoming && (
          <StealthCard tone="card" padding="md" radius="xl" className="space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <label className="text-xs font-sans font-bold text-glass-primary flex items-center gap-1.5">
                <Star className="w-4 h-4 text-amber-400 fill-amber-400" aria-hidden="true" />
                <span>
                  {t.diary?.modalRatingLabel ||
                    pickLang(language, "¿Cómo estuvo?", "How was it?", "Como foi?")}
                </span>
              </label>

              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((val) => {
                  const filled = expectationsRating >= val;
                  return (
                    <button
                      key={val}
                      type="button"
                      onClick={() => {
                        setExpectationsRating(val);
                        audioEngine.playPulse();
                      }}
                      aria-label={`Calificar con ${val} estrellas`}
                      className="min-w-[40px] min-h-[44px] rounded-xl flex items-center justify-center hover:bg-amber-500/15 active:scale-90 transition-transform cursor-pointer"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          filled ? "fill-amber-400 text-amber-400" : "text-glass-muted"
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
                <span className="text-xs font-sans font-bold tabular-nums text-amber-400 ml-1">
                  {expectationsRating}/5
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs font-sans text-glass-secondary">
                {t.diary?.modalRepeatLabel ||
                  pickLang(language, "¿Repetirías?", "Would repeat?", "Repetiria?")}
              </span>

              <div className="flex items-center gap-1.5">
                {(
                  [
                    { id: "yes" as const, label: pickLang(language, "Sí", "Yes", "Sim") },
                    { id: "maybe" as const, label: pickLang(language, "Tal vez", "Maybe", "Talvez") },
                    { id: "never" as const, label: pickLang(language, "No", "No", "Não") },
                  ] as const
                ).map((opt) => (
                  <BrutalistButton
                    key={opt.id}
                    type="button"
                    variant={wouldRepeat === opt.id ? "primary" : "ghost"}
                    size="xs"
                    onClick={() => {
                      setWouldRepeat(opt.id);
                      audioEngine.playPulse();
                    }}
                    aria-pressed={wouldRepeat === opt.id}
                    className={`!rounded-full min-h-[36px] px-3 text-xs ${
                      wouldRepeat !== opt.id ? "satin-well-input text-glass-muted" : ""
                    }`}
                  >
                    {opt.label}
                  </BrutalistButton>
                ))}
              </div>
            </div>
          </StealthCard>
        )}

        {/* 5. Private Note */}
        <StealthCard tone="card" padding="md" radius="xl">
          <BrutalistTextarea
            label={pickLang(
              language,
              "Nota privada (solo vos)",
              "Private note (only you)",
              "Nota privada (só você)"
            )}
            rows={2}
            value={privateNotes}
            onChange={(e) => setPrivateNotes(e.target.value)}
            placeholder={
              isUpcoming
                ? t.diary?.modalUpcomingNotesPlaceholder ||
                  pickLang(
                    language,
                    "Timbre, horario o recordatorio...",
                    "Buzzer, arrival notes...",
                    "Interfone, horário ou lembrete..."
                  )
                : t.diary?.modalPrivateNotesPlaceholder ||
                  pickLang(
                    language,
                    "Algo que quieras recordar de este encuentro...",
                    "Anything you want to remember from this meet...",
                    "Algo que queira lembrar desse encontro..."
                  )
            }
          />
        </StealthCard>
      </div>
    </BrutalistModal>
  );
};
