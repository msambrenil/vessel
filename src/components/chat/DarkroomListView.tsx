"use client";

import React, { useState, useMemo } from "react";
import { useRouter } from "@/lib/navigation/router";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import {
  useRadarMatrix,
  useChat,
  useDiary,
  useSettings,
  usePact,
  createFallbackProfile,
} from "@/context/VesselContext";
import { useGroupsOptional } from "@/context/domains/GroupsContext";
import {
  MessageSquare,
  Zap,
  LayoutGrid,
  Clock,
  ChevronRight,
  Mic,
  Calendar,
  MapPin,
  HeartHandshake,
  Home,
  Flame,
  Navigation,
  SearchX,
} from "lucide-react";
import { VerificationBadge } from "@/components/auth/VerificationBadge";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { pickLang } from "@/lib/i18n/translations";
import { isProfileAvailableNow } from "@/lib/presence/availability";
import {
  formatLocaleTime24h,
  hasHostingCapability,
  getLocalTodayIso,
} from "@/lib/calendar/dateLocale";
import { VesselProfile } from "@/types/vessel";
import {
  isGhostOrMockProfile,
  isGhostOrMockProfileId,
} from "@/lib/firebase/matrixService";
import {
  SegmentedTabGroup,
  SegmentedTabItem,
  TacticalAvatar,
  TacticalBadge,
  BrutalistButton,
  FilterPill,
  TacticalSearchInput,
  HorizontalScrollRail,
  StealthCard,
  ConversationListItem,
  EmptyState,
} from "@/components/ui";
import { PulsesView } from "@/components/pulses/PulsesView";
import { GroupsTabView } from "@/components/groups/GroupsTabView";
import { calculateThreadStatus } from "@/lib/circle/threadLifecycleService";

interface DarkroomListViewProps {
  onOpenChat: (profileId: string) => void;
  initialSection?: "chats" | "groups" | "pulses";
  selectedProfileId?: string | null;
  compactPane?: boolean;
}

