"use client";

import React from "react";
import { VesselProfile, ProfileDossier, SupportedLanguage } from "@/types/vessel";
import { VerificationBadge } from "@/components/auth/VerificationBadge";
import { AntiGhostBadge } from "@/components/auth/AntiGhostBadge";
import { DOSSIER_VERDICT_CONFIG } from "@/data/dossierCatalog";
import { ChevronLeft, ChevronRight, CheckCircle2, EyeOff } from "lucide-react";
import { ResponsiveImage } from "@/components/ui";
import { isOptimizableImageUrl } from "@/lib/images/imageUtils";
import { pickLang, TranslationType } from "@/lib/i18n/translations";
import {
  BrutalistButton,
  HorizontalScrollRail,
  TacticalBadge,
} from "@/components/ui";

interface ProfileGlanceHeroProps {
  profile: VesselProfile;
  photos: string[];
  selectedPhotoIdx: number;
  setSelectedPhotoIdx: (idx: number) => void;
  prevPhoto: () => void;
  nextPhoto: () => void;
  dossier?: ProfileDossier | null;
  language: SupportedLanguage;
  t: TranslationType;
}

/**
 * ProfileGlanceHero — Cabecera fotográfica redondeada con scrims Cinema y carrusel táctil.
 */
export const ProfileGlanceHero: React.FC<ProfileGlanceHeroProps> = ({
  profile,
  photos,
  selectedPhotoIdx,
  setSelectedPhotoIdx,
  prevPhoto,
  nextPhoto,
  dossier,
  language,
  t,
}) => {
  const bodyStateBadge =
    profile.bodyState === "open"
      ? {
          variant: "emerald" as const,
          label: `${t.bodyState.open} · ${t.bodyState.openSub}`,
          pulse: true,
        }
      : profile.bodyState === "occupied"
      ? {
          variant: "blood" as const,
          label: `${t.bodyState.occupied} · ${t.bodyState.occupiedSub}`,
          pulse: false,
        }
      : {
          variant: "violet" as const,
          label: `${t.bodyState.dormant} · ${t.bodyState.dormantSub}`,
          pulse: false,
        };

  return (
    <div className="w-full md:w-[46%] lg:w-[42%] xl:w-[40%] md:h-full md:max-h-full md:overflow-hidden md:flex md:flex-col md:gap-3 p-3 sm:p-4 md:p-5 border-0 space-y-3 md:space-y-0">
      {/* Marco Principal Redondeado (Enmarcado Editorial Cinema) */}
      <div
        data-cinema-surface="true"
        className="relative aspect-[4/5] sm:aspect-[4/4.5] md:aspect-auto md:flex-1 md:min-h-0 w-full bg-black overflow-hidden group rounded-[24px] sm:rounded-[28px] ring-1 ring-inset ring-white/12 shadow-card-elevation"
      >
        <ResponsiveImage
          src={
            photos[selectedPhotoIdx] ||
            profile.avatarUrl ||
            "/placeholder-avatar.png"
          }
          alt={profile.codename}
          fill
          sizes="(max-width: 768px) 100vw, 42vw"
          unoptimized={
            !isOptimizableImageUrl(photos[selectedPhotoIdx] || profile.avatarUrl)
          }
          priority
          className={`w-full h-full object-cover select-none transition-all duration-300 ${
            profile.isFogMode ? "blur-[8px] scale-105" : ""
          }`}
        />

        {/* Scrims calibrados arriba y abajo para garantizar legibilidad AAA sobre cualquier foto */}
        <div
          className="absolute top-0 inset-x-0 h-24 bg-gradient-to-b from-[#0E0C0B]/70 via-[#0E0C0B]/30 to-transparent pointer-events-none z-10"
          aria-hidden="true"
        />
        <div
          className="absolute bottom-0 inset-x-0 h-[58%] bg-gradient-to-t from-[#0E0C0B]/96 via-[#0E0C0B]/74 via-50% to-transparent pointer-events-none z-10"
          aria-hidden="true"
        />

        {/* Zona Superior: Barras full-width de progreso + Modo Niebla + Contador */}
        <div className="absolute top-4 inset-x-4 z-20 space-y-2.5 pointer-events-none">
          {photos.length > 1 && (
            <div className="w-full flex items-center gap-1.5 pointer-events-auto">
              {photos.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedPhotoIdx(idx)}
                  aria-label={`Ver foto ${idx + 1}`}
                  className={`h-1.5 flex-1 rounded-full border-0 p-0 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                    selectedPhotoIdx === idx
                      ? "bg-electricViolet shadow-violet-soft"
                      : "bg-white/35 hover:bg-white/60"
                  }`}
                />
              ))}
            </div>
          )}

          <div className="flex items-center justify-between gap-2">
            <div>
              {profile.isFogMode && (
                <TacticalBadge
                  cinema
                  variant="neutral"
                  size="xs"
                  icon={<EyeOff className="w-3 h-3" aria-hidden="true" />}
                  title="Modo Niebla: Rostro protegido por difuminado facial"
                >
                  {t.card.fogDetailBadge}
                </TacticalBadge>
              )}
            </div>

            {photos.length > 1 && (
              <TacticalBadge
                cinema
                variant="neutral"
                size="xs"
                className="ml-auto tabular-nums"
              >
                {selectedPhotoIdx + 1} / {photos.length}
              </TacticalBadge>
            )}
          </div>
        </div>

        {/* Zonas de Toque Izquierda/Derecha y Flechas Desktop */}
        {photos.length > 1 && (
          <>
            <button
              type="button"
              onClick={prevPhoto}
              aria-label="Foto anterior"
              className="absolute inset-y-0 left-0 w-1/3 z-10 p-0 bg-transparent border-0 focus:outline-none cursor-pointer"
            />
            <button
              type="button"
              onClick={nextPhoto}
              aria-label="Siguiente foto"
              className="absolute inset-y-0 right-0 w-1/3 z-10 p-0 bg-transparent border-0 focus:outline-none cursor-pointer"
            />

            <BrutalistButton
              type="button"
              variant="ghost"
              size="icon"
              onClick={prevPhoto}
              aria-label="Foto anterior"
              className="hidden md:inline-flex absolute left-3 top-1/2 -translate-y-1/2 z-30 w-10 h-10 min-w-0 min-h-0 p-0 rounded-full bg-[#14110F]/82 hover:bg-[#14110F]/95 text-white ring-1 ring-inset ring-white/18 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-all shadow-lg"
            >
              <ChevronLeft className="w-5 h-5 stroke-[2.25]" />
            </BrutalistButton>
            <BrutalistButton
              type="button"
              variant="ghost"
              size="icon"
              onClick={nextPhoto}
              aria-label="Siguiente foto"
              className="hidden md:inline-flex absolute right-3 top-1/2 -translate-y-1/2 z-30 w-10 h-10 min-w-0 min-h-0 p-0 rounded-full bg-[#14110F]/82 hover:bg-[#14110F]/95 text-white ring-1 ring-inset ring-white/18 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-all shadow-lg"
            >
              <ChevronRight className="w-5 h-5 stroke-[2.25]" />
            </BrutalistButton>
          </>
        )}

        {/* Base de la Foto: HUD Cinema con márgenes generosos (p-5 sm:p-6) */}
        <div className="absolute bottom-0 inset-x-0 z-20 p-5 sm:p-6 space-y-2.5 pointer-events-none">
          {/* Línea 1: Estado corporal + Veredicto del dossier */}
          <div className="flex items-center gap-1.5 flex-wrap pointer-events-auto">
            <TacticalBadge
              cinema
              variant={bodyStateBadge.variant}
              size="xs"
              pulse={bodyStateBadge.pulse}
            >
              {bodyStateBadge.label}
            </TacticalBadge>

            {dossier?.rating && DOSSIER_VERDICT_CONFIG[dossier.rating] && (
              <TacticalBadge
                cinema
                variant="amber"
                size="xs"
                title={
                  DOSSIER_VERDICT_CONFIG[dossier.rating].title[language] ||
                  DOSSIER_VERDICT_CONFIG[dossier.rating].title.es
                }
              >
                <span aria-hidden="true">
                  {DOSSIER_VERDICT_CONFIG[dossier.rating].icon}
                </span>
                <span>
                  {DOSSIER_VERDICT_CONFIG[dossier.rating].title[language] ||
                    DOSSIER_VERDICT_CONFIG[dossier.rating].title.es}
                </span>
              </TacticalBadge>
            )}
          </div>

          {/* Línea 2: Identidad Principal */}
          <div className="flex items-baseline gap-2.5 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-sans font-extrabold text-white tracking-tight drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)] flex items-baseline gap-2 flex-wrap">
              {dossier?.customAlias ? (
                <>
                  <span>{dossier.customAlias}</span>
                  <span className="text-sm sm:text-base text-[#D5CBBF] font-sans font-medium">
                    ({profile.codename})
                  </span>
                </>
              ) : (
                profile.codename
              )}
            </h1>
            {profile.showAge && (
              <span className="text-xl text-[#F5F0EA] font-sans font-semibold tabular-nums drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]">
                {profile.age}
              </span>
            )}
          </div>

          {/* Línea 3: Identidad & Confianza Compacta */}
          <div className="flex items-center gap-1.5 flex-wrap pointer-events-auto">
            {(profile.genderIdentity || profile.pronouns) && (
              <TacticalBadge cinema variant="neutral" size="xs">
                <span>
                  {profile.genderIdentity}
                  {profile.genderIdentity && profile.pronouns ? " · " : ""}
                  {profile.pronouns && (
                    <span className="text-[#FF9E8C] font-semibold">
                      {profile.pronouns}
                    </span>
                  )}
                </span>
              </TacticalBadge>
            )}

            {profile.verification?.isVerified && (
              <VerificationBadge
                verification={profile.verification}
                size="xs"
                cinema
                showLabel
              />
            )}

            {profile.isAntiGhost && (
              <AntiGhostBadge
                respectScore={profile.respectScore}
                responseRateMinutes={profile.responseRateMinutes}
                size="xs"
                cinema
                showLabel
              />
            )}

            {profile.totalEncountersVerified > 0 && (
              <TacticalBadge
                cinema
                variant="emerald"
                size="xs"
                icon={<CheckCircle2 className="w-3 h-3" aria-hidden="true" />}
                title={pickLang(
                  language,
                  `${profile.totalEncountersVerified} Encuentros físicos reales validados por Doble Consentimiento`,
                  `${profile.totalEncountersVerified} Real meetups verified by Double Consent`,
                  `${profile.totalEncountersVerified} Encontros reais validados por Duplo Consentimento`
                )}
              >
                {profile.totalEncountersVerified}{" "}
                {pickLang(language, "Validados", "Verified", "Validados")}
              </TacticalBadge>
            )}
          </div>
        </div>
      </div>

      {/* Carrusel de Miniaturas Redondeadas (Móvil y Desktop) */}
      {photos.length > 1 && (
        <HorizontalScrollRail
          ariaLabel={pickLang(
            language,
            "Miniaturas de galería",
            "Gallery thumbnails",
            "Miniaturas da galeria"
          )}
          className="flex gap-2.5 py-1 px-0.5 md:shrink-0"
        >
          {photos.map((photoUrl, idx) => (
            <BrutalistButton
              key={idx}
              type="button"
              variant="ghost"
              onClick={() => setSelectedPhotoIdx(idx)}
              aria-label={`Ver foto ${idx + 1}`}
              className={`relative w-14 h-[64px] min-w-[56px] min-h-[64px] p-0 rounded-2xl overflow-hidden flex-shrink-0 border-0 transition-all cursor-pointer ${
                selectedPhotoIdx === idx
                  ? "ring-2 ring-electricViolet ring-offset-2 ring-offset-obsidian shadow-violet-soft opacity-100"
                  : "opacity-60 hover:opacity-100"
              }`}
            >
              <ResponsiveImage
                src={photoUrl || profile.avatarUrl || "/placeholder-avatar.png"}
                alt=""
                fill
                sizes="56px"
                unoptimized={
                  !isOptimizableImageUrl(photoUrl || profile.avatarUrl)
                }
                className="w-full h-full object-cover"
              />
            </BrutalistButton>
          ))}
        </HorizontalScrollRail>
      )}
    </div>
  );
};
