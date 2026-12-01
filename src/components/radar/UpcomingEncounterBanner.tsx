"use client";

import React, { useState, useMemo } from "react";
import { useRouter } from "@/lib/navigation/router";
import { useDiary, useSettings, useChat } from "@/context/VesselContext";
import { Calendar, MessageCircle, CheckCircle2, X } from "lucide-react";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { getLocalTodayIso } from "@/lib/calendar/dateLocale";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import { pickLang } from "@/lib/i18n/translations";
import { BrutalistButton, StealthCard, TacticalBadge } from "@/components/ui";

export const UpcomingEncounterBanner: React.FC = () => {
  const router = useRouter();
  const { diaryEntries, openCreateDiaryModal } = useDiary();
  const { language } = useSettings();
  const { setActiveChatProfileId } = useChat();

  const [dismissedId, setDismissedId] = useState<string | null>(null);

  const nextEncounter = useMemo(() => {
    const todayIso = getLocalTodayIso();
    const upcoming = diaryEntries
      .filter((entry) => entry.isUpcoming && entry.date >= todayIso)
      .sort((a, b) => {
        const dtA = `${a.date}T${a.time || "00:00"}`;
        const dtB = `${b.date}T${b.time || "00:00"}`;
        return dtA.localeCompare(dtB);
      });
    return upcoming[0] || null;
  }, [diaryEntries]);

  if (!nextEncounter || dismissedId === nextEncounter.id) {
    return null;
  }

  const todayIso = getLocalTodayIso();
  const isToday = nextEncounter.date === todayIso;
  const dateLabel = isToday
    ? pickLang(language, "Hoy", "Today", "Hoje")
    : nextEncounter.date.slice(5).replace("-", "/");

  return (
    <StealthCard
      tone="glass"
      padding="sm"
      radius="lg"
      role="region"
      aria-label={pickLang(
        language,
        "Próxima cita agendada",
        "Upcoming scheduled encounter",
        "Próximo encontro agendado"
      )}
      className="w-full flex items-center justify-between gap-2 shadow-card select-none text-glass-primary"
    >
      <div className="flex items-center gap-2 min-w-0">
        <TacticalBadge
          variant="blood"
          size="xs"
          pulse
          icon={<Calendar className="w-3 h-3" aria-hidden="true" />}
        >
          {dateLabel}
          {nextEncounter.time ? ` ${nextEncounter.time} hs` : ""}
        </TacticalBadge>
        <div className="flex items-center gap-1.5 text-xs font-sans min-w-0 truncate">
          <span className="text-glass-primary font-bold truncate">
            {nextEncounter.person.codename}
          </span>
          {nextEncounter.location?.name && (
            <>
              <span className="text-glass-muted hidden sm:inline" aria-hidden="true">
                ·
              </span>
              <span className="text-glass-secondary truncate hidden sm:inline">
                {nextEncounter.location.name}
              </span>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1.5 flex-shrink-0">
        {nextEncounter.person.profileId && (
          <BrutalistButton
            type="button"
            variant="ghost"
            size="compact"
            soundEffect="none"
            onClick={() => {
              const targetId = nextEncounter.person.profileId!;
              audioEngine.playPulse();
              setActiveChatProfileId(targetId);
              safeStartViewTransition(() => {
                router.push(`/chat/${targetId}`);
              });
            }}
            className="!px-2.5 !py-1.5 min-h-[44px] !rounded-xl satin-well-input hover:brightness-110 border-0 text-glass-primary text-xs font-sans font-semibold flex items-center gap-1.5"
            title={pickLang(
              language,
              "Abrir chat con el contacto",
              "Open chat with contact",
              "Abrir chat com o contato"
            )}
          >
            <MessageCircle
              className="w-3.5 h-3.5 text-[var(--vessel-accent-ink)]"
              aria-hidden="true"
            />
            <span className="hidden xs:inline">Chat</span>
          </BrutalistButton>
        )}

        <BrutalistButton
          type="button"
          variant="danger"
          size="compact"
          soundEffect="none"
          onClick={() => {
            audioEngine.playPulse();
            openCreateDiaryModal(
              nextEncounter.person.profileId,
              nextEncounter.id
            );
            safeStartViewTransition(() => {
              router.push("/diary/new");
            });
          }}
          className="!px-3 !py-1.5 min-h-[44px] !rounded-xl text-xs font-sans font-semibold flex items-center gap-1.5 shadow-sm"
          title={pickLang(
            language,
            "Ver o confirmar cita en Agenda",
            "View or confirm encounter in Diary",
            "Ver ou confirmar encontro na Agenda"
          )}
        >
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{pickLang(language, "Cita", "Details", "Encontro")}</span>
        </BrutalistButton>

        <BrutalistButton
          type="button"
          variant="ghost"
          size="icon"
          soundEffect="none"
          onClick={() => setDismissedId(nextEncounter.id)}
          aria-label={pickLang(
            language,
            "Ocultar recordatorio de cita",
            "Dismiss encounter reminder",
            "Ocultar lembrete de encontro"
          )}
          className="!rounded-xl text-glass-secondary hover:text-glass-primary"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </BrutalistButton>
      </div>
    </StealthCard>
  );
};
