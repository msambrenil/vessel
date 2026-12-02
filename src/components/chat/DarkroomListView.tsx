"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useRouter, usePathname } from "@/lib/navigation/router";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import {
  useRadarMatrix,
  useChat,
  useDiary,
  useSettings,
  createFallbackProfile,
} from "@/context/VesselContext";
import { useGroupsOptional } from "@/context/domains/GroupsContext";
import {
  MessageSquare,
  Zap,
  LayoutGrid,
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
import { pickLang } from "@/lib/i18n/localize";
import {
  formatChatInboxDate,
  hasHostingCapability,
  getLocalTodayIso,
} from "@/lib/calendar/dateLocale";
import { ChatMessage, VesselProfile } from "@/types/vessel";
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
  SubrouteGlassHeader,
} from "@/components/ui";
import { PulsesView } from "@/components/pulses/PulsesView";
import { GroupsTabView } from "@/components/groups/GroupsTabView";

interface DarkroomListViewProps {
  onOpenChat: (profileId: string) => void;
  initialSection?: "chats" | "groups" | "pulses";
  selectedProfileId?: string | null;
  compactPane?: boolean;
}

const getMessageSortTimestamp = (msg?: ChatMessage): number => {
  if (!msg) return 0;
  if (msg.createdAt) {
    const parsed = Date.parse(msg.createdAt);
    if (!Number.isNaN(parsed)) return parsed;
  }
  if (msg.timestamp) {
    const parsed = Date.parse(msg.timestamp);
    if (!Number.isNaN(parsed)) return parsed;
  }
  const match = msg.id?.match(/(?:^|-)(\d{13})(?:$|-)/);
  if (match) {
    const ms = Number(match[1]);
    if (Number.isFinite(ms)) return ms;
  }
  return 0;
};

const getThreadLatestTimestamp = (
  msgs: ChatMessage[],
  fallbackActivityMs: number = 0
): number => {
  let latest = Number.isFinite(fallbackActivityMs) && fallbackActivityMs > 0 ? fallbackActivityMs : 0;
  for (let i = 0; i < msgs.length; i++) {
    const ms = getMessageSortTimestamp(msgs[i]);
    if (ms > latest) latest = ms;
  }
  return latest;
};

