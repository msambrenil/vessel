"use client";

import React, { useCallback, useMemo, useState } from "react";
import { useRouter } from "@/lib/navigation/router";
import {
  BellOff,
  Compass,
  Lock,
  MapPin,
  Plus,
  SearchX,
  Users,
} from "lucide-react";
import {
  GROUP_CATEGORIES,
  GroupCategory,
  VesselGroup,
} from "@/types/vessel";
import {
  useAuth,
  useGroups,
  useLogisticsOptional,
  useRadarMatrix,
  useSettings,
} from "@/context/VesselContext";
import {
  BrutalistButton,
  ConversationListItem,
  EmptyState,
  FilterPill,
  HorizontalScrollRail,
  StealthCard,
  TacticalAvatar,
  TacticalBadge,
  TacticalSearchInput,
} from "@/components/ui";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import { pickLang } from "@/lib/i18n/translations";
import { formatLocaleTime24h } from "@/lib/calendar/dateLocale";
import { resolveGroupMembersWithProximity } from "@/lib/groups/groupProximity";
import {
  GroupCategoryIcon,
  buildProfilesLookupMap,
  getGroupCategoryLabel,
} from "./groupCategoryUi";

type GroupsSubTab = "mine" | "explore";

export const GroupsTabView: React.FC = () => {
  const router = useRouter();
  const { language } = useSettings();
  const { currentUserUid, myProfile, myBodyState } = useAuth();
  const { profiles, knownProfiles } = useRadarMatrix();
  const logistics = useLogisticsOptional();
  const {
    myGroups,
    discoverableGroups,
    isGroupMember,
    isGroupMuted,
    isGroupUnread,
    joinGroup,
  } = useGroups();

  const [subTab, setSubTab] = useState<GroupsSubTab>(() =>
    myGroups.length > 0 ? "mine" : "explore"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<
    GroupCategory | "all"
  >("all");
  const [joiningGroupId, setJoiningGroupId] = useState<string | null>(null);

  const profilesMap = useMemo(
    () => buildProfilesLookupMap(profiles, knownProfiles),
    [profiles, knownProfiles]
  );

  const nearbyCountByGroup = useMemo(() => {
    const map = new Map<string, number>();
    const allGroups = [...myGroups, ...discoverableGroups];
    const seen = new Set<string>();
    allGroups.forEach((group) => {
      if (seen.has(group.id)) return;
      seen.add(group.id);
      const members = resolveGroupMembersWithProximity({
        memberIds: group.memberIds,
        adminIds: group.adminIds,
        profilesMap,
        myCoordinates: logistics?.myCoordinates,
        myProfile: { ...myProfile, bodyState: myBodyState },
        currentUserUid,
      });
      map.set(
        group.id,
        members.filter((m) => m.isNearby && !m.isMe).length
      );
    });
    return map;
  }, [
    myGroups,
    discoverableGroups,
    profilesMap,
    logistics?.myCoordinates,
    myProfile,
    myBodyState,
    currentUserUid,
  ]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filterGroups = useCallback(
    (source: VesselGroup[]) =>
      source.filter((group) => {
        if (selectedCategory !== "all" && group.category !== selectedCategory) {
          return false;
        }
        if (!normalizedQuery) return true;
        const catLabel = getGroupCategoryLabel(
          group.category,
          language
        ).toLowerCase();
        return (
          group.name.toLowerCase().includes(normalizedQuery) ||
          group.description.toLowerCase().includes(normalizedQuery) ||
          (group.neighborhood || "").toLowerCase().includes(normalizedQuery) ||
          catLabel.includes(normalizedQuery)
        );
      }),
    [selectedCategory, normalizedQuery, language]
  );

  const filteredMyGroups = useMemo(
    () => filterGroups(myGroups),
    [filterGroups, myGroups]
  );

  const filteredExploreGroups = useMemo(
    () => filterGroups(discoverableGroups),
    [filterGroups, discoverableGroups]
  );

  const navigateTo = (path: string) => {
    safeStartViewTransition(() => {
      router.push(path);
    });
  };

  const handleJoinAndOpen = async (groupId: string) => {
    setJoiningGroupId(groupId);
    try {
      const res = await joinGroup(groupId);
      if (res.success) {
        navigateTo(`/groups/${groupId}`);
      }
    } finally {
      setJoiningGroupId(null);
    }
  };

  const activeList =
    subTab === "mine" ? filteredMyGroups : filteredExploreGroups;

  return (
    <div className="space-y-3" data-testid="groups-tab-view">
      {/* Command Bar: Mine vs Explore + Create + Search + Category Filters */}
      <div className="satin-surface-card rounded-[20px] p-2.5 sm:p-3 space-y-2.5 shadow-card-elevation">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <FilterPill
              label={pickLang(
                language,
                `Mis grupos (${myGroups.length})`,
                `My groups (${myGroups.length})`,
                `Meus grupos (${myGroups.length})`
              )}
              active={subTab === "mine"}
              variant="violet"
              size="sm"
              onClick={() => setSubTab("mine")}
              testId="groups-subtab-mine"
            />
            <FilterPill
              label={pickLang(language, "Explorar", "Explore", "Explorar")}
              icon={<Compass className="w-3.5 h-3.5" aria-hidden="true" />}
              active={subTab === "explore"}
              variant="emerald"
              size="sm"
              onClick={() => setSubTab("explore")}
              testId="groups-subtab-explore"
            />
          </div>

          <BrutalistButton
            type="button"
            variant="primary"
            size="sm"
            onClick={() => navigateTo("/groups/new")}
            aria-label={pickLang(
              language,
              "Crear nuevo grupo",
              "Create group",
              "Criar grupo"
            )}
            data-testid="create-group-btn"
          >
            <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{pickLang(language, "Crear", "Create", "Criar")}</span>
          </BrutalistButton>
        </div>

        <TacticalSearchInput
          shape="capsule"
          testId="groups-search-input"
          value={searchQuery}
          onChange={setSearchQuery}
          onClear={() => setSearchQuery("")}
          placeholder={pickLang(
            language,
            "Buscar grupo por nombre, tipo o zona...",
            "Search group by name, type, or area...",
            "Buscar grupo por nome, tipo ou região..."
          )}
          ariaLabel={pickLang(
            language,
            "Buscar grupos",
            "Search groups",
            "Buscar grupos"
          )}
        />

        <HorizontalScrollRail className="py-0.5">
          <FilterPill
            label={pickLang(language, "Todos", "All", "Todos")}
            active={selectedCategory === "all"}
            onClick={() => setSelectedCategory("all")}
            size="sm"
          />
          {GROUP_CATEGORIES.map((cat) => (
            <FilterPill
              key={cat.id}
              label={getGroupCategoryLabel(cat.id, language)}
              icon={<GroupCategoryIcon category={cat.id} />}
              active={selectedCategory === cat.id}
              variant="violet"
              onClick={() => setSelectedCategory(cat.id)}
              size="sm"
            />
          ))}
        </HorizontalScrollRail>
      </div>

      {/* Group List */}
      {activeList.length > 0 ? (
        subTab === "mine" ? (
          <div className="space-y-2.5">
            {filteredMyGroups.map((group) => {
              const muted = isGroupMuted(group.id);
              const unread = isGroupUnread(group.id);
              const nearbyCount = nearbyCountByGroup.get(group.id) || 0;
              const categoryLabel = getGroupCategoryLabel(
                group.category,
                language
              );

              const snippetText = group.lastMessagePreview
                ? group.lastMessageSenderName
                  ? `${group.lastMessageSenderName}: ${group.lastMessagePreview}`
                  : group.lastMessagePreview
                : group.description;

              return (
                <ConversationListItem
                  key={group.id}
                  id={group.id}
                  title={group.name}
                  isUnread={unread && !muted}
                  openAriaLabel={pickLang(
                    language,
                    `Abrir grupo ${group.name}`,
                    `Open group ${group.name}`,
                    `Abrir grupo ${group.name}`
                  )}
                  onOpen={() => navigateTo(`/groups/${group.id}`)}
                  avatar={
                    <TacticalAvatar
                      src={group.coverImageUrl}
                      alt={group.name}
                      codename={group.name}
                      size="default"
                      borderVariant={nearbyCount > 0 ? "emerald" : "violet"}
                      hasUnreadPing={unread && !muted}
                      pingVariant="blood"
                    />
                  }
                  badges={
                    <>
                      <TacticalBadge
                        variant="violet"
                        size="xs"
                        icon={<GroupCategoryIcon category={group.category} className="w-3 h-3" />}
                      >
                        {categoryLabel}
                      </TacticalBadge>
                      {group.visibility === "invite_only" && (
                        <TacticalBadge
                          variant="neutral"
                          size="xs"
                          icon={<Lock className="w-2.5 h-2.5" aria-hidden="true" />}
                        >
                          {pickLang(language, "Privado", "Private", "Privado")}
                        </TacticalBadge>
                      )}
                      {muted && (
                        <TacticalBadge
                          variant="neutral"
                          size="xs"
                          icon={<BellOff className="w-2.5 h-2.5" aria-hidden="true" />}
                          aria-label={pickLang(
                            language,
                            "Notificaciones silenciadas",
                            "Muted",
                            "Silenciado"
                          )}
                        >
                          {pickLang(language, "Silenciado", "Muted", "Silenciado")}
                        </TacticalBadge>
                      )}
                    </>
                  }
                  snippet={<span className="truncate">{snippetText}</span>}
                  timestamp={
                    group.lastMessageAt
                      ? formatLocaleTime24h(group.lastMessageAt) || undefined
                      : undefined
                  }
                  unreadCount={unread && !muted ? 1 : 0}
                  metaFooter={
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <TacticalBadge
                        variant="neutral"
                        size="xs"
                        icon={<Users className="w-2.5 h-2.5" aria-hidden="true" />}
                      >
                        {group.memberCount}
                      </TacticalBadge>
                      {nearbyCount > 0 && (
                        <TacticalBadge
                          variant="emerald"
                          size="xs"
                          icon={<MapPin className="w-2.5 h-2.5" aria-hidden="true" />}
                        >
                          {nearbyCount}{" "}
                          {pickLang(language, "cerca", "nearby", "por perto")}
                        </TacticalBadge>
                      )}
                      {group.neighborhood && (
                        <span className="text-[11px] font-sans text-glass-muted truncate">
                          · {group.neighborhood}
                        </span>
                      )}
                    </div>
                  }
                />
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredExploreGroups.map((group) => {
              const joined = isGroupMember(group.id);
              const nearbyCount = nearbyCountByGroup.get(group.id) || 0;
              const categoryLabel = getGroupCategoryLabel(
                group.category,
                language
              );

              return (
                <StealthCard
                  key={group.id}
                  tone="card"
                  padding="md"
                  radius="lg"
                  className="flex flex-col justify-between gap-3"
                  testId={`explore-group-card-${group.id}`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start gap-3">
                      <TacticalAvatar
                        src={group.coverImageUrl}
                        alt={group.name}
                        codename={group.name}
                        size="default"
                        borderVariant={nearbyCount > 0 ? "emerald" : "violet"}
                      />
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h3 className="text-sm font-sans font-bold text-glass-primary truncate">
                            {group.name}
                          </h3>
                        </div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <TacticalBadge
                            variant="violet"
                            size="xs"
                            icon={
                              <GroupCategoryIcon
                                category={group.category}
                                className="w-3 h-3"
                              />
                            }
                          >
                            {categoryLabel}
                          </TacticalBadge>
                          {nearbyCount > 0 && (
                            <TacticalBadge
                              variant="emerald"
                              size="xs"
                              icon={<MapPin className="w-2.5 h-2.5" aria-hidden="true" />}
                            >
                              {nearbyCount}{" "}
                              {pickLang(language, "cerca", "nearby", "por perto")}
                            </TacticalBadge>
                          )}
                        </div>
                      </div>
                    </div>

                    <p className="text-xs font-sans text-glass-secondary line-clamp-2 leading-relaxed">
                      {group.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <div className="flex items-center gap-1.5 text-[11px] font-sans text-glass-muted min-w-0 truncate">
                      <Users className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span className="tabular-nums">
                        {group.memberCount}{" "}
                        {pickLang(language, "miembros", "members", "membros")}
                      </span>
                      {group.neighborhood && (
                        <span className="truncate">· {group.neighborhood}</span>
                      )}
                    </div>

                    {joined ? (
                      <BrutalistButton
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => navigateTo(`/groups/${group.id}`)}
                      >
                        {pickLang(language, "Entrar", "Open", "Entrar")}
                      </BrutalistButton>
                    ) : (
                      <BrutalistButton
                        type="button"
                        variant="primary"
                        size="sm"
                        isLoading={joiningGroupId === group.id}
                        onClick={() => void handleJoinAndOpen(group.id)}
                      >
                        {pickLang(language, "Unirme", "Join", "Entrar")}
                      </BrutalistButton>
                    )}
                  </div>
                </StealthCard>
              );
            })}
          </div>
        )
      ) : (
        <EmptyState
          icon={
            normalizedQuery || selectedCategory !== "all" ? (
              <SearchX className="w-6 h-6" aria-hidden="true" />
            ) : (
              <Users className="w-6 h-6" aria-hidden="true" />
            )
          }
          iconTone="violet"
          title={
            normalizedQuery || selectedCategory !== "all"
              ? pickLang(
                  language,
                  "Sin grupos con ese filtro",
                  "No groups match your filter",
                  "Nenhum grupo com esse filtro"
                )
              : subTab === "mine"
              ? pickLang(
                  language,
                  "Todavía no estás en ningún grupo",
                  "You haven't joined any groups yet",
                  "Você ainda não participa de nenhum grupo"
                )
              : pickLang(
                  language,
                  "Todavía no hay grupos públicos",
                  "No public groups yet",
                  "Ainda não há grupos públicos"
                )
          }
          description={
            normalizedQuery || selectedCategory !== "all"
              ? pickLang(
                  language,
                  "Probá con otro nombre o categoría para descubrir comunidades cercanas.",
                  "Try another name or category to discover nearby communities.",
                  "Tente outro nome ou categoria para descobrir comunidades por perto."
                )
              : pickLang(
                  language,
                  "Sumate a una sala abierta para conectar por intereses o creá tu propio grupo en 1 minuto.",
                  "Join an open room to connect around shared interests or create your own in 1 minute.",
                  "Entre numa sala aberta por interesses ou crie o seu grupo em 1 minuto."
                )
          }
          actions={
            normalizedQuery || selectedCategory !== "all" ? (
              <BrutalistButton
                type="button"
                variant="secondary"
                size="default"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("all");
                }}
              >
                {pickLang(
                  language,
                  "Limpiar filtros",
                  "Clear filters",
                  "Limpar filtros"
                )}
              </BrutalistButton>
            ) : (
              <div className="flex flex-wrap items-center justify-center gap-2">
                {subTab === "mine" && (
                  <BrutalistButton
                    type="button"
                    variant="secondary"
                    size="default"
                    onClick={() => setSubTab("explore")}
                  >
                    <Compass className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {pickLang(
                        language,
                        "Explorar grupos",
                        "Explore groups",
                        "Explorar grupos"
                      )}
                    </span>
                  </BrutalistButton>
                )}
                <BrutalistButton
                  type="button"
                  variant="primary"
                  size="default"
                  onClick={() => navigateTo("/groups/new")}
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {pickLang(language, "Crear grupo", "Create group", "Criar grupo")}
                  </span>
                </BrutalistButton>
              </div>
            )
          }
        />
      )}
    </div>
  );
};
