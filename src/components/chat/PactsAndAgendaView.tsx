"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Calendar,
  ShieldCheck,
  ShieldAlert,
  MapPin,
  Clock,
  Sparkles,
  ChevronRight,
  MessageCircle,
  Key,
  CheckCircle2,
  AlertCircle,
  Plus,
  TrendingUp,
} from "lucide-react";
import {
  usePact,
  useChat,
  useDiary,
  useRadarMatrix,
  useSettings,
  useAuth,
} from "@/context/VesselContext";
import { TacticalAvatar } from "@/components/ui/TacticalAvatar";
import { TacticalBadge } from "@/components/ui/TacticalBadge";
import { BrutalistButton } from "@/components/ui/BrutalistButton";
import { DoxyPepTrackerCard } from "@/components/diary/DoxyPepTrackerCard";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  getLocalTodayIso,
  formatLocaleTime24h,
  formatDiaryDateDisplay,
  getDaysUntilDate,
} from "@/lib/calendar/dateLocale";

interface PactsAndAgendaViewProps {
  onOpenChat: (profileId: string) => void;
}

export const PactsAndAgendaView: React.FC<PactsAndAgendaViewProps> = ({ onOpenChat }) => {
  const router = useRouter();
  const { pacts, activePact, openPactSheet, completePact } = usePact();
  const { activeRendezvous } = useChat();
  const {
    diaryEntries,
    diaryStats,
    doxyPepTrackers,
    addDoxyPepTracker,
    openCreateDiaryModal,
    openItsExposureModal,
    openWrappedModal,
    toggleHealthReminderResolved,
  } = useDiary();
  const { myProfile } = useAuth();
  const { knownProfiles, getProfileById } = useRadarMatrix();
  const { language, t } = useSettings();

  const [showDoxyStarter, setShowDoxyStarter] = useState(false);
  const [partnerInput, setPartnerInput] = useState("");

  const upcomingDates = React.useMemo(() => {
    return diaryEntries
      .filter((e) => e.isUpcoming)
      .sort((a, b) => (a.date + (a.time || "")).localeCompare(b.date + (b.time || "")));
  }, [diaryEntries]);

  // Próximo control PrEP (ciclo 90 días) registrado como recordatorio de salud
  const nextHealthReminder = React.useMemo(() => {
    return (
      diaryEntries
        .filter(
          (e) =>
            e.healthRoutineReminder?.enabled &&
            !e.healthRoutineReminder?.isResolved &&
            e.healthRoutineReminder?.dueDate
        )
        .sort((a, b) =>
          a.healthRoutineReminder!.dueDate > b.healthRoutineReminder!.dueDate ? 1 : -1
        )[0] || null
    );
  }, [diaryEntries]);

  const isOnPrep = Boolean(myProfile?.hivStatus?.includes("PrEP"));
  const prepDaysLeft = nextHealthReminder?.healthRoutineReminder?.dueDate
    ? getDaysUntilDate(nextHealthReminder.healthRoutineReminder.dueDate)
    : null;
  const prepCheckupLabel =
    prepDaysLeft === null
      ? language === "es" ? "Sin control agendado" : "No checkup scheduled"
      : prepDaysLeft < 0
      ? language === "es" ? `Vencido hace ${Math.abs(prepDaysLeft)}d` : `Overdue ${Math.abs(prepDaysLeft)}d`
      : prepDaysLeft === 0
      ? language === "es" ? "Hoy" : "Today"
      : language === "es" ? `En ${prepDaysLeft} días` : `In ${prepDaysLeft} days`;

  // Si hay un pacto activo registrado o activeRendezvous
  const currentPact = activePact || Object.values(pacts).find((p) => p.status === "accepted" || p.status === "in_progress");

  const resolvePartnerProfile = (partnerId?: string) => {
    if (!partnerId) return undefined;
    return knownProfiles?.[partnerId] || (getProfileById ? getProfileById(partnerId) : undefined);
  };

  const handleStartCustomDoxy = () => {
    if (!partnerInput.trim()) return;
    addDoxyPepTracker({
      partnerCodename: partnerInput.trim().toUpperCase(),
      encounterDate: getLocalTodayIso(),
      encounterTime: formatLocaleTime24h(new Date().toISOString()) || "00:00",
    });
    setPartnerInput("");
    setShowDoxyStarter(false);
    audioEngine.playSubBass(65, 0.15);
  };

  return (
    <div className="space-y-4 py-1 select-none">
      {/* 1. SECCIÓN PACTO ACTIVO / RENDEZVOUS EN CURSO */}
      <section aria-labelledby="active-pact-heading" className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-bloodNeon animate-pulse" />
            <h3
              id="active-pact-heading"
              className="text-xs font-mono font-black uppercase tracking-wider text-white"
            >
              {language === "es" ? "Pacto Táctico Activo" : "Active Tactical Pact"}
            </h3>
          </div>
          {currentPact && (
            <span className="px-2 py-0.5 rounded-md bg-bloodNeon/20 border border-bloodNeon/50 text-bloodNeon text-[9px] font-mono font-black uppercase">
              {currentPact.status === "in_progress"
                ? (language === "es" ? "En curso" : "In Progress")
                : (language === "es" ? "Confirmado" : "Confirmed")}
            </span>
          )}
        </div>

        {currentPact || activeRendezvous ? (
          <div className="p-3.5 sm:p-4 rounded-2xl bg-gradient-to-b from-bloodNeon/15 via-obsidian-surface to-obsidian-surface border border-bloodNeon/50 shadow-blood-glow space-y-3">
            {/* Cabecera del Pacto con PIN */}
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-3">
                {(() => {
                  const partnerId = currentPact?.partyB.userId || activeRendezvous?.profileId;
                  const partnerProfile = resolvePartnerProfile(partnerId);
                  const codename = partnerProfile?.codename || activeRendezvous?.profileCodename || "COMPAÑERO";

                  return (
                    <>
                      <TacticalAvatar
                        src={partnerProfile?.avatarUrl}
                        alt={codename}
                        codename={codename}
                        size="sm"
                        borderVariant="blood"
                        bodyState={partnerProfile?.bodyState}
                        hasUnreadPing={true}
                        pingVariant="blood"
                      />
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono font-bold text-sm text-white">{codename}</span>
                          {partnerProfile?.verification?.isVerified && (
                            <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                          )}
                        </div>
                        <span className="text-[10px] font-mono text-neutral-400 flex items-center gap-1">
                          <Clock className="w-3 h-3 text-bloodNeon" />
                          {currentPact?.timeWindow
                            ? `${new Date(currentPact.timeWindow.start).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} hs`
                            : activeRendezvous
                            ? `${activeRendezvous.expiresInMinutes}m ventana`
                            : "Ventana activa"}
                        </span>
                      </div>
                    </>
                  );
                })()}
              </div>

              {/* PIN Bilateral Destacado */}
              <div className="px-3 py-1.5 rounded-xl bg-obsidian border border-bloodNeon/70 text-right">
                <span className="text-[9px] font-mono uppercase text-neutral-400 block tracking-wider">
                  PIN TÁCTICO
                </span>
                <span className="text-base sm:text-lg font-mono font-black text-bloodNeon tracking-widest">
                  {currentPact?.rendezvousPin || "4892"}
                </span>
              </div>
            </div>

            {/* Ubicación y Protocolo de Salida */}
            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              <div className="p-2 rounded-xl bg-black/40 border border-white/10 space-y-0.5">
                <span className="text-[9px] uppercase text-neutral-400 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-electricViolet" />
                  {language === "es" ? "Lugar acordado" : "Agreed venue"}
                </span>
                <p className="text-[11px] font-bold text-neutral-200 truncate">
                  {currentPact?.hostLocation?.addressPhase1 || activeRendezvous?.locationName || "Punto acordado"}
                </p>
              </div>

              <div className="p-2 rounded-xl bg-black/40 border border-white/10 space-y-0.5">
                <span className="text-[9px] uppercase text-neutral-400 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-mintNeon" />
                  {language === "es" ? "Protocolo de salida" : "Exit protocol"}
                </span>
                <p className="text-[11px] font-bold text-mintNeon truncate">
                  {currentPact?.exitProtocol === "fast_encounter"
                    ? "⏱️ Touch & go"
                    : currentPact?.exitProtocol === "chill_cuddle"
                    ? "🫂 Mimos / Tranqui"
                    : "🌙 Quedarse a dormir"}
                </p>
              </div>
            </div>

            {/* Botones de Acción Inmediata */}
            <div className="flex items-center gap-2 pt-1">
              {(() => {
                const partnerId = currentPact?.partyB.userId || activeRendezvous?.profileId;
                return (
                  <>
                    {partnerId && (
                      <button
                        type="button"
                        onClick={() => {
                          audioEngine.playPulse();
                          onOpenChat(partnerId);
                        }}
                        className="flex-1 min-h-[38px] rounded-xl bg-white/10 hover:bg-white/20 text-white font-mono text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <MessageCircle className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Chat del Pacto</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playPulse();
                        if (currentPact?.chatId && partnerId) {
                          openPactSheet(currentPact.chatId, partnerId);
                        }
                      }}
                      className="min-h-[38px] px-3 rounded-xl bg-bloodNeon/20 hover:bg-bloodNeon/30 border border-bloodNeon/50 text-white font-mono text-xs font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                    >
                      <span>Ver Ficha</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </>
                );
              })()}
            </div>
          </div>
        ) : (
          <div className="p-4 rounded-2xl bg-obsidian-surface/60 border border-white/10 text-center space-y-2">
            <Key className="w-6 h-6 text-neutral-500 mx-auto" />
            <p className="text-xs font-mono text-neutral-400">
              {language === "es"
                ? "No tenés ningún pacto activo en este momento."
                : "You don't have an active tactical pact right now."}
            </p>
            <p className="text-[11px] font-mono text-neutral-500">
              {language === "es"
                ? "Pactá desde cualquier chat para activar PIN bilateral y waypoints seguros."
                : "Agree to a pact from any chat to activate bilateral PIN and safe waypoints."}
            </p>
          </div>
        )}
      </section>

      {/* 2. SECCIÓN PRÓXIMAS CITAS & ENCUENTROS */}
      <section aria-labelledby="upcoming-dates-heading" className="space-y-2 pt-2 border-t border-white/10">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-electricViolet" />
            <h3
              id="upcoming-dates-heading"
              className="text-xs font-mono font-black uppercase tracking-wider text-white"
            >
              {language === "es" ? "Próximas Citas & Planes" : "Upcoming Dates & Meets"}
            </h3>
            <span className="text-[9px] font-mono px-1.5 py-0.2 rounded-full bg-white/10 text-neutral-300 font-bold">
              {upcomingDates.length}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              audioEngine.playPulse();
              openCreateDiaryModal();
            }}
            className="text-[10px] font-mono font-bold text-electricViolet-glow hover:underline flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3 h-3" />
            <span>{language === "es" ? "Agendar cita" : "Schedule date"}</span>
          </button>
        </div>

        {upcomingDates.length > 0 ? (
          <div className="space-y-2">
            {upcomingDates.map((dateEntry) => {
              const partnerProfile = resolvePartnerProfile(dateEntry.person.profileId);
              const codename = dateEntry.person.codename || partnerProfile?.codename || "CITA";

              return (
                <div
                  key={dateEntry.id}
                  className="p-3 rounded-2xl bg-obsidian-surface border border-white/15 hover:border-white/30 transition-all flex items-center justify-between gap-3 shadow-xs"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <TacticalAvatar
                      src={dateEntry.person.avatarUrl || partnerProfile?.avatarUrl}
                      alt={codename}
                      codename={codename}
                      size="xs"
                      borderVariant="violet"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-bold text-xs text-white truncate">
                          {codename}
                        </span>
                        {dateEntry.time && (
                          <span className="text-[10px] font-mono font-bold text-electricViolet-glow">
                            {dateEntry.time} hs
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] font-mono text-neutral-400 truncate flex items-center gap-1 mt-0.5">
                        <Calendar className="w-3 h-3 text-neutral-500 flex-shrink-0" />
                        <span>{formatDiaryDateDisplay(dateEntry.date, language)}</span>
                        {dateEntry.location?.name && <span>• {dateEntry.location.name}</span>}
                      </p>
                    </div>
                  </div>

                  {dateEntry.person.profileId && (
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playPulse();
                        onOpenChat(dateEntry.person.profileId!);
                      }}
                      className="min-h-[34px] px-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-mono text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors flex-shrink-0"
                      aria-label={`Abrir chat con ${codename}`}
                    >
                      <MessageCircle className="w-3 h-3 text-cyan-400" />
                      <span>Chat</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-3 rounded-2xl bg-obsidian-surface/40 border border-white/5 text-center text-xs font-mono text-neutral-500">
            {language === "es"
              ? "No tenés citas programadas en tu agenda."
              : "No upcoming dates scheduled."}
          </div>
        )}
      </section>

      {/* 3. SECCIÓN BOTIQUÍN DOXY-PEP & SALUD PREVENTIVA */}
      <section aria-labelledby="health-care-heading" className="space-y-2 pt-2 border-t border-white/10">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <span className="text-base">💊</span>
            <h3
              id="health-care-heading"
              className="text-xs font-mono font-black uppercase tracking-wider text-white"
            >
              {language === "es" ? "Botiquín Preventivo Doxy-PEP" : "Tactical Doxy-PEP Kit"}
            </h3>
            {doxyPepTrackers.length > 0 && (
              <span className="text-[9px] font-mono px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30">
                {doxyPepTrackers.length} {language === "es" ? "ACTIVO" : "ACTIVE"}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              audioEngine.playPulse();
              setShowDoxyStarter(!showDoxyStarter);
            }}
            className="text-[10px] font-mono font-bold text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3 h-3" />
            <span>{language === "es" ? "Nuevo seguimiento" : "New tracker"}</span>
          </button>
        </div>

        {/* Formulario rápido para iniciar seguimiento */}
        {showDoxyStarter && (
          <div className="p-3 rounded-2xl bg-neutral-900 border border-emerald-500/40 space-y-2 animate-in fade-in duration-150">
            <span className="text-[10px] font-mono font-bold uppercase text-neutral-300 block">
              {language === "es" ? "Iniciar ventana Doxy-PEP 72h" : "Start 72h Doxy-PEP window"}
            </span>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={partnerInput}
                onChange={(e) => setPartnerInput(e.target.value)}
                placeholder={language === "es" ? "Codename del encuentro (ej: MATI_01)" : "Partner codename"}
                className="flex-1 bg-black/60 border border-white/20 rounded-xl px-3 py-1.5 text-xs font-mono text-white placeholder-neutral-500 focus:outline-none focus:border-emerald-400"
              />
              <button
                type="button"
                onClick={handleStartCustomDoxy}
                disabled={!partnerInput.trim()}
                className="px-3 py-1.5 rounded-xl bg-emerald-500 text-obsidian-deep font-mono text-xs font-black uppercase tracking-wider hover:bg-emerald-400 transition-colors disabled:opacity-40 cursor-pointer"
              >
                {language === "es" ? "Iniciar" : "Start"}
              </button>
            </div>
            <p className="text-[10px] font-mono text-neutral-400">
              {language === "es"
                ? "Dosis recomendada: 200mg Doxiciclina dentro de las 24h a 72h post-exposición."
                : "Recommended dose: 200mg Doxycycline within 24h to 72h post-exposure."}
            </p>
          </div>
        )}

        {/* Listado de Trackers Activos o Tarjeta Informativa Empática */}
        {doxyPepTrackers.length > 0 ? (
          <div className="space-y-2">
            {doxyPepTrackers.map((tracker) => (
              <DoxyPepTrackerCard key={tracker.id} tracker={tracker} />
            ))}
          </div>
        ) : (
          <div className="p-3.5 rounded-2xl bg-obsidian-surface/60 border border-white/10 space-y-2 text-xs font-mono">
            <div className="flex items-center gap-2 text-neutral-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span className="font-bold">
                {language === "es"
                  ? "Cuidado cómplice & Reducción de Daños"
                  : "Harm Reduction & Community Care"}
              </span>
            </div>
            <p className="text-[11px] text-neutral-400 leading-relaxed">
              {language === "es"
                ? "Doxy-PEP previene infecciones bacterianas (sífilis, clamidia). Al tomar 200mg de Doxiciclina dentro de las 72 hs de un encuentro, reducís drásticamente la transmisión sin estigmas."
                : "Doxy-PEP prevents bacterial STIs (syphilis, chlamydia). Taking 200mg Doxycycline within 72h of a meet drastically reduces transmission without judgment."}
            </p>
          </div>
        )}

        {/* 3b. CONTROL & CALENDARIO PrEP (ciclo 90 días) */}
        <div
          data-testid="agenda-prep-card"
          className="p-3.5 rounded-2xl bg-obsidian-surface border border-electricViolet/30 space-y-2.5"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <ShieldCheck className="w-4 h-4 text-electricViolet-glow flex-shrink-0" />
              <span className="text-xs font-mono font-black uppercase tracking-wider text-white truncate">
                {language === "es" ? "Control & Calendario PrEP" : "PrEP Tracking & Calendar"}
              </span>
            </div>
            <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-full border border-electricViolet/40 text-electricViolet-glow flex-shrink-0">
              {language === "es" ? "CICLO 90 DÍAS" : "90-DAY CYCLE"}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="p-2.5 rounded-xl bg-black/40 border border-white/10">
              <span className="text-[9px] font-mono uppercase font-bold text-neutral-500 block">
                {language === "es" ? "Pauta" : "Regimen"}
              </span>
              <span className={`text-xs font-mono font-black block ${isOnPrep ? "text-mintNeon" : "text-neutral-300"}`}>
                {isOnPrep
                  ? language === "es" ? "PrEP activa" : "PrEP active"
                  : language === "es" ? "No registrada" : "Not registered"}
              </span>
            </div>
            <div className="p-2.5 rounded-xl bg-black/40 border border-white/10">
              <span className="text-[9px] font-mono uppercase font-bold text-neutral-500 block">
                {language === "es" ? "Próximo control" : "Next checkup"}
              </span>
              <span
                className={`text-xs font-mono font-black block ${
                  prepDaysLeft !== null && prepDaysLeft < 0 ? "text-bloodNeon" : "text-amber-300"
                }`}
              >
                {prepCheckupLabel}
              </span>
            </div>
          </div>

          <p className="text-[10px] font-mono text-neutral-400">
            {language === "es"
              ? "Laboratorio trimestral: VIH, creatinina, sífilis, VHB/VHC. Acceso gratuito en hospitales públicos."
              : "Quarterly labs: HIV, creatinine, syphilis, HBV/HCV. Free at public hospitals."}
          </p>

          <div className="flex items-center gap-2">
            {nextHealthReminder ? (
              <button
                type="button"
                onClick={() => {
                  toggleHealthReminderResolved(nextHealthReminder.id);
                  audioEngine.playSubBass(65, 0.15);
                }}
                className="flex-1 min-h-[40px] px-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 font-mono text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{language === "es" ? "Marcar control realizado" : "Mark checkup done"}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  audioEngine.playPulse();
                  openCreateDiaryModal();
                }}
                className="flex-1 min-h-[40px] px-3 rounded-xl bg-electricViolet/15 hover:bg-electricViolet/25 border border-electricViolet/40 text-white font-mono text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electricViolet"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{language === "es" ? "Agendar control PrEP" : "Schedule PrEP checkup"}</span>
              </button>
            )}
          </div>
        </div>

        {/* 3c. ALERTA DE EXPOSICIÓN A ETS — 100% ANÓNIMA */}
        <div
          data-testid="agenda-sti-alert-card"
          className="p-3.5 rounded-2xl bg-obsidian-surface border border-bloodNeon/30 space-y-2.5"
        >
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-red-400 flex-shrink-0" />
            <span className="text-xs font-mono font-black uppercase tracking-wider text-white">
              {language === "es" ? "Alerta de exposición a ETS" : "STI Exposure Alert"}
            </span>
            <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-full border border-red-500/40 text-red-300 ml-auto flex-shrink-0">
              {language === "es" ? "100% ANÓNIMA" : "100% ANONYMOUS"}
            </span>
          </div>
          <p className="text-[11px] font-mono text-neutral-400 leading-relaxed">
            {language === "es"
              ? "Avisá a tus contactos de los últimos 30 días para que se testeen a tiempo. Ni tu nombre, ni tu perfil, ni la fecha exacta se revelan."
              : "Notify your contacts from the last 30 days so they can get tested in time. Your name, profile and exact date are never revealed."}
          </p>
          <button
            type="button"
            onClick={() => {
              audioEngine.playPulse();
              openItsExposureModal();
            }}
            className="w-full min-h-[44px] px-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-mono text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
          >
            <ShieldAlert className="w-4 h-4" />
            <span>{language === "es" ? "Emitir alerta anónima" : "Send anonymous alert"}</span>
          </button>
        </div>
      </section>

      {/* 4. TU RITMO — MÉTRICAS & RETROSPECTIVA ANUAL */}
      <section aria-labelledby="metrics-heading" className="space-y-2 pt-2 border-t border-white/10">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-champagneGold" />
            <h3
              id="metrics-heading"
              className="text-xs font-mono font-black uppercase tracking-wider text-white"
            >
              {language === "es" ? "Tu ritmo" : "Your rhythm"}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              audioEngine.playPulse();
              router.push("/diary");
            }}
            className="text-[10px] font-mono font-bold text-neutral-400 hover:text-white flex items-center gap-0.5 cursor-pointer transition-colors"
          >
            <span>{language === "es" ? "Bitácora completa" : "Full log"}</span>
            <ChevronRight className="w-3 h-3" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" data-testid="agenda-metrics-grid">
          {[
            {
              label: language === "es" ? "Encuentros" : "Encounters",
              value: String(diaryStats?.totalEncounters ?? 0),
              accent: "text-white",
            },
            {
              label: language === "es" ? "Química media" : "Avg chemistry",
              value: diaryStats?.averageChemistry ? `${diaryStats.averageChemistry.toFixed(1)}/5` : "—",
              accent: "text-electricViolet-glow",
            },
            {
              label: language === "es" ? "Repetidos" : "Repeat rate",
              value: `${Math.round(diaryStats?.repeatPercentage ?? 0)}%`,
              accent: "text-champagneGold",
            },
            {
              label: language === "es" ? "Controles pendientes" : "Pending checks",
              value: String(diaryStats?.pendingHealthChecksCount ?? 0),
              accent: (diaryStats?.pendingHealthChecksCount ?? 0) > 0 ? "text-amber-300" : "text-mintNeon",
            },
          ].map((m) => (
            <div key={m.label} className="p-2.5 rounded-xl bg-obsidian-surface border border-white/10">
              <span className="text-[9px] font-mono uppercase font-bold text-neutral-500 block truncate">
                {m.label}
              </span>
              <span className={`text-base font-mono font-black block ${m.accent}`}>{m.value}</span>
            </div>
          ))}
        </div>

        <button
          type="button"
          data-testid="agenda-open-wrapped-btn"
          onClick={() => {
            audioEngine.playSubBass(55, 0.2);
            openWrappedModal();
          }}
          className="w-full min-h-[48px] px-4 rounded-2xl bg-gradient-to-r from-purple-950/70 via-obsidian-surface to-electricViolet/20 border border-electricViolet/40 hover:border-electricViolet text-white font-mono text-xs font-black uppercase tracking-wider flex items-center justify-between gap-2 cursor-pointer transition-all active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electricViolet"
        >
          <span className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-champagneGold" />
            <span>{language === "es" ? "Retrospectiva anual" : "Annual retrospective"}</span>
          </span>
          <ChevronRight className="w-4 h-4 text-neutral-400" />
        </button>
      </section>
    </div>
  );
};
