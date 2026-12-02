"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { useSettings, useAuth } from "@/context/VesselContext";
import { VesselLogo } from "@/components/brand/VesselLogo";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  validateAndRedeemVipCode,
  getLocalVipVerification,
  getPendingUrlVipCode,
  saveLocalVipVerification,
} from "@/lib/firebase/inviteService";
import { RoleType } from "@/types/vessel";
import { pickLang } from "@/lib/i18n/localize";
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
  Ghost,
  MapPin,
  Sun,
  Moon,
  Monitor,
} from "lucide-react";
import { BrutalistButton } from "@/components/ui/BrutalistButton";
import { BrutalistInput } from "@/components/ui/BrutalistInput";
import { LegalCommunityFooter } from "@/components/legal/LegalCommunityFooter";

interface BetaVipGateScreenProps {
  onVipUnlocked: () => void;
}

const QUICK_ROLES: { id: RoleType; labelEs: string; labelEn: string; labelPt: string }[] = [
  { id: "Top", labelEs: "Activo", labelEn: "Top", labelPt: "Ativo" },
  { id: "Versatile", labelEs: "Versátil", labelEn: "Versatile", labelPt: "Versátil" },
  { id: "Bottom", labelEs: "Pasivo", labelEn: "Bottom", labelPt: "Passivo" },
  { id: "Side", labelEs: "Side", labelEn: "Side", labelPt: "Side" },
];

