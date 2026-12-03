"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "@/lib/navigation/router";
import {
  Bell,
  BellOff,
  ChevronLeft,
  ChevronRight,
  Flag,
  Info,
  Lock,
  LogOut,
  MapPin,
  MoreVertical,
  Send,
  Share2,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import {
  GroupMemberWithProximity,
  GroupMessage,
  MAX_GROUP_MESSAGE_LENGTH,
  SupportedLanguage,
} from "@/types/vessel";
import { pickLang } from "@/lib/i18n/localize";
import {
  useAuth,
  useChat,
  useGroups,
  useLogisticsOptional,
  useRadarMatrix,
  useSettings,
} from "@/context/VesselContext";
import {
  AlertBanner,
  BrutalistButton,
  BrutalistInput,
  BrutalistTextarea,
  ConfirmDialog,
  EmptyState,
  LiquidGlassPopoverMenu,
  ScrollEdgeGlassMask,
  Skeleton,
  StealthButton,
  StealthCard,
  SubrouteGlassHeader,
  TacticalAvatar,
  TacticalBadge,
  VESSEL_TOKENS,
  useToast,
} from "@/components/ui";
import { ReportUserSheet } from "@/components/safety/ReportUserSheet";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import { formatLocaleTime24h } from "@/lib/calendar/dateLocale";
import { resolveGroupMembersWithProximity } from "@/lib/groups/groupProximity";
import { shareGroupLink } from "@/lib/groups/groupShare";
import {
  GroupCategoryIcon,
  buildProfilesLookupMap,
  getGroupCategoryLabel,
} from "./groupCategoryUi";
import { GroupMessageText } from "./GroupMessageText";

interface GroupMessageBubbleProps {
  message: GroupMessage;
  isMine: boolean;
  memberProximity?: GroupMemberWithProximity;
  formatDist: (meters: number) => string;
  onOpenSenderProfile: (senderId: string) => void;
  onReportMessage?: (message: GroupMessage, senderName: string) => void;
  language: SupportedLanguage;
}

const GroupMessageBubble: React.FC<GroupMessageBubbleProps> = React.memo(
  ({
    message,
    isMine,
    memberProximity,
    formatDist,
    onOpenSenderProfile,
    onReportMessage,
    language,
  }) => {
    if (message.isSystemEvent) {
      return (
        <div className="flex justify-center py-1">
          <span className="px-3 py-1 rounded-full bg-obsidian-card/70 ring-1 ring-inset ring-glass-rim text-[11px] font-sans text-glass-muted text-center">
            {message.text}
          </span>
        </div>
      );
    }

    const avatarSrc = memberProximity?.avatarUrl || message.senderAvatarUrl;
    const isFog = memberProximity?.isFogMode ?? message.senderIsFogMode;
    const codename = memberProximity?.codename || message.senderCodename;
    const isNearby = Boolean(memberProximity?.isNearby && memberProximity.distanceMeters !== undefined);
    const timeLabel = formatLocaleTime24h(message.createdAt || message.timestamp);

    return (
      <div
        className={`flex items-end gap-2 ${
          isMine ? "justify-end" : "justify-start"
        }`}
      >
        {!isMine && (
          <div className="shrink-0 mb-0.5">
            <TacticalAvatar
              src={avatarSrc}
              alt={codename}
              codename={codename}
              size="xs"
              borderVariant={isNearby ? "emerald" : "neutral"}
              isFogMode={isFog}
              onClick={() => onOpenSenderProfile(message.senderId)}
              ariaLabel={pickLang(
                language,
                `Ver perfil de ${codename}`,
                `View ${codename}'s profile`,
                `Ver perfil de ${codename}`
              )}
            />
          </div>
        )}

        <div
          className={`max-w-[82%] sm:max-w-[70%] rounded-[20px] px-3.5 py-2.5 space-y-1 ${
            isMine
              ? "bg-electricViolet text-white rounded-br-md shadow-violet-soft"
              : "satin-surface-card text-glass-primary rounded-bl-md"
          }`}
        >
          {!isMine && (
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => onOpenSenderProfile(message.senderId)}
                className="text-[11px] font-sans font-bold text-glass-secondary hover:text-glass-primary transition-colors cursor-pointer bg-transparent border-0 p-0"
              >
                {codename}
              </button>
              {isNearby && memberProximity?.distanceMeters !== undefined && (
                <TacticalBadge
                  variant="emerald"
                  size="xs"
                  icon={<MapPin className="w-2.5 h-2.5" aria-hidden="true" />}
                >
                  {formatDist(memberProximity.distanceMeters)}
                </TacticalBadge>
              )}
              {onReportMessage && (
                <BrutalistButton
                  type="button"
                  variant="ghost"
                  size="compact-icon"
                  soundEffect="none"
                  onClick={() => onReportMessage(message, codename)}
                  aria-label={pickLang(
                    language,
                    `Reportar mensaje de ${codename}`,
                    `Report message from ${codename}`,
                    `Denunciar mensagem de ${codename}`
                  )}
                  title={pickLang(
                    language,
                    "Reportar mensaje",
                    "Report message",
                    "Denunciar mensagem"
                  )}
                  className={`!w-6 !h-6 !min-h-0 !min-w-0 !p-0 ml-auto rounded-full text-glass-muted hover:text-[var(--vessel-crimson-ink)] hover:bg-bloodNeon/10 ${VESSEL_TOKENS.touch.hitSlopY}`}
                >
                  <Flag className="w-3 h-3" aria-hidden="true" />
                </BrutalistButton>
              )}
            </div>
          )}

          <GroupMessageText text={message.text} isMine={isMine} />

          <div
            className={`text-[10px] font-sans tabular-nums text-right ${
              isMine ? "text-white/75" : "text-glass-muted"
            }`}
          >
            {timeLabel}
          </div>
        </div>
      </div>
    );
  }
);

