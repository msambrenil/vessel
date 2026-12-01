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
import { pickLang } from "@/lib/i18n/translations";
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

export const ChatVoiceRecorderInline: React.FC<
  ChatVoiceRecorderInlineProps
> = ({ onSend, onCancel, isBurnMode }) => {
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
    <div className="flex w-full items-center p-2.5 sm:p-3 bg-transparent border-0 gap-2">
      {/* Cancel Button (44x44px) */}
      <StealthButton
        variant="secondary"
        size="icon"
        onClick={handleCancel}
        aria-label={
          t.chat.voiceCancel ||
          pickLang(language, "Cancelar grabación", "Cancel recording", "Cancelar gravação")
        }
        className="flex-shrink-0"
      >
        <X className="w-4 h-4" aria-hidden="true" />
      </StealthButton>

      {/* Recording State */}
      {(status === "recording" || status === "requesting") && (
        <div className="flex-1 flex items-center justify-between px-3 min-h-[44px] rounded-[16px] bg-bloodNeon/12 ring-1 ring-inset ring-bloodNeon/25">
          <div className="flex items-center space-x-2.5">
            <div className="w-2 h-2 rounded-full bg-bloodNeon animate-pulse" />
            <span className="font-sans tabular-nums font-semibold text-xs text-bloodNeon">
              {formatDuration(secondsElapsed)} / {formatDuration(maxSeconds)}
            </span>
          </div>

          <div className="flex items-center space-x-1 h-5 overflow-hidden flex-1 mx-3 justify-center">
            {waveformLevels.slice(0, 20).map((level, i) => (
              <div
                key={i}
                className="w-1 bg-bloodNeon/70 rounded-full transition-all duration-100"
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
              pickLang(language, "Detener grabación", "Stop recording", "Parar gravação")
            }
            className="!rounded-full -mr-1 !bg-bloodNeon/20 !text-bloodNeon hover:!bg-bloodNeon/35"
          >
            <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
          </StealthButton>
        </div>
      )}

      {/* Error State */}
      {status === "error" && (
        <div className="flex-1 flex items-center justify-between gap-2 px-3 min-h-[44px] rounded-[16px] bg-bloodNeon/14 ring-1 ring-inset ring-bloodNeon/30 text-bloodNeon font-sans text-xs font-medium">
          <div className="flex items-center gap-1.5 min-w-0">
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="truncate">
              {pickLang(
                language,
                "Micrófono bloqueado o no disponible",
                "Microphone blocked or unavailable",
                "Microfone bloqueado ou indisponível"
              )}
            </span>
          </div>
          <StealthButton
            variant="danger"
            size="compact"
            onClick={() => startRecording()}
            className="flex-shrink-0 !bg-bloodNeon !text-white"
          >
            {pickLang(language, "Reintentar", "Retry", "Tentar novamente")}
          </StealthButton>
        </div>
      )}

      {/* Recorded State */}
      {status === "recorded" && recordedResult && (
        <div className="flex-1 flex items-center justify-between px-3 min-h-[44px] rounded-[16px] bg-electricViolet/14 ring-1 ring-inset ring-electricViolet/25">
          <StealthButton
            variant="secondary"
            size="compact-icon"
            soundEffect="none"
            onClick={togglePlayPreview}
            aria-label={
              isPlaying
                ? pickLang(language, "Pausar vista previa", "Pause preview", "Pausar prévia")
                : pickLang(language, "Escuchar grabación", "Play preview", "Ouvir gravação")
            }
            className="!rounded-full -ml-1 !bg-electricViolet/20 !text-[var(--vessel-accent-ink)] hover:!bg-electricViolet/32"
          >
            {isPlaying ? (
              <Pause className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Play className="w-3.5 h-3.5 ml-0.5" aria-hidden="true" />
            )}
          </StealthButton>

          <div className="flex items-center space-x-1 h-5 overflow-hidden flex-1 mx-3 justify-center">
            {recordedResult.waveform.slice(0, 20).map((level, i) => (
              <div
                key={i}
                className="w-1 bg-electricViolet/70 rounded-full"
                style={{ height: `${Math.max(20, level)}%` }}
              />
            ))}
          </div>

          <div className="flex items-center space-x-2">
            {isBurnMode && (
              <Flame className="w-4 h-4 text-bloodNeon" aria-hidden="true" />
            )}
            <span className="font-sans tabular-nums font-semibold text-xs text-glass-primary">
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
          pickLang(language, "Enviar audio de voz", "Send voice note", "Enviar áudio")
        }
        className="flex-shrink-0"
      >
        <Send className="w-4 h-4" aria-hidden="true" />
      </StealthButton>
    </div>
  );
};
