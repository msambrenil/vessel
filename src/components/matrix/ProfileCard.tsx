"use client";

import React from "react";
import { VesselProfile, KinkMutualMatch, UserSignal, SupportedLanguage } from "@/types/vessel";
import {
  useRadarMatrix,
  useSettings,
} from "@/context/VesselContext";
import {
  Lock,
  Star,
  Flame,
  MessageCircle,
  Home,
  Car,
  MapPin,
  Sparkles,
  Users,
  ShieldCheck,
  Plane,
  Zap,
} from "lucide-react";
import { ResponsiveImage } from "@/components/ui";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { getRoleDisplayLabel, getRoleActionMeta } from "@/data/roleActionCatalog";
import { FREE_TIER_LIMITS } from "@/lib/business/freeTierLimits";
import {
  getActiveSignalPillLabel,
  getAvailableNowRemainingMinutes,
  isProfileAvailableNow,
  isProfileLiveInTide,
} from "@/lib/presence/availability";
import { TelemetryPill } from "@/components/ui/TelemetryPill";
import { BrutalistButton, TacticalBadge, VESSEL_TOKENS } from "@/components/ui";

export interface ProfileCardProps {
  profile: VesselProfile;
  onSelect: (profile: VesselProfile) => void;
  onOpenChat?: (profileId: string) => void;
  onOpenRendezvous?: (profile: VesselProfile) => void;
  isPriority?: boolean;
  isLockedByGridLimit?: boolean;

  // Granular decoupled props (eliminates context cascades in ProfileGrid)
  isFavorite?: boolean;
  onToggleFavorite?: (profileId: string) => void;
  signalCount?: number;
  onTransmitSignal?: (profileId: string) => void;
  isAttenuated?: boolean;
  dossierRating?: number | null;
  customAlias?: string | null;
  mutualMatches?: readonly KinkMutualMatch[];
  language?: SupportedLanguage;
  t?: TranslationType;
  isUnlimited?: boolean;
  maxFreeRadarDistanceMeters?: number;
  openUnlimitedModal?: () => void;
  activeSignal?: UserSignal | null;
  hasMutualPulse?: boolean;
  hasReceivedPulse?: boolean;
  hasUnreadReceivedPulse?: boolean;
  duoModeEnabled?: boolean;
}

interface PureProfileCardProps extends ProfileCardProps {
  isFavorite: boolean;
  onToggleFavorite: (profileId: string) => void;
  signalCount: number;
  onTransmitSignal: (profileId: string) => void;
  isAttenuated: boolean;
  dossierRating: number | null;
  customAlias: string | null;
  mutualMatches: readonly KinkMutualMatch[];
  language: SupportedLanguage;
  t?: TranslationType;
  isUnlimited: boolean;
  maxFreeRadarDistanceMeters?: number;
  openUnlimitedModal?: () => void;
  activeSignal?: UserSignal | null;
  hasMutualPulse?: boolean;
  hasReceivedPulse?: boolean;
  hasUnreadReceivedPulse?: boolean;
  duoModeEnabled: boolean;
}

const BLUR_PLACEHOLDER_DATA_URL =
  "data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%23201C19'/%3E%3C/svg%3E";

import { isOptimizableImageUrl } from "@/lib/images/imageUtils";
import { pickLang } from "@/lib/i18n/localize";
import { getCachedTranslations } from "@/lib/i18n/loader";
import type { TranslationType } from "@/lib/i18n/types";
import { hasHostingCapability, canTravel } from "@/lib/geo/mobility";
import { formatTripDateRange } from "@/lib/geo/argentinaDestinations";
import { formatCompactCardDistance } from "@/lib/geo/GeospatialEngine";

