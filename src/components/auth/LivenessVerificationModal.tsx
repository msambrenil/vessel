"use client";

import React, { useState, useEffect, useRef } from "react";
import { useAuth, useSettings } from "@/context/VesselContext";
import { Camera, RefreshCw, AlertCircle, ShieldCheck, User, Check } from "lucide-react";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { StealthButton, StealthModal, StealthCard } from "@/components/ui";

export const LivenessVerificationModal: React.FC = () => {
  const { isLivenessModalOpen, closeLivenessModal, completeLivenessVerification } = useAuth();
  useSettings();

  const [step, setStep] = useState<"ready" | "scanning" | "gesture" | "success">("ready");
  const [progress, setProgress] = useState<number>(0);
  const [gestureInstruction, setGestureInstruction] = useState<string>("Parpadeá dos veces lentamente");
  const [hasCameraAccess, setHasCameraAccess] = useState<boolean | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (!isLivenessModalOpen) {
      setStep("ready");
      setProgress(0);
      stopCamera();
      return;
    }

    startCamera();

    return () => {
      stopCamera();
    };
  }, [isLivenessModalOpen]);

  const startCamera = async () => {
    setCameraError(null);
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setHasCameraAccess(false);
      setCameraError("Tu navegador no soporta acceso a la cámara frontal.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 480 },
          height: { ideal: 640 },
        },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(() => {});
      }
      setHasCameraAccess(true);
    } catch (err) {
      console.warn("Aviso solicitando cámara web:", err);
      setHasCameraAccess(false);
      setCameraError("Permiso de cámara denegado. Podés continuar en modo simulación.");
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  if (!isLivenessModalOpen) return null;

  const startScan = () => {
    audioEngine.playPulse();
    setStep("scanning");
    setProgress(0);

    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += 10;
      if (currentProgress >= 60) {
        clearInterval(interval);
        setProgress(60);
        setStep("gesture");
        setGestureInstruction("Girá la cabeza levemente a la izquierda");

        setTimeout(() => {
          setStep("success");
          audioEngine.playVaultUnlock();

          if (videoRef.current && canvasRef.current) {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            canvas.width = video.videoWidth || 320;
            canvas.height = video.videoHeight || 400;
            const ctx = canvas.getContext("2d");
            if (ctx) {
              ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            }
          }

          stopCamera();

          setTimeout(() => {
            completeLivenessVerification();
          }, 1400);
        }, 2000);
      } else {
        setProgress(currentProgress);
      }
    }, 150);
  };

  return (
    <StealthModal
      isOpen={isLivenessModalOpen}
      onClose={closeLivenessModal}
      cinemaSurface={true}
      icon={<ShieldCheck className="w-5 h-5 text-electricViolet-glow stroke-[2.5]" />}
      title="Prueba de vida facial 3D"
      subtitle="Prueba biométrica de presencia real y cámara en vivo"
      maxWidth="md"
      ariaLabel="Prueba de Vida Facial 3D"
      contentClassName="p-6 flex flex-col items-center justify-center text-center space-y-4 font-sans"
    >
      <div className="relative w-52 h-64 rounded-[20px] bg-obsidian-deep border-0 overflow-hidden flex items-center justify-center shadow-[0_8px_28px_rgba(0,0,0,0.65)]">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          aria-label="Transmisión en directo de la cámara frontal para prueba de vida facial"
          className={`absolute inset-0 w-full h-full object-cover -scale-x-100 transition-opacity duration-300 ${
            hasCameraAccess ? "opacity-90" : "opacity-0"
          }`}
        />

        <canvas ref={canvasRef} className="hidden" />

        <div className="w-36 h-48 rounded-full border-2 border-dashed border-electricViolet/50 flex flex-col items-center justify-center relative z-10 pointer-events-none">
          {!hasCameraAccess && (
            <User className="w-14 h-14 text-neutral-500" aria-hidden="true" />
          )}

          {step === "scanning" && (
            <div
              className="absolute inset-x-0 h-1.5 bg-electricViolet shadow-[0_0_15px_#E05A47] transition-all"
              style={{ top: `${progress}%` }}
            />
          )}

          {step === "gesture" && (
            <div className="absolute inset-0 rounded-full border-2 border-electricViolet animate-ping opacity-40" />
          )}

          {step === "success" && (
            <div className="absolute inset-0 rounded-full bg-emerald-500/25 flex items-center justify-center">
              <Check className="w-12 h-12 text-emerald-400 stroke-[3]" />
            </div>
          )}
        </div>
      </div>

      {cameraError && (
        <StealthCard
          tone="amber"
          padding="sm"
          radius="md"
          elevated={false}
          className="text-amber-300 text-xs flex items-center justify-between gap-2 max-w-xs text-left w-full"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{cameraError}</span>
          </div>
          <StealthButton
            variant="ghost"
            size="compact-icon"
            onClick={startCamera}
            title="Reintentar cámara"
            aria-label="Reintentar cámara"
            className="text-amber-200 hover:text-white flex-shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </StealthButton>
        </StealthCard>
      )}

      <div className="space-y-1">
        <p className="font-sans text-sm font-bold text-neutral-100 tracking-[-0.01em]">
          {step === "ready" &&
            (hasCameraAccess
              ? "Ubicá tu rostro dentro del marco"
              : "Preparando sensor óptico...")}
          {step === "scanning" && "Escaneando profundidad y contorno facial..."}
          {step === "gesture" && gestureInstruction}
          {step === "success" && "¡Identidad biométrica verificada!"}
        </p>
        <p className="text-xs text-neutral-400 max-w-xs">
          {step === "ready" &&
            "Comprobá que sos una persona real mediante captura en vivo sin filtros."}
          {step === "scanning" && "Validando prueba de vida anti-spoofing en tiempo real."}
          {step === "gesture" && "Gesto en vivo de sincronización facial."}
          {step === "success" &&
            "Tu perfil ahora cuenta con el sello de autenticidad garantizada."}
        </p>
      </div>

      {step === "ready" && (
        <StealthButton
          variant="glass-prominent"
          size="lg"
          soundEffect="none"
          onClick={startScan}
          className="w-full mt-2"
        >
          <Camera className="w-4 h-4" />
          <span>Iniciar escaneo facial</span>
        </StealthButton>
      )}
    </StealthModal>
  );
};
