"use client";

import React from "react";
import { Activity, Flame, MessageCircle, Zap, ShieldCheck } from "lucide-react";
import { TacticalAvatar } from "@/components/ui/TacticalAvatar";
import { TacticalBadge } from "@/components/ui/TacticalBadge";
import { BrutalistButton } from "@/components/ui/BrutalistButton";
import { VesselProfile } from "@/types/vessel";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";

export interface ReceivedPulseWithProfile {
  id: string;
  fromProfileId: string;
  fromCodename?: string;
  timestamp: string;
  isRead: boolean;
  returned?: boolean;
  profile?: VesselProfile;
}

interface PulsesHorizontalRailProps {
  pulses: ReceivedPulseWithProfile[];
  unreadCount: number;
  onOpenChat: (profileId: string) => void;
  onReturnPulse: (profileId: string) => void;
  onSelectProfile?: (profile: VesselProfile) => void;
  hasMutualPulse?: (profileId: string) => boolean;
  language?: "es" | "en";
}

export const PulsesHorizontalRail: React.FC<PulsesHorizontalRailProps> = ({
  pulses,
  unreadCount,
  onOpenChat,
  onReturnPulse,
  onSelectProfile,
  hasMutualPulse,
  language = "es",
}) => {
  if (pulses.length === 0) return null;

  return (
    <section
      aria-label={language === "es" ? "Carril de toques recibidos" : "Incoming taps rail"}
      className="space-y-2 pt-1 pb-2 border-b border-glass-rim"
    >
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <Activity className="w-3.5 h-3.5 text-electricViolet animate-pulse" />
          <span className="text-[10px] font-mono font-black uppercase tracking-wider text-glass-secondary">
            {language === "es" ? "Toques Entrantes" : "Incoming Taps"}
          </span>
          <span className="text-[9px] font-mono px-1.5 py-0.2 rounded-full satin-well-input text-glass-secondary font-bold">
            {pulses.length}
          </span>
          {unreadCount > 0 && (
            <span className="text-[8px] font-mono font-black px-1.5 py-0.2 rounded bg-bloodNeon text-white animate-pulse">
              {unreadCount} {language === "es" ? "NUEVOS" : "NEW"}
            </span>
          )}
        </div>
        <span className="text-[9px] font-mono text-glass-muted">
          {language === "es" ? "Deslizá para responder" : "Swipe to respond"}
        </span>
      </div>

      <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar py-0.5 px-0.5">
        {pulses.map((item) => {
          const profile = item.profile;
          if (!profile) return null;
          const isMutual = hasMutualPulse ? hasMutualPulse(profile.id) : false;

          return (
            <div
              key={item.id}
              data-testid={`pulse-rail-card-${profile.id}`}
              className="flex-shrink-0 w-36 sm:w-40 p-2.5 rounded-2xl satin-surface-card border-none hover:brightness-105 transition-all flex flex-col justify-between shadow-card select-none text-glass-primary"
            >
              {/* Header de la micro-tarjeta: Avatar + Indicador de Onda Mutua */}
              <div className="flex items-start justify-between gap-1 mb-2">
                <BrutalistButton
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    audioEngine.playPulse();
                    if (onSelectProfile) onSelectProfile(profile);
                  }}
                  className="cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-electricViolet rounded-full p-0 h-auto w-auto"
                  title={language === "es" ? `Ver perfil de ${profile.codename}` : `View profile of ${profile.codename}`}
                >
                  <TacticalAvatar
                    src={profile.avatarUrl}
                    alt={profile.codename}
                    codename={profile.codename}
                    size="xs"
                    bodyState={profile.bodyState}
                    hasUnreadPing={!item.isRead}
                    pingVariant={isMutual ? "emerald" : "blood"}
                  />
                </BrutalistButton>

                {isMutual ? (
                  <span className="px-1.5 py-0.2 rounded-md bg-mintNeon/20 border border-mintNeon/50 text-mintNeon text-[8px] font-mono font-black uppercase tracking-wider flex items-center gap-0.5">
                    <Flame className="w-2.5 h-2.5" />
                    <span>ONDA</span>
                  </span>
                ) : !item.isRead ? (
                  <span className="w-2 h-2 rounded-full bg-bloodNeon animate-ping" />
                ) : null}
              </div>

              {/* Datos de Identidad & Proximidad */}
              <div className="min-w-0 mb-2.5">
                <div className="flex items-center gap-1">
                  <span className="text-xs font-mono font-bold text-glass-primary truncate">
                    {profile.codename}
                  </span>
                  {profile.verification?.isVerified && (
                    <ShieldCheck className="w-3 h-3 text-amber-400 flex-shrink-0" />
                  )}
                </div>
                <div className="flex items-center gap-1.5 text-[10px] font-mono text-glass-secondary mt-0.5 truncate">
                  <span>{profile.discretizedDistance?.displayLabel || "~200m"}</span>
                  {profile.role && (
                    <>
                      <span>•</span>
                      <span className="text-glass-primary font-bold">{profile.role}</span>
                    </>
                  )}
                </div>
              </div>

              {/* Botonera Táctica en 1 Tap */}
              <div className="grid grid-cols-2 gap-1.5 pt-1.5 border-t border-glass-rim">
                <BrutalistButton
                  type="button"
                  variant="glass"
                  size="sm"
                  onClick={() => {
                    audioEngine.playPulse();
                    onOpenChat(profile.id);
                  }}
                  className="relative h-9 min-h-[36px] !rounded-xl font-mono text-xs font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors"
                  aria-label={`Abrir chat con ${profile.codename}`}
                >
                  <MessageCircle className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Chat</span>
                </BrutalistButton>

                <BrutalistButton
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    audioEngine.playSubBass(70, 0.15);
                    onReturnPulse(profile.id);
                  }}
                  disabled={item.returned || isMutual}
                  className={`relative h-9 min-h-[36px] rounded-xl font-mono text-xs font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                    item.returned || isMutual
                      ? "bg-mintNeon/20 text-mintNeon border border-mintNeon/40 cursor-default"
                      : "bg-electricViolet/25 hover:bg-electricViolet/35 text-electricViolet-glow border border-electricViolet/40"
                  }`}
                  aria-label={`Responder toque a ${profile.codename}`}
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>{item.returned || isMutual ? "Onda" : "Toque"}</span>
                </BrutalistButton>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