const PureProfileCardComponent: React.FC<PureProfileCardProps> = ({
  profile,
  onSelect,
  onOpenChat,
  onOpenRendezvous,
  isPriority = false,
  isLockedByGridLimit = false,
  isFavorite,
  onToggleFavorite,
  signalCount,
  onTransmitSignal,
  isAttenuated,
  dossierRating,
  customAlias,
  mutualMatches = [],
  language = "es",
  t: propsT,
  isUnlimited = false,
  maxFreeRadarDistanceMeters = FREE_TIER_LIMITS.maxFreeRadarDistanceMeters,
  openUnlimitedModal,
  activeSignal,
  hasMutualPulse = false,
  hasReceivedPulse = false,
  hasUnreadReceivedPulse: _hasUnreadReceivedPulse = false,
  duoModeEnabled = false,
}) => {
  const t = propsT ?? getCachedTranslations(language);

  const resolvedAvatarUrl = React.useMemo(() => {
    if (!profile.avatarUrl) return "";
    if (profile.avatarUrl.includes("googleusercontent.com") && profile.avatarUrl.includes("=s96-c")) {
      return profile.avatarUrl.replace("=s96-c", "=s400-c");
    }
    if (profile.avatarUrl.includes("images.unsplash.com")) {
      return profile.avatarUrl.replace(/w=(800|1200)/, "w=400");
    }
    return profile.avatarUrl;
  }, [profile.avatarUrl]);

  const [useDirectUrl, setUseDirectUrl] = React.useState(false);
  const [imgError, setImgError] = React.useState(!resolvedAvatarUrl);

  React.useEffect(() => {
    setImgError(!resolvedAvatarUrl);
    setUseDirectUrl(false);
  }, [resolvedAvatarUrl]);

  const handleImageError = React.useCallback(() => {
    if (!useDirectUrl && isOptimizableImageUrl(resolvedAvatarUrl)) {
      setUseDirectUrl(true);
    } else {
      setImgError(true);
    }
  }, [useDirectUrl, resolvedAvatarUrl]);

  const isPaidMember =
    profile.userPlan === "unlimited" ||
    profile.userPlan === "pro" ||
    Boolean(profile.isUnlimited) ||
    Boolean(profile.isCurrentUser && isUnlimited);

  const effectiveDistanceForGate = Math.max(profile.distanceMeters, profile.realDistanceMeters ?? 0);
  const isDistant = !profile.isCurrentUser && effectiveDistanceForGate > maxFreeRadarDistanceMeters;
  const isLockedByDistance = isDistant && !isUnlimited;
  const isQuotaLocked = Boolean(isLockedByGridLimit && !isUnlimited && !profile.isCurrentUser);

  const hasSentTap = signalCount > 0;
  const isMutualTap = Boolean(
    !profile.isCurrentUser &&
      !isQuotaLocked &&
      (hasMutualPulse || (hasReceivedPulse && hasSentTap))
  );
  const isIncomingTapOnly = Boolean(
    !profile.isCurrentUser &&
      !isQuotaLocked &&
      hasReceivedPulse &&
      !isMutualTap
  );

  const roleDisplay = getRoleDisplayLabel(profile.role, language, t);
  const roleAction = getRoleActionMeta(profile.role, language, profile.codename, t);

  // Tríada de Compatibilidad: Ficha Táctica de Hospedaje
  const hostBadge = React.useMemo(() => {
    if (profile.hostCard?.hasPlace) {
      return {
        kind: "home" as const,
        shortLabel: pickLang(language, "Casa", "Hosts", "Local"),
        fullLabel: pickLang(language, "Tiene Lugar", "Has Place", "Tem Local"),
      };
    }

    if (canTravel(profile.mobility) || canTravel(profile.hosting)) {
      return {
        kind: "car" as const,
        shortLabel: pickLang(language, "Se mueve", "Mobile", "Se desloca"),
        fullLabel: pickLang(language, "Tiene transporte", "Has transport", "Tem transporte"),
      };
    }

    if (hasHostingCapability(profile.mobility) || hasHostingCapability(profile.hosting)) {
      return {
        kind: "home" as const,
        shortLabel: pickLang(language, "Casa", "Hosts", "Local"),
        fullLabel: pickLang(language, "Tiene Lugar", "Has Place", "Tem Local"),
      };
    }

    return {
      kind: "pin" as const,
      shortLabel: pickLang(language, "Busca lugar", "Needs place", "Sem local"),
      fullLabel: pickLang(language, "Busca Lugar", "Needs Place", "Procura local"),
    };
  }, [profile.hostCard, profile.mobility, profile.hosting, language]);

  // Disponibilidad unificada (Listo YA + Señal Activa)
  const isAvailableNow = isProfileAvailableNow(profile, activeSignal);
  const isLiveInTide = isProfileLiveInTide(profile, activeSignal);
  const readinessMinutes = React.useMemo(
    () => getAvailableNowRemainingMinutes(profile, activeSignal),
    [profile, activeSignal]
  );

  const handleCardClick = () => {
    if (isQuotaLocked) {
      audioEngine.playSubBass(60);
      openUnlimitedModal?.();
      return;
    }
    onSelect(profile);
  };

  const distanceLabel = formatCompactCardDistance(profile, language);

  const pillStatusMode: "default" | "ready" | "live" =
    !profile.isCurrentUser && !isQuotaLocked && isAvailableNow
      ? "ready"
      : !profile.isCurrentUser && !isQuotaLocked && activeSignal?.isActive
      ? "live"
      : "default";

  const pillStatusLabel =
    pillStatusMode === "ready"
      ? pickLang(language, "Listo", "Ready", "Pronto")
      : pillStatusMode === "live"
      ? getActiveSignalPillLabel(activeSignal?.timeframe, language)
      : undefined;

  const pillTitle = React.useMemo(() => {
    const parts: string[] = [];
    if (pillStatusMode === "ready") {
      parts.push(
        readinessMinutes
          ? pickLang(
              language,
              `Listo ahora (${readinessMinutes} min)`,
              `Ready now (${readinessMinutes} min)`,
              `Pronto agora (${readinessMinutes} min)`
            )
          : pickLang(language, "Listo ahora", "Ready now", "Pronto agora")
      );
    } else if (pillStatusMode === "live") {
      parts.push(getActiveSignalPillLabel(activeSignal?.timeframe, language));
    }
    parts.push(distanceLabel);
    if (isLockedByDistance) {
      parts.push(t.card?.remoteSignal || pickLang(language, "Señal Remota", "Remote Signal", "Sinal Remoto"));
    }
    return parts.join(" · ");
  }, [pillStatusMode, readinessMinutes, language, activeSignal?.timeframe, distanceLabel, isLockedByDistance, t.card?.remoteSignal]);

  return (
    <article
      data-testid={`profile-card-${profile.id}`}
      data-cinema-surface="true"
      onClick={handleCardClick}
      className={`@container group relative aspect-[4/5] bg-obsidian-surface rounded-[20px] overflow-hidden cursor-pointer select-none outline-none border-0 transition-all duration-300 transform active:scale-[0.985] shadow-card-elevation hover:shadow-xl [&:has(button[data-card-primary="true"]:focus-visible)]:ring-2 [&:has(button[data-card-primary="true"]:focus-visible)]:ring-electricViolet ${
        isIncomingTapOnly
          ? "ring-2 ring-[#FF6F59] vessel-tap-card-glow"
          : isPaidMember
          ? "shadow-card-elevation"
          : profile.isCurrentUser
          ? "ring-2 ring-electricViolet/60 shadow-card-elevation"
          : isLiveInTide
          ? "shadow-violet-soft"
          : isQuotaLocked
          ? "opacity-90"
          : isAttenuated
          ? "opacity-80 hover:opacity-100"
          : ""
      }`}
    >
      {/* Botón Base de Apertura de Dossier */}
      <BrutalistButton
        type="button"
        variant="ghost"
        data-card-primary="true"
        tabIndex={0}
        onClick={(e) => {
          e.stopPropagation();
          handleCardClick();
        }}
        aria-label={`${pickLang(language, "Ver perfil de", "View profile of", "Ver perfil de")} ${profile.codename}, ${roleDisplay}${profile.showAge ? `, ${profile.age}` : ""}`}
        className="absolute inset-0 z-10 w-full h-full min-h-0 rounded-[20px] bg-transparent hover:bg-transparent active:scale-100 p-0 border-0 focus-visible:outline-none focus-visible:ring-0"
      />

      {/* Aura ambiental cálida para Listo Ya / Marea Activa */}
      {isLiveInTide && (
        <div
          data-testid="nightlife-card-aura"
          className="absolute inset-0 bg-gradient-to-t from-electricViolet/18 via-transparent to-amber-500/10 pointer-events-none z-10"
          aria-hidden="true"
        />
      )}

      {/* Aura coral respirante en el borde superior cuando te tiraron un toque */}
      {isIncomingTapOnly && (
        <div
          data-testid={`incoming-tap-aura-${profile.id}`}
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none z-10 rounded-[20px] bg-[radial-gradient(125%_48%_at_50%_0%,rgba(255,111,89,0.36)_0%,transparent_66%)] vessel-tap-aura-breathe"
        />
      )}

      {/* Foto de Perfil Full Bleed con Fallback Seguro */}
      {!imgError && resolvedAvatarUrl ? (
        <div className="absolute inset-0 w-full h-full overflow-hidden">
          <ResponsiveImage
            src={resolvedAvatarUrl}
            alt={profile.codename}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            unoptimized={useDirectUrl || !isOptimizableImageUrl(resolvedAvatarUrl)}
            placeholder="blur"
            blurDataURL={BLUR_PLACEHOLDER_DATA_URL}
            referrerPolicy="no-referrer"
            crossOrigin="anonymous"
            onError={handleImageError}
            className={`w-full h-full object-cover transition-transform duration-500 ${
              profile.isFogMode
                ? "filter blur-[6px] scale-105"
                : isQuotaLocked
                ? "filter blur-[4px] brightness-75 scale-105"
                : isLockedByDistance
                ? "filter blur-[8px] contrast-90 brightness-90 scale-105"
                : "group-hover:scale-105"
            } ${isAttenuated ? "grayscale-[25%]" : ""}`}
            priority={isPriority}
          />
          {/* Velo sutil para señales remotas fuera de rango */}
          {isLockedByDistance && !isQuotaLocked && (
            <div
              className="absolute inset-0 bg-[#161311]/25 pointer-events-none"
              aria-hidden="true"
            />
          )}
          {/* Velo editorial para perfiles fuera de la cuota gratuita */}
          {isQuotaLocked && (
            <div
              data-testid="quota-locked-overlay"
              className="absolute inset-0 bg-[#161311]/55 pointer-events-none flex flex-col items-center justify-center p-2 text-center z-10"
              aria-hidden="true"
            >
              <div className="w-8 h-8 rounded-full bg-[#14110F]/86 ring-1 ring-inset ring-white/15 flex items-center justify-center text-[#F79480] shadow-sm mb-1.5">
                <Lock className="w-4 h-4" />
              </div>
              <TacticalBadge cinema variant="neutral" size="sm">
                {pickLang(language, "Unlimited", "Unlimited", "Unlimited")}
              </TacticalBadge>
            </div>
          )}
        </div>
      ) : (
        <div className="absolute inset-0 w-full h-full bg-gradient-to-b from-[#2C2520] via-[#211C18] to-[#171311] flex flex-col items-center justify-center relative overflow-hidden select-none border-0">
          <div className="relative z-10 flex flex-col items-center justify-center p-4 text-center">
            <div className="w-14 h-14 rounded-2xl bg-[#EC6B56]/18 border-0 flex items-center justify-center mb-2">
              <span className="text-xl font-sans font-bold tracking-tight text-[#F79480]">
                {(profile.codename || "V").slice(0, 2).toUpperCase()}
              </span>
            </div>
            <TacticalBadge cinema variant="neutral" size="xs">
              {profile.verification?.hasFacialPrivacy
                ? pickLang(language, "Privacidad facial", "Facial privacy", "Privacidade facial")
                : pickLang(language, "Modo discreto", "Discreet mode", "Modo discreto")}
            </TacticalBadge>
          </div>
        </div>
      )}

      {/* Scrim superior sutil: garantiza contraste AAA sobre fotos muy claras/blancas */}
      <div
        className="absolute top-0 inset-x-0 h-20 bg-gradient-to-b from-[#161311]/72 via-[#161311]/32 to-transparent pointer-events-none z-10"
        aria-hidden="true"
      />

      {/* Scrim inferior dedicado: lectura impecable incluso sobre fondos blancos */}
      <div
        className="absolute bottom-0 inset-x-0 h-[58%] bg-gradient-to-t from-[#161311]/96 via-[#161311]/74 via-55% to-transparent pointer-events-none z-10"
        aria-hidden="true"
      />

      {/* =========================================================
          CABECERA EDITORIAL DE LA TARJETA (Despejada y legible)
          ========================================================= */}
      <div className="absolute top-2 inset-x-2 z-20 flex items-start justify-between gap-1 pointer-events-none">
        {/* Esquina Superior Izquierda: Favorito o Badge VOS */}
        <div className="flex items-center gap-1.5 min-w-0 flex-wrap pointer-events-auto">
          {profile.isCurrentUser ? (
            <TacticalBadge
              cinema
              variant="danger"
              size="xs"
              pulse
              icon={<Star className="w-2.5 h-2.5 fill-current" />}
              className="px-2 py-0.5 font-semibold whitespace-nowrap bg-electricViolet text-white"
            >
              <span className="text-[10px] font-bold font-sans">
                {pickLang(language, "Vos", "You", "Você")}
              </span>
            </TacticalBadge>
          ) : isQuotaLocked ? (
            <div data-testid="quota-locked-badge">
              <TacticalBadge
                cinema
                variant="purple"
                size="xs"
                icon={<Lock className="w-2.5 h-2.5 text-[#FF9E8C]" />}
                className="px-2 py-0.5"
              >
                <span className="text-[10px] font-sans">
                  {t.card?.gridLimitLockedBadge ||
                    pickLang(language, "Solo Unlimited", "Unlimited Only", "Só Unlimited")}
                </span>
              </TacticalBadge>
            </div>
          ) : (
            <BrutalistButton
              type="button"
              data-testid={`profile-favorite-toggle-${profile.id}`}
              variant="ghost"
              size="compact-icon"
              soundEffect="none"
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite(profile.id);
              }}
              aria-pressed={isFavorite}
              aria-label={isFavorite ? (t.card?.favoriteActive || "Quitar de favoritos") : (t.card?.favoriteBtn || "Marcar favorito")}
              className={`relative w-8 h-8 min-w-0 min-h-0 p-0 rounded-full transition-all duration-200 flex items-center justify-center after:absolute after:-inset-2 after:content-[''] border-0 shadow-sm ${
                isFavorite
                  ? "bg-[#2A2018]/92 text-[#F3B56B] ring-1 ring-inset ring-[#F3B56B]/45 hover:bg-[#2A2018]"
                  : "bg-[#14110F]/84 hover:bg-[#14110F]/95 text-[#F5F0EA] hover:text-[#F3B56B] ring-1 ring-inset ring-white/18"
              }`}
            >
              <span
                className={`flex items-center justify-center w-full h-full transition-transform duration-200 ease-out active:scale-125 ${
                  isFavorite ? "scale-110" : "scale-100 group-hover:scale-105"
                }`}
              >
                <Star
                  className={`w-3.5 h-3.5 transition-colors ${
                    isFavorite
                      ? "fill-[#F3B56B] text-[#F3B56B] stroke-[2]"
                      : "stroke-[2] text-[#F5F0EA] group-hover:text-[#F3B56B]"
                  }`}
                />
              </span>
            </BrutalistButton>
          )}

          {/* Estado de Toque recibido / Onda mutua (compacto Cinema, foto >80% libre) */}
          {isMutualTap ? (
            <TacticalBadge
              cinema
              variant="emerald"
              size="xs"
              data-testid={`tap-status-badge-${profile.id}`}
              icon={<Zap className="w-2.5 h-2.5 fill-current" />}
              title={pickLang(language, "Onda mutua", "Mutual vibe", "Clima mútuo")}
              className="px-2 py-0.5 vessel-tap-pop"
            >
              {pickLang(language, "Onda mutua", "Mutual vibe", "Clima mútuo")}
            </TacticalBadge>
          ) : isIncomingTapOnly ? (
            <TacticalBadge
              cinema
              variant="violet"
              size="xs"
              data-testid={`tap-status-badge-${profile.id}`}
              icon={<Flame className="w-3 h-3 fill-current text-white vessel-tap-flame" />}
              title={pickLang(language, "Te tocó", "Tapped you", "Te tocou")}
              className="px-2.5 py-0.5 !bg-gradient-to-r !from-[#E05A47] !via-[#F46B57] !to-[#FF8B6B] !text-white !ring-1 !ring-inset !ring-white/40 font-bold shadow-[0_6px_20px_-2px_rgba(236,107,86,0.85)] vessel-tap-ripple-strong"
            >
              {pickLang(language, "Te tocó", "Tapped you", "Te tocou")}
            </TacticalBadge>
          ) : null}

          {/* Badge de afinidad mutua cuando corresponde */}
          {!profile.isCurrentUser && !isQuotaLocked && mutualMatches.length > 0 ? (
            <TacticalBadge
              cinema
              variant="violet"
              size="xs"
              data-testid={`mutual-affinity-badge-${profile.id}`}
              icon={<Sparkles className="w-2.5 h-2.5" />}
              title={pickLang(
                language,
                `${mutualMatches.length} morbos en común`,
                `${mutualMatches.length} mutual kinks`,
                `${mutualMatches.length} fetiches em comum`
              )}
              className="px-2 py-0.5"
            >
              {mutualMatches.length}
            </TacticalBadge>
          ) : null}

          {!isQuotaLocked && profile.travelPlan?.cityName && (
            <TacticalBadge
              cinema
              variant="amber"
              size="xs"
              data-testid={`profile-travel-plan-badge-${profile.id}`}
              icon={<Plane className="w-2.5 h-2.5 shrink-0" />}
              title={`${pickLang(language, "Viaja a", "Traveling to", "Viaja para")} ${profile.travelPlan.cityName}`}
              className="px-2 py-0.5 max-w-[116px]"
            >
              <span className="truncate">
                {formatTripDateRange(
                  profile.travelPlan.arrivalDate,
                  profile.travelPlan.departureDate,
                  language
                )
                  ? `${pickLang(language, "Viaja", "Trip", "Viaja")} · ${formatTripDateRange(
                      profile.travelPlan.arrivalDate,
                      profile.travelPlan.departureDate,
                      language
                    )}`
                  : `${pickLang(language, "Viaja", "Trip", "Viaja")} · ${profile.travelPlan.cityName}`}
              </span>
            </TacticalBadge>
          )}
        </div>

        {/* Esquina Superior Derecha: Píldora Unificada (Disponibilidad + Distancia & Estado) */}
        <div className="flex items-center gap-1 flex-shrink-0 pointer-events-auto">
          <TelemetryPill
            bodyState={profile.bodyState}
            statusMode={pillStatusMode}
            statusLabel={pillStatusLabel}
            distanceLabel={distanceLabel}
            isRemote={isLockedByDistance}
            noBlur
            title={pillTitle}
            ariaLabel={pillTitle}
          />
        </div>
      </div>

      {/* =========================================================
          PIE DE FOTO EDITORIAL: 2 LÍNEAS LIMPIAS (>80% FOTO VISIBLE)
          ========================================================= */}
      <div className="absolute bottom-0 inset-x-0 w-full z-20 pointer-events-none">
        <div
          onClick={(e) => {
            e.stopPropagation();
            if (isQuotaLocked) {
              handleCardClick();
            }
          }}
          className="w-full rounded-b-[20px] pt-10 pb-3 px-3 border-0 pointer-events-auto transition-all duration-300 space-y-1"
        >
          {/* Badge de Doble Avatar para Modo Dúo (solo si duoModeEnabled está activo) */}
          {duoModeEnabled && profile.isDuo && profile.duoInfo?.partnerAvatarUrl && (
            <div
              data-testid={`duo-avatars-${profile.id}`}
              className="flex items-center gap-1.5"
              title={profile.duoInfo?.jointTitle || `Modo Dúo: ${profile.codename} & ${profile.duoInfo.partnerCodename}`}
            >
              <div className="flex items-center -space-x-1.5 flex-shrink-0">
                <div className="w-4.5 h-4.5 sm:w-5 sm:h-5 rounded-full ring-1 ring-electricViolet/70 border-0 overflow-hidden shadow-sm bg-[#161311]">
                  <img
                    src={resolvedAvatarUrl || profile.avatarUrl}
                    alt={profile.codename}
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="w-4.5 h-4.5 sm:w-5 sm:h-5 rounded-full ring-1 ring-white/40 border-0 overflow-hidden shadow-sm bg-[#161311]">
                  <img
                    src={profile.duoInfo.partnerAvatarUrl}
                    alt={profile.duoInfo.partnerCodename || "Pareja"}
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
              <span className="text-[10px] font-sans font-semibold text-[#F79480] tracking-tight truncate drop-shadow">
                {profile.duoInfo?.jointTitle || `${profile.codename} & ${profile.duoInfo.partnerCodename}`}
              </span>
            </div>
          )}

          {/* Línea 1: Identidad Full-Width (Cero aplastamiento en 2 cols) */}
          <div className="flex items-center gap-1.5 min-w-0">
            <h3
              title={
                customAlias?.trim()
                  ? `${customAlias.trim()} (${profile.codename})`
                  : profile.codename
              }
              className="text-[13px] sm:text-sm font-bold tracking-[-0.015em] min-w-0 flex items-baseline gap-1 m-0 p-0 font-sans drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)]"
            >
              {customAlias?.trim() ? (
                <>
                  <span className="text-[#F79480] truncate">{customAlias.trim()}</span>
                  <span className="text-[10.5px] font-medium text-white/75 truncate shrink">
                    ({profile.codename})
                  </span>
                </>
              ) : (
                <span className="text-white truncate">{profile.codename}</span>
              )}
            </h3>
            {profile.showAge && (
              <span className="text-xs text-[#F5F0EA]/90 font-semibold flex-shrink-0 font-sans tabular-nums drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
                {profile.age}
              </span>
            )}
            {profile.verification?.isVerified && (
              <ShieldCheck
                aria-label={pickLang(language, "Perfil verificado", "Verified profile", "Perfil verificado")}
                className="w-3.5 h-3.5 text-[#74DBA9] shrink-0 drop-shadow"
              />
            )}
            {duoModeEnabled && profile.isDuo && (
              <TacticalBadge
                cinema
                variant="violet"
                size="xs"
                icon={<Users className="w-2.5 h-2.5" aria-hidden="true" />}
                title={
                  profile.duoInfo?.jointTitle ||
                  pickLang(
                    language,
                    `Modo Dúo con @${profile.duoInfo?.partnerCodename || "pareja"}`,
                    `Duo Mode with @${profile.duoInfo?.partnerCodename || "partner"}`,
                    `Modo Dupla com @${profile.duoInfo?.partnerCodename || "parceiro"}`
                  )
                }
                className="px-1.5 py-0"
              >
                Dúo
              </TacticalBadge>
            )}
          </div>

          {/* Línea 2: Logística (Izquierda) + Acciones Circulares Sin Solapamiento (Derecha) */}
          <div className="flex items-center justify-between gap-2 w-full">
            <div className="flex items-center gap-1 min-w-0 text-[11px] text-white/95 font-medium font-sans tracking-[-0.01em] drop-shadow-[0_1px_4px_rgba(0,0,0,0.92)]">
              <span className="truncate">{roleDisplay}</span>
              <span aria-hidden="true" className="opacity-70 shrink-0">·</span>
              <span
                data-testid={`host-badge-${profile.id}`}
                title={hostBadge.fullLabel}
                aria-label={hostBadge.fullLabel}
                className="inline-flex items-center gap-1 text-[10.5px] font-sans font-medium text-white/95 shrink-0"
              >
                {hostBadge.kind === "home" ? (
                  <Home className="w-2.5 h-2.5 text-[#F3B56B] shrink-0" aria-hidden="true" />
                ) : hostBadge.kind === "car" ? (
                  <Car className="w-2.5 h-2.5 text-[#FF9E8C] shrink-0" aria-hidden="true" />
                ) : (
                  <MapPin className="w-2.5 h-2.5 text-[#E8E1D9] shrink-0" aria-hidden="true" />
                )}
                <span>{hostBadge.shortLabel}</span>
              </span>
            </div>

            {/* 2 Botones Circulares con gap-2.5 (10px) — Ocultos si la card está bloqueada por cuota */}
            {!isQuotaLocked && (
              <div className="flex items-center gap-2 shrink-0">
                <BrutalistButton
                  type="button"
                  variant="ghost"
                  size="compact-icon"
                  data-testid={`quick-toque-btn-${profile.id}`}
                  disabled={profile.isCurrentUser}
                  aria-pressed={hasSentTap}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (profile.isCurrentUser) return;
                    if (isQuotaLocked) {
                      audioEngine.playSubBass(60);
                      openUnlimitedModal?.();
                      return;
                    }
                    audioEngine.playSubBass(65, 0.15);
                    onTransmitSignal(profile.id);
                  }}
                  title={
                    hasSentTap
                      ? pickLang(language, "Toque enviado (tocá para quitar)", "Tap sent (tap to remove)", "Toque enviado (toque para remover)")
                      : isIncomingTapOnly
                      ? pickLang(language, "Devolver toque", "Tap back", "Retribuir toque")
                      : pickLang(language, "Tirar toque directo", "Send quick tap", "Mandar toque rápido")
                  }
                  aria-label={
                    isIncomingTapOnly
                      ? pickLang(
                          language,
                          `Devolver toque a ${profile.codename}`,
                          `Tap back ${profile.codename}`,
                          `Retribuir toque para ${profile.codename}`
                        )
                      : pickLang(
                          language,
                          `Tirar toque a ${profile.codename}`,
                          `Send tap to ${profile.codename}`,
                          `Mandar toque para ${profile.codename}`
                        )
                  }
                  className={`relative w-8 h-8 min-w-0 min-h-0 p-0 rounded-full border-0 flex items-center justify-center transition-all shadow-md ${VESSEL_TOKENS.touch.hitSlop} ${
                    hasSentTap
                      ? "bg-electricViolet hover:bg-electricViolet-glow text-white vessel-tap-pop"
                      : isIncomingTapOnly
                      ? "bg-gradient-to-br from-[#FF7A63] to-[#D94A38] hover:from-[#FF8B75] hover:to-[#E05A47] text-white ring-2 ring-inset ring-white/60 shadow-[0_0_20px_rgba(255,111,89,0.85)] vessel-tap-ping-btn"
                      : "bg-[#14110F]/86 hover:bg-[#241F1C] text-[#FF8D7A] ring-1 ring-inset ring-white/20"
                  }`}
                >
                  <Flame
                    aria-hidden="true"
                    className={`transition-transform duration-200 ${
                      hasSentTap
                        ? "w-3.5 h-3.5 scale-105 fill-current text-white"
                        : isIncomingTapOnly
                        ? "w-4 h-4 fill-current text-white vessel-tap-flame"
                        : "w-3.5 h-3.5 text-[#FF8D7A]"
                    }`}
                  />
                </BrutalistButton>

                <BrutalistButton
                  type="button"
                  variant="primary"
                  size="compact-icon"
                  data-testid={`quick-chat-btn-${profile.id}`}
                  disabled={profile.isCurrentUser}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (profile.isCurrentUser) return;
                    if (isQuotaLocked || (isLockedByDistance && !isUnlimited && !isMutualTap)) {
                      audioEngine.playSubBass(60);
                      openUnlimitedModal?.();
                      return;
                    }
                    audioEngine.playPulse();
                    if (onOpenChat) {
                      onOpenChat(profile.id);
                    } else {
                      onSelect(profile);
                    }
                  }}
                  title={
                    isMutualTap
                      ? pickLang(language, "¡Onda mutua! Abrir chat", "Mutual vibe! Open chat", "Clima mútuo! Abrir chat")
                      : pickLang(language, "Abrir chat directo", "Open direct chat", "Abrir chat direto")
                  }
                  aria-label={pickLang(
                    language,
                    `Abrir chat con ${profile.codename}`,
                    `Open chat with ${profile.codename}`,
                    `Abrir chat com ${profile.codename}`
                  )}
                  className={`relative w-8 h-8 min-w-0 min-h-0 p-0 rounded-full border-0 flex items-center justify-center shadow-md ${VESSEL_TOKENS.touch.hitSlop} ${
                    isMutualTap
                      ? "bg-emerald-500 hover:bg-emerald-400 text-[#120F0E] ring-1 ring-inset ring-white/25"
                      : "bg-[#FAF7F2] hover:bg-white text-[#181512]"
                  }`}
                >
                  <MessageCircle aria-hidden="true" className="w-3.5 h-3.5 text-[#181512]" />
                </BrutalistButton>
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};

