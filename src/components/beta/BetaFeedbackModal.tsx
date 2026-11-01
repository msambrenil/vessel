"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import { useAuth, useSettings, useLogistics } from "@/context/VesselContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { submitBetaFeedbackReport } from "@/lib/firebase/betaFeedbackService";
import { BetaReportType } from "@/types/vessel";
import {
  Bug,
  Sparkles,
  Zap,
  Activity,
  Send,
  CheckCircle2,
  Cpu,
} from "lucide-react";
import {
  StealthInput,
  StealthTextarea,
  StealthButton,
  StealthModal,
  StealthChoiceChip,
  StealthCard,
} from "@/components/ui";

interface BetaFeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BetaFeedbackModal: React.FC<BetaFeedbackModalProps> = ({ isOpen, onClose }) => {
  const pathname = usePathname();
  const { myProfile, currentUserUid } = useAuth();
  const { language } = useSettings();
  const { batteryEngineState } = useLogistics();

  const [reportType, setReportType] = useState<BetaReportType>("bug");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;

    setIsSubmitting(true);
    try {
      audioEngine.playSubBass(60);

      await submitBetaFeedbackReport({
        userId: currentUserUid || "anonymous_tester",
        userCodename: myProfile.codename || "Beta Tester",
        userAvatar: myProfile.avatarUrl || "",
        type: reportType,
        title: title.trim() || `${reportType.toUpperCase()} en ${pathname}`,
        description: description.trim(),
        currentPath: pathname || "/",
        deviceInfo: {
          userAgent: typeof navigator !== "undefined" ? navigator.userAgent : "SSR",
          screenResolution:
            typeof window !== "undefined"
              ? `${window.innerWidth}x${window.innerHeight} (dpr: ${window.devicePixelRatio})`
              : "Unknown",
          batteryLevel: batteryEngineState?.level,
          batteryCharging: batteryEngineState?.isCharging,
          batteryMode: batteryEngineState?.mode,
        },
        recentLogs: [],
      });

      audioEngine.playVesselCrescendoAlert();
      setIsSuccess(true);

      setTimeout(() => {
        setIsSuccess(false);
        setTitle("");
        setDescription("");
        onClose();
      }, 1800);
    } catch (err) {
      console.error("Error al enviar reporte:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <StealthModal
      isOpen={isOpen}
      onClose={onClose}
      title={language === "es" ? "Herramientas Beta · Reporte táctico" : "Beta tools · Tactical report"}
      subtitle={
        language === "es"
          ? "Reportá errores, cuellos de botella o mejoras directamente a ingeniería."
          : "Report bugs, bottlenecks or UX issues directly to engineering."
      }
      icon={<Bug className="w-5 h-5 text-electricViolet-glow" />}
      maxWidth="lg"
      testId="beta-feedback-modal"
      closeButtonAriaLabel="Cerrar modal"
    >
      <div className="space-y-4">
        {isSuccess ? (
          <div className="p-8 flex flex-col items-center justify-center text-center space-y-3">
            <div className="p-4 rounded-full bg-emerald-500/15 text-emerald-400 border-0">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="font-sans text-base font-bold tracking-[-0.015em] text-glass-primary">
              {language === "es" ? "Reporte recibido en consola" : "Report received in console"}
            </h3>
            <p className="text-xs font-sans text-neutral-400 max-w-xs">
              {language === "es"
                ? "Los metadatos de tu sesión fueron registrados en Firestore para su análisis."
                : "Session telemetry has been registered in Firestore for triage."}
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs font-sans">
            {/* Report category selector */}
            <div className="space-y-2">
              <label className="block text-xs font-sans font-medium tracking-[-0.01em] text-neutral-300">
                {language === "es" ? "Categoría del reporte" : "Report category"}
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: "bug", label: "Bug / Error", icon: Bug },
                  { id: "ui_ux", label: "UI / Diseño", icon: Sparkles },
                  { id: "performance", label: "Rendimiento", icon: Activity },
                  { id: "suggestion", label: "Sugerencia", icon: Zap },
                ].map((item) => {
                  const Icon = item.icon;
                  const isSelected = reportType === item.id;
                  return (
                    <StealthChoiceChip
                      key={item.id}
                      selected={isSelected}
                      variant="violet"
                      size="sm"
                      onClick={() => setReportType(item.id as BetaReportType)}
                      icon={<Icon className="w-3.5 h-3.5" />}
                      className="w-full"
                    >
                      {item.label}
                    </StealthChoiceChip>
                  );
                })}
              </div>
            </div>

            {/* Optional short title */}
            <StealthInput
              label={language === "es" ? "Título breve" : "Short title"}
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                language === "es"
                  ? "Ej: El audio sub-bass no sonó al enviar pulso"
                  : "e.g.: Sub-bass audio did not play on pulse"
              }
            />

            {/* Detailed description */}
            <StealthTextarea
              label={`${language === "es" ? "¿Qué sucedió? (Detalles)" : "What happened? (Details)"} *`}
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={
                language === "es"
                  ? "Describí qué estabas haciendo, qué esperabas y qué ocurrió..."
                  : "Describe what you were doing, what you expected, and what happened..."
              }
            />

            {/* Automatically captured telemetry */}
            <StealthCard tone="card" padding="sm" radius="md" elevated={false} className="space-y-2 text-[11px] text-neutral-400">
              <div className="flex items-center gap-1.5 text-neutral-300 font-sans font-semibold text-xs">
                <Cpu className="w-3.5 h-3.5 text-electricViolet-glow" />
                <span>Telemetría de sesión capturada automáticamente</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[10px]">
                <div>
                  <span className="text-neutral-500">Ruta: </span>
                  <span className="text-glass-primary font-mono">{pathname}</span>
                </div>
                <div>
                  <span className="text-neutral-500">Batería: </span>
                  <span className="text-glass-primary font-mono">
                    {batteryEngineState ? `${batteryEngineState.level}% (${batteryEngineState.mode})` : "N/A"}
                  </span>
                </div>
                <div>
                  <span className="text-neutral-500">Tester ID: </span>
                  <span className="text-glass-primary font-mono truncate block">{currentUserUid?.slice(0, 10)}...</span>
                </div>
                <div>
                  <span className="text-neutral-500">Resolución: </span>
                  <span className="text-glass-primary font-mono">
                    {typeof window !== "undefined" ? `${window.innerWidth}x${window.innerHeight}` : "N/A"}
                  </span>
                </div>
              </div>
            </StealthCard>

            {/* Submit button */}
            <StealthButton
              type="submit"
              variant="primary"
              isLoading={isSubmitting}
              disabled={isSubmitting || !description.trim()}
              className="w-full"
            >
              {isSubmitting ? (
                <span>{language === "es" ? "Enviando telemetría..." : "Sending..."}</span>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>{language === "es" ? "Transmitir reporte a ingeniería" : "Submit report to Ops"}</span>
                </>
              )}
            </StealthButton>
          </form>
        )}
      </div>
    </StealthModal>
  );
};
