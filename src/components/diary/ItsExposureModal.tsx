"use client";

import React, { useState, useEffect } from "react";
import { useDiary } from "@/context/domains/DiaryContext";
import { useSettings } from "@/context/domains/SettingsContext";
import {
  ShieldAlert,
  ShieldCheck,
  Send,
  AlertCircle,
  CheckCircle2,
  Lock,
  Scale,
  Building,
  Phone,
  AlertTriangle,
  Stethoscope,
} from "lucide-react";
import { ItsExposureType } from "@/types/vessel";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { pickLang } from "@/lib/i18n/localize";
import {
  AlertBanner,
  BrutalistButton,
  BrutalistModal,
  InfoMetricTile,
  SelectableOptionCard,
  StealthCard,
  StealthChoiceChip,
  TacticalBadge,
} from "@/components/ui";
import {
  getSystemControlState,
  subscribeToSystemControl,
} from "@/lib/version/systemControlService";

interface ItsExposureModalProps {
  embedded?: boolean;
  onClose?: () => void;
}

export const ItsExposureModal: React.FC<ItsExposureModalProps> = ({
  embedded = false,
  onClose,
}) => {
  const {
    isItsExposureModalOpen,
    closeItsExposureModal,
    sendAnonymousItsAlert,
    diaryEntries,
  } = useDiary();
  const { language } = useSettings();

  const handleClose = onClose || closeItsExposureModal;

  const [isAlertFeatureEnabled, setIsAlertFeatureEnabled] = useState(false);
  const [itsType, setItsType] = useState<ItsExposureType>("gonorrhea");
  const [daysWindow, setDaysWindow] = useState<number>(14);
  const [selectedPartners, setSelectedPartners] = useState<string[]>([]);
  const [sentSuccess, setSentSuccess] = useState<boolean>(false);

  // Escuchar estado del Feature Flag en tiempo real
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

  if (!embedded && !isItsExposureModalOpen) return null;

  const recentPartners = Array.from(
    new Set(
      diaryEntries.map(
        (e) =>
          e.person?.codename || pickLang(language, "ANÓNIMO", "ANONYMOUS", "ANÔNIMO")
      )
    )
  );

  const itsList: { id: ItsExposureType; name: string }[] = [
    {
      id: "gonorrhea",
      name: pickLang(language, "Gonorrea", "Gonorrhea", "Gonorreia"),
    },
    {
      id: "chlamydia",
      name: pickLang(language, "Clamidia", "Chlamydia", "Clamídia"),
    },
    {
      id: "syphilis",
      name: pickLang(language, "Sífilis", "Syphilis", "Sífilis"),
    },
    { id: "mpox", name: "MPOX" },
    {
      id: "hepatitis_a",
      name: pickLang(language, "Hepatitis A", "Hepatitis A", "Hepatite A"),
    },
    {
      id: "other",
      name: pickLang(
        language,
        "Otra ETS / Infección",
        "Other STI / Infection",
        "Outra IST / Infecção"
      ),
    },
  ];

  const handleSend = () => {
    if (!isAlertFeatureEnabled) return;
    audioEngine.playPulse();
    const item = itsList.find((x) => x.id === itsType);
    sendAnonymousItsAlert(
      itsType,
      item?.name || itsType,
      daysWindow,
      selectedPartners
    );
    setSentSuccess(true);
    setTimeout(() => {
      setSentSuccess(false);
      handleClose();
    }, 2200);
  };

  const togglePartner = (partnerName: string) => {
    if (selectedPartners.includes(partnerName)) {
      setSelectedPartners(selectedPartners.filter((p) => p !== partnerName));
    } else {
      setSelectedPartners([...selectedPartners, partnerName]);
    }
  };

  const selectAll = () => {
    setSelectedPartners([...recentPartners]);
  };

  return (
    <BrutalistModal
      isOpen={embedded || isItsExposureModalOpen}
      onClose={handleClose}
      embedded={embedded}
      icon={
        embedded ? (
          <ShieldAlert
            className={`w-4 h-4 ${
              isAlertFeatureEnabled
                ? "text-[var(--vessel-crimson-ink)]"
                : "text-[var(--vessel-amber-ink)]"
            }`}
            aria-hidden="true"
          />
        ) : (
          <div
            className={`p-2 rounded-xl border-0 ${
              isAlertFeatureEnabled
                ? "bg-bloodNeon/15 text-[var(--vessel-crimson-ink)]"
                : "bg-amber-500/15 text-[var(--vessel-amber-ink)]"
            }`}
          >
            <ShieldAlert className="w-5 h-5" aria-hidden="true" />
          </div>
        )
      }
      title={
        <div className="flex items-center gap-2 flex-wrap">
          <span>
            {pickLang(
              language,
              "Aviso anónimo ETS",
              "Anonymous STI alert",
              "Aviso anônimo de IST"
            )}
          </span>
          <TacticalBadge
            variant={isAlertFeatureEnabled ? "blood" : "amber"}
            size="xs"
          >
            {isAlertFeatureEnabled
              ? pickLang(
                  language,
                  "100% Anónimo",
                  "100% Anonymous",
                  "100% Anônimo"
                )
              : pickLang(
                  language,
                  "En pausa administrativa",
                  "Paused by admin",
                  "Em revisão"
                )}
          </TacticalBadge>
        </div>
      }
      subtitle={pickLang(
        language,
        "Cuidado colectivo de salud sexual sin revelar tu identidad",
        "Collective sexual health care without disclosing your identity",
        "Cuidado coletivo de saúde sexual sem revelar sua identidade"
      )}
      maxWidth="lg"
      ariaLabel={pickLang(
        language,
        "Aviso anónimo ETS",
        "Anonymous STI alert",
        "Aviso anônimo de IST"
      )}
      contentClassName={embedded ? "space-y-4 text-xs" : "p-4 sm:p-5 space-y-4 text-xs"}
      footer={
        !sentSuccess ? (
          <div className="flex items-center justify-end gap-2">
            <BrutalistButton
              variant="ghost"
              size="default"
              onClick={handleClose}
              className="min-h-[44px]"
            >
              {pickLang(language, "Cerrar", "Close", "Fechar")}
            </BrutalistButton>
            {isAlertFeatureEnabled ? (
              <BrutalistButton
                variant="danger"
                size="default"
                onClick={handleSend}
                className="min-h-[44px] flex items-center gap-2"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>
                  {pickLang(
                    language,
                    "Enviar alerta anónima",
                    "Send anonymous alert",
                    "Enviar aviso anônimo"
                  )}
                </span>
              </BrutalistButton>
            ) : (
              <TacticalBadge variant="neutral" size="default">
                {pickLang(
                  language,
                  "Emisión desactivada",
                  "Broadcast disabled",
                  "Envio em pausa"
                )}
              </TacticalBadge>
            )}
          </div>
        ) : undefined
      }
    >
      {sentSuccess ? (
        <div className="py-12 flex flex-col items-center justify-center text-center space-y-3 animate-fadeIn">
          <div className="w-16 h-16 rounded-full bg-emerald-500/15 text-[var(--vessel-sage-ink)] flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
          </div>
          <h3 className="text-base font-sans font-bold text-glass-primary">
            {pickLang(
              language,
              "Aviso preventivo enviado",
              "Health alert dispatched",
              "Aviso preventivo enviado"
            )}
          </h3>
          <p className="text-xs font-sans text-glass-secondary max-w-xs leading-relaxed">
            {pickLang(
              language,
              "Tus contactos recibieron el aviso preventivo de forma 100% anónima. Gracias por cuidar a la comunidad.",
              "Your contacts received the preventive alert 100% anonymously. Thank you for protecting the community.",
              "Seus contatos receberam o aviso preventivo de forma 100% anônima. Obrigado por cuidar da comunidade."
            )}
          </p>
        </div>
      ) : !isAlertFeatureEnabled ? (
        /* VISTA CUANDO EL FEATURE FLAG ESTÁ EN PAUSA */
        <div className="space-y-4" data-testid="exposure-paused-state">
          <AlertBanner
            tone="warning"
            icon={<AlertCircle className="w-4 h-4" />}
            title={pickLang(
              language,
              "Módulo en revisión regulatoria (En pausa)",
              "Module under regulatory review (Paused)",
              "Módulo em revisão regulatória (Em pausa)"
            )}
            description={pickLang(
              language,
              "La emisión automatizada de alertas de ETS se encuentra temporalmente en pausa mientras se audita el tratamiento de datos sensibles bajo la Ley 25.326 de Protección de Datos Personales (Argentina) y salvaguardas anti-acoso.",
              "Automated STI notifications are temporarily paused while auditing sensitive health data handling under Law 25.326 (Argentina) and anti-harassment safeguards.",
              "O envio automatizado de alertas de IST está temporariamente pausado enquanto auditamos o tratamento de dados sensíveis de saúde e salvaguardas contra assédio."
            )}
          />

          <StealthCard
            tone="card"
            padding="md"
            radius="lg"
            elevated={false}
            className="space-y-3"
          >
            <div className="flex items-center gap-2 text-xs sm:text-sm font-sans font-bold text-glass-primary">
              <Building
                className="w-4 h-4 text-[var(--vessel-sage-ink)] shrink-0"
                aria-hidden="true"
              />
              <span>
                {pickLang(
                  language,
                  "Recursos oficiales de salud sexual y prevención",
                  "Official sexual health & prevention resources",
                  "Recursos oficiais de saúde sexual e prevenção"
                )}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              <InfoMetricTile
                icon={<Stethoscope className="w-4 h-4" />}
                tone="emerald"
                label={pickLang(
                  language,
                  "Centros de salud y hospitales públicos",
                  "Public health clinics & hospitals",
                  "Postos de saúde e hospitais públicos (SUS / CTA)"
                )}
                value={pickLang(
                  language,
                  "Testeo rápido, gratuito y confidencial",
                  "Free, fast & confidential testing",
                  "Testagem rápida, gratuita e sigilosa"
                )}
                sublabel={pickLang(
                  language,
                  "VIH, Sífilis y Hepatitis sin turno previo en CeSACs y Hospitales Públicos.",
                  "HIV, Syphilis, and Hepatitis testing without prior appointment.",
                  "Testes de HIV, Sífilis e Hepatites sem precisar de agendamento."
                )}
              />

              <InfoMetricTile
                icon={<ShieldCheck className="w-4 h-4" />}
                tone="violet"
                label={pickLang(
                  language,
                  "Guardias // Doxy-PEP y PEP",
                  "ER Clinics // Doxy-PEP & PEP",
                  "Pronto-atendimento // Doxy-PEP e PEP"
                )}
                value={pickLang(
                  language,
                  "Ventana de hasta 72 hs post-exposición",
                  "Up to 72h post-exposure window",
                  "Janela de até 72h pós-exposição"
                )}
                sublabel={pickLang(
                  language,
                  "Podés consultar por Profilaxis Post-Exposición en guardias de infectología.",
                  "Request Post-Exposure Prophylaxis at hospital emergency departments.",
                  "Procure Profilaxia Pós-Exposição em unidades de pronto-atendimento."
                )}
              />

              <InfoMetricTile
                icon={<Phone className="w-4 h-4" />}
                tone="emerald"
                label={pickLang(
                  language,
                  "Línea Nacional de Salud Sexual (Argentina)",
                  "National Sexual Health Hotline",
                  "Disque Saúde / Orientação"
                )}
                value={pickLang(
                  language,
                  "0800-222-3444 (Gratuita y confidencial)",
                  "0800-222-3444 (Free & confidential)",
                  "Disque 136 (Gratuito e sigiloso)"
                )}
                sublabel={pickLang(
                  language,
                  "Atención gratuita y confidencial del Ministerio de Salud.",
                  "Free, anonymous federal healthcare hotline.",
                  "Atendimento gratuito e sigiloso sobre ISTs, PrEP e PEP."
                )}
              />
            </div>
          </StealthCard>
        </div>
      ) : (
        <div className="space-y-4" data-testid="exposure-active-form">
          <AlertBanner
            tone="danger"
            icon={<Lock className="w-4 h-4" />}
            title={pickLang(
              language,
              "Protocolo de cero identificación (100% anónimo)",
              "Zero-knowledge anonymous protocol",
              "Protocolo de identificação zero (100% anônimo)"
            )}
            description={pickLang(
              language,
              "Las enfermedades de transmisión sexual son parte de la vida sexual activa. Este sistema avisa a quienes tuvieron encuentros con vos para que se cuiden a tiempo, sin que nadie sepa quién envió el aviso.",
              "STIs can happen in active sex lives. This system notifies past partners so they can test early, without anyone ever knowing who sent the alert.",
              "As ISTs fazem parte da vida sexual ativa. Este sistema avisa seus contatos recentes para que possam fazer exames a tempo, sem revelar quem enviou."
            )}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* 1. Diagnóstico */}
            <div className="lg:col-span-7 space-y-2">
              <label className="text-xs font-sans font-bold text-glass-primary block">
                {pickLang(
                  language,
                  "1. Diagnóstico o Sospecha Clínica:",
                  "1. Clinical diagnosis or suspicion:",
                  "1. Diagnóstico ou suspeita clínica:"
                )}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {itsList.map((item) => (
                  <SelectableOptionCard
                    key={item.id}
                    selected={itsType === item.id}
                    onSelect={() => setItsType(item.id)}
                    icon={<AlertTriangle className="w-4 h-4" />}
                    title={item.name}
                    role="radio"
                  />
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 space-y-4">
              {/* 2. Ventana temporal */}
              <div className="space-y-2">
                <label className="text-xs font-sans font-bold text-glass-primary block">
                  {pickLang(
                    language,
                    "2. Período aproximado del encuentro",
                    "2. Approximate encounter period",
                    "2. Período aproximado do encontro"
                  )}
                </label>
                <div className="flex flex-wrap gap-2">
                  {[
                    {
                      label: pickLang(
                        language,
                        "Últimos 7 días",
                        "Last 7 days",
                        "Últimos 7 dias"
                      ),
                      days: 7,
                    },
                    {
                      label: pickLang(
                        language,
                        "Últimos 14 días",
                        "Last 14 days",
                        "Últimos 14 dias"
                      ),
                      days: 14,
                    },
                    {
                      label: pickLang(
                        language,
                        "Últimos 30 días",
                        "Last 30 days",
                        "Últimos 30 dias"
                      ),
                      days: 30,
                    },
                  ].map((period) => (
                    <StealthChoiceChip
                      key={period.days}
                      label={period.label}
                      selected={daysWindow === period.days}
                      variant="crimson"
                      activeStyle="tinted"
                      size="md"
                      onClick={() => setDaysWindow(period.days)}
                    />
                  ))}
                </div>
              </div>

              {/* 3. Destinatarios */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-sans font-bold text-glass-primary">
                    {pickLang(
                      language,
                      "3. Contactos a notificar",
                      "3. Contacts to notify",
                      "3. Contatos para avisar"
                    )}
                  </label>
                  {recentPartners.length > 0 && (
                    <BrutalistButton
                      type="button"
                      variant="ghost"
                      size="xs"
                      onClick={selectAll}
                    >
                      {pickLang(
                        language,
                        `Seleccionar todos (${recentPartners.length})`,
                        `Select all (${recentPartners.length})`,
                        `Selecionar todos (${recentPartners.length})`
                      )}
                    </BrutalistButton>
                  )}
                </div>

                {recentPartners.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-1">
                    {recentPartners.map((partner) => {
                      const isSelected = selectedPartners.includes(partner);
                      return (
                        <StealthChoiceChip
                          key={partner}
                          label={partner}
                          selected={isSelected}
                          variant="crimson"
                          activeStyle="tinted"
                          size="sm"
                          onClick={() => togglePartner(partner)}
                        />
                      );
                    })}
                  </div>
                ) : (
                  <StealthCard
                    tone="deep"
                    padding="sm"
                    radius="md"
                    elevated={false}
                  >
                    <p className="text-xs font-sans text-glass-secondary leading-relaxed">
                      {pickLang(
                        language,
                        "No tenés contactos registrados en la Agenda. El aviso se transmitirá como difusión preventiva anónima a tus chats recientes.",
                        "No contacts logged in your Date Diary yet. The alert will be sent as a preventive anonymous broadcast to your recent chats.",
                        "Você ainda não tem contatos registrados na Agenda. O aviso será enviado de forma anônima para suas conversas recentes."
                      )}
                    </p>
                  </StealthCard>
                )}
              </div>
            </div>
          </div>

          {/* Descargo legal */}
          <StealthCard
            tone="deep"
            padding="sm"
            radius="md"
            elevated={false}
            className="flex items-start gap-2"
          >
            <Scale
              className="w-4 h-4 text-[var(--vessel-crimson-ink)] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <p className="text-[11px] font-sans text-glass-muted leading-relaxed">
              {pickLang(
                language,
                "Descargo Legal & Sanitario: VESSEL no es un prestador médico ni emite diagnósticos. Los avisos son estrictamente preventivos entre pares con k-anonimato irreversible.",
                "Legal & health disclaimer: VESSEL is not a healthcare provider and does not issue medical diagnoses. Alerts are peer-to-peer preventive notifications using irreversible k-anonymity.",
                "Aviso legal e de saúde: o VESSEL não é um serviço médico nem emite diagnósticos. Os avisos são estritamente preventivos entre usuários, com anonimato irreversível."
              )}
            </p>
          </StealthCard>
        </div>
      )}
    </BrutalistModal>
  );
};