export const DarkroomListView: React.FC<DarkroomListViewProps> = ({
  onOpenChat,
  initialSection,
  selectedProfileId,
  compactPane = false,
}) => {
  const router = useRouter();
  const pathname = usePathname();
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

  const { chatMessages, chatLastActivityAt } = useChat();
  const { diaryEntries, getProfileDossier } = useDiary();
  const { t, language, featureFlags } = useSettings();
  const groupsCtx = useGroupsOptional();
  const groupsEnabled = featureFlags?.groupsEnabled ?? true;

  const [chatFilter, setChatFilter] = useState<"chats" | "groups" | "pulses">(
    () => {
      if (initialSection === "groups" && groupsEnabled) return "groups";
      if (initialSection === "pulses") return "pulses";
      return "chats";
    }
  );

  useEffect(() => {
    if (initialSection === "groups" && groupsEnabled) {
      setChatFilter("groups");
    } else if (initialSection === "pulses") {
      setChatFilter("pulses");
    } else if (initialSection === "chats") {
      setChatFilter("chats");
    }
  }, [initialSection, groupsEnabled]);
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

  // Priority sorting: newest interaction date first, tie-breaking by unread
  const profilesWithInteractions = useMemo(() => {
    const activityMap = chatLastActivityAt || {};
    return conversationPartnerIds
      .map(
        (id) =>
          profilesMap.get(id) ||
          (getProfileById ? getProfileById(id) : undefined) ||
          createFallbackProfile(id)
      )
      .filter((p): p is VesselProfile => {
        if (!p || !p.id) return false;
        if (isGhostOrMockProfileId(p.id)) return false;
        const hasRealMessages = (chatMessages[p.id]?.length ?? 0) > 0;
        if (!hasRealMessages && isGhostOrMockProfile(p)) return false;
        return true;
      })
      .sort((a, b) => {
        const msgsA = chatMessages[a.id] || [];
        const msgsB = chatMessages[b.id] || [];
        const timeA = getThreadLatestTimestamp(msgsA, activityMap[a.id] || 0);
        const timeB = getThreadLatestTimestamp(msgsB, activityMap[b.id] || 0);
        if (timeB !== timeA) return timeB - timeA;

        const unreadA = msgsA.some(
          (m) => m.senderId !== "me" && m.senderId !== "system" && !m.isRead
        );
        const unreadB = msgsB.some(
          (m) => m.senderId !== "me" && m.senderId !== "system" && !m.isRead
        );
        if (unreadA !== unreadB) return unreadA ? -1 : 1;

        return (a.codename || "").localeCompare(b.codename || "");
      });
  }, [conversationPartnerIds, profilesMap, getProfileById, chatMessages, chatLastActivityAt]);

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
        label: "Chats",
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

  const hasLiveEncounters = todayUpcomingDates.length > 0;
  const liveCount = todayUpcomingDates.length;

  const handleGoToRadar = () => {
    setActiveView("grid");
    safeStartViewTransition(() => {
      router.push("/radar");
    });
  };

  const commandControls = (
    <div className="space-y-2.5">
      <SegmentedTabGroup
        idPrefix="chat-inbox"
        tabs={tabItems}
        activeTab={chatFilter}
        onChange={(id) => {
          const nextTab = id as typeof chatFilter;
          setChatFilter(nextTab);
          if (pathname === "/chat") {
            router.replace(nextTab === "chats" ? "/chat" : `/chat?tab=${nextTab}`);
          }
        }}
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
    </div>
  );

  return (
    <div
      className={`flex flex-col flex-1 select-none bg-transparent text-glass-primary ${
        compactPane ? "p-2.5 pb-6 space-y-2.5 min-h-0" : "min-h-[100dvh] w-full"
      }`}
    >
      {compactPane ? (
        <header className="relative z-10 satin-surface-card rounded-[20px] p-2.5 sm:p-3 shadow-card-elevation">
          {commandControls}
        </header>
      ) : (
        <SubrouteGlassHeader
          icon={
            <MessageSquare
              className="w-4 h-4 text-[var(--vessel-accent-ink)]"
              aria-hidden="true"
            />
          }
          title={pickLang(language, "Mensajes", "Messages", "Mensagens")}
          subtitle={pickLang(
            language,
            "Chats privados, grupos y toques",
            "Private chats, groups & taps",
            "Conversas privadas, grupos e toques"
          )}
          bottomSlot={commandControls}
        />
      )}

      <div
        className={
          compactPane
            ? "space-y-3.5"
            : "flex-1 w-full max-w-[2200px] mx-auto px-3.5 sm:px-6 lg:px-8 py-4 pb-[calc(6.5rem+env(safe-area-inset-bottom,0px))] sm:pb-28 space-y-3.5"
        }
      >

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
          className="space-y-1.5"
        >
          {filteredChatList.length > 0 ? (
            filteredChatList.map((profile) => {
              const thread = chatMessages[profile.id] || [];
              const lastMsg = thread[thread.length - 1];
              const signalCount = transmissions[profile.id] || 0;
              const dossier = getProfileDossier(profile.id);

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
                ? formatChatInboxDate(
                    lastMsg.createdAt || lastMsg.timestamp,
                    language
                  ) ?? undefined
                : undefined;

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
                </>
              );

              return (
                <div
                  key={profile.id}
                  className="[content-visibility:auto] [contain-intrinsic-size:0_56px]"
                >
                  <ConversationListItem
                    id={profile.id}
                    title={displayName}
                    isUnread={unreadCount > 0}
                    isActive={
                      selectedProfileId
                        ? selectedProfileId === profile.id
                        : false
                    }
                    unreadCount={unreadCount}
                    timestamp={timestamp}
                    badges={badgesContent}
                    snippet={snippetContent}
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
                      "Sin coincidencias en tus chats",
                      "No matching chats",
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
                      "Ver todos los chats",
                      "View all chats",
                      "Ver todas as conversas"
                    )}
                  >
                    <span>
                      {pickLang(
                        language,
                        "Ver todos los chats",
                        "View all chats",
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
    </div>
  );
};
