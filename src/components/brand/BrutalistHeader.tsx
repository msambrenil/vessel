"use client";

import React, { useCallback, useState, useEffect, useMemo } from "react";
import { useRouter, usePathname } from "@/lib/navigation/router";
import {
  Navigation,
  WifiOff,
  CloudUpload,
  ArrowUpDown,
  MapPin,
  Plane,
  Zap,
  Sparkles,
  Crown,
} from "lucide-react";
import { subscribeOfflineQueue } from "@/lib/sync/offlineMutationQueue";
import { VesselLogo } from "./VesselLogo";
import {
  GlassEffectContainer,
  LiquidGlassPopoverMenu,
  LiquidMorphTransition,
  ScrollEdgeGlassMask,
  BrutalistButton,
  VESSEL_TOKENS,
  updateInteractiveSpecularPointer,
} from "@/components/ui";
import {
  useSettings,
  useChat,
  useRadarMatrix,
  useLogistics,
} from "@/context/VesselContext";
import { useSignalOptional } from "@/context/domains/SignalContext";
import { isProfileAvailableNow } from "@/lib/presence/availability";
import { UserSignal } from "@/types/vessel";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import { pickLang } from "@/lib/i18n/localize";

export interface BrutalistHeaderProps {
  isCompact?: boolean;
}

