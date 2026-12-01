"use client";

import React, { useEffect, useState } from "react";
import { Play, Pause } from "lucide-react";
import { VoiceSnippet } from "@/types/vessel";
import { useLogistics, useSettings } from "@/context/VesselContext";
import { audioPlayerService } from "@/lib/audio/audioPlayerService";
import { pickLang } from "@/lib/i18n/translations";
import { BrutalistButton, StealthCard, TacticalBadge } from "@/components/ui";

interface VoiceVibePlayerProps {
  voice?: VoiceSnippet;
  compact?: boolean;
}

export const VoiceVibePlayer: React.FC<VoiceVibePlayerProps> = ({ voice, compact = false }) => {
  const { activePlayingVoiceId, playVoiceVibe, stopVoiceVibe } = useLogistics();
  const { language, t } = useSettings();
  const [progress, setProgress] = useState(0);

  const isPlaying = voice ? activePlayingVoiceId === voice.id : false;

  useEffect(() => {
    if (isPlaying && voice) {
      const prevProgress = audioPlayerService.onProgress;
      audioPlayerService.onProgress = (p, id) => {
        if (id === voice.id) setProgress(p.progress);
        if (prevProgress) prevProgress(p, id);
      };
      return () => {
        audioPlayerService.onProgress = prevProgress;
        setProgress(0);
      };
    } else {
      setProgress(0);
    }
  }, [isPlaying, voice]);

  if (!voice) return null;

  const handleTogglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isPlaying) {
      stopVoiceVibe();
    } else {
      playVoiceVibe(voice);
    }
  };

  const defaultWaveform = [25, 55, 80, 100, 65, 45, 90, 85, 60, 40, 75, 50, 30];
  const waveform = voice.waveform && voice.waveform.length > 0 ? voice.waveform : defaultWaveform;

  if (compact) {
    return (
      <BrutalistButton
        type="button"
        variant={isPlaying ? "primary" : "glass"}
        size="sm"
        onClick={handleTogglePlay}
        className={`inline-flex items-center gap-1.5 !px-3 !py-2 !min-h-[44px] !min-w-[44px] !rounded-lg text-xs font-sans font-semibold tabular-nums border-0 shadow-sm ${
          isPlaying ? "shadow-violet-soft animate-pulse" : ""
        }`}
        title={isPlaying ? t.tacticalSuite.voiceVibe.playing : t.tacticalSuite.voiceVibe.listen}
        aria-label={isPlaying ? "Pausar nota de voz" : "Reproducir nota de voz"}
      >
        {isPlaying ? (
          <Pause className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
        ) : (
          <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
        )}
        <span>{voice.durationSeconds || 5}s</span>
        <span className="flex items-end gap-0.5 h-2.5" aria-hidden="true">
          {[40, 90, 60].map((h, i) => {
            const isPassed = progress >= i / 3;
            return (
              <span
                key={i}
                className={`w-0.5 rounded-full transition-all ${
                  isPlaying ? (isPassed ? "bg-white" : "bg-white/50") : "bg-electricViolet/80"
                }`}
                style={{ height: `${isPlaying ? (isPassed ? h : h * 0.7) : h}%` }}
              />
            );
          })}
        </span>
      </BrutalistButton>
    );
  }

  return (
    <StealthCard
      tone={isPlaying ? "violet" : "card"}
      padding="sm"
      radius="md"
      elevated={false}
      className="flex items-center justify-between gap-3 transition-all"
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <BrutalistButton
          type="button"
          variant={isPlaying ? "primary" : "glass"}
          size="icon"
          onClick={handleTogglePlay}
          aria-label={isPlaying ? "Pausar nota de voz" : "Reproducir nota de voz"}
          className="!rounded-xl shrink-0"
        >
          {isPlaying ? (
            <Pause className="w-4 h-4 fill-current" aria-hidden="true" />
          ) : (
            <Play className="w-4 h-4 fill-current" aria-hidden="true" />
          )}
        </BrutalistButton>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="font-sans text-xs font-bold text-glass-primary truncate">
              {pickLang(language, "Audio de presentación", "Voice Note", "Áudio de apresentação")}
            </span>
            <TacticalBadge variant="violet" size="xs">
              {voice.durationSeconds || 5}s
            </TacticalBadge>
          </div>
          <p className="text-[11px] font-sans text-glass-secondary truncate max-w-[180px]">
            {voice.label || pickLang(language, "Nota de voz auténtica", "Authentic voice note", "Áudio autêntico")}
          </p>
        </div>
      </div>

      {/* Ecualizador visual */}
      <div className="flex items-end gap-1 h-6 pr-1 relative overflow-hidden shrink-0" aria-hidden="true">
        {waveform.map((val, idx) => {
          const isPassed = progress >= idx / waveform.length;
          return (
            <span
              key={idx}
              className={`w-1 rounded-full transition-all duration-150 ${
                isPlaying
                  ? isPassed
                    ? "bg-electricViolet shadow-sm shadow-electricViolet"
                    : "bg-electricViolet/30"
                  : "bg-glass-rim"
              }`}
              style={{
                height: `${isPlaying ? (isPassed ? val : Math.max(15, val * 0.6)) : val}%`,
              }}
            />
          );
        })}
      </div>
    </StealthCard>
  );
};