export const BetaVipGateScreen: React.FC<BetaVipGateScreenProps> = ({ onVipUnlocked }) => {
  const { language, glassAppearance, resolvedGlassTheme, setGlassAppearance } = useSettings();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);
  const {
    isAuthenticated,
    authUser,
    loginWithGoogle,
    loginWithEmail,
    registerWithEmail,
  } = useAuth();

  const tr = <T,>(es: T, en: T, pt: T): T => pickLang(language, es, en, pt);

  const [gateMode, setGateMode] = useState<"invite" | "returning">("invite");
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

  const vipCodeInputRef = useRef(vipCodeInput);
  vipCodeInputRef.current = vipCodeInput;
  const onVipUnlockedRef = useRef(onVipUnlocked);
  onVipUnlockedRef.current = onVipUnlocked;

  const handleValidateCode = useCallback(
    async (overrideCode?: string) => {
      const targetCode = (overrideCode ?? vipCodeInputRef.current).trim().toUpperCase();
      setErrorMsg(null);
      setIsValidating(true);
      audioEngine.playPulse();

      const res = await validateAndRedeemVipCode(targetCode, authUser?.uid);
      setIsValidating(false);

      if (!res.isValid) {
        setErrorMsg(
          res.error ||
            pickLang(language, "Código VIP inválido.", "Invalid VIP Code.", "Código VIP inválido.")
        );
        return;
      }

      setIsVipValid(true);
      setValidatedCode(res.code);
      audioEngine.playNudgeReceived();

      if (isAuthenticated && authUser) {
        onVipUnlockedRef.current();
      }
    },
    [authUser, isAuthenticated, language]
  );

  // Detectar código VIP en URL (?vip=CODIGO) o verificación previa en localStorage
  useEffect(() => {
    const localCheck = getLocalVipVerification(authUser?.uid);
    if (localCheck.verified && localCheck.code) {
      setIsVipValid(true);
      setValidatedCode(localCheck.code);
      setVipCodeInput(localCheck.code);
      if (isAuthenticated) {
        onVipUnlockedRef.current();
      }
      return;
    }

    const pendingCode = getPendingUrlVipCode();
    if (pendingCode) {
      setVipCodeInput(pendingCode);
      void handleValidateCode(pendingCode);
    }
  }, [authUser, isAuthenticated, handleValidateCode]);

  const handleGoogleAccess = async () => {
    setErrorMsg(null);
    setIsSubmittingAuth(true);
    audioEngine.playPulse();

    const res = await loginWithGoogle();
    if (res.success && res.user) {
      if (gateMode === "returning" && !validatedCode && !vipCodeInput.trim()) {
        saveLocalVipVerification("MEMBER-RETURNING", res.user.uid);
      } else {
        await validateAndRedeemVipCode(validatedCode || vipCodeInput, res.user.uid);
      }
      setIsSubmittingAuth(false);
      onVipUnlocked();
    } else {
      setIsSubmittingAuth(false);
      setErrorMsg(res.error || tr("No se pudo iniciar con Google.", "Google sign-in failed.", "Não foi possível entrar com o Google."));
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!email.trim() || !password.trim()) {
      setErrorMsg(tr("Completá tu email y contraseña.", "Please enter your email and password.", "Preencha seu e-mail e senha."));
      return;
    }

    setIsSubmittingAuth(true);
    audioEngine.playPulse();

    if (gateMode === "invite" && authTab === "register") {
      const alias = codename.trim().toUpperCase() || email.split("@")[0].toUpperCase();
      const res = await registerWithEmail(email, password, alias, selectedRole);
      if (res.success && res.user) {
        await validateAndRedeemVipCode(validatedCode || vipCodeInput, res.user.uid);
        setIsSubmittingAuth(false);
        onVipUnlocked();
      } else {
        setIsSubmittingAuth(false);
        setErrorMsg(res.error || tr("No se pudo crear la cuenta.", "Registration failed.", "Não foi possível criar a conta."));
      }
    } else {
      const res = await loginWithEmail(email, password);
      if (res.success && res.user) {
        if (gateMode === "returning" && !validatedCode && !vipCodeInput.trim()) {
          saveLocalVipVerification("MEMBER-RETURNING", res.user.uid);
        } else {
          await validateAndRedeemVipCode(validatedCode || vipCodeInput, res.user.uid);
        }
        setIsSubmittingAuth(false);
        onVipUnlocked();
      } else {
        setIsSubmittingAuth(false);
        setErrorMsg(res.error || tr("Credenciales incorrectas.", "Invalid credentials.", "Credenciais inválidas."));
      }
    }
  };

  return (
    <div className="min-h-[100dvh] w-full bg-glass-canvas text-glass-primary flex flex-col justify-between px-5 py-8 relative overflow-x-clip">
      {/* Resplandor Ambiental Cálido Editorial */}
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_0%,var(--vessel-aurora-1),transparent_65%)]" />

      {/* Cabecera de Marca */}
      <header className="w-full max-w-md mx-auto flex items-center justify-between border-b border-glass-rim pb-4 relative z-10">
        <div className="flex items-center gap-3">
          <VesselLogo size={28} />
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 text-[10px] font-sans font-semibold bg-electricViolet/14 text-[var(--vessel-accent-ink)] rounded-full">
                {tr("Beta privada", "Closed beta", "Beta privado")}
              </span>
            </div>
            <p className="text-[11px] text-glass-muted mt-0.5">
              {tr("Red privada · Solo invitados VIP", "Private network · VIP invite only", "Rede privada · Apenas convidados VIP")}
            </p>
          </div>
        </div>

        <BrutalistButton
          type="button"
          variant="glass"
          size="compact-icon"
          onClick={() => {
            const next =
              glassAppearance === "light"
                ? "dark"
                : glassAppearance === "dark"
                ? "system"
                : "light";
            setGlassAppearance?.(next);
          }}
          aria-label={tr("Cambiar tema visual", "Switch visual theme", "Alternar tema visual")}
          className="!w-10 !h-10 !rounded-full"
        >
          {!isMounted || glassAppearance === "system" ? (
            <Monitor className="w-4 h-4 text-[var(--vessel-accent-ink)]" />
          ) : resolvedGlassTheme === "dark" ? (
            <Moon className="w-4 h-4 text-[var(--vessel-accent-ink)]" />
          ) : (
            <Sun className="w-4 h-4 text-[var(--vessel-amber-ink)]" />
          )}
        </BrutalistButton>
      </header>

      {/* Contenedor Central */}
      <main className="w-full max-w-md mx-auto my-auto py-6 relative z-10 space-y-5">
        <div className="space-y-2.5">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 liquid-glass-pill border-0 rounded-full text-xs font-sans font-semibold text-[var(--vessel-accent-ink)]">
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{tr("Acceso por invitación", "Invite-only access", "Acesso por convite")}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight leading-tight text-glass-primary">
            {gateMode === "returning"
              ? tr("Entrá a tu cuenta", "Sign in to VESSEL", "Entre na sua conta")
              : !isVipValid
              ? tr("Ingresá tu invitación", "Enter your invite code", "Digite seu convite")
              : tr("Invitación confirmada", "Invite confirmed", "Convite confirmado")}
          </h1>
          <p className="text-xs text-glass-secondary leading-relaxed">
            {gateMode === "returning"
              ? tr(
                  "Iniciá sesión con tu cuenta existente sin volver a ingresar tu código.",
                  "Sign in with your existing account without re-entering an invite code.",
                  "Entre com sua conta existente sem precisar digitar o código de novo."
                )
              : !isVipValid
              ? tr(
                  "Ingresá tu código de invitación para crear tu cuenta y entrar al radar.",
                  "Enter your invite code to create your account and join the live radar.",
                  "Insira seu código de convite para criar sua conta e entrar no radar."
                )
              : tr(
                  `Código ${validatedCode} verificado. Creá tu alias o iniciá sesión para aparecer en el radar.`,
                  `Code ${validatedCode} verified. Create your codename or sign in to enter the live radar.`,
                  `Código ${validatedCode} verificado. Crie seu apelido ou entre para aparecer no radar.`
                )}
          </p>

          {/* 3 puntos claros de propuesta de valor */}
          <div className="grid grid-cols-3 gap-2 pt-1">
            <div className="satin-surface-card rounded-xl px-2.5 py-2 flex items-center gap-1.5 text-[11px] text-glass-secondary">
              <Sparkles className="w-3.5 h-3.5 text-[var(--vessel-accent-ink)] shrink-0" aria-hidden="true" />
              <span className="truncate font-medium">{tr("Sin anuncios", "Ad-free", "Sem anúncios")}</span>
            </div>
            <div className="satin-surface-card rounded-xl px-2.5 py-2 flex items-center gap-1.5 text-[11px] text-glass-secondary">
              <MapPin className="w-3.5 h-3.5 text-[var(--vessel-sage-ink)] shrink-0" aria-hidden="true" />
              <span className="truncate font-medium">{tr("Ubicación S2", "S2 privacy", "Privacidade S2")}</span>
            </div>
            <div className="satin-surface-card rounded-xl px-2.5 py-2 flex items-center gap-1.5 text-[11px] text-glass-secondary">
              <Ghost className="w-3.5 h-3.5 text-[var(--vessel-amber-ink)] shrink-0" aria-hidden="true" />
              <span className="truncate font-medium">{tr("Cero ghosting", "Anti-ghost", "Sem ghosting")}</span>
            </div>
          </div>
        </div>

        {/* Selector directo: Nuevo con código vs Ya tengo cuenta */}
        {!isVipValid && (
          <div className="grid grid-cols-2 gap-1 p-1 satin-well-input border-0 rounded-[14px]">
            <BrutalistButton
              type="button"
              variant="surface"
              size="xs"
              onClick={() => {
                setGateMode("invite");
                setErrorMsg(null);
              }}
              className={`min-h-[40px] text-xs rounded-[10px] transition-colors ${
                gateMode === "invite"
                  ? "bg-electricViolet text-white font-bold shadow-violet-soft"
                  : "text-glass-secondary hover:text-glass-primary"
              }`}
            >
              {tr("Tengo código", "I have a code", "Tenho código")}
            </BrutalistButton>
            <BrutalistButton
              type="button"
              variant="surface"
              size="xs"
              onClick={() => {
                setGateMode("returning");
                setAuthTab("login");
                setErrorMsg(null);
              }}
              className={`min-h-[40px] text-xs rounded-[10px] transition-colors ${
                gateMode === "returning"
                  ? "bg-electricViolet text-white font-bold shadow-violet-soft"
                  : "text-glass-secondary hover:text-glass-primary"
              }`}
            >
              {tr("Ya tengo cuenta", "I have an account", "Já tenho conta")}
            </BrutalistButton>
          </div>
        )}

        {errorMsg && (
          <div role="alert" className="p-3.5 bg-bloodNeon/10 border-0 rounded-[14px] flex items-start gap-2.5 text-xs text-bloodNeon shadow-blood-glow">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* PASO 1: VALIDACIÓN DE CÓDIGO VIP (solo si es nuevo y aún no validó) */}
        {gateMode === "invite" && !isVipValid ? (
          <div className="p-5 liquid-glass-hud border-0 rounded-[20px] space-y-4">
            <BrutalistInput
              id="vessel-vip-code-input"
              label={tr("Código de invitación VIP", "VIP invitation code", "Código de convite VIP")}
              type="text"
              mono
              value={vipCodeInput}
              onChange={(e) => setVipCodeInput(e.target.value.toUpperCase())}
              placeholder="VESSEL-VIP"
              autoComplete="one-time-code"
              autoCapitalize="characters"
              leftIcon={<KeyRound className="w-4 h-4 text-electricViolet" aria-hidden="true" />}
              className="h-12 uppercase tracking-widest"
              onKeyDown={(e) => {
                if (e.nativeEvent.isComposing || e.keyCode === 229) return;
                if (e.key === "Enter") handleValidateCode();
              }}
            />

            <BrutalistButton
              type="button"
              variant="primary"
              disabled={isValidating || !vipCodeInput.trim()}
              onClick={() => handleValidateCode()}
              className="w-full h-12 rounded-[14px] text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2"
            >
              <span>
                {isValidating
                  ? tr("Verificando...", "Verifying...", "Verificando...")
                  : tr("Desbloquear acceso VIP", "Unlock VIP access", "Desbloquear acesso VIP")}
              </span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </BrutalistButton>
          </div>
        ) : (
          /* PASO 2: AUTENTICACIÓN DEL USUARIO VIP O REGRESO */
          <div className="p-5 liquid-glass-hud border-0 rounded-[20px] space-y-4">
            {isVipValid && (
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
                  className="text-[11px] text-glass-muted hover:text-glass-primary"
                >
                  {tr("Cambiar", "Change", "Alterar")}
                </BrutalistButton>
              </div>
            )}

            {/* Acceso 1-Click con Google */}
            <BrutalistButton
              type="button"
              variant="secondary"
              disabled={isSubmittingAuth}
              onClick={handleGoogleAccess}
              className="w-full h-12 rounded-[14px] text-xs font-bold flex items-center justify-center gap-2.5 transition-all"
            >
              <Sparkles className="w-4 h-4 text-electricViolet" aria-hidden="true" />
              <span>{tr("Entrar en 1 toque con Google", "1-Tap sign in with Google", "Entrar em 1 toque com Google")}</span>
            </BrutalistButton>

            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-glass-rim" />
              <span className="text-[10px] text-glass-muted">
                {tr("o con correo y alias", "or with email & codename", "ou com e-mail e apelido")}
              </span>
              <div className="h-px flex-1 bg-glass-rim" />
            </div>

            {/* Selector Registro / Login (oculto en modo returning) */}
            {gateMode === "invite" && (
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
                  {tr("Crear perfil", "Create profile", "Criar perfil")}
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
                  {tr("Ya tengo cuenta", "Sign in", "Já tenho conta")}
                </BrutalistButton>
              </div>
            )}

            <form onSubmit={handleEmailSubmit} className="space-y-3">
              {gateMode === "invite" && authTab === "register" && (
                <>
                  <BrutalistInput
                    id="vessel-vip-codename-input"
                    label={tr("Alias en el radar (Codename)", "Radar codename", "Apelido no radar")}
                    type="text"
                    value={codename}
                    onChange={(e) => setCodename(e.target.value.toUpperCase())}
                    placeholder={tr("EJ: KRAKEN_BA", "E.G. KRAKEN_NY", "EX: KRAKEN_SP")}
                    autoComplete="nickname"
                    leftIcon={<User className="w-4 h-4" aria-hidden="true" />}
                    className="uppercase tracking-wider font-semibold"
                  />

                  <div>
                    <label className="block text-[11px] font-semibold text-glass-secondary mb-1">
                      {tr("Rol principal", "Primary role", "Posição principal")}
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
                          {tr(r.labelEs, r.labelEn, r.labelPt)}
                        </BrutalistButton>
                      ))}
                    </div>
                  </div>
                </>
              )}

              <BrutalistInput
                id="vessel-vip-email-input"
                label="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tester@vessel.app"
                autoComplete="email"
                inputMode="email"
                leftIcon={<Mail className="w-4 h-4" aria-hidden="true" />}
              />

              <BrutalistInput
                id="vessel-vip-password-input"
                label={tr("Contraseña (mín. 6 caracteres)", "Password (min. 6 chars)", "Senha (mín. 6 caracteres)")}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete={gateMode === "invite" && authTab === "register" ? "new-password" : "current-password"}
                leftIcon={<Lock className="w-4 h-4" aria-hidden="true" />}
              />

              <BrutalistButton
                type="submit"
                variant="primary"
                disabled={isSubmittingAuth}
                className="w-full h-12 rounded-[14px] text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2"
              >
                <span>
                  {isSubmittingAuth
                    ? tr("Conectando al radar...", "Connecting...", "Conectando ao radar...")
                    : gateMode === "invite" && authTab === "register"
                    ? tr("Crear cuenta y entrar", "Create account & enter", "Criar conta e entrar")
                    : tr("Entrar al radar", "Sign in to radar", "Entrar no radar")}
                </span>
                <ArrowRight className="w-4 h-4" />
              </BrutalistButton>
            </form>
          </div>
        )}
      </main>

      {/* Pie Legal (Beta · Derechos Reservados) */}
      <LegalCommunityFooter
        language={language}
        className="w-full max-w-md mx-auto pt-4 border-t border-glass-rim relative z-10"
      />
    </div>
  );
};
