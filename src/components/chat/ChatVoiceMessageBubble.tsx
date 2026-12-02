"use client";

import React, { useState, useEffect } from "react";
import { Play, Pause, Flame } from "lucide-react";
import { audioPlayerService } from "@/lib/audio/audioPlayerService";
import { useSettings } from "@/context/VesselContext";
import { pickLang } from "@/lib/i18n/localize";
import { StealthButton } from "@/components/ui";

interface ChatVoiceMessageBubbleProps {
  messageId: string;
  voiceData: { audioUrl: string; durationSeconds: number; waveform: number[] };
  isMine: boolean;
  isBurnOnView?: boolean;
  isBurned?: boolean;
  timestamp: string;
  onBurn?: (messageId: string) => void;
}

export const ChatVoiceMessageBubble: React.FC<ChatVoiceMessageBubbleProps> = ({
  messageId,
  voiceData,
  isMine,
  isBurnOnView,
  isBurned,
  timestamp,
  onBurn,
}) => {
  const { t, language } = useSettings();
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (audioPlayerService.isPlaying(messageId)) {
      setIsPlaying(true);
    }
  }, [messageId]);

  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      const playing = audioPlayerService.isPlaying(messageId);
      if (!playing) {
        setIsPlaying(false);
        if (!audioPlayerService.getCurrentPlayingId()) {
          setProgress(0);
        }
        return;
      }

      const current = audioPlayerService.getCurrentTime();
      const dur = voiceData.durationSeconds || 1;
      setProgress(Math.min(1, current / dur));
    }, 100);

    return () => clearInterval(interval);
  }, [messageId, isPlaying, voiceData.durationSeconds]);

  const togglePlay = () => {
    if (isBurned) return;

    audioPlayerService.onStateChange = (state, id) => {
      if (id === messageId) {
        setIsPlaying(state === "playing");
        if (state === "ended") {
          setProgress(0);
          if (isBurnOnView && !isBurned && !isMine) {
            onBurn?.(messageId);
          }
        }
      } else if (state === "playing") {
        setIsPlaying(false);
      }
    };

    audioPlayerService.onProgress = (prog, id) => {
      if (id === messageId) {
        setProgress(prog.progress);
      }
    };

    audioPlayerService.play(voiceData.audioUrl, messageId);
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const bubbleBg = isMine
    ? "liquid-glass-prominent text-white rounded-br-xs shadow-[0_4px_14px_rgba(224,90,71,0.25)] border-0"
    : "satin-surface-card border-0 text-glass-primary rounded-bl-xs shadow-card";

  const waveformBars = (
    Array.isArray(voiceData?.waveform) && voiceData.waveform.length > 0
      ? voiceData.waveform
      : [30, 50, 70, 40, 60, 80, 50, 40, 30, 60, 45, 35]
  ).slice(0, 20);

  if (isBurned) {
    return (
      <div className="flex flex-col space-y-1">
        <div className="satin-well-input rounded-full px-3 py-1.5 inline-flex items-center gap-1.5 text-[11px] font-sans text-glass-muted">
          <Flame className="w-3.5 h-3.5 opacity-60 shrink-0" aria-hidden="true" />
          <span>
            {pickLang(
              language,
              "Mensaje efímero eliminado",
              "Ephemeral message deleted",
              "Mensagem efêmera apagada"
            )}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col space-y-1">
      <div
        className={`relative flex items-center p-2.5 rounded-[20px] ${bubbleBg} min-w-[176px] w-full max-w-[280px] space-x-3`}
      >
        <StealthButton
          variant="tactical"
          size="icon"
          soundEffect="none"
          onClick={togglePlay}
          disabled={isBurned}
          className={`!rounded-full flex-shrink-0 border-0 ${
            isMine
              ? "!bg-white/20 hover:!bg-white/30 !text-white"
              : "satin-well-input hover:brightness-105 text-glass-primary"
          }`}
          aria-label={
            isPlaying
              ? pickLang(language, "Pausar nota de voz", "Pause voice note", "Pausar áudio")
              : pickLang(language, "Reproducir nota de voz", "Play voice note", "Reproduzir áudio")
          }
        >
          {isPlaying ? (
            <Pause className="w-4 h-4" aria-hidden="true" />
          ) : (
            <Play className="w-4 h-4 ml-0.5" aria-hidden="true" />
          )}
        </StealthButton>

        <div className="flex-1 flex flex-col justify-center">
          {isBurned ? (
            <div
              className={`flex items-center space-x-2 ${
                isMine ? "text-white/80" : "text-glass-muted"
              }`}
            >
              <Flame className="w-4 h-4 text-bloodNeon" aria-hidden="true" />
              <span className="text-xs font-sans">{t.chat.voiceBurnNotice}</span>
            </div>
          ) : (
            <>
              <div className="flex items-center space-x-1 mb-1 h-5">
                {waveformBars.map((h, i) => {
                  const isActive = i / waveformBars.length <= progress;
                  const barHeight = Math.max(4, (h / 100) * 16);
                  return (
                    <div
                      key={i}
                      className={`w-1 rounded-full transition-colors duration-150 ${
                        isActive
                          ? isMine
                            ? "bg-white"
                            : "bg-electricViolet"
                          : isMine
                          ? "bg-white/35"
                          : "bg-glass-rim"
                      }`}
                      style={{ height: `${barHeight}px` }}
                    />
                  );
                })}
              </div>
              <div className="flex justify-between items-center">
                <span
                  className={`font-sans tabular-nums text-[11px] font-medium ${
                    isMine ? "text-white/85" : "text-glass-muted"
                  }`}
                >
                  {isPlaying
                    ? formatDuration(
                        Math.floor(progress * voiceData.durationSeconds)
                      )
                    : formatDuration(voiceData.durationSeconds)}
                </span>
                {isBurnOnView && (
                  <Flame className="w-3.5 h-3.5 text-bloodNeon" aria-hidden="true" />
                )}
              </div>
            </>
          )}
        </div>
      </div>

      <span
        className={`text-[11px] font-sans tabular-nums text-glass-muted px-1 ${
          isMine ? "text-right" : "text-left"
        }`}
      >
        {timestamp}
      </span>
    </div>
  );
};
