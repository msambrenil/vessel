"use client";

import React, { useState, useMemo } from "react";
import { useDiary, useRadarMatrix, useSettings } from "@/context/VesselContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  Star,
  Flame,
  RotateCcw,
  MapPin,
  Calendar,
  Sparkles,
  TrendingUp,
  Eye,
  EyeOff,
  ChevronDown,
  ChevronUp,
  Users,
} from "lucide-react";
import { EncounterTestimonial, VesselProfile } from "@/types/vessel";
import Image from "next/image";
import { BrutalistButton } from "@/components/ui";

export const DiaryInsights: React.FC = () => {
  const {
    diaryEntries,
    diaryStats,
    myReceivedTestimonials = [],
    toggleTestimonialVisibility,
  } = useDiary();
  const { profiles, setSelectedProfile } = useRadarMatrix();
  const { language, t } = useSettings();

  const [isReviewsExpanded, setIsReviewsExpanded] = useState(true);

  const completedEntries = diaryEntries.filter((e) => !e.isUpcoming);

  // Conteo de ratings de satisfacción
  const ratingCounts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  completedEntries.forEach((e) => {
    if (e.satisfaction?.expectationsRating) {
      ratingCounts[e.satisfaction.expectationsRating] =
        (ratingCounts[e.satisfaction.expectationsRating] || 0) + 1;
    }
  });

  // Conteo de ubicaciones con iconos temáticos
  const locationMeta: Record<string, { label: string; icon: string }> = {
    my_place: { label: language === "es" ? "Mi Casa" : "My Place", icon: "🏠" },
    their_place: { label: language === "es" ? "Su Casa" : "Their Place", icon: "🔑" },
    club_darkroom: {
      label: t.diary.clubDarkroom || (language === "es" ? "Boliche / Sala Oscura" : "Club / Darkroom"),
      icon: "⚡",
    },
    bar_lounge: { label: language === "es" ? "Bar o Café" : "Bar or Drinks", icon: "🍸" },
    hotel: { label: language === "es" ? "Hotel o Alojamiento" : "Hotel", icon: "🏨" },
    outdoor_cruising: { label: language === "es" ? "Espacio al Aire Libre" : "Outdoor Space", icon: "🌲" },
    other: { label: language === "es" ? "Otro Espacio" : "Other Venue", icon: "📍" },
  };

  const locationCounts: Record<string, number> = {};
  diaryEntries.forEach((e) => {
    const cat = e.location.category;
    locationCounts[cat] = (locationCounts[cat] || 0) + 1;
  });

  // Top tags recibidos de testimonios
  const topReceivedTags = useMemo(() => {
    const counts: Record<string, number> = {};
    myReceivedTestimonials.forEach((rev) => {
      (rev.tags || []).forEach((tag) => {
        counts[tag] = (counts[tag] || 0) + 1;
      });
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([tag]) => tag);
  }, [myReceivedTestimonials]);

  const getAuthorProfile = (testimonial: EncounterTestimonial): VesselProfile | undefined => {
    if (testimonial.authorId) {
      const found = profiles.find((p) => p.id === testimonial.authorId);
      if (found) return found;
    }
    return profiles.find(
      (p) => p.codename.toLowerCase() === testimonial.authorCodename.toLowerCase()
    );
  };

  return (
    <div className="space-y-4 pb-12 select-none animate-fade-in">
      {/* 1. BENTO GRID DE 4 KPIS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* KPI 1: Total Encuentros */}
        <div className="satin-surface-card p-4 sm:p-5 rounded-3xl border-0 space-y-1.5 shadow-card-elevation backdrop-blur-md">
          <div className="flex items-center justify-between text-glass-secondary">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-glass-secondary">
              {t.diary.kpiTotal}
            </span>
            <div className="p-1.5 rounded-xl bg-electricViolet/15 text-electricViolet-glow border-0 shadow-sm">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5 pt-1">
            <span className="text-3xl font-mono font-black text-glass-primary">
              {completedEntries.length}
            </span>
            {diaryStats.upcomingDatesCount > 0 && (
              <span className="text-xs text-electricViolet-glow font-mono font-bold">
                (+{diaryStats.upcomingDatesCount})
              </span>
            )}
          </div>
          <p className="text-[10px] font-mono text-glass-secondary">
            {t.diary.kpiTotalSub}
          </p>
        </div>

        {/* KPI 2: Satisfacción Media */}
        <div className="satin-surface-card p-4 sm:p-5 rounded-3xl border-0 space-y-1.5 shadow-card-elevation backdrop-blur-md">
          <div className="flex items-center justify-between text-glass-secondary">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-glass-secondary">
              {language === "es" ? "Satisfacción Media" : "Avg Satisfaction"}
            </span>
            <div className="p-1.5 rounded-xl bg-amber-400/15 text-amber-400 border-0 shadow-sm">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5 pt-1">
            <span className="text-3xl font-mono font-bold text-glass-primary">
              {diaryStats.averageSatisfaction}
            </span>
            <span className="text-xs text-glass-secondary font-mono">/ 5.0</span>
          </div>
          <p className="text-[10px] font-mono text-glass-secondary">
            {language === "es"
              ? `Basado en ${completedEntries.length} citas`
              : `Based on ${completedEntries.length} dates`}
          </p>
        </div>

        {/* KPI 3: Química Corporal */}
        <div className="satin-surface-card p-4 sm:p-5 rounded-3xl border-0 space-y-1.5 shadow-card-elevation backdrop-blur-md">
          <div className="flex items-center justify-between text-glass-secondary">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-glass-secondary">
              {language === "es" ? "Química Corporal" : "Body Chemistry"}
            </span>
            <div className="p-1.5 rounded-xl bg-amber-500/15 text-amber-400 border-0 shadow-[0_0_12px_rgba(245,158,11,0.2)]">
              <Flame className="w-4 h-4 text-amber-400" />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5 pt-1">
            <span className="text-3xl font-mono font-bold text-amber-400">
              {diaryStats.averageChemistry}
            </span>
            <span className="text-xs text-glass-secondary font-mono">/ 5.0</span>
          </div>
          <p className="text-[10px] font-mono text-glass-secondary">
            {language === "es" ? "Intensidad física promedio" : "Average physical intensity"}
          </p>
        </div>

        {/* KPI 4: Tasa de Repetición */}
        <div className="satin-surface-card p-4 sm:p-5 rounded-3xl border-0 space-y-1.5 shadow-card-elevation backdrop-blur-md">
          <div className="flex items-center justify-between text-glass-secondary">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-glass-secondary">
              {t.diary.kpiRepeat}
            </span>
            <div className="p-1.5 rounded-xl bg-emerald-500/15 text-emerald-400 border-0 shadow-sm">
              <RotateCcw className="w-4 h-4 text-emerald-400" />
            </div>
          </div>
          <div className="flex items-baseline gap-1 pt-1">
            <span className="text-3xl font-mono font-bold text-emerald-400">
              {diaryStats.repeatPercentage}%
            </span>
          </div>
          <p className="text-[10px] font-mono text-glass-secondary">
            {t.diary.kpiRepeatSub}
          </p>
        </div>
      </div>

      {/* 3. DISTRIBUCIÓN DE SATISFACCIÓN */}
      <div className="satin-surface-card p-4 sm:p-5 rounded-3xl border-0 space-y-3.5 shadow-card-elevation backdrop-blur-md">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-mono font-bold text-glass-primary uppercase tracking-wider flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-electricViolet-glow" />
            <span>{language === "es" ? "Distribución de Satisfacción" : "Satisfaction Breakdown"}</span>
          </h4>
          <span className="text-[9px] text-electricViolet-glow font-mono font-bold px-2 py-0.5 rounded-full bg-electricViolet/10 border-0 shadow-sm">
            {language === "es" ? "100% PRIVADO" : "100% PRIVATE"}
          </span>
        </div>

        <div className="space-y-2.5">
          {[5, 4, 3, 2, 1].map((rating) => {
            const count = ratingCounts[rating] || 0;
            const pct = completedEntries.length > 0 ? (count / completedEntries.length) * 100 : 0;

            return (
              <div key={rating} className="flex items-center gap-3 text-xs">
                <div className="flex items-center gap-1.5 w-12 text-glass-primary font-mono">
                  <span className="font-bold">{rating}</span>
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                </div>
                <div className="flex-1 h-2.5 satin-well-input rounded-full overflow-hidden border-0 shadow-inner p-0.5">
                  <div
                    className="h-full bg-electricViolet rounded-full transition-all duration-500 shadow-violet-soft"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-8 text-right font-mono text-xs font-bold text-glass-secondary">
                  {count}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. LUGARES MÁS FRECUENTES */}
      <div className="satin-surface-card p-4 sm:p-5 rounded-3xl border-0 space-y-3.5 shadow-card-elevation backdrop-blur-md">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-mono font-bold text-glass-primary uppercase tracking-wider flex items-center gap-2">
            <MapPin className="w-4 h-4 text-electricViolet-glow" />
            <span>{t.diary.conquestZonesTitle || (language === "es" ? "Lugares Más Frecuentes" : "Top Venues & Spots")}</span>
          </h4>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {Object.entries(locationCounts).map(([cat, count]) => {
            const meta = locationMeta[cat] || { label: cat, icon: "📍" };
            return (
              <div
                key={cat}
                className="p-3 rounded-2xl satin-well-input border-0 shadow-sm flex items-center justify-between text-xs font-mono"
              >
                <div className="flex items-center gap-2 truncate">
                  <span>{meta.icon}</span>
                  <span className="text-glass-primary truncate">{meta.label}</span>
                </div>
                <span className="font-bold text-electricViolet-glow ml-2 px-2 py-0.5 rounded-lg bg-electricViolet/10 border-0 shadow-sm">
                  {count}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. VALORACIONES RECIBIDAS DE LA COMUNIDAD (DOBLE CONSENTIMIENTO) */}
      <div className="satin-surface-card rounded-3xl border-0 p-4 sm:p-5 space-y-4 shadow-card-elevation backdrop-blur-md">
        <div className="flex items-center justify-between gap-3 border-0 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-purple-950/40 text-electricViolet-glow border-0 shadow-sm">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xs sm:text-sm font-bold text-glass-primary uppercase tracking-wider font-mono">
                  {t.diary.reviewsSectionTitle}
                </h3>
                <span className="text-[9px] font-mono font-bold text-mintNeon uppercase bg-mintNeon/15 border-0 px-2 py-0.5 rounded-full hidden sm:inline-block shadow-sm">
                  {language === "es" ? "Doble Consentimiento" : "Double Consent"}
                </span>
              </div>
              <p className="text-[11px] text-glass-secondary">
                {t.diary.reviewsSectionSub}
              </p>
            </div>
          </div>

          <BrutalistButton
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => {
              setIsReviewsExpanded(!isReviewsExpanded);
              audioEngine.playPulse();
            }}
            className="p-2 rounded-xl text-glass-secondary hover:text-glass-primary hover:bg-glass-tint transition-colors cursor-pointer border-0"
            aria-label={isReviewsExpanded ? "Plegar valoraciones" : "Desplegar valoraciones"}
          >
            {isReviewsExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </BrutalistButton>
        </div>

        {/* Tags de Reseñas */}
        {topReceivedTags.length > 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar pt-1">
            <span className="text-[10px] font-mono text-glass-secondary font-bold uppercase mr-1 flex-shrink-0">
              {language === "es" ? "Tags otorgados:" : "Awarded tags:"}
            </span>
            {topReceivedTags.map((tag) => (
              <span
                key={tag}
                className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-xl bg-electricViolet/15 border-0 text-electricViolet-glow flex-shrink-0 flex items-center gap-1 shadow-sm"
              >
                <span>✓</span>
                <span>{tag}</span>
              </span>
            ))}
          </div>
        )}

        {/* Listado de Testimonios */}
        {isReviewsExpanded && (
          <div className="space-y-3 pt-2">
            {myReceivedTestimonials.length === 0 ? (
              <div className="p-6 rounded-2xl satin-well-input border-0 shadow-sm text-center space-y-2">
                <p className="text-xs font-mono font-bold text-glass-primary">
                  {t.diary.noReviewsTitle}
                </p>
                <p className="text-[11px] text-glass-secondary max-w-md mx-auto">
                  {t.diary.noReviewsSub}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {myReceivedTestimonials.map((testimonial) => {
                  const authorProfile = getAuthorProfile(testimonial);
                  const isPublic = testimonial.status === "approved";

                  return (
                    <div
                      key={testimonial.id}
                      className="satin-well-input border-0 rounded-2xl p-4 space-y-3 shadow-card-elevation backdrop-blur-md hover:bg-glass-tint transition-all"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div
                            className={`flex items-center gap-2.5 ${
                              authorProfile ? "cursor-pointer group" : ""
                            }`}
                            onClick={() => {
                              if (authorProfile) {
                                setSelectedProfile(authorProfile);
                                audioEngine.playPulse();
                              }
                            }}
                          >
                            <div className="relative w-9 h-9 rounded-xl overflow-hidden shrink-0" data-cinema-surface="true">
                              <Image
                                src={
                                  testimonial.authorAvatar ||
                                  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800&auto=format&fit=crop&q=80"
                                }
                                alt={testimonial.authorCodename}
                                width={36}
                                height={36}
                                className="w-9 h-9 rounded-xl object-cover border-0 shadow-sm transition-transform group-hover:scale-105"
                              />
                            </div>
                            <div>
                              <div className="flex items-center gap-1.5">
                                <span className="text-xs font-mono font-bold text-glass-primary group-hover:text-electricViolet-glow transition-colors">
                                  {testimonial.authorCodename}
                                </span>
                                {authorProfile && (
                                  <span className="text-[9px] font-mono text-electricViolet-glow">➔</span>
                                )}
                              </div>
                              <span className="text-[10px] font-mono text-glass-secondary">
                                {testimonial.createdAt}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 satin-well-input border-0 px-2 py-0.5 rounded-lg text-glass-primary font-mono text-[10px] font-bold shadow-sm">
                            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                            <span>{testimonial.rating || 5}.0</span>
                          </div>
                        </div>

                        <p className="text-xs text-glass-primary font-sans italic leading-relaxed pl-2.5 border-l-2 border-electricViolet/50">
                          &ldquo;{testimonial.content}&rdquo;
                        </p>

                        {testimonial.tags && testimonial.tags.length > 0 && (
                          <div className="flex items-center gap-1 flex-wrap pt-1">
                            {testimonial.tags.map((tag) => (
                              <span
                                key={tag}
                                className="text-[9px] font-mono bg-glass-tint border-0 px-2 py-0.5 rounded-lg text-glass-secondary shadow-sm"
                              >
                                #{tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-2 border-0 text-[10px] font-mono">
                        <span
                          className={`px-2.5 py-1 rounded-full font-bold inline-flex items-center gap-1 border-0 shadow-sm ${
                            isPublic
                              ? "bg-emerald-500/10 text-emerald-400"
                              : "bg-black/20 text-glass-secondary"
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${isPublic ? "bg-emerald-400" : "bg-neutral-500"}`} />
                          <span>{isPublic ? t.diary.reviewsPublicBadge : t.diary.reviewsPrivateBadge}</span>
                        </span>

                        <BrutalistButton
                          type="button"
                          variant="ghost"
                          size="compact"
                          onClick={() => {
                            audioEngine.playPulse();
                            toggleTestimonialVisibility("me", testimonial.id);
                          }}
                          className="px-3 py-1.5 min-h-[36px] rounded-xl satin-well-input hover:bg-glass-tint border-0 text-glass-secondary hover:text-glass-primary transition-all cursor-pointer font-bold flex items-center gap-1.5 active:scale-95 shadow-sm"
                        >
                          {isPublic ? (
                            <>
                              <EyeOff className="w-3 h-3 text-glass-secondary" />
                              <span>{t.diary.reviewsMakePrivate}</span>
                            </>
                          ) : (
                            <>
                              <Eye className="w-3 h-3 text-glass-secondary" />
                              <span>{t.diary.reviewsMakePublic}</span>
                            </>
                          )}
                        </BrutalistButton>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
