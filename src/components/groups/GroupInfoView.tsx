"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "@/lib/navigation/router";
import {
  BellOff,
  Check,
  Copy,
  Edit3,
  Flag,
  Globe,
  Lock,
  LogOut,
  MapPin,
  Share2,
  ShieldCheck,
  Users,
} from "lucide-react";
import {
  useAuth,
  useGroups,
  useLogisticsOptional,
  useRadarMatrix,
  useSettings,
} from "@/context/VesselContext";
import {
  BrutalistButton,
  BrutalistSwitch,
  ConfirmDialog,
  EmptyState,
  HorizontalScrollRail,
  Skeleton,
  StealthCard,
  SubrouteGlassHeader,
  TacticalAvatar,
  TacticalBadge,
  TacticalSearchInput,
  useToast,
} from "@/components/ui";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import { pickLang } from "@/lib/i18n/localize";
import { resolveGroupMembersWithProximity } from "@/lib/groups/groupProximity";
import { shareGroupLink } from "@/lib/groups/groupShare";
import {
  GroupCategoryIcon,
  buildProfilesLookupMap,
  getGroupCategoryLabel,
} from "./groupCategoryUi";
import { GroupFormView } from "./GroupFormView";

interface GroupInfoViewProps {
  groupId: string;
}

export const GroupInfoView: React.FC<GroupInfoViewProps> = ({ groupId }) => {
  const router = useRouter();
  const { language, formatDist } = useSettings();
  const { showToast } = useToast();
  const { currentUserUid, myProfile, myBodyState } = useAuth();
  const { profiles, knownProfiles } = useRadarMatrix();
  const logistics = useLogisticsOptional();
  const {
    getGroupById,
    fetchGroupDetail,
    isGroupAdmin,
    isGroupMember,
    isGroupMuted,
    toggleMuteGroup,
    leaveGroup,
  } = useGroups();

  const [isLoading, setIsLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [memberSearch, setMemberSearch] = useState("");
  const [isLeaveConfirmOpen, setIsLeaveConfirmOpen] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const [isReportConfirmOpen, setIsReportConfirmOpen] = useState(false);
  const [codeCopied, setCodeCopied] = useState(false);

  const group = getGroupById(groupId);
  const admin = isGroupAdmin(groupId);
  const member = isGroupMember(groupId);
  const muted = isGroupMuted(groupId);

  useEffect(() => {
    let mounted = true;
    if (!group) {
      setIsLoading(true);
      fetchGroupDetail(groupId).finally(() => {
        if (mounted) setIsLoading(false);
      });
    }
    return () => {
      mounted = false;
    };
  }, [group, groupId, fetchGroupDetail]);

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

  const nearbyMembers = useMemo(
    () => membersWithProximity.filter((m) => m.isNearby && !m.isMe),
    [membersWithProximity]
  );

  const filteredMembers = useMemo(() => {
    const q = memberSearch.trim().toLowerCase();
    if (!q) return membersWithProximity;
    return membersWithProximity.filter((m) =>
      m.codename.toLowerCase().includes(q)
    );
  }, [membersWithProximity, memberSearch]);

  const navigateTo = (path: string) => {
    safeStartViewTransition(() => {
      router.push(path);
    });
  };

  const handleShare = async () => {
    if (!group) return;
    const res = await shareGroupLink(group, language);
    if (res === "shared") {
      showToast({
        tone: "success",
        message: pickLang(language, "Grupo compartido", "Group shared", "Grupo compartilhado"),
      });
    } else if (res === "copied") {
      showToast({
        tone: "success",
        message: pickLang(
          language,
          "Enlace copiado al portapapeles",
          "Invite link copied",
          "Link de convite copiado"
        ),
      });
    } else {
      showToast({
        tone: "warning",
        message: pickLang(
          language,
          "No se pudo copiar el enlace",
          "Could not copy link",
          "Não foi possível copiar o link"
        ),
      });
    }
  };

  const handleCopyInviteCode = async () => {
    if (!group?.inviteCode || typeof navigator === "undefined") return;
    try {
      await navigator.clipboard.writeText(group.inviteCode);
      setCodeCopied(true);
      showToast({
        tone: "success",
        message: pickLang(
          language,
          `Código ${group.inviteCode} copiado`,
          `Code ${group.inviteCode} copied`,
          `Código ${group.inviteCode} copiado`
        ),
      });
      window.setTimeout(() => setCodeCopied(false), 2000);
    } catch {}
  };

  const handleToggleMute = () => {
    toggleMuteGroup(groupId);
    showToast({
      tone: "info",
      message: !muted
        ? pickLang(
            language,
            "Notificaciones silenciadas",
            "Notifications muted",
            "Notificações silenciadas"
          )
        : pickLang(
            language,
            "Notificaciones activadas",
            "Notifications enabled",
            "Notificações ativadas"
          ),
    });
  };

  const handleLeave = async () => {
    setIsLeaving(true);
    try {
      await leaveGroup(groupId);
      setIsLeaveConfirmOpen(false);
      navigateTo("/chat?tab=groups");
    } finally {
      setIsLeaving(false);
    }
  };

  const handleReport = () => {
    setIsReportConfirmOpen(false);
    showToast({
      tone: "info",
      message: pickLang(
        language,
        "Reporte recibido. El equipo de moderación lo revisará.",
        "Report received. Our moderation team will review it.",
        "Denúncia recebida. Nossa moderação vai analisar."
      ),
    });
  };

  if (isLoading && !group) {
    return (
      <div className="px-3.5 sm:px-6 lg:px-8 py-4 space-y-4 max-w-[2200px] mx-auto w-full">
        <Skeleton className="h-14 w-full rounded-2xl" />
        <Skeleton className="h-44 w-full rounded-3xl" />
        <Skeleton className="h-32 w-full rounded-2xl" />
      </div>
    );
  }

  if (!group) {
    return (
      <div className="flex flex-col flex-1 min-h-[100dvh]">
        <SubrouteGlassHeader
          title={pickLang(language, "Info del grupo", "Group info", "Info do grupo")}
          onBack={() => navigateTo("/chat?tab=groups")}
        />
        <div className="p-4 max-w-lg mx-auto w-full my-auto">
          <EmptyState
            icon={<Users className="w-6 h-6" aria-hidden="true" />}
            iconTone="violet"
            title={pickLang(
              language,
              "Grupo no encontrado",
              "Group not found",
              "Grupo não encontrado"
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

  if (isEditing && admin) {
    return (
      <div className="flex flex-col flex-1 min-h-[100dvh]">
        <SubrouteGlassHeader
          title={pickLang(language, "Editar grupo", "Edit group", "Editar grupo")}
          subtitle={group.name}
          onBack={() => setIsEditing(false)}
          backLabel={pickLang(language, "Info", "Info", "Info")}
        />
        <GroupFormView
          mode="edit"
          existingGroup={group}
          onSaved={() => setIsEditing(false)}
          onCancel={() => setIsEditing(false)}
        />
      </div>
    );
  }

  const categoryLabel = getGroupCategoryLabel(group.category, language);

  return (
    <div
      className="flex flex-col flex-1 min-h-[100dvh] bg-transparent text-glass-primary"
      data-testid="group-info-view"
    >
      <SubrouteGlassHeader
        title={pickLang(language, "Detalle del grupo", "Group details", "Detalhes do grupo")}
        subtitle={group.name}
        onBack={() => navigateTo(`/groups/${groupId}`)}
        backLabel="Chat"
        rightAction={
          admin ? (
            <BrutalistButton
              type="button"
              variant="glass"
              size="sm"
              onClick={() => setIsEditing(true)}
              aria-label={pickLang(language, "Editar grupo", "Edit group", "Editar grupo")}
              data-testid="edit-group-btn"
            >
              <Edit3 className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">
                {pickLang(language, "Editar", "Edit", "Editar")}
              </span>
            </BrutalistButton>
          ) : undefined
        }
      />

      <div className="w-full max-w-[2200px] mx-auto px-3.5 sm:px-6 lg:px-8 py-4 pb-24 space-y-4">
        {/* Hero Info Card */}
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
              <h2 className="text-lg sm:text-xl font-sans font-bold text-glass-primary leading-tight">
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
                <TacticalBadge
                  variant={group.visibility === "public" ? "emerald" : "neutral"}
                  size="xs"
                  icon={
                    group.visibility === "public" ? (
                      <Globe className="w-2.5 h-2.5" aria-hidden="true" />
                    ) : (
                      <Lock className="w-2.5 h-2.5" aria-hidden="true" />
                    )
                  }
                >
                  {group.visibility === "public"
                    ? pickLang(language, "Público", "Public", "Público")
                    : pickLang(language, "Solo con enlace", "Invite only", "Só com convite")}
                </TacticalBadge>
                <TacticalBadge
                  variant="neutral"
                  size="xs"
                  icon={<Users className="w-2.5 h-2.5" aria-hidden="true" />}
                >
                  {group.memberCount}{" "}
                  {pickLang(language, "miembros", "members", "membros")}
                </TacticalBadge>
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
            <div className="pt-1 space-y-2">
              <p className="text-xs font-sans font-semibold text-glass-secondary flex items-center gap-1.5">
                <ShieldCheck
                  className="w-3.5 h-3.5 text-[var(--vessel-sage-ink)]"
                  aria-hidden="true"
                />
                <span>
                  {pickLang(language, "Reglas rápidas", "Group rules", "Regras do grupo")}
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

        {/* Share & Notifications Card */}
        <StealthCard tone="card" padding="md" radius="lg" className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="space-y-0.5 min-w-0">
              <p className="text-sm font-sans font-semibold text-glass-primary">
                {pickLang(language, "Compartir grupo", "Share group", "Compartilhar grupo")}
              </p>
              <p className="text-xs font-sans text-glass-muted">
                {group.visibility === "invite_only"
                  ? pickLang(
                      language,
                      "Envía el enlace con acceso privado.",
                      "Send the private invite link.",
                      "Envie o link com acesso privado."
                    )
                  : pickLang(
                      language,
                      "Invitá a otras personas con 1 toque.",
                      "Invite others with 1 tap.",
                      "Convide outras pessoas com 1 toque."
                    )}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {group.visibility === "invite_only" && group.inviteCode && (
                <BrutalistButton
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => void handleCopyInviteCode()}
                >
                  {codeCopied ? (
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span className="font-mono">{group.inviteCode}</span>
                </BrutalistButton>
              )}
              <BrutalistButton
                type="button"
                variant="primary"
                size="sm"
                onClick={() => void handleShare()}
                data-testid="share-group-btn"
              >
                <Share2 className="w-4 h-4" aria-hidden="true" />
                <span>{pickLang(language, "Compartir", "Share", "Compartilhar")}</span>
              </BrutalistButton>
            </div>
          </div>

          {member && (
            <div className="pt-2 flex items-center justify-between gap-3">
              <div className="space-y-0.5 min-w-0">
                <p className="text-sm font-sans font-semibold text-glass-primary flex items-center gap-1.5">
                  <BellOff
                    className="w-4 h-4 text-glass-secondary"
                    aria-hidden="true"
                  />
                  <span>
                    {pickLang(
                      language,
                      "Silenciar notificaciones",
                      "Mute notifications",
                      "Silenciar notificações"
                    )}
                  </span>
                </p>
                <p className="text-xs font-sans text-glass-muted">
                  {pickLang(
                    language,
                    "Apaga alertas, sonido y contador en Hilos.",
                    "Silences alerts, sound, and unread badge.",
                    "Silencia alertas, som e contador em Conversas."
                  )}
                </p>
              </div>
              <BrutalistSwitch
                checked={muted}
                onChange={handleToggleMute}
                variant="violet"
                icon="bell"
                aria-label={pickLang(
                  language,
                  "Silenciar notificaciones del grupo",
                  "Mute group notifications",
                  "Silenciar notificações do grupo"
                )}
              />
            </div>
          )}
        </StealthCard>

        {/* Highlighted Nearby Members Section */}
        <section id="nearby" className="space-y-2.5" data-testid="nearby-members-section">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-sans font-bold uppercase tracking-[0.04em] text-[var(--vessel-sage-ink)] flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {pickLang(language, "Cerca tuyo ahora", "Nearby now", "Perto de você agora")}
              </span>
            </h3>
            <TacticalBadge variant="emerald" size="xs">
              {nearbyMembers.length}{" "}
              {pickLang(language, "en 2 km", "within 2 km", "em até 2 km")}
            </TacticalBadge>
          </div>

          {nearbyMembers.length > 0 ? (
            <HorizontalScrollRail className="py-1">
              {nearbyMembers.map((m) => (
                <StealthCard
                  key={m.id}
                  as="button"
                  type="button"
                  tone={m.isVeryNearby ? "emerald" : "card"}
                  padding="sm"
                  radius="lg"
                  interactive
                  onClick={() => navigateTo(`/radar/${m.id}`)}
                  className="min-w-[144px] max-w-[164px] shrink-0 flex flex-col items-center text-center gap-2"
                  testId={`nearby-member-card-${m.id}`}
                >
                  <TacticalAvatar
                    src={m.avatarUrl}
                    alt={m.codename}
                    codename={m.codename}
                    size="default"
                    borderVariant="emerald"
                    isFogMode={m.isFogMode}
                  />
                  <div className="w-full min-w-0 space-y-1">
                    <p className="text-xs font-sans font-bold text-glass-primary truncate">
                      {m.codename}
                    </p>
                    <TacticalBadge
                      variant="emerald"
                      size="xs"
                      pulse={m.isVeryNearby}
                    >
                      {m.distanceMeters !== undefined
                        ? formatDist(m.distanceMeters)
                        : "< 2km"}
                    </TacticalBadge>
                  </div>
                </StealthCard>
              ))}
            </HorizontalScrollRail>
          ) : (
            <StealthCard tone="card" padding="md" radius="lg">
              <p className="text-xs font-sans text-glass-muted">
                {pickLang(
                  language,
                  "No hay otros miembros visibles dentro de 2 km en este momento.",
                  "No other visible members within 2 km right now.",
                  "Nenhum outro membro visível num raio de 2 km no momento."
                )}
              </p>
            </StealthCard>
          )}
        </section>

        {/* All Members Section (Sorted Nearby First) */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-sans font-bold uppercase tracking-[0.04em] text-glass-secondary">
              {pickLang(
                language,
                `Miembros (${membersWithProximity.length})`,
                `Members (${membersWithProximity.length})`,
                `Membros (${membersWithProximity.length})`
              )}
            </h3>
          </div>

          {membersWithProximity.length > 8 && (
            <TacticalSearchInput
              shape="capsule"
              value={memberSearch}
              onChange={setMemberSearch}
              onClear={() => setMemberSearch("")}
              placeholder={pickLang(
                language,
                "Buscar miembro por nombre...",
                "Search member by name...",
                "Buscar membro por nome..."
              )}
              ariaLabel={pickLang(
                language,
                "Buscar miembros",
                "Search members",
                "Buscar membros"
              )}
            />
          )}

          <div className="space-y-2">
            {filteredMembers.map((m) => (
              <StealthCard
                key={m.id}
                as={m.isMe ? "div" : "button"}
                type={m.isMe ? undefined : "button"}
                tone={m.isNearby ? "emerald" : "card"}
                padding="sm"
                radius="lg"
                interactive={!m.isMe}
                onClick={m.isMe ? undefined : () => navigateTo(`/radar/${m.id}`)}
                className="w-full flex items-center justify-between gap-3 text-left"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <TacticalAvatar
                    src={m.avatarUrl}
                    alt={m.codename}
                    codename={m.codename}
                    size="sm"
                    borderVariant={m.isNearby ? "emerald" : "neutral"}
                    isFogMode={m.isFogMode}
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-sm font-sans font-semibold text-glass-primary truncate">
                        {m.codename}
                      </span>
                      {m.isMe && (
                        <TacticalBadge variant="neutral" size="xs">
                          {pickLang(language, "Vos", "You", "Você")}
                        </TacticalBadge>
                      )}
                      {m.isAdmin && (
                        <TacticalBadge variant="violet" size="xs">
                          Admin
                        </TacticalBadge>
                      )}
                    </div>
                    {m.role && (
                      <p className="text-[11px] font-sans text-glass-muted truncate">
                        {m.role}
                      </p>
                    )}
                  </div>
                </div>

                {m.isNearby && m.distanceMeters !== undefined && (
                  <TacticalBadge
                    variant="emerald"
                    size="sm"
                    icon={<MapPin className="w-3 h-3" aria-hidden="true" />}
                  >
                    {formatDist(m.distanceMeters)}
                  </TacticalBadge>
                )}
              </StealthCard>
            ))}
          </div>
        </section>

        {/* Danger / Moderation Actions */}
        <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
          {member && (
            <BrutalistButton
              type="button"
              variant="danger"
              size="default"
              onClick={() => setIsLeaveConfirmOpen(true)}
              className="flex-1"
              data-testid="leave-group-btn"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>
                {pickLang(language, "Salir del grupo", "Leave group", "Sair do grupo")}
              </span>
            </BrutalistButton>
          )}
          <BrutalistButton
            type="button"
            variant="ghost"
            size="default"
            onClick={() => setIsReportConfirmOpen(true)}
            className="flex-1"
          >
            <Flag className="w-4 h-4" aria-hidden="true" />
            <span>
              {pickLang(language, "Reportar grupo", "Report group", "Denunciar grupo")}
            </span>
          </BrutalistButton>
        </div>
      </div>

      <ConfirmDialog
        isOpen={isLeaveConfirmOpen}
        onClose={() => setIsLeaveConfirmOpen(false)}
        onConfirm={handleLeave}
        isLoading={isLeaving}
        tone="danger"
        title={pickLang(language, "Salir del grupo", "Leave group", "Sair do grupo")}
        description={pickLang(
          language,
          `Vas a salir de "${group.name}". Podrás volver a unirte si el grupo es público o tenés el enlace.`,
          `You are about to leave "${group.name}".`,
          `Você vai sair de "${group.name}". Poderá voltar se o grupo for público ou tiver o link.`
        )}
        confirmLabel={pickLang(language, "Salir", "Leave", "Sair")}
        cancelLabel={pickLang(language, "Cancelar", "Cancel", "Cancelar")}
      />

      <ConfirmDialog
        isOpen={isReportConfirmOpen}
        onClose={() => setIsReportConfirmOpen(false)}
        onConfirm={handleReport}
        tone="primary"
        title={pickLang(language, "Reportar grupo", "Report group", "Denunciar grupo")}
        description={pickLang(
          language,
          "¿Querés enviar este grupo a revisión por incumplir las normas de respeto y seguridad de VESSEL?",
          "Send this group for moderation review?",
          "Deseja enviar este grupo para análise por descumprir as regras de respeito e segurança do VESSEL?"
        )}
        confirmLabel={pickLang(language, "Enviar reporte", "Send report", "Enviar denúncia")}
        cancelLabel={pickLang(language, "Cancelar", "Cancel", "Cancelar")}
      />
    </div>
  );
};
