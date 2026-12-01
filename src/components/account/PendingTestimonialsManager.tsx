"use client";

import React, { useState } from "react";
import { useDiary, useAuth, useSettings } from "@/context/VesselContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { formatDiaryDateDisplay } from "@/lib/calendar/dateLocale";
import { pickLang } from "@/lib/i18n/translations";
import {
  MessageSquareHeart,
  Check,
  X,
  Trash2,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";
import {
  StealthCard,
  SegmentedTabGroup,
  SegmentedTabItem,
  TacticalAvatar,
  TacticalBadge,
  BrutalistButton,
  BrutalistSwitch,
  EmptyState,
} from "@/components/ui";

type TestimonialsManagerTab = "pending" | "received";

export const PendingTestimonialsManager: React.FC = () => {
  const {
    myReceivedTestimonials,
    approveTestimonial,
    toggleTestimonialVisibility,
    rejectTestimonial,
  } = useDiary();
  const { myProfile } = useAuth();
  const { t, language } = useSettings();

  const testimonials = myReceivedTestimonials || [];
  const pendingList = testimonials.filter((item) => item.status === "pending");
  const receivedList = testimonials.filter(
    (item) => item.status === "approved" || item.status === "hidden"
  );
  const approvedCount = testimonials.filter(
    (item) => item.status === "approved"
  ).length;

  const [tab, setTab] = useState<TestimonialsManagerTab>(() =>
    pendingList.length > 0 ? "pending" : "received"
  );

  const totalVerifiedEncounters = Math.max(
    myProfile.totalEncountersVerified || 0,
    receivedList.length
  );

  const tabs: SegmentedTabItem<TestimonialsManagerTab>[] = [
    {
      id: "pending",
      label: pickLang(language, "Por aprobar", "To approve", "Para aprovar"),
      badge:
        pendingList.length > 0 ? (
          <TacticalBadge variant="violet" size="xs" pulse>
            {pendingList.length}
          </TacticalBadge>
        ) : undefined,
      testId: "testimonials-tab-pending",
    },
    {
      id: "received",
      label: pickLang(language, "Recibidos", "Received", "Recebidos"),
      badge:
        receivedList.length > 0 ? (
          <TacticalBadge variant="neutral" size="xs">
            {receivedList.length}
          </TacticalBadge>
        ) : undefined,
      testId: "testimonials-tab-received",
    },
  ];

  return (
    <div className="space-y-4 select-none text-glass-primary">
      {/* Cabecera compacta con regla de doble consentimiento y resumen */}
      <StealthCard
        tone="card"
        radius="xl"
        padding="md"
        elevated={false}
        className="space-y-3"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-electricViolet/15 text-[var(--vessel-accent-ink)] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0 space-y-0.5">
              <h2 className="text-sm font-sans font-bold text-glass-primary">
                {pickLang(
                  language,
                  "Control total de tu reputación",
                  "Full reputation control",
                  "Controle total da sua reputação"
                )}
              </h2>
              <p className="text-xs font-sans text-glass-secondary leading-relaxed">
                {pickLang(
                  language,
                  "Ningún testimonio se publica sin tu aprobación. Los que dejás privados siguen sumando a tu historial de encuentros verificados sin mostrar el texto.",
                  "No testimonial goes public without your approval. Private ones still count toward your verified encounters without showing the text.",
                  "Nenhum depoimento fica público sem sua aprovação. Os privados continuam somando nos seus encontros verificados sem mostrar o texto."
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap shrink-0">
            <TacticalBadge variant="emerald" size="sm">
              <CheckCircle2 className="w-3.5 h-3.5 mr-1" aria-hidden="true" />
              {totalVerifiedEncounters}{" "}
              {pickLang(language, "verificados", "verified", "verificados")}
            </TacticalBadge>
            <TacticalBadge variant="violet" size="sm">
              {approvedCount}{" "}
              {pickLang(
                language,
                approvedCount === 1 ? "público" : "públicos",
                "public",
                approvedCount === 1 ? "público" : "públicos"
              )}
            </TacticalBadge>
          </div>
        </div>

        <SegmentedTabGroup
          tabs={tabs}
          activeTab={tab}
          onChange={setTab}
          ariaLabel={pickLang(
            language,
            "Bandeja de testimonios",
            "Testimonials inbox",
            "Caixa de depoimentos"
          )}
          testId="testimonials-manager-tabs"
        />
      </StealthCard>

      {/* PESTAÑA 1: POR APROBAR */}
      {tab === "pending" && (
        <>
          {pendingList.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
              {pendingList.map((item) => (
                <StealthCard
                  key={item.id}
                  tone="surface"
                  radius="xl"
                  padding="md"
                  className="flex flex-col justify-between gap-3"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <TacticalAvatar
                          src={item.authorAvatar}
                          alt={item.authorCodename}
                          codename={item.authorCodename}
                          size="sm"
                          borderVariant="violet"
                        />
                        <div className="min-w-0">
                          <span className="text-sm font-sans font-bold text-glass-primary block truncate">
                            {item.authorCodename}
                          </span>
                          <span className="text-xs font-sans text-glass-secondary tabular-nums block truncate">
                            {formatDiaryDateDisplay(item.createdAt, language)} ·{" "}
                            {item.validationMethod === "geofencing"
                              ? t.account.proximityVerified ||
                                pickLang(
                                  language,
                                  "Proximidad verificada",
                                  "Verified proximity",
                                  "Proximidade verificada"
                                )
                              : pickLang(language, "PIN de encuentro", "Meetup PIN", "PIN de encontro")}
                          </span>
                        </div>
                      </div>

                      <TacticalBadge variant="violet" size="xs">
                        {pickLang(language, "Pendiente", "Pending", "Pendente")}
                      </TacticalBadge>
                    </div>

                    <p className="text-sm text-glass-primary leading-relaxed satin-well-input p-3.5 rounded-xl font-sans">
                      &ldquo;{item.content}&rdquo;
                    </p>

                    {item.tags && item.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {item.tags.map((tag) => (
                          <TacticalBadge key={tag} variant="neutral" size="xs">
                            {tag}
                          </TacticalBadge>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-1">
                    <BrutalistButton
                      type="button"
                      variant="ghost"
                      size="sm"
                      data-testid={`reject-testimonial-${item.id}`}
                      onClick={() => {
                        audioEngine.playPulse();
                        rejectTestimonial("me", item.id);
                      }}
                      className="text-glass-secondary hover:text-bloodNeon"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                      <span>{pickLang(language, "Descartar", "Discard", "Descartar")}</span>
                    </BrutalistButton>

                    <BrutalistButton
                      type="button"
                      variant="primary"
                      size="sm"
                      data-testid={`approve-testimonial-${item.id}`}
                      onClick={() => {
                        audioEngine.playSignalSent();
                        approveTestimonial("me", item.id, true);
                      }}
                    >
                      <Check className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
                      <span>{pickLang(language, "Publicar", "Publish", "Publicar")}</span>
                    </BrutalistButton>
                  </div>
                </StealthCard>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<CheckCircle2 className="w-7 h-7" />}
              iconTone="emerald"
              title={pickLang(language, "Bandeja al día", "All caught up", "Tudo em dia")}
              description={pickLang(
                language,
                "No tenés testimonios pendientes por aprobar en este momento.",
                "You have no pending testimonials to review right now.",
                "Você não tem depoimentos pendentes para aprovar agora."
              )}
            />
          )}
        </>
      )}

      {/* PESTAÑA 2: RECIBIDOS (PÚBLICOS Y PRIVADOS UNIFICADOS) */}
      {tab === "received" && (
        <>
          {receivedList.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
              {receivedList.map((item) => {
                const isPublic = item.status === "approved";

                return (
                  <StealthCard
                    key={item.id}
                    tone="surface"
                    radius="xl"
                    padding="md"
                    className="flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <TacticalAvatar
                            src={item.authorAvatar}
                            alt={item.authorCodename}
                            codename={item.authorCodename}
                            size="sm"
                            borderVariant={isPublic ? "emerald" : "neutral"}
                          />
                          <div className="min-w-0">
                            <span className="text-sm font-sans font-bold text-glass-primary block truncate">
                              {item.authorCodename}
                            </span>
                            <span className="text-xs font-sans text-glass-secondary tabular-nums block truncate">
                              {formatDiaryDateDisplay(item.createdAt, language)}
                            </span>
                          </div>
                        </div>

                        <TacticalBadge
                          variant={isPublic ? "emerald" : "neutral"}
                          size="xs"
                        >
                          {isPublic
                            ? pickLang(language, "Público", "Public", "Público")
                            : pickLang(language, "Solo privado", "Private only", "Só privado")}
                        </TacticalBadge>
                      </div>

                      <p className="text-sm text-glass-primary leading-relaxed satin-well-input p-3.5 rounded-xl font-sans">
                        &ldquo;{item.content}&rdquo;
                      </p>

                      {item.tags && item.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {item.tags.map((tag) => (
                            <TacticalBadge key={tag} variant="neutral" size="xs">
                              {tag}
                            </TacticalBadge>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-2 border-t border-[var(--vessel-border-subtle)]">
                      <BrutalistSwitch
                        checked={isPublic}
                        onChange={() => toggleTestimonialVisibility("me", item.id)}
                        variant="emerald"
                        size="sm"
                        label={pickLang(
                          language,
                          "Visible en mi perfil",
                          "Visible on my profile",
                          "Visível no meu perfil"
                        )}
                        aria-label={pickLang(
                          language,
                          `Visible en mi perfil (${item.authorCodename})`,
                          `Visible on my profile (${item.authorCodename})`,
                          `Visível no meu perfil (${item.authorCodename})`
                        )}
                        className="flex-1"
                      />

                      <BrutalistButton
                        type="button"
                        variant="ghost"
                        size="compact-icon"
                        data-testid={`delete-testimonial-${item.id}`}
                        aria-label={pickLang(
                          language,
                          `Eliminar testimonio de ${item.authorCodename}`,
                          `Delete testimonial from ${item.authorCodename}`,
                          `Excluir depoimento de ${item.authorCodename}`
                        )}
                        onClick={() => {
                          audioEngine.playPulse();
                          rejectTestimonial("me", item.id);
                        }}
                        className="text-glass-muted hover:text-bloodNeon shrink-0"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </BrutalistButton>
                    </div>
                  </StealthCard>
                );
              })}
            </div>
          ) : (
            <EmptyState
              icon={<MessageSquareHeart className="w-7 h-7" />}
              iconTone="violet"
              title={pickLang(language, "Todavía sin testimonios", "No testimonials yet", "Ainda sem depoimentos")}
              description={pickLang(
                language,
                "Cuando valides un encuentro con alguien y apruebes su reseña, va a aparecer acá para que elijas si mostrarla o mantenerla privada.",
                "Once you verify a meetup and approve a review, it will show up here so you can toggle its visibility.",
                "Quando você validar um encontro e aprovar uma avaliação, ela aparece aqui para você escolher se mostra ou mantém privada."
              )}
            />
          )}
        </>
      )}
    </div>
  );
};
