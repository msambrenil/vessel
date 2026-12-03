"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useRouter } from "@/lib/navigation/router";
import {
  useDiary,
  useChat,
  useRadarMatrix,
  useAuth,
  useSettings,
  usePact,
} from "@/context/VesselContext";
import {
  DiaryEntry,
  DiaryWouldRepeat,
  VesselProfile,
} from "@/types/vessel";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import {
  SubrouteGlassHeader,
  SegmentedTabGroup,
  FilterPill,
  BrutalistButton,
  StealthCard,
  TacticalAvatar,
  TacticalBadge,
  KpiStatCard,
  EmptyState,
} from "@/components/ui";
import { VaultEncryptedImage } from "@/lib/security/encryptedPhotoService";
import { formatDiaryDateDisplay } from "@/lib/calendar/dateLocale";
import { pickLang } from "@/lib/i18n/localize";
import {
  Calendar,
  Clock,
  HeartPulse,
  UserCheck,
  Plus,
  X,
  BookOpen,
  Zap,
  MapPin,
  MessageCircle,
  Star,
  HeartHandshake,
  Moon,
  Check,
  ChevronRight,
  Eye,
  EyeOff,
  Trash2,
  Edit2,
  ShieldCheck,
} from "lucide-react";
import { getRoleDisplayLabel } from "@/data/roleActionCatalog";

type HistoryFilter = "all" | "repeat" | "top_rated";

