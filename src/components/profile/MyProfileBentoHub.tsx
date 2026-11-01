"use client";

import React, { useMemo } from "react";
import {
  useAuth,
  useLogistics,
  useSettings,
  useRadarMatrix,
} from "@/context/VesselContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  FolderLock,
  ShieldCheck,
  Home,
  Mic,
  Trash2,
  Eye,
  QrCode,
  Sliders,
  Zap,
  Flame,
  Moon,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import { VoiceVibePlayer } from "@/components/profile/VoiceVibePlayer";
import { TacticalBadge } from "@/components/ui/TacticalBadge";
import { BrutalistButton } from "@/components/ui/BrutalistButton";
import { GlassEffectUnion, GlassEffectContainer } from "@/components/ui";
import { hasHostingCapability } from "@/lib/geo/mobility";

export interface MyProfileBentoHubProps {
  onOpenPhotos?: () => void;
  onOpenSafety?: () => void;
  onOpenLogistics?: () => void;
  onOpenSettings?: () => void;
  onOpenQr?: () => void;
  onPreviewCard?: () => void;
  className?: string;
}

export const MyProfileBentoHub: React.FC<MyProfileBentoHubProps> = ({
  onOpenPhotos,
  onOpenSafety,
  onOpenLogistics,
  onOpenSettings,
  onOpenQr,
  onPreviewCard,
  className = "",
}) => {
  const {
    myProfile,
    updateMyProfile,
    myBodyState,
    setMyBodyState,
    isAuthenticated,
    authUser,
  } = useAuth();

  const {
    myHostCard,
    updateMyHostCard,
    myVoiceVibe,
    openVoiceRecorder,
    deleteMyVoiceVibe,
    myDuoLink,
  } = useLogistics();

  const { userAlbums, language, t } = useSettings();
  const { setSelectedProfile, myFullProfile } = useRadarMatrix();

  const safeAlbums = useMemo(() => (Array.isArray(userAlbums) ? userAlbums : []), [userAlbums]);

  // Métricas de Álbumes y Bóvedas
  const publicAlbumsCount = useMemo(
    () => safeAlbums.filter((a) => a.privacy === "public").length,
    [safeAlbums]
  );
  const privateAlbumsCount = useMemo(
    () => safeAlbums.filter((a) => a.privacy === "private").length,
    [safeAlbums]
  );
  const totalPhotosCount = useMemo(
    () => safeAlbums.reduce((sum, a) => sum + (a.photos?.length || 0), 0),
    [safeAlbums]
  );
  const photoPreviews = useMemo(
    () => safeAlbums.flatMap((a) => a.photos || []).map((p) => p.url).slice(0, 3),
    [safeAlbums]
  );

  const rawCodename = authUser?.email
    ? authUser.email.split("@")[0].toUpperCase()
    : myProfile?.codename || "VESSEL";

  const isVerified = isAuthenticated && Boolean(myProfile?.verification?.isVerified);

  const handleTogglePlace = (hasPlace: boolean) => {
    audioEngine.playPulse();
    updateMyHostCard?.({ hasPlace });
    if (updateMyProfile) {
      if (hasPlace && !hasHostingCapability(myProfile?.mobility)) {
        updateMyProfile({ mobility: "Pongo casa 🏠" });
      } else if (!hasPlace && hasHostingCapability(myProfile?.mobility)) {
        updateMyProfile({ mobility: "Voy a la tuya / Viajo 🚗" });
      }
    }
  };

  return (
    <div
      data-testid="my-profile-bento-hub"
      className={`flex flex-col gap-2.5 select-none ${className}`}
    >
      {/* =========================================================
          1. HEADER BENTO: FICHA TÁCTICA DE IDENTIDAD Y DISPONIBILIDAD
          ========================================================= */}
      <div className="p-3.5 satin-surface-card rounded-2xl border-0 shadow-card-elevation flex flex-col gap-2.5 text-glass-primary">
        {/* Fila 1: Avatar, Identidad & Status */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="relative">
              <div
                className={`w-11 h-11 rounded-full flex items-center justify-center font-mono text-xs font-black uppercase overflow-hidden border-0 transition-all ${
                  myBodyState === "open"
                    ? "shadow-mint-glow text-mintNeon bg-mintNeon/20"
                    : myBodyState === "occupied"
                    ? "shadow-blood-glow text-bloodNeon bg-bloodNeon/20"
                    : "shadow-violet-soft text-electricViolet-glow bg-electricViolet/20"
                }`}
              >
                {myProfile?.avatarUrl ? (
                  <img
                    src={myProfile.avatarUrl}
                    alt={rawCodename}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  rawCodename.slice(0, 2)
                )}
              </div>
              <span
                className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full ring-2 ring-black border-0 ${
                  myBodyState === "open"
                    ? "bg-mintNeon animate-pulse"
                    : myBodyState === "occupied"
                    ? "bg-bloodNeon"
                    : "bg-electricViolet"
                }`}
              />
            </div>

            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-sm font-black text-glass-primary uppercase tracking-tight truncate">
                  {rawCodename}
                </span>
                {isVerified && (
                  <span
                    className="text-[10px] text-mintNeon font-black font-mono"
                    title="Identidad Verificada 3D"
                  >
                    ✓
                  </span>
                )}
                {myDuoLink?.isLinked && (
                  <span
                    className="text-[9px] font-mono font-bold text-electricViolet-glow bg-electricViolet/20 border-0 px-1.5 py-0.2 rounded-full"
                    title={`Modo Dúo con @${myDuoLink.partnerCodename}`}
                  >
                    👥 DÚO
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 text-[10px] text-glass-secondary font-mono truncate">
                <span>
                  {myProfile.age ? `${myProfile.age} ${language === "es" ? "años" : "yo"}` : "VESSEL ID"}
                </span>
                <span>•</span>
                <span className="text-mintNeon font-bold">
                  ★ {myProfile.respectScore ?? 98}% {language === "es" ? "Karma" : "Respect"}
                </span>
              </div>
            </div>
          </div>

          {/* Acciones Rápidas del Header Bento */}
          <GlassEffectUnion unionId="profile-header-actions" shape="control" className="flex items-center gap-1.5 flex-shrink-0 bg-transparent p-0">
            <BrutalistButton
              type="button"
              variant="glass"
              size="compact-icon"
              onClick={() => {
                audioEngine.playPulse();
                if (onPreviewCard) {
                  onPreviewCard();
                } else if (myFullProfile) {
                  setSelectedProfile(myFullProfile);
                }
              }}
              className="rounded-[14px]"
              title={language === "es" ? "Previsualizar mi ficha como la ven otros" : "Preview how others see my card"}
              aria-label={language === "es" ? "Previsualizar mi ficha como la ven otros" : "Preview how others see my card"}
            >
              <Eye className="w-4 h-4 text-electricViolet-glow" />
            </BrutalistButton>
            <BrutalistButton
              type="button"
              variant="glass"
              size="compact-icon"
              onClick={() => {
                audioEngine.playSubBass(65);
                if (onOpenQr) {
                  onOpenQr();
                } else {
                  window.dispatchEvent(new CustomEvent("vessel:open-qr-share"));
                }
              }}
              className="rounded-[14px]"
              title={language === "es" ? "Mi Pase QR" : "My QR Pass"}
              aria-label={language === "es" ? "Mi Pase QR" : "My QR Pass"}
            >
              <QrCode className="w-4 h-4 text-cyan-400" />
            </BrutalistButton>
          </GlassEffectUnion>
        </div>

        {/* Fila 2: Switcher Háptico de Estado Corporal (Body State) */}
        <div className="pt-1 border-0 flex flex-col gap-1.5">
          <span className="text-[10px] font-medium tracking-wide text-glass-muted">
            {language === "es" ? "Disponibilidad inmediata" : "Availability state"}
          </span>
          <GlassEffectUnion unionId="profile-body-state-switcher" shape="control" className="grid grid-cols-3 gap-1.5 satin-well-input p-1 rounded-[14px] border-0 bg-transparent">
            <BrutalistButton
              type="button"
              variant="surface"
              size="xs"
              onClick={() => {
                audioEngine.playStateSwitch("open");
                setMyBodyState("open");
              }}
              className={`rounded-[10px] text-[11px] font-semibold transition-all ${
                myBodyState === "open"
                  ? "bg-mintNeon/20 text-mintNeon shadow-mint-glow font-bold"
                  : "text-glass-muted hover:text-glass-primary"
              }`}
            >
              <Zap className="w-3.5 h-3.5 fill-current mr-1" />
              <span>{language === "es" ? "Listo" : "Open"}</span>
            </BrutalistButton>

            <BrutalistButton
              type="button"
              variant="surface"
              size="xs"
              onClick={() => {
                audioEngine.playStateSwitch("occupied");
                setMyBodyState("occupied");
              }}
              className={`rounded-[10px] text-[11px] font-semibold transition-all ${
                myBodyState === "occupied"
                  ? "bg-bloodNeon/20 text-bloodNeon shadow-blood-glow font-bold"
                  : "text-glass-muted hover:text-glass-primary"
              }`}
            >
              <Flame className="w-3.5 h-3.5 fill-current mr-1" />
              <span>{language === "es" ? "En Cita" : "Busy"}</span>
            </BrutalistButton>

            <BrutalistButton
              type="button"
              variant="surface"
              size="xs"
              onClick={() => {
                audioEngine.playStateSwitch("dormant");
                setMyBodyState("dormant");
              }}
              className={`rounded-[10px] text-[11px] font-semibold transition-all ${
                myBodyState === "dormant"
                  ? "bg-electricViolet/20 text-electricViolet-glow shadow-violet-soft font-bold"
                  : "text-glass-muted hover:text-glass-primary"
              }`}
            >
              <Moon className="w-3.5 h-3.5 mr-1" />
              <span>{language === "es" ? "Sigiloso" : "Quiet"}</span>
            </BrutalistButton>
          </GlassEffectUnion>
        </div>
      </div>

      {/* =========================================================
          2. TRÍADA DE MÓDULOS DESENTERRADOS (BENTO GRID 2x2)
          ========================================================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {/* Bento 1: Bóvedas con Llave & Fotos */}
        <div
          data-testid="bento-vaults-card"
          onClick={() => {
            audioEngine.playPulse();
            onOpenPhotos?.();
          }}
          className="p-3.5 rounded-2xl satin-surface-card hover:bg-white/10 dark:hover:bg-neutral-800/60 border-0 transition-all flex flex-col justify-between gap-2.5 cursor-pointer group active:scale-[0.99] shadow-card-elevation text-glass-primary"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-electricViolet/20 border-0 flex items-center justify-center text-electricViolet-glow flex-shrink-0 group-hover:scale-105 transition-transform">
                <FolderLock className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="font-mono text-xs font-bold text-glass-primary uppercase group-hover:text-electricViolet-glow transition-colors truncate block">
                  {language === "es" ? "Bóvedas & Fotos" : "Vaults & Photos"}
                </span>
                <span className="font-mono text-[10px] text-glass-muted truncate block">
                  {publicAlbumsCount} {language === "es" ? "públicas" : "public"} • {privateAlbumsCount} {language === "es" ? "con llave" : "locked"}
                </span>
              </div>
            </div>
            <TacticalBadge variant="violet" size="sm">
              {totalPhotosCount}
            </TacticalBadge>
          </div>

          {/* Mini-previews o call-to-action */}
          <div className="flex items-center justify-between pt-1 border-0">
            {photoPreviews.length > 0 ? (
              <div className="flex items-center gap-1">
                {photoPreviews.map((url, i) => (
                  <img
                    key={i}
                    src={url}
                    alt="Preview"
                    className="w-5 h-5 rounded-md object-cover border-0"
                  />
                ))}
              </div>
            ) : (
              <span className="text-[10px] font-mono text-glass-muted">
                {language === "es" ? "Sin fotos aún" : "No photos yet"}
              </span>
            )}
            <span className="text-[10px] font-mono text-electricViolet-glow flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform">
              <span>{language === "es" ? "Abrir" : "Manage"}</span>
              <ChevronRight className="w-3 h-3" />
            </span>
          </div>
        </div>

        {/* Bento 2: Credenciales de Salud & Blindaje */}
        <div
          data-testid="bento-safety-card"
          onClick={() => {
            audioEngine.playPulse();
            onOpenSafety?.();
          }}
          className="p-3.5 rounded-2xl satin-surface-card hover:bg-white/10 dark:hover:bg-neutral-800/60 border-0 transition-all flex flex-col justify-between gap-2.5 cursor-pointer group active:scale-[0.99] shadow-card-elevation text-glass-primary"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-mintNeon/20 border-0 flex items-center justify-center text-mintNeon flex-shrink-0 group-hover:scale-105 transition-transform">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="font-mono text-xs font-bold text-glass-primary uppercase group-hover:text-mintNeon transition-colors truncate block">
                  {language === "es" ? "Salud & Blindaje" : "Health & Safety"}
                </span>
                <span className="font-mono text-[10px] text-glass-muted truncate block">
                  {myProfile.hivStatus || (language === "es" ? "PrEP al día" : "PrEP up to date")}
                </span>
              </div>
            </div>
            <TacticalBadge variant="emerald" size="sm">
              ★ {myProfile.respectScore ?? 98}%
            </TacticalBadge>
          </div>

          <div className="flex items-center justify-between pt-1 border-0">
            <span className="text-[10px] font-mono text-glass-muted truncate">
              {language === "es" ? "Sin estigma • Cuidado mutuo" : "Stigma-free • Mutual care"}
            </span>
            <span className="text-[10px] font-mono text-mintNeon flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform">
              <span>{language === "es" ? "Ver" : "View"}</span>
              <ChevronRight className="w-3 h-3" />
            </span>
          </div>
        </div>

        {/* Bento 3: Tu Casa & Logística (Host Card) */}
        <div
          data-testid="bento-logistics-card"
          className="p-3.5 rounded-2xl satin-surface-card hover:bg-white/10 dark:hover:bg-neutral-800/60 border-0 transition-all flex flex-col justify-between gap-2.5 group shadow-card-elevation text-glass-primary"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-amber-500/20 border-0 flex items-center justify-center text-amber-300 flex-shrink-0">
                <Home className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="font-mono text-xs font-bold text-glass-primary uppercase truncate block">
                  {language === "es" ? "Hospedaje & Lugar" : "Hosting & Place"}
                </span>
                <span className="font-mono text-[10px] text-glass-muted truncate block">
                  {myHostCard?.hasPlace
                    ? (language === "es" ? "Pongo Casa 🏠" : "Can Host 🏠")
                    : (language === "es" ? "Me Muevo 🚗" : "Mobile 🚗")}
                </span>
              </div>
            </div>

            {/* Switch Rápido 1-Tap */}
            <BrutalistButton
              type="button"
              variant="surface"
              size="xs"
              onClick={(e) => {
                e.stopPropagation();
                handleTogglePlace(!myHostCard?.hasPlace);
              }}
              className={`rounded-[10px] text-[10px] font-bold transition-all ${
                myHostCard?.hasPlace
                  ? "bg-amber-400/20 text-amber-300 shadow-amber-glow"
                  : "satin-well-input text-glass-muted hover:text-glass-primary"
              }`}
            >
              {myHostCard?.hasPlace
                ? (language === "es" ? "Casa ON" : "Host ON")
                : (language === "es" ? "Casa OFF" : "Host OFF")}
            </BrutalistButton>
          </div>

          <div
            onClick={() => {
              audioEngine.playPulse();
              onOpenLogistics?.();
            }}
            className="flex items-center justify-between pt-1 border-0 cursor-pointer"
          >
            <span className="text-[10px] font-mono text-glass-muted truncate">
              {language === "es" ? "Insumos, ducha y convivencia" : "Supplies & amenities"}
            </span>
            <span className="text-[10px] font-mono text-amber-300 flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform">
              <span>{language === "es" ? "Ficha" : "Card"}</span>
              <ChevronRight className="w-3 h-3" />
            </span>
          </div>
        </div>

        {/* Bento 4: Voice Vibe (Audio de 5 segundos) */}
        <div
          data-testid="bento-voice-vibe-card"
          className="p-3.5 rounded-2xl satin-surface-card hover:bg-white/10 dark:hover:bg-neutral-800/60 border-0 transition-all flex flex-col justify-between gap-2.5 group shadow-card-elevation text-glass-primary"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-purple-900/30 border-0 flex items-center justify-center text-electricViolet-glow flex-shrink-0">
                <Mic className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="font-mono text-xs font-bold text-glass-primary uppercase truncate block">
                  {language === "es" ? "Voice Vibe (5s)" : "Voice Vibe (5s)"}
                </span>
                <span className="font-mono text-[10px] text-glass-muted truncate block">
                  {myVoiceVibe
                    ? (language === "es" ? "Audio activo" : "Audio active")
                    : (language === "es" ? "Sin audio" : "No snippet")}
                </span>
              </div>
            </div>

            {/* Acción de grabación */}
            <div className="flex items-center gap-1">
              <BrutalistButton
                type="button"
                variant="primary"
                size="xs"
                onClick={() => {
                  audioEngine.playPulse();
                  openVoiceRecorder();
                }}
                className="rounded-[10px] text-[10px] font-bold flex items-center gap-1"
              >
                <Mic className="w-3 h-3" />
                <span>
                  {myVoiceVibe
                    ? (language === "es" ? "Cambiar" : "Re-record")
                    : (language === "es" ? "Grabar" : "Record")}
                </span>
              </BrutalistButton>
              {myVoiceVibe && (
                <BrutalistButton
                  type="button"
                  variant="crimson"
                  size="compact-icon"
                  onClick={() => {
                    audioEngine.playError();
                    deleteMyVoiceVibe();
                  }}
                  className="rounded-[10px] bg-red-950/40 hover:bg-red-900/60 text-red-400"
                  title={language === "es" ? "Eliminar audio" : "Delete audio"}
                  aria-label={language === "es" ? "Eliminar audio" : "Delete audio"}
                >
                  <Trash2 className="w-3 h-3" />
                </BrutalistButton>
              )}
            </div>
          </div>

          <div className="pt-1 border-0 flex items-center justify-between">
            {myVoiceVibe ? (
              <VoiceVibePlayer voice={myVoiceVibe} compact />
            ) : (
              <span className="text-[10px] font-mono text-neutral-500">
                {language === "es" ? "Escuchá cómo suenan tus pares" : "Let others hear your voice"}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
