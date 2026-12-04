"use client";

import React, { useState, useEffect } from "react";
import Link from "@/lib/navigation/router";
import { useSettings, useAuth } from "@/context/VesselContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { BrutalistButton, Input } from "@/components/ui";
import { ShieldAlert, Lock, KeyRound, ArrowRight, ArrowLeft, ShieldCheck } from "lucide-react";
import { checkIsAdminAuthorized, verifyAdminPasscodeSecurely } from "@/lib/admin/adminService";

interface AdminAuthGuardProps {
  children: React.ReactNode;
}

export const AdminAuthGuard: React.FC<AdminAuthGuardProps> = ({ children }) => {
  const { language } = useSettings();
  const { authUser, isAuthenticated, openAuthModal } = useAuth();
  const isEs = language === "es";

  const [passcodeInput, setPasscodeInput] = useState<string>("");
  const [passcodeError, setPasscodeError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [isSessionAuthorized, setIsSessionAuthorized] = useState<boolean>(false);
  const [isMounted, setIsMounted] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    const checkServerSession = async () => {
      try {
        const res = await fetch("/api/admin/session", {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
        });
        if (res.ok) {
          const data = (await res.json().catch(() => null)) as { authorized?: boolean } | null;
          if (active && data?.authorized) {
            setIsSessionAuthorized(true);
          }
        }
      } catch {
        // Sin sesión de servidor válida: mantener bloqueo
      } finally {
        if (active) setIsMounted(true);
      }
    };
    void checkServerSession();
    return () => {
      active = false;
    };
  }, []);

  // Prevenir discrepancia de hidratación SSR
  if (!isMounted) {
    return (
      <div className="min-h-[100dvh] w-full bg-glass-canvas text-glass-primary flex items-center justify-center p-6">
        <div className="w-12 h-12 border-2 border-electricViolet border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Verificar si el usuario autenticado tiene un email verificado de administrador oficial
  const isEmailAuthorized = Boolean(
    authUser?.email &&
      authUser.emailVerified !== false &&
      checkIsAdminAuthorized(authUser.email)
  );

  if (isEmailAuthorized || isSessionAuthorized) {
    return <>{children}</>;
  }

  const handleValidatePasscode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isVerifying) return;
    setPasscodeError(null);
    setIsVerifying(true);
    audioEngine.triggerTacticalPulse();

    try {
      const isMatch = await verifyAdminPasscodeSecurely(passcodeInput);
      if (isMatch) {
        audioEngine.playVaultUnlock();
        setIsSessionAuthorized(true);
      } else {
        audioEngine.playError();
        setPasscodeError(
          isEs
            ? "Clave inválida. El intento quedó registrado en auditoría."
            : "Invalid master code. Attempt logged to audit."
        );
      }
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="min-h-[100dvh] w-full bg-glass-canvas text-glass-primary flex flex-col justify-between p-4 sm:p-8 relative selection:bg-electricViolet selection:text-white">
      <div className="relative z-10 flex items-center justify-between border-b border-glass-rim pb-4">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-bloodNeon" aria-hidden="true" />
          <span className="font-sans text-xs uppercase tracking-wider text-glass-primary font-bold">
            VESSEL · Consola operativa
          </span>
        </div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-sans font-medium text-glass-muted hover:text-glass-primary transition-colors min-h-[44px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{isEs ? "Volver al Radar" : "Back to Radar"}</span>
        </Link>
      </div>

      {/* Panel central de bloqueo */}
      <main className="relative z-10 max-w-lg w-full mx-auto my-auto py-12">
        <div className="liquid-glass-sheet ring-1 ring-inset ring-bloodNeon/35 p-6 sm:p-8 rounded-2xl shadow-card-elevation">
          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-glass-rim">
            <div className="p-3 bg-bloodNeon/15 ring-1 ring-inset ring-bloodNeon/35 rounded-xl">
              <Lock className="w-6 h-6 text-bloodNeon" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-sans font-bold text-glass-primary">
                {isEs ? "Acceso restringido" : "Restricted Access"}
              </h1>
              <p className="text-xs font-sans text-glass-muted">
                {isEs ? "Administración y moderación de plataforma" : "Platform operations and moderation"}
              </p>
            </div>
          </div>

          {!isAuthenticated ? (
            <div className="space-y-4">
              <p className="text-sm text-glass-secondary font-sans leading-relaxed m3e-text-pretty">
                {isEs
                  ? "Esta sección gestiona métricas en vivo, moderación de perfiles y seguridad. Para continuar, iniciá sesión con una cuenta autorizada."
                  : "This section manages live metrics, profile moderation, and platform safety. Sign in with an authorized account to continue."}
              </p>

              <BrutalistButton
                variant="primary"
                onClick={() => openAuthModal("login")}
                className="w-full"
              >
                <Lock className="w-4 h-4" />
                <span>{isEs ? "Iniciar sesión de operador" : "Sign in as operator"}</span>
                <ArrowRight className="w-4 h-4" />
              </BrutalistButton>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-3.5 satin-well-input rounded-xl text-xs font-sans space-y-1">
                <div className="text-glass-muted text-[11px] font-medium">
                  {isEs ? "Cuenta conectada" : "Signed-in account"}
                </div>
                <div className="text-glass-primary font-semibold truncate">{authUser?.email || authUser?.uid}</div>
                <div className="text-bloodNeon text-xs font-medium flex items-center gap-1.5 pt-1">
                  <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                  <span>{isEs ? "Sin permisos de equipo asignados" : "No staff permissions assigned"}</span>
                </div>
              </div>

              <p className="text-xs text-glass-muted font-sans m3e-text-pretty">
                {isEs
                  ? "Si contás con autorización administrativa, ingresá la clave de acceso:"
                  : "If you have administrative authorization, enter the operator passcode:"}
              </p>

              <form onSubmit={handleValidatePasscode} className="space-y-3">
                <Input
                  type="password"
                  name="admin-passcode"
                  autoComplete="current-password"
                  required
                  label={isEs ? "Clave de operador" : "Operator passcode"}
                  leftIcon={<KeyRound className="w-4 h-4" />}
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  placeholder="••••••••••••"
                  error={passcodeError || undefined}
                />

                <BrutalistButton
                  type="submit"
                  variant="primary"
                  disabled={!passcodeInput.trim() || isVerifying}
                  isLoading={isVerifying}
                  className="w-full"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{isEs ? "Desbloquear consola" : "Unlock console"}</span>
                </BrutalistButton>
              </form>
            </div>
          )}
        </div>
      </main>

      <footer className="relative z-10 flex items-center justify-between text-xs font-sans text-glass-muted border-t border-glass-rim pt-4">
        <span>{isEs ? "Sesión verificada en servidor" : "Server-verified session"}</span>
        <span>VESSEL Ops</span>
      </footer>
    </div>
  );
};
