"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "@/lib/navigation/router";
import {
  MessageSquareHeart,
  ShieldCheck,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Settings2,
} from "lucide-react";
import {
  EncounterTestimonial,
  SupportedLanguage,
  VesselProfile,
} from "@/types/vessel";
import {
  useAuth,
  useChatOptional,
  useDiary,
  usePact,
} from "@/context/VesselContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import { pickLang } from "@/lib/i18n/localize";
import { subscribeToPublicTestimonialsForProfile } from "@/lib/firebase/testimonialService";
import { canLeaveTestimonialForUser } from "@/lib/testimonials/eligibility";
import { WriteTestimonialSheet } from "@/components/testimonials/WriteTestimonialSheet";
import {
  BrutalistButton,
  StealthCard,
  TacticalBadge,
} from "@/components/ui";

export interface ProfileTestimonialsCardProps {
  profile: VesselProfile;
  language: SupportedLanguage;
}

/**
 * ProfileTestimonialsCard — Muestra testimonios aprobados bajo Doble Consentimiento
 * (sincronizados en vivo desde Firestore) y habilita dejar uno tras Pacto o chat bilateral.
 */
export const ProfileTestimonialsCard: React.FC<ProfileTestimonialsCardProps> = ({
  profile,
  language,
}) => {
  const router = useRouter();
  const { currentUserUid } = useAuth();
  const diary = useDiary();
  const chat = useChatOptional();
  const pactCtx = usePact();

  const validatedEncounters = useMemo(
    () => diary?.validatedEncounters || {},
    [diary?.validatedEncounters]
  );
  const myReceivedTestimonials = useMemo(
    () => diary?.myReceivedTestimonials || [],
    [diary?.myReceivedTestimonials]
  );
  const pacts = useMemo(() => pactCtx?.pacts || {}, [pactCtx?.pacts]);

  const [cloudPublicTestimonials, setCloudPublicTestimonials] = useState<
    EncounterTestimonial[]
  >([]);
  const [showAll, setShowAll] = useState(false);
  const [isWriteOpen, setIsWriteOpen] = useState(false);

  useEffect(() => {
    if (profile.isCurrentUser || !profile.id) return;
    const unsub = subscribeToPublicTestimonialsForProfile(
      profile.id,
      (approved) => {
        setCloudPublicTestimonials(approved);
      }
    );
    return () => unsub();
  }, [profile.id, profile.isCurrentUser]);

  const approvedTestimonials = useMemo(() => {
    const map = new Map<string, EncounterTestimonial>();
    for (const item of profile.testimonials || []) {
      if (item?.status === "approved") {
        map.set(item.id, item);
      }
    }
    for (const item of cloudPublicTestimonials) {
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
  }, [
    profile.testimonials,
    profile.isCurrentUser,
    cloudPublicTestimonials,
    myReceivedTestimonials,
  ]);

  const verifiedCount = Math.max(
    profile.totalEncountersVerified || 0,
    approvedTestimonials.length
  );

  const threadMessages = useMemo(
    () => chat?.chatMessages?.[profile.id] || [],
    [chat?.chatMessages, profile.id]
  );
  const eligibility = useMemo(
    () =>
      canLeaveTestimonialForUser({
        profileId: profile.id,
        currentUserId: currentUserUid,
        messages: threadMessages,
        pacts,
        validatedEncounters,
      }),
    [profile.id, currentUserUid, threadMessages, pacts, validatedEncounters]
  );

  const canLeaveTestimonial = !profile.isCurrentUser && eligibility.eligible;
  const visibleTestimonials = showAll
    ? approvedTestimonials
    : approvedTestimonials.slice(0, 2);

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
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="font-semibold text-glass-primary truncate">
                      {item.authorCodename}
                    </span>
                    {item.validationMethod === "pact_completed" && (
                      <TacticalBadge variant="emerald" size="xs">
                        {pickLang(language, "Encuentro pactado", "Pact verified", "Encontro pactado")}
                      </TacticalBadge>
                    )}
                  </div>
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
              "Todavía sin testimonios públicos. Solo aparecen si el perfil los aprueba.",
              "No public testimonials yet. They only appear if the profile owner approves them.",
              "Ainda sem depoimentos públicos. Eles só aparecem se o dono do perfil aprovar."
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
                "Chateá mutuamente o pactá un encuentro para poder dejar un testimonio (siempre con aprobación del perfil).",
                "Chat mutually or complete a meetup pact to leave a testimonial (always requires profile approval).",
                "Converse mutuamente ou feche um encontro para deixar um depoimento (sempre com aprovação do perfil)."
              )}
            </span>
          </p>
        )}
      </StealthCard>

      <WriteTestimonialSheet
        isOpen={isWriteOpen}
        onClose={() => setIsWriteOpen(false)}
        targetProfile={{ id: profile.id, codename: profile.codename }}
        validationMethod={eligibility.method}
        language={language}
      />
    </>
  );
};
