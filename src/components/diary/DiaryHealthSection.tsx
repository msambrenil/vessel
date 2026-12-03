"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Building2,
  CalendarCheck,
  CheckCircle2,
  Edit3,
  Lock,
  Pill,
  Plus,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import {
  DoxyPepTracker,
  VesselProfile,
  DiaryEntry,
  SupportedLanguage,
  PrepControlState,
  PrepRegimenType,
  HivStatusType,
} from "@/types/vessel";
import { MyProfileState } from "@/context/VesselContext";
import { DoxyPepTrackerCard } from "./DoxyPepTrackerCard";
import {
  BrutalistButton,
  BrutalistInput,
  EmptyState,
  InfoMetricTile,
  SectionBlockHeader,
  StealthCard,
  StealthChoiceChip,
  TacticalBadge,
} from "@/components/ui";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  getLocalTodayIso,
  getDaysUntilDate,
  formatDiaryDateDisplay,
} from "@/lib/calendar/dateLocale";
import { pickLang } from "@/lib/i18n/localize";
import type { TranslationType } from "@/lib/i18n/types";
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
  prepControl?: PrepControlState | null;
  onSavePrepControl?: (updates: Partial<PrepControlState>) => void;
  onMarkPrepCheckupCompleted?: () => void;
  onUpdateHivStatus?: (hivStatus: HivStatusType) => void;
  language: SupportedLanguage;
  t: TranslationType;
}

