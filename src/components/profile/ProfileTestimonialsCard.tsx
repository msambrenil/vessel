"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "@/lib/navigation/router";
import {
  MessageSquareHeart,
  ShieldCheck,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Send,
  Settings2,
} from "lucide-react";
import { SupportedLanguage, VesselProfile } from "@/types/vessel";
import { useDiary } from "@/context/VesselContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import { pickLang } from "@/lib/i18n/translations";
import {
  BrutalistButton,
  BrutalistTextarea,
  StealthCard,
  StealthChoiceChip,
  TacticalBadge,
  TacticalBottomSheet,
} from "@/components/ui";

const QUICK_VIBE_TAGS = [
  { id: "Respetuoso", es: "Respetuoso", en: "Respectful", pt: "Respeitoso" },
  { id: "Cero vueltas", es: "Cero vueltas", en: "No-nonsense", pt: "Direto ao ponto" },
  { id: "Buena onda", es: "Buena onda", en: "Great vibe", pt: "Gente boa" },
  { id: "Puntual", es: "Puntual", en: "On time", pt: "Pontual" },
  { id: "Buena química", es: "Buena química", en: "Great chemistry", pt: "Química absurda" },
];

export interface ProfileTestimonialsCardProps {
  profile: VesselProfile;
  language: SupportedLanguage;
}

/**
 * ProfileTestimonialsCard — Muestra testimonios aprobados bajo Doble Consentimiento
 * y habilita dejar un nuevo testimonio si el encuentro fue validado por PIN.
 */
