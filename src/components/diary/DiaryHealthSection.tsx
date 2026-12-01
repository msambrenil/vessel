"use client";

import React, { useMemo } from "react";
import {
  Building2,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Droplets,
  HeartHandshake,
  Lock,
  PhoneCall,
  Pill,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  DoxyPepTracker,
  VesselProfile,
  DiaryEntry,
  SupportedLanguage,
} from "@/types/vessel";
import { MyProfileState } from "@/context/VesselContext";
import { DoxyPepTrackerCard } from "./DoxyPepTrackerCard";
import {
  AlertBanner,
  BrutalistButton,
  DisclosurePanel,
  EmptyState,
  InfoMetricTile,
  SectionHeroHeader,
  StealthCard,
  TacticalBadge,
} from "@/components/ui";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  getLocalTodayIso,
  getDaysUntilDate,
  formatDiaryDateDisplay,
} from "@/lib/calendar/dateLocale";
import { pickLang, TranslationType } from "@/lib/i18n/translations";
import {
  getSystemControlState,
  subscribeToSystemControl,
} from "@/lib/version/systemControlService";

interface DiaryHealthSectionProps {
  doxyPepTrackers: DoxyPepTracker[];
  addDoxyPepTracker: (encounter: {
    partnerCodename: string;
    encounterDate: string;
    encounterTime: string;
  }) => void;
  openItsExposureModal: () => void;
  myProfile: MyProfileState | VesselProfile;
  diaryEntries?: DiaryEntry[];
  toggleHealthReminderResolved?: (id: string) => void;
  defaultGuidelinesOpen?: boolean;
  language: SupportedLanguage;
  t: TranslationType;
}

/**
 * DiaryHealthSection — Módulo Desacoplado de Salud Sexual, Prevención y Cuidados.
 * Ordenado por urgencia clínica: Botiquín Doxy-PEP (72h), Control PrEP (90 días),
 * Alerta Anónima de ETS y Pautas de Cuidado en DisclosurePanel.
 */
