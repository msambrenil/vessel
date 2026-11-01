"use client";

import React, { useState } from "react";
import { useResonance, useChat } from "@/context/VesselContext";
import { SPARK_QUESTIONS, calculateSparkAffinity } from "@/lib/resonance/resonanceService";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  Zap,
  Sparkles,
  CheckCircle2,
  X,
  ArrowRight,
  Flame,
  MessageSquare,
} from "lucide-react";
import { BrutalistModal } from "@/components/ui/BrutalistModal";
import { BrutalistButton } from "@/components/ui";

export const SparkIcebreakerModal: React.FC = () => {
  const { isSparkModalOpen, closeSparkModal, sparkChatId } = useResonance();
  const { sendChatMessage } = useChat();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [myChoices, setMyChoices] = useState<Record<string, "A" | "B">>({});
  const [isFinished, setIsFinished] = useState(false);

  if (!isSparkModalOpen) return null;

  const currentQuestion = SPARK_QUESTIONS[currentIndex];

  const handleSelectOption = (option: "A" | "B") => {
    audioEngine.playSubBass(60, 0.2);
    audioEngine.triggerTacticalPulse();

    const updated = { ...myChoices, [currentQuestion.id]: option };
    setMyChoices(updated);

    if (currentIndex < SPARK_QUESTIONS.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      // Fin del cuestionario, cálculo de afinidad
      audioEngine.playSubBass(75, 0.45);
      audioEngine.triggerTacticalPulse();
      setIsFinished(true);
    }
  };

  // Respuestas del peer (simuladas con 80% de coincidencia para testing/interacción)
  const peerChoices: Record<string, "A" | "B"> = {
    spark_1: myChoices["spark_1"] || "A",
    spark_2: myChoices["spark_2"] || "B",
    spark_3: myChoices["spark_3"] || "A",
    spark_4: myChoices["spark_4"] === "A" ? "B" : "A", // 1 discrepancia
    spark_5: myChoices["spark_5"] || "A",
  };

  const { matchPercentage, matchingQuestionIds } = calculateSparkAffinity(myChoices, peerChoices);

  const handleShareToChat = () => {
    if (sparkChatId) {
      sendChatMessage(
        sparkChatId,
        `⚡ Jugamos a Chispa: ¡${matchPercentage}% de afinidad química en 5 elecciones rápidas!`
      );
    }
    audioEngine.playPulse();
    closeSparkModal();
  };

  return (
    <BrutalistModal
      isOpen={isSparkModalOpen}
      onClose={closeSparkModal}
      title="CHISPA // ROMPEHIELOS BILATERAL"
      subtitle="5 elecciones rápidas • Revelación instantánea"
      icon={<Zap className="w-5 h-5 text-bloodNeon fill-current" />}
      maxWidth="md"
      className="border-bloodNeon/40 shadow-[0_0_40px_rgba(255,0,85,0.2)]"
      testId="spark-icebreaker-modal"
      closeButtonAriaLabel="Cerrar juego de Chispa"
    >
      <div className="space-y-4">
        {!isFinished ? (
            <div className="space-y-6">
              {/* Barra de Progreso */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-mono text-neutral-400">
                  <span>Pregunta {currentIndex + 1} de {SPARK_QUESTIONS.length}</span>
                  <span className="text-bloodNeon font-bold">
                    {Math.round(((currentIndex + 1) / SPARK_QUESTIONS.length) * 100)}%
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                  <div
                    style={{ width: `${((currentIndex + 1) / SPARK_QUESTIONS.length) * 100}%` }}
                    className="h-full bg-bloodNeon rounded-full transition-all duration-300"
                  />
                </div>
              </div>

              {/* Pregunta Activa */}
              <div className="text-center py-2">
                <h3 className="text-lg font-bold font-mono text-glass-primary leading-snug">
                  {currentQuestion.prompt}
                </h3>
              </div>

              {/* Botones de Selección A y B */}
              <div className="grid grid-cols-1 gap-3">
                <BrutalistButton
                  type="button"
                  variant="ghost"
                  size="compact"
                  onClick={() => handleSelectOption("A")}
                  className="p-4 rounded-2xl satin-surface-card border-0 hover:bg-bloodNeon/10 flex items-center justify-between text-left transition-all active:scale-98 group cursor-pointer"
                >
                  <span className="text-sm font-mono font-bold text-glass-primary group-hover:text-bloodNeon transition-colors">
                    {currentQuestion.optionA.label}
                  </span>
                  <span className="px-2 py-0.5 rounded-lg satin-well-input border-0 text-[10px] font-mono text-glass-muted">
                    {currentQuestion.optionA.tag}
                  </span>
                </BrutalistButton>

                <BrutalistButton
                  type="button"
                  variant="ghost"
                  size="compact"
                  onClick={() => handleSelectOption("B")}
                  className="p-4 rounded-2xl satin-surface-card border-0 hover:bg-bloodNeon/10 flex items-center justify-between text-left transition-all active:scale-98 group cursor-pointer"
                >
                  <span className="text-sm font-mono font-bold text-glass-primary group-hover:text-bloodNeon transition-colors">
                    {currentQuestion.optionB.label}
                  </span>
                  <span className="px-2 py-0.5 rounded-lg satin-well-input border-0 text-[10px] font-mono text-glass-muted">
                    {currentQuestion.optionB.tag}
                  </span>
                </BrutalistButton>
              </div>
            </div>
          ) : (
            /* Pantalla de Resultados */
            <div className="flex flex-col items-center text-center space-y-5 py-2">
              <div className="relative">
                <div className="w-20 h-20 rounded-full bg-bloodNeon/20 border-2 border-bloodNeon flex items-center justify-center animate-pulse">
                  <Flame className="w-10 h-10 text-bloodNeon fill-current drop-shadow-[0_0_12px_rgba(255,0,85,0.8)]" />
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-4xl font-mono font-black text-glass-primary">
                  {matchPercentage}%
                </span>
                <p className="text-xs font-mono text-bloodNeon font-bold uppercase tracking-widest">
                  AFINIDAD QUÍMICA REVELADA
                </p>
                <p className="text-xs font-mono text-glass-muted max-w-xs mt-1">
                  Coincidieron en {matchingQuestionIds.length} de 5 decisiones. Cero rodeos, pura compatibilidad.
                </p>
              </div>

              {/* Botón de Acción en Chat */}
              <div className="w-full flex flex-col gap-2 pt-2">
                <BrutalistButton
                  type="button"
                  variant="crimson"
                  onClick={handleShareToChat}
                  className="w-full py-3 rounded-2xl bg-gradient-to-r from-bloodNeon to-bloodNeon/80 text-white font-mono font-bold text-sm shadow-[0_0_20px_rgba(255,0,85,0.5)] hover:scale-[1.02] active:scale-98 transition-all flex items-center justify-center gap-2 border-0"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Compartir en el Chat</span>
                </BrutalistButton>

                <BrutalistButton
                  type="button"
                  variant="ghost"
                  onClick={closeSparkModal}
                  className="w-full py-2.5 rounded-2xl satin-surface-card border-0 text-glass-secondary font-mono text-xs hover:text-glass-primary transition-colors"
                >
                  <span>Cerrar</span>
                </BrutalistButton>
              </div>
            </div>
          )}
      </div>
    </BrutalistModal>
  );
};
