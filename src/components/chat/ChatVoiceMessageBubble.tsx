"use client";

import React, { useState, useEffect } from "react";
import { Play, Pause, Flame } from "lucide-react";
import { audioPlayerService } from "@/lib/audio/audioPlayerService";
import { useSettings } from "@/context/VesselContext";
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
    // Poll for progress ONLY while actively playing this voice message (Zero idle CPU drain)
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
          if (isBurnOnView && !isBurned) {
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
    ? "liquid-glass-prominent text-white rounded-br-xs shadow-violet-soft border border-electricViolet/40"
    : "satin-surface-card border-none text-glass-primary rounded-bl-xs shadow-card";
  const iconColor = isMine ? "text-white" : "text-glass-primary";

  return (
    <div
      className={`relative flex items-center p-2.5 rounded-[20px] ${bubbleBg} min-w-[210px] max-w-[290px] space-x-3`}
    >
      {/* Play/Pause Button (44x44px ergonomic target) */}
      <StealthButton
        variant="tactical"
        size="icon"
        soundEffect="none"
        onClick={togglePlay}
        disabled={isBurned}
        className="!rounded-full flex-shrink-0 satin-well-input hover:brightness-110 border-none"
        aria-label={
          isPlaying
            ? language === "es"
              ? "Pausar nota de voz"
              : "Pause voice note"
            : language === "es"
            ? "Reproducir nota de voz"
            : "Play voice note"
        }
      >
        {isPlaying ? (
          <Pause className={`w-4 h-4 ${iconColor}`} />
        ) : (
          <Play className={`w-4 h-4 ml-0.5 ${iconColor}`} />
        )}
      </StealthButton>

      {/* Waveform and Duration */}
      <div className="flex-1 flex flex-col justify-center">
        {isBurned ? (
          <div className="flex items-center space-x-2 text-neutral-500">
            <Flame className="w-4 h-4 text-bloodNeon/60" />
            <span className="text-xs font-sans">{t.chat.voiceBurnNotice}</span>
          </div>
        ) : (
          <>
            <div className="flex items-center space-x-1 mb-1 h-5">
              {(Array.isArray(voiceData?.waveform) &&
              voiceData.waveform.length > 0
                ? voiceData.waveform
                : [30, 50, 70, 40, 60, 80, 50, 40, 30, 60, 45, 35]
              )
                .slice(0, 20)
                .map((h, i) => {
                  const isActive = i / 20 <= progress;
                  const barHeight = Math.max(4, (h / 100) * 16);
                  return (
                    <div
                      key={i}
                      className={`w-1 rounded-full transition-colors duration-150 ${
                        isActive
                          ? isMine
                            ? "bg-electricViolet"
                            : "bg-white"
                          : "bg-concrete"
                      }`}
                      style={{ height: `${barHeight}px` }}
                    />
                  );
                })}
            </div>
            <div className="flex justify-between items-center">
              <span className="font-mono text-[10px] text-neutral-400">
                {isPlaying
                  ? formatDuration(
                      Math.floor(progress * voiceData.durationSeconds)
                    )
                  : formatDuration(voiceData.durationSeconds)}
              </span>
              {isBurnOnView && <Flame className="w-3 h-3 text-bloodNeon/85" />}
            </div>
          </>
        )}
      </div>

      {/* Timestamp */}
      <div className="absolute -bottom-5 right-1 flex items-center space-x-1">
        <span className="font-mono text-[10px] text-neutral-500">
          {timestamp}
        </span>
      </div>
    </div>
  );
};