export const DiaryHealthSection: React.FC<DiaryHealthSectionProps> = ({
  doxyPepTrackers,
  addDoxyPepTracker,
  openItsExposureModal,
  myProfile,
  diaryEntries = [],
  toggleHealthReminderResolved,
  defaultGuidelinesOpen = false,
  language,
  t,
}) => {
  const [isAlertFeatureEnabled, setIsAlertFeatureEnabled] =
    React.useState(false);

  React.useEffect(() => {
    let active = true;
    getSystemControlState().then((state) => {
      if (active) {
        setIsAlertFeatureEnabled(
          Boolean(state.featureFlags?.anonymousStiAlertEnabled)
        );
      }
    });
    const unsub = subscribeToSystemControl((state) => {
      if (active) {
        setIsAlertFeatureEnabled(
          Boolean(state.featureFlags?.anonymousStiAlertEnabled)
        );
      }
    });
    return () => {
      active = false;
      unsub();
    };
  }, []);

  const nextHealthReminder = useMemo(() => {
    const activeReminders = diaryEntries
      .filter(
        (e) =>
          e.healthRoutineReminder?.enabled &&
          !e.healthRoutineReminder?.isResolved &&
          e.healthRoutineReminder?.dueDate
      )
      .sort((a, b) =>
        a.healthRoutineReminder!.dueDate > b.healthRoutineReminder!.dueDate
          ? 1
          : -1
      );
    return activeReminders[0] || null;
  }, [diaryEntries]);

  const nextCheckupLabel = useMemo(() => {
    if (!nextHealthReminder?.healthRoutineReminder?.dueDate) {
      return pickLang(language, "En 45 días", "In 45 days", "Em 45 dias");
    }
    const days = getDaysUntilDate(nextHealthReminder.healthRoutineReminder.dueDate);
    if (days < 0) {
      return pickLang(
        language,
        `Vencido (${Math.abs(days)}d)`,
        `Overdue (${Math.abs(days)}d)`,
        `Atrasado (${Math.abs(days)}d)`
      );
    }
    if (days === 0) return pickLang(language, "Hoy", "Today", "Hoje");
    const dateStr = formatDiaryDateDisplay(
      nextHealthReminder.healthRoutineReminder.dueDate,
      language
    );
    return pickLang(
      language,
      `En ${days} días (${dateStr})`,
      `In ${days} days (${dateStr})`,
      `Em ${days} dias (${dateStr})`
    );
  }, [nextHealthReminder, language]);

  const handleCreateDoxyPep = () => {
    addDoxyPepTracker({
      partnerCodename: pickLang(
        language,
        "Contacto del encuentro",
        "Encounter contact",
        "Contato do encontro"
      ),
      encounterDate: getLocalTodayIso(),
      encounterTime: new Date().toTimeString().slice(0, 5),
    });
    audioEngine.playPulse();
  };

  const isPrepActive = Boolean(myProfile.hivStatus?.includes("PrEP"));

  const guidelines = [
    {
      id: "hydration",
      icon: <Droplets className="w-4 h-4 text-[var(--vessel-accent-ink)]" />,
      title: pickLang(
        language,
        "Hidratación y sales",
        "Hydration & electrolytes",
        "Hidratação e eletrólitos"
      ),
      body: pickLang(
        language,
        "Tomá agua en sorbos regulares. Si el encuentro se extiende, sumá bebidas isotónicas para cuidarte mejor.",
        "Sip water regularly. For longer sessions, add electrolyte drinks to stay well hydrated.",
        "Tome água em goles regulares. Se o encontro se estender, adicione isotônicos para se cuidar melhor."
      ),
    },
    {
      id: "consent",
      icon: (
        <HeartHandshake className="w-4 h-4 text-[var(--vessel-sage-ink)]" />
      ),
      title: pickLang(
        language,
        "Consentimiento continuo",
        "Ongoing consent",
        "Consentimento contínuo"
      ),
      body: pickLang(
        language,
        "Un 'sí' inicial no es definitivo. Chequeá cómo se siente la otra persona y comunicá tus límites con claridad.",
        "An initial yes is not permanent. Check in regularly and communicate your boundaries clearly.",
        "Um 'sim' inicial não é definitivo. Cheque como a outra pessoa está se sentindo e comunique seus limites."
      ),
    },
    {
      id: "spacing",
      icon: <Clock className="w-4 h-4 text-[var(--vessel-amber-ink)]" />,
      title: pickLang(
        language,
        "Tiempos y descanso",
        "Timing & rest",
        "Tempos e descanso"
      ),
      body: pickLang(
        language,
        "Escuchá a tu cuerpo, evitá apuros y tomate pausas para descansar entre encuentros.",
        "Listen to your body, avoid rushing, and take regular breaks to rest.",
        "Escute seu corpo, evite pressa e faça pausas para descansar entre os encontros."
      ),
    },
    {
      id: "helpline",
      icon: (
        <PhoneCall className="w-4 h-4 text-[var(--vessel-crimson-ink)]" />
      ),
      title: pickLang(
        language,
        "Línea de auxilio 24h",
        "24/7 Helpline",
        "Ajuda 24h"
      ),
      body: pickLang(
        language,
        "Ante cualquier urgencia médica o consulta en Argentina, llamá al 107 (SAME) o al 0800-222-3444.",
        "For medical emergencies in Argentina, call 107 (SAME) or 0800-222-3444.",
        "Em caso de urgência médica ou dúvida, ligue para 192 / 107 ou 136 / 0800-222-3444."
      ),
    },
  ];

  return (
    <div className="space-y-4 animate-fade-in text-glass-primary">
      {/* 1. BOTIQUÍN CLÍNICO DOXY-PEP (72H) */}
      <StealthCard
        tone="card"
        padding="md"
        radius="lg"
        elevated={false}
        testId="health-doxypep-card"
        className="space-y-4"
      >
        <SectionHeroHeader
          compact
          variant="mint"
          icon={<Pill className="w-5 h-5" />}
          title={
            t?.diary?.doxyPepTitle ||
            pickLang(
              language,
              "Botiquín Doxy-PEP",
              "Doxy-PEP Kit",
              "Kit Doxy-PEP"
            )
          }
          tag={pickLang(
            language,
            "Ventana 72h",
            "72h Window",
            "Janela 72h"
          )}
          subtitle={
            t?.diary?.doxyPepSub ||
            pickLang(
              language,
              "Seguimiento post-exposición dentro de las 72 hs",
              "Post-exposure tracking within 72 hours",
              "Acompanhamento pós-exposição em até 72h"
            )
          }
          actions={
            <BrutalistButton
              type="button"
              variant="mint"
              size="sm"
              onClick={handleCreateDoxyPep}
              className="min-h-[44px]"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>
                {pickLang(
                  language,
                  "Nuevo recordatorio",
                  "New reminder",
                  "Novo lembrete"
                )}
              </span>
            </BrutalistButton>
          }
        />

        {doxyPepTrackers.length > 0 ? (
          <div className="space-y-3">
            {doxyPepTrackers.map((tracker) => (
              <DoxyPepTrackerCard key={tracker.id} tracker={tracker} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<ShieldCheck className="w-6 h-6" />}
            iconTone="emerald"
            title={pickLang(
              language,
              "Sin seguimientos Doxy-PEP activos",
              "No active Doxy-PEP trackers",
              "Nenhum acompanhamento Doxy-PEP ativo"
            )}
            description={pickLang(
              language,
              "La profilaxis post-exposición con Doxiciclina (200 mg) es más efectiva dentro de las 24 hs y hasta 72 hs después de un encuentro.",
              "Post-exposure prophylaxis with Doxycycline (200 mg) is most effective when taken within 24h to 72h after an encounter.",
              "A profilaxia pós-exposição com Doxiciclina (200 mg) é mais eficaz tomada em até 24h e até 72h após o encontro."
            )}
            actions={
              <BrutalistButton
                type="button"
                variant="mint"
                size="sm"
                onClick={handleCreateDoxyPep}
                className="min-h-[44px]"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>
                  {pickLang(
                    language,
                    "Iniciar seguimiento Doxy-PEP (72h)",
                    "Start Doxy-PEP Tracker (72h)",
                    "Iniciar Doxy-PEP (72h)"
                  )}
                </span>
              </BrutalistButton>
            }
          />
        )}
      </StealthCard>

      {/* 2. CONTROL & CALENDARIO PrEP (90 DÍAS) */}
      <StealthCard
        tone="card"
        padding="md"
        radius="lg"
        elevated={false}
        testId="health-prep-card"
        className="space-y-4"
      >
        <SectionHeroHeader
          compact
          variant="violet"
          icon={<ShieldCheck className="w-5 h-5" />}
          title={pickLang(
            language,
            "Control & Calendario PrEP",
            "PrEP Tracking & Calendar",
            "Controle & Calendário PrEP"
          )}
          tag={pickLang(
            language,
            "Ciclo 90 días",
            "90-day cycle",
            "Ciclo 90 dias"
          )}
          subtitle={pickLang(
            language,
            "Monitoreo preventivo trimestral, adherencia y recordatorio de laboratorio",
            "Quarterly preventive monitoring, adherence, and lab reminders",
            "Acompanhamento preventivo trimestral, adesão e lembrete de exames"
          )}
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <InfoMetricTile
            icon={<ShieldCheck className="w-4 h-4" />}
            label={pickLang(
              language,
              "Pauta terapéutica",
              "Regimen",
              "Esquema atual"
            )}
            value={
              isPrepActive
                ? pickLang(
                    language,
                    "PrEP diaria activa",
                    "Daily PrEP active",
                    "PrEP diária ativa"
                  )
                : pickLang(
                    language,
                    "PrEP no registrada",
                    "No PrEP registered",
                    "PrEP não registrada"
                  )
            }
            sublabel={pickLang(
              language,
              "Protección comprobada >99%",
              "Verified protection >99%",
              "Proteção comprovada >99%"
            )}
            tone={isPrepActive ? "emerald" : "default"}
          />

          <div className="space-y-2 flex flex-col">
            <InfoMetricTile
              icon={<CalendarCheck className="w-4 h-4" />}
              label={pickLang(
                language,
                "Próximo chequeo clínico",
                "Next lab checkup",
                "Próximo exame de rotina"
              )}
              value={nextCheckupLabel}
              sublabel={pickLang(
                language,
                "VIH · Creatinina · Sífilis · VHB/VHC",
                "HIV · Creatinine · Syphilis · HBV/HCV",
                "HIV · Creatinina · Sífilis · Hepatites"
              )}
              tone="amber"
              className="flex-1"
            />
            {nextHealthReminder && toggleHealthReminderResolved && (
              <BrutalistButton
                type="button"
                variant="mint"
                size="xs"
                onClick={() => {
                  toggleHealthReminderResolved(nextHealthReminder.id);
                  audioEngine.playPulse();
                }}
                className="w-full min-h-[38px]"
              >
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {pickLang(
                    language,
                    "Marcar chequeo realizado",
                    "Mark lab completed",
                    "Marcar exame realizado"
                  )}
                </span>
              </BrutalistButton>
            )}
          </div>

          <InfoMetricTile
            icon={<Building2 className="w-4 h-4" />}
            label={pickLang(
              language,
              "Stock y cobertura",
              "Prescription & stock",
              "Estoque e cobertura"
            )}
            value={pickLang(
              language,
              "Vigente (Hospital / Centro)",
              "Valid (Public Health)",
              "Ativo (Rede Pública / SUS)"
            )}
            sublabel={pickLang(
              language,
              "Acceso gratuito Ley Nacional",
              "Free national coverage",
              "Acesso gratuito na rede pública"
            )}
            tone="violet"
          />
        </div>
      </StealthCard>

      {/* 3. ALERTA ANÓNIMA DE EXPOSICIÓN A ETS / IST */}
      <StealthCard
        tone="card"
        padding="md"
        radius="lg"
        elevated={false}
        testId="health-sti-alert-card"
        className="space-y-3.5"
      >
        <SectionHeroHeader
          compact
          variant="blood"
          icon={<ShieldAlert className="w-5 h-5" />}
          title={pickLang(
            language,
            "Aviso anónimo ETS · 100% Anónima",
            "Anonymous STI Exposure Alert",
            "Aviso anônimo de IST · 100% Anônimo"
          )}
          tag={pickLang(
            language,
            "Protección colectiva",
            "Community care",
            "Cuidado coletivo"
          )}
          subtitle={pickLang(
            language,
            "Avisá a tus contactos recientes para que puedan testearse a tiempo sin revelar tu identidad",
            "Notify recent partners so they can get tested in time without revealing your identity",
            "Avise seus contatos recentes para que possam fazer exames a tempo sem revelar sua identidade"
          )}
        />

        <AlertBanner
          tone="danger"
          icon={<Lock className="w-4 h-4" />}
          title={pickLang(
            language,
            "Cero estigma, privacidad criptográfica total",
            "Zero stigma, complete cryptographic privacy",
            "Zero estigma, privacidade criptográfica total"
          )}
          description={pickLang(
            language,
            "VESSEL envía un aviso anónimo a los perfiles con los que registraste encuentros en los últimos 30 días. Nunca revela tu nombre, perfil ni fecha exacta.",
            "VESSEL sends an anonymous alert to partners you logged in the last 30 days. Neither your name, profile, nor exact date is ever revealed.",
            "O VESSEL envia um aviso anônimo aos perfis com quem você teve encontros nos últimos 30 dias. Nunca revela seu nome, perfil ou data exata."
          )}
          actions={
            <BrutalistButton
              type="button"
              variant="crimson"
              size="sm"
              onClick={() => {
                openItsExposureModal();
                audioEngine.playPulse();
              }}
              className="min-h-[44px] shrink-0"
            >
              <ShieldAlert className="w-4 h-4" aria-hidden="true" />
              <span>
                {pickLang(
                  language,
                  "Emitir Alerta Anónima",
                  "Broadcast Anonymous Alert",
                  "Enviar Aviso Anônimo"
                )}
              </span>
              {!isAlertFeatureEnabled && (
                <TacticalBadge variant="amber" size="xs">
                  {pickLang(language, "En pausa", "Paused", "Em pausa")}
                </TacticalBadge>
              )}
            </BrutalistButton>
          }
        />
      </StealthCard>

      {/* 4. PAUTAS DE CUIDADO Y REDUCCIÓN DE DAÑOS */}
      <DisclosurePanel
        tone="neutral"
        defaultOpen={defaultGuidelinesOpen}
        testId="health-care-guidelines-disclosure"
        icon={
          <Sparkles
            className="w-4 h-4 text-[var(--vessel-amber-ink)]"
            aria-hidden="true"
          />
        }
        summary={pickLang(
          language,
          "Pautas de cuidado y reducción de daños",
          "Care & Harm Reduction Guidelines",
          "Dicas de cuidado e redução de danos"
        )}
        badge={
          <TacticalBadge variant="neutral" size="xs">
            {pickLang(language, "4 pautas", "4 tips", "4 dicas")}
          </TacticalBadge>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {guidelines.map((item) => (
            <StealthCard
              key={item.id}
              tone="deep"
              padding="sm"
              radius="md"
              elevated={false}
              className="space-y-1.5"
            >
              <div className="flex items-center gap-2 font-sans font-semibold text-xs text-glass-primary">
                <span aria-hidden="true" className="shrink-0">
                  {item.icon}
                </span>
                <span>{item.title}</span>
              </div>
              <p className="text-xs font-sans text-glass-secondary leading-relaxed">
                {item.body}
              </p>
            </StealthCard>
          ))}
        </div>
      </DisclosurePanel>
    </div>
  );
};
