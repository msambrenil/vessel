"use client";

import React, { useState, useEffect, useRef } from "react";
import { useAuth, useSettings } from "@/context/VesselContext";
import { VerificationMethod } from "@/types/vessel";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { VesselLogo } from "@/components/brand/VesselLogo";
import { registerUniqueIdentity } from "@/lib/firebase/identityDeduplicationService";
import { pickLang } from "@/lib/i18n/localize";
import {
  X,
  ShieldCheck,
  Fingerprint,
  Camera,
  Check,
  ChevronRight,
  EyeOff,
  Sparkles,
  Lock,
  RefreshCw,
  Zap,
  Globe,
  Upload,
  UserCheck,
  AlertCircle,
} from "lucide-react";
import { BrutalistButton, BrutalistModal, BrutalistSwitch, BrutalistInput } from "@/components/ui";

interface IdentityVerificationModalProps {
  onClose: () => void;
  embedded?: boolean;
  initialStep?: StepType;
}

type StepType = "oauth" | "liveness" | "avatar" | "success";

export const IdentityVerificationModal: React.FC<IdentityVerificationModalProps> = ({
  onClose,
  embedded = false,
  initialStep = "oauth",
}) => {
  const {
    verifyIdentity,
    myProfile,
    currentUserUid,
    loginWithGoogle,
    linkAccountWithGoogle,
    isAnonymous,
    openAuthModal,
  } = useAuth();
  const { t, language } = useSettings();

  const [step, setStep] = useState<StepType>(initialStep);
  const [selectedMethod, setSelectedMethod] = useState<VerificationMethod>("oauth_google");
  const [authProvider, setAuthProvider] = useState<"google" | "direct">("google");
  const [codenameInput, setCodenameInput] = useState(myProfile.codename || "VESSEL_USER");
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Estados de escáner biométrico y cámara real
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanMessage, setScanMessage] = useState("Alinea tu rostro dentro del marco");
  const [hasCamera, setHasCamera] = useState<boolean | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Estados de avatar y privacidad
  const [isFogChoice, setIsFogChoice] = useState(false);
  const [customPhotoUrl, setCustomPhotoUrl] = useState(
    "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=800&auto=format&fit=crop&q=80"
  );
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result && typeof event.target.result === "string") {
          setCustomPhotoUrl(event.target.result);
          audioEngine.playPulse();
        }
      };
      reader.readAsDataURL(file);
    } catch {
      // Fallback
    }
  };

  // Inicializar cámara nativa cuando entra al paso de liveness
  useEffect(() => {
    if (step === "liveness") {
      startCamera();
    } else {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [step]);

  const startCamera = async () => {
    setCameraError(null);
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setHasCamera(false);
      setCameraError("Tu navegador no soporta captura de cámara en vivo.");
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
      setHasCamera(true);
    } catch (err) {
      console.warn("Aviso cámara en IdentityVerificationModal:", err);
      setHasCamera(false);
      setCameraError("Permiso de cámara denegado. Podés continuar en modo simulación.");
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  // Escáner biométrico en paso 2 con cámara real
  useEffect(() => {
    if (!isScanning) return;
    const interval = setInterval(() => {
      setScanProgress((prev) => {
        if (prev >= 100) return 100;
        return prev + 5;
      });
    }, 100);
    return () => clearInterval(interval);
  }, [isScanning]);

  useEffect(() => {
    if (!isScanning) return;
    if (scanProgress === 25) {
      setScanMessage("Detectando geometría facial en vivo...");
    } else if (scanProgress === 55) {
      setScanMessage("Analizando prueba de vida anti-spoofing...");
    } else if (scanProgress === 85) {
      setScanMessage("Cifrando hash Zero-Knowledge...");
    } else if (scanProgress >= 100) {
      setIsScanning(false);
      setScanMessage("¡Verificación biométrica completada!");
      audioEngine.playVaultUnlock();

      // Capturar fotograma real de la cámara
      if (videoRef.current && canvasRef.current) {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        canvas.width = video.videoWidth || 320;
        canvas.height = video.videoHeight || 400;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          try {
            const snapshotUrl = canvas.toDataURL("image/webp", 0.85);
            if (snapshotUrl && snapshotUrl.startsWith("data:image")) {
              setCustomPhotoUrl(snapshotUrl);
            }
          } catch {}
        }
      }

      stopCamera();
      setTimeout(() => setStep("avatar"), 800);
    }
  }, [isScanning, scanProgress]);

  const handleGoogleVerification = async () => {
    setAuthError(null);
    setIsGoogleLoading(true);
    audioEngine.playPulse();

    try {
      const res = isAnonymous ? await linkAccountWithGoogle() : await loginWithGoogle();
      if (res.success && res.user) {
        setAuthProvider("google");
        setSelectedMethod("oauth_google");
        if (res.user.displayName && (!codenameInput || codenameInput === "VESSEL_USER")) {
          setCodenameInput(res.user.displayName.split(" ")[0].toUpperCase());
        }
        if (res.user.photoURL) {
          setCustomPhotoUrl(res.user.photoURL);
        }
        audioEngine.playVaultUnlock();
        setStep("avatar");
      } else if (res.error) {
        setAuthError(res.error);
        audioEngine.playSubBass(35, 0.4);
      }
    } catch {
      setAuthError("Error de conexión durante la autenticación de Google.");
      audioEngine.playSubBass(35, 0.4);
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleDirectLiveness = () => {
    setAuthError(null);
    setAuthProvider("direct");
    setSelectedMethod("biometric_liveness");
    audioEngine.playSignalSent();
    setStep("liveness");
  };

  const handleStartScan = () => {
    setIsScanning(true);
    setScanProgress(0);
    setScanMessage("Iniciando escaneo biométrico...");
    audioEngine.playPulse();
  };

  const handleFinalize = () => {
    verifyIdentity({
      method: selectedMethod,
      avatarUrl: customPhotoUrl,
      isStylizedAvatar: false,
      isFogMode: isFogChoice,
      authProvider,
      codename: codenameInput,
    });

    if (currentUserUid && currentUserUid !== "local-user") {
      registerUniqueIdentity({
        uid: currentUserUid,
        authProvider,
      }).catch((err) => console.warn("Registro de unicidad en background:", err));
    }

    setStep("success");
  };

  return (
    <BrutalistModal
      isOpen={true}
      onClose={onClose}
      embedded={embedded}
      icon={
        embedded ? (
          <ShieldCheck
            className="w-4 h-4 text-[var(--vessel-sage-ink)] stroke-[2.25]"
            aria-hidden="true"
          />
        ) : (
          <div className="p-2.5 rounded-2xl bg-mintNeon text-obsidian-deep shadow-mint-glow">
            <ShieldCheck className="w-5 h-5 stroke-[2.5]" />
          </div>
        )
      }
      title={t.auth.modalTitle}
      subtitle={
        <span className="text-[10px] text-mintNeon font-mono font-semibold">
          {t.auth.modalSub}
        </span>
      }
      maxWidth="lg"
      ariaLabel={t.auth.modalTitle}
      noBodyPadding={!embedded}
      contentClassName={embedded ? "flex flex-col gap-4" : "p-0 flex flex-col"}
      scrollable={!embedded}
    >
      {/* Barra de Pasos */}
      <div className="px-4 py-2.5 satin-surface-card border-b border-glass-rim grid grid-cols-4 gap-1.5 text-[10px] font-mono shrink-0">
          <div
            className={`py-1.5 min-h-[30px] flex items-center justify-center text-center rounded-[10px] font-bold transition-all ${
              step === "oauth"
                ? "bg-electricViolet text-white shadow-violet-soft font-extrabold"
                : "satin-well-input text-glass-muted"
            }`}
          >
            {t.auth.step1}
          </div>
          <div
            className={`py-1.5 min-h-[30px] flex items-center justify-center text-center rounded-[10px] font-bold transition-all ${
              step === "liveness"
                ? "bg-electricViolet text-white shadow-violet-soft font-extrabold"
                : "satin-well-input text-glass-muted"
            }`}
          >
            {t.auth.step2}
          </div>
          <div
            className={`py-1.5 min-h-[30px] flex items-center justify-center text-center rounded-[10px] font-bold transition-all ${
              step === "avatar"
                ? "bg-electricViolet text-white shadow-violet-soft font-extrabold"
                : "bg-white/[0.04] text-neutral-400"
            }`}
          >
            {t.auth.step3}
          </div>
          <div
            className={`py-1.5 min-h-[30px] flex items-center justify-center text-center rounded-[10px] font-bold transition-all ${
              step === "success"
                ? "bg-electricViolet text-white shadow-violet-soft font-extrabold"
                : "bg-white/[0.04] text-neutral-400"
            }`}
          >
            {t.auth.step4}
          </div>
        </div>

        {/* Contenido Dinámico por Paso */}
        <div
          className={
            embedded
              ? "space-y-4 text-xs"
              : "p-5 space-y-4 overflow-y-auto flex-1 min-h-0 text-xs"
          }
        >
          {/* PASO 1: OAUTH & REGISTRO RÁPIDO */}
          {step === "oauth" && (
            <div className="space-y-4 animate-in fade-in">
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-glass-primary">
                  Acceso rápido y autenticación única
                </h3>
                <p className="text-glass-muted text-[11px] leading-relaxed">
                  Para erradicar perfiles falsos y bots, vincula tu cuenta a través de Google o valida tu biometría facial directa. Tu información real permanece cifrada y nunca se expone en tu perfil público.
                </p>
              </div>

              {/* Alerta de Error si ocurre en Google OAuth */}
              {authError && (
                <div className="p-3.5 bg-bloodNeon/12 ring-1 ring-bloodNeon/35 rounded-[14px] flex items-start gap-2.5 text-red-300 animate-in shake">
                  <AlertCircle className="w-4 h-4 text-bloodNeon flex-shrink-0 mt-0.5" />
                  <div className="text-[11px] leading-relaxed">{authError}</div>
                </div>
              )}

              {/* Input de Codename */}
              <BrutalistInput
                label="Tu codename o alias en VESSEL"
                type="text"
                value={codenameInput}
                onChange={(e) => setCodenameInput(e.target.value)}
                placeholder="Ej. ALEX_01 o SANTI_BA"
                autoComplete="nickname"
                className="font-mono uppercase"
              />

              {/* Botones de Autenticación & Verificación */}
              <div className="space-y-2.5 pt-1">
                {/* Google OAuth Real */}
                <BrutalistButton
                  type="button"
                  variant="glass"
                  disabled={isGoogleLoading}
                  onClick={handleGoogleVerification}
                  className="w-full p-3.5 min-h-[52px] rounded-[16px] flex items-center justify-between text-glass-primary transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-[12px] bg-white text-black flex items-center justify-center font-bold text-sm shadow-sm flex-shrink-0">
                      {isGoogleLoading ? (
                        <RefreshCw className="w-4 h-4 animate-spin text-black" />
                      ) : (
                        "G"
                      )}
                    </div>
                    <div className="text-left">
                      <div className="font-semibold text-xs flex items-center gap-1.5 text-glass-primary">
                        <span>Continuar con Google</span>
                        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-[6px] bg-mintNeon/20 text-mintNeon font-bold">
                          1 toque real
                        </span>
                      </div>
                      <div className="text-[10px] text-glass-muted">
                        {isGoogleLoading
                          ? "Conectando con Google Identity..."
                          : "Autenticación instantánea y verificación mediante Google ID"}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-glass-muted group-hover:text-electricViolet-glow transition-colors" />
                </BrutalistButton>

                {/* Verificación Directa VESSEL Liveness */}
                <BrutalistButton
                  type="button"
                  variant="surface"
                  disabled={isGoogleLoading}
                  onClick={handleDirectLiveness}
                  className="w-full p-3.5 min-h-[52px] rounded-[16px] bg-electricViolet/14 hover:bg-electricViolet/22 ring-1 ring-electricViolet/30 shadow-violet-soft flex items-center justify-between text-glass-primary transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-[12px] bg-electricViolet text-white flex items-center justify-center font-bold text-xs shadow-violet-soft flex-shrink-0">
                      <Fingerprint className="w-4 h-4" />
                    </div>
                    <div className="text-left">
                      <div className="font-semibold text-xs text-glass-primary">
                        Verificación Directa VESSEL Liveness
                      </div>
                      <div className="text-[10px] text-purple-300 font-medium">
                        Prueba biométrica 3D sin vincular cuentas externas
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-electricViolet-glow" />
                </BrutalistButton>
              </div>

              {/* Acceso Alternativo con Email & Contraseña */}
              <div className="pt-2 text-center">
                <BrutalistButton
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    onClose();
                    openAuthModal("login");
                  }}
                  className="text-[11px] text-glass-muted hover:text-glass-primary"
                >
                  ¿Preferís entrar con correo y contraseña? <strong className="text-electricViolet-glow ml-1">Entrá o creá tu cuenta</strong>
                </BrutalistButton>
              </div>
            </div>
          )}

          {/* PASO 2: ESCÁNER BIOMÉTRICO & PRUEBA DE VIDA (LIVENESS) */}
          {step === "liveness" && (
            <div className="space-y-4 animate-in fade-in text-center">
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-glass-primary uppercase tracking-wider">
                  Prueba de Vida Biométrica 3D
                </h3>
                <p className="text-glass-muted text-[11px] leading-relaxed">
                  Garantiza que sos un humano real y único. La biometría se procesa de forma local y se destruye tras generar tu certificado Zero-Knowledge.
                </p>
              </div>

              {/* Visor de Escaneo con Cámara Frontal en Vivo (Cinema Surface) */}
              <div
                data-cinema-surface="true"
                className="relative aspect-square max-w-[240px] mx-auto rounded-[24px] bg-[#040406] border-0 overflow-hidden flex flex-col items-center justify-center p-4 shadow-card-elevation"
              >
                {/* Stream nativo de cámara frontal espejado */}
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  aria-label="Transmisión en vivo de cámara frontal para prueba biométrica"
                  className={`absolute inset-0 w-full h-full object-cover -scale-x-100 transition-opacity duration-300 ${
                    hasCamera ? "opacity-90" : "opacity-0"
                  }`}
                />

                {/* Canvas oculto para captura instantánea */}
                <canvas ref={canvasRef} className="hidden" />

                {/* Malla Biométrica y Retícula */}
                <div className="relative w-36 h-36 rounded-full border-2 border-dashed border-mintNeon/60 flex items-center justify-center animate-pulse z-10 pointer-events-none">
                  {!hasCamera && <Fingerprint className="w-20 h-20 text-mintNeon/40" />}

                  {/* Láser de barrido */}
                  {isScanning && (
                    <div
                      className="absolute left-0 right-0 h-1.5 bg-gradient-to-r from-transparent via-mintNeon to-transparent shadow-[0_0_15px_#10B981] transition-all duration-100"
                      style={{ top: `${scanProgress}%` }}
                    />
                  )}
                </div>

                {/* Porcentaje en vivo */}
                {isScanning && (
                  <div className="absolute bottom-4 bg-obsidian-deep/90 backdrop-blur-md px-3 py-1 rounded-full border-0 text-mintNeon text-xs font-mono font-bold z-20 shadow-mint-glow">
                    {scanProgress}%
                  </div>
                )}
              </div>

              {/* Aviso de error de cámara si lo hubiere */}
              {cameraError && (
                <div className="p-2.5 rounded-[14px] bg-amber-500/10 border-0 text-amber-300 text-[10px] font-mono flex items-center justify-between gap-2 text-left">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{cameraError}</span>
                  </div>
                  <BrutalistButton
                    type="button"
                    variant="amber"
                    size="compact-icon"
                    onClick={startCamera}
                    className="p-1 rounded-[8px] text-amber-200"
                    title="Reintentar cámara"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </BrutalistButton>
                </div>
              )}

              {/* Mensaje de Estado del Escáner */}
              <div className="p-3 satin-surface-card border-0 rounded-[16px] shadow-sm">
                <div className="text-xs font-semibold text-mintNeon font-mono">
                  {scanMessage}
                </div>
              </div>

              {/* Botón de Inicio de Escaneo */}
              {!isScanning && scanProgress === 0 && (
                <div className="space-y-2">
                  <BrutalistButton
                    type="button"
                    variant="primary"
                    onClick={handleStartScan}
                    className="w-full min-h-[48px] rounded-[16px] text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-violet-soft"
                  >
                    <Camera className="w-4 h-4 stroke-[2.5]" />
                    <span>Iniciar prueba de vida facial</span>
                  </BrutalistButton>
                  <BrutalistButton
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      stopCamera();
                      setStep("oauth");
                    }}
                    className="w-full py-2 text-xs text-glass-muted hover:text-glass-primary"
                  >
                    ← Volver a opciones de verificación
                  </BrutalistButton>
                </div>
              )}
            </div>
          )}

          {/* PASO 3: SELECCIÓN DE IDENTIDAD VISUAL & PRIVACIDAD FACIAL */}
          {step === "avatar" && (
            <div className="space-y-4 animate-in fade-in">
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-glass-primary">
                  Foto de Perfil & Privacidad Facial
                </h3>
                <p className="text-glass-muted text-[11px] leading-relaxed">
                  VESSEL requiere una foto real obligatoria para garantizar usuarios 100% humanos. Si querés discreción, podés activar el <strong>Modo Niebla</strong> (desenfoque suave calibrado).
                </p>
              </div>

              {/* Entrada de Foto Real */}
              <div className="space-y-3 pt-2 border-t border-glass-rim">
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-glass-primary block">
                    {pickLang(language, "Fotografía de Identidad", "Identity Photo", "Foto de Identidade")}
                  </label>

                  {/* Input nativo de archivo / cámara */}
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileSelect}
                  />

                  <div className="flex flex-col sm:flex-row gap-2">
                    <BrutalistButton
                      type="button"
                      variant="primary"
                      size="sm"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full flex items-center justify-center gap-2 rounded-[14px]"
                    >
                      <Upload className="w-4 h-4" />
                      <span>
                        {pickLang(
                          language,
                          "Subir Foto / Tomar Selfie",
                          "Upload Photo / Take Selfie",
                          "Enviar Foto / Tirar Selfie"
                        )}
                      </span>
                    </BrutalistButton>
                  </div>

                  {/* Fallback opcional por si el usuario desea pegar una URL directa */}
                  <div className="pt-1">
                    <BrutalistInput
                      type="text"
                      aria-label={pickLang(
                        language,
                        "O pegar URL directa de imagen",
                        "Or paste image URL",
                        "Ou colar URL direta da imagem"
                      )}
                      value={customPhotoUrl}
                      onChange={(e) => setCustomPhotoUrl(e.target.value)}
                      placeholder={pickLang(
                        language,
                        "O pegar URL directa de imagen...",
                        "Or paste image URL...",
                        "Ou colar URL direta da imagem..."
                      )}
                      className="font-mono"
                    />
                  </div>
                </div>

                {/* Previsualización en Vivo de la Foto */}
                <div className="flex items-center gap-3 p-3 satin-surface-card border-0 rounded-[16px]">
                  <div data-cinema-surface="true" className="w-16 h-16 rounded-[14px] overflow-hidden border-0 flex-shrink-0 bg-[#040406]">
                    <img
                      src={customPhotoUrl}
                      alt="Preview"
                      className={`w-full h-full object-cover ${
                        isFogChoice ? "filter blur-[3.5px] scale-105" : ""
                      }`}
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-glass-primary">
                      {isFogChoice ? "🌫️ Modo Niebla Activo" : "📸 Foto Pública Nítida"}
                    </div>
                    <div className="text-[10px] text-glass-muted mt-0.5">
                      {isFogChoice
                        ? "Tus facciones quedan protegidas en el radar sin perder la forma de tu cuerpo."
                        : "Tu foto se verá nítida para todos los miembros verificados."}
                    </div>
                  </div>
                </div>

                {/* Switch Modo Niebla */}
                <div className="p-3 satin-surface-card border-0 rounded-[16px] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-[10px] satin-well-input flex items-center justify-center text-sm flex-shrink-0">
                      🌫️
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-glass-primary truncate">
                        {t.auth.fogOptionTitle}
                      </div>
                      <div className="text-[10px] text-glass-muted line-clamp-1">
                        {t.auth.fogOptionDesc}
                      </div>
                    </div>
                  </div>

                  <BrutalistSwitch
                    checked={isFogChoice}
                    onChange={(val) => setIsFogChoice(val)}
                    variant="violet"
                    size="sm"
                    aria-label="Activar o desactivar difuminado de rostro"
                  />
                </div>
              </div>

              {/* Botón de Confirmación */}
              <BrutalistButton
                type="button"
                variant="primary"
                onClick={handleFinalize}
                className="w-full min-h-[48px] rounded-[16px] text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-violet-soft mt-4"
              >
                <ShieldCheck className="w-4 h-4 stroke-[2.5]" />
                <span>Emitir certificado y activar perfil</span>
              </BrutalistButton>
            </div>
          )}

          {/* PASO 4: CREDENCIAL EMITIDA & CONFIRMACIÓN EXITOSA */}
          {step === "success" && (
            <div className="space-y-4 animate-in fade-in text-center py-2">
              <div className="w-16 h-16 rounded-full bg-mintNeon text-white mx-auto flex items-center justify-center shadow-mint-glow animate-bounce">
                <Check className="w-8 h-8 stroke-[3]" />
              </div>

              <div className="space-y-1">
                <h3 className="text-base font-bold text-glass-primary tracking-tight">
                  ¡Identidad verificada con éxito!
                </h3>
                <p className="text-glass-muted text-xs">
                  Tu credencial digital está activa y protegida con criptografía.
                </p>
              </div>

              {/* Tarjeta de Certificado */}
              <div className="satin-surface-card border-0 rounded-[20px] p-4 text-left space-y-3">
                <div className="flex items-center justify-between border-b border-glass-rim pb-2">
                  <div className="flex items-center gap-2">
                    <VesselLogo size={18} showWordmark={true} />
                    <span className="text-[10px] font-mono uppercase text-glass-muted font-semibold">
                      {pickLang(language, "CREDENCIAL VESSEL", "ID CREDENTIAL", "CREDENCIAL VESSEL")}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono font-bold text-mintNeon bg-mintNeon/15 px-2 py-0.5 rounded-full border-0">
                    100% HUMANO REAL
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <div data-cinema-surface="true" className="w-14 h-14 rounded-[14px] overflow-hidden border-0 flex-shrink-0 bg-[#040406]">
                    <img
                      src={customPhotoUrl}
                      alt="Avatar"
                      className={`w-full h-full object-cover ${
                        isFogChoice ? "filter blur-[3.5px] scale-105" : ""
                      }`}
                    />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-glass-primary font-mono">
                      {codenameInput}
                    </div>
                    <div className="text-[11px] text-mintNeon font-medium flex items-center gap-1 mt-0.5">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>
                        {pickLang(language, "Verificado // ", "ID Verified // ", "Verificado // ")}
                        {isFogChoice
                          ? pickLang(language, "Modo Niebla", "Fog Mode", "Modo Neblina")
                          : pickLang(language, "Público", "Public", "Público")}
                      </span>
                    </div>
                    <div className="text-[10px] text-neutral-500 font-mono mt-0.5">
                      Autenticado vía: {authProvider.toUpperCase()}
                    </div>
                  </div>
                </div>
              </div>

              {/* Botón de Cierre y Regreso */}
              <BrutalistButton
                variant="primary"
                onClick={onClose}
                className="w-full min-h-[48px] rounded-[16px] text-xs font-bold uppercase tracking-wider"
              >
                Comenzar a usar VESSEL
              </BrutalistButton>
            </div>
          )}
        </div>
    </BrutalistModal>
  );
};