const PureProfileCard = React.memo(PureProfileCardComponent, (prevProps, nextProps) => {
  if (
    prevProps.profile === nextProps.profile &&
    prevProps.isFavorite === nextProps.isFavorite &&
    prevProps.signalCount === nextProps.signalCount &&
    prevProps.isAttenuated === nextProps.isAttenuated &&
    prevProps.isLockedByGridLimit === nextProps.isLockedByGridLimit &&
    prevProps.dossierRating === nextProps.dossierRating &&
    prevProps.customAlias === nextProps.customAlias &&
    prevProps.isPriority === nextProps.isPriority &&
    prevProps.language === nextProps.language &&
    prevProps.t === nextProps.t &&
    prevProps.isUnlimited === nextProps.isUnlimited &&
    prevProps.maxFreeRadarDistanceMeters === nextProps.maxFreeRadarDistanceMeters &&
    prevProps.onSelect === nextProps.onSelect &&
    prevProps.onOpenChat === nextProps.onOpenChat &&
    prevProps.onOpenRendezvous === nextProps.onOpenRendezvous &&
    prevProps.activeSignal?.id === nextProps.activeSignal?.id &&
    prevProps.activeSignal?.isActive === nextProps.activeSignal?.isActive &&
    prevProps.activeSignal?.timeframe === nextProps.activeSignal?.timeframe &&
    prevProps.hasMutualPulse === nextProps.hasMutualPulse &&
    prevProps.hasReceivedPulse === nextProps.hasReceivedPulse &&
    prevProps.hasUnreadReceivedPulse === nextProps.hasUnreadReceivedPulse &&
    prevProps.duoModeEnabled === nextProps.duoModeEnabled &&
    (prevProps.mutualMatches?.length ?? 0) === (nextProps.mutualMatches?.length ?? 0)
  ) {
    return true;
  }
  return false;
});