export const DateDiaryView: React.FC = () => {
  const {
    openCreateDiaryModal,
    diaryEntries,
    doxyPepTrackers,
    addDoxyPepTracker,
    deleteDiaryEntry,
    updateDiaryEntry,
  } = useDiary();
  const { sendChatMessage, setActiveChatProfileId } = useChat();
  const { profiles, getProfileById, setSelectedProfile } = useRadarMatrix();
  const { currentUserUid } = useAuth();
  const { language, t } = useSettings();
  const { pacts, openPactSheet, confirmPact, completePact, cancelPact } = usePact();
  const router = useRouter();

  const [mainTab, setMainTab] = useState<"my_day" | "my_agenda">("my_day");
  const [historyFilter, setHistoryFilter] = useState<HistoryFilter>("all");
  const [revealedNotes, setRevealedNotes] = useState<Record<string, boolean>>({});
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [inspectExternalContact, setInspectExternalContact] = useState<
    DiaryEntry["person"] | null
  >(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const param = new URLSearchParams(window.location.search).get("tab");
    if (param === "history" || param === "my_agenda") {
      setMainTab("my_agenda");
    }
  }, []);

  useEffect(() => {
    if (!inspectExternalContact) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setInspectExternalContact(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [inspectExternalContact]);

  const navigateToCreateDiary = (profileId?: string, entryId?: string) => {
    openCreateDiaryModal(profileId, entryId);
    safeStartViewTransition(() => {
      router.push("/diary/new");
    });
  };

  const navigateToChat = (profileId: string) => {
    setActiveChatProfileId(profileId);
    safeStartViewTransition(() => {
      router.push(`/chat/${profileId}`);
    });
  };

  const navigateToPact = (chatId: string, partnerId: string) => {
    openPactSheet(chatId, partnerId);
    safeStartViewTransition(() => {
      router.push(`/chat/${partnerId}/pact`);
    });
  };

  const navigateToProfile = (profile: VesselProfile) => {
    setSelectedProfile(profile);
    safeStartViewTransition(() => {
      router.push(`/radar/${profile.id}`);
    });
  };

  const toggleNoteReveal = (id: string) => {
    setRevealedNotes((prev) => ({ ...prev, [id]: !prev[id] }));
    audioEngine.playPulse();
  };

  const getLinkedProfile = (entry: DiaryEntry): VesselProfile | undefined => {
    if (entry.person.profileId) {
      const found = profiles.find((p) => p.id === entry.person.profileId);
      if (found) return found;
    }
    return profiles.find(
      (p) => p.codename.toLowerCase() === entry.person.codename.toLowerCase()
    );
  };

  // Pactos activos
  const activePactsList = useMemo(() => {
    if (!pacts) return [];
    return Object.values(pacts).filter(
      (p) =>
        p.status === "proposed" ||
        p.status === "confirmed" ||
        p.status === "accepted" ||
        p.status === "in_progress"
    );
  }, [pacts]);

  // Próximos encuentros manuales (deduplicados respecto de Pactos activos para no mostrar dos veces la misma cita)
  const upcomingEntries = useMemo(() => {
    const activePactDiaryIds = new Set(activePactsList.map((p) => `diary-pact-${p.id}`));
    const activePactPartnerIds = new Set<string>();
    activePactsList.forEach((p) => {
      if (p.chatId) activePactPartnerIds.add(p.chatId);
      if (p.partyA?.userId) activePactPartnerIds.add(p.partyA.userId);
      if (p.partyB?.userId) activePactPartnerIds.add(p.partyB.userId);
    });

    return diaryEntries
      .filter(
        (e) =>
          e.isUpcoming &&
          !activePactDiaryIds.has(e.id) &&
          !(e.person?.profileId && activePactPartnerIds.has(e.person.profileId))
      )
      .sort((a, b) =>
        `${a.date}T${a.time || "00:00"}`.localeCompare(
          `${b.date}T${b.time || "00:00"}`
        )
      );
  }, [diaryEntries, activePactsList]);

  const totalUpcomingCount = upcomingEntries.length + activePactsList.length;

  // Historial cronológico de encuentros concretados
  const completedEntries = useMemo(
    () =>
      diaryEntries
        .filter((e) => !e.isUpcoming)
        .sort((a, b) =>
          `${b.date}T${b.time || "00:00"}`.localeCompare(
            `${a.date}T${a.time || "00:00"}`
          )
        ),
    [diaryEntries]
  );

  const filteredCompletedEntries = useMemo(() => {
    if (historyFilter === "repeat") {
      return completedEntries.filter(
        (e) => e.satisfaction?.wouldRepeat === "yes"
      );
    }
    if (historyFilter === "top_rated") {
      return completedEntries.filter(
        (e) => (e.satisfaction?.overallScore || 0) >= 4
      );
    }
    return completedEntries;
  }, [completedEntries, historyFilter]);

  // 3 métricas simples del historial
  const historyMetrics = useMemo(() => {
    const total = completedEntries.length;
    const rated = completedEntries.filter(
      (e) => typeof e.satisfaction?.overallScore === "number" && e.satisfaction.overallScore > 0
    );
    const avgScore =
      rated.length > 0
        ? Number(
            (
              rated.reduce(
                (acc, e) => acc + (e.satisfaction?.overallScore || 0),
                0
              ) / rated.length
            ).toFixed(1)
          )
        : 0;
    const repeatCount = completedEntries.filter(
      (e) => e.satisfaction?.wouldRepeat === "yes"
    ).length;
    const repeatPercent =
      total > 0 ? Math.round((repeatCount / total) * 100) : 0;

    return { total, avgScore, repeatPercent };
  }, [completedEntries]);

  // Alerta Doxy-PEP activa (si existe)
  const hasActiveDoxyPep = useMemo(() => {
    if (!doxyPepTrackers || doxyPepTrackers.length === 0) return false;
    return doxyPepTrackers.some(
      (tracker) => !tracker.taken72h && !tracker.isDismissed
    );
  }, [doxyPepTrackers]);

  // Actualizar puntaje individual (1–5) o "¿Repetiría?" en 1 tap
  const handleRateEntry = (entry: DiaryEntry, score: number) => {
    audioEngine.playPulse();
    updateDiaryEntry(entry.id, {
      ...entry,
      isUpcoming: false,
      satisfaction: {
        expectationsRating: entry.satisfaction?.expectationsRating || score,
        chemistryLevel: entry.satisfaction?.chemistryLevel || score,
        boundariesRespect: entry.satisfaction?.boundariesRespect || 5,
        overallScore: score,
        wouldRepeat: entry.satisfaction?.wouldRepeat || "yes",
      },
    });
  };

  const handleToggleRepeat = (entry: DiaryEntry, nextRepeat: DiaryWouldRepeat) => {
    audioEngine.playPulse();
    const baseScore = entry.satisfaction?.overallScore || 4;
    updateDiaryEntry(entry.id, {
      ...entry,
      isUpcoming: false,
      satisfaction: {
        expectationsRating: entry.satisfaction?.expectationsRating || baseScore,
        chemistryLevel: entry.satisfaction?.chemistryLevel || baseScore,
        boundariesRespect: entry.satisfaction?.boundariesRespect || 5,
        overallScore: baseScore,
        wouldRepeat: nextRepeat,
      },
    });
  };

  const handleHeroReschedule = (entry: DiaryEntry, deltaMinutes = 30) => {
    audioEngine.playPulse();
    const [hh, mm] = (entry.time || "22:00")
      .split(":")
      .map((n) => parseInt(n, 10) || 0);
    const totalMinutes = hh * 60 + mm + deltaMinutes;
    const wrappedMinutes =
      ((totalMinutes % (24 * 60)) + 24 * 60) % (24 * 60);
    const newH = String(Math.floor(wrappedMinutes / 60)).padStart(2, "0");
    const newM = String(wrappedMinutes % 60).padStart(2, "0");
    const nextTime = `${newH}:${newM}`;

    updateDiaryEntry(entry.id, {
      ...entry,
      time: nextTime,
    });

    const linked = getLinkedProfile(entry);
    if (linked) {
      const msg = pickLang(
        language,
        `⏳ Reprogramé nuestro encuentro para hoy a las ${nextTime} hs.`,
        `⏳ Rescheduled our encounter for today at ${nextTime}.`,
        `⏳ Remarquei nosso encontro para hoje às ${nextTime}.`
      );
      sendChatMessage(linked.id, msg);
    }
  };

  const handleHeroPoliteCancel = (entry: DiaryEntry) => {
    audioEngine.playSubBass(50, 0.3);
    const linked = getLinkedProfile(entry);
    if (linked) {
      const msg = pickLang(
        language,
        `🤝 Hola @${linked.codename}, te aviso con tiempo que hoy no voy a poder llegar a nuestro encuentro. ¡Gracias por la buena onda y reprogramamos pronto!`,
        `🤝 Hey @${linked.codename}, heads up that I won't be able to make our encounter today. Thanks for understanding!`,
        `🤝 Oi @${linked.codename}, tô avisando com antecedência que hoje não vou conseguir ir no nosso encontro. Valeu pela compreensão, a gente remarca logo!`
      );
      sendChatMessage(linked.id, msg);
    }
    deleteDiaryEntry(entry.id);
  };

  const locationLabel = (cat?: string) => {
    switch (cat) {
      case "my_place":
        return pickLang(language, "Mi casa", "My place", "Meu local");
      case "their_place":
        return pickLang(language, "Su casa", "Their place", "Local dele");
      case "hotel":
        return "Hotel";
      case "bar_lounge":
        return pickLang(language, "Bar / Café", "Bar", "Bar / Café");
      case "club_darkroom":
        return pickLang(language, "Boliche / Darkroom", "Club", "Balada / Darkroom");
      default:
        return pickLang(language, "Encuentro", "Meet", "Encontro");
    }
  };

  return (
    <div className="w-full flex flex-col flex-1 min-h-[100dvh] bg-transparent text-glass-primary select-none animate-fade-in">
      {/* Cabecera Unificada + 2 Pestañas Limpias */}
      <SubrouteGlassHeader
        icon={
          <UserCheck
            className="w-4 h-4 text-[var(--vessel-accent-ink)] stroke-[2.25]"
            aria-hidden="true"
          />
        }
        title={t.diary.title || pickLang(language, "Agenda de Encuentros", "Encounter Diary", "Agenda de Encontros")}
        tag={pickLang(language, "Privado", "Private", "Privado")}
        subtitle={pickLang(
          language,
          "Tus próximas citas y el historial simple con tu puntaje.",
          "Your upcoming meets and simple history with ratings.",
          "Seus próximos encontros e histórico simples com sua avaliação."
        )}
        rightAction={
          <BrutalistButton
            data-testid="diary-schedule-btn"
            variant="primary"
            size="compact"
            onClick={() => {
              navigateToCreateDiary();
              audioEngine.playPulse();
            }}
            className="!rounded-full px-3.5"
          >
            <Plus className="w-4 h-4" />
            <span className="font-sans font-semibold text-xs sm:text-sm tracking-[-0.01em] whitespace-nowrap">
              {t.diary.scheduleBtn || pickLang(language, "Agendar", "Schedule", "Agendar")}
            </span>
          </BrutalistButton>
        }
        bottomSlot={
          <SegmentedTabGroup
            testId="diary-top-navigation-tabs"
            activeTab={mainTab}
            onChange={(tabId) => setMainTab(tabId as "my_day" | "my_agenda")}
            tabs={[
              {
                id: "my_day",
                label:
                  t.diary?.tabMyDay ||
                  pickLang(language, "Próximos", "Upcoming", "Próximos"),
                icon: (
                  <Zap className="hidden min-[430px]:inline-block w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-500 shrink-0" />
                ),
                testId: "diary-tab-schedule",
                badge: (
                  <span className="text-[11px] px-1.5 py-0.5 rounded-full font-sans tabular-nums bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 font-semibold ml-0.5">
                    {totalUpcomingCount}
                  </span>
                ),
              },
              {
                id: "my_agenda",
                label:
                  t.diary?.tabMyAgenda ||
                  pickLang(language, "Historial", "History", "Histórico"),
                icon: (
                  <BookOpen className="hidden min-[430px]:inline-block w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-500 shrink-0" />
                ),
                testId: "diary-tab-my-agenda",
                badge: (
                  <span className="text-[11px] px-1.5 py-0.5 rounded-full font-sans tabular-nums bg-obsidian-hover/80 text-glass-secondary font-semibold ml-0.5">
                    {completedEntries.length}
                  </span>
                ),
              },
            ]}
          />
        }
      />

      <div className="flex-1 w-full max-w-[2200px] mx-auto px-3.5 sm:px-6 lg:px-8 py-4 pb-[calc(6.5rem+env(safe-area-inset-bottom,0px))] lg:pb-10 space-y-4">

      {/* TAB 1: PRÓXIMOS ENCUENTROS */}
      {mainTab === "my_day" && (
        <div className="space-y-5 animate-fade-in">
          {/* Píldora discreta si hay ventana Doxy-PEP activa -> lleva a /safety */}
          {hasActiveDoxyPep && (
            <div
              role="button"
              tabIndex={0}
              onClick={() => {
                audioEngine.playPulse();
                safeStartViewTransition(() => {
                  router.push("/account/security?section=health");
                });
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  safeStartViewTransition(() => {
                    router.push("/account/security?section=health");
                  });
                }
              }}
              className="flex items-center justify-between gap-2 p-3 rounded-2xl bg-amber-500/15 border-0 text-amber-600 dark:text-amber-300 cursor-pointer hover:bg-amber-500/25 transition-all"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <ShieldCheck className="w-4 h-4 text-amber-500 shrink-0" aria-hidden="true" />
                <span className="font-sans text-xs font-semibold truncate">
                  {pickLang(
                    language,
                    "Recordatorio Doxy-PEP activo (72h)",
                    "Active Doxy-PEP window (72h)",
                    "Lembrete Doxy-PEP ativo (72h)"
                  )}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 font-sans text-xs font-bold text-amber-600 dark:text-amber-300 shrink-0">
                <span>{pickLang(language, "Ver Salud", "View Health", "Ver Saúde")}</span>
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </div>
          )}

          {/* Pactos activos */}
          {activePactsList.length > 0 && (
            <div className="space-y-3" data-testid="active-pacts-section">
              <div className="flex items-center gap-2 px-1">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <h3 className="font-sans text-xs font-bold uppercase text-glass-primary tracking-wider">
                  {pickLang(language, "Pactos en curso", "Active pacts", "Pactos ativos")}
                </h3>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-3.5">
                {activePactsList.map((pact) => {
                  const effectiveUid = currentUserUid || "my_profile_user";
                  const isPartyA = pact.partyA?.userId === effectiveUid;
                  const partnerUserId = isPartyA
                    ? pact.partyB?.userId
                    : pact.partyA?.userId;
                  const partnerId = partnerUserId || pact.chatId;
                  const partnerProfile = partnerUserId
                    ? getProfileById(partnerUserId) ||
                      profiles.find((p) => p.id === partnerUserId)
                    : undefined;
                  const partnerCodename =
                    partnerProfile?.codename ||
                    partnerUserId ||
                    pickLang(language, "Compañero", "Partner", "Parceiro");
                  const partnerAvatar = partnerProfile?.avatarUrl;
                  const isConfirmed =
                    pact.status === "confirmed" ||
                    pact.status === "accepted" ||
                    pact.status === "in_progress";
                  const isProposer = Boolean(
                    pact.proposerUid
                      ? pact.proposerUid === effectiveUid
                      : pact.partyA?.userId === effectiveUid
                  );
                  const zoneLabel =
                    pact.publicZone ||
                    pact.hostLocation?.addressPhase1 ||
                    pickLang(
                      language,
                      "Ubicación acordada",
                      "Agreed location",
                      "Local combinado"
                    );
                  const exitLabel =
                    pact.exitProtocol === "fast_encounter"
                      ? pickLang(language, "Directo", "Direct", "Direto")
                      : pact.exitProtocol === "sleepover"
                      ? pickLang(language, "Pasar la noche", "Sleepover", "Passar a noite")
                      : pickLang(language, "Ducha & charla", "Chill & chat", "Banho & papo");

                  return (
                    <StealthCard
                      key={pact.id}
                      tone="card"
                      padding="md"
                      radius="xl"
                      className="space-y-3 text-glass-primary"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <TacticalAvatar
                            src={partnerAvatar}
                            alt={partnerCodename}
                            codename={partnerCodename}
                            size="sm"
                            borderVariant={isConfirmed ? "emerald" : "violet"}
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <button
                                type="button"
                                onClick={() => {
                                  audioEngine.playPulse();
                                  if (partnerProfile) navigateToProfile(partnerProfile);
                                  else navigateToChat(partnerId);
                                }}
                                className="font-sans font-bold text-sm text-glass-primary hover:text-[var(--vessel-accent-ink)] truncate text-left cursor-pointer"
                              >
                                {partnerCodename}
                              </button>
                              <TacticalBadge
                                variant={isConfirmed ? "emerald" : "violet"}
                                size="xs"
                              >
                                {isConfirmed
                                  ? pickLang(language, "Confirmado", "Confirmed", "Confirmado")
                                  : pickLang(language, "Propuesto", "Proposed", "Proposto")}
                              </TacticalBadge>
                            </div>
                            <div className="flex items-center gap-1.5 text-xs font-sans text-glass-secondary mt-0.5">
                              <MapPin className="w-3.5 h-3.5 text-emerald-500 shrink-0" aria-hidden="true" />
                              <span className="truncate">{zoneLabel}</span>
                            </div>
                          </div>
                        </div>

                        {pact.whenLabel && (
                          <TacticalBadge variant={isConfirmed ? "emerald" : "violet"} size="xs">
                            {pact.whenLabel}
                          </TacticalBadge>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-1 flex-wrap">
                        <span className="inline-flex items-center gap-1.5 font-sans text-xs text-glass-secondary">
                          {pact.exitProtocol === "fast_encounter" ? (
                            <Clock className="w-3.5 h-3.5 text-[var(--vessel-accent-ink)] shrink-0" aria-hidden="true" />
                          ) : pact.exitProtocol === "sleepover" ? (
                            <Moon className="w-3.5 h-3.5 text-[var(--vessel-accent-ink)] shrink-0" aria-hidden="true" />
                          ) : (
                            <HeartHandshake className="w-3.5 h-3.5 text-[var(--vessel-accent-ink)] shrink-0" aria-hidden="true" />
                          )}
                          <span>{exitLabel}</span>
                        </span>

                        <div className="flex items-center gap-1.5 flex-wrap">
                          {!isConfirmed && !isProposer && (
                            <BrutalistButton
                              type="button"
                              variant="primary"
                              size="compact"
                              onClick={() => {
                                audioEngine.playPulse();
                                confirmPact(pact.id);
                              }}
                              className="text-xs"
                            >
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{pickLang(language, "Aceptar", "Accept", "Aceitar")}</span>
                            </BrutalistButton>
                          )}

                          <BrutalistButton
                            type="button"
                            variant={isConfirmed ? "primary" : "glass"}
                            size="compact"
                            onClick={() => {
                              audioEngine.playPulse();
                              navigateToChat(partnerId);
                            }}
                            className="text-xs"
                          >
                            <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Chat</span>
                          </BrutalistButton>

                          {isConfirmed && (
                            <BrutalistButton
                              type="button"
                              variant="glass"
                              size="compact"
                              onClick={() => {
                                audioEngine.playSubBass(55);
                                completePact(
                                  pact.id,
                                  pickLang(
                                    language,
                                    "Completado desde Agenda",
                                    "Completed from Diary",
                                    "Concluído pela Agenda"
                                  )
                                );
                                setMainTab("my_agenda");
                              }}
                              className="text-xs text-[var(--vessel-sage-ink)]"
                            >
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{pickLang(language, "Ya nos vimos", "We met", "Já nos vimos")}</span>
                            </BrutalistButton>
                          )}

                          <BrutalistButton
                            type="button"
                            variant="ghost"
                            size="compact"
                            onClick={() => {
                              audioEngine.playSubBass(60);
                              navigateToPact(pact.chatId, partnerId);
                            }}
                            className="text-xs"
                          >
                            {pickLang(language, "Ver pacto", "View pact", "Ver pacto")}
                          </BrutalistButton>

                          <BrutalistButton
                            type="button"
                            variant="ghost"
                            size="compact"
                            onClick={() => {
                              audioEngine.playSubBass(40);
                              cancelPact(pact.id);
                            }}
                            className="text-xs text-bloodNeon"
                          >
                            {pickLang(language, "Cancelar", "Cancel", "Cancelar")}
                          </BrutalistButton>
                        </div>
                      </div>
                    </StealthCard>
                  );
                })}
              </div>
            </div>
          )}

          {/* Citas agendadas */}
          {upcomingEntries.length === 0 ? (
            activePactsList.length === 0 && (
              <EmptyState
                icon={<Calendar className="w-6 h-6" aria-hidden="true" />}
                iconTone="violet"
                title={pickLang(
                  language,
                  "Nada en agenda por hoy",
                  "No upcoming dates scheduled",
                  "Nada na agenda por hoje"
                )}
                description={pickLang(
                  language,
                  "Cuando coordines un encuentro o agendes una salida aparecerá acá.",
                  "Scheduled meets and confirmed pacts will appear here.",
                  "Quando você combinar um encontro ou agendar algo, vai aparecer aqui."
                )}
                actions={
                  <BrutalistButton
                    variant="primary"
                    size="default"
                    onClick={() => {
                      navigateToCreateDiary();
                      audioEngine.playPulse();
                    }}
                  >
                    <Plus className="w-4 h-4" />
                    <span>
                      {t.diary.scheduleBtn ||
                        pickLang(language, "Agendar salida", "Schedule", "Agendar encontro")}
                    </span>
                  </BrutalistButton>
                }
              />
            )
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-3.5">
              {upcomingEntries.map((entry) => {
                const linkedProfile = getLinkedProfile(entry);
                const photoUrl =
                  entry.person.avatarUrl || linkedProfile?.avatarUrl;

                return (
                  <StealthCard
                    key={entry.id}
                    tone="card"
                    padding="md"
                    radius="xl"
                    className="space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <TacticalAvatar
                          src={photoUrl}
                          alt={entry.person.codename}
                          codename={entry.person.codename}
                          size="sm"
                          borderVariant="emerald"
                        />
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => {
                              audioEngine.playPulse();
                              if (linkedProfile) navigateToProfile(linkedProfile);
                              else setInspectExternalContact(entry.person);
                            }}
                            className="font-sans font-bold text-sm text-glass-primary hover:text-[var(--vessel-accent-ink)] truncate block text-left"
                          >
                            {entry.person.codename}
                          </button>
                          <div className="flex items-center gap-1.5 text-xs text-glass-secondary">
                            <MapPin className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                            <span className="truncate">
                              {entry.location?.name ||
                                locationLabel(entry.location?.category)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <TacticalBadge variant="emerald" size="xs">
                        {formatDiaryDateDisplay(entry.date, language)} ·{" "}
                        {entry.time || "22:00"} hs
                      </TacticalBadge>
                    </div>

                    <div className="flex items-center justify-between gap-2 flex-wrap pt-1">
                      <div className="flex items-center gap-1.5">
                        {linkedProfile && (
                          <BrutalistButton
                            type="button"
                            variant="primary"
                            size="compact"
                            onClick={() => {
                              audioEngine.playPulse();
                              navigateToChat(linkedProfile.id);
                            }}
                            className="text-xs"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>Chat</span>
                          </BrutalistButton>
                        )}
                        <BrutalistButton
                          type="button"
                          variant="glass"
                          size="compact"
                          onClick={() => handleHeroReschedule(entry, 30)}
                          className="text-xs"
                        >
                          <Clock className="w-3.5 h-3.5" />
                          <span>+30m</span>
                        </BrutalistButton>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <BrutalistButton
                          type="button"
                          variant="glass"
                          size="compact"
                          onClick={() => {
                            audioEngine.playPulse();
                            updateDiaryEntry(entry.id, {
                              ...entry,
                              isUpcoming: false,
                            });
                            setMainTab("my_agenda");
                          }}
                          className="text-xs text-[var(--vessel-sage-ink)]"
                        >
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{pickLang(language, "Ya nos vimos", "We met", "Já nos vimos")}</span>
                        </BrutalistButton>
                        <BrutalistButton
                          type="button"
                          variant="ghost"
                          size="compact"
                          onClick={() => handleHeroPoliteCancel(entry)}
                          className="text-xs text-bloodNeon"
                        >
                          {pickLang(language, "Cancelar con onda", "Cancel", "Cancelar na boa")}
                        </BrutalistButton>
                      </div>
                    </div>
                  </StealthCard>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: HISTORIAL SIMPLE DE ENCUENTROS + PUNTAJE INDIVIDUAL */}
      {mainTab === "my_agenda" && (
        <div className="space-y-4 animate-fade-in" data-testid="diary-simple-history">
          {/* 3 Métricas Simples */}
          <div className="grid grid-cols-3 gap-1.5 sm:gap-2.5 lg:gap-3.5">
            <KpiStatCard
              title={pickLang(language, "Encuentros", "Meets", "Encontros")}
              value={historyMetrics.total}
              icon={<Calendar className="w-4 h-4" />}
              tone="violet"
            />
            <KpiStatCard
              title={pickLang(language, "Promedio", "Average", "Média")}
              value={historyMetrics.avgScore > 0 ? `${historyMetrics.avgScore}/5` : "—"}
              icon={<Star className="w-4 h-4" />}
              tone="amber"
            />
            <KpiStatCard
              title={pickLang(language, "Repetiría", "Repeat", "Repetiria")}
              value={`${historyMetrics.repeatPercent}%`}
              icon={<HeartHandshake className="w-4 h-4" />}
              tone="emerald"
            />
          </div>

          {/* 3 Filtros Rápidos 1-Tap */}
          <div className="flex items-center gap-2 flex-wrap">
            <FilterPill
              size="sm"
              label={pickLang(language, "Todos", "All", "Todos")}
              count={completedEntries.length}
              active={historyFilter === "all"}
              onClick={() => setHistoryFilter("all")}
            />
            <FilterPill
              size="sm"
              label={pickLang(language, "Repetiría", "Would repeat", "Repetiria")}
              active={historyFilter === "repeat"}
              variant="emerald"
              onClick={() => setHistoryFilter("repeat")}
            />
            <FilterPill
              size="sm"
              label={pickLang(language, "Top (4–5★)", "Top (4–5★)", "Top (4–5★)")}
              active={historyFilter === "top_rated"}
              variant="amber"
              onClick={() => setHistoryFilter("top_rated")}
            />
          </div>

          {/* Lista Cronológica de Encuentros */}
          {filteredCompletedEntries.length === 0 ? (
            <EmptyState
              icon={<BookOpen className="w-6 h-6" aria-hidden="true" />}
              iconTone="violet"
              title={pickLang(
                language,
                "Sin encuentros registrados",
                "No logged encounters yet",
                "Sem encontros registrados"
              )}
              description={pickLang(
                language,
                "Registrá tus encuentros para llevar un historial privado con puntaje personal.",
                "Log your encounters to keep a private history with personal ratings.",
                "Registre seus encontros para manter um histórico privado com sua avaliação."
              )}
              actions={
                <BrutalistButton
                  variant="primary"
                  size="default"
                  onClick={() => navigateToCreateDiary()}
                >
                  <Plus className="w-4 h-4" />
                  <span>
                    {pickLang(language, "Registrar encuentro", "Log encounter", "Registrar encontro")}
                  </span>
                </BrutalistButton>
              }
            />
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-3.5">
              {filteredCompletedEntries.map((entry) => {
                const linkedProfile = getLinkedProfile(entry);
                const currentScore = entry.satisfaction?.overallScore || 0;
                const currentRepeat: DiaryWouldRepeat =
                  entry.satisfaction?.wouldRepeat || "maybe";
                const isNoteVisible = Boolean(revealedNotes[entry.id]);

                return (
                  <StealthCard
                    key={entry.id}
                    tone="card"
                    padding="md"
                    radius="xl"
                    data-testid={`diary-history-card-${entry.id}`}
                    className="space-y-3"
                  >
                    {/* Cabecera: Persona + Fecha + Lugar */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <TacticalAvatar
                          src={entry.person.avatarUrl || linkedProfile?.avatarUrl}
                          alt={entry.person.codename}
                          codename={entry.person.codename}
                          size="sm"
                          borderVariant="violet"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <button
                              type="button"
                              onClick={() => {
                                audioEngine.playPulse();
                                if (linkedProfile) navigateToProfile(linkedProfile);
                                else setInspectExternalContact(entry.person);
                              }}
                              className="font-sans font-bold text-sm text-glass-primary hover:text-[var(--vessel-accent-ink)] truncate text-left"
                            >
                              {entry.person.codename}
                            </button>
                            {entry.person.role && (
                              <TacticalBadge variant="violet" size="xs">
                                {getRoleDisplayLabel(entry.person.role, language)}
                              </TacticalBadge>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 text-xs text-glass-secondary mt-0.5">
                            <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                            <span className="truncate">
                              {entry.location?.name ||
                                locationLabel(entry.location?.category)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <span className="text-[11px] font-sans tabular-nums text-glass-muted shrink-0">
                        {formatDiaryDateDisplay(entry.date, language)}
                        {entry.time ? ` · ${entry.time}` : ""}
                      </span>
                    </div>

                    {/* Puntaje Individual Interactivo (1 a 5 estrellas) + ¿Volverías a verlo? */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-2.5 rounded-2xl satin-well-input">
                      <div className="flex items-center gap-0.5 flex-wrap">
                        <span className="text-[11px] font-sans font-semibold text-glass-secondary mr-1">
                          {pickLang(language, "Puntaje:", "Rating:", "Nota:")}
                        </span>
                        {[1, 2, 3, 4, 5].map((star) => {
                          const filled = star <= currentScore;
                          return (
                            <button
                              key={star}
                              type="button"
                              aria-label={`${pickLang(
                                language,
                                "Puntuar",
                                "Rate",
                                "Avaliar"
                              )} ${star} ${pickLang(
                                language,
                                "estrellas",
                                "stars",
                                "estrelas"
                              )}`}
                              onClick={() => handleRateEntry(entry, star)}
                              className="min-w-[40px] min-h-[44px] rounded-xl flex items-center justify-center hover:bg-amber-500/15 active:scale-90 transition-transform cursor-pointer"
                            >
                              <Star
                                className={`w-4 h-4 ${
                                  filled
                                    ? "fill-amber-400 text-amber-400"
                                    : "text-glass-muted"
                                }`}
                                aria-hidden="true"
                              />
                            </button>
                          );
                        })}
                        {currentScore > 0 && (
                          <span className="text-xs font-sans font-bold tabular-nums text-amber-400 ml-1">
                            {currentScore}/5
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1 flex-wrap">
                        <span className="text-[11px] font-sans text-glass-muted mr-1">
                          {pickLang(language, "¿Repetir?", "Again?", "Repetir?")}
                        </span>
                        {(
                          [
                            { id: "yes" as const, label: pickLang(language, "Sí", "Yes", "Sim") },
                            { id: "maybe" as const, label: pickLang(language, "Tal vez", "Maybe", "Talvez") },
                            { id: "never" as const, label: pickLang(language, "No", "No", "Não") },
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => handleToggleRepeat(entry, opt.id)}
                            className={`px-3 py-1.5 min-h-[44px] rounded-full text-xs font-sans font-semibold transition-colors cursor-pointer ${
                              currentRepeat === opt.id
                                ? opt.id === "yes"
                                  ? "bg-emerald-500/20 text-[var(--vessel-sage-ink)]"
                                  : opt.id === "never"
                                  ? "bg-bloodNeon/20 text-bloodNeon"
                                  : "bg-amber-500/20 text-[var(--vessel-amber-ink)]"
                                : "text-glass-muted hover:text-glass-primary"
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Nota privada colapsable */}
                    {entry.privateNotes && (
                      <div className="space-y-1.5">
                        <button
                          type="button"
                          onClick={() => toggleNoteReveal(entry.id)}
                          className="inline-flex items-center gap-1.5 text-xs font-sans font-medium text-[var(--vessel-accent-ink)] hover:underline cursor-pointer"
                        >
                          {isNoteVisible ? (
                            <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : (
                            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                          <span>
                            {isNoteVisible
                              ? pickLang(language, "Ocultar nota privada", "Hide private note", "Ocultar nota privada")
                              : pickLang(language, "Ver nota privada", "View private note", "Ver nota privada")}
                          </span>
                        </button>
                        {isNoteVisible && (
                          <p className="text-xs font-sans text-glass-secondary satin-well-input p-2.5 rounded-xl leading-relaxed">
                            {entry.privateNotes}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Acciones compactas */}
                    <div className="flex items-center justify-between gap-2 pt-1 flex-wrap">
                      <div className="flex items-center gap-1.5">
                        {linkedProfile && (
                          <BrutalistButton
                            type="button"
                            variant="glass"
                            size="compact"
                            onClick={() => {
                              audioEngine.playPulse();
                              navigateToChat(linkedProfile.id);
                            }}
                            className="text-xs"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>Chat</span>
                          </BrutalistButton>
                        )}
                        <BrutalistButton
                          type="button"
                          variant="glass"
                          size="compact"
                          onClick={() => {
                            addDoxyPepTracker({
                              partnerCodename: entry.person.codename,
                              encounterDate: entry.date,
                              encounterTime: entry.time || "22:00",
                            });
                            safeStartViewTransition(() => {
                              router.push("/account/security?section=health");
                            });
                          }}
                          className="text-xs text-[var(--vessel-sage-ink)]"
                        >
                          <HeartPulse className="w-3.5 h-3.5" />
                          <span>Doxy-PEP 72h</span>
                        </BrutalistButton>
                      </div>

                      <div className="flex items-center gap-1">
                        <BrutalistButton
                          type="button"
                          variant="ghost"
                          size="compact-icon"
                          onClick={() =>
                            navigateToCreateDiary(entry.person.profileId, entry.id)
                          }
                          aria-label={pickLang(language, "Editar encuentro", "Edit encounter", "Editar encontro")}
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </BrutalistButton>

                        {confirmDeleteId === entry.id ? (
                          <BrutalistButton
                            type="button"
                            variant="danger"
                            size="compact"
                            onClick={() => {
                              deleteDiaryEntry(entry.id);
                              setConfirmDeleteId(null);
                            }}
                            className="text-xs"
                          >
                            {pickLang(language, "Confirmar", "Confirm", "Confirmar")}
                          </BrutalistButton>
                        ) : (
                          <BrutalistButton
                            type="button"
                            variant="ghost"
                            size="compact-icon"
                            onClick={() => setConfirmDeleteId(entry.id)}
                            aria-label={pickLang(language, "Eliminar encuentro", "Delete encounter", "Excluir encontro")}
                            className="hover:text-bloodNeon"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </BrutalistButton>
                        )}
                      </div>
                    </div>
                  </StealthCard>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Modal de Contacto Externo */}
      {inspectExternalContact && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-scrim-backdrop backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in"
        >
          <div
            className="liquid-glass-sheet border-0 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl overflow-y-auto text-glass-primary"
            style={{
              maxHeight:
                "min(88dvh, calc(100dvh - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px) - 2rem))",
            }}
          >
            <div className="flex items-center justify-between pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-electricViolet/15 text-electricViolet-glow">
                  <UserCheck className="w-4 h-4" />
                </div>
                <h3 className="font-sans font-bold text-glass-primary text-sm">
                  {pickLang(language, "Contacto", "Contact", "Contato")} ·{" "}
                  {inspectExternalContact.codename}
                </h3>
              </div>
              <BrutalistButton
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setInspectExternalContact(null)}
                aria-label={pickLang(language, "Cerrar", "Close", "Fechar")}
              >
                <X className="w-4 h-4" />
              </BrutalistButton>
            </div>

            <div className="flex items-center gap-4">
              <VaultEncryptedImage
                src={inspectExternalContact.avatarUrl}
                uid={currentUserUid}
                alt={inspectExternalContact.codename}
                className="w-20 h-20 rounded-2xl object-cover border-0 shadow-md"
              />
              <div className="space-y-1">
                <h4 className="font-sans font-bold text-glass-primary text-base">
                  {inspectExternalContact.codename}
                </h4>
                {inspectExternalContact.age && (
                  <p className="text-xs font-sans text-glass-secondary">
                    {inspectExternalContact.age}{" "}
                    {pickLang(language, "años", "yo", "anos")}
                  </p>
                )}
                {inspectExternalContact.role && (
                  <span className="inline-block text-[11px] font-sans font-semibold text-electricViolet-glow bg-electricViolet/15 border-0 px-2.5 py-0.5 rounded-full">
                    {getRoleDisplayLabel(inspectExternalContact.role, language)}
                  </span>
                )}
              </div>
            </div>

            {inspectExternalContact.privateNotes && (
              <div className="satin-well-input rounded-2xl p-3 border-0 space-y-1 shadow-inner">
                <span className="text-[11px] font-sans uppercase text-glass-secondary font-semibold">
                  {pickLang(language, "Notas privadas", "Private notes", "Notas privadas")}
                </span>
                <p className="text-xs font-sans text-glass-primary">
                  {inspectExternalContact.privateNotes}
                </p>
              </div>
            )}

            <BrutalistButton
              type="button"
              variant="primary"
              size="compact"
              onClick={() => setInspectExternalContact(null)}
              className="w-full py-2.5 min-h-[44px]"
            >
              {pickLang(language, "Cerrar", "Close", "Fechar")}
            </BrutalistButton>
          </div>
        </div>
      )}
      </div>
    </div>
  );
};
