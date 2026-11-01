"use client";

import React, { useState } from "react";
import {
  Square,
  X,
  Send,
  Play,
  Pause,
  Flame,
  AlertCircle,
} from "lucide-react";
import { useAudioRecorder } from "@/hooks/useAudioRecorder";
import { useSettings } from "@/context/VesselContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { audioPlayerService } from "@/lib/audio/audioPlayerService";
import { StealthButton } from "@/components/ui";

interface ChatVoiceRecorderInlineProps {
  onSend: (
    audioDataUri: string,
    durationSeconds: number,
    waveform: number[]
  ) => void;
  onCancel: () => void;
  isBurnMode: boolean;
}

export const ChatVoiceRecorderInline: React.FC<ChatVoiceRecorderInlineProps> = ({
  onSend,
  onCancel,
  isBurnMode,
}) => {
  const { t, language } = useSettings();

  const {
    status,
    secondsElapsed,
    maxSeconds,
    waveformLevels,
    recordedResult,
    startRecording,
    stopRecording,
    discardRecording,
  } = useAudioRecorder({ maxDurationMs: 60000 });

  const [isPlaying, setIsPlaying] = useState(false);

  React.useEffect(() => {
    if (status === "idle") {
      startRecording();
    }
  }, [status, startRecording]);

  const handleStop = () => {
    audioEngine.playPulse();
    stopRecording();
  };

  const handleCancel = () => {
    discardRecording();
    audioPlayerService.stop();
    onCancel();
  };

  const handleSend = () => {
    if (recordedResult) {
      onSend(
        recordedResult.dataUri,
        recordedResult.durationSeconds,
        recordedResult.waveform
      );
    }
  };

  const togglePlayPreview = () => {
    if (!recordedResult) return;

    if (isPlaying) {
      audioPlayerService.pause();
      setIsPlaying(false);
    } else {
      audioPlayerService.onStateChange = (state) => {
        setIsPlaying(state === "playing");
      };
      audioPlayerService.play(recordedResult.dataUri, "preview");
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="flex w-full items-center p-2.5 sm:p-3 bg-obsidian-surface border-0 space-x-2">
      {/* Cancel Button (44x44px) */}
      <StealthButton
        variant="secondary"
        size="icon"
        onClick={handleCancel}
        aria-label={
          t.chat.voiceCancel ||
          (language === "es" ? "Cancelar grabación" : "Cancel recording")
        }
        className="flex-shrink-0"
      >
        <X className="w-4 h-4" />
      </StealthButton>

      {/* Recording State */}
      {(status === "recording" || status === "requesting") && (
        <div className="flex-1 flex items-center justify-between px-3 min-h-[44px] rounded-[16px] bg-bloodNeon/12 border-0">
          <div className="flex items-center space-x-2.5">
            <div className="w-2 h-2 rounded-full bg-bloodNeon animate-pulse" />
            <span className="font-mono text-xs text-bloodNeon">
              {formatDuration(secondsElapsed)} / {formatDuration(maxSeconds)}
            </span>
          </div>

          <div className="flex items-center space-x-1 h-5 overflow-hidden flex-1 mx-3 justify-center">
            {waveformLevels.slice(0, 20).map((level, i) => (
              <div
                key={i}
                className="w-1 bg-bloodNeon/60 rounded-full transition-all duration-100"
                style={{ height: `${Math.max(20, level)}%` }}
              />
            ))}
          </div>

          <StealthButton
            variant="danger"
            size="compact-icon"
            soundEffect="none"
            onClick={handleStop}
            aria-label={
              t.chat.voiceTapToStop ||
              (language === "es" ? "Detener grabación" : "Stop recording")
            }
            className="!rounded-full -mr-1 !bg-bloodNeon/20 !text-bloodNeon hover:!bg-bloodNeon/35"
          >
            <Square className="w-3.5 h-3.5 fill-current" />
          </StealthButton>
        </div>
      )}

      {/* Error State */}
      {status === "error" && (
        <div className="flex-1 flex items-center justify-between gap-2 px-3 min-h-[44px] rounded-[16px] bg-bloodNeon/15 border-0 text-bloodNeon font-sans text-xs font-medium">
          <div className="flex items-center gap-1.5 min-w-0">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span className="truncate">
              {language === "es"
                ? "Micrófono bloqueado o no disponible"
                : "Microphone blocked or unavailable"}
            </span>
          </div>
          <StealthButton
            variant="danger"
            size="compact"
            onClick={() => startRecording()}
            className="flex-shrink-0 !bg-bloodNeon/25 !text-white hover:!bg-bloodNeon/40"
          >
            {language === "es" ? "Reintentar" : "Retry"}
          </StealthButton>
        </div>
      )}

      {/* Recorded State */}
      {status === "recorded" && recordedResult && (
        <div className="flex-1 flex items-center justify-between px-3 min-h-[44px] rounded-[16px] bg-electricViolet/14 border-0">
          <StealthButton
            variant="secondary"
            size="compact-icon"
            soundEffect="none"
            onClick={togglePlayPreview}
            aria-label={
              isPlaying
                ? language === "es"
                  ? "Pausar vista previa"
                  : "Pause preview"
                : language === "es"
                ? "Escuchar grabación"
                : "Play preview"
            }
            className="!rounded-full -ml-1 !bg-electricViolet/20 !text-electricViolet-glow hover:!bg-electricViolet/35"
          >
            {isPlaying ? (
              <Pause className="w-3.5 h-3.5" />
            ) : (
              <Play className="w-3.5 h-3.5 ml-0.5" />
            )}
          </StealthButton>

          <div className="flex items-center space-x-1 h-5 overflow-hidden flex-1 mx-3 justify-center">
            {recordedResult.waveform.slice(0, 20).map((level, i) => (
              <div
                key={i}
                className="w-1 bg-electricViolet/60 rounded-full"
                style={{ height: `${Math.max(20, level)}%` }}
              />
            ))}
          </div>

          <div className="flex items-center space-x-2">
            {isBurnMode && <Flame className="w-4 h-4 text-bloodNeon" />}
            <span className="font-mono text-xs text-neutral-200">
              {formatDuration(Math.floor(recordedResult.durationSeconds))}
            </span>
          </div>
        </div>
      )}

      {/* Send Button (44x44px) */}
      <StealthButton
        variant="primary"
        size="icon"
        onClick={handleSend}
        disabled={status !== "recorded"}
        aria-label={
          t.chat.voiceSendBtn ||
          (language === "es" ? "Enviar audio de voz" : "Send voice note")
        }
        className="flex-shrink-0"
      >
        <Send className="w-4 h-4" />
      </StealthButton>
    </div>
  );
};
