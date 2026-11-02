"use client";

import React from "react";
import { VesselProfile, KinkMutualMatch, UserSignal } from "@/types/vessel";
import {
  useRadarMatrix,
  useSettings,
} from "@/context/VesselContext";
import { Lock, Star, Zap, Flame, MessageCircle, Home, Car, MapPin, Sparkles, AlertTriangle, Users } from "lucide-react";
import Image from "next/image";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { getRoleDisplayLabel, getRoleActionMeta } from "@/data/roleActionCatalog";
import { DOSSIER_VERDICT_CONFIG } from "@/data/dossierCatalog";
import { FREE_TIER_LIMITS } from "@/lib/business/freeTierLimits";
import { TelemetryPill } from "@/components/ui/TelemetryPill";
import { BrutalistButton, TacticalBadge, TacticalBadgeVariant, VESSEL_TOKENS } from "@/components/ui";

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
  language?: "es" | "en";
  isUnlimited?: boolean;
  openUnlimitedModal?: () => void;
  activeSignal?: UserSignal | null;
  hasMutualPulse?: boolean;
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
  language: "es" | "en";
  isUnlimited: boolean;
  openUnlimitedModal?: () => void;
  activeSignal?: UserSignal | null;
  hasMutualPulse?: boolean;
}

const BLUR_PLACEHOLDER_DATA_URL =
  "data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%23121212'/%3E%3C/svg%3E";