const ConnectedProfileCardComponent: React.FC<ProfileCardProps> = (props) => {
  const radar = useRadarMatrix();
  const settings = useSettings();
  const isFavorite = props.isFavorite ?? (radar.isFavoriteProfile ? radar.isFavoriteProfile(props.profile.id) : (radar.favoriteProfileIds?.includes(props.profile.id) ?? false));
  const onToggleFavorite = props.onToggleFavorite ?? radar.toggleFavoriteProfile ?? (() => {});
  const signalCount = props.signalCount ?? (radar.transmissions?.[props.profile.id] || 0);
  const onTransmitSignal = props.onTransmitSignal ?? radar.transmitSignal ?? (() => {});
  const isAttenuated = props.isAttenuated ?? (radar.boundaries?.[props.profile.id]?.radarVisibility === "attenuated");
  const dossier = radar.profileDossiers?.[props.profile.id];
  const customAlias = props.customAlias !== undefined
    ? props.customAlias
    : (dossier?.customAlias || null);
  const dossierRating = props.dossierRating !== undefined
    ? props.dossierRating
    : (dossier?.rating || null);
  const mutualMatches = props.mutualMatches ?? (radar.getMutualKinkMatches ? radar.getMutualKinkMatches(props.profile.kinkMatrix) : []);
  const hasMutualPulse = props.hasMutualPulse ?? (radar.hasMutualPulse ? radar.hasMutualPulse(props.profile.id) : false);
  const matchingPulse = React.useMemo(() => {
    const pulses = radar.receivedPulses || [];
    const codenameLower = props.profile.codename?.toLowerCase();
    return pulses.find(
      (p) =>
        p.fromProfileId === props.profile.id ||
        (codenameLower && p.fromCodename?.toLowerCase() === codenameLower)
    );
  }, [radar.receivedPulses, props.profile.id, props.profile.codename]);
  const hasReceivedPulse = props.hasReceivedPulse ?? Boolean(matchingPulse);
  const hasUnreadReceivedPulse =
    props.hasUnreadReceivedPulse ?? Boolean(matchingPulse && !matchingPulse.isRead);
  const language = props.language ?? settings.language;
  const resolvedT = props.t ?? settings.t;
  const isUnlimited = props.isUnlimited ?? settings.isUnlimited;
  const maxFreeRadarDistanceMeters =
    props.maxFreeRadarDistanceMeters ?? settings.quotaSettings?.maxFreeRadarDistanceMeters;
  const openUnlimitedModal = props.openUnlimitedModal ?? settings.openUnlimitedModal;
  const duoModeEnabled = props.duoModeEnabled ?? Boolean(settings.featureFlags?.duoModeEnabled);

  return (
    <PureProfileCard
      {...props}
      isFavorite={isFavorite}
      onToggleFavorite={onToggleFavorite}
      signalCount={signalCount}
      onTransmitSignal={onTransmitSignal}
      isAttenuated={isAttenuated}
      dossierRating={dossierRating}
      customAlias={customAlias}
      mutualMatches={mutualMatches}
      hasMutualPulse={hasMutualPulse}
      hasReceivedPulse={hasReceivedPulse}
      hasUnreadReceivedPulse={hasUnreadReceivedPulse}
      language={language}
      t={resolvedT}
      isUnlimited={isUnlimited}
      maxFreeRadarDistanceMeters={maxFreeRadarDistanceMeters}
      openUnlimitedModal={openUnlimitedModal}
      duoModeEnabled={duoModeEnabled}
    />
  );
};

