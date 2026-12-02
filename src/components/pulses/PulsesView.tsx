"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import { useRouter } from "@/lib/navigation/router";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import {
  Activity,
  Flame,
  ArrowDownLeft,
  ArrowUpRight,
  LayoutGrid,
  Zap,
  Trash2,
  Eye,
} from "lucide-react";
import { ProfileViewsSection } from "./ProfileViewsSection";
import {
  useRadarMatrix,
  useAuth,
  useSettings,
  useDiary,
  createFallbackProfile,
} from "@/context/VesselContext";
import { VesselProfile } from "@/types/vessel";
import { PulseCard } from "./PulseCard";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { pickLang } from "@/lib/i18n/localize";
import {
  isGhostOrMockProfile,
  isGhostOrMockProfileId,
} from "@/lib/firebase/matrixService";
import {
  SegmentedTabGroup,
  SegmentedTabItem,
  BrutalistButton,
  TacticalBadge,
  EmptyState,
  ConfirmDialog,
} from "@/components/ui";

export interface PulsesViewProps {
  onOpenChat: (profileId: string) => void;
  embedded?: boolean;
}

export const PulsesView: React.FC<PulsesViewProps> = ({
  onOpenChat,
  embedded = false,
}) => {
  const {
    profiles,
    knownProfiles,
    getProfileById,
    transmissions,
    sentPulsesMeta,
    receivedPulses,
    returnPulse,
    markPulsesAsRead,
    clearPulse,
    clearAllReadPulses,
    unreadPulsesCount,
    hasMutualPulse,
    setActiveView,
    setSelectedProfile,
  } = useRadarMatrix();
  const { myBodyState, setMyBodyState, currentUserUid } = useAuth();
  const { t, language, formatDist, isUnlimited, openUnlimitedModal } = useSettings();
  const { openCreateDiaryModal } = useDiary();
  const router = useRouter();

  const handleGoToGrid = useCallback(() => {
    setActiveView("grid");
    safeStartViewTransition(() => {
      router.push("/radar");
    });
  }, [setActiveView, router]);

  const handleScheduleEncounter = useCallback(
    (profileId: string) => {
      openCreateDiaryModal(profileId);
      safeStartViewTransition(() => {
        router.push("/diary/new");
      });
    },
    [openCreateDiaryModal, router]
  );

  const [activeTab, setActiveTab] = useState<"received" | "mutual" | "sent" | "views">(
    "received"
  );
  const [showConfirmClearModal, setShowConfirmClearModal] = useState(false);

  const { profilesById, profilesByCodename } = useMemo(() => {
    const byId = new Map<string, VesselProfile>();
    const byCode = new Map<string, VesselProfile>();
    Object.values(knownProfiles || {}).forEach((p) => {
      byId.set(p.id, p);
      if (p.codename) {
        byCode.set(p.codename.toLowerCase(), p);
      }
    });
    profiles.forEach((p) => {
      byId.set(p.id, p);
      if (p.codename) {
        byCode.set(p.codename.toLowerCase(), p);
      }
    });
    return { profilesById: byId, profilesByCodename: byCode };
  }, [profiles, knownProfiles]);

  const resolveProfile = useCallback(
    (idOrCodename?: string): VesselProfile | undefined => {
      if (!idOrCodename) return undefined;
      return (
        profilesById.get(idOrCodename) ||
        profilesByCodename.get(idOrCodename.toLowerCase()) ||
        getProfileById(idOrCodename) ||
        createFallbackProfile(idOrCodename)
      );
    },
    [profilesById, profilesByCodename, getProfileById]
  );

  const enrichedReceivedPulses = useMemo(() => {
    return receivedPulses
      .filter((pulse) => !isGhostOrMockProfileId(pulse.fromProfileId))
      .map((pulse) => {
        const profile =
          resolveProfile(pulse.fromProfileId) ||
          resolveProfile(pulse.fromCodename);
        return {
          ...pulse,
          profile,
        };
      })
      .filter((item): item is typeof item & { profile: VesselProfile } => {
        if (!item.profile) return false;
        if (isGhostOrMockProfile(item.profile)) return false;
        return true;
      })
      .sort((a, b) => {
        const prioA = a.isPriority ? 1 : 0;
        const prioB = b.isPriority ? 1 : 0;
        if (prioB !== prioA) return prioB - prioA;
        return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
      });
  }, [receivedPulses, resolveProfile]);

  const enrichedSentPulses = useMemo(() => {
    const itemsMap = new Map<
      string,
      {
        profile: VesselProfile;
        timestamp: string;
        isReencounter?: boolean;
        reencounterNote?: string;
      }
    >();

    Object.entries(transmissions).forEach(([profileId, count]) => {
      if (count <= 0) return;
      if (isGhostOrMockProfileId(profileId)) return;
      const profile = resolveProfile(profileId);
      if (!profile) return;
      if (isGhostOrMockProfile(profile)) return;
      const meta = sentPulsesMeta?.[profile.id] || sentPulsesMeta?.[profileId];
      itemsMap.set(profile.id, {
        profile,
        timestamp: meta?.lastSentAt || new Date().toISOString(),
      });
    });

    return Array.from(itemsMap.values()).sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }, [transmissions, sentPulsesMeta, resolveProfile]);

  const enrichedMutualPulses = useMemo(() => {
    return enrichedReceivedPulses.filter((item) =>
      hasMutualPulse(item.profile.id)
    );
  }, [enrichedReceivedPulses, hasMutualPulse]);

  const cleanableReadCount = useMemo(() => {
    return enrichedReceivedPulses.filter(
      (item) => item.isRead && !hasMutualPulse(item.profile.id)
    ).length;
  }, [enrichedReceivedPulses, hasMutualPulse]);

  useEffect(() => {
    if (activeTab === "received" && unreadPulsesCount > 0) {
      const timer = setTimeout(() => {
        markPulsesAsRead();
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [activeTab, unreadPulsesCount, markPulsesAsRead]);

  const tabs: SegmentedTabItem<"received" | "mutual" | "sent" | "views">[] = useMemo(
    () => [
      {
        id: "received",
        label: pickLang(language, "Recibidos", "Inbox", "Recebidos"),
        icon: <ArrowDownLeft className="w-3.5 h-3.5 shrink-0" />,
        badge:
          unreadPulsesCount > 0 ? (
            <TacticalBadge variant="danger" size="xs" pulse>
              {enrichedReceivedPulses.length}
            </TacticalBadge>
          ) : (
            <TacticalBadge variant="neutral" size="xs">
              {enrichedReceivedPulses.length}
            </TacticalBadge>
          ),
      },
      {
        id: "mutual",
        label: pickLang(language, "Onda Mutua", "Mutual", "Sintonia Mútua"),
        icon: (
          <Flame className="w-3.5 h-3.5 text-[var(--vessel-sage-ink)] shrink-0" />
        ),
        badge: (
          <TacticalBadge variant="emerald" size="xs">
            {enrichedMutualPulses.length}
          </TacticalBadge>
        ),
      },
      {
        id: "views",
        label: pickLang(language, "Visitas", "Views", "Visitas"),
        icon: <Eye className="w-3.5 h-3.5 text-[var(--vessel-accent-ink)] shrink-0" />,
      },
      {
        id: "sent",
        label: pickLang(language, "Enviados", "Sent", "Enviados"),
        icon: <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />,
        badge: (
          <TacticalBadge variant="neutral" size="xs">
            {enrichedSentPulses.length}
          </TacticalBadge>
        ),
      },
    ],
    [
      enrichedMutualPulses.length,
      enrichedReceivedPulses.length,
      enrichedSentPulses.length,
      language,
      unreadPulsesCount,
    ]
  );

  return (
    <section
      aria-label={t.pulses?.title || pickLang(language, "Toques", "Taps", "Toques")}
      className={
        embedded
          ? "flex flex-col space-y-3 select-none"
          : "flex flex-col flex-1 p-3 sm:p-4 pb-[calc(6.5rem+env(safe-area-inset-bottom,0px))] sm:pb-28 space-y-4 select-none bg-transparent min-h-[calc(100dvh-140px)]"
      }
    >
      {/* Header / Sub-navigation for Pulses */}
      <header className="space-y-2.5">
        {!embedded ? (
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-sans font-bold text-glass-primary tracking-tight flex items-center gap-2">
                <Activity
                  className="w-5 h-5 text-[var(--vessel-accent-ink)] stroke-[2.2] shrink-0"
                  aria-hidden="true"
                />
                <span className="truncate">{t.pulses?.title || "Toques"}</span>
              </h1>
              {t.pulses?.subtitle && (
                <p className="text-xs font-sans text-glass-muted truncate">
                  {t.pulses.subtitle}
                </p>
              )}
            </div>

            {cleanableReadCount > 0 && activeTab === "received" && (
              <BrutalistButton
                variant="secondary"
                size="sm"
                soundEffect="pulse"
                onClick={() => setShowConfirmClearModal(true)}
                aria-label={t.pulses?.clearAll || "Limpiar vistos"}
                className="shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5 text-glass-muted" aria-hidden="true" />
                <span className="hidden sm:inline">
                  {t.pulses?.clearAll || "Limpiar vistos"}
                </span>
                <span className="sm:hidden font-sans tabular-nums">
                  ({cleanableReadCount})
                </span>
              </BrutalistButton>
            )}
          </div>
        ) : (
          cleanableReadCount > 0 &&
          activeTab === "received" && (
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-sans text-glass-muted">
                {pickLang(
                  language,
                  "Tocá un perfil para corresponder o abrir chat.",
                  "Tap a profile to return interest or chat.",
                  "Toque em um perfil para retribuir ou abrir o chat."
                )}
              </span>
              <BrutalistButton
                variant="ghost"
                size="sm"
                soundEffect="pulse"
                onClick={() => setShowConfirmClearModal(true)}
                aria-label={t.pulses?.clearAll || "Limpiar vistos"}
                className="shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5 text-glass-muted" aria-hidden="true" />
                <span>{t.pulses?.clearAll || "Limpiar vistos"}</span>
              </BrutalistButton>
            </div>
          )
        )}

        <SegmentedTabGroup
          idPrefix="pulses"
          tabs={tabs}
          activeTab={activeTab}
          onChange={(tabId) => setActiveTab(tabId)}
          size={embedded ? "sm" : "default"}
          variant="obsidian"
          ariaLabel={t.pulses?.title || "Selector de Toques"}
        />
      </header>

      {/* PANEL 1: TOQUES RECIBIDOS */}
      {activeTab === "received" && (
        <div
          id="panel-pulses-received"
          role="tabpanel"
          aria-labelledby="pulses-tab-received"
          className="space-y-3"
        >
          {enrichedReceivedPulses.length === 0 ? (
            <EmptyState
              icon={<Activity className="w-7 h-7" aria-hidden="true" />}
              iconTone="violet"
              title={
                t.pulses?.emptyReceivedTitle ||
                pickLang(
                  language,
                  "Bandeja tranquila por ahora",
                  "Quiet inbox for now",
                  "Caixa tranquila por enquanto"
                )
              }
              description={t.pulses?.emptyReceivedDesc}
              actions={
                <>
                  {myBodyState === "dormant" && (
                    <BrutalistButton
                      variant="mint"
                      size="default"
                      soundEffect="pulse"
                      onClick={() => {
                        audioEngine.playStateSwitch("open");
                        setMyBodyState("open");
                      }}
                    >
                      <Zap className="w-4 h-4 fill-current" aria-hidden="true" />
                      <span>
                        {t.pulses?.activateVisibilityCta ||
                          "Ponerme disponible ya"}
                      </span>
                    </BrutalistButton>
                  )}

                  <BrutalistButton
                    variant="primary"
                    size="default"
                    soundEffect="pulse"
                    onClick={handleGoToGrid}
                  >
                    <LayoutGrid className="w-4 h-4 stroke-[2.2]" aria-hidden="true" />
                    <span>{t.pulses?.goToGrid || "Ver perfiles cerca"}</span>
                  </BrutalistButton>
                </>
              }
            />
          ) : (
            enrichedReceivedPulses.map((item) => (
              <PulseCard
                key={`${item.id}-${item.fromProfileId}`}
                profile={item.profile}
                mode="received"
                timestamp={item.timestamp}
                isRead={item.isRead}
                isMutual={hasMutualPulse(item.profile.id)}
                isPriority={item.isPriority}
                pulseNote={item.note}
                pulseId={item.id}
                language={language}
                t={t}
                formatDist={formatDist}
                onSelectProfile={setSelectedProfile}
                onReturnPulse={returnPulse}
                onOpenChat={onOpenChat}
                onScheduleEncounter={handleScheduleEncounter}
                onDismissPulse={clearPulse}
              />
            ))
          )}
        </div>
      )}

      {/* PANEL 2: ONDA MUTUA */}
      {activeTab === "mutual" && (
        <div
          id="panel-pulses-mutual"
          role="tabpanel"
          aria-labelledby="pulses-tab-mutual"
          className="space-y-3"
        >
          {enrichedMutualPulses.length === 0 ? (
            <EmptyState
              icon={<Flame className="w-7 h-7" aria-hidden="true" />}
              iconTone="emerald"
              title={
                t.pulses?.emptyMutualTitle ||
                pickLang(
                  language,
                  "Sin ondas mutuas todavía",
                  "No mutual waves yet",
                  "Nenhuma sintonia mútua ainda"
                )
              }
              description={t.pulses?.emptyMutualDesc}
              actions={
                <BrutalistButton
                  variant="primary"
                  size="default"
                  soundEffect="pulse"
                  onClick={handleGoToGrid}
                >
                  <LayoutGrid className="w-4 h-4 stroke-[2.2]" aria-hidden="true" />
                  <span>{t.pulses?.goToGrid || "Ver perfiles cerca"}</span>
                </BrutalistButton>
              }
            />
          ) : (
            enrichedMutualPulses.map((item) => (
              <PulseCard
                key={`mutual-${item.id}-${item.fromProfileId}`}
                profile={item.profile}
                mode="mutual"
                timestamp={item.timestamp}
                isRead={true}
                isMutual={true}
                pulseId={item.id}
                language={language}
                t={t}
                formatDist={formatDist}
                onSelectProfile={setSelectedProfile}
                onOpenChat={onOpenChat}
                onScheduleEncounter={handleScheduleEncounter}
              />
            ))
          )}
        </div>
      )}

      {/* PANEL 2b: QUIÉN MIRÓ TU PERFIL */}
      {activeTab === "views" && (
        <div
          id="panel-pulses-views"
          role="tabpanel"
          aria-labelledby="pulses-tab-views"
          className="space-y-3"
        >
          <ProfileViewsSection
            currentUserUid={currentUserUid}
            isUnlimited={isUnlimited}
            language={language}
            formatDist={formatDist}
            resolveProfile={resolveProfile}
            onSelectProfile={setSelectedProfile}
            onOpenChat={onOpenChat}
            onOpenUnlimited={openUnlimitedModal}
          />
        </div>
      )}

      {/* PANEL 3: TOQUES ENVIADOS */}
      {activeTab === "sent" && (
        <div
          id="panel-pulses-sent"
          role="tabpanel"
          aria-labelledby="pulses-tab-sent"
          className="space-y-3"
        >
          {enrichedSentPulses.length === 0 ? (
            <EmptyState
              icon={<ArrowUpRight className="w-7 h-7" aria-hidden="true" />}
              iconTone="violet"
              title={
                t.pulses?.emptySentTitle ||
                pickLang(
                  language,
                  "No tiraste toques todavía",
                  "No taps sent yet",
                  "Você ainda não mandou toques"
                )
              }
              description={t.pulses?.emptySentDesc}
              actions={
                <BrutalistButton
                  variant="primary"
                  size="default"
                  soundEffect="pulse"
                  onClick={handleGoToGrid}
                >
                  <LayoutGrid className="w-4 h-4 stroke-[2.2]" aria-hidden="true" />
                  <span>{t.pulses?.goToGrid || "Ver perfiles cerca"}</span>
                </BrutalistButton>
              }
            />
          ) : (
            enrichedSentPulses.map((item) => (
              <PulseCard
                key={`sent-${item.profile.id}`}
                profile={item.profile}
                mode="sent"
                timestamp={item.timestamp}
                isRead={true}
                isMutual={hasMutualPulse(item.profile.id)}
                isReencounter={item.isReencounter}
                reencounterNote={item.reencounterNote}
                language={language}
                t={t}
                formatDist={formatDist}
                onSelectProfile={setSelectedProfile}
                onOpenChat={onOpenChat}
                onScheduleEncounter={handleScheduleEncounter}
              />
            ))
          )}
        </div>
      )}

      {/* Accessible Confirm Dialog to clear viewed taps */}
      <ConfirmDialog
        isOpen={showConfirmClearModal}
        onClose={() => setShowConfirmClearModal(false)}
        onConfirm={() => {
          clearAllReadPulses();
          setShowConfirmClearModal(false);
        }}
        title={t.pulses?.confirmClearTitle || pickLang(language, "¿Limpiar toques vistos?", "Clear seen taps?", "Limpar toques vistos?")}
        description={pickLang(
          language,
          `Se descartarán ${cleanableReadCount} toques vistos sin responder. Los toques mutuos o activos no se verán afectados.`,
          `${cleanableReadCount} seen unreturned nudges will be cleared. Mutual or active connections will remain untouched.`,
          `Serão descartados ${cleanableReadCount} toques vistos sem resposta. Conexões mútuas ou ativas permanecem intactas.`
        )}
        confirmLabel={t.pulses?.confirmClearAction || "Limpiar ahora"}
        cancelLabel={t.pulses?.cancelClearAction || "Cancelar"}
        tone="danger"
      />
    </section>
  );
};