export const ProfileTestimonialsCard: React.FC<ProfileTestimonialsCardProps> = ({
  profile,
  language,
}) => {
  const router = useRouter();
  const diary = useDiary();
  const validatedEncounters = diary?.validatedEncounters || {};
  const myReceivedTestimonials = diary?.myReceivedTestimonials || [];
  const addTestimonial = diary?.addTestimonial;

  const [showAll, setShowAll] = useState(false);
  const [isWriteOpen, setIsWriteOpen] = useState(false);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [content, setContent] = useState("");
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  const approvedTestimonials = useMemo(() => {
    const map = new Map<string, NonNullable<VesselProfile["testimonials"]>[number]>();
    for (const item of profile.testimonials || []) {
      if (item?.status === "approved") {
        map.set(item.id, item);
      }
    }
    if (profile.isCurrentUser) {
      for (const item of myReceivedTestimonials) {
        if (item?.status === "approved") {
          map.set(item.id, item);
        }
      }
    }
    return Array.from(map.values());
  }, [profile.testimonials, profile.isCurrentUser, myReceivedTestimonials]);

  const verifiedCount = Math.max(
    profile.totalEncountersVerified || 0,
    approvedTestimonials.length
  );
  const encounterRecord = validatedEncounters[profile.id];
  const canLeaveTestimonial = !profile.isCurrentUser && Boolean(encounterRecord);

  const visibleTestimonials = showAll
    ? approvedTestimonials
    : approvedTestimonials.slice(0, 2);

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) => {
      if (prev.includes(tag)) return prev.filter((t) => t !== tag);
      if (prev.length >= 3) return prev;
      return [...prev, tag];
    });
  };

  const handleSubmitTestimonial = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || !addTestimonial) return;
    addTestimonial(
      profile.id,
      content.trim(),
      selectedTags,
      encounterRecord?.method || "rendezvous_pin"
    );
    audioEngine.playSuccess();
    setContent("");
    setSelectedTags([]);
    setSubmittedSuccess(true);
    setTimeout(() => {
      setSubmittedSuccess(false);
      setIsWriteOpen(false);
    }, 900);
  };

  return (
    <>
      <StealthCard
        tone="card"
        padding="md"
        radius="lg"
        elevated={false}
        data-testid="profile-testimonials-card"
        className="space-y-3"
      >
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 text-xs font-semibold font-sans text-glass-primary min-w-0">
            <MessageSquareHeart
              className="w-4 h-4 text-[var(--vessel-accent-ink)] shrink-0"
              aria-hidden="true"
            />
            <span className="truncate">
              {pickLang(
                language,
                "Testimonios & Doble Consentimiento",
                "Testimonials & Double Consent",
                "Depoimentos & Duplo Consentimento"
              )}
            </span>
          </div>

          <TacticalBadge
            variant={verifiedCount > 0 ? "emerald" : "violet"}
            size="xs"
            icon={
              verifiedCount > 0 ? (
                <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
              ) : (
                <ShieldCheck className="w-3 h-3" aria-hidden="true" />
              )
            }
          >
            {verifiedCount > 0
              ? `${verifiedCount} ${pickLang(language, "validados", "verified", "validados")}`
              : pickLang(language, "Doble consentimiento", "Double consent", "Duplo consentimento")}
          </TacticalBadge>
        </div>

        {visibleTestimonials.length > 0 ? (
          <div className="space-y-2.5">
            {visibleTestimonials.map((item) => (
              <div
                key={item.id}
                className="p-3 rounded-2xl satin-well-input space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-sans">
                  <span className="font-semibold text-glass-primary truncate">
                    {item.authorCodename}
                  </span>
                  <span className="text-glass-muted shrink-0 tabular-nums">
                    {item.createdAt}
                  </span>
                </div>
                <p className="text-xs text-glass-secondary font-sans leading-relaxed m3e-text-pretty">
                  “{item.content}”
                </p>
                {item.tags && item.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-0.5">
                    {item.tags.slice(0, 3).map((tag) => (
                      <TacticalBadge key={tag} variant="neutral" size="xs">
                        {tag}
                      </TacticalBadge>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {approvedTestimonials.length > 2 && (
              <BrutalistButton
                type="button"
                variant="ghost"
                size="compact"
                onClick={() => setShowAll((prev) => !prev)}
                className="w-full text-xs text-[var(--vessel-accent-ink)]"
              >
                {showAll ? (
                  <>
                    <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{pickLang(language, "Ver menos", "Show less", "Ver menos")}</span>
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {pickLang(
                        language,
                        `Ver los ${approvedTestimonials.length} testimonios`,
                        `View all ${approvedTestimonials.length} testimonials`,
                        `Ver os ${approvedTestimonials.length} depoimentos`
                      )}
                    </span>
                  </>
                )}
              </BrutalistButton>
            )}
          </div>
        ) : (
          <p className="text-xs text-glass-muted font-sans leading-relaxed">
            {pickLang(
              language,
              "Todavía sin testimonios públicos. Solo aparecen si ambas personas validan el encuentro y el perfil los aprueba.",
              "No public testimonials yet. They only appear after both validate the meetup and the profile owner approves them.",
              "Ainda sem depoimentos públicos. Eles só aparecem depois que ambos validam o encontro e o dono do perfil aprova."
            )}
          </p>
        )}

        {profile.isCurrentUser ? (
          <BrutalistButton
            type="button"
            variant="glass"
            size="sm"
            onClick={() => {
              safeStartViewTransition(() => {
                router.push("/account/testimonials");
              });
            }}
            className="w-full text-xs font-sans font-semibold text-[var(--vessel-accent-ink)]"
          >
            <Settings2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {pickLang(
                language,
                "Gestionar aprobaciones",
                "Manage testimonial approvals",
                "Gerenciar aprovações"
              )}
            </span>
          </BrutalistButton>
        ) : canLeaveTestimonial ? (
          <BrutalistButton
            type="button"
            variant="glass"
            size="sm"
            data-testid="open-write-testimonial-btn"
            onClick={() => {
              audioEngine.playPulse();
              setIsWriteOpen(true);
            }}
            className="w-full text-xs font-sans font-semibold text-[var(--vessel-accent-ink)]"
          >
            <MessageSquareHeart className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {pickLang(language, "Dejar testimonio", "Write testimonial", "Deixar depoimento")}
            </span>
          </BrutalistButton>
        ) : (
          <p className="text-[11px] text-glass-muted font-sans flex items-center gap-1.5 pt-0.5">
            <ShieldCheck
              className="w-3.5 h-3.5 text-[var(--vessel-sage-ink)] shrink-0"
              aria-hidden="true"
            />
            <span>
              {pickLang(
                language,
                "Validá el PIN de encuentro en el chat para poder dejar un testimonio verificado.",
                "Verify a meetup PIN in chat to unlock leaving a verified testimonial.",
                "Valide o PIN do encontro no chat para liberar um depoimento verificado."
              )}
            </span>
          </p>
        )}
      </StealthCard>

      {/* Sheet simple de redacción (180 caracteres + hasta 3 tags) */}
      <TacticalBottomSheet
        isExpanded={isWriteOpen}
        onExpandedChange={setIsWriteOpen}
        fullscreen={false}
        hidePeekBar={true}
        testId="write-testimonial-sheet"
        title={pickLang(
          language,
          `Testimonio para ${profile.codename}`,
          `Testimonial for ${profile.codename}`,
          `Depoimento para ${profile.codename}`
        )}
        footer={
          <div className="flex items-center gap-2 w-full">
            <BrutalistButton
              type="button"
              variant="outline"
              size="default"
              onClick={() => setIsWriteOpen(false)}
              className="flex-1"
            >
              {pickLang(language, "Cancelar", "Cancel", "Cancelar")}
            </BrutalistButton>
            <BrutalistButton
              type="submit"
              form="write-testimonial-form"
              variant="primary"
              size="default"
              disabled={!content.trim() || submittedSuccess}
              className="flex-1"
            >
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {submittedSuccess
                  ? pickLang(language, "Enviado", "Sent", "Enviado")
                  : pickLang(language, "Enviar", "Submit", "Enviar")}
              </span>
            </BrutalistButton>
          </div>
        }
      >
        <form
          id="write-testimonial-form"
          onSubmit={handleSubmitTestimonial}
          className="space-y-4 font-sans text-glass-primary"
        >
          <p className="text-xs text-glass-secondary leading-relaxed">
            {pickLang(
              language,
              `Solo se publica si ${profile.codename} lo aprueba en su perfil (Doble Consentimiento).`,
              `Only published if ${profile.codename} approves it on their profile (Double Consent).`,
              `Só é publicado se ${profile.codename} aprovar no perfil dele (Duplo Consentimento).`
            )}
          </p>

          <div className="space-y-2">
            <span className="text-xs font-semibold text-glass-secondary block">
              {pickLang(
                language,
                "Elegí hasta 3 etiquetas (opcional)",
                "Pick up to 3 tags (optional)",
                "Escolha até 3 tags (opcional)"
              )}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_VIBE_TAGS.map((tag) => {
                const label = pickLang(language, tag.es, tag.en, tag.pt);
                return (
                  <StealthChoiceChip
                    key={tag.id}
                    type="button"
                    size="sm"
                    selected={selectedTags.includes(label)}
                    onClick={() => toggleTag(label)}
                  >
                    {label}
                  </StealthChoiceChip>
                );
              })}
            </div>
          </div>

          <BrutalistTextarea
            label={pickLang(
              language,
              `Tu experiencia (${content.length}/180)`,
              `Your experience (${content.length}/180)`,
              `Sua experiência (${content.length}/180)`
            )}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            maxLength={180}
            rows={3}
            placeholder={pickLang(
              language,
              "Ej: Excelente onda, muy respetuoso y cero vueltas.",
              "E.g. Great vibe, very respectful and easygoing.",
              "Ex: Energia incrível, muito respeitoso e direto ao ponto."
            )}
          />
        </form>
      </TacticalBottomSheet>
    </>
  );
};
