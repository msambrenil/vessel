"use client";

import React, { useState, useEffect } from "react";
import { useSettings, useAuth } from "@/context/VesselContext";
import { VesselLogo } from "@/components/brand/VesselLogo";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  validateAndRedeemVipCode,
  getLocalVipVerification,
  getPendingUrlVipCode,
} from "@/lib/firebase/inviteService";
import { RoleType } from "@/types/vessel";
import {
  KeyRound,
  ShieldCheck,
  ArrowRight,
  Lock,
  Mail,
  User,
  Sparkles,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { BrutalistButton } from "@/components/ui/BrutalistButton";

interface BetaVipGateScreenProps {
  onVipUnlocked: () => void;
}

const QUICK_ROLES: { id: RoleType; labelEs: string; labelEn: string }[] = [
  { id: "Top", labelEs: "Activo", labelEn: "Top" },
  { id: "Versatile", labelEs: "Versátil", labelEn: "Versatile" },
  { id: "Bottom", labelEs: "Pasivo", labelEn: "Bottom" },
  { id: "Side", labelEs: "Side", labelEn: "Side" },
];

export const BetaVipGateScreen: React.FC<BetaVipGateScreenProps> = ({ onVipUnlocked }) => {
  const { language } = useSettings();
  const {
    isAuthenticated,
    authUser,
    loginWithGoogle,
    loginWithEmail,
    registerWithEmail,
  } = useAuth();

  const isEs = language === "es";

  const [vipCodeInput, setVipCodeInput] = useState<string>("");
  const [isVipValid, setIsVipValid] = useState<boolean>(false);
  const [validatedCode, setValidatedCode] = useState<string>("");
  const [isValidating, setIsValidating] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Estado de autenticación (Paso 2)
  const [authTab, setAuthTab] = useState<"register" | "login">("register");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [codename, setCodename] = useState<string>("");
  const [selectedRole, setSelectedRole] = useState<RoleType>("Versatile");
  const [isSubmittingAuth, setIsSubmittingAuth] = useState<boolean>(false);

  // Detectar código VIP en URL (?vip=CODIGO) o verificación previa en localStorage
  useEffect(() => {
    const localCheck = getLocalVipVerification(authUser?.uid);
    if (localCheck.verified && localCheck.code) {
      setIsVipValid(true);
      setValidatedCode(localCheck.code);
      setVipCodeInput(localCheck.code);
      if (isAuthenticated) {
        onVipUnlocked();
      }
      return;
    }

    const pendingCode = getPendingUrlVipCode();
    if (pendingCode) {
      setVipCodeInput(pendingCode);
      handleValidateCode(pendingCode);
    }
  }, [authUser, isAuthenticated]);

  const handleValidateCode = async (overrideCode?: string) => {
    const targetCode = (overrideCode ?? vipCodeInput).trim().toUpperCase();
    setErrorMsg(null);
    setIsValidating(true);
    audioEngine.playPulse();

    const res = await validateAndRedeemVipCode(targetCode, authUser?.uid);
    setIsValidating(false);

    if (!res.isValid) {
      setErrorMsg(res.error || (isEs ? "Código VIP inválido." : "Invalid VIP Code."));
      return;
    }

    setIsVipValid(true);
    setValidatedCode(res.code);
    audioEngine.playNudgeReceived();

    if (isAuthenticated && authUser) {
      onVipUnlocked();
    }
  };

  const handleGoogleAccess = async () => {
    setErrorMsg(null);
    setIsSubmittingAuth(true);
    audioEngine.playPulse();

    const res = await loginWithGoogle();
    if (res.success && res.user) {
      await validateAndRedeemVipCode(validatedCode || vipCodeInput, res.user.uid);
      setIsSubmittingAuth(false);
      onVipUnlocked();
    } else {
      setIsSubmittingAuth(false);
      setErrorMsg(res.error || (isEs ? "No se pudo iniciar con Google." : "Google sign-in failed."));
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!email.trim() || !password.trim()) {
      setErrorMsg(isEs ? "Completá tu email y contraseña." : "Please enter your email and password.");
      return;
    }

    setIsSubmittingAuth(true);
    audioEngine.playPulse();

    if (authTab === "register") {
      const alias = codename.trim().toUpperCase() || email.split("@")[0].toUpperCase();
      const res = await registerWithEmail(email, password, alias, selectedRole);
      if (res.success && res.user) {
        await validateAndRedeemVipCode(validatedCode || vipCodeInput, res.user.uid);
        setIsSubmittingAuth(false);
        onVipUnlocked();
      } else {
        setIsSubmittingAuth(false);
        setErrorMsg(res.error || (isEs ? "No se pudo crear la cuenta." : "Registration failed."));
      }
    } else {
      const res = await loginWithEmail(email, password);
      if (res.success && res.user) {
        await validateAndRedeemVipCode(validatedCode || vipCodeInput, res.user.uid);
        setIsSubmittingAuth(false);
        onVipUnlocked();
      } else {
        setIsSubmittingAuth(false);
        setErrorMsg(res.error || (isEs ? "Credenciales incorrectas." : "Invalid credentials."));
      }
    }
  };

  return (
    <div className="min-h-[100dvh] w-full bg-glass-canvas text-glass-primary flex flex-col justify-between px-5 py-8 relative overflow-hidden">
      {/* Resplandor Ambiental Subterráneo */}
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(138,43,226,0.16),transparent_65%)]" />

      {/* Cabecera de Marca */}
      <header className="w-full max-w-md mx-auto flex items-center justify-between border-b border-glass-rim pb-4 relative z-10">
        <div className="flex items-center gap-3">
          <VesselLogo className="w-8 h-8 text-electricViolet" />
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm font-black tracking-[0.25em] text-glass-primary">VESSEL</span>
              <span className="px-1.5 py-0.5 text-[9px] font-mono uppercase tracking-widest bg-electricViolet/20 text-electricViolet rounded-[6px]">
                CLOSED BETA
              </span>
            </div>
            <p className="text-[10px] text-glass-muted tracking-wider">
              {isEs ? "Red privada · Solo invitados VIP" : "Private network · VIP invite only"}
            </p>
          </div>
        </div>
      </header>

      {/* Contenedor Central */}
      <main className="w-full max-w-md mx-auto my-auto py-6 relative z-10 space-y-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 liquid-glass-pill border-0 rounded-[10px] text-[10px] font-mono uppercase tracking-widest text-electricViolet">
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isEs ? "Protocolo de admisión asignada" : "Assigned admission protocol"}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight leading-none text-glass-primary">
            {!isVipValid
              ? isEs
                ? "Ingresá tu pase VIP"
                : "Enter your VIP pass"
              : isEs
              ? "Pase VIP confirmado"
              : "VIP pass confirmed"}
          </h1>
          <p className="text-xs text-glass-secondary leading-relaxed">
            {!isVipValid
              ? isEs
                ? "El radar real de VESSEL está restringido a miembros asignados. Ingresá el código VIP que recibiste para desbloquear tu nodo."
                : "VESSEL real radar is restricted to assigned members. Enter your assigned VIP code to unlock access."
              : isEs
              ? `Código ${validatedCode} verificado. Creá tu alias corporal o iniciá sesión para aparecer en el radar en vivo.`
              : `Code ${validatedCode} verified. Create your codename or sign in to enter the live radar.`}
          </p>
        </div>

        {errorMsg && (
          <div role="alert" className="p-3.5 bg-bloodNeon/10 border-0 rounded-[14px] flex items-start gap-2.5 text-xs text-bloodNeon shadow-blood-glow">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* PASO 1: VALIDACIÓN DE CÓDIGO VIP */}
        {!isVipValid ? (
          <div className="p-5 liquid-glass-hud border-0 rounded-[20px] space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="vessel-vip-code-input" className="block text-[11px] font-semibold text-glass-secondary">
                {isEs ? "Código de invitación VIP" : "VIP invitation code"}
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-electricViolet absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                <input
                  id="vessel-vip-code-input"
                  type="text"
                  value={vipCodeInput}
                  onChange={(e) => setVipCodeInput(e.target.value.toUpperCase())}
                  placeholder="VESSEL-VIP"
                  autoComplete="one-time-code"
                  autoCapitalize="characters"
                  className="w-full h-12 pl-10 pr-4 satin-well-input border-0 rounded-[14px] focus:ring-1 focus:ring-electricViolet text-base sm:text-sm font-mono uppercase tracking-widest text-glass-primary placeholder:text-glass-muted/60 focus:outline-none"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleValidateCode();
                  }}
                />
              </div>
            </div>

            <BrutalistButton
              type="button"
              variant="primary"
              disabled={isValidating || !vipCodeInput.trim()}
              onClick={() => handleValidateCode()}
              className="w-full h-12 rounded-[14px] text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2"
            >
              <span>{isValidating ? (isEs ? "Verificando..." : "Verifying...") : isEs ? "Desbloquear acceso VIP" : "Unlock VIP access"}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </BrutalistButton>
          </div>
        ) : (
          /* PASO 2: AUTENTICACIÓN DEL USUARIO VIP */
          <div className="p-5 liquid-glass-hud border-0 rounded-[20px] space-y-4">
            <div className="flex items-center justify-between px-3.5 py-2.5 bg-electricViolet/12 border-0 rounded-[14px]">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                <span className="font-mono text-xs font-bold tracking-wider text-glass-primary">
                  VIP: {validatedCode}
                </span>
              </div>
              <BrutalistButton
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => {
                  setIsVipValid(false);
                  setErrorMsg(null);
                }}
                className="text-[10px] text-glass-muted hover:text-glass-primary"
              >
                {isEs ? "Cambiar" : "Change"}
              </BrutalistButton>
            </div>

            {/* Acceso 1-Click con Google */}
            <BrutalistButton
              type="button"
              variant="secondary"
              disabled={isSubmittingAuth}
              onClick={handleGoogleAccess}
              className="w-full h-12 rounded-[14px] text-xs font-bold flex items-center justify-center gap-2.5 transition-all"
            >
              <Sparkles className="w-4 h-4 text-electricViolet" aria-hidden="true" />
              <span>{isEs ? "Entrar en 1 toque con Google" : "1-Tap sign in with Google"}</span>
            </BrutalistButton>

            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-glass-rim" />
              <span className="text-[10px] text-glass-muted">
                {isEs ? "o con correo y alias" : "or with email & codename"}
              </span>
              <div className="h-px flex-1 bg-glass-rim" />
            </div>

            {/* Selector Registro / Login */}
            <div className="grid grid-cols-2 gap-1 p-1 satin-well-input border-0 rounded-[14px]">
              <BrutalistButton
                type="button"
                variant="surface"
                size="xs"
                onClick={() => setAuthTab("register")}
                className={`py-2 text-[11px] rounded-[10px] transition-colors ${
                  authTab === "register"
                    ? "bg-electricViolet text-white font-bold shadow-violet-soft"
                    : "text-glass-muted hover:text-glass-primary"
                }`}
              >
                {isEs ? "Crear perfil beta" : "Create beta profile"}
              </BrutalistButton>
              <BrutalistButton
                type="button"
                variant="surface"
                size="xs"
                onClick={() => setAuthTab("login")}
                className={`py-2 text-[11px] rounded-[10px] transition-colors ${
                  authTab === "login"
                    ? "bg-electricViolet text-white font-bold shadow-violet-soft"
                    : "text-glass-muted hover:text-glass-primary"
                }`}
              >
                {isEs ? "Ya tengo cuenta" : "Sign in"}
              </BrutalistButton>
            </div>

            <form onSubmit={handleEmailSubmit} className="space-y-3">
              {authTab === "register" && (
                <>
                  <div>
                    <label htmlFor="vessel-vip-codename-input" className="block text-[11px] font-semibold text-glass-secondary mb-1">
                      {isEs ? "Alias en el radar (Codename)" : "Radar codename"}
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-glass-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                      <input
                        id="vessel-vip-codename-input"
                        type="text"
                        value={codename}
                        onChange={(e) => setCodename(e.target.value.toUpperCase())}
                        placeholder="EJ: KRAKEN_BA"
                        autoComplete="nickname"
                        className="w-full h-11 pl-10 pr-3 satin-well-input border-0 rounded-[14px] focus:ring-1 focus:ring-electricViolet text-base sm:text-sm font-mono uppercase tracking-wider text-glass-primary placeholder:text-glass-muted/60 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-glass-secondary mb-1">
                      {isEs ? "Rol principal" : "Primary role"}
                    </label>
                    <div className="grid grid-cols-4 gap-1.5">
                      {QUICK_ROLES.map((r) => (
                        <BrutalistButton
                          key={r.id}
                          type="button"
                          variant="surface"
                          size="xs"
                          onClick={() => setSelectedRole(r.id)}
                          className={`py-2 text-[11px] rounded-[10px] border-0 transition-colors ${
                            selectedRole === r.id
                              ? "bg-electricViolet text-white font-bold shadow-violet-soft"
                              : "satin-well-input text-glass-secondary hover:text-glass-primary"
                          }`}
                        >
                          {isEs ? r.labelEs : r.labelEn}
                        </BrutalistButton>
                      ))}
                    </div>
                  </div>
                </>
              )}

              <div>
                <label htmlFor="vessel-vip-email-input" className="block text-[11px] font-semibold text-glass-secondary mb-1">
                  Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-glass-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                  <input
                    id="vessel-vip-email-input"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="tester@vessel.app"
                    autoComplete="email"
                    inputMode="email"
                    className="w-full h-11 pl-10 pr-3 satin-well-input border-0 rounded-[14px] focus:ring-1 focus:ring-electricViolet text-base sm:text-sm font-mono text-glass-primary placeholder:text-glass-muted/60 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="vessel-vip-password-input" className="block text-[11px] font-semibold text-glass-secondary mb-1">
                  {isEs ? "Contraseña (mín. 6 caracteres)" : "Password (min. 6 chars)"}
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-glass-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                  <input
                    id="vessel-vip-password-input"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete={authTab === "register" ? "new-password" : "current-password"}
                    className="w-full h-11 pl-10 pr-3 satin-well-input border-0 rounded-[14px] focus:ring-1 focus:ring-electricViolet text-base sm:text-sm font-mono text-glass-primary placeholder:text-glass-muted/60 focus:outline-none"
                  />
                </div>
              </div>

              <BrutalistButton
                type="submit"
                variant="primary"
                disabled={isSubmittingAuth}
                className="w-full h-12 rounded-[14px] text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2"
              >
                <span>
                  {isSubmittingAuth
                    ? isEs
                      ? "Conectando al radar..."
                      : "Connecting..."
                    : authTab === "register"
                    ? isEs
                      ? "Activar nodo y entrar al radar"
                      : "Activate node & enter radar"
                    : isEs
                    ? "Iniciar sesión en radar real"
                    : "Sign in to live radar"}
                </span>
                <ArrowRight className="w-4 h-4" />
              </BrutalistButton>
            </form>
          </div>
        )}
      </main>

      {/* Pie de Seguridad Criptográfica */}
      <footer className="w-full max-w-md mx-auto pt-4 border-t border-glass-rim flex items-center justify-between text-[10px] font-mono text-glass-muted uppercase tracking-wider relative z-10">
        <span>S2 GEOHASH PRIVACY</span>
        <span>ANTI-GHOST PROTOCOL v1.0</span>
      </footer>
    </div>
  );
};