const STATIC_NOOP = () => {};
const STATIC_EMPTY_MATCHES: readonly KinkMutualMatch[] = Object.freeze([]);

const ConnectedProfileCard = React.memo(ConnectedProfileCardComponent);

export const ProfileCard: React.FC<ProfileCardProps> = React.memo((props) => {
  if (
    props.onToggleFavorite !== undefined &&
    props.isFavorite !== undefined &&
    props.language !== undefined &&
    props.isUnlimited !== undefined
  ) {
    return (
      <PureProfileCard
        {...props}
        isFavorite={props.isFavorite}
        onToggleFavorite={props.onToggleFavorite}
        signalCount={props.signalCount ?? 0}
        onTransmitSignal={props.onTransmitSignal ?? STATIC_NOOP}
        isAttenuated={props.isAttenuated ?? false}
        dossierRating={props.dossierRating ?? null}
        customAlias={props.customAlias ?? null}
        mutualMatches={props.mutualMatches ?? STATIC_EMPTY_MATCHES}
        hasMutualPulse={Boolean(props.hasMutualPulse)}
        hasReceivedPulse={Boolean(props.hasReceivedPulse)}
        hasUnreadReceivedPulse={Boolean(props.hasUnreadReceivedPulse)}
        language={props.language}
        isUnlimited={props.isUnlimited}
        openUnlimitedModal={props.openUnlimitedModal}
        duoModeEnabled={Boolean(props.duoModeEnabled)}
      />
    );
  }
  return <ConnectedProfileCard {...props} />;
});