function addDaysToTodayIso(days: number): string {
  const todayIso = getLocalTodayIso();
  const d = new Date(`${todayIso}T12:00:00`);
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

/**
 * DiaryHealthSection — Módulo Desacoplado de Salud Sexual y Prevención.
 * Ordenado por urgencia clínica: Botiquín Doxy-PEP (72h), Control PrEP (90 días)
 * y Alerta Anónima de ETS.
 */
export const DiaryHealthSection: React.FC<DiaryHealthSectionProps> = ({
  doxyPepTrackers,
  addDoxyPepTracker,
  openItsExposureModal,
  myProfile,
  diaryEntries = [],
  toggleHealthReminderResolved,
  prepControl,
  onSavePrepControl,
  onMarkPrepCheckupCompleted,
  onUpdateHivStatus,
  language,
  t,
}) => {
  const [isAlertFeatureEnabled, setIsAlertFeatureEnabled] = useState(false);

  // Estado local de fallback para renders aislados sin DiaryContext
  const [localPrepControl, setLocalPrepControl] = useState<PrepControlState | null>(
    prepControl ?? null
  );
  useEffect(() => {
    if (prepControl !== undefined) {
      setLocalPrepControl(prepControl);
    }
  }, [prepControl]);

  const effectivePrepControl = prepControl !== undefined ? prepControl : localPrepControl;
  const profileHasPrep = Boolean(myProfile.hivStatus?.includes("PrEP"));

  const [isPrepFormOpen, setIsPrepFormOpen] = useState(false);
  const [prepRegimenInput, setPrepRegimenInput] = useState<PrepRegimenType>(
    effectivePrepControl?.regimen ?? (profileHasPrep ? "daily" : "daily")
  );
  const [prepDateInput, setPrepDateInput] = useState<string>(
    effectivePrepControl?.nextCheckupDate || addDaysToTodayIso(90)
  );
  const [prepCoverageInput, setPrepCoverageInput] = useState<string>(
    effectivePrepControl?.coverageSource || "Hospital / Centro público"
  );
  const [prepPillsInput, setPrepPillsInput] = useState<string>(
    effectivePrepControl?.pillsRemaining !== undefined
      ? String(effectivePrepControl.pillsRemaining)
      : ""
  );
  const [prepSavedNotice, setPrepSavedNotice] = useState<string | null>(null);

  const openPrepForm = () => {
    setPrepSavedNotice(null);
    setPrepRegimenInput(effectivePrepControl?.regimen ?? (profileHasPrep ? "daily" : "daily"));
    setPrepDateInput(effectivePrepControl?.nextCheckupDate || addDaysToTodayIso(90));
    setPrepCoverageInput(effectivePrepControl?.coverageSource || "Hospital / Centro público");
    setPrepPillsInput(
      effectivePrepControl?.pillsRemaining !== undefined
        ? String(effectivePrepControl.pillsRemaining)
        : ""
    );
    setIsPrepFormOpen(true);
    audioEngine.playPulse();
  };

  useEffect(() => {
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

  const effectiveDueDate =
    effectivePrepControl?.nextCheckupDate ||
    nextHealthReminder?.healthRoutineReminder?.dueDate ||
    "";

  const nextCheckupLabel = useMemo(() => {
    if (!effectiveDueDate) {
      return pickLang(
        language,
        "Sin fecha registrada",
        "No date scheduled",
        "Sem data registrada"
      );
    }
    const days = getDaysUntilDate(effectiveDueDate);
    if (days < 0) {
      return pickLang(
        language,
        `Vencido (${Math.abs(days)}d)`,
        `Overdue (${Math.abs(days)}d)`,
        `Atrasado (${Math.abs(days)}d)`
      );
    }
    if (days === 0) return pickLang(language, "Hoy", "Today", "Hoje");
    const dateStr = formatDiaryDateDisplay(effectiveDueDate, language);
    return pickLang(
      language,
      `En ${days} días (${dateStr})`,
      `In ${days} days (${dateStr})`,
      `Em ${days} dias (${dateStr})`
    );
  }, [effectiveDueDate, language]);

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

  const handleSavePrepSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedPills = prepPillsInput.trim() ? Number(prepPillsInput.trim()) : undefined;
    const cleanPills =
      parsedPills !== undefined && Number.isFinite(parsedPills) && parsedPills >= 0
        ? Math.floor(parsedPills)
        : undefined;

    const payload: PrepControlState = {
      regimen: prepRegimenInput,
      nextCheckupDate: prepDateInput || addDaysToTodayIso(90),
      lastCheckupDate: effectivePrepControl?.lastCheckupDate,
      coverageSource:
        prepCoverageInput.trim() ||
        pickLang(
          language,
          "Hospital / Centro público",
          "Public Health Center",
          "Rede Pública / SUS"
        ),
      pillsRemaining: cleanPills,
      updatedAt: new Date().toISOString(),
    };

    if (onSavePrepControl) {
      onSavePrepControl(payload);
    } else {
      setLocalPrepControl(payload);
    }

    if (onUpdateHivStatus) {
      if (prepRegimenInput === "daily" || prepRegimenInput === "on_demand") {
        onUpdateHivStatus("Negativo en PrEP");
      } else if (myProfile.hivStatus === "Negativo en PrEP") {
        onUpdateHivStatus("VIH Negativo");
      }
    }

    setIsPrepFormOpen(false);
    setPrepSavedNotice(
      pickLang(
        language,
        "Registro PrEP guardado",
        "PrEP record saved",
        "Registro PrEP salvo"
      )
    );
    audioEngine.playPulse();
  };

  const handleCompletePrepCheckup = () => {
    if (nextHealthReminder && toggleHealthReminderResolved) {
      toggleHealthReminderResolved(nextHealthReminder.id);
    }
    if (onMarkPrepCheckupCompleted) {
      onMarkPrepCheckupCompleted();
    } else {
      const todayIso = getLocalTodayIso();
      setLocalPrepControl((prev) => ({
        regimen: prev?.regimen ?? (profileHasPrep ? "daily" : "daily"),
        nextCheckupDate: addDaysToTodayIso(90),
        lastCheckupDate: todayIso,
        coverageSource: prev?.coverageSource ?? "Hospital / Centro público",
        pillsRemaining: prev?.pillsRemaining,
        updatedAt: new Date().toISOString(),
      }));
    }
    setPrepSavedNotice(
      pickLang(
        language,
        "Chequeo marcado como realizado (+90 días)",
        "Checkup marked completed (+90 days)",
        "Exame marcado como realizado (+90 dias)"
      )
    );
    audioEngine.playPulse();
  };

  const resolvedRegimen: PrepRegimenType = effectivePrepControl
    ? effectivePrepControl.regimen
    : profileHasPrep
    ? "daily"
    : "none";

  const isPrepRegistered = Boolean(effectivePrepControl || profileHasPrep);
  const isPrepActive = resolvedRegimen !== "none";

  const regimenTitle =
    resolvedRegimen === "daily"
      ? pickLang(language, "PrEP diaria activa", "Daily PrEP active", "PrEP diária ativa")
      : resolvedRegimen === "on_demand"
      ? pickLang(language, "PrEP a demanda (2-1-1)", "On-demand PrEP (2-1-1)", "PrEP sob demanda (2-1-1)")
      : pickLang(language, "PrEP no registrada", "No PrEP registered", "PrEP não registrada");

  const coverageDisplay =
    effectivePrepControl?.coverageSource ||
    (profileHasPrep
      ? pickLang(language, "Vigente (Hospital / Centro)", "Valid (Public Health)", "Ativo (Rede Pública / SUS)")
      : pickLang(language, "Sin configurar", "Not configured", "Não configurado"));

  const coverageSublabel =
    effectivePrepControl?.pillsRemaining !== undefined && effectivePrepControl.pillsRemaining > 0
      ? pickLang(
          language,
          `${effectivePrepControl.pillsRemaining} comprimidos en stock`,
          `${effectivePrepControl.pillsRemaining} pills in stock`,
          `${effectivePrepControl.pillsRemaining} comprimidos em estoque`
        )
      : pickLang(
          language,
          "Acceso gratuito Ley Nacional",
          "Free national coverage",
          "Acesso gratuito na rede pública"
        );

  const coverageOptions = [
    pickLang(language, "Hospital / Centro público", "Public Health Center", "Rede Pública / SUS"),
    pickLang(language, "Obra social / Prepaga", "Health Insurance", "Plano de saúde"),
    pickLang(language, "Particular", "Private / Out of pocket", "Particular"),
  ];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start animate-fade-in text-glass-primary select-none">
      {/* 1. BOTIQUÍN CLÍNICO DOXY-PEP (72H) */}
      <StealthCard
        as="section"
        tone="card"
        padding="md"
        radius="xl"
        elevated={false}
        testId="health-doxypep-card"
        className="space-y-4 xl:col-span-5"
      >
        <SectionBlockHeader
          tone="emerald"
          icon={<Pill className="w-4.5 h-4.5" />}
          title={
            t?.diary?.doxyPepTitle ||
            pickLang(
              language,
              "Botiquín Doxy-PEP",
              "Doxy-PEP Kit",
              "Kit Doxy-PEP"
            )
          }
          badge={
            <TacticalBadge variant="emerald" size="xs">
              {pickLang(language, "Ventana 72h", "72h Window", "Janela 72h")}
            </TacticalBadge>
          }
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
              size="compact"
              onClick={handleCreateDoxyPep}
              className="min-h-[40px]"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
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

        <div className="border-t border-glass-rim/25 pt-3.5">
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
        </div>
      </StealthCard>

      {/* 2. CONTROL & CALENDARIO PrEP (90 DÍAS) */}
      <StealthCard
        as="section"
        tone="card"
        padding="md"
        radius="xl"
        elevated={false}
        testId="health-prep-card"
        className="space-y-4 xl:col-span-7"
      >
        <SectionBlockHeader
          tone="primary"
          icon={<ShieldCheck className="w-4.5 h-4.5" />}
          title={pickLang(
            language,
            "Control y calendario PrEP",
            "PrEP Tracking & Calendar",
            "Controle e calendário PrEP"
          )}
          badge={
            <TacticalBadge variant="violet" size="xs">
              {pickLang(language, "Ciclo 90 días", "90-day cycle", "Ciclo 90 dias")}
            </TacticalBadge>
          }
          subtitle={pickLang(
            language,
            "Monitoreo preventivo trimestral, adherencia y recordatorio de laboratorio",
            "Quarterly preventive monitoring, adherence, and lab reminders",
            "Acompanhamento preventivo trimestral, adesão e lembrete de exames"
          )}
          actions={
            <BrutalistButton
              type="button"
              variant={isPrepFormOpen ? "secondary" : "primary"}
              size="compact"
              data-testid="prep-register-toggle-btn"
              onClick={() => {
                if (isPrepFormOpen) {
                  setIsPrepFormOpen(false);
                } else {
                  openPrepForm();
                }
              }}
              className="min-h-[40px]"
            >
              {isPrepRegistered ? (
                <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>
                {isPrepFormOpen
                  ? pickLang(language, "Cerrar", "Close", "Fechar")
                  : isPrepRegistered
                  ? pickLang(language, "Editar registro", "Edit record", "Editar registro")
                  : pickLang(language, "Registrar PrEP", "Register PrEP", "Registrar PrEP")}
              </span>
            </BrutalistButton>
          }
        />

        {prepSavedNotice && (
          <div
            role="status"
            data-testid="prep-saved-notice"
            className="p-3 rounded-[14px] bg-emerald-500/12 ring-1 ring-emerald-500/25 flex items-center gap-2 text-xs text-[var(--vessel-sage-ink)] font-semibold"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{prepSavedNotice}</span>
          </div>
        )}

        {isPrepFormOpen && (
          <form
            onSubmit={handleSavePrepSubmit}
            data-testid="prep-register-form"
            className="p-4 rounded-[18px] satin-well-input space-y-4 animate-in fade-in"
          >
            <div className="space-y-2">
              <span className="block text-xs font-semibold text-glass-primary">
                {pickLang(language, "Pauta PrEP", "PrEP Regimen", "Esquema PrEP")}
              </span>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    {
                      id: "daily",
                      label: pickLang(language, "PrEP diaria", "Daily PrEP", "PrEP diária"),
                    },
                    {
                      id: "on_demand",
                      label: pickLang(language, "A demanda (2-1-1)", "On-demand (2-1-1)", "Sob demanda (2-1-1)"),
                    },
                    {
                      id: "none",
                      label: pickLang(language, "No tomo PrEP", "Not on PrEP", "Não tomo PrEP"),
                    },
                  ] as const
                ).map((opt) => (
                  <StealthChoiceChip
                    key={opt.id}
                    selected={prepRegimenInput === opt.id}
                    variant={opt.id === "none" ? "neutral" : "emerald"}
                    size="sm"
                    onClick={() => {
                      audioEngine.playPulse();
                      setPrepRegimenInput(opt.id);
                    }}
                    data-testid={`prep-regimen-${opt.id}`}
                    className="min-h-[44px]"
                  >
                    {opt.label}
                  </StealthChoiceChip>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="space-y-2">
                <BrutalistInput
                  id="prep-next-checkup-input"
                  data-testid="prep-next-checkup-input"
                  label={pickLang(
                    language,
                    "Próximo chequeo de laboratorio",
                    "Next lab checkup",
                    "Próximo exame de laboratório"
                  )}
                  type="date"
                  value={prepDateInput}
                  onChange={(e) => setPrepDateInput(e.target.value)}
                />
                <div className="flex flex-wrap gap-2">
                  <BrutalistButton
                    type="button"
                    variant="secondary"
                    size="xs"
                    onClick={() => setPrepDateInput(addDaysToTodayIso(30))}
                    className="min-h-[36px] px-3"
                  >
                    +30 {pickLang(language, "días", "days", "dias")}
                  </BrutalistButton>
                  <BrutalistButton
                    type="button"
                    variant="secondary"
                    size="xs"
                    onClick={() => setPrepDateInput(addDaysToTodayIso(90))}
                    className="min-h-[36px] px-3"
                  >
                    +90 {pickLang(language, "días", "days", "dias")}
                  </BrutalistButton>
                </div>
              </div>

              <BrutalistInput
                id="prep-pills-input"
                data-testid="prep-pills-input"
                label={pickLang(
                  language,
                  "Stock actual (comprimidos, opcional)",
                  "Current stock (pills, optional)",
                  "Estoque atual (comprimidos, opcional)"
                )}
                type="number"
                inputMode="numeric"
                min={0}
                max={365}
                value={prepPillsInput}
                onChange={(e) => setPrepPillsInput(e.target.value)}
                placeholder="30"
              />
            </div>

            <div className="space-y-2">
              <span className="block text-xs font-semibold text-glass-primary">
                {pickLang(
                  language,
                  "Cobertura / lugar de retiro",
                  "Coverage / pickup source",
                  "Cobertura / local de retirada"
                )}
              </span>
              <div className="flex flex-wrap gap-2">
                {coverageOptions.map((option) => (
                  <StealthChoiceChip
                    key={option}
                    selected={prepCoverageInput === option}
                    variant="violet"
                    size="sm"
                    onClick={() => {
                      audioEngine.playPulse();
                      setPrepCoverageInput(option);
                    }}
                    className="min-h-[40px]"
                  >
                    {option}
                  </StealthChoiceChip>
                ))}
              </div>
              <BrutalistInput
                id="prep-coverage-input"
                data-testid="prep-coverage-input"
                type="text"
                value={prepCoverageInput}
                onChange={(e) => setPrepCoverageInput(e.target.value)}
                placeholder={pickLang(
                  language,
                  "Ej: Hospital / Centro público",
                  "E.g. Public Health Center",
                  "Ex: Rede Pública / SUS"
                )}
              />
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2 pt-1">
              <BrutalistButton
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setIsPrepFormOpen(false)}
                className="min-h-[44px]"
              >
                {pickLang(language, "Cancelar", "Cancel", "Cancelar")}
              </BrutalistButton>
              <BrutalistButton
                type="submit"
                variant="primary"
                size="sm"
                data-testid="prep-save-btn"
                className="min-h-[44px]"
              >
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>
                  {pickLang(
                    language,
                    "Guardar registro PrEP",
                    "Save PrEP record",
                    "Salvar registro PrEP"
                  )}
                </span>
              </BrutalistButton>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <InfoMetricTile
            icon={<ShieldCheck className="w-4 h-4" />}
            label={pickLang(
              language,
              "Pauta terapéutica",
              "Regimen",
              "Esquema atual"
            )}
            value={regimenTitle}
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
            {effectiveDueDate ? (
              <BrutalistButton
                type="button"
                variant="mint"
                size="xs"
                data-testid="prep-complete-checkup-btn"
                onClick={handleCompletePrepCheckup}
                className="w-full min-h-[44px]"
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
            ) : (
              <BrutalistButton
                type="button"
                variant="secondary"
                size="xs"
                data-testid="prep-schedule-checkup-btn"
                onClick={openPrepForm}
                className="w-full min-h-[44px]"
              >
                <CalendarCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {pickLang(
                    language,
                    "Programar chequeo",
                    "Schedule checkup",
                    "Agendar exame"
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
            value={coverageDisplay}
            sublabel={coverageSublabel}
            tone="violet"
          />
        </div>
      </StealthCard>

      {/* 3. ALERTA ANÓNIMA DE EXPOSICIÓN A ETS / IST */}
      <StealthCard
        as="section"
        tone="card"
        padding="md"
        radius="xl"
        elevated={false}
        testId="health-sti-alert-card"
        className="space-y-3.5 xl:col-span-12"
      >
        <SectionBlockHeader
          tone="blood"
          icon={<ShieldAlert className="w-4.5 h-4.5" />}
          title={pickLang(
            language,
            "Aviso anónimo ETS · 100% Anónimo",
            "Anonymous STI Exposure Alert",
            "Aviso anônimo de IST · 100% Anônimo"
          )}
          badge={
            <TacticalBadge variant="blood" size="xs">
              {pickLang(
                language,
                "Protección colectiva",
                "Community care",
                "Cuidado coletivo"
              )}
            </TacticalBadge>
          }
          subtitle={pickLang(
            language,
            "Avisá a tus contactos recientes para que puedan testearse a tiempo sin revelar tu identidad",
            "Notify recent partners so they can get tested in time without revealing your identity",
            "Avise seus contatos recentes para que possam fazer exames a tempo sem revelar sua identidade"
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

        <div className="flex items-start sm:items-center gap-2.5 rounded-xl bg-bloodNeon/10 px-3.5 py-2.5 text-xs font-sans text-glass-secondary leading-relaxed">
          <Lock
            className="w-3.5 h-3.5 text-[var(--vessel-crimson-ink)] shrink-0 mt-0.5 sm:mt-0"
            aria-hidden="true"
          />
          <span>
            <strong className="text-glass-primary">
              {pickLang(
                language,
                "Cero estigma, privacidad criptográfica total: ",
                "Zero stigma, complete cryptographic privacy: ",
                "Zero estigma, privacidade criptográfica total: "
              )}
            </strong>
            {pickLang(
              language,
              "VESSEL envía un aviso anónimo a los perfiles con los que registraste encuentros en los últimos 30 días. Nunca revela tu nombre, perfil ni fecha exacta.",
              "VESSEL sends an anonymous alert to partners you logged in the last 30 days. Neither your name, profile, nor exact date is ever revealed.",
              "O VESSEL envia um aviso anônimo aos perfis com quem você teve encontros nos últimos 30 dias. Nunca revela seu nome, perfil ou data exata."
            )}
          </span>
        </div>
      </StealthCard>
    </div>
  );
};