export const BrutalistHeader: React.FC<BrutalistHeaderProps> = ({
  isCompact = false,
}) => {
  const router = useRouter();
  const pathname = usePathname();
  const settings = useSettings();
  const { language, t } = settings;
  const isUnlimited = Boolean(settings?.isUnlimited);
  const travelModeEnabled = settings?.featureFlags?.travelModeEnabled !== false;
  const { activeRendezvous, setActiveChatProfileId } = useChat();
  const radarCtx = useRadarMatrix();
  const logisticsCtx = useLogistics();
  const signalContext = useSignalOptional();

  const sortBy = radarCtx?.radarSortBy ?? "distance";
  const setSortBy = radarCtx?.setRadarSortBy;
  const filteredProfiles = radarCtx?.filteredProfiles ?? [];
  const travelMode = logisticsCtx?.travelMode;
  const isSignalActive = signalContext?.isSignalActive ?? false;
  const remainingMinutes = signalContext?.remainingMinutes ?? 0;
  const isRadarRoute = pathname === "/" || pathname === "/radar";

  const readyNowCount = useMemo(() => {
    const map = new Map<string, UserSignal>();
    if (signalContext?.tideCards) {
      for (const card of signalContext.tideCards) {
        if (card.signal?.isActive) {
          map.set(card.profile.id, card.signal);
        }
      }
    }
    return filteredProfiles.filter(
      (p) => !p.isCurrentUser && isProfileAvailableNow(p, map.get(p.id))
    ).length;
  }, [filteredProfiles, signalContext?.tideCards]);

  const sortLabel = useMemo(() => {
    if (sortBy === "recent") {
      return pickLang(language, "Disponibles", "Available", "Disponíveis");
    }
    if (sortBy === "affinity") {
      return pickLang(language, "Afinidad", "Affinity", "Afinidade");
    }
    return pickLang(language, "Proximidad", "Nearby", "Proximidade");
  }, [sortBy, language]);

  const [isMounted, setIsMounted] = useState<boolean>(false);
  const [isOffline, setIsOffline] = useState<boolean>(false);
  const [pendingQueueCount, setPendingQueueCount] = useState<number>(0);

  useEffect(() => {
    setIsMounted(true);
    setIsOffline(typeof navigator !== "undefined" && navigator.onLine === false);

    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    const unsubQueue = subscribeOfflineQueue((items) => {
      setPendingQueueCount(items.length);
    });

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      unsubQueue();
    };
  }, []);

  const handleLogoClick = useCallback(() => {
    audioEngine.playPulse();
    safeStartViewTransition(() => {
      router.push("/radar");
    });
  }, [router]);

  const hasLiveStatusPills =
    (isMounted && (isOffline || pendingQueueCount > 0)) ||
    Boolean(activeRendezvous);
  const hideEntireHeaderOnDesktop = !isRadarRoute && !hasLiveStatusPills;

  return (
    <header
      data-compact={isCompact ? "true" : "false"}
      className={`sticky top-0 lg:top-4 z-[45] w-full px-2 sm:px-3 lg:px-4 ${
        isCompact
          ? "pt-[max(env(safe-area-inset-top,0px),4px)] lg:pt-0 pb-1 lg:pb-0"
          : "pt-[max(env(safe-area-inset-top,0px),6px)] lg:pt-0 pb-1.5 lg:pb-0"
      } lg:mt-4 select-none pointer-events-none transition-[transform,opacity] duration-200 ${
        hideEntireHeaderOnDesktop ? "lg:hidden" : ""
      }`.trim()}
    >
      {/* Adaptive Liquid Glass top scroll edge diffraction mask (solo mobile; en desktop el fondo degrada sin corte recto) */}
      <ScrollEdgeGlassMask
        edge="top"
        intensity="soft"
        heightClassName="h-20"
        className="absolute -z-10 lg:hidden"
      />

      <GlassEffectContainer
        namespace="global-header"
        spacing={8}
        className={`pointer-events-auto w-full max-w-[2200px] mx-auto px-3 sm:px-5 lg:px-6 ${
          isCompact ? "h-[44px]" : "h-[48px]"
        } rounded-full lg:rounded-[24px] ${VESSEL_TOKENS.materials.chrome} lg:ring-1 lg:ring-inset lg:ring-glass-rim/55 lg:shadow-[var(--vessel-glass-chrome-shadow)] flex items-center justify-between gap-2 transform-gpu transition-[transform,opacity,box-shadow] duration-200`}
      >
        {/* Marca VESSEL + Zona Viajero / Telemetría Radar */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 flex-1">
          <BrutalistButton
            type="button"
            variant="ghost"
            onClick={handleLogoClick}
            title="VESSEL · Radar"
            aria-label="VESSEL · Radar"
            className="lg:hidden !min-h-[44px] !px-1.5 !rounded-full flex items-center justify-center border-0 !bg-transparent shrink-0"
          >
            <VesselLogo size={isCompact ? 26 : 30} />
          </BrutalistButton>

          {isRadarRoute && (
            <>
              {travelModeEnabled && (
                <>
                  <span
                    className="hidden md:block lg:hidden h-4 w-px bg-glass-rim shrink-0"
                    aria-hidden="true"
                  />

                  <BrutalistButton
                    type="button"
                    variant="glass"
                    size="compact"
                    soundEffect="pulse"
                    data-testid="people-travel-mode-button"
                    onClick={() => {
                      audioEngine.playPulse();
                      safeStartViewTransition(() => {
                        router.push("/radar/travel");
                      });
                    }}
                    aria-label={
                      travelMode?.isActive && travelMode.cityName
                        ? pickLang(
                            language,
                            `Modo Viajero activo en ${travelMode.cityName}`,
                            `Travel Mode active in ${travelMode.cityName}`,
                            `Modo Viajante ativo em ${travelMode.cityName}`
                          )
                        : pickLang(
                            language,
                            "Cambiar zona o activar Modo Viajero",
                            "Change zone or open Travel Mode",
                            "Trocar região ou ativar Modo Viajante"
                          )
                    }
                    className={`hidden md:inline-flex !min-h-[34px] sm:!min-h-[36px] !px-2.5 sm:!px-3 rounded-full text-xs font-sans font-semibold shrink-0 max-w-[160px] ${
                      VESSEL_TOKENS.touch.hitSlopY
                    } ${
                      travelMode?.isActive
                        ? "ring-1 ring-inset ring-electricViolet/45 bg-electricViolet/14 text-glass-primary"
                        : ""
                    }`}
                  >
                    {travelMode?.isActive ? (
                      <Plane
                        className="w-3.5 h-3.5 shrink-0 text-[var(--vessel-accent-ink)]"
                        aria-hidden="true"
                      />
                    ) : (
                      <MapPin
                        className="w-3.5 h-3.5 shrink-0 text-[var(--vessel-accent-ink)]"
                        aria-hidden="true"
                      />
                    )}
                    <span className="truncate">
                      {travelMode?.isActive && travelMode.cityName
                        ? travelMode.cityName
                        : pickLang(language, "Cerca", "Nearby", "Perto")}
                    </span>
                  </BrutalistButton>
                </>
              )}

              <div
                data-testid="radar-live-count"
                className="hidden md:inline-flex items-center gap-1.5 text-xs font-sans font-semibold tabular-nums text-glass-secondary min-w-0 truncate"
              >
                <span
                  className="w-1.5 h-1.5 rounded-full bg-mintNeon shrink-0"
                  aria-hidden="true"
                />
                <span className="truncate">
                  {filteredProfiles.length}{" "}
                  <span className="font-medium text-glass-muted">
                    {pickLang(language, "activos", "active", "ativos")}
                  </span>
                </span>
                {readyNowCount > 0 && (
                  <span className="text-[var(--vessel-accent-ink)] font-semibold">
                    · {readyNowCount}{" "}
                    {pickLang(language, "ya", "now", "agora")}
                  </span>
                )}
              </div>
            </>
          )}
        </div>

        {/* Zona Derecha: Cápsulas vivas + Controles de Radar */}
        {(hasLiveStatusPills || isRadarRoute) && (
          <div className="flex items-center justify-end gap-1.5 min-w-0">
            {isMounted && (isOffline || pendingQueueCount > 0) && (
              <div
                role="status"
                data-testid="header-offline-queue-pill"
                title={
                  isOffline
                    ? pickLang(
                        language,
                        `Sin conexión · ${pendingQueueCount} acciones en cola`,
                        `Offline · ${pendingQueueCount} queued`,
                        `Sem conexão · ${pendingQueueCount} na fila`
                      )
                    : pickLang(
                        language,
                        `Sincronizando ${pendingQueueCount} acciones pendientes`,
                        `Syncing ${pendingQueueCount} pending actions`,
                        `Sincronizando ${pendingQueueCount} ações pendentes`
                      )
                }
                className="flex items-center gap-1 bg-amber-500/15 text-[var(--vessel-amber-ink)] px-2.5 py-1 min-h-[30px] rounded-full ring-1 ring-inset ring-amber-500/30 text-[11px] font-sans tabular-nums font-semibold shrink-0"
              >
                {isOffline ? (
                  <WifiOff className="w-3 h-3 shrink-0" aria-hidden="true" />
                ) : (
                  <CloudUpload
                    className="w-3 h-3 shrink-0 animate-pulse"
                    aria-hidden="true"
                  />
                )}
                <span className="hidden sm:inline">
                  {isOffline ? "Offline" : "Sync"}
                </span>
                {pendingQueueCount > 0 && <span>({pendingQueueCount})</span>}
              </div>
            )}

            {activeRendezvous && (
              <LiquidMorphTransition
                morphId="header-pin-pill"
                springPreset="droplet"
              >
                <BrutalistButton
                  type="button"
                  variant="ghost"
                  size="sm"
                  onPointerMove={updateInteractiveSpecularPointer}
                  onClick={() => {
                    audioEngine.playPulse();
                    if (activeRendezvous.profileId) {
                      setActiveChatProfileId(activeRendezvous.profileId);
                      safeStartViewTransition(() => {
                        router.push(`/chat/${activeRendezvous.profileId}`);
                      });
                    }
                  }}
                  className={`relative flex items-center gap-1.5 !bg-bloodNeon/18 hover:!bg-bloodNeon/26 !text-bloodNeon !px-2.5 sm:!px-3 !py-1 !min-h-[34px] !rounded-full border-0 ring-1 ring-inset ring-bloodNeon/40 shadow-[inset_0_1px_0_0_var(--vessel-specular-top),0_4px_16px_rgba(244,63,94,0.22)] liquid-glass-interactive shrink-0 ${VESSEL_TOKENS.touch.hitSlopY} focus-visible:ring-bloodNeon`}
                  title={pickLang(
                    language,
                    `Punto de Encuentro Activo con ${activeRendezvous.profileCodename || "usuario"}`,
                    `Active Meetup with ${activeRendezvous.profileCodename || "user"}`,
                    `Encontro ativo com ${activeRendezvous.profileCodename || "usuário"}`
                  )}
                >
                  <span className="w-2 h-2 rounded-full bg-bloodNeon shadow-[0_0_8px_rgba(244,63,94,0.95)] shrink-0" />
                  <span className="text-xs text-bloodNeon font-semibold font-sans tracking-[-0.01em] truncate max-w-[100px] sm:max-w-none">
                    {t.header?.pinActive ||
                      pickLang(
                        language,
                        "Ubicación activa",
                        "Location active",
                        "Localização ativa"
                      )}
                  </span>
                  <Navigation className="w-3 h-3 text-bloodNeon shrink-0" />
                </BrutalistButton>
              </LiquidMorphTransition>
            )}

            {isRadarRoute && (
              <>
                {!isUnlimited && (
                  <BrutalistButton
                    type="button"
                    variant="amber"
                    size="compact"
                    soundEffect="pulse"
                    data-testid="header-upgrade-btn"
                    onPointerMove={updateInteractiveSpecularPointer}
                    onClick={() => {
                      audioEngine.playPulse();
                      safeStartViewTransition(() => {
                        router.push("/upgrade");
                      });
                    }}
                    aria-label={pickLang(
                      language,
                      "Ver planes Vessel Unlimited",
                      "View Vessel Unlimited plans",
                      "Ver planos Vessel Unlimited"
                    )}
                    title={pickLang(
                      language,
                      "Mejorar a Vessel Unlimited",
                      "Upgrade to Vessel Unlimited",
                      "Assinar Vessel Unlimited"
                    )}
                    className={`!min-h-[34px] sm:!min-h-[36px] !px-2.5 sm:!px-3 rounded-full text-xs font-sans font-bold shrink-0 ${VESSEL_TOKENS.touch.hitSlopY}`}
                  >
                    <Crown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span className="hidden sm:inline">Unlimited</span>
                  </BrutalistButton>
                )}

                <LiquidGlassPopoverMenu
                  align="end"
                  width={236}
                  aria-label={pickLang(
                    language,
                    "Ordenar perfiles del radar",
                    "Sort radar profiles",
                    "Ordenar perfis do radar"
                  )}
                  renderTrigger={({ ref, toggle, ariaProps }) => (
                    <BrutalistButton
                      ref={ref}
                      type="button"
                      variant="glass"
                      size="compact"
                      soundEffect="pulse"
                      data-testid="radar-sort-trigger"
                      onPointerMove={updateInteractiveSpecularPointer}
                      onClick={toggle}
                      aria-label={pickLang(
                        language,
                        `Ordenar radar: ${sortLabel}`,
                        `Sort radar: ${sortLabel}`,
                        `Ordenar radar: ${sortLabel}`
                      )}
                      className={`!min-h-[34px] sm:!min-h-[36px] !px-2.5 sm:!px-3 rounded-full text-xs font-sans font-semibold text-glass-primary shrink-0 ${VESSEL_TOKENS.touch.hitSlopY}`}
                      {...ariaProps}
                    >
                      <ArrowUpDown
                        className="w-3.5 h-3.5 text-[var(--vessel-accent-ink)] shrink-0"
                        aria-hidden="true"
                      />
                      <span className="hidden sm:inline truncate">
                        {sortLabel}
                      </span>
                    </BrutalistButton>
                  )}
                  sections={[
                    {
                      id: "radar-sort-options",
                      title: pickLang(
                        language,
                        "Ordenar perfiles por",
                        "Sort profiles by",
                        "Ordenar perfis por"
                      ),
                      items: [
                        {
                          id: "distance",
                          label: pickLang(
                            language,
                            "Más cerca",
                            "Nearest first",
                            "Mais perto"
                          ),
                          subtitle: pickLang(
                            language,
                            "Proximidad y presencia viva",
                            "Proximity & live presence",
                            "Proximidade e presença ao vivo"
                          ),
                          icon: <MapPin className="w-4 h-4" />,
                          active: sortBy === "distance",
                          onSelect: () => {
                            audioEngine.playPulse();
                            setSortBy?.("distance");
                          },
                        },
                        {
                          id: "recent",
                          label: pickLang(
                            language,
                            "Disponibles ya",
                            "Available now",
                            "Disponíveis agora"
                          ),
                          subtitle: pickLang(
                            language,
                            "Prioriza estado abierto",
                            "Prioritizes open status",
                            "Prioriza quem está disponível"
                          ),
                          icon: <Zap className="w-4 h-4" />,
                          active: sortBy === "recent",
                          onSelect: () => {
                            audioEngine.playPulse();
                            setSortBy?.("recent");
                          },
                        },
                        {
                          id: "affinity",
                          label: pickLang(
                            language,
                            "Mayor afinidad",
                            "Highest affinity",
                            "Maior afinidade"
                          ),
                          subtitle: pickLang(
                            language,
                            "Compatibilidad de intereses",
                            "Shared kink compatibility",
                            "Compatibilidade de interesses"
                          ),
                          icon: <Sparkles className="w-4 h-4" />,
                          active: sortBy === "affinity",
                          onSelect: () => {
                            audioEngine.playPulse();
                            setSortBy?.("affinity");
                          },
                        },
                      ],
                    },
                  ]}
                />

                <LiquidMorphTransition
                  morphId="radar-echo-btn"
                  springPreset="droplet"
                >
                  <BrutalistButton
                    type="button"
                    variant={isSignalActive ? "glass-prominent" : "primary"}
                    size="compact"
                    soundEffect="pulse"
                    onClick={() => {
                      audioEngine.playPulse();
                      safeStartViewTransition(() => {
                        router.push("/radar/echo");
                      });
                    }}
                    data-testid="radar-send-echo-btn"
                    className={`relative !px-3 sm:!px-3.5 !py-1 !min-h-[34px] sm:!min-h-[36px] rounded-full text-xs font-sans font-semibold flex items-center gap-1.5 shrink-0 ${VESSEL_TOKENS.touch.hitSlopY}`}
                    aria-label={
                      isSignalActive
                        ? pickLang(
                            language,
                            "Estado publicado, editar",
                            "Live status, edit",
                            "Status publicado, editar"
                          )
                        : pickLang(
                            language,
                            "Publicar estado en el Radar",
                            "Post status on Radar",
                            "Publicar status no Radar"
                          )
                    }
                  >
                    <Zap
                      aria-hidden="true"
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isSignalActive
                          ? "text-white animate-pulse fill-current"
                          : "text-white"
                      }`}
                    />
                    <span className="font-sans font-semibold tabular-nums tracking-[-0.01em] whitespace-nowrap">
                      {isSignalActive
                        ? pickLang(
                            language,
                            `Estado (${remainingMinutes}m)`,
                            `Live (${remainingMinutes}m)`,
                            `Status (${remainingMinutes}m)`
                          )
                        : pickLang(
                            language,
                            "Publicar estado",
                            "Post status",
                            "Publicar status"
                          )}
                    </span>
                  </BrutalistButton>
                </LiquidMorphTransition>
              </>
            )}
          </div>
        )}
      </GlassEffectContainer>
    </header>
  );
};