export const DarkroomListView: React.FC<DarkroomListViewProps> = ({
  onOpenChat,
  initialSection,
  selectedProfileId,
  compactPane = false,
}) => {
  const router = useRouter();
  const {
    profiles,
    knownProfiles,
    getProfileById,
    transmissions,
    receivedPulses,
    unreadPulsesCount,
    hasMutualPulse,
    setActiveView,
    setSelectedProfile,
  } = useRadarMatrix();

  const { chatMessages, activeRendezvous } = useChat();
  const { diaryEntries, getProfileDossier } = useDiary();
  const { t, language, featureFlags } = useSettings();
  const { pacts } = usePact();
  const groupsCtx =
    typeof useGroupsOptional === "function" ? useGroupsOptional() : undefined;
  const groupsEnabled = featureFlags?.groupsEnabled ?? true;

  const [chatFilter, setChatFilter] = useState<"chats" | "groups" | "pulses">(
    () => {
      if (initialSection === "groups" && groupsEnabled) return "groups";
      if (initialSection === "pulses") return "pulses";
      return "chats";
    }
  );
  const [chatSubFilter, setChatSubFilter] = useState<"all" | "unread" | "hosting">("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Map of profiles by ID & codename combining active radar and cached profiles
  const profilesMap = useMemo(() => {
    const map = new Map<string, VesselProfile>();
    Object.values(knownProfiles || {}).forEach((p) => {
      map.set(p.id, p);
      if (p.codename) map.set(p.codename.toLowerCase(), p);
    });
    profiles.forEach((p) => {
      map.set(p.id, p);
      if (p.codename) map.set(p.codename.toLowerCase(), p);
    });
    return map;
  }, [profiles, knownProfiles]);

  // Received pulses enriched & filtered
  const enrichedReceivedPulses = useMemo(() => {
    return receivedPulses
      .filter((pulse) => !isGhostOrMockProfileId(pulse.fromProfileId))
      .map((pulse) => ({
        ...pulse,
        profile:
          profilesMap.get(pulse.fromProfileId) ||
          (pulse.fromCodename
            ? profilesMap.get(pulse.fromCodename.toLowerCase())
            : undefined) ||
          (getProfileById ? getProfileById(pulse.fromProfileId) : undefined) ||
          createFallbackProfile(pulse.fromProfileId || "usuario"),
      }))
      .filter((item) => !(item.profile && isGhostOrMockProfile(item.profile)))
      .sort(
        (a, b) =>
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );
  }, [receivedPulses, profilesMap, getProfileById]);

  const mutualPulseProfiles = useMemo(() => {
    if (!hasMutualPulse) return [];
    return enrichedReceivedPulses.filter(
      (p) => p.profile && hasMutualPulse(p.profile.id)
    );
  }, [enrichedReceivedPulses, hasMutualPulse]);

  const conversationPartnerIds = useMemo(() => {
    const ids = new Set<string>();
    Object.entries(chatMessages).forEach(([id, msgs]) => {
      if (msgs && msgs.length > 0 && id !== "me" && id !== "system") {
        if (isGhostOrMockProfileId(id)) return;
        ids.add(id);
      }
    });
    Object.entries(transmissions).forEach(([id, count]) => {
      if (count && count > 0 && id !== "me" && id !== "system") {
        if (isGhostOrMockProfileId(id)) return;
        ids.add(id);
      }
    });
    if (hasMutualPulse) {
      enrichedReceivedPulses.forEach((pulse) => {
        if (pulse.profile && hasMutualPulse(pulse.profile.id)) {
          if (isGhostOrMockProfileId(pulse.profile.id)) return;
          ids.add(pulse.profile.id);
        }
      });
    }
    return Array.from(ids);
  }, [chatMessages, transmissions, enrichedReceivedPulses, hasMutualPulse]);

  // Priority sorting: unread threads first, then most recent interaction
  const profilesWithInteractions = useMemo(() => {
    return conversationPartnerIds
      .map(
        (id) =>
          profilesMap.get(id) ||
          (getProfileById ? getProfileById(id) : undefined) ||
          createFallbackProfile(id)
      )
      .filter((p): p is VesselProfile => {
        if (!p || !p.id) return false;
        if (isGhostOrMockProfile(p)) return false;
        return true;
      })
      .sort((a, b) => {
        const msgsA = chatMessages[a.id] || [];
        const msgsB = chatMessages[b.id] || [];
        const unreadA = msgsA.some(
          (m) => m.senderId !== "me" && m.senderId !== "system" && !m.isRead
        );
        const unreadB = msgsB.some(
          (m) => m.senderId !== "me" && m.senderId !== "system" && !m.isRead
        );
        if (unreadA !== unreadB) return unreadA ? -1 : 1;

        const lastA = msgsA[msgsA.length - 1];
        const lastB = msgsB[msgsB.length - 1];
        const timeA = lastA?.timestamp ? new Date(lastA.timestamp).getTime() : 0;
        const timeB = lastB?.timestamp ? new Date(lastB.timestamp).getTime() : 0;
        return timeB - timeA;
      });
  }, [conversationPartnerIds, profilesMap, getProfileById, chatMessages]);

  const hostingChatProfiles = useMemo(
    () =>
      profilesWithInteractions.filter((p) => hasHostingCapability(p.mobility)),
    [profilesWithInteractions]
  );

  const unreadChatProfiles = useMemo(() => {
    return profilesWithInteractions.filter((p) => {
      const thread = chatMessages[p.id] || [];
      return thread.some(
        (m) => m.senderId !== "me" && m.senderId !== "system" && !m.isRead
      );
    });
  }, [profilesWithInteractions, chatMessages]);

  // Today's upcoming dates for priority tray
  const todayUpcomingDates = useMemo(() => {
    const todayIso = getLocalTodayIso();
    return diaryEntries
      .filter((entry) => entry.isUpcoming && entry.date === todayIso)
      .sort((a, b) => (a.time || "00:00").localeCompare(b.time || "00:00"));
  }, [diaryEntries]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  // Filtered by sub-filter and live search query
  const filteredChatList = useMemo(() => {
    const base =
      chatSubFilter === "hosting"
        ? hostingChatProfiles
        : chatSubFilter === "unread"
        ? unreadChatProfiles
        : profilesWithInteractions;

    if (!normalizedQuery) return base;

    return base.filter((profile) => {
      const dossier = getProfileDossier(profile.id);
      const displayName = (dossier?.customAlias || profile.codename || "").toLowerCase();
      const codename = (profile.codename || "").toLowerCase();
      const thread = chatMessages[profile.id] || [];
      const lastMsg = thread[thread.length - 1];
      const lastText = (lastMsg?.text || "").toLowerCase();

      return (
        displayName.includes(normalizedQuery) ||
        codename.includes(normalizedQuery) ||
        lastText.includes(normalizedQuery)
      );
    });
  }, [
    chatSubFilter,
    hostingChatProfiles,
    unreadChatProfiles,
    profilesWithInteractions,
    normalizedQuery,
    getProfileDossier,
    chatMessages,
  ]);

  const unreadGroupsCount = groupsCtx?.unreadGroupsCount ?? 0;
  const myGroupsCount = groupsCtx?.myGroups?.length ?? 0;

  // Canonical inbox tabs with Dual-Theme TacticalBadge counters
  const tabItems = useMemo<SegmentedTabItem<"chats" | "groups" | "pulses">[]>(() => {
    const items: SegmentedTabItem<"chats" | "groups" | "pulses">[] = [
      {
        id: "chats",
        label: pickLang(language, "Hilos", "Threads", "Conversas"),
        badge:
          unreadChatProfiles.length > 0 ? (
            <TacticalBadge variant="danger" size="xs" pulse>
              {unreadChatProfiles.length}
            </TacticalBadge>
          ) : profilesWithInteractions.length > 0 ? (
            <TacticalBadge variant="neutral" size="xs">
              {profilesWithInteractions.length}
            </TacticalBadge>
          ) : undefined,
      },
    ];

    if (groupsEnabled) {
      items.push({
        id: "groups",
        label: pickLang(language, "Grupos", "Groups", "Grupos"),
        badge:
          unreadGroupsCount > 0 ? (
            <TacticalBadge variant="danger" size="xs" pulse>
              {unreadGroupsCount}
            </TacticalBadge>
          ) : myGroupsCount > 0 ? (
            <TacticalBadge variant="neutral" size="xs">
              {myGroupsCount}
            </TacticalBadge>
          ) : undefined,
      });
    }

    items.push({
      id: "pulses",
      label: pickLang(language, "Toques", "Pulses", "Toques"),
      badge:
        unreadPulsesCount > 0 ? (
          <TacticalBadge variant="danger" size="xs" pulse>
            {unreadPulsesCount}
          </TacticalBadge>
        ) : enrichedReceivedPulses.length > 0 ? (
          <TacticalBadge variant="neutral" size="xs">
            {enrichedReceivedPulses.length}
          </TacticalBadge>
        ) : undefined,
    });

    return items;
  }, [
    language,
    groupsEnabled,
    unreadGroupsCount,
    myGroupsCount,
    profilesWithInteractions.length,
    unreadChatProfiles.length,
    unreadPulsesCount,
    enrichedReceivedPulses.length,
  ]);

  const hasLiveEncounters = Boolean(
    activeRendezvous || todayUpcomingDates.length > 0
  );
  const liveCount = (activeRendezvous ? 1 : 0) + todayUpcomingDates.length;

  const handleGoToRadar = () => {
    setActiveView("grid");
    safeStartViewTransition(() => {
      router.push("/radar");
    });
  };

  return (
    <div
      className={`flex flex-col flex-1 select-none bg-transparent text-glass-primary ${
        compactPane
          ? "p-2.5 pb-6 space-y-2.5 min-h-0"
          : "p-3 sm:p-4 pb-[calc(6.5rem+env(safe-area-inset-bottom,0px))] sm:pb-28 space-y-3.5 min-h-[calc(100dvh-140px)]"
      }`}
    >
      {/* NIVEL 1: BARRA DE COMANDO (Tabs + Buscador + Filtros 1-Tap en flujo normal para nunca tapar los primeros chats) */}
      <header className="relative z-10 satin-surface-card rounded-[20px] p-2.5 sm:p-3 space-y-2.5 shadow-card-elevation">
        <SegmentedTabGroup
          idPrefix="chat-inbox"
          tabs={tabItems}
          activeTab={chatFilter}
          onChange={(id) => setChatFilter(id as typeof chatFilter)}
          variant="obsidian"
          size="default"
          className="w-full"
          ariaLabel={pickLang(
            language,
            "Bandeja de comunicación",
            "Communication inbox",
            "Caixa de mensagens"
          )}
        />

        {chatFilter === "chats" &&
          (profilesWithInteractions.length > 0 || Boolean(normalizedQuery)) && (
            <TacticalSearchInput
              shape="capsule"
              testId="chat-search-input"
              value={searchQuery}
              onChange={setSearchQuery}
              onClear={() => setSearchQuery("")}
              placeholder={pickLang(
                language,
                "Buscar por nombre o mensaje...",
                "Search by name or message...",
                "Buscar por nome ou mensagem..."
              )}
              ariaLabel={pickLang(
                language,
                "Buscar conversaciones",
                "Search conversations",
                "Buscar conversas"
              )}
            />
          )}

        {chatFilter === "chats" &&
          (unreadChatProfiles.length > 0 ||
            hostingChatProfiles.length > 0 ||
            chatSubFilter !== "all") && (
            <HorizontalScrollRail className="py-0.5">
              <FilterPill
                label={pickLang(language, "Todos", "All", "Todos")}
                active={chatSubFilter === "all"}
                onClick={() => setChatSubFilter("all")}
                count={profilesWithInteractions.length}
                size="sm"
              />
              {unreadChatProfiles.length > 0 && (
                <FilterPill
                  label={pickLang(language, "No leídos", "Unread", "Não lidas")}
                  active={chatSubFilter === "unread"}
                  variant="blood"
                  onClick={() => setChatSubFilter("unread")}
                  count={unreadChatProfiles.length}
                  size="sm"
                />
              )}
              {hostingChatProfiles.length > 0 && (
                <FilterPill
                  label={pickLang(language, "Tienen lugar", "Hosting", "Tem local")}
                  icon={<Home className="w-3.5 h-3.5" aria-hidden="true" />}
                  active={chatSubFilter === "hosting"}
                  variant="emerald"
                  onClick={() => setChatSubFilter("hosting")}
                  count={hostingChatProfiles.length}
                  size="sm"
                />
              )}
            </HorizontalScrollRail>
          )}
      </header>

      {/* NIVEL 2: BANDEJA PRIORITARIA — ENCUENTROS EN CURSO & CITAS DE HOY */}
      {chatFilter === "chats" && hasLiveEncounters && !normalizedQuery && (
        <section
          aria-label={pickLang(
            language,
            "Encuentros activos y citas de hoy",
            "Active meets & today's dates",
            "Encontros ativos e datas de hoje"
          )}
          className="space-y-2 pt-0.5"
        >
          <div className="flex items-center justify-between px-1">
            <h2 className="text-xs font-sans font-semibold text-glass-secondary flex items-center gap-1.5">
              <Navigation
                className="w-3.5 h-3.5 text-bloodNeon shrink-0"
                aria-hidden="true"
              />
              <span>
                {pickLang(
                  language,
                  "En curso & citas de hoy",
                  "Active & today's dates",
                  "Em andamento e encontros de hoje"
                )}
              </span>
            </h2>
            <TacticalBadge variant="violet" size="xs">
              {liveCount}{" "}
              {liveCount === 1
                ? pickLang(language, "activo", "active", "ativo")
                : pickLang(language, "activos", "active", "ativos")}
            </TacticalBadge>
          </div>

          <HorizontalScrollRail className="py-0.5">
            {activeRendezvous && (() => {
              const targetProfile = profilesMap.get(activeRendezvous.profileId);
              return (
                <StealthCard
                  key="rendezvous-capsule"
                  as="button"
                  type="button"
                  interactive
                  tone="card"
                  padding="sm"
                  radius="md"
                  onClick={() => {
                    audioEngine.playPulse();
                    onOpenChat(activeRendezvous.profileId);
                  }}
                  aria-label={pickLang(
                    language,
                    `Abrir encuentro activo con ${activeRendezvous.profileCodename}`,
                    `Open active meet with ${activeRendezvous.profileCodename}`,
                    `Abrir encontro ativo com ${activeRendezvous.profileCodename}`
                  )}
                  className="flex items-center gap-2.5 pr-3 text-left shrink-0 ring-1 ring-inset ring-bloodNeon/35 bg-bloodNeon/[0.06] min-h-[56px]"
                >
                  <TacticalAvatar
                    src={targetProfile?.avatarUrl}
                    alt={activeRendezvous.profileCodename}
                    codename={activeRendezvous.profileCodename}
                    size="xs"
                    borderVariant="blood"
                    hasUnreadPing={true}
                    pingVariant="blood"
                  />
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-sans font-bold text-glass-primary truncate max-w-[120px]">
                        {activeRendezvous.profileCodename}
                      </span>
                      <TacticalBadge variant="danger" size="xs" pulse>
                        {pickLang(language, "PIN activo", "Live PIN", "PIN ativo")}
                      </TacticalBadge>
                    </div>
                    <p className="text-[11px] font-sans text-bloodNeon font-medium truncate flex items-center gap-1">
                      <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                      <span>
                        {pickLang(
                          language,
                          "Encuentro en curso",
                          "Meet in progress",
                          "Encontro em andamento"
                        )}
                      </span>
                    </p>
                  </div>
                  <ChevronRight
                    className="w-4 h-4 text-bloodNeon shrink-0"
                    aria-hidden="true"
                  />
                </StealthCard>
              );
            })()}

            {todayUpcomingDates.map((entry) => {
              const partnerId = entry.person.profileId;
              const partnerProfile = partnerId
                ? profilesMap.get(partnerId)
                : undefined;
              return (
                <StealthCard
                  key={entry.id}
                  as="button"
                  type="button"
                  interactive
                  tone="card"
                  padding="sm"
                  radius="md"
                  onClick={() => {
                    audioEngine.playPulse();
                    if (partnerId) {
                      onOpenChat(partnerId);
                    }
                  }}
                  aria-label={pickLang(
                    language,
                    `Abrir chat de cita de hoy con ${entry.person.codename}`,
                    `Open today's date chat with ${entry.person.codename}`,
                    `Abrir chat do encontro de hoje com ${entry.person.codename}`
                  )}
                  className="flex items-center gap-2.5 pr-3 text-left shrink-0 ring-1 ring-inset ring-electricViolet/25 min-h-[56px]"
                >
                  <TacticalAvatar
                    src={entry.person.avatarUrl || partnerProfile?.avatarUrl}
                    alt={entry.person.codename}
                    codename={entry.person.codename}
                    size="xs"
                    borderVariant="violet"
                  />
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-sans font-bold text-glass-primary truncate max-w-[120px]">
                        {entry.person.codename}
                      </span>
                      {entry.time && (
                        <TacticalBadge variant="emerald" size="xs">
                          {entry.time} hs
                        </TacticalBadge>
                      )}
                    </div>
                    <p className="text-[11px] font-sans text-glass-secondary truncate flex items-center gap-1">
                      <Calendar
                        className="w-3 h-3 text-[var(--vessel-accent-ink)] shrink-0"
                        aria-hidden="true"
                      />
                      <span>
                        {entry.location?.name ||
                          pickLang(
                            language,
                            "Cita agendada hoy",
                            "Scheduled today",
                            "Encontro marcado hoje"
                          )}
                      </span>
                    </p>
                  </div>
                  <ChevronRight
                    className="w-4 h-4 text-[var(--vessel-accent-ink)] shrink-0"
                    aria-hidden="true"
                  />
                </StealthCard>
              );
            })}
          </HorizontalScrollRail>
        </section>
      )}

      {/* NIVEL 3 & 4: BANDEJA DE CONVERSACIONES, GRUPOS O PESTAÑA TOQUES */}
      {chatFilter === "groups" && groupsEnabled ? (
        <div
          id="panel-chat-inbox-groups"
          role="tabpanel"
          aria-labelledby="chat-inbox-tab-groups"
        >
          <GroupsTabView />
        </div>
      ) : chatFilter === "pulses" ? (
        <div
          id="panel-chat-inbox-pulses"
          role="tabpanel"
          aria-labelledby="chat-inbox-tab-pulses"
        >
          <PulsesView onOpenChat={onOpenChat} embedded={true} />
        </div>
      ) : (
        <div
          id="panel-chat-inbox-chats"
          role="tabpanel"
          aria-labelledby="chat-inbox-tab-chats"
          className="space-y-2.5"
        >
          {filteredChatList.length > 0 ? (
            filteredChatList.map((profile) => {
              const thread = chatMessages[profile.id] || [];
              const lastMsg = thread[thread.length - 1];
              const signalCount = transmissions[profile.id] || 0;
              const dossier = getProfileDossier(profile.id);
              const hasPactAccepted = Object.values(pacts || {}).some(
                (p) =>
                  (p.status === "accepted" || p.status === "completed") &&
                  (p.partyA?.userId === profile.id ||
                    p.partyB?.userId === profile.id)
              );
              const threadStatus = calculateThreadStatus(profile.id, thread, {
                hasPact: hasPactAccepted,
                isCircleMember: false,
              });

              const unreadCount = thread.filter(
                (m) =>
                  m.senderId !== "me" && m.senderId !== "system" && !m.isRead
              ).length;

              const isMatch = Boolean(
                hasMutualPulse?.(profile.id) ||
                  mutualPulseProfiles.some(
                    (p) => p.profile?.id === profile.id
                  )
              );

              // Synthesized Dual-Theme snippet (100% Lucide icons, zero raw emojis/mono)
              let snippetContent: React.ReactNode = null;
              if (lastMsg) {
                if (lastMsg.isBurnOnView || lastMsg.isBurned) {
                  snippetContent = (
                    <span className="inline-flex items-center gap-1.5 text-bloodNeon font-medium">
                      <Flame className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">
                        {pickLang(
                          language,
                          "Mensaje efímero (1 vista)",
                          "Burn message (1 view)",
                          "Mensagem efêmera (1 vis.)"
                        )}
                      </span>
                    </span>
                  );
                } else if (lastMsg.isVoiceMessage) {
                  snippetContent = (
                    <span className="inline-flex items-center gap-1.5 text-[var(--vessel-sage-ink)] font-medium">
                      <Mic className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate font-sans tabular-nums">
                        {pickLang(
                          language,
                          `Nota de voz (${lastMsg.voiceData?.durationSeconds || 0}s)`,
                          `Voice note (${lastMsg.voiceData?.durationSeconds || 0}s)`,
                          `Áudio (${lastMsg.voiceData?.durationSeconds || 0}s)`
                        )}
                      </span>
                    </span>
                  );
                } else if (
                  lastMsg.isKindClosure ||
                  (lastMsg.text &&
                    lastMsg.text.includes("PROTOCOLO CERO PLANTONES")) ||
                  (lastMsg.text && lastMsg.text.includes("Puntos de Respeto"))
                ) {
                  snippetContent = (
                    <span className="inline-flex items-center gap-1.5 text-[var(--vessel-sage-ink)] font-medium">
                      <HeartHandshake
                        className="w-3.5 h-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span className="truncate">
                        {pickLang(
                          language,
                          "Salida con onda (+5 Respeto)",
                          "Kind exit (+5 Respect)",
                          "Sair na boa (+5 Respeito)"
                        )}
                      </span>
                    </span>
                  );
                } else if (lastMsg.isSecureWaypoint) {
                  snippetContent = (
                    <span className="inline-flex items-center gap-1.5 text-[var(--vessel-accent-ink)] font-medium">
                      <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">
                        {pickLang(
                          language,
                          "Punto de encuentro (Fase 1)",
                          "Safe waypoint (Phase 1)",
                          "Ponto de encontro (Fase 1)"
                        )}
                      </span>
                    </span>
                  );
                } else if (lastMsg.isEncounterTicket) {
                  snippetContent = (
                    <span className="inline-flex items-center gap-1.5 text-[var(--vessel-amber-ink)] font-medium">
                      <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">
                        {pickLang(
                          language,
                          "Ticket de cita enviado",
                          "Encounter ticket",
                          "Bilhete de encontro"
                        )}
                      </span>
                    </span>
                  );
                } else if (lastMsg.isPreFlightChecklist) {
                  snippetContent = (
                    <span className="inline-flex items-center gap-1.5 text-[var(--vessel-accent-ink)] font-medium">
                      <Zap className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">
                        {pickLang(
                          language,
                          "Sintonía previa de encuentro",
                          "Pre-flight agreement",
                          "Sintonia prévia do encontro"
                        )}
                      </span>
                    </span>
                  );
                } else {
                  snippetContent = (
                    <span className="truncate">{lastMsg.text}</span>
                  );
                }
              } else if (hasMutualPulse?.(profile.id)) {
                snippetContent = (
                  <span className="inline-flex items-center gap-1.5 text-[var(--vessel-sage-ink)] font-semibold">
                    <Flame className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      {pickLang(
                        language,
                        "¡Pegaron onda! Chat abierto",
                        "Mutual match! Chat unlocked",
                        "Deu match! Chat liberado"
                      )}
                    </span>
                  </span>
                );
              } else if (signalCount > 0) {
                snippetContent = (
                  <span className="inline-flex items-center gap-1.5 text-[var(--vessel-accent-ink)] font-medium">
                    <Zap className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate font-sans tabular-nums">
                      {pickLang(
                        language,
                        `Toque enviado (+${signalCount})`,
                        `Tap sent (+${signalCount})`,
                        `Toque enviado (+${signalCount})`
                      )}
                    </span>
                  </span>
                );
              } else {
                snippetContent = (
                  <span className="text-glass-muted italic truncate">
                    {pickLang(
                      language,
                      "Canal listo...",
                      "Channel ready...",
                      "Canal pronto..."
                    )}
                  </span>
                );
              }

              const displayName = dossier?.customAlias || profile.codename;
              const timestamp = lastMsg
                ? formatLocaleTime24h(lastMsg.timestamp, language) ?? undefined
                : undefined;

              // Limit inline badges on title row to max 2 high-value signals
              const badgesContent = (
                <>
                  {profile.showAge && (
                    <span className="text-xs text-glass-muted font-sans tabular-nums shrink-0">
                      · {profile.age}
                    </span>
                  )}
                  {profile.verification?.isVerified && (
                    <VerificationBadge
                      verification={profile.verification}
                      size="xs"
                    />
                  )}
                  {isMatch && (
                    <TacticalBadge
                      variant="emerald"
                      size="xs"
                      icon={<Zap className="w-2.5 h-2.5 fill-current" />}
                    >
                      {pickLang(language, "Onda", "Match", "Match")}
                    </TacticalBadge>
                  )}
                  {isProfileAvailableNow(profile) && (
                    <TacticalBadge variant="violet" size="xs" pulse>
                      {pickLang(language, "Ya", "Now", "Agora")}
                    </TacticalBadge>
                  )}
                </>
              );

              const hasPlace = hasHostingCapability(profile.mobility);
              const hasTimer = !hasPactAccepted && threadStatus.hoursRemaining <= 24;
              const metaFooterContent =
                hasPlace || hasTimer ? (
                  <>
                    {hasPlace && (
                      <TacticalBadge
                        variant="neutral"
                        size="xs"
                        icon={<Home className="w-2.5 h-2.5" />}
                      >
                        {pickLang(language, "Depto", "Host", "Local")}
                      </TacticalBadge>
                    )}
                    {hasTimer && (
                      <TacticalBadge
                        variant="neutral"
                        size="xs"
                        icon={<Clock className="w-2.5 h-2.5" />}
                      >
                        {threadStatus.hoursRemaining}h
                      </TacticalBadge>
                    )}
                  </>
                ) : undefined;

              return (
                <div
                  key={profile.id}
                  className="[content-visibility:auto] [contain-intrinsic-size:0_76px]"
                >
                  <ConversationListItem
                    id={profile.id}
                    title={displayName}
                    isUnread={unreadCount > 0}
                    isActive={
                      selectedProfileId
                        ? selectedProfileId === profile.id
                        : activeRendezvous?.profileId === profile.id
                    }
                    unreadCount={unreadCount}
                    timestamp={timestamp}
                    badges={badgesContent}
                    snippet={snippetContent}
                    metaFooter={metaFooterContent}
                    openAriaLabel={pickLang(
                      language,
                      `Abrir chat con ${displayName}`,
                      `Open chat with ${displayName}`,
                      `Abrir chat com ${displayName}`
                    )}
                    onOpen={() => {
                      audioEngine.playPulse();
                      onOpenChat(profile.id);
                    }}
                    avatar={
                      <TacticalAvatar
                        src={profile.avatarUrl}
                        alt={profile.codename}
                        codename={profile.codename}
                        size="sm"
                        borderVariant={
                          isMatch
                            ? "emerald"
                            : profile.bodyState === "open"
                            ? "emerald"
                            : profile.bodyState === "occupied"
                            ? "blood"
                            : "violet"
                        }
                        bodyState={profile.bodyState}
                        isFogMode={profile.isFogMode}
                        hasUnreadPing={unreadCount > 0}
                        pingVariant="blood"
                        onClick={() => setSelectedProfile(profile)}
                        soundEffect="pulse"
                        ariaLabel={pickLang(
                          language,
                          `Ver perfil de ${profile.codename}`,
                          `View profile of ${profile.codename}`,
                          `Ver perfil de ${profile.codename}`
                        )}
                      />
                    }
                  />
                </div>
              );
            })
          ) : (
            <EmptyState
              icon={
                normalizedQuery ? (
                  <SearchX className="w-7 h-7" aria-hidden="true" />
                ) : (
                  <MessageSquare className="w-7 h-7" aria-hidden="true" />
                )
              }
              iconTone="violet"
              title={
                normalizedQuery
                  ? pickLang(
                      language,
                      "Sin coincidencias en tus hilos",
                      "No matching threads",
                      "Nenhuma conversa encontrada"
                    )
                  : chatSubFilter === "hosting"
                  ? pickLang(
                      language,
                      "Sin chats con lugar disponible",
                      "No chats with host available",
                      "Sem conversas com local disponível"
                    )
                  : chatSubFilter === "unread"
                  ? pickLang(
                      language,
                      "¡Estás al día!",
                      "All caught up!",
                      "Tudo em dia!"
                    )
                  : t.chat.noChatsTitle
              }
              description={
                normalizedQuery
                  ? pickLang(
                      language,
                      `No encontramos conversaciones que coincidan con "${searchQuery.trim()}".`,
                      `No conversations matched "${searchQuery.trim()}".`,
                      `Não encontramos conversas com "${searchQuery.trim()}".`
                    )
                  : chatSubFilter === "hosting"
                  ? pickLang(
                      language,
                      "Ninguno de tus chats actuales tiene lugar para recibir en este momento.",
                      "None of your active chats have a place to host right now.",
                      "Nenhuma das suas conversas atuais tem local disponível no momento."
                    )
                  : chatSubFilter === "unread"
                  ? pickLang(
                      language,
                      "No tenés mensajes pendientes de lectura en este momento.",
                      "No unread messages right now.",
                      "Você não tem mensagens não lidas no momento."
                    )
                  : t.chat.noChatsDesc
              }
              actions={
                normalizedQuery || chatSubFilter !== "all" ? (
                  <BrutalistButton
                    variant="secondary"
                    size="default"
                    soundEffect="pulse"
                    onClick={() => {
                      setSearchQuery("");
                      setChatSubFilter("all");
                    }}
                    aria-label={pickLang(
                      language,
                      "Ver todos los hilos",
                      "View all threads",
                      "Ver todas as conversas"
                    )}
                  >
                    <span>
                      {pickLang(
                        language,
                        "Ver todos los hilos",
                        "View all threads",
                        "Ver todas as conversas"
                      )}
                    </span>
                  </BrutalistButton>
                ) : (
                  <BrutalistButton
                    variant="primary"
                    size="default"
                    soundEffect="pulse"
                    onClick={handleGoToRadar}
                    aria-label={
                      t.pulses?.goToGrid ||
                      pickLang(language, "Explorar Radar", "Explore Radar", "Explorar Radar")
                    }
                  >
                    <LayoutGrid className="w-4 h-4 stroke-[2.2]" aria-hidden="true" />
                    <span>
                      {t.pulses?.goToGrid ||
                        pickLang(language, "Explorar Radar", "Explore Radar", "Explorar Radar")}
                    </span>
                  </BrutalistButton>
                )
              }
            />
          )}
        </div>
      )}

      {/* Safe spacer for floating bottom dock */}
      <div className="h-8 shrink-0" aria-hidden="true" />
    </div>
  );
};
