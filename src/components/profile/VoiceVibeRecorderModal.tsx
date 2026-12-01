"use client";

import React, { useState, useEffect } from "react";
import { useLogistics, useSettings } from "@/context/VesselContext";
import { VoiceSnippet } from "@/types/vessel";
import { useAudioRecorder } from "@/hooks/useAudioRecorder";
import { pickLang } from "@/lib/i18n/translations";
import { BrutalistButton, BrutalistModal } from "@/components/ui";

export const VoiceVibeRecorderModal: React.FC = () => {
  const {
    isVoiceRecorderOpen,
    closeVoiceRecorder,
    myVoiceVibe,
    saveMyVoiceVibe,
    deleteMyVoiceVibe,
    playVoiceVibe,
    activePlayingVoiceId,
  } = useLogistics();
  const { language, t } = useSettings();

  const {
    status,
    isSupported,
    secondsElapsed,
    maxSeconds,
    waveformLevels,
    recordedResult,
    errorCode,
    startRecording,
    stopRecording,
    discardRecording,
  } = useAudioRecorder({ maxDurationMs: 5000 });

  const [recordedSnippet, setRecordedSnippet] = useState<VoiceSnippet | null>(myVoiceVibe);

  useEffect(() => {
    if (status === 'recorded' && recordedResult) {
      const newSnippet: VoiceSnippet = {
        id: `vv-${Date.now()}`,
        audioUrl: recordedResult.dataUri,
        durationSeconds: Math.ceil(recordedResult.durationSeconds || 5),
        waveform: recordedResult.waveform || [],
        recordedAt: new Date().toISOString(),
        label: "Nota de voz - Perfil verificado",
      };
      setRecordedSnippet(newSnippet);
    }
  }, [status, recordedResult]);

  useEffect(() => {
    if (status === 'idle') {
      setRecordedSnippet(myVoiceVibe);
    }
  }, [myVoiceVibe, status]);

  if (!isVoiceRecorderOpen) return null;

  const handleSave = () => {
    if (recordedSnippet) {
      saveMyVoiceVibe(recordedSnippet);
    }
    closeVoiceRecorder();
  };

  const handleDelete = () => {
    deleteMyVoiceVibe();
    setRecordedSnippet(null);
    discardRecording();
  };

  const isRecording = status === "recording" || status === "requesting";
  const secondsLeft = maxSeconds - secondsElapsed;
  const isPlaying = recordedSnippet ? activePlayingVoiceId === recordedSnippet.id : false;

  return (
    <BrutalistModal
      isOpen={isVoiceRecorderOpen}
      onClose={closeVoiceRecorder}
      icon="🎙️"
      title={t.tacticalSuite.voiceVibe.title}
      subtitle="Audio de 5 segundos para transmitir tono, confianza y presencia real"
      maxWidth="md"
      ariaLabel={t.tacticalSuite.voiceVibe.title}
      contentClassName="p-6 flex flex-col items-center justify-center text-center space-y-5"
      footer={
        <div className="flex items-center justify-end gap-2">
          <BrutalistButton
            variant="ghost"
            size="compact"
            onClick={closeVoiceRecorder}
            className="text-xs font-mono"
          >
            {t.common.cancel}
          </BrutalistButton>
          {recordedSnippet && !isRecording && (
            <BrutalistButton
              variant="primary"
              size="compact"
              onClick={handleSave}
              className="font-mono text-xs font-bold uppercase tracking-wider"
            >
              Guardar en Perfil
            </BrutalistButton>
          )}
        </div>
      }
    >
      {!isSupported ? (
            <div className="p-4 bg-bloodNeon/12 ring-1 ring-bloodNeon/30 rounded-xl">
              <p className="text-bloodNeon font-mono text-xs">{t.tacticalSuite.voiceVibe.micNotSupported}</p>
            </div>
          ) : (
            <>
              {/* Círculo de grabación táctico */}
              <div className="relative">
                <BrutalistButton
                  type="button"
                  variant="ghost"
                  disabled={isRecording}
                  onClick={startRecording}
                  className={`!w-24 !h-24 !rounded-full border-0 flex flex-col items-center justify-center ${
                    isRecording
                      ? "!bg-bloodNeon/20 !text-bloodNeon animate-pulse shadow-lg shadow-bloodNeon/30 ring-2 ring-bloodNeon/40"
                      : "satin-surface-card liquid-glass-interactive !text-electricViolet-glow shadow-violet-soft"
                  }`}
                >
                  <span className="text-2xl">{isRecording ? "⏺" : "🎙️"}</span>
                  <span className="font-mono text-xs font-bold mt-1">
                    {isRecording ? `${secondsLeft}s` : "GRABAR"}
                  </span>
                </BrutalistButton>
                {isRecording && (
                  <div className="absolute -inset-2 rounded-full border-0 bg-bloodNeon/20 animate-ping pointer-events-none" />
                )}
              </div>

              {/* Estado o Instrucción */}
              <div>
                {status === "error" ? (
                  <p className="font-mono text-xs text-bloodNeon font-bold">
                    {errorCode === "not_allowed"
                      ? t.tacticalSuite.voiceVibe.micPermissionDenied
                      : errorCode === "no_device"
                      ? t.tacticalSuite.voiceVibe.micUnavailable
                      : t.tacticalSuite.voiceVibe.recordingFailed}
                  </p>
                ) : (
                  <p className="font-mono text-xs text-glass-primary font-bold">
                    {isRecording
                      ? "HABLA AHORA — GRABANDO TONO DE VOZ..."
                      : recordedSnippet
                      ? "¡AUDIO CAPTURADO CON ÉXITO!"
                      : "Toca para iniciar la grabación de 5 segundos"}
                  </p>
                )}
                <p className="text-[11px] text-glass-muted mt-1 max-w-xs">
                  Di tu apodo, en qué zona andás o qué pinta para hoy.
                </p>
              </div>

              {/* Visualizador de onda */}
              <div className="w-full flex items-end justify-center gap-1.5 h-12 px-4 py-2 satin-well-input border-0 rounded-xl">
                {(isRecording ? waveformLevels : recordedSnippet?.waveform || [20, 30, 40, 30, 20]).map((h, i) => (
                  <span
                    key={i}
                    className={`w-1.5 rounded-full transition-all duration-150 ${
                      isRecording
                        ? "bg-bloodNeon"
                        : isPlaying
                        ? "bg-electricViolet animate-pulse"
                        : "bg-purple-500/60"
                    }`}
                    style={{ height: `${Math.max(15, h)}%` }}
                  />
                ))}
              </div>

              {/* Escuchar Preview */}
              {recordedSnippet && !isRecording && (
                <div className="flex items-center gap-3 w-full justify-center">
                  <BrutalistButton
                    type="button"
                    variant="surface"
                    onClick={() => playVoiceVibe(recordedSnippet)}
                    className="!px-4 !py-2 !min-h-[40px] !rounded-xl border-0 satin-surface-card liquid-glass-interactive text-glass-primary font-mono text-xs flex items-center gap-2"
                  >
                    <span>{isPlaying ? "⏸" : "▶"}</span>
                    <span>
                      {isPlaying
                        ? pickLang(language, "Reproduciendo...", "Playing...", "Reproduzindo...")
                        : pickLang(language, "Escuchar Grabación", "Listen Preview", "Ouvir Gravação")}
                    </span>
                  </BrutalistButton>
                  <BrutalistButton
                    type="button"
                    variant="danger"
                    onClick={handleDelete}
                    className="!px-3 !py-2 !min-h-[40px] !rounded-xl border-0 !bg-bloodNeon/12 hover:!bg-bloodNeon/20 !text-bloodNeon font-mono text-xs"
                  >
                    {pickLang(language, "Eliminar", "Delete", "Excluir")}
                  </BrutalistButton>
                </div>
              )}
            </>
          )}
    </BrutalistModal>
  );
};