GroupMessageBubble.displayName = "GroupMessageBubble";

interface GroupChatViewProps {
  groupId: string;
  inviteCodeFromUrl?: string;
}

export const GroupChatView: React.FC<GroupChatViewProps> = ({
  groupId,
  inviteCodeFromUrl,
}) => {
  const router = useRouter();
  const { language, formatDist } = useSettings();
  const { showToast } = useToast();
  const { currentUserUid, myProfile, myBodyState } = useAuth();
  const { profiles, knownProfiles } = useRadarMatrix();
  const logistics = useLogisticsOptional();
  const { boundaries } = useChat();
  const {
    getGroupById,
    fetchGroupDetail,
    groupMessages,
    setActiveGroupId,
    isGroupMember,
    isGroupMuted,
    joinGroup,
    leaveGroup,
    sendGroupMessage,
    toggleMuteGroup,
    markGroupAsRead,
  } = useGroups();

  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [reportMessageTarget, setReportMessageTarget] = useState<{
    senderId: string;
    senderName: string;
    senderAvatar?: string;
    messageId: string;
    text: string;
  } | null>(null);
  const [inviteCodeInput, setInviteCodeInput] = useState(
    inviteCodeFromUrl || ""
  );
  const [joinError, setJoinError] = useState<string | null>(null);
  const [isJoining, setIsJoining] = useState(false);

  const [draft, setDraft] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isLeaveConfirmOpen, setIsLeaveConfirmOpen] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const group = getGroupById(groupId);
  const isMember = isGroupMember(groupId);
  const isMuted = isGroupMuted(groupId);

  useEffect(() => {
    let mounted = true;
    if (!group) {
      setIsLoadingDetail(true);
      fetchGroupDetail(groupId).finally(() => {
        if (mounted) setIsLoadingDetail(false);
      });
    }
    return () => {
      mounted = false;
    };
  }, [group, groupId, fetchGroupDetail]);

  useEffect(() => {
    if (!isMember) return;
    setActiveGroupId(groupId);
    markGroupAsRead(groupId);
    return () => {
      setActiveGroupId(null);
    };
  }, [groupId, isMember, setActiveGroupId, markGroupAsRead]);

  const rawMessages = useMemo(
    () => groupMessages[groupId] || [],
    [groupMessages, groupId]
  );

  // Filter messages from users blocked in Chat boundaries
  const visibleMessages = useMemo(() => {
    return rawMessages.filter((msg) => {
      if (!msg.senderId || msg.senderId === "me") return true;
      const b = boundaries[msg.senderId];
      if (!b) return true;
      return (
        b.chatStatus !== "disconnected" && b.protocol !== "hard_boundary"
      );
    });
  }, [rawMessages, boundaries]);

  useEffect(() => {
    if (isMember && visibleMessages.length > 0) {
      markGroupAsRead(groupId);
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [isMember, visibleMessages.length, groupId, markGroupAsRead]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (isLeaveConfirmOpen) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (document.querySelector('[role="dialog"]')) return;
      safeStartViewTransition(() => {
        router.push("/chat?tab=groups");
      });
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isLeaveConfirmOpen, router]);

  const profilesMap = useMemo(
    () => buildProfilesLookupMap(profiles, knownProfiles),
    [profiles, knownProfiles]
  );

  const membersWithProximity = useMemo(() => {
    if (!group) return [];
    return resolveGroupMembersWithProximity({
      memberIds: group.memberIds,
      adminIds: group.adminIds,
      profilesMap,
      myCoordinates: logistics?.myCoordinates,
      myProfile: { ...myProfile, bodyState: myBodyState },
      currentUserUid,
    });
  }, [
    group,
    profilesMap,
    logistics?.myCoordinates,
    myProfile,
    myBodyState,
    currentUserUid,
  ]);

  const membersById = useMemo(() => {
    const map = new Map<string, GroupMemberWithProximity>();
    membersWithProximity.forEach((m) => map.set(m.id, m));
    return map;
  }, [membersWithProximity]);

  const nearbyMembers = useMemo(
    () => membersWithProximity.filter((m) => m.isNearby && !m.isMe),
    [membersWithProximity]
  );

  const navigateTo = (path: string) => {
    safeStartViewTransition(() => {
      router.push(path);
    });
  };

  const handleJoin = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setJoinError(null);
    setIsJoining(true);
    try {
      const res = await joinGroup(groupId, inviteCodeInput);
      if (!res.success) {
        setJoinError(
          res.error ||
            pickLang(
              language,
              "No pudimos sumarte al grupo.",
              "Could not join group.",
              "Não foi possível entrar no grupo."
            )
        );
      }
    } finally {
      setIsJoining(false);
    }
  };

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || isSending) return;

    setIsSending(true);
    try {
      const ok = await sendGroupMessage(groupId, trimmed);
      if (ok) {
        setDraft("");
      }
    } finally {
      setIsSending(false);
    }
  };

  const handleShare = async () => {
    if (!group) return;
    const result = await shareGroupLink(group, language);
    if (result === "shared") {
      showToast({
        tone: "success",
        message: pickLang(
          language,
          "Grupo compartido",
          "Group shared",
          "Grupo compartilhado"
        ),
      });
    } else if (result === "copied") {
      showToast({
        tone: "success",
        message: pickLang(
          language,
          "Enlace copiado al portapapeles",
          "Invite link copied to clipboard",
          "Link de convite copiado"
        ),
      });
    }
  };

  const handleToggleMute = () => {
    toggleMuteGroup(groupId);
    showToast({
      tone: "info",
      message: !isMuted
        ? pickLang(
            language,
            "Notificaciones del grupo silenciadas",
            "Group notifications muted",
            "Notificações do grupo silenciadas"
          )
        : pickLang(
            language,
            "Notificaciones activadas",
            "Notifications enabled",
            "Notificações ativadas"
          ),
    });
  };

  const handleConfirmLeave = async () => {
    setIsLeaving(true);
    try {
      await leaveGroup(groupId);
      setIsLeaveConfirmOpen(false);
      navigateTo("/chat?tab=groups");
    } finally {
      setIsLeaving(false);
    }
  };

  if (isLoadingDetail && !group) {
    return (
      <div className="flex flex-col flex-1 p-4 space-y-4">
        <Skeleton className="h-14 w-full rounded-2xl" />
        <Skeleton className="h-48 w-full rounded-3xl" />
        <Skeleton className="h-24 w-full rounded-2xl" />
      </div>
    );
  }

  if (!group) {
    return (
      <div className="flex flex-col flex-1 min-h-[100dvh]">
        <SubrouteGlassHeader
          title={pickLang(language, "Grupo", "Group", "Grupo")}
          onBack={() => navigateTo("/chat?tab=groups")}
          backLabel={pickLang(language, "Grupos", "Groups", "Grupos")}
        />
        <div className="p-4 max-w-lg mx-auto w-full my-auto">
          <EmptyState
            icon={<Users className="w-6 h-6" aria-hidden="true" />}
            iconTone="violet"
            title={pickLang(
              language,
              "Grupo no disponible",
              "Group unavailable",
              "Grupo indisponível"
            )}
            description={pickLang(
              language,
              "Este grupo no existe o ya no está activo.",
              "This group does not exist or is no longer active.",
              "Este grupo não existe ou não está mais ativo."
            )}
            actions={
              <BrutalistButton
                variant="primary"
                onClick={() => navigateTo("/chat?tab=groups")}
              >
                {pickLang(language, "Volver a Grupos", "Back to Groups", "Voltar aos Grupos")}
              </BrutalistButton>
            }
          />
        </div>
      </div>
    );
  }

  // NON-MEMBER JOIN PREVIEW (deep-link & Explore entry)
  if (!isMember) {
    const categoryLabel = getGroupCategoryLabel(group.category, language);

    return (
      <div
        className="flex flex-col flex-1 min-h-[100dvh] overflow-y-auto bg-transparent text-glass-primary"
        data-testid="group-join-preview"
      >
        <SubrouteGlassHeader
          title={group.name}
          subtitle={categoryLabel}
          onBack={() => navigateTo("/chat?tab=groups")}
          backLabel={pickLang(language, "Grupos", "Groups", "Grupos")}
          rightAction={
            <BrutalistButton
              type="button"
              variant="glass"
              size="icon"
              onClick={() => void handleShare()}
              aria-label={pickLang(
                language,
                "Compartir grupo",
                "Share group",
                "Compartilhar grupo"
              )}
            >
              <Share2 className="w-4 h-4" aria-hidden="true" />
            </BrutalistButton>
          }
        />

        <div className="w-full max-w-xl mx-auto p-4 pb-24 space-y-4">
          <StealthCard tone="card" padding="lg" radius="xl" className="space-y-4">
            <div className="flex items-center gap-4">
              <TacticalAvatar
                src={group.coverImageUrl}
                alt={group.name}
                codename={group.name}
                size="xl"
                borderVariant={nearbyMembers.length > 0 ? "emerald" : "violet"}
              />
              <div className="flex-1 min-w-0 space-y-1.5">
                <h2 className="text-lg font-sans font-bold text-glass-primary leading-tight">
                  {group.name}
                </h2>
                <div className="flex items-center gap-1.5 flex-wrap">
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
                      {pickLang(
                        language,
                        "Solo con enlace",
                        "Invite only",
                        "Só com convite"
                      )}
                    </TacticalBadge>
                  )}
                  <TacticalBadge
                    variant="neutral"
                    size="xs"
                    icon={<Users className="w-2.5 h-2.5" aria-hidden="true" />}
                  >
                    {group.memberCount}{" "}
                    {pickLang(language, "miembros", "members", "membros")}
                  </TacticalBadge>
                  {nearbyMembers.length > 0 && (
                    <TacticalBadge
                      variant="emerald"
                      size="xs"
                      icon={<MapPin className="w-2.5 h-2.5" aria-hidden="true" />}
                    >
                      {nearbyMembers.length}{" "}
                      {pickLang(language, "cerca tuyo", "nearby", "por perto")}
                    </TacticalBadge>
                  )}
                </div>
              </div>
            </div>

            <p className="text-sm font-sans text-glass-secondary leading-relaxed">
              {group.description}
            </p>

            {group.neighborhood && (
              <div className="flex items-center gap-1.5 text-xs font-sans text-glass-muted">
                <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{group.neighborhood}</span>
              </div>
            )}

            {group.rules && group.rules.length > 0 && (
              <div className="pt-2 space-y-2">
                <p className="text-xs font-sans font-semibold text-glass-secondary flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[var(--vessel-sage-ink)]" aria-hidden="true" />
                  <span>
                    {pickLang(
                      language,
                      "Reglas del grupo",
                      "Group rules",
                      "Regras do grupo"
                    )}
                  </span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {group.rules.map((rule) => (
                    <TacticalBadge key={rule} variant="neutral" size="sm">
                      {rule}
                    </TacticalBadge>
                  ))}
                </div>
              </div>
            )}
          </StealthCard>

          {joinError && (
            <AlertBanner
              tone="danger"
              title={pickLang(
                language,
                "No pudiste unirte",
                "Unable to join",
                "Não foi possível entrar"
              )}
              description={joinError}
              onDismiss={() => setJoinError(null)}
            />
          )}

          <form onSubmit={handleJoin} className="space-y-3">
            {group.visibility === "invite_only" && (
              <BrutalistInput
                label={pickLang(
                  language,
                  "Código de invitación",
                  "Invite code",
                  "Código de convite"
                )}
                placeholder="EJ: A7K9P2"
                value={inviteCodeInput}
                onChange={(e) => setInviteCodeInput(e.target.value.toUpperCase())}
                mono
              />
            )}

            <BrutalistButton
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isJoining}
              className="w-full"
              data-testid="join-group-btn"
            >
              {pickLang(
                language,
                "Unirme al grupo",
                "Join group",
                "Entrar no grupo"
              )}
            </BrutalistButton>
          </form>
        </div>
      </div>
    );
  }

  // MEMBER GROUP CHAT ROOM
  const effectiveSenderUid =
    currentUserUid &&
    currentUserUid !== "local-user" &&
    currentUserUid !== "unauthenticated"
      ? currentUserUid
      : "me";

  return (
    <div
      className="flex flex-col flex-1 h-full max-h-full min-h-0 overflow-hidden bg-transparent text-glass-primary"
      data-testid="group-chat-room"
    >
      {/* Sticky Liquid Glass Header */}
      <header className="flex items-center justify-between gap-2 p-2.5 sm:p-3 pt-[max(env(safe-area-inset-top,0px),0.625rem)] sm:pt-3 liquid-glass-sticky-bar shadow-card-elevation z-20 shrink-0 relative">
        <ScrollEdgeGlassMask
          edge="top"
          intensity="soft"
          heightClassName="h-10"
          className="absolute top-full inset-x-0 -z-10"
        />

        <div className="flex items-center gap-2 min-w-0 flex-1">
          <StealthButton
            variant="ghost"
            size="icon"
            onClick={() => navigateTo("/chat?tab=groups")}
            aria-label={
              language === "pt"
                ? "Voltar aos grupos"
                : language === "es"
                ? "Volver a grupos"
                : "Back to groups"
            }
            className="-ml-1 shrink-0 lg:hidden"
          >
            <ChevronLeft className="w-5 h-5" aria-hidden="true" />
          </StealthButton>

          <button
            type="button"
            onClick={() => navigateTo(`/groups/${groupId}/info`)}
            aria-label={pickLang(
              language,
              `Ver información de ${group.name}`,
              `View ${group.name} info`,
              `Ver detalhes de ${group.name}`
            )}
            className="flex items-center gap-2.5 min-w-0 flex-1 text-left bg-transparent border-0 p-1 rounded-2xl hover:bg-obsidian-hover/50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <TacticalAvatar
              src={group.coverImageUrl}
              alt={group.name}
              codename={group.name}
              size="sm"
              borderVariant={nearbyMembers.length > 0 ? "emerald" : "violet"}
            />

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 min-w-0">
                <h1 className="text-sm font-sans font-bold text-glass-primary truncate">
                  {group.name}
                </h1>
                {isMuted && (
                  <BellOff
                    className="w-3.5 h-3.5 text-glass-muted shrink-0"
                    aria-label={pickLang(language, "Silenciado", "Muted", "Silenciado")}
                  />
                )}
              </div>
              <p className="text-[11px] font-sans text-glass-secondary truncate">
                {group.memberCount}{" "}
                {pickLang(language, "miembros", "members", "membros")}
                {nearbyMembers.length > 0 && (
                  <span className="text-[var(--vessel-sage-ink)] font-semibold">
                    {" · "}
                    {nearbyMembers.length}{" "}
                    {pickLang(language, "cerca", "nearby", "por perto")}
                  </span>
                )}
              </p>
            </div>
          </button>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <StealthButton
            variant="ghost"
            size="icon"
            onClick={() => navigateTo(`/groups/${groupId}/info`)}
            aria-label={pickLang(
              language,
              "Detalle e info del grupo",
              "Group info",
              "Detalhes do grupo"
            )}
            data-testid="group-info-btn"
          >
            <Info className="w-5 h-5" aria-hidden="true" />
          </StealthButton>

          <LiquidGlassPopoverMenu
            aria-label={
              language === "pt"
                ? "Opções do grupo"
                : language === "es"
                ? "Opciones del grupo"
                : "Group options"
            }
            renderTrigger={({ ref, toggle, ariaProps }) => (
              <StealthButton
                ref={ref}
                variant="ghost"
                size="icon"
                onClick={toggle}
                aria-label={
                  language === "pt"
                    ? "Menu do grupo"
                    : language === "es"
                    ? "Menú del grupo"
                    : "Group menu"
                }
                {...ariaProps}
              >
                <MoreVertical className="w-5 h-5" aria-hidden="true" />
              </StealthButton>
            )}
            sections={[
              {
                items: [
                  {
                    id: "info",
                    label:
                      language === "pt"
                        ? "Info do grupo"
                        : language === "es"
                        ? "Info del grupo"
                        : "Group info",
                    icon: <Info className="w-4 h-4" aria-hidden="true" />,
                    onSelect: () => navigateTo(`/groups/${groupId}/info`),
                  },
                  {
                    id: "share",
                    label:
                      language === "pt"
                        ? "Compartilhar grupo"
                        : language === "es"
                        ? "Compartir grupo"
                        : "Share group",
                    icon: <Share2 className="w-4 h-4" aria-hidden="true" />,
                    onSelect: () => void handleShare(),
                  },
                  {
                    id: "mute",
                    label: isMuted
                      ? language === "pt"
                        ? "Ativar notificações"
                        : language === "es"
                        ? "Activar notificaciones"
                        : "Unmute notifications"
                      : language === "pt"
                      ? "Silenciar notificações"
                      : language === "es"
                      ? "Silenciar notificaciones"
                      : "Mute notifications",
                    icon: isMuted ? (
                      <Bell className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <BellOff className="w-4 h-4" aria-hidden="true" />
                    ),
                    onSelect: handleToggleMute,
                  },
                ],
              },
              {
                items: [
                  {
                    id: "leave",
                    label:
                      language === "pt"
                        ? "Sair do grupo"
                        : language === "es"
                        ? "Salir del grupo"
                        : "Leave group",
                    icon: <LogOut className="w-4 h-4" aria-hidden="true" />,
                    destructive: true,
                    onSelect: () => setIsLeaveConfirmOpen(true),
                  },
                ],
              },
            ]}
          />

          <StealthButton
            variant="ghost"
            size="compact-icon"
            onClick={() => navigateTo("/chat?tab=groups")}
            data-testid="group-desktop-close-btn"
            aria-label={
              language === "pt"
                ? "Fechar grupo"
                : language === "es"
                ? "Cerrar grupo"
                : "Close group"
            }
            title="Esc"
            className="hidden lg:inline-flex !w-9 !h-9 rounded-full"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </StealthButton>
        </div>
      </header>

      {/* Highlighted Nearby Members Strip */}
      {nearbyMembers.length > 0 && (
        <button
          type="button"
          onClick={() => navigateTo(`/groups/${groupId}/info#nearby`)}
          className="shrink-0 z-10 w-full px-3.5 py-2 bg-mintNeon/10 hover:bg-mintNeon/15 transition-colors flex items-center justify-between gap-2 text-left cursor-pointer border-0"
          data-testid="group-nearby-strip"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex -space-x-2 shrink-0">
              {nearbyMembers.slice(0, 3).map((m) => (
                <TacticalAvatar
                  key={m.id}
                  src={m.avatarUrl}
                  alt={m.codename}
                  codename={m.codename}
                  size="xs"
                  borderVariant="emerald"
                  isFogMode={m.isFogMode}
                />
              ))}
            </div>
            <span className="text-xs font-sans font-semibold text-[var(--vessel-sage-ink)] truncate">
              {nearbyMembers.length === 1
                ? pickLang(
                    language,
                    `${nearbyMembers[0].codename} está cerca (${
                      nearbyMembers[0].distanceMeters !== undefined
                        ? formatDist(nearbyMembers[0].distanceMeters)
                        : "<2km"
                    })`,
                    `${nearbyMembers[0].codename} is nearby`,
                    `${nearbyMembers[0].codename} está por perto (${
                      nearbyMembers[0].distanceMeters !== undefined
                        ? formatDist(nearbyMembers[0].distanceMeters)
                        : "<2km"
                    })`
                  )
                : pickLang(
                    language,
                    `${nearbyMembers.length} miembros cerca tuyo ahora`,
                    `${nearbyMembers.length} members nearby now`,
                    `${nearbyMembers.length} membros por perto agora`
                  )}
            </span>
          </div>
          <span className="text-[11px] font-sans font-semibold text-[var(--vessel-sage-ink)] inline-flex items-center gap-0.5 shrink-0">
            <span>{pickLang(language, "Ver", "View", "Ver")}</span>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
        </button>
      )}

      {/* Message Stream */}
      <div className="flex-1 min-h-0 overflow-y-auto px-3 sm:px-4 py-3 space-y-2.5">
        {visibleMessages.length === 0 ? (
          <div className="pt-8 max-w-md mx-auto">
            <EmptyState
              icon={<Users className="w-6 h-6" aria-hidden="true" />}
              iconTone="violet"
              title={pickLang(
                language,
                "Sala lista para conversar",
                "Room ready for conversation",
                "Sala pronta para conversar"
              )}
              description={pickLang(
                language,
                "Enviá el primer mensaje o compartí un link útil con el grupo.",
                "Send the first message or share a helpful link with the group.",
                "Mande a primeira mensagem ou compartilhe um link com a galera."
              )}
            />
          </div>
        ) : (
          visibleMessages.map((msg) => {
            const isMine =
              msg.senderId === effectiveSenderUid || msg.senderId === "me";
            const memberInfo = membersById.get(msg.senderId);
            return (
              <GroupMessageBubble
                key={msg.id}
                message={msg}
                isMine={isMine}
                memberProximity={memberInfo}
                formatDist={formatDist}
                language={language}
                onOpenSenderProfile={(senderId) => {
                  if (!senderId || senderId === "me" || senderId === effectiveSenderUid) {
                    return;
                  }
                  navigateTo(`/radar/${senderId}`);
                }}
                onReportMessage={
                  !isMine && msg.senderId
                    ? (targetMsg, senderName) => {
                        setReportMessageTarget({
                          senderId: targetMsg.senderId,
                          senderName,
                          senderAvatar:
                            memberInfo?.avatarUrl || targetMsg.senderAvatarUrl,
                          messageId: targetMsg.id,
                          text: targetMsg.text.slice(0, 300),
                        });
                      }
                    : undefined
                }
              />
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Text + Clickable Links Only Input Composer (Clean satin bar above BrutalistNav) */}
      <form
        onSubmit={handleSend}
        className="sticky bottom-0 shrink-0 z-20 p-2.5 sm:p-3 lg:pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] satin-surface-card bg-obsidian-surface/95 lg:liquid-glass-sticky-bar shadow-card-elevation"
      >
        <div className="max-w-3xl mx-auto flex items-end gap-2">
          <div className="flex-1 min-w-0 rounded-[22px] satin-surface-card bg-obsidian-card/80 px-3 py-1">
            <BrutalistTextarea
              variant="bare"
              autoGrow
              rows={1}
              value={draft}
              maxLength={MAX_GROUP_MESSAGE_LENGTH}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.nativeEvent.isComposing || e.keyCode === 229) return;
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void handleSend();
                }
              }}
              placeholder={pickLang(
                language,
                "Escribí un mensaje o pegá un link...",
                "Write a message or paste a link...",
                "Escreva uma mensagem ou cole um link..."
              )}
              aria-label={pickLang(
                language,
                "Mensaje para el grupo",
                "Message to group",
                "Mensagem para o grupo"
              )}
              className="max-h-32 resize-none text-sm"
            />
          </div>

          <BrutalistButton
            type="submit"
            variant="primary"
            size="icon"
            disabled={!draft.trim() || isSending}
            isLoading={isSending}
            aria-label={pickLang(
              language,
              "Enviar mensaje",
              "Send message",
              "Enviar mensagem"
            )}
            data-testid="send-group-message-btn"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
          </BrutalistButton>
        </div>
      </form>

      <ConfirmDialog
        isOpen={isLeaveConfirmOpen}
        onClose={() => setIsLeaveConfirmOpen(false)}
        onConfirm={handleConfirmLeave}
        isLoading={isLeaving}
        tone="danger"
        title={pickLang(language, "Salir del grupo", "Leave group", "Sair do grupo")}
        description={pickLang(
          language,
          `Vas a dejar de recibir mensajes de "${group.name}". Podés volver a sumarte más tarde.`,
          `You will stop receiving messages from "${group.name}". You can rejoin later.`,
          `Você vai parar de receber mensagens de "${group.name}". Pode entrar de novo depois.`
        )}
        confirmLabel={pickLang(language, "Salir", "Leave", "Sair")}
        cancelLabel={pickLang(language, "Cancelar", "Cancel", "Cancelar")}
      />

      <ReportUserSheet
        isOpen={Boolean(reportMessageTarget)}
        onClose={() => setReportMessageTarget(null)}
        targetType="user"
        targetId={reportMessageTarget?.senderId || ""}
        targetName={reportMessageTarget?.senderName || "Usuario"}
        targetAvatar={reportMessageTarget?.senderAvatar}
        source="group_message"
        groupId={group.id}
        groupName={group.name}
        messageId={reportMessageTarget?.messageId}
        chatSnippet={reportMessageTarget?.text}
      />
    </div>
  );
};
