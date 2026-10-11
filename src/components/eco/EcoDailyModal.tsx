"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useEco } from "@/context/VesselContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  Mic,
  Square,
  Play,
  Pause,
  Flame,
  Lock,
  Radio,
  Clock,
  Sparkles,
  Volume2,
  X,
  ShieldCheck,
} from "lucide-react";

export const EcoDailyModal: React.FC = () => {
  const {
    todayPrompt,
    isEchoLive,
    hoursRemaining,
    answers,
    myAnswer,
    hasContributed,
    isEcoModalOpen,
    closeEcoModal,
    activePlayingAnswerId,
    playAnswer,
    pauseAnswer,
    recordAndSubmitAnswer,
    reactWithPulse,
  } = useEco();

  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Limpieza al desmontar
  useEffect(() => {
    return () => {
      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
    };
  }, []);

  const handleStartRecord = () => {
    audioEngine.playSubBass(55, 0.35);
    audioEngine.triggerTacticalPulse();
    setIsRecording(true);
    setRecordSeconds(0);

    recordingTimerRef.current = setInterval(() => {
      setRecordSeconds((prev) => {
        if (prev >= 14) {
          // Límite máximo de 15 segundos alcanzado automáticamente
          handleStopRecord(15);
          return 15;
        }
        return prev + 1;
      });
    }, 1000);
  };

  const handleStopRecord = async (finalSeconds?: number) => {
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }
    setIsRecording(false);
    const duration = finalSeconds !== undefined ? finalSeconds : Math.max(5, recordSeconds);

    audioEngine.playSubBass(70, 0.4);
    audioEngine.triggerTacticalPulse();

    await recordAndSubmitAnswer({
      durationSeconds: duration,
      transcriptionSnippet: "Respuesta al ritual de las 20:00",
    });
  };

  if (!isEcoModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-lg max-h-[92vh] flex flex-col rounded-3xl bg-obsidian-surface border border-amber-500/30 shadow-[0_0_40px_rgba(245,158,11,0.15)] overflow-hidden">
        {/* Cabecera Brutalista de Transmisión */}
        <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-obsidian-deep via-amber-950/20 to-obsidian-deep">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-amber-500/20 border border-amber-500/50 flex items-center justify-center text-amber-400">
              <Radio className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-black uppercase tracking-widest text-amber-400">
                  ECO 20:00 // RITUAL URBANO
                </span>
                {isEchoLive && (
                  <span className="px-1.5 py-0.5 rounded-full bg-bloodNeon/20 border border-bloodNeon/40 text-[9px] font-mono text-bloodNeon-glow font-bold animate-pulse">
                    EN VIVO
                  </span>
                )}
              </div>
              <p className="text-[11px] font-mono text-neutral-400">
                Sincronía de audio • {todayPrompt.totalAnswers} voces hoy
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeEcoModal}
            className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-neutral-400 hover:text-white transition-colors"
            aria-label="Cerrar modal de Eco"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Contenido con Scroll */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5 custom-scrollbar">
          {/* Tarjeta de la Pregunta Diaria */}
          <div className="p-4 rounded-2xl bg-gradient-to-b from-amber-500/10 to-transparent border border-amber-500/30 space-y-2">
            <div className="flex items-center justify-between text-[10px] font-mono text-amber-400/80 uppercase">
              <span>Pregunta comunitaria de hoy</span>
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                Vence en {hoursRemaining}h
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold font-mono text-white leading-snug">
              &ldquo;{todayPrompt.questionPrompt}&rdquo;
            </h2>
          </div>

          {/* Grabador / Estado de Mi Respuesta */}
          <div className="p-4 rounded-2xl bg-obsidian-deep border border-white/10 flex flex-col items-center justify-center text-center space-y-3">
            {hasContributed && myAnswer ? (
              <div className="w-full space-y-2">
                <div className="flex items-center justify-center gap-2 text-xs font-mono text-emerald-400">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Tu voz está en la cámara hoy ({myAnswer.durationSeconds}s)</span>
                </div>
                <div className="flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      activePlayingAnswerId === myAnswer.id
                        ? pauseAnswer()
                        : playAnswer(myAnswer)
                    }
                    className="px-4 py-2 rounded-xl bg-white/10 border border-white/20 hover:bg-white/15 text-xs font-mono text-white flex items-center gap-2"
                  >
                    {activePlayingAnswerId === myAnswer.id ? (
                      <>
                        <Pause className="w-3.5 h-3.5 text-amber-400" /> Pausar mi audio
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 text-amber-400" /> Escuchar mi audio
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : isRecording ? (
              <div className="flex flex-col items-center space-y-3">
                <div className="relative">
                  <div className="w-16 h-16 rounded-full bg-bloodNeon/20 border-2 border-bloodNeon flex items-center justify-center animate-ping absolute inset-0" />
                  <button
                    type="button"
                    onClick={() => handleStopRecord()}
                    className="relative w-16 h-16 rounded-full bg-bloodNeon text-white flex items-center justify-center shadow-[0_0_25px_rgba(255,0,85,0.7)] cursor-pointer"
                  >
                    <Square className="w-6 h-6 fill-current" />
                  </button>
                </div>
                <div className="space-y-1">
                  <span className="text-xl font-mono font-black text-bloodNeon">
                    00:{String(recordSeconds).padStart(2, "0")} / 00:15
                  </span>
                  <p className="text-xs font-mono text-neutral-400">
                    Tocá el cuadrado para finalizar y subir
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center space-y-2.5">
                <button
                  type="button"
                  onClick={handleStartRecord}
                  className="w-16 h-16 rounded-full bg-gradient-to-tr from-amber-500 to-amber-400 text-black flex items-center justify-center shadow-[0_0_20px_rgba(245,158,11,0.5)] hover:scale-105 active:scale-95 transition-all cursor-pointer"
                  aria-label="Grabar mi respuesta de voz"
                >
                  <Mic className="w-7 h-7" />
                </button>
                <div className="space-y-0.5">
                  <span className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                    Grabá tu voz (5 a 15 seg)
                  </span>
                  <p className="text-[11px] font-mono text-neutral-400">
                    Solo audio, sin juzgar. Desbloqueá las voces de la ciudad.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Muro de Voces Comunitarias */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs font-mono text-neutral-400">
              <span className="font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                <Volume2 className="w-3.5 h-3.5 text-amber-400" />
                La Cámara de Voces ({answers.length})
              </span>
              <span>Buenos Aires hoy</span>
            </div>

            {!hasContributed ? (
              // Candado: Dar para Recibir
              <div className="p-6 rounded-2xl bg-black/60 border border-white/10 flex flex-col items-center justify-center text-center space-y-3 relative overflow-hidden">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  <Lock className="w-6 h-6" />
                </div>
                <div className="space-y-1 max-w-xs">
                  <h3 className="text-sm font-bold font-mono text-white">
                    DAR PARA RECIBIR
                  </h3>
                  <p className="text-xs font-mono text-neutral-400 leading-relaxed">
                    Para escuchar las confesiones de los demás, tenés que aportar tu voz primero. Sin excepciones, cuidado colectivo.
                  </p>
                </div>
              </div>
            ) : (
              // Lista de Respuestas Desbloqueadas
              <div className="space-y-2.5">
                {answers.map((item) => {
                  const isPlaying = activePlayingAnswerId === item.id;
                  const waveform = item.waveform || [30, 60, 90, 75, 45, 60, 80, 50];

                  return (
                    <div
                      key={item.id}
                      className={`p-3.5 rounded-2xl border transition-all ${
                        isPlaying
                          ? "bg-amber-950/20 border-amber-500/50 shadow-[0_0_15px_rgba(245,158,11,0.2)]"
                          : "bg-obsidian-deep/80 border-white/10 hover:border-white/20"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        {/* Info Usuario */}
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={item.userAvatarUrl}
                            alt={item.userCodename}
                            className="w-10 h-10 rounded-xl object-cover border border-white/15"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-mono font-bold text-white truncate">
                                {item.userCodename}
                              </span>
                              {item.userRole && (
                                <span className="text-[10px] font-mono text-neutral-400">
                                  • {item.userRole}
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] font-mono text-neutral-400 block truncate">
                              a {item.userDistanceMeters ? `${item.userDistanceMeters}m` : "cerca"} • {item.durationSeconds}s
                            </span>
                          </div>
                        </div>

                        {/* Controles: Play + Reacción */}
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => (isPlaying ? pauseAnswer() : playAnswer(item))}
                            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
                              isPlaying
                                ? "bg-amber-400 text-black shadow-[0_0_15px_rgba(245,158,11,0.6)]"
                                : "bg-white/10 text-white hover:bg-white/20"
                            }`}
                            aria-label={isPlaying ? "Pausar audio" : "Reproducir audio"}
                          >
                            {isPlaying ? (
                              <Pause className="w-4 h-4 fill-current" />
                            ) : (
                              <Play className="w-4 h-4 fill-current ml-0.5" />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => reactWithPulse(item.id)}
                            className="px-2.5 py-1.5 rounded-xl bg-bloodNeon/15 border border-bloodNeon/30 hover:bg-bloodNeon/25 text-bloodNeon flex items-center gap-1 transition-all active:scale-95"
                            title="Enviar pulso de fuego"
                          >
                            <Flame className="w-3.5 h-3.5 fill-current" />
                            <span className="text-[11px] font-mono font-bold">
                              {item.reactionPulsesCount || 0}
                            </span>
                          </button>
                        </div>
                      </div>

                      {/* Visualizador de Onda Sintética */}
                      <div className="mt-3 flex items-center gap-1 h-6 px-1">
                        {waveform.slice(0, 28).map((height, idx) => (
                          <div
                            key={idx}
                            style={{ height: `${height}%` }}
                            className={`flex-1 rounded-full transition-all duration-150 ${
                              isPlaying
                                ? "bg-amber-400 shadow-[0_0_4px_rgba(245,158,11,0.8)]"
                                : "bg-white/20"
                            }`}
                          />
                        ))}
                      </div>

                      {/* Transcripción Breve */}
                      {item.transcriptionSnippet && (
                        <p className="mt-2 text-[11px] font-mono text-neutral-400 italic line-clamp-1">
                          &ldquo;{item.transcriptionSnippet}&rdquo;
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer Táctico */}
        <div className="p-3 border-t border-white/10 bg-obsidian-deep flex items-center justify-between text-[11px] font-mono text-neutral-400">
          <span>El audio expira automáticamente en 24h</span>
          <span className="text-amber-400 font-bold">VESSEL // ECO 20:00</span>
        </div>
      </div>
    </div>
  );
};
