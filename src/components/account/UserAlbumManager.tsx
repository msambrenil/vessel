"use client";

import React, { useState, useEffect } from "react";
import { useSettings, useChat, useAuth, FREE_TIER_LIMITS } from "@/context/VesselContext";
import { AlbumPrivacy, VaultAuditEntry } from "@/types/vessel";
import { formatDiaryDateDisplay, formatRelativePulseTime } from "@/lib/calendar/dateLocale";
import { subscribeToVaultAudits } from "@/lib/firebase/unlimitedEngagementService";
import { pickLang } from "@/lib/i18n/localize";
import { CreateAlbumModal } from "./CreateAlbumModal";
import { AlbumDetailModal } from "./AlbumDetailModal";
import {
  FolderLock,
  Globe,
  Lock,
  Plus,
  Layers,
  ChevronRight,
  Crown,
  ShieldCheck,
  ShieldOff,
  Share2,
  Sparkles,
  Eye,
} from "lucide-react";
import {
  BrutalistButton,
  SegmentedTabGroup,
  SegmentedTabItem,
  StealthCard,
  TacticalBadge,
  TacticalMorphingLock,
} from "@/components/ui";


type FilterPrivacy = "all" | "public" | "private";

export const UserAlbumManager: React.FC = () => {
  const {
    userAlbums,
    userPlan,
    isUnlimited: settingsIsUnlimited,
    quotaSettings,
    openUnlimitedModal,
    unshareAlbumGlobally,
    language,
  } = useSettings();
  const isUnlimited = Boolean(
    settingsIsUnlimited ?? (userPlan === "unlimited" || userPlan === "pro")
  );
  const maxPublicAlbums =
    quotaSettings?.maxPublicAlbumsFree ?? FREE_TIER_LIMITS.maxPublicAlbums;
  const maxPrivateAlbums =
    quotaSettings?.maxPrivateAlbumsFree ?? FREE_TIER_LIMITS.maxPrivateAlbums;
  const { currentUserUid } = useAuth();
  const {
    revokeAlbumAccessGlobally,
    getSharedChatIdsForAlbum,
  } = useChat();

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createDefaultPrivacy, setCreateDefaultPrivacy] = useState<AlbumPrivacy>("public");
  const [selectedAlbumId, setSelectedAlbumId] = useState<string | null>(null);
  const [filterPrivacy, setFilterPrivacy] = useState<FilterPrivacy>("all");
  const [vaultAudits, setVaultAudits] = useState<VaultAuditEntry[]>([]);

  useEffect(() => {
    const unsub = subscribeToVaultAudits(currentUserUid || "", (entries) => {
      setVaultAudits(entries);
    });
    return () => unsub();
  }, [currentUserUid]);

  const selectedAlbum = userAlbums.find((a) => a.id === selectedAlbumId) || null;

  const publicAlbums = userAlbums.filter((a) => a.privacy === "public");
  const privateAlbums = userAlbums.filter((a) => a.privacy === "private");

  const publicCount = publicAlbums.length;
  const privateCount = privateAlbums.length;

  const isPublicLimitReached =
    !isUnlimited && publicCount >= maxPublicAlbums;
  const isPrivateLimitReached =
    !isUnlimited && privateCount >= maxPrivateAlbums;
  const isAllLimitsReached = isPublicLimitReached && isPrivateLimitReached;

  const filteredList = userAlbums.filter((album) => {
    if (filterPrivacy === "public") return album.privacy === "public";
    if (filterPrivacy === "private") return album.privacy === "private";
    return true;
  });

  const handleOpenCreateModal = (privacy: AlbumPrivacy = "public") => {
    setCreateDefaultPrivacy(privacy);
    setIsCreateModalOpen(true);
  };

  const handleRevokeAlbumGlobally = (albumId: string, albumTitle: string) => {
    revokeAlbumAccessGlobally(albumId);
    unshareAlbumGlobally(albumId);
    setToastMessage(
      pickLang(
        language,
        `Llaves de acceso a "${albumTitle}" revocadas en todos los chats.`,
        `Access keys for "${albumTitle}" revoked across all chats.`,
        `Chaves de acesso de "${albumTitle}" revogadas em todos os chats.`
      )
    );
    setTimeout(() => setToastMessage(null), 3500);
  };

  const filterTabs: SegmentedTabItem<FilterPrivacy>[] = [
    {
      id: "all",
      label: pickLang(language, `Todos (${userAlbums.length})`, `All (${userAlbums.length})`, `Todos (${userAlbums.length})`),
    },
    {
      id: "public",
      label: pickLang(language, `Públicos (${publicCount})`, `Public (${publicCount})`, `Públicos (${publicCount})`),
    },
    {
      id: "private",
      label: pickLang(language, `Con Llave (${privateCount})`, `Key-Locked (${privateCount})`, `Com Chave (${privateCount})`),
    },
  ];

  return (
    <div className="satin-surface-card rounded-3xl p-4 sm:p-5 border-0 space-y-4 select-none shadow-card-elevation animate-fade-in text-glass-primary">
      {/* =========================================================================
          1. CABECERA PRINCIPAL (GESTOR DE ÁLBUMES)
          ========================================================================= */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-electricViolet/15 text-electricViolet-glow border-0">
            <FolderLock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xs sm:text-sm font-bold text-glass-primary uppercase font-mono tracking-wider flex items-center gap-2">
              <span>{pickLang(language, "Tus Álbumes", "Your Albums", "Seus Álbuns")}</span>
              {isUnlimited && (
                <TacticalBadge variant="violet" size="sm">
                  TOTAL
                </TacticalBadge>
              )}
            </h3>
            <p className="text-[10px] text-glass-secondary font-mono mt-0.5">
              {isUnlimited
                ? pickLang(
                    language,
                    "VESSEL TOTAL: Álbumes públicos, fotos con llave y señales ilimitadas",
                    "VESSEL TOTAL: Unlimited public and private albums",
                    "VESSEL TOTAL: Álbuns públicos e privados ilimitados"
                  )
                : pickLang(
                    language,
                    "Plan Gratuito: 1 Álbum Público • 1 Álbum con Llave",
                    "Free Plan: 1 Public Album • 1 Key-Locked Album",
                    "Plano Gratuito: 1 Álbum Público • 1 Álbum com Chave"
                  )}
            </p>
          </div>
        </div>

        {/* Badge del Plan */}
        <TacticalBadge variant={isUnlimited ? "violet" : "neutral"} size="sm">
          {isUnlimited ? (
            <span className="flex items-center gap-1">
              <Crown className="w-3 h-3 fill-current text-amber-300" />
              <span>Total</span>
            </span>
          ) : (
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-neutral-400" />
              <span>{pickLang(language, "Gratuito", "Free", "Gratuito")}</span>
            </span>
          )}
        </TacticalBadge>
      </div>

      {/* =========================================================================
          2. TARJETAS DE CUOTAS COMPACTAS
          ========================================================================= */}
      <div className="grid grid-cols-2 gap-2.5">
        {/* Cuota Pública */}
        <div
          className={`p-3 rounded-2xl border-0 shadow-sm transition-all ${
            isPublicLimitReached
              ? "satin-well-input opacity-60"
              : "satin-well-input"
          }`}
        >
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-1.5 text-xs text-glass-secondary font-bold font-mono">
              <Globe className="w-3.5 h-3.5 text-electricViolet-glow" />
              <span>{pickLang(language, "Públicos", "Public", "Públicos")}</span>
            </div>
            <TacticalBadge
              variant={isUnlimited ? "violet" : isPublicLimitReached ? "neutral" : "cyan"}
              size="sm"
            >
              {isUnlimited
                ? `${publicCount}`
                : `${publicCount}/${maxPublicAlbums}`}
            </TacticalBadge>
          </div>

          <div className="text-[10px] text-glass-secondary font-mono">
            {isPublicLimitReached ? (
              <span className="text-glass-secondary/70">
                {pickLang(language, "Cuota completada", "Quota reached", "Limite atingido")}
              </span>
            ) : (
              <BrutalistButton
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => handleOpenCreateModal("public")}
                className="!text-electricViolet-glow font-bold hover:underline flex items-center gap-0.5 mt-0.5 !p-0 !min-h-0"
              >
                + {pickLang(language, "Crear público", "Create public", "Criar público")}
              </BrutalistButton>
            )}
          </div>
        </div>

        {/* Cuota Privada (Con Llave) */}
        <div
          className={`p-3 rounded-2xl border-0 shadow-sm transition-all ${
            isPrivateLimitReached
              ? "satin-well-input opacity-60"
              : "satin-well-input"
          }`}
        >
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-1.5 text-xs text-glass-secondary font-bold font-mono">
              <TacticalMorphingLock isLocked={true} size="sm" variant="blood" soundEffect={false} />
              <span>{pickLang(language, "Con Llave", "Locked", "Com Chave")}</span>
            </div>

            <TacticalBadge
              variant={isUnlimited ? "blood" : isPrivateLimitReached ? "neutral" : "blood"}
              size="sm"
            >
              {isUnlimited
                ? `${privateCount}`
                : `${privateCount}/${maxPrivateAlbums}`}
            </TacticalBadge>
          </div>

          <div className="text-[10px] text-glass-secondary font-mono">
            {isPrivateLimitReached ? (
              <span className="text-glass-secondary/70">
                {pickLang(language, "Cuota completada", "Quota reached", "Limite atingido")}
              </span>
            ) : (
              <BrutalistButton
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => handleOpenCreateModal("private")}
                className="!text-bloodNeon font-bold hover:underline flex items-center gap-0.5 mt-0.5 !p-0 !min-h-0"
              >
                + {pickLang(language, "Crear con llave", "Create locked", "Criar com chave")}
              </BrutalistButton>
            )}
          </div>
        </div>
      </div>

      {/* =========================================================================
          3. BANNER COMPACTO DE MEMBRESÍA (PLAN GRATUITO)
          ========================================================================= */}
      {!isUnlimited && (
        <div className="p-3 bg-gradient-to-r from-purple-950/40 via-black/60 to-purple-950/40 border border-electricViolet/30 rounded-2xl flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 rounded-xl bg-electricViolet/20 text-electricViolet-glow flex-shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h4 className="text-xs font-mono font-bold text-white truncate">
                {pickLang(language, "Membresía Vessel Total", "Vessel Total Membership", "Assinatura Vessel Total")}
              </h4>
              <p className="text-[10px] text-neutral-400 font-mono truncate">
                {pickLang(
                  language,
                  "Álbumes temáticos ilimitados y llaves por chat",
                  "Unlimited albums and per-chat keys",
                  "Álbuns temáticos ilimitados e chaves por chat"
                )}
              </p>
            </div>
          </div>

          <BrutalistButton
            variant="primary"
            size="sm"
            onClick={() => openUnlimitedModal()}
            className="flex-shrink-0 text-[10px] h-8 px-2.5 shadow-violet-soft"
          >
            <Crown className="w-3 h-3 mr-1 text-amber-300" />
            <span>{pickLang(language, "Mejorar", "Upgrade", "Assinar")}</span>
          </BrutalistButton>
        </div>
      )}

      {/* =========================================================================
          4. BARRA DE FILTROS & CREAR ÁLBUM (DESIGN SYSTEM STANDARDS)
          ========================================================================= */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-1">
        <SegmentedTabGroup<FilterPrivacy>
          tabs={filterTabs}
          activeTab={filterPrivacy}
          onChange={setFilterPrivacy}
          size="default"
          className="w-full sm:w-auto"
        />

        <BrutalistButton
          variant="primary"
          size="sm"
          onClick={() => handleOpenCreateModal(isPublicLimitReached ? "private" : "public")}
          disabled={isAllLimitsReached}
          className="w-full sm:w-auto min-h-[40px] text-xs font-mono font-bold uppercase shadow-violet-soft"
        >
          <Plus className="w-3.5 h-3.5 mr-1 stroke-[3]" />
          <span>{pickLang(language, "Nuevo Álbum", "New Album", "Novo Álbum")}</span>
        </BrutalistButton>
      </div>

      {/* =========================================================================
          5. LISTADO DE ÁLBUMES
          ========================================================================= */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filteredList.length === 0 ? (
          <div className="p-6 text-center satin-well-input rounded-2xl border-0 space-y-2.5 md:col-span-2 shadow-inner">
            <Layers className="w-8 h-8 text-neutral-500 mx-auto" />
            <div className="text-xs font-mono font-bold text-glass-secondary">
              {pickLang(
                language,
                "No tenés álbumes en esta categoría",
                "No albums found in this category",
                "Você não tem álbuns nesta categoria"
              )}
            </div>
            <p className="text-[10px] text-glass-secondary/70 font-mono max-w-sm mx-auto">
              {isUnlimited
                ? pickLang(
                    language,
                    "Creá álbumes temáticos con fotos y videos desde tu galería o cámara.",
                    "Create thematic albums with photos and videos from your gallery.",
                    "Crie álbuns temáticos com fotos e vídeos da sua galeria ou câmera."
                  )
                : pickLang(
                    language,
                    "En el plan gratuito podés crear 1 álbum público y 1 álbum con llave.",
                    "On the free plan you can create 1 public album and 1 key-locked album.",
                    "No plano gratuito você pode criar 1 álbum público e 1 álbum com chave."
                  )}
            </p>
            <BrutalistButton
              variant="secondary"
              size="sm"
              onClick={() =>
                handleOpenCreateModal(filterPrivacy === "private" ? "private" : "public")
              }
              className="mt-1"
            >
              <Plus className="w-3.5 h-3.5 mr-1" />
              <span>{pickLang(language, "Crear Álbum", "Create Album", "Criar Álbum")}</span>
            </BrutalistButton>
          </div>
        ) : (
          filteredList.map((album) => {
            const isPrivate = album.privacy === "private";
            const videos = album.photos.filter((p) => p.mediaType === "video").length;
            const photos = album.photos.filter((p) => p.mediaType !== "video").length;
            const sharedChatIds = getSharedChatIdsForAlbum(album.id);
            const allSharedIds = Array.from(
              new Set([...(album.sharedWithProfileIds || []), ...sharedChatIds])
            );
            const sharedCount = allSharedIds.length;

            return (
              <div
                key={album.id}
                role="button"
                tabIndex={0}
                onClick={() => setSelectedAlbumId(album.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedAlbumId(album.id);
                  }
                }}
                aria-label={`Abrir álbum ${album.title}`}
                className={`p-3 rounded-2xl border-0 shadow-card-elevation transition-all cursor-pointer flex items-center gap-3.5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electricViolet active:scale-[0.99] select-none ${
                  isPrivate
                    ? "satin-surface-card hover:bg-white/10 dark:hover:bg-neutral-800/60"
                    : "satin-surface-card hover:bg-white/10 dark:hover:bg-neutral-800/60"
                }`}
              >
                {/* Portada */}
                <div className="w-14 h-14 rounded-xl overflow-hidden bg-neutral-900 flex-shrink-0 relative border-0 shadow-inner" data-cinema-surface="true">
                  {album.coverUrl ? (
                    <img
                      src={album.coverUrl}
                      alt={album.title}
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                      className="w-full h-full object-cover transition-transform group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-neutral-400">
                      <Layers className="w-6 h-6" />
                    </div>
                  )}

                  {/* Icono de Privacidad superpuesto */}
                  <div
                    className={`absolute top-1 left-1 p-1 rounded-md ${
                      isPrivate
                        ? "bg-black/85 text-bloodNeon"
                        : "bg-black/85 text-electricViolet-glow"
                    }`}
                  >
                    {isPrivate ? (
                      <TacticalMorphingLock isLocked={true} size="sm" variant="blood" soundEffect={false} />
                    ) : (
                      <Globe className="w-2.5 h-2.5" />
                    )}

                  </div>
                </div>

                {/* Información del Álbum */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-xs font-mono font-bold text-glass-primary truncate">
                      {album.title}
                    </h4>
                    <TacticalBadge variant={isPrivate ? "blood" : "violet"} size="sm">
                      {isPrivate
                        ? pickLang(language, "Con Llave", "Locked", "Com Chave")
                        : pickLang(language, "Público", "Public", "Público")}
                    </TacticalBadge>
                    {sharedCount > 0 && (
                      <TacticalBadge variant="cyan" size="sm">
                        <span className="flex items-center gap-1 font-mono">
                          <Share2 className="w-2.5 h-2.5" />
                          <span>
                            {pickLang(
                              language,
                              `Compartido (${sharedCount})`,
                              `Shared (${sharedCount})`,
                              `Compartilhado (${sharedCount})`
                            )}
                          </span>
                        </span>
                      </TacticalBadge>
                    )}
                  </div>

                  <p className="text-[10px] text-glass-secondary font-mono truncate mt-0.5">
                    {album.description ||
                      pickLang(
                        language,
                        `${album.photos.length} fotos y videos guardados`,
                        `${album.photos.length} saved photos & videos`,
                        `${album.photos.length} fotos e vídeos salvos`
                      )}
                  </p>

                  <div className="flex items-center gap-2 text-[9px] text-neutral-500 font-mono mt-1">
                    <span>
                      {photos > 0 && `${photos} foto${photos > 1 ? "s" : ""}`}
                      {photos > 0 && videos > 0 && " • "}
                      {videos > 0 && `${videos} vídeo${videos > 1 ? "s" : ""}`}
                      {photos === 0 && videos === 0 && pickLang(language, "Vacío", "Empty", "Vazio")}
                    </span>
                    <span>•</span>
                    <span>{formatDiaryDateDisplay(album.createdAt, language)}</span>
                  </div>
                </div>

                {/* Botón de Revocar Globalmente & Flecha Chevron */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  {sharedCount > 0 && (
                    <BrutalistButton
                      variant="danger"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRevokeAlbumGlobally(album.id, album.title);
                      }}
                      className="text-[9px] h-7 px-2"
                      title={pickLang(
                        language,
                        "Dejar de compartir este álbum con todos",
                        "Revoke sharing",
                        "Revogar acesso de todos"
                      )}
                    >
                      <ShieldOff className="w-3 h-3 mr-1" />
                      <span className="hidden sm:inline">
                        {pickLang(language, "Revocar llaves", "Revoke", "Revogar chaves")}
                      </span>
                    </BrutalistButton>
                  )}
                  <div className="p-1 rounded-full text-neutral-500 group-hover:text-white transition-colors">
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* =========================================================================
          6. AUDITORÍA DE BÓVEDAS EN VIVO
          ========================================================================= */}
      <StealthCard
        tone={isUnlimited ? "card" : "amber"}
        padding="sm"
        radius="lg"
        elevated={false}
        className="space-y-2.5"
        testId="vault-live-audit-card"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Eye className="w-4 h-4 text-[var(--vessel-accent-ink)] shrink-0" aria-hidden="true" />
            <span className="text-xs font-sans font-bold text-glass-primary truncate">
              {pickLang(
                language,
                "Auditoría de Bóvedas en Vivo",
                "Live Vault Audit",
                "Auditoria de Cofres ao Vivo"
              )}
            </span>
          </div>
          <TacticalBadge variant={isUnlimited ? "emerald" : "amber"} size="xs">
            {isUnlimited
              ? `${vaultAudits.length}`
              : pickLang(language, "Unlimited", "Unlimited", "Unlimited")}
          </TacticalBadge>
        </div>

        {!isUnlimited ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <p className="text-[11px] font-sans text-glass-secondary leading-relaxed">
              {vaultAudits.length > 0
                ? pickLang(
                    language,
                    `${vaultAudits.length} ${vaultAudits.length === 1 ? "apertura registrada" : "aperturas registradas"} en tus bóvedas. Activá Unlimited para ver quién las abrió y cuándo.`,
                    `${vaultAudits.length} vault openings recorded. Upgrade to Unlimited to see who opened them and when.`,
                    `${vaultAudits.length} aberturas registradas. Assine Unlimited para ver quem abriu e quando.`
                  )
                : pickLang(
                    language,
                    "Mirá exactamente quién abrió tus fotos privadas y cuándo con Vessel Unlimited.",
                    "See exactly who opened your private vaults and when with Vessel Unlimited.",
                    "Veja exatamente quem abriu seus cofres privados com Vessel Unlimited."
                  )}
            </p>
            <BrutalistButton
              type="button"
              variant="amber"
              size="xs"
              onClick={() => openUnlimitedModal()}
              className="shrink-0"
            >
              {pickLang(language, "Desbloquear", "Unlock", "Desbloquear")}
            </BrutalistButton>
          </div>
        ) : vaultAudits.length === 0 ? (
          <p className="text-[11px] font-sans text-glass-muted">
            {pickLang(
              language,
              "Todavía no hay aperturas recientes de tus bóvedas compartidas.",
              "No recent openings recorded for your shared private vaults.",
              "Nenhuma abertura recente registrada nos seus cofres."
            )}
          </p>
        ) : (
          <div className="space-y-1.5">
            {vaultAudits.slice(0, 5).map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between gap-2 text-xs font-sans py-1.5 px-2 rounded-xl bg-obsidian-surface/60"
              >
                <span className="truncate text-glass-primary">
                  <strong className="font-semibold">{entry.viewerCodename}</strong>{" "}
                  <span className="text-glass-muted">
                    {pickLang(language, "abrió", "opened", "abriu")}
                  </span>{" "}
                  <span className="text-[var(--vessel-accent-ink)]">{entry.albumTitle}</span>
                </span>
                <span className="text-[11px] text-glass-muted tabular-nums shrink-0">
                  {formatRelativePulseTime(entry.openedAt, language)}
                </span>
              </div>
            ))}
          </div>
        )}
      </StealthCard>

      {/* Toast Táctico */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 bg-obsidian-surface border border-bloodNeon/50 text-white rounded-2xl shadow-blood-glow flex items-center gap-2.5 font-mono text-xs animate-in fade-in slide-in-from-bottom-3">
          <ShieldOff className="w-4 h-4 text-bloodNeon flex-shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Modales */}
      {isCreateModalOpen && (
        <CreateAlbumModal
          defaultPrivacy={createDefaultPrivacy}
          onClose={() => setIsCreateModalOpen(false)}
        />
      )}

      {selectedAlbum && (
        <AlbumDetailModal
          album={selectedAlbum}
          onClose={() => setSelectedAlbumId(null)}
        />
      )}
    </div>
  );
};
