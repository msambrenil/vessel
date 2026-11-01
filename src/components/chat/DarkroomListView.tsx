"use client";

import React, { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import {
  useRadarMatrix,
  useChat,
  useDiary,
  useSettings,
  useCircle,
  usePact,
  createFallbackProfile,
} from "@/context/VesselContext";
import {
  MessageSquare,
  Zap,
  Flame,
  LayoutGrid,
  Clock,
  ChevronRight,
  Activity,
  Mic,
  Calendar,
  Sparkles,
  MapPin,
  HeartHandshake,
} from "lucide-react";
import { VerificationBadge } from "@/components/auth/VerificationBadge";
import { AntiGhostBadge } from "@/components/auth/AntiGhostBadge";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { formatLocaleTime24h, hasHostingCapability, getLocalTodayIso } from "@/lib/calendar/dateLocale";
import { ExitProtocol, VesselProfile } from "@/types/vessel";
import { isGhostOrMockProfile, isGhostOrMockProfileId } from "@/lib/firebase/matrixService";
import { SegmentedTabGroup, SegmentedTabItem } from "@/components/ui/SegmentedTabGroup";
import { TacticalAvatar } from "@/components/ui/TacticalAvatar";
import { TacticalBadge } from "@/components/ui/TacticalBadge";
import { BrutalistButton } from "@/components/ui/BrutalistButton";
import { FilterPill } from "@/components/ui/FilterPill";
import { PulsesView } from "@/components/pulses/PulsesView";
import { calculateThreadStatus } from "@/lib/circle/threadLifecycleService";

interface DarkroomListViewProps {
  onOpenChat: (profileId: string) => void;
  initialSection?: "chats" | "pulses";
}

export const DarkroomListView: React.FC<DarkroomListViewProps> = ({
  onOpenChat,
  initialSection,
}) => {
  const router = useRouter();
  const {
    profiles,
    knownProfiles,
    getProfileById,
    transmissions,
    receivedPulses,
    unreadPulsesCount,
    returnPulse,
    hasMutualPulse,
    setActiveView,
    setSelectedProfile,
  } = useRadarMatrix();

  const {
    chatMessages,
    activeRendezvous,
  } = useChat();

  const {
    diaryEntries,
    getProfileDossier,
  } = useDiary();

  const {
    t,
    language,
  } = useSettings();

  const {
    circleMembers,
    isCircleMember,
  } = useCircle();

  const {
    pacts,
  } = usePact();

  // Filtro segmentado canónico de la bandeja de mensajería: "chats" | "pulses"
  const [chatFilter, setChatFilter] = useState<"chats" | "pulses">(() => {
    if (initialSection === "pulses") return "pulses";
    return "chats";
  });

  const [chatSubFilter, setChatSubFilter] = useState<"all" | "unread" | "hosting">("all");

  // Mapa de perfiles por ID y Codename combinando radar y perfiles conocidos
  const profilesMap = useMemo(() => {
    const map = new Map<string, VesselProfile>();
    Object.values(knownProfiles || {}).forEach((p) => {
      map.set(p.id, p);
      if (p.codename) map.set(p.codename.toLowerCase(), p);
    });
    profiles.forEach((p) => {
      map.set(p.id, p);
      if (p.codename) map.set(p.codename.toLowerCase(), p);
    });
    return map;
  }, [profiles, knownProfiles]);

  // Pulsos recibidos enriquecidos (100% persistentes, nunca se descartan por desconexión)
  const enrichedReceivedPulses = useMemo(() => {
    return receivedPulses
      .filter((pulse) => !isGhostOrMockProfileId(pulse.fromProfileId))
      .map((pulse) => ({
        ...pulse,
        profile:
          profilesMap.get(pulse.fromProfileId) ||
          (pulse.fromCodename ? profilesMap.get(pulse.fromCodename.toLowerCase()) : undefined) ||
          (getProfileById ? getProfileById(pulse.fromProfileId) : undefined) ||
          createFallbackProfile(pulse.fromProfileId || "usuario"),
      }))
      .filter((item) => !(item.profile && isGhostOrMockProfile(item.profile)))
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [receivedPulses, profilesMap, getProfileById]);

  // Perfiles con sintonía / onda mutua activa (toques correspondidos)
  const mutualPulseProfiles = useMemo(() => {
    if (!hasMutualPulse) return [];
    return enrichedReceivedPulses.filter((p) => p.profile && hasMutualPulse(p.profile.id));
  }, [enrichedReceivedPulses, hasMutualPulse]);

  // Obtener todos los IDs de conversación existentes (chatMessages con mensajes, transmisiones con pulsos o toques mutuos)
  const conversationPartnerIds = useMemo(() => {
    const ids = new Set<string>();
    Object.entries(chatMessages).forEach(([id, msgs]) => {
      if (msgs && msgs.length > 0 && id !== "me" && id !== "system") {
        if (isGhostOrMockProfileId(id)) return;
        ids.add(id);
      }
    });
    Object.entries(transmissions).forEach(([id, count]) => {
      if (count && count > 0 && id !== "me" && id !== "system") {
        if (isGhostOrMockProfileId(id)) return;
        ids.add(id);
      }
    });
    // Auto-promover perfiles con Onda Mutua 🔥 para que aparezcan de inmediato en la bandeja de chats
    if (hasMutualPulse) {
      enrichedReceivedPulses.forEach((pulse) => {
        if (pulse.profile && hasMutualPulse(pulse.profile.id)) {
          if (isGhostOrMockProfileId(pulse.profile.id)) return;
          ids.add(pulse.profile.id);
        }
      });
    }
    return Array.from(ids);
  }, [chatMessages, transmissions, enrichedReceivedPulses, hasMutualPulse]);

  // Perfiles con interacción de chat activa (conversaciones reales 100% persistentes)
  const profilesWithInteractions = useMemo(() => {
    return conversationPartnerIds
      .map((id) => profilesMap.get(id) || (getProfileById ? getProfileById(id) : undefined) || createFallbackProfile(id))
      .filter((p): p is VesselProfile => {
        if (!p || !p.id) return false;
        if (isGhostOrMockProfile(p)) return false;
        return true;
      })
      .sort((a, b) => {
        const msgsA = chatMessages[a.id] || [];
        const msgsB = chatMessages[b.id] || [];
        const lastA = msgsA[msgsA.length - 1];
        const lastB = msgsB[msgsB.length - 1];
        const timeA = lastA ? (lastA.timestamp ? new Date(lastA.timestamp).getTime() : 0) : 0;
        const timeB = lastB ? (lastB.timestamp ? new Date(lastB.timestamp).getTime() : 0) : 0;
        return timeB - timeA;
      });
  }, [conversationPartnerIds, profilesMap, getProfileById, chatMessages]);

  // Perfiles con los que chateás que tienen lugar para recibir
  const hostingChatProfiles = useMemo(() => {
    return profilesWithInteractions.filter((p) => hasHostingCapability(p.mobility));
  }, [profilesWithInteractions]);

  // Perfiles con mensajes sin leer
  const unreadChatProfiles = useMemo(() => {
    return profilesWithInteractions.filter((p) => {
      const thread = chatMessages[p.id] || [];
      return thread.some((m) => m.senderId !== "me" && m.senderId !== "system" && !m.isRead);
    });
  }, [profilesWithInteractions, chatMessages]);

  // Citas agendadas para hoy (Smart Bar)
  const todayUpcomingDates = useMemo(() => {
    const todayIso = getLocalTodayIso();
    return diaryEntries
      .filter((entry) => entry.isUpcoming && entry.date === todayIso)
      .sort((a, b) => (a.time || "00:00").localeCompare(b.time || "00:00"));
  }, [diaryEntries]);

  // Lista filtrada según subfiltro seleccionado dentro de Hilos
  const filteredChatList = useMemo(() => {
    if (chatSubFilter === "hosting") return hostingChatProfiles;
    if (chatSubFilter === "unread") return unreadChatProfiles;
    return profilesWithInteractions;
  }, [chatSubFilter, profilesWithInteractions, hostingChatProfiles, unreadChatProfiles]);

  // 3 Pestañas canónicas principales de la bandeja unificada
  const tabItems = useMemo<SegmentedTabItem<"chats" | "pulses" | "pacts">[]>(() => {
    return [
      {
        id: "chats",
        label: language === "es" ? "Hilos" : "Threads",
        badge: unreadChatProfiles.length > 0 ? (
          <span className="text-[9px] px-1.5 py-0.2 rounded-full font-mono font-black bg-bloodNeon text-white animate-pulse">
            {unreadChatProfiles.length}
          </span>
        ) : profilesWithInteractions.length > 0 ? (
          <span className="text-[9px] px-1.5 py-0.2 rounded-full font-mono font-black satin-well-input text-glass-secondary">
            {profilesWithInteractions.length}
          </span>
        ) : undefined,
      },
      {
        id: "pulses",
        label: language === "es" ? "Toques" : "Pulses",
        badge: unreadPulsesCount > 0 ? (
          <span className="text-[9px] px-1.5 py-0.2 rounded-full font-mono font-black bg-bloodNeon text-white animate-pulse">
            {unreadPulsesCount}
          </span>
        ) : undefined,
        accentClass: "text-rose-400",
      },
    ];
  }, [
    language,
    profilesWithInteractions.length,
    unreadChatProfiles.length,
    unreadPulsesCount,
  ]);

  // Helper para renderizar micro-píldora de protocolo de salida
  const renderExitProtocolPill = (protocol: ExitProtocol | undefined) => {
    if (!protocol) return null;
    const isFast = protocol === "fast_encounter";
    const isCuddle = protocol === "chill_cuddle";
    const icon = isFast ? "⏱️" : isCuddle ? "🫂" : "🌙";
    const label = isFast
      ? (language === "es" ? "Touch & go" : "Quick exit")
      : isCuddle
      ? (language === "es" ? "Tranqui" : "Cuddle")
      : (language === "es" ? "Pasar la noche" : "Sleepover");

    return (
      <TacticalBadge
        variant="purple"
        size="xs"
        className="!px-1.5 !py-0.5"
        icon={<span aria-hidden="true">{icon}</span>}
      >
        <span>{label}</span>
      </TacticalBadge>
    );
  };

  return (
    <div className="flex flex-col flex-1 p-3 sm:p-4 pb-[calc(6.5rem+env(safe-area-inset-bottom,0px))] sm:pb-28 space-y-3 select-none bg-transparent min-h-[calc(100dvh-140px)] text-glass-primary">
      {/* 1. CABECERA LIMPIA: 3 PESTAÑAS CANÓNICAS STICKY COMPENSANDO HEADER FLOTANTE */}
      <div className="sticky top-[calc(var(--vessel-shell-header-h,3.5rem)+env(safe-area-inset-top,0px)+4px)] z-20 liquid-glass-sticky-bar rounded-[18px] pt-1.5 pb-2 px-2.5 sm:px-3 space-y-2 shadow-card-elevation">
        <SegmentedTabGroup
          tabs={tabItems}
          activeTab={chatFilter}
          onChange={(id) => setChatFilter(id as typeof chatFilter)}
          variant="obsidian"
          size="default"
          className="w-full"
          ariaLabel={language === "es" ? "Bandeja de comunicación" : "Communication inbox"}
        />

        {/* Sub-filtros rápidos para Hilos */}
        {chatFilter === "chats" && (unreadChatProfiles.length > 0 || hostingChatProfiles.length > 0) && (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
            <FilterPill
              label={language === "es" ? "Todos" : "All"}
              active={chatSubFilter === "all"}
              onClick={() => setChatSubFilter("all")}
              count={profilesWithInteractions.length}
            />
            {unreadChatProfiles.length > 0 && (
              <FilterPill
                label={language === "es" ? "No leídos" : "Unread"}
                active={chatSubFilter === "unread"}
                variant="blood"
                onClick={() => setChatSubFilter("unread")}
                count={unreadChatProfiles.length}
              />
            )}
            {hostingChatProfiles.length > 0 && (
              <FilterPill
                label={language === "es" ? "Tienen lugar 🏠" : "Hosting 🏠"}
                active={chatSubFilter === "hosting"}
                variant="emerald"
                onClick={() => setChatSubFilter("hosting")}
                count={hostingChatProfiles.length}
              />
            )}
          </div>
        )}
      </div>

      {/* 2. SMART TRAY: CITAS DE HOY & PIN ACTIVO (CONFIRMADOS REALES) */}
      {chatFilter === "chats" && (activeRendezvous || todayUpcomingDates.length > 0) && (
        <div className="space-y-1.5 pt-0.5">
          <div className="flex items-center justify-between px-1">
            <span className="text-[10px] font-black uppercase font-mono tracking-wider text-bloodNeon flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-bloodNeon" />
              <span>{language === "es" ? "Citas de hoy & encuentros confirmados" : "Today's Dates & Meets"}</span>
            </span>
            <span className="text-[10px] text-glass-muted font-mono">
              {(activeRendezvous ? 1 : 0) + todayUpcomingDates.length} {language === "es" ? "ACTIVAS" : "ACTIVE"}
            </span>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
            {/* Cápsula de PIN Activo (Rendezvous) */}
            {activeRendezvous && (() => {
              const targetProfile = profilesMap.get(activeRendezvous.profileId);
              return (
                <BrutalistButton
                  key="rendezvous-capsule"
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    audioEngine.playPulse();
                    onOpenChat(activeRendezvous.profileId);
                  }}
                  className="flex items-center gap-2.5 p-2 pr-3 rounded-2xl satin-surface-card border-none text-left transition-all cursor-pointer shadow-card flex-shrink-0 active:scale-98 text-glass-primary h-auto"
                >
                  <TacticalAvatar
                    src={targetProfile?.avatarUrl}
                    alt={activeRendezvous.profileCodename}
                    codename={activeRendezvous.profileCodename}
                    size="xs"
                    borderVariant="blood"
                    hasUnreadPing={true}
                    pingVariant="blood"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-black text-glass-primary truncate">
                        {activeRendezvous.profileCodename}
                      </span>
                      <span className="text-[8px] font-mono font-black px-1.5 py-0.5 rounded bg-bloodNeon text-white uppercase">
                        PIN ACTIVO
                      </span>
                    </div>
                    <p className="text-[10px] text-bloodNeon font-mono font-medium truncate flex items-center gap-1">
                      <MapPin className="w-3 h-3 flex-shrink-0" />
                      <span>{language === "es" ? "Encuentro en curso" : "Meet in progress"}</span>
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-bloodNeon ml-1 flex-shrink-0" />
                </BrutalistButton>
              );
            })()}

            {/* Cápsulas de Citas Agendadas para Hoy */}
            {todayUpcomingDates.map((entry) => {
              const partnerId = entry.person.profileId;
              const partnerProfile = partnerId ? profilesMap.get(partnerId) : undefined;
              return (
                <BrutalistButton
                  key={entry.id}
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    audioEngine.playPulse();
                    if (partnerId) {
                      onOpenChat(partnerId);
                    }
                  }}
                  className="flex items-center gap-2.5 p-2 pr-3 rounded-2xl satin-surface-card border-none text-left transition-all cursor-pointer shadow-violet-soft flex-shrink-0 active:scale-98 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-electricViolet h-auto text-glass-primary"
                >
                  <TacticalAvatar
                    src={entry.person.avatarUrl || partnerProfile?.avatarUrl}
                    alt={entry.person.codename}
                    codename={entry.person.codename}
                    size="xs"
                    borderVariant="violet"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-black text-glass-primary truncate">
                        {entry.person.codename}
                      </span>
                      {entry.time && (
                        <span className="text-[9px] font-mono font-bold text-electricViolet-glow">
                          {entry.time} hs
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-glass-muted font-mono truncate flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-electricViolet flex-shrink-0" />
                      <span>{language === "es" ? "Cita agendada hoy" : "Date today"}</span>
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-electricViolet-glow ml-1 flex-shrink-0" />
                </BrutalistButton>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. SMART TRAY: PEGARON ONDA 🔥 (MATCHES MUTUOS LISTOS PARA HABLAR) */}
      {chatFilter === "chats" && mutualPulseProfiles.length > 0 && (
        <div className="space-y-1.5 pt-0.5">
          <div className="flex items-center justify-between px-1">
            <span className="text-[10px] font-black uppercase font-mono tracking-wider text-mintNeon flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-mintNeon fill-current" />
              <span>{language === "es" ? "Pegaron Onda 🔥 (Matches para chatear)" : "Mutual Matches 🔥"}</span>
            </span>
            <span className="text-[10px] text-glass-muted font-mono">
              {mutualPulseProfiles.length} {language === "es" ? "NUEVOS" : "NEW"}
            </span>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
            {mutualPulseProfiles.map((pulse) => {
              const partnerProfile = pulse.profile;
              if (!partnerProfile) return null;
              return (
                <BrutalistButton
                  key={`mutual-${partnerProfile.id}`}
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    audioEngine.playPulse();
                    onOpenChat(partnerProfile.id);
                  }}
                  className="flex items-center gap-2.5 p-2 pr-3 rounded-2xl satin-surface-card border-none text-left transition-all cursor-pointer shadow-card flex-shrink-0 active:scale-98 text-glass-primary h-auto"
                >
                  <TacticalAvatar
                    src={partnerProfile.avatarUrl}
                    alt={partnerProfile.codename}
                    codename={partnerProfile.codename}
                    size="xs"
                    borderVariant="emerald"
                    hasUnreadPing={true}
                    pingVariant="emerald"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-black text-glass-primary truncate">
                        {partnerProfile.codename}
                      </span>
                      <span className="text-[8px] font-mono font-black px-1.5 py-0.5 rounded bg-emerald-600 text-white uppercase">
                        ONDA MUTUA
                      </span>
                    </div>
                    <p className="text-[10px] text-mintNeon font-mono truncate flex items-center gap-1">
                      <Zap className="w-3 h-3 text-mintNeon flex-shrink-0 fill-current" />
                      <span>{language === "es" ? "Toque correspondido · Chateá" : "Mutual tap · Chat"}</span>
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-mintNeon ml-1 flex-shrink-0" />
                </BrutalistButton>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. BANDEJA DE CONVERSACIONES ERGONÓMICAS (O TOQUES) */}
      {chatFilter === "pulses" ? (
        <PulsesView onOpenChat={onOpenChat} />
      ) : (
        <div className="space-y-2 pt-1">
          {filteredChatList.length > 0 ? (
            filteredChatList.map((profile) => {
              const thread = chatMessages[profile.id] || [];
              const lastMsg = thread[thread.length - 1];
              const signalCount = transmissions[profile.id] || 0;
              const dossier = getProfileDossier(profile.id);
              const inCircle = isCircleMember(profile.id);
              const hasPactAccepted = Object.values(pacts || {}).some(
                (p) =>
                  (p.status === "accepted" || p.status === "completed") &&
                  (p.partyA?.userId === profile.id || p.partyB?.userId === profile.id)
              );
              const threadStatus = calculateThreadStatus(profile.id, thread, {
                hasPact: hasPactAccepted,
                isCircleMember: inCircle,
              });

              const unreadCount = thread.filter(
                (m) => m.senderId !== "me" && m.senderId !== "system" && !m.isRead
              ).length;

            // Formateo sintetizado e inequívoco del snippet de última interacción
            let snippetContent: React.ReactNode = null;
            if (lastMsg) {
              if (lastMsg.isBurnOnView || lastMsg.isBurned) {
                snippetContent = (
                  <span className="flex items-center gap-1 text-bloodNeon font-mono text-[11px]">
                    <Flame className="w-3 h-3 animate-pulse" />
                    <span>{language === "es" ? "Mensaje efímero (1 sola vista)" : "Burn message"}</span>
                  </span>
                );
              } else if (lastMsg.isVoiceMessage) {
                snippetContent = (
                  <span className="flex items-center gap-1 text-mintNeon font-mono text-[11px]">
                    <Mic className="w-3 h-3" />
                    <span>
                      {language === "es"
                        ? `Audio (${lastMsg.voiceData?.durationSeconds || 0}s)`
                        : `Voice note (${lastMsg.voiceData?.durationSeconds || 0}s)`}
                    </span>
                  </span>
                );
              } else if (
                lastMsg.isKindClosure ||
                (lastMsg.text && lastMsg.text.includes("PROTOCOLO CERO PLANTONES")) ||
                (lastMsg.text && lastMsg.text.includes("Puntos de Respeto"))
              ) {
                snippetContent = (
                  <span className="flex items-center gap-1 text-emerald-400 font-mono text-[11px] font-semibold">
                    <span>✌️</span>
                    <span>{language === "es" ? "Salida con onda (+5 Respeto)" : "Kind exit (+5 Respect)"}</span>
                  </span>
                );
              } else if (lastMsg.isSecureWaypoint) {
                snippetContent = (
                  <span className="flex items-center gap-1 text-electricViolet-glow font-mono text-[11px]">
                    <MapPin className="w-3 h-3" />
                    <span>{language === "es" ? "Esquina pactada (Fase 1)" : "Safe waypoint"}</span>
                  </span>
                );
              } else if (lastMsg.isEncounterTicket) {
                snippetContent = (
                  <span className="flex items-center gap-1 text-amber-300 font-mono text-[11px]">
                    <Calendar className="w-3 h-3" />
                    <span>{language === "es" ? "Ticket de cita enviado" : "Encounter ticket"}</span>
                  </span>
                );
              } else if (lastMsg.isPreFlightChecklist) {
                snippetContent = (
                  <span className="flex items-center gap-1 text-electricViolet-glow font-mono text-[11px]">
                    <Zap className="w-3 h-3" />
                    <span>{language === "es" ? "Acuerdo de encuentro" : "Pre-flight agreement"}</span>
                  </span>
                );
              } else {
                snippetContent = lastMsg.text;
              }
            } else if (hasMutualPulse?.(profile.id)) {
              snippetContent = (
                <span className="text-mintNeon font-mono text-[11px] font-bold flex items-center gap-1">
                  <Zap className="w-3 h-3 text-mintNeon flex-shrink-0 fill-current" />
                  <span>
                    {language === "es" ? "¡Pegaron onda! Toque correspondido" : "Mutual match! Tap returned"}
                  </span>
                </span>
              );
            } else if (signalCount > 0) {
              snippetContent = (
                <span className="text-electricViolet-glow font-mono text-[11px] flex items-center gap-1">
                  <Zap className="w-3 h-3" />
                  <span>
                    {language === "es" ? `Toque enviado (+${signalCount})` : `Tap sent (+${signalCount})`}
                  </span>
                </span>
              );
            } else {
              snippetContent = (
                <span className="italic text-glass-muted text-[11px]">
                  {language === "es" ? "Chat listo..." : "Chat ready..."}
                </span>
              );
            }

            return (
              <div
                key={profile.id}
                className={`group relative flex items-center justify-between gap-3 p-3 rounded-[20px] transition-all duration-200 border-none [content-visibility:auto] [contain-intrinsic-size:0_76px] ${
                  unreadCount > 0
                    ? "liquid-glass-sheet shadow-card ring-1 ring-electricViolet/40 text-glass-primary"
                    : "satin-surface-card hover:brightness-105 shadow-card text-glass-primary"
                }`}
              >
                {/* IZQUIERDA: AVATAR TÁCTICO INDEPENDIENTE (CLICK ABRE FICHA DIRECTA) */}
                <div className="relative flex-shrink-0">
                  <TacticalAvatar
                    src={profile.avatarUrl}
                    alt={profile.codename}
                    codename={profile.codename}
                    size="sm"
                    borderVariant={
                      profile.bodyState === "open"
                        ? "emerald"
                        : profile.bodyState === "occupied"
                        ? "blood"
                        : "violet"
                    }
                    bodyState={profile.bodyState}
                    isFogMode={profile.isFogMode}
                    hasUnreadPing={unreadCount > 0}
                    pingVariant="blood"
                    onClick={() => setSelectedProfile(profile)}
                    soundEffect="pulse"
                    ariaLabel={language === "es" ? `Ver perfil de ${profile.codename}` : `View profile of ${profile.codename}`}
                  />
                </div>

                {/* CENTRO Y DERECHA: BOTÓN SEMÁNTICO PRINCIPAL (LÍNEAS 1 Y 2 UNIFORMES) */}
                <BrutalistButton
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    audioEngine.playPulse();
                    onOpenChat(profile.id);
                  }}
                  aria-label={
                    language === "es"
                      ? `Abrir chat con ${dossier?.customAlias || profile.codename}`
                      : `Open chat with ${dossier?.customAlias || profile.codename}`
                  }
                  className="min-w-0 flex-1 flex flex-col justify-center text-left cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-electricViolet rounded-xl p-0.5 transition-transform active:scale-[0.99] h-auto"
                >
                  {/* Fila 1: Identidad, micro-tags, hora */}
                  <div className="flex items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                      <span
                        className={`text-sm truncate font-mono ${
                          unreadCount > 0
                            ? "text-glass-primary font-black"
                            : "text-glass-primary group-hover:text-electricViolet-glow font-bold"
                        } transition-colors`}
                      >
                        {dossier?.customAlias || profile.codename}
                      </span>
                      {profile.showAge && (
                        <span className="text-[11px] text-glass-muted font-mono flex-shrink-0">
                          · {profile.age}
                        </span>
                      )}
                      {profile.verification?.isVerified && (
                        <VerificationBadge verification={profile.verification} size="xs" />
                      )}
                      {profile.isAntiGhost && (
                        <AntiGhostBadge
                          respectScore={profile.respectScore}
                          responseRateMinutes={profile.responseRateMinutes}
                          size="xs"
                        />
                      )}
                      {/* Micro-tags integrados en línea 1 para no desfasar la altura del card */}
                      {inCircle ? (
                        <TacticalBadge
                          variant="emerald"
                          size="xs"
                          className="!px-1.5 !py-0.5 !bg-mintNeon/20 !border-0 !text-mintNeon font-bold"
                        >
                          <span>CÍRCULO</span>
                        </TacticalBadge>
                      ) : !hasPactAccepted && threadStatus.hoursRemaining <= 24 ? (
                        <span className="text-[9px] font-mono text-glass-muted bg-obsidian-hover/65 px-1.5 py-0.5 rounded border-0">
                          {threadStatus.hoursRemaining}h
                        </span>
                      ) : null}
                      {renderExitProtocolPill(profile.exitProtocol)}
                      {profile.onTheClock?.isActive && (
                        <TacticalBadge
                          variant="violet"
                          size="xs"
                          className="!px-1.5 !py-0.5 !bg-electricViolet/20 !border-0 !text-electricViolet-glow font-bold"
                          pulse
                        >
                          <span>YA</span>
                        </TacticalBadge>
                      )}
                    </div>

                    {lastMsg && (() => {
                      const timeStr = formatLocaleTime24h(lastMsg.timestamp, language);
                      if (!timeStr) return null;
                      return (
                        <span
                          className={`text-[10px] font-mono flex-shrink-0 flex items-center gap-1 ${
                            unreadCount > 0 ? "text-electricViolet-glow font-black" : "text-glass-muted"
                          }`}
                        >
                          <Clock className="w-3 h-3" aria-hidden="true" />
                          {timeStr}
                        </span>
                      );
                    })()}
                  </div>

                  {/* Fila 2: Snippet sintetizado y etiquetas derechas (Lugar / Unread) */}
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <p
                      className={`text-xs truncate font-sans ${
                        unreadCount > 0
                          ? "text-glass-primary font-semibold"
                          : "text-glass-muted group-hover:text-glass-secondary"
                      }`}
                    >
                      {snippetContent}
                    </p>

                    {/* Micro-etiquetas derechas: Tiene depto y contador no leídos */}
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      {hasHostingCapability(profile.mobility) && (
                        <TacticalBadge
                          variant="neutral"
                          size="xs"
                          className="!px-1.5 !py-0.5 !text-glass-muted !bg-obsidian-hover/65 !border-0"
                        >
                          <span>{language === "es" ? "Depto" : "Apt"}</span>
                        </TacticalBadge>
                      )}
                      {unreadCount > 0 && (
                        <TacticalBadge
                          variant="violet"
                          size="xs"
                          className="!px-2 !py-0.5 !rounded-full shadow-violet-soft font-black text-white !bg-electricViolet"
                        >
                          <span>{unreadCount}</span>
                        </TacticalBadge>
                      )}
                    </div>
                  </div>
                </BrutalistButton>
              </div>
            );
          })
        ) : (
          /* ESTADO VACÍO CONTEXTUAL SEGÚN PESTAÑA (ADAPTATIVO DUAL-APPEARANCE) */
          <div className="satin-surface-card rounded-[24px] border-0 p-8 text-center my-6 space-y-4">
            <div className="w-14 h-14 rounded-[18px] bg-electricViolet/16 border-0 flex items-center justify-center mx-auto text-electricViolet-glow shadow-[0_0_20px_rgba(139,92,246,0.2)]">
              <MessageSquare className="w-7 h-7" aria-hidden="true" />
            </div>

            <div className="space-y-1">
              <h3 className="text-sm font-bold text-glass-primary tracking-tight">
                {chatSubFilter === "hosting"
                  ? (language === "es" ? "Sin chats con lugar disponible" : "No chats with host available")
                  : chatSubFilter === "unread"
                  ? (language === "es" ? "¡Estás al día!" : "All caught up!")
                  : t.chat.noChatsTitle}
              </h3>
              <p className="text-xs text-glass-muted max-w-xs mx-auto leading-relaxed">
                {chatSubFilter === "hosting"
                  ? (language === "es"
                      ? "Ninguno de tus chats actuales tiene lugar para recibir en este momento."
                      : "None of your active chats have a place to host right now.")
                  : chatSubFilter === "unread"
                  ? (language === "es"
                      ? "No tenés mensajes pendientes de lectura en este momento."
                      : "No unread messages right now.")
                  : t.chat.noChatsDesc}
              </p>
            </div>

            <div className="pt-2 flex justify-center">
              {chatSubFilter !== "all" ? (
                <BrutalistButton
                  variant="outline"
                  size="default"
                  onClick={() => setChatSubFilter("all")}
                  soundEffect="pulse"
                  aria-label={language === "es" ? "Ver todos los chats" : "View all chats"}
                >
                  <span>{language === "es" ? "Ver todos los chats" : "View all chats"}</span>
                </BrutalistButton>
              ) : (
                <BrutalistButton
                  variant="primary"
                  size="default"
                  onClick={() => {
                    setActiveView("grid");
                    safeStartViewTransition(() => {
                      router.push("/radar");
                    });
                  }}
                  soundEffect="pulse"
                  aria-label={t.pulses?.goToGrid || (language === "es" ? "Explorar Radar" : "Explore Radar")}
                >
                  <LayoutGrid className="w-4 h-4 stroke-[2.5]" />
                  <span>{t.pulses?.goToGrid || (language === "es" ? "Explorar Radar" : "Explore Radar")}</span>
                </BrutalistButton>
              )}
            </div>
          </div>
        )}
      </div>
    )}

      {/* Espaciador de seguridad para scroll completo sobre dock de navegación */}
      <div className="h-8 flex-shrink-0" aria-hidden="true" />
    </div>
  );
};
