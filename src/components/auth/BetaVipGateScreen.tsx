"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { useSettings, useAuth } from "@/context/VesselContext";
import { VesselLogo } from "@/components/brand/VesselLogo";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  validateAndRedeemVipCode,
  getPendingUrlVipCode,
  VIP_PENDING_CODE_STORAGE_KEY,
} from "@/lib/firebase/inviteService";
import { RoleType } from "@/types/vessel";
import { pickLang } from "@/lib/i18n/localize";
import {
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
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
  Eye,
  EyeOff,
} from "lucide-react";
import { BrutalistButton } from "@/components/ui/BrutalistButton";
import { BrutalistInput } from "@/components/ui/BrutalistInput";
import { LegalCommunityFooter } from "@/components/legal/LegalCommunityFooter";
import { InlinePromoCodeField } from "./InlinePromoCodeField";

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
    authUser,
    loginWithGoogle,
    loginWithEmail,
    registerWithEmail,
    resetPassword,
  } = useAuth();

  const tr = <T,>(es: T, en: T, pt: T): T => pickLang(language, es, en, pt);

  // Por defecto la app abre directamente en Iniciar sesión
  const [authTab, setAuthTab] = useState<"login" | "register" | "forgot_password">("login");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [codename, setCodename] = useState<string>("");
  const [selectedRole, setSelectedRole] = useState<RoleType>("Versatile");
  const [isSubmittingAuth, setIsSubmittingAuth] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Estado del código promocional / VIP en la misma pantalla (no bloqueante)
  const [promoCodeInput, setPromoCodeInput] = useState<string>("");
  const [appliedPromoCode, setAppliedPromoCode] = useState<string>("");
  const [isValidatingPromo, setIsValidatingPromo] = useState<boolean>(false);
  const [isPromoExpanded, setIsPromoExpanded] = useState<boolean>(false);

  const promoCodeInputRef = useRef(promoCodeInput);
  promoCodeInputRef.current = promoCodeInput;

  const handleApplyPromoCode = useCallback(
    async (overrideCode?: string): Promise<{ ok: boolean; code: string }> => {
      const targetCode = (overrideCode ?? promoCodeInputRef.current).trim().toUpperCase();
      if (!targetCode) {
        return { ok: true, code: "" };
      }

      setErrorMsg(null);
      setIsValidatingPromo(true);
      audioEngine.playPulse();

      const res = await validateAndRedeemVipCode(targetCode, authUser?.uid);
      setIsValidatingPromo(false);

      if (!res.isValid) {
        setAppliedPromoCode("");
        setErrorMsg(
          res.error ||
            pickLang(
              language,
              "Código promocional o VIP inválido.",
              "Invalid promo or VIP code.",
              "Código promocional ou VIP inválido."
            )
        );
        return { ok: false, code: "" };
      }

      setAppliedPromoCode(res.code);
      setPromoCodeInput(res.code);
      setIsPromoExpanded(true);
      audioEngine.playNudgeReceived();
      return { ok: true, code: res.code };
    },
    [authUser?.uid, language]
  );

  const handleClearPromoCode = useCallback(() => {
    setAppliedPromoCode("");
    setPromoCodeInput("");
    setErrorMsg(null);
    if (typeof window !== "undefined") {
      try {
        window.localStorage.removeItem(VIP_PENDING_CODE_STORAGE_KEY);
      } catch {}
    }
  }, []);

  // Detectar automáticamente código promocional o VIP en URL (?vip=, ?invite=, ?promo=, ?code=)
  useEffect(() => {
    const pendingCode = getPendingUrlVipCode();
    if (pendingCode) {
      setPromoCodeInput(pendingCode);
      setIsPromoExpanded(true);
      void handleApplyPromoCode(pendingCode);
    }
  }, [handleApplyPromoCode]);

  const redeemOptionalPromoForUser = async (uid: string, candidateCode: string) => {
    const code = candidateCode.trim().toUpperCase();
    if (!code) return;
    await validateAndRedeemVipCode(code, uid);
  };

  const handleGoogleAccess = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);

    const pendingTypedCode = promoCodeInput.trim().toUpperCase();
    let codeToRedeem = appliedPromoCode;
    if (pendingTypedCode && !appliedPromoCode) {
      const check = await handleApplyPromoCode(pendingTypedCode);
      if (!check.ok) return;
      codeToRedeem = check.code;
    }

    setIsSubmittingAuth(true);
    audioEngine.playPulse();

    const res = await loginWithGoogle();
    if (res.success && res.user) {
      if (codeToRedeem) {
        await redeemOptionalPromoForUser(res.user.uid, codeToRedeem);
      }
      setIsSubmittingAuth(false);
      onVipUnlocked();
    } else {
      setIsSubmittingAuth(false);
      setErrorMsg(
        res.error ||
          tr(
            "No se pudo iniciar con Google.",
            "Google sign-in failed.",
            "Não foi possível entrar com o Google."
          )
      );
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (authTab === "forgot_password") {
      if (!email.trim()) {
        setErrorMsg(
          tr(
            "Ingresá tu email para restablecer la contraseña.",
            "Enter your email to reset your password.",
            "Digite seu e-mail para redefinir a senha."
          )
        );
        return;
      }
      setIsSubmittingAuth(true);
      audioEngine.playPulse();
      const res = await resetPassword(email);
      setIsSubmittingAuth(false);
      if (res.success) {
        audioEngine.playSignalSent();
        setSuccessMsg(
          tr(
            "Te enviamos un correo con el enlace para restablecer tu contraseña.",
            "We sent you a password reset link by email.",
            "Enviamos um e-mail com o link para redefinir sua senha."
          )
        );
      } else {
        setErrorMsg(
          res.error ||
            tr(
              "No pudimos enviar el correo de recuperación.",
              "Could not send password reset email.",
              "Não foi possível enviar o e-mail de recuperação."
            )
        );
      }
      return;
    }

    if (!email.trim() || !password.trim()) {
      setErrorMsg(
        tr(
          "Completá tu email y contraseña.",
          "Please enter your email and password.",
          "Preencha seu e-mail e senha."
        )
      );
      return;
    }

    // Si escribió un código promocional sin apretar Aplicar, validarlo antes de enviar
    const pendingTypedCode = promoCodeInput.trim().toUpperCase();
    let codeToRedeem = appliedPromoCode;
    if (pendingTypedCode && !appliedPromoCode) {
      const check = await handleApplyPromoCode(pendingTypedCode);
      if (!check.ok) return;
      codeToRedeem = check.code;
    }

    setIsSubmittingAuth(true);
    audioEngine.playPulse();

    if (authTab === "register") {
      const alias = codename.trim().toUpperCase() || email.split("@")[0].toUpperCase();
      const res = await registerWithEmail(email, password, alias, selectedRole);
      if (res.success && res.user) {
        if (codeToRedeem) {
          await redeemOptionalPromoForUser(res.user.uid, codeToRedeem);
        }
        setIsSubmittingAuth(false);
        onVipUnlocked();
      } else {
        setIsSubmittingAuth(false);
        setErrorMsg(
          res.error ||
            tr(
              "No se pudo crear la cuenta.",
              "Registration failed.",
              "Não foi possível criar a conta."
            )
        );
      }
    } else {
      const res = await loginWithEmail(email, password);
      if (res.success && res.user) {
        if (codeToRedeem) {
          await redeemOptionalPromoForUser(res.user.uid, codeToRedeem);
        }
        setIsSubmittingAuth(false);
        onVipUnlocked();
      } else {
        setIsSubmittingAuth(false);
        setErrorMsg(
          res.error ||
            tr(
              "Credenciales incorrectas.",
              "Invalid credentials.",
              "Credenciais inválidas."
            )
        );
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
                {tr("Acceso directo", "Direct access", "Acesso direto")}
              </span>
            </div>
            <p className="text-[11px] text-glass-muted mt-0.5">
              {tr("Radar cercano · Privacidad S2", "Live radar · S2 privacy", "Radar próximo · Privacidade S2")}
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
          className="!w-11 !h-11 !rounded-full"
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
            <span>{tr("Acceso seguro", "Secure access", "Acesso seguro")}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight leading-tight text-glass-primary">
            {authTab === "forgot_password"
              ? tr("Recuperar contraseña", "Reset password", "Recuperar senha")
              : authTab === "register"
              ? tr("Creá tu cuenta", "Create your account", "Crie sua conta")
              : tr("Entrá a tu cuenta", "Sign in to VESSEL", "Entre na sua conta")}
          </h1>
          <p className="text-xs text-glass-secondary leading-relaxed">
            {authTab === "forgot_password"
              ? tr(
                  "Ingresá tu email y te enviamos un enlace para recuperar el acceso.",
                  "Enter your email and we will send you a recovery link.",
                  "Digite seu e-mail e enviaremos um link para recuperar o acesso."
                )
              : authTab === "register"
              ? tr(
                  "Creá tu perfil en segundos. Si tenés un código promocional o VIP, podés cargarlo acá mismo.",
                  "Create your profile in seconds. If you have a promo or VIP code, you can apply it right here.",
                  "Crie seu perfil em segundos. Se tiver um código promocional ou VIP, pode usá-lo aqui."
                )
              : tr(
                  "Iniciá sesión una sola vez y tu cuenta queda abierta en este dispositivo.",
                  "Sign in once and stay logged in on this device.",
                  "Entre uma vez e sua conta permanece conectada neste dispositivo."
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

        {/* Selector de pestaña: Iniciar sesión (por defecto) vs Crear cuenta */}
        {authTab !== "forgot_password" && (
          <div
            role="tablist"
            aria-label={tr("Modo de acceso", "Access mode", "Modo de acesso")}
            className="grid grid-cols-2 gap-1 p-1 satin-well-input border-0 rounded-[14px]"
          >
            <BrutalistButton
              type="button"
              role="tab"
              aria-selected={authTab === "login"}
              variant="surface"
              size="xs"
              onClick={() => {
                setAuthTab("login");
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
              className={`min-h-[44px] text-xs rounded-[10px] transition-colors ${
                authTab === "login"
                  ? "bg-electricViolet text-white font-bold shadow-violet-soft"
                  : "text-glass-secondary hover:text-glass-primary"
              }`}
            >
              {tr("Iniciar sesión", "Sign in", "Entrar")}
            </BrutalistButton>
            <BrutalistButton
              type="button"
              role="tab"
              aria-selected={authTab === "register"}
              variant="surface"
              size="xs"
              onClick={() => {
                setAuthTab("register");
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
              className={`min-h-[44px] text-xs rounded-[10px] transition-colors ${
                authTab === "register"
                  ? "bg-electricViolet text-white font-bold shadow-violet-soft"
                  : "text-glass-secondary hover:text-glass-primary"
              }`}
            >
              {tr("Crear cuenta", "Create account", "Criar conta")}
            </BrutalistButton>
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="p-3.5 bg-bloodNeon/10 border-0 rounded-[14px] flex items-start gap-2.5 text-xs text-bloodNeon shadow-blood-glow"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div
            role="status"
            className="p-3.5 bg-emerald-500/12 border-0 ring-1 ring-emerald-500/30 rounded-[14px] flex items-start gap-2.5 text-xs text-[var(--vessel-sage-ink)]"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{successMsg}</span>
          </div>
        )}

        <div className="p-5 liquid-glass-hud border-0 rounded-[20px] space-y-4">
          {authTab !== "forgot_password" && (
            <>
              {/* Acceso 1-Click con Google */}
              <BrutalistButton
                type="button"
                variant="secondary"
                disabled={isSubmittingAuth}
                onClick={handleGoogleAccess}
                className="w-full h-12 rounded-[14px] text-xs font-bold flex items-center justify-center gap-2.5 transition-all"
              >
                <Sparkles className="w-4 h-4 text-[var(--vessel-accent-ink)]" aria-hidden="true" />
                <span>
                  {tr(
                    "Entrar en 1 toque con Google",
                    "1-Tap sign in with Google",
                    "Entrar em 1 toque com Google"
                  )}
                </span>
              </BrutalistButton>

              <div className="flex items-center gap-3">
                <div className="h-px flex-1 bg-glass-rim" />
                <span className="text-[10px] text-glass-muted">
                  {tr("o con tu correo", "or with your email", "ou com seu e-mail")}
                </span>
                <div className="h-px flex-1 bg-glass-rim" />
              </div>
            </>
          )}

          <form onSubmit={handleEmailSubmit} className="space-y-3">
            {authTab === "register" && (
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
                        className={`min-h-[44px] py-2 text-[11px] rounded-[10px] border-0 transition-colors ${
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
              label={tr("Correo electrónico", "Email", "E-mail")}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@email.com"
              autoComplete="email"
              inputMode="email"
              leftIcon={<Mail className="w-4 h-4" aria-hidden="true" />}
            />

            {authTab !== "forgot_password" && (
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="vessel-vip-password-input"
                    className="block text-[11px] font-semibold text-glass-secondary"
                  >
                    {tr(
                      "Contraseña (mín. 6 caracteres)",
                      "Password (min. 6 chars)",
                      "Senha (mín. 6 caracteres)"
                    )}
                  </label>
                  {authTab === "login" && (
                    <BrutalistButton
                      type="button"
                      variant="ghost"
                      size="xs"
                      onClick={() => {
                        setAuthTab("forgot_password");
                        setErrorMsg(null);
                        setSuccessMsg(null);
                      }}
                      className="min-h-[36px] px-2 text-[11px] font-medium text-[var(--vessel-accent-ink)] hover:underline"
                    >
                      {tr("¿Olvidaste tu contraseña?", "Forgot password?", "Esqueceu a senha?")}
                    </BrutalistButton>
                  )}
                </div>
                <div className="relative">
                  <BrutalistInput
                    id="vessel-vip-password-input"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete={authTab === "register" ? "new-password" : "current-password"}
                    leftIcon={<Lock className="w-4 h-4" aria-hidden="true" />}
                    className="pr-12"
                  />
                  <BrutalistButton
                    type="button"
                    variant="ghost"
                    size="compact-icon"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword
                        ? tr("Ocultar contraseña", "Hide password", "Ocultar senha")
                        : tr("Ver contraseña", "Show password", "Ver senha")
                    }
                    className="absolute inset-y-0 right-1 my-auto !w-10 !h-10 text-glass-muted hover:text-glass-primary"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </BrutalistButton>
                </div>
              </div>
            )}

            {/* Código promocional o VIP en la misma pantalla (visible en Registro, colapsable en Login) */}
            {authTab !== "forgot_password" && (
              <InlinePromoCodeField
                idPrefix="gate"
                language={language}
                codeInput={promoCodeInput}
                appliedCode={appliedPromoCode}
                isValidating={isValidatingPromo}
                collapsible={authTab === "login"}
                isExpanded={authTab === "register" || isPromoExpanded || Boolean(appliedPromoCode)}
                onToggleExpand={() => setIsPromoExpanded((prev) => !prev)}
                onChangeCode={(val) => {
                  setPromoCodeInput(val);
                  setErrorMsg(null);
                }}
                onApply={() => {
                  void handleApplyPromoCode();
                }}
                onClear={handleClearPromoCode}
              />
            )}

            <BrutalistButton
              type="submit"
              variant="primary"
              disabled={isSubmittingAuth || isValidatingPromo}
              className="w-full h-12 rounded-[14px] text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2"
            >
              <span>
                {isSubmittingAuth
                  ? tr("Conectando...", "Connecting...", "Conectando...")
                  : authTab === "forgot_password"
                  ? tr("Enviar enlace de recuperación", "Send recovery link", "Enviar link de recuperação")
                  : authTab === "register"
                  ? tr("Crear cuenta y entrar", "Create account & enter", "Criar conta e entrar")
                  : tr("Iniciar sesión", "Sign in", "Entrar")}
              </span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </BrutalistButton>

            {authTab === "forgot_password" && (
              <BrutalistButton
                type="button"
                variant="ghost"
                onClick={() => {
                  setAuthTab("login");
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className="w-full min-h-[44px] text-xs text-glass-secondary hover:text-glass-primary"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>{tr("Volver a iniciar sesión", "Back to sign in", "Voltar ao login")}</span>
              </BrutalistButton>
            )}
          </form>
        </div>
      </main>

      {/* Pie Legal */}
      <LegalCommunityFooter
        language={language}
        className="w-full max-w-md mx-auto pt-4 border-t border-glass-rim relative z-10"
      />
    </div>
  );
};