import { isOptimizableImageUrl } from "@/lib/images/imageUtils";
import { TRANSLATIONS } from "@/lib/i18n/translations";
import { hasHostingCapability, canTravel } from "@/lib/geo/mobility";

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
  isUnlimited = false,
  openUnlimitedModal,
  activeSignal,
  hasMutualPulse = false,
}) => {
  const t = TRANSLATIONS[language] || TRANSLATIONS.es;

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
  const [showHostLegend, setShowHostLegend] = React.useState(false);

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

  React.useEffect(() => {
    if (showHostLegend) {
      const timer = setTimeout(() => setShowHostLegend(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [showHostLegend]);

  const isPaidMember =
    profile.userPlan === "unlimited" ||
    profile.userPlan === "pro" ||
    Boolean(profile.isUnlimited) ||
    Boolean(profile.isCurrentUser && isUnlimited);

  const isDistant = !profile.isCurrentUser && profile.distanceMeters > FREE_TIER_LIMITS.maxFreeRadarDistanceMeters;
  const isLockedByDistance = isDistant && !isUnlimited;
  const isQuotaLocked = Boolean(isLockedByGridLimit && !isUnlimited && !profile.isCurrentUser);

  const roleDisplay = getRoleDisplayLabel(profile.role, language);
  const verdictMeta = dossierRating ? DOSSIER_VERDICT_CONFIG[dossierRating] : null;
  const roleAction = getRoleActionMeta(profile.role, language, profile.codename);

  // Tríada de Compatibilidad: Ficha Táctica de Hospedaje
  const hostBadge = React.useMemo(() => {
    if (profile.hostCard?.hasPlace) {
      return {
        kind: "home" as const,
        isCar: false,
        icon: "🏠",
        label: "",
        fullLabel: language === "es" ? "Tiene Lugar" : "Has Place",
        shower: Boolean(profile.hostCard.amenities?.showerReady),
      };
    }

    if (canTravel(profile.mobility) || canTravel(profile.hosting)) {
      return {
        kind: "car" as const,
        isCar: true,
        icon: "🚗",
        label: "",
        fullLabel: language === "es" ? "Tiene transporte" : "Has transport",
        shower: false,
      };
    }

    if (hasHostingCapability(profile.mobility) || hasHostingCapability(profile.hosting)) {
      return {
        kind: "home" as const,
        isCar: false,
        icon: "🏠",
        label: "",
        fullLabel: language === "es" ? "Tiene Lugar" : "Has Place",
        shower: false,
      };
    }

    return {
      kind: "pin" as const,
      isCar: false,
      icon: "📍",
      label: "",
      fullLabel: language === "es" ? "Busca Lugar" : "Needs Place",
      shower: false,
    };
  }, [profile.hostCard, profile.mobility, profile.hosting, language]);

  // Contador de Disponibilidad Inmediata (Listo YA)
  const readinessMinutes = React.useMemo(() => {
    if (!profile.onTheClock?.isActive) return null;
    if (profile.onTheClock.expiresAt) {
      const diff = Math.max(0, Math.floor((new Date(profile.onTheClock.expiresAt).getTime() - Date.now()) / (1000 * 60)));
      return diff > 0 ? diff : 60;
    }
    return 60;
  }, [profile.onTheClock]);

  const handleCardClick = () => {
    if (isQuotaLocked) {
      audioEngine.playSubBass(60);
      openUnlimitedModal?.();
      return;
    }
    onSelect(profile);
  };

  const distanceLabel =
    profile.discretizedDistance?.displayLabel ||
    (profile.distanceMeters < 1000
      ? `${profile.distanceMeters}m`
      : `${(profile.distanceMeters / 1000).toFixed(1)}km`);

  return (
    <article
      data-testid={`profile-card-${profile.id}`}
      data-cinema-surface="true"
      onClick={handleCardClick}
      className={`group relative aspect-[4/5] bg-obsidian-surface rounded-[20px] overflow-hidden cursor-pointer select-none outline-none border-0 transition-all duration-300 transform active:scale-[0.985] shadow-[0_12px_32px_rgba(0,0,0,0.85)] hover:shadow-[0_16px_40px_rgba(0,0,0,0.95)] ${
        isPaidMember
          ? "shadow-[0_12px_32px_rgba(0,0,0,0.85)]"
          : profile.isCurrentUser
          ? "shadow-[0_12px_32px_rgba(0,0,0,0.85)]"
          : (profile.onTheClock?.isActive || (activeSignal && activeSignal.isActive))
          ? "shadow-violet-soft"
          : isQuotaLocked
          ? "opacity-90"
          : isAttenuated
          ? "opacity-80 hover:opacity-100"
          : ""
      }`}
    >
      {/* Botón Base de Apertura de Dossier (Accesible y sin offsets de anillo parásitos) */}
      <button
        type="button"
        tabIndex={0}
        onClick={(e) => {
          e.stopPropagation();
          handleCardClick();
        }}
        aria-label={`${language === "es" ? "Ver perfil de" : "View profile of"} ${profile.codename}, ${roleDisplay}${profile.showAge ? `, ${profile.age}` : ""}`}
        className="absolute inset-0 z-10 w-full h-full cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-white/30 rounded-[20px] bg-transparent p-0 border-0"
      />

      {/* Aura ambiental reactiva para Listo Ya / Marea Activa (Nightlife Liquid) */}
      {(profile.onTheClock?.isActive || (activeSignal && activeSignal.isActive)) && (
        <div
          data-testid="nightlife-card-aura"
          className="absolute inset-0 bg-gradient-to-t from-rose-600/20 to-purple-600/15 pointer-events-none z-10"
          aria-hidden="true"
        />
      )}

      {/* Foto de Perfil Full Bleed con Fallback Seguro */}
      {!imgError && resolvedAvatarUrl ? (
        <div className="absolute inset-0 w-full h-full overflow-hidden">
          <Image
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
          {/* Trama de scanlines tácticas para perfiles con señal remota fuera de rango */}
          {isLockedByDistance && !isQuotaLocked && (
            <div
              className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.5)_50%)] bg-[length:100%_4px] opacity-20 pointer-events-none"
              aria-hidden="true"
            />
          )}
          {/* Velo táctico para perfiles fuera de la cuota gratuita */}
          {isQuotaLocked && (
            <div
              data-testid="quota-locked-overlay"
              className="absolute inset-0 bg-black/45 pointer-events-none flex flex-col items-center justify-center p-2 text-center z-10"
              aria-hidden="true"
            >
              <div className="w-8 h-8 rounded-full cinema-satin-pill border-0 flex items-center justify-center text-electricViolet-glow shadow-violet-soft mb-1">
                <Lock className="w-4 h-4" />
              </div>
              <span className="text-[9px] font-mono font-black text-purple-200 uppercase tracking-wider bg-black/90 px-2 py-0.5 rounded border-0">
                {t.card?.gridLimitLockedBadge || (language === "es" ? "99+ MEMBRESÍA" : "99+ UNLIMITED")}
              </span>
            </div>
          )}
        </div>
      ) : (
        <div className="absolute inset-0 w-full h-full bg-gradient-to-b from-[#13111C] via-[#0D0B12] to-[#07060A] flex flex-col items-center justify-center relative overflow-hidden select-none border-0">
          <div className="absolute inset-0 bg-[radial-gradient(#8A2BE2_1px,transparent_1px)] [background-size:16px_16px] opacity-15 pointer-events-none" />
          <div className="relative z-10 flex flex-col items-center justify-center p-4 text-center">
            <div className="w-14 h-14 rounded-2xl bg-electricViolet/15 border-0 flex items-center justify-center shadow-[0_0_20px_rgba(138,43,226,0.25)] mb-2">
              <span className="text-xl font-mono font-black text-electricViolet-glow">
                {(profile.codename || "V").slice(0, 2).toUpperCase()}
              </span>
            </div>
            <span className="text-[8px] font-mono font-bold uppercase tracking-widest text-neutral-400 bg-black/60 px-2 py-0.5 rounded-full border-0">
              {profile.verification?.hasFacialPrivacy ? "FACIAL PRIVACY" : "DISCRECIÓN TOTAL"}
            </span>
          </div>
        </div>
      )}

      {/* =========================================================
          CABECERA UNIFICADA DE LA TARJETA (Anti-Solapamiento Brutalista)
          ========================================================= */}
      <div className="absolute top-2 inset-x-2 z-20 flex items-start justify-between gap-1 pointer-events-none">
        {/* Esquina Superior Izquierda: Botón de Favorito (⭐) o Badge VOS */}
        <div className="flex items-center gap-1 pointer-events-auto">
          {profile.isCurrentUser ? (
            <TacticalBadge
              variant="violet"
              size="xs"
              pulse
              className="!px-2 !py-0.5 shadow-violet-soft font-bold whitespace-nowrap !bg-electricViolet !text-white border-0"
            >
              <span className="text-[9px] font-black font-mono uppercase tracking-wider">
                {t.card?.youBadge || (language === "es" ? "⭐ VOS" : "⭐ YOU")}
              </span>
            </TacticalBadge>
          ) : isQuotaLocked ? (
            <div data-testid="quota-locked-badge">
              <TacticalBadge
                variant="purple"
                size="xs"
                icon={<Lock className="w-2.5 h-2.5 text-electricViolet-glow" />}
                className="!px-2 !py-0.5 cinema-satin-pill border-0 text-purple-300 shadow-lg"
              >
                <span>{t.card?.gridLimitLockedBadge || (language === "es" ? "99+ MEMBRESÍA" : "99+ UNLIMITED")}</span>
              </TacticalBadge>
            </div>
          ) : (
            <BrutalistButton
              type="button"
              data-testid={`profile-favorite-toggle-${profile.id}`}
              variant="favorite"
              size="compact-icon"
              soundEffect="none"
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite(profile.id);
              }}
              aria-pressed={isFavorite}
              aria-label={isFavorite ? (t.card?.favoriteActive || "Quitar de favoritos") : (t.card?.favoriteBtn || "Marcar favorito")}
              className={`relative !w-7 !h-7 sm:!w-8 sm:!h-8 !min-w-0 !min-h-0 !p-0 !rounded-full transition-all duration-300 flex items-center justify-center after:absolute after:-inset-2.5 after:content-[''] border-0 ${
                isFavorite
                  ? "!bg-amber-950/90 !border-0 !text-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.6)]"
                  : "cinema-satin-pill !border-0 !text-neutral-300 hover:!text-amber-300 hover:!bg-black/90 opacity-75 group-hover:opacity-100 sm:opacity-85 focus:opacity-100"
              }`}
            >
              <span
                className={`flex items-center justify-center w-full h-full transition-transform duration-300 ease-out active:scale-125 ${
                  isFavorite ? "scale-110" : "scale-100 group-hover:scale-105"
                }`}
              >
                <Star
                  className={`w-3 h-3 sm:w-3.5 sm:h-3.5 transition-colors ${
                    isFavorite
                      ? "fill-amber-400 text-amber-400 stroke-[2] drop-shadow-[0_0_6px_rgba(251,191,36,0.9)]"
                      : "stroke-[2.2] text-neutral-300 group-hover:text-amber-300"
                  }`}
                />
              </span>
            </BrutalistButton>
          )}

          {/* Badge Listo YA si está activo (pequeño y sutil, junto al favorito) */}
          {!profile.isCurrentUser && !isQuotaLocked && profile.onTheClock?.isActive && (
            <TacticalBadge
              variant="danger"
              size="xs"
              pulse
              className="!px-2 !py-0.5 text-[8.5px] font-mono font-black shadow-[0_0_12px_rgba(255,23,68,0.75)] uppercase tracking-wider !bg-bloodNeon !text-white !border-0 whitespace-nowrap flex-shrink-0"
            >
              <span className="hidden sm:inline">⚡ {language === "es" ? (readinessMinutes ? `LISTO ${readinessMinutes}m` : "LISTO YA") : (readinessMinutes ? `READY ${readinessMinutes}m` : "READY NOW")}</span>
              <span className="sm:hidden font-black">⚡ {readinessMinutes ? `${readinessMinutes}m` : (language === "es" ? "YA" : "NOW")}</span>
            </TacticalBadge>
          )}
        </div>

        {/* Esquina Superior Derecha: Telemetría de Distancia */}
        <div className="flex items-center gap-1 flex-shrink-0 pointer-events-auto">
          <TelemetryPill
            bodyState={profile.bodyState}
            distanceLabel={distanceLabel}
            isRemote={isLockedByDistance}
            noBlur
            title={isLockedByDistance ? (t.card?.remoteSignal || "Señal Remota") : undefined}
          />

          {profile.hasSafetyAlert && (
            <div className="flex items-center gap-1 bg-red-950/95 border-0 text-red-300 px-1.5 py-0.5 rounded-full text-[8px] font-mono font-bold uppercase tracking-wider shadow-sm pointer-events-none">
              <AlertTriangle className="w-2.5 h-2.5 text-red-300" aria-hidden="true" />
            </div>
          )}
        </div>
      </div>

      {/* =========================================================
          PIE DE FOTO: FULL WIDTH LIQUID GLASS DOCK (TRANSPARENTE CON FOTO VISIBLE)
          ========================================================= */}
      <div className="absolute bottom-0 inset-x-0 w-full z-20 pointer-events-none">
        <div
          onClick={(e) => e.stopPropagation()}
          className="w-full rounded-b-[20px] pt-10 pb-2 sm:pb-2.5 px-2 sm:px-2.5 space-y-1.5 bg-gradient-to-t from-black/85 via-black/35 via-50% to-transparent border-0 pointer-events-auto transition-all duration-300"
        >
          {/* Badge de Doble Avatar para Modo Dúo */}
          {profile.isDuo && profile.duoInfo?.partnerAvatarUrl && (
            <div
              data-testid={`duo-avatars-${profile.id}`}
              className="flex items-center gap-1.5 mb-0.5"
              title={profile.duoInfo?.jointTitle || `Modo Dúo: ${profile.codename} & ${profile.duoInfo.partnerCodename}`}
            >
              <div className="flex items-center -space-x-1.5 flex-shrink-0">
                <div className="w-4.5 h-4.5 sm:w-5 sm:h-5 rounded-full ring-1 ring-electricViolet/60 border-0 overflow-hidden shadow-sm bg-black">
                  <img
                    src={resolvedAvatarUrl || profile.avatarUrl}
                    alt={profile.codename}
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="w-4.5 h-4.5 sm:w-5 sm:h-5 rounded-full ring-1 ring-purple-500/40 border-0 overflow-hidden shadow-sm bg-black">
                  <img
                    src={profile.duoInfo.partnerAvatarUrl}
                    alt={profile.duoInfo.partnerCodename || "Pareja"}
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
              <span className="text-[10px] font-sans font-semibold text-electricViolet-glow tracking-tight truncate drop-shadow">
                {profile.duoInfo?.jointTitle || `${profile.codename} & ${profile.duoInfo.partnerCodename}`}
              </span>
            </div>
          )}

          {/* Fila 1: Nombre, Edad & Rol (Ancho Completo — Legibilidad asegurada con drop-shadow) */}
          <div className="w-full min-w-0 px-0.5">
            <div className="flex items-center gap-1.5 w-full min-w-0">
              <h3
                title={customAlias || profile.codename}
                className={`text-[13px] sm:text-sm font-bold tracking-[-0.01em] truncate m-0 p-0 inline font-sans drop-shadow-[0_2px_4px_rgba(0,0,0,1)] ${
                  customAlias ? "text-electricViolet-glow" : "text-white"
                }`}
              >
                {customAlias || profile.codename}
              </h3>
              {profile.showAge && (
                <span className="text-xs text-neutral-200 font-semibold flex-shrink-0 font-sans tabular-nums drop-shadow-[0_1px_3px_rgba(0,0,0,1)]">
                  {profile.age}
                </span>
              )}
              {verdictMeta && (
                <span
                  title={`${verdictMeta.icon} ${verdictMeta.title[language]}`}
                  className="text-xs flex-shrink-0 leading-none select-none drop-shadow"
                >
                  {verdictMeta.icon}
                </span>
              )}
              {profile.isDuo && (
                <span
                  title={
                    profile.duoInfo?.jointTitle ||
                    (language === "es"
                      ? `Modo Dúo con @${profile.duoInfo?.partnerCodename || "pareja"}`
                      : `Duo Mode with @${profile.duoInfo?.partnerCodename || "partner"}`)
                  }
                  className="text-[9.5px] font-sans font-bold px-1.5 py-0.5 rounded-md bg-electricViolet/30 text-electricViolet-glow border-0 flex-shrink-0 leading-none select-none flex items-center gap-0.5"
                >
                  <Users className="w-2.5 h-2.5" aria-hidden="true" />
                  <span>Dúo</span>
                </span>
              )}
            </div>
            <div className="flex items-center justify-between gap-1 w-full mt-0.5">
              <span className="text-[11px] sm:text-xs text-neutral-200 font-medium tracking-[-0.005em] truncate block font-sans drop-shadow-[0_1px_3px_rgba(0,0,0,1)]">
                {roleDisplay}
              </span>
              {Boolean(profile.voiceVibe) && (
                <div className="flex items-center gap-1 bg-white/[0.12] px-1.5 py-0.5 rounded-full border border-white/10 flex-shrink-0 shadow-sm backdrop-blur-sm">
                  <span className="text-[9px] text-purple-200 font-sans font-semibold">Voz</span>
                  <div className="flex items-center gap-0.5 h-2">
                    <span className="w-0.5 h-1 bg-purple-400 rounded-full" />
                    <span className="w-0.5 h-2 bg-purple-300 rounded-full" />
                    <span className="w-0.5 h-1 bg-purple-400 rounded-full" />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Fila 2: 3 Controles Concéntricos Full Liquid Glass */}
          <div className="grid grid-cols-3 gap-1.5 w-full pt-1 items-stretch">
            {/* Elemento 1: Hospedaje / Movilidad */}
            <div
              role="button"
              tabIndex={0}
              data-testid={`host-badge-${profile.id}`}
              onClick={(e) => {
                e.stopPropagation();
                setShowHostLegend((prev) => !prev);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  e.stopPropagation();
                  setShowHostLegend((prev) => !prev);
                }
              }}
              title={hostBadge.fullLabel}
              aria-label={hostBadge.fullLabel}
              className={`relative w-full h-9 sm:h-9.5 ${VESSEL_TOKENS.touch.hitSlopY} rounded-[12px] flex items-center justify-center gap-1.5 px-1.5 border border-white/10 bg-white/[0.08] hover:bg-white/[0.16] active:scale-95 backdrop-blur-md shadow-[inset_0_1px_0_0_rgba(255,255,255,0.2),0_2px_8px_rgba(0,0,0,0.35)] text-xs cursor-pointer select-none transition-all duration-200`}
            >
              <span className="text-sm leading-none drop-shadow">{hostBadge.icon}</span>

              {showHostLegend && (
                <div
                  role="tooltip"
                  className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 px-2.5 py-1 rounded-lg bg-black/95 border border-white/10 text-neutral-100 text-[10px] font-sans font-semibold whitespace-nowrap shadow-xl pointer-events-none z-30 animate-in fade-in zoom-in-95 flex items-center gap-1"
                >
                  <span>{hostBadge.icon}</span>
                  <span>{hostBadge.fullLabel}</span>
                  <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-0.5 border-4 border-transparent border-t-black/95" />
                </div>
              )}
            </div>

            {/* Elemento 2: Botón Enviar Toque Directo */}
            <button
              type="button"
              data-testid={`quick-toque-btn-${profile.id}`}
              disabled={profile.isCurrentUser}
              onClick={(e) => {
                e.stopPropagation();
                if (profile.isCurrentUser) return;
                audioEngine.playSubBass(65, 0.15);
                onTransmitSignal(profile.id);
              }}
              title={language === "es" ? "Tirar toque directo" : "Send quick tap"}
              aria-label={language === "es" ? `Tirar toque a ${profile.codename}` : `Send tap to ${profile.codename}`}
              className={`relative w-full h-9 sm:h-9.5 ${VESSEL_TOKENS.touch.hitSlopY} rounded-[12px] font-semibold transition-all duration-200 flex items-center justify-center gap-1 cursor-pointer select-none active:scale-95 backdrop-blur-md border shadow-[inset_0_1px_0_0_rgba(255,255,255,0.2),0_2px_8px_rgba(0,0,0,0.35)] ${
                signalCount > 0
                  ? "bg-electricViolet/35 hover:bg-electricViolet/50 border-electricViolet/50 text-white shadow-[inset_0_1px_0_0_rgba(255,255,255,0.3),0_0_16px_rgba(139,92,246,0.5)]"
                  : "bg-white/[0.08] hover:bg-white/[0.16] border-white/10 text-neutral-200 hover:text-white"
              } disabled:opacity-40 disabled:cursor-not-allowed`}
            >
              <Flame
                aria-hidden="true"
                className={`w-3.5 h-3.5 transition-transform duration-300 ${
                  signalCount > 0 ? "scale-115 rotate-6 fill-current text-white" : "scale-100 text-neutral-200"
                }`}
              />
              {signalCount > 0 && (
                <span className="font-sans font-bold tabular-nums text-[10px] text-electricViolet-glow ml-0.5">
                  +{signalCount}
                </span>
              )}
            </button>

            {/* Elemento 3: Botón Enviar Mensaje / Abrir Chat */}
            <button
              type="button"
              data-testid={`quick-chat-btn-${profile.id}`}
              disabled={profile.isCurrentUser}
              onClick={(e) => {
                e.stopPropagation();
                if (profile.isCurrentUser) return;
                if (isLockedByDistance && !isUnlimited && !hasMutualPulse) {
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
              title={language === "es" ? "Abrir chat directo" : "Open direct chat"}
              aria-label={language === "es" ? `Abrir chat con ${profile.codename}` : `Open chat with ${profile.codename}`}
              className={`relative w-full h-9 sm:h-9.5 ${VESSEL_TOKENS.touch.hitSlopY} rounded-[12px] bg-electricViolet/25 hover:bg-electricViolet/40 active:bg-electricViolet/55 text-white border border-electricViolet/40 flex items-center justify-center transition-all duration-200 active:scale-95 backdrop-blur-md shadow-[inset_0_1px_0_0_rgba(255,255,255,0.28),0_2px_12px_rgba(139,92,246,0.3)] disabled:opacity-40 disabled:cursor-not-allowed`}
            >
              <MessageCircle aria-hidden="true" className="w-3.5 h-3.5 fill-current text-white" />
            </button>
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
    prevProps.isUnlimited === nextProps.isUnlimited &&
    prevProps.onSelect === nextProps.onSelect &&
    prevProps.onOpenChat === nextProps.onOpenChat &&
    prevProps.onOpenRendezvous === nextProps.onOpenRendezvous &&
    prevProps.activeSignal?.id === nextProps.activeSignal?.id &&
    prevProps.activeSignal?.isActive === nextProps.activeSignal?.isActive &&
    prevProps.hasMutualPulse === nextProps.hasMutualPulse &&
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
  const language = props.language ?? settings.language;
  const isUnlimited = props.isUnlimited ?? settings.isUnlimited;
  const openUnlimitedModal = props.openUnlimitedModal ?? settings.openUnlimitedModal;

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
      language={language}
      isUnlimited={isUnlimited}
      openUnlimitedModal={openUnlimitedModal}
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
        language={props.language}
        isUnlimited={props.isUnlimited}
        openUnlimitedModal={props.openUnlimitedModal}
      />
    );
  }
  return <ConnectedProfileCard {...props} />;
});
