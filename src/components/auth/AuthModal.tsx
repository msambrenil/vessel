"use client";

import React, { useState, useEffect } from "react";
import { useAuth, useSettings, useRadarMatrix } from "@/context/VesselContext";
import { VesselLogo } from "@/components/brand/VesselLogo";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { RoleType } from "@/types/vessel";
import {
  checkCodenameAvailability,
  claimCodename,
} from "@/lib/firebase/identityDeduplicationService";
import {
  X,
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  ShieldCheck,
  Zap,
  ChevronRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Smartphone,
  Sparkles,
  Edit3,
  Check,
  RotateCcw,
  Sliders,
  LogOut,
  UserCheck,
} from "lucide-react";
import { BrutalistButton, BrutalistSelect, BrutalistInput, BrutalistModal } from "@/components/ui";

interface AuthModalProps {
  onClose: () => void;
  initialMode?: "login" | "register" | "forgot_password" | "link" | "session";
  embedded?: boolean;
}

const ROLE_OPTIONS: { id: RoleType; label: string }[] = [
  { id: "Top", label: "Activo" },
  { id: "Bottom", label: "Pasivo" },
  { id: "Versatile", label: "Versátil" },
  { id: "Vers Top", label: "Versátil Activo" },
  { id: "Vers Bottom", label: "Versátil Pasivo" },
  { id: "Side", label: "Side (Sin penetración)" },
  { id: "Dominant", label: "Dominante" },
  { id: "Submissive", label: "Sumiso" },
  { id: "Oral Focus", label: "Enfoque Oral / Morbo Oral" },
];

export const AuthModal: React.FC<AuthModalProps> = ({
  onClose,
  initialMode = "login",
  embedded = false,
}) => {
  const {
    loginWithGoogle,
    loginWithEmail,
    registerWithEmail,
    resetPassword,
    linkAccountWithGoogle,
    linkAccountWithEmail,
    isAuthenticated,
    isAnonymous,
    authUser,
    logout,
    myProfile,
    updateMyProfile,
    currentUserUid,
    openAuthModal,
  } = useAuth();
  const { t, language } = useSettings();
  const { filters, setFilters } = useRadarMatrix();

  const [mode, setMode] = useState<"login" | "register" | "forgot_password" | "link" | "session">(
    isAuthenticated
      ? "session"
      : isAnonymous && initialMode === "link"
      ? "link"
      : initialMode === "session"
      ? "login"
      : initialMode
  );

  const [email, setEmail] = useState(authUser?.email || myProfile?.email || "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [codename, setCodename] = useState(() => {
    const initialCode = myProfile?.codename || "";
    return initialCode === "VESSEL_USER" ? "" : initialCode;
  });
  const [phone, setPhone] = useState(myProfile?.phone || "");
  const [selectedRole, setSelectedRole] = useState<RoleType>(myProfile?.role || "Versatile");
  const [seekingRoles, setSeekingRoles] = useState<RoleType[]>(
    () => myProfile?.seekingRoles || filters?.roles || []
  );
  const [codenameStatus, setCodenameStatus] = useState<{
    isChecking: boolean;
    isAvailable?: boolean;
    message?: string;
  }>({ isChecking: false });

  // Si el usuario ya está autenticado (ej. tras login con Google OAuth), pasar automáticamente a la vista de Configurar Mi Perfil / Mi Sesión y pre-cargar sus datos
  useEffect(() => {
    if (isAuthenticated) {
      setMode("session");
      if (authUser?.email && !email) {
        setEmail(authUser.email);
      }
      if (myProfile?.codename && myProfile.codename !== "VESSEL_USER" && !codename) {
        setCodename(myProfile.codename);
      } else if (!codename && authUser?.displayName) {
        setCodename(authUser.displayName.split(" ")[0].toUpperCase());
      }
      if (myProfile?.role) {
        setSelectedRole(myProfile.role);
      }
      if (myProfile?.phone && !phone) {
        setPhone(myProfile.phone);
      }
      if (myProfile?.seekingRoles && myProfile.seekingRoles.length > 0 && seekingRoles.length === 0) {
        setSeekingRoles(myProfile.seekingRoles);
      }
    }
  }, [isAuthenticated, authUser, myProfile]);

  const toggleSeekingRole = (roleId: RoleType) => {
    audioEngine.playPulse();
    setSeekingRoles((prev) =>
      prev.includes(roleId) ? prev.filter((r) => r !== roleId) : [...prev, roleId]
    );
  };

  // Validación reactiva de disponibilidad de codename (tanto en Registro como en Configurar Mi Perfil)
  useEffect(() => {
    if ((mode !== "register" && mode !== "session") || !codename.trim() || codename.trim().length < 3) {
      setCodenameStatus({ isChecking: false });
      return;
    }

    const timer = setTimeout(async () => {
      setCodenameStatus({ isChecking: true });
      const res = await checkCodenameAvailability(
        codename,
        currentUserUid && currentUserUid !== "unauthenticated" && currentUserUid !== "local-user"
          ? currentUserUid
          : undefined
      );
      setCodenameStatus({
        isChecking: false,
        isAvailable: res.isAvailable,
        message: res.message,
      });
    }, 300);

    return () => clearTimeout(timer);
  }, [codename, mode, currentUserUid]);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const clearMessages = () => {
    setErrorMessage(null);
    setSuccessMessage(null);
  };

  const handleSaveAuthenticatedProfile = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    clearMessages();

    const cleanCode = codename.trim().toUpperCase();
    if (!cleanCode || cleanCode.length < 3) {
      setErrorMessage("Por favor ingresá un nombre de usuario (alias) de al menos 3 caracteres.");
      audioEngine.playSubBass(35, 0.4);
      return;
    }

    setIsLoading(true);
    audioEngine.playPulse();

    try {
      const uidForCheck =
        currentUserUid && currentUserUid !== "unauthenticated" && currentUserUid !== "local-user"
          ? currentUserUid
          : authUser?.uid;

      const availability = await checkCodenameAvailability(cleanCode, uidForCheck);
      if (!availability.isAvailable) {
        setErrorMessage(availability.message || "Ese nombre de usuario ya está en uso por otra persona.");
        audioEngine.playSubBass(35, 0.4);
        setIsLoading(false);
        return;
      }

      if (uidForCheck) {
        await claimCodename(cleanCode, uidForCheck);
      }

      updateMyProfile({
        codename: cleanCode,
        role: selectedRole,
        phone: phone.trim(),
        email: (email || authUser?.email || "").trim(),
        avatarUrl: authUser?.photoURL || myProfile.avatarUrl || "",
        seekingRoles,
        isProfileSetupComplete: true,
      });

      setFilters((prev) => ({
        ...prev,
        roles: seekingRoles,
      }));

      audioEngine.playVaultUnlock();
      setSuccessMessage("¡Perfil configurado! Ya estás visible en la Matrix.");
      setTimeout(() => {
        onClose();
      }, 450);
    } catch {
      setErrorMessage("Error al guardar tu perfil. Intentá nuevamente.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    clearMessages();
    setIsLoading(true);
    audioEngine.playPulse();

    try {
      const result =
        mode === "link"
          ? await linkAccountWithGoogle()
          : await loginWithGoogle();

      if (result.success) {
        audioEngine.playVaultUnlock();
        if (result.user?.email) {
          setEmail(result.user.email);
        }
        if (!codename && result.user?.displayName) {
          setCodename(result.user.displayName.split(" ")[0].toUpperCase());
        }
        setMode("session");
        setSuccessMessage(
          "¡Conectado con Google! Confirmá tu alias, tu posición corporal y qué buscás para entrar a la Matrix."
        );
      } else if (result.error) {
        setErrorMessage(result.error);
        audioEngine.playSubBass(35, 0.4);
      }
    } catch {
      setErrorMessage("Error de conexión durante el login.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();

    // Si el usuario ya está autenticado (ej. Google OAuth), guardar directamente sus datos de perfil sin intentar crear otra cuenta de Auth
    if (isAuthenticated) {
      await handleSaveAuthenticatedProfile();
      return;
    }

    if (!email || (!password && mode !== "forgot_password")) {
      setErrorMessage("Por favor completá los campos obligatorios.");
      return;
    }

    setIsLoading(true);
    audioEngine.playPulse();

    try {
      if (mode === "login") {
        const result = await loginWithEmail(email, password);
        if (result.success) {
          audioEngine.playVaultUnlock();
          setSuccessMessage("¡Bienvenido a VESSEL!");
          setTimeout(() => onClose(), 600);
        } else if (result.error) {
          setErrorMessage(result.error);
          audioEngine.playSubBass(35, 0.4);
        }
      } else if (mode === "register") {
        if (!codename.trim()) {
          setErrorMessage("Por favor ingresá tu alias o codename.");
          setIsLoading(false);
          return;
        }

        const availability = await checkCodenameAvailability(codename);
        if (!availability.isAvailable) {
          setErrorMessage(availability.message || "El nombre de usuario ya está registrado en VESSEL.");
          audioEngine.playSubBass(35, 0.4);
          setIsLoading(false);
          return;
        }

        const result = await registerWithEmail(
          email,
          password,
          codename,
          selectedRole,
          phone.trim() || undefined
        );

        if (result.success) {
          updateMyProfile({
            codename: codename.trim().toUpperCase(),
            role: selectedRole,
            phone: phone.trim(),
            email: email.trim(),
            avatarUrl: myProfile.avatarUrl || "",
            seekingRoles,
            isProfileSetupComplete: true,
          });
          setFilters((prev) => ({
            ...prev,
            roles: seekingRoles,
          }));
          audioEngine.playVaultUnlock();
          setSuccessMessage("¡Cuenta creada y asegurada con éxito!");
          setTimeout(() => onClose(), 600);
        } else if (result.error) {
          setErrorMessage(result.error);
          audioEngine.playSubBass(35, 0.4);
        }
      } else if (mode === "forgot_password") {
        const result = await resetPassword(email);
        if (result.success) {
          setSuccessMessage(t.auth.resetSentMsg);
          audioEngine.playSignalSent();
        } else if (result.error) {
          setErrorMessage(result.error);
        }
      } else if (mode === "link") {
        const result = await linkAccountWithEmail(email, password);
        if (result.success) {
          audioEngine.playVaultUnlock();
          setSuccessMessage(t.auth.linkSuccess);
          setTimeout(() => onClose(), 600);
        } else if (result.error) {
          setErrorMessage(result.error);
          audioEngine.playSubBass(35, 0.4);
        }
      }
    } catch {
      setErrorMessage("Error de conexión. Reintentá.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    clearMessages();
    setIsLoading(true);
    audioEngine.playPulse();
    try {
      await logout();
      audioEngine.playStateSwitch("dormant");
      setMode("login");
      setSuccessMessage(
        language === "es"
          ? "Sesión cerrada correctamente."
          : "Signed out successfully."
      );
    } catch {
      setErrorMessage(
        language === "es"
          ? "Error al cerrar sesión. Reintentá."
          : "Error signing out. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <BrutalistModal
      isOpen={true}
      onClose={onClose}
      embedded={embedded}
      maxWidth="md"
      className="bg-obsidian-deep border-electricViolet/30"
      contentClassName="p-0 flex flex-col"
      scrollable={false}
      closeButtonAriaLabel="Cerrar ventana de autenticación"
      icon={<VesselLogo size={20} showWordmark={false} />}
      title={
        <div className="flex items-center gap-2">
          <span>
            {isAuthenticated || mode === "session"
              ? "MI PERFIL OPERATIVO"
              : mode === "link"
              ? t.auth.linkAccountTitle
              : t.auth.loginTitle}
          </span>
          <span
            className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-bold border ${
              isAuthenticated || mode === "session"
                ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                : "bg-electricViolet/15 text-electricViolet-glow border-electricViolet/30"
            }`}
          >
            {isAuthenticated || mode === "session"
              ? (language === "es" ? "GOOGLE OAUTH ACTIVO" : "ACTIVE SESSION")
              : (language === "es" ? "ACCESO VESSEL" : "AUTH CORE")}
          </span>
        </div>
      }
      subtitle={
        isAuthenticated || mode === "session"
          ? "Datos principales de tu cuenta y qué buscás en la Matrix"
          : t.auth.loginSub
      }
    >

        {/* Selector de Pestañas: SOLO visible cuando el usuario NO está autenticado (evita confusión de "Crear Cuenta" ya logueado) */}
        {!isAuthenticated && mode !== "forgot_password" && (
          <div className="p-1.5 bg-obsidian-surface border-0 grid grid-cols-2 gap-1.5 text-xs font-bold shrink-0 shadow-sm rounded-[14px]">
            <BrutalistButton
              type="button"
              variant="surface"
              onClick={() => {
                setMode("login");
                clearMessages();
                audioEngine.playPulse();
              }}
              aria-selected={mode === "login"}
              className={`py-2.5 min-h-[44px] text-center rounded-[12px] transition-all ${
                mode === "login"
                  ? "bg-electricViolet text-white shadow-violet-soft font-bold"
                  : "satin-surface-card text-glass-muted hover:text-glass-primary"
              }`}
            >
              {t.auth.tabLogin}
            </BrutalistButton>

            <BrutalistButton
              type="button"
              variant="surface"
              onClick={() => {
                setMode(isAnonymous ? "link" : "register");
                clearMessages();
                audioEngine.playPulse();
              }}
              aria-selected={mode === "register" || mode === "link"}
              className={`py-2.5 min-h-[44px] text-center rounded-[12px] transition-all ${
                mode === "register" || mode === "link"
                  ? "bg-electricViolet text-white shadow-violet-soft font-bold"
                  : "satin-surface-card text-glass-muted hover:text-glass-primary"
              }`}
            >
              {isAnonymous ? t.auth.tabLink : t.auth.tabRegister}
            </BrutalistButton>
          </div>
        )}

        {/* Cuerpo del Formulario */}
        <div className="p-5 space-y-4 overflow-y-auto flex-1 min-h-0 text-xs">
          {/* Alertas de Error / Éxito */}
          {errorMessage && (
            <div className="p-3.5 bg-bloodNeon/12 ring-1 ring-bloodNeon/35 rounded-2xl flex items-start gap-2.5 text-red-300 animate-in shake">
              <AlertCircle className="w-4 h-4 text-bloodNeon flex-shrink-0 mt-0.5" />
              <div className="text-[11px] leading-relaxed">{errorMessage}</div>
            </div>
          )}

          {successMessage && (
            <div className="p-3.5 bg-emerald-500/14 ring-1 ring-emerald-500/35 rounded-2xl flex items-start gap-2.5 text-emerald-300 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
              <div className="text-[11px] leading-relaxed font-bold">{successMessage}</div>
            </div>
          )}

          {isAuthenticated || mode === "session" ? (
            /* ================================================================
               VISTA UNIFICADA CUANDO YA INICIASTE CON GOOGLE OAUTH / SESIÓN:
               DATOS PRINCIPALES + QUÉ POSICIÓN CORPORAL BUSCO PARA ENCUENTROS
               ================================================================ */
            <form onSubmit={handleSaveAuthenticatedProfile} className="space-y-4 animate-in fade-in">
              {/* Banner de Cuenta Google Conectada */}
              <div className="p-3 rounded-2xl bg-emerald-500/12 ring-1 ring-emerald-500/25 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {authUser?.photoURL || myProfile?.avatarUrl ? (
                    <img
                      src={authUser?.photoURL || myProfile.avatarUrl}
                      alt={codename || "Avatar"}
                      className="w-10 h-10 rounded-xl object-cover border border-emerald-400/50 flex-shrink-0"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300 font-mono font-black text-sm flex-shrink-0">
                      {(codename?.[0] || email?.[0] || "V").toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      <span className="text-[10px] font-mono font-bold uppercase text-emerald-300">
                        Cuenta Verificada con Google
                      </span>
                    </div>
                    <p className="text-[11px] text-glass-primary font-mono truncate">
                      {authUser?.email || email}
                    </p>
                  </div>
                </div>

                <BrutalistButton
                  type="button"
                  variant="crimson"
                  size="xs"
                  disabled={isLoading}
                  onClick={handleLogout}
                  className="rounded-[10px] text-[10px] font-bold flex-shrink-0"
                >
                  Salir
                </BrutalistButton>
              </div>

              {/* 1. NOMBRE DE USUARIO / ALIAS EN VESSEL */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="auth-codename-input" className="text-[10px] font-semibold text-neutral-200 block">
                    1. Nombre de usuario o alias en VESSEL <span className="text-electricViolet-glow">*</span>
                  </label>
                  {codename.trim().length >= 3 && (
                    <span className="text-[9px] font-mono font-bold flex items-center gap-1">
                      {codenameStatus.isChecking ? (
                        <span className="text-neutral-400 animate-pulse">Comprobando...</span>
                      ) : codenameStatus.isAvailable ? (
                        <span className="text-emerald-400">✓ DISPONIBLE</span>
                      ) : codenameStatus.isAvailable === false ? (
                        <span className="text-bloodNeon">✕ NO DISPONIBLE</span>
                      ) : null}
                    </span>
                  )}
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-500">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    id="auth-codename-input"
                    type="text"
                    required
                    aria-invalid={codenameStatus.isAvailable === false}
                    value={codename}
                    onChange={(e) => setCodename(e.target.value)}
                    placeholder="Ej: OJITOS"
                    autoComplete="nickname"
                    className={`w-full min-h-[44px] satin-well-input border-0 rounded-[14px] text-glass-primary text-base lg:text-xs pl-9 pr-3.5 py-2.5 focus:outline-none focus:ring-1 transition-colors font-mono font-bold uppercase ${
                      codenameStatus.isAvailable === false
                        ? "ring-1 ring-bloodNeon"
                        : "focus:ring-electricViolet"
                    }`}
                  />
                </div>
              </div>

              {/* 2. MI POSICIÓN CORPORAL */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-semibold text-neutral-200 block">
                  2. Mi posición corporal <span className="text-electricViolet-glow">*</span>
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {ROLE_OPTIONS.map((opt) => {
                    const active = selectedRole === opt.id;
                    return (
                      <BrutalistButton
                        key={opt.id}
                        type="button"
                        variant="surface"
                        size="xs"
                        onClick={() => {
                          audioEngine.playPulse();
                          setSelectedRole(opt.id);
                        }}
                        className={`py-2.5 px-2 min-h-[42px] rounded-[12px] text-[10px] font-semibold transition-all border-0 ${
                          active
                            ? "bg-electricViolet text-white shadow-violet-soft font-bold"
                            : "bg-obsidian-surface text-neutral-300 hover:bg-obsidian-card"
                        }`}
                      >
                        {opt.label.split(" (")[0]}
                      </BrutalistButton>
                    );
                  })}
                </div>
              </div>

              {/* 3. ¿QUÉ POSICIÓN CORPORAL BUSCO PARA ENCUENTROS? */}
              <div className="space-y-1.5 p-3 rounded-[16px] bg-electricViolet/10 border-0 shadow-sm">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-semibold text-electricViolet-glow block">
                    3. ¿Qué posición corporal buscás para encuentros?
                  </label>
                  <BrutalistButton
                    type="button"
                    variant="surface"
                    size="xs"
                    onClick={() => {
                      audioEngine.playPulse();
                      setSeekingRoles([]);
                    }}
                    className={`text-[9px] px-2 py-0.5 rounded-[8px] border-0 transition-all ${
                      seekingRoles.length === 0
                        ? "bg-emerald-500/25 text-emerald-300 font-bold"
                        : "bg-obsidian-card text-neutral-400 hover:text-white"
                    }`}
                  >
                    {seekingRoles.length === 0 ? "✓ Abierto a todos" : "Ver todos"}
                  </BrutalistButton>
                </div>
                <p className="text-[10px] text-neutral-400">
                  Podés elegir una o varias posiciones para filtrar tu Matrix automáticamente:
                </p>
                <div className="grid grid-cols-3 gap-1.5 pt-1">
                  {ROLE_OPTIONS.map((opt) => {
                    const isSelected = seekingRoles.includes(opt.id);
                    return (
                      <BrutalistButton
                        key={`seek-${opt.id}`}
                        type="button"
                        variant="surface"
                        size="xs"
                        onClick={() => toggleSeekingRole(opt.id)}
                        className={`py-2 px-2 min-h-[40px] rounded-[12px] text-[10px] font-semibold transition-all border-0 flex items-center justify-center gap-1 ${
                          isSelected
                            ? "bg-emerald-500/25 text-emerald-200 shadow-mint-glow font-bold"
                            : "satin-surface-card text-glass-muted hover:text-glass-primary"
                        }`}
                      >
                        {isSelected && <span>✓</span>}
                        <span>{opt.label.split(" (")[0]}</span>
                      </BrutalistButton>
                    );
                  })}
                </div>
              </div>

              {/* 4. TELÉFONO CELULAR & 5. CORREO ELECTRÓNICO */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-bold text-neutral-300 uppercase tracking-wider block font-sans">
                      4. Teléfono Celular
                    </label>
                    <span className="text-[8px] text-mintNeon font-mono font-bold">1 Persona = 1 Cuenta</span>
                  </div>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-500">
                      <Smartphone className="w-3.5 h-3.5" />
                    </div>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="5493584851171"
                      autoComplete="tel"
                      inputMode="tel"
                      className="w-full min-h-[44px] satin-well-input border-0 rounded-xl text-glass-primary text-base lg:text-xs pl-8 pr-3 py-2 focus:outline-none focus:ring-1 focus:ring-electricViolet font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-neutral-300 uppercase tracking-wider block font-sans">
                    5. Correo Electrónico
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-500">
                      <Mail className="w-3.5 h-3.5" />
                    </div>
                    <input
                      type="email"
                      value={email || authUser?.email || ""}
                      onChange={(e) => setEmail(e.target.value)}
                      readOnly={Boolean(authUser?.email)}
                      autoComplete="email"
                      inputMode="email"
                      className="w-full min-h-[44px] bg-obsidian-surface border-0 rounded-xl text-neutral-300 text-base lg:text-xs pl-8 pr-3 py-2 font-mono shadow-inner"
                    />
                  </div>
                </div>
              </div>

              {/* BOTÓN PRINCIPAL: GUARDAR DATOS Y ENTRAR A LA MATRIX */}
              <BrutalistButton
                type="submit"
                variant="primary"
                size="lg"
                disabled={isLoading}
                isLoading={isLoading}
                className="w-full"
              >
                <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />
                <span>GUARDAR MI PERFIL Y ENTRAR A LA MATRIX</span>
              </BrutalistButton>
            </form>
          ) : (
            <>
              {/* Banner de Sesión Activa mientras se visualiza login/registro */}
              {isAuthenticated &&
                (!authUser?.email?.endsWith("@vessel.dev") &&
                  myProfile?.codename &&
                  myProfile.codename.toUpperCase() !== "VESSEL_USER") && (
                <div className="p-3 bg-electricViolet/12 ring-1 ring-electricViolet/25 rounded-2xl flex items-center justify-between gap-2 text-[11px] animate-in fade-in">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 flex-shrink-0 animate-pulse" />
                    <div className="truncate">
                      <span className="text-glass-muted">{t.auth.activeSessionNotice || "Sesión iniciada como"}: </span>
                      <strong className="text-glass-primary font-mono">{myProfile?.codename || authUser?.email}</strong>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <BrutalistButton
                      type="button"
                      variant="glass"
                      size="xs"
                      onClick={() => {
                        setMode("session");
                        clearMessages();
                        audioEngine.playPulse();
                      }}
                      className="rounded-[10px] font-mono text-[10px] font-bold"
                    >
                      {t.auth.tabSession || "Mi Sesión"}
                    </BrutalistButton>
                    <BrutalistButton
                      type="button"
                      variant="crimson"
                      size="xs"
                      disabled={isLoading}
                      onClick={handleLogout}
                      className="rounded-[10px] text-[10px] font-bold"
                    >
                      Cerrar
                    </BrutalistButton>
                  </div>
                </div>
              )}

              {/* Aviso Anti-Sybil / Prevención de Multi-Cuentas */}
              <div className="p-3 bg-obsidian-surface border-0 rounded-[16px] flex items-center gap-2.5 text-[10px] text-neutral-300 shadow-sm">
                <ShieldCheck className="w-4 h-4 text-mintNeon flex-shrink-0 stroke-[2.5]" />
                <span>{t.auth.antiSybilNotice}</span>
              </div>

          {/* Botón Google 1-Click */}
          {mode !== "forgot_password" && (
            <div className="space-y-2">
              <BrutalistButton
                type="button"
                variant="glass"
                disabled={isLoading}
                onClick={handleGoogleAuth}
                className="w-full py-3 px-4 min-h-[48px] rounded-[16px] flex items-center justify-between text-glass-primary transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-[12px] bg-white text-black flex items-center justify-center font-extrabold text-sm shadow-sm">
                    G
                  </div>
                  <div className="text-left font-semibold text-xs">
                    {mode === "link" ? "Vincular con Google" : t.auth.googleBtn}
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-neutral-500 group-hover:text-electricViolet-glow transition-colors" />
              </BrutalistButton>

              <div className="flex items-center gap-3 py-1">
                <div className="h-[1px] bg-white/10 flex-1"></div>
                <span className="text-[9px] uppercase tracking-wider text-neutral-500 font-mono font-semibold">
                  O CON CORREO
                </span>
                <div className="h-[1px] bg-white/10 flex-1"></div>
              </div>
            </div>
          )}

          {/* Formulario Principal */}
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {/* Campo Codename (Solo en Registro) */}
            {mode === "register" && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-bold text-neutral-300 uppercase tracking-wider block">
                    {t.auth.codenameLabel} <span className="text-electricViolet-glow">*</span>
                  </label>
                  {codename.trim().length >= 3 && (
                    <span className="text-[9px] font-mono font-bold flex items-center gap-1">
                      {codenameStatus.isChecking ? (
                        <span className="text-neutral-400 animate-pulse">Comprobando...</span>
                      ) : codenameStatus.isAvailable ? (
                        <span className="text-emerald-400">✓ DISPONIBLE</span>
                      ) : codenameStatus.isAvailable === false ? (
                        <span className="text-bloodNeon">✕ NO DISPONIBLE</span>
                      ) : null}
                    </span>
                  )}
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-500">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    value={codename}
                    onChange={(e) => setCodename(e.target.value)}
                    placeholder={t.auth.codenamePlaceholder}
                    autoComplete="nickname"
                    className={`w-full min-h-[44px] satin-well-input border-0 rounded-xl text-glass-primary text-base lg:text-xs pl-9 pr-3.5 py-2.5 focus:outline-none focus:ring-1 transition-colors font-mono uppercase ${
                      codenameStatus.isAvailable === false
                        ? "ring-1 ring-bloodNeon focus:ring-bloodNeon"
                        : codenameStatus.isAvailable === true
                        ? "ring-1 ring-emerald-500/60 focus:ring-emerald-400"
                        : "focus:ring-electricViolet"
                    }`}
                  />
                </div>
                {codenameStatus.isAvailable === false && codenameStatus.message && (
                  <p className="text-[9.5px] text-bloodNeon font-mono font-medium">
                    {codenameStatus.message}
                  </p>
                )}
              </div>
            )}

            {/* Selector de Rol Corporal y Qué Posición Busco (Solo en Registro) */}
            {mode === "register" && (
              <>
                <BrutalistSelect
                  label={t.auth.roleLabel}
                  value={selectedRole}
                  onChange={(val) => setSelectedRole(val as RoleType)}
                  options={ROLE_OPTIONS.map((opt) => ({
                    value: opt.id,
                    label: opt.label,
                  }))}
                />

                <div className="space-y-1.5 p-3 rounded-[16px] bg-electricViolet/10 border-0 shadow-sm">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-semibold text-electricViolet-glow block">
                      ¿Qué posición corporal buscás para encuentros?
                    </label>
                    <BrutalistButton
                      type="button"
                      variant="surface"
                      size="xs"
                      onClick={() => {
                        audioEngine.playPulse();
                        setSeekingRoles([]);
                      }}
                      className={`text-[9px] px-2 py-0.5 rounded-[8px] border-0 transition-all ${
                        seekingRoles.length === 0
                          ? "bg-emerald-500/25 text-emerald-300 font-bold"
                          : "bg-obsidian-card text-neutral-400 hover:text-white"
                      }`}
                    >
                      {seekingRoles.length === 0 ? "✓ Abierto a todos" : "Ver todos"}
                    </BrutalistButton>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 pt-1">
                    {ROLE_OPTIONS.map((opt) => {
                      const isSelected = seekingRoles.includes(opt.id);
                      return (
                        <BrutalistButton
                          key={`reg-seek-${opt.id}`}
                          type="button"
                          variant="surface"
                          size="xs"
                          onClick={() => toggleSeekingRole(opt.id)}
                          className={`py-2 px-2 min-h-[38px] rounded-[12px] text-[10px] font-semibold transition-all border-0 flex items-center justify-center gap-1 ${
                            isSelected
                              ? "bg-emerald-500/25 text-emerald-200 shadow-mint-glow font-bold"
                              : "satin-surface-card text-glass-muted hover:text-glass-primary"
                          }`}
                        >
                          {isSelected && <span>✓</span>}
                          <span>{opt.label.split(" (")[0]}</span>
                        </BrutalistButton>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            {/* Campo Teléfono de Validación Única Anti-Sybil (Opcional en Registro) */}
            {mode === "register" && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-semibold text-neutral-300 block">
                    Teléfono celular (anti-cuentas falsas)
                  </label>
                  <span className="text-[9px] text-mintNeon font-mono font-bold">1 Persona = 1 Cuenta</span>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-500">
                    <Smartphone className="w-4 h-4" />
                  </div>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+54 9 11 ..."
                    autoComplete="tel"
                    inputMode="tel"
                    className="w-full min-h-[44px] satin-well-input border-0 rounded-[14px] text-glass-primary text-base lg:text-xs pl-9 pr-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-electricViolet transition-colors font-mono"
                  />
                </div>
              </div>
            )}

            {/* Campo Email */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-semibold text-neutral-300 block">
                {t.auth.emailLabel} <span className="text-electricViolet-glow">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-500">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.auth.emailPlaceholder}
                  autoComplete="email"
                  inputMode="email"
                  className="w-full min-h-[44px] satin-well-input border-0 rounded-[14px] text-glass-primary text-base lg:text-xs pl-9 pr-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-electricViolet transition-colors font-mono"
                />
              </div>
            </div>

            {/* Campo Contraseña (Oculto en Recuperar) */}
            {mode !== "forgot_password" && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-semibold text-neutral-300 block">
                    {t.auth.passwordLabel} <span className="text-electricViolet-glow">*</span>
                  </label>
                  {mode === "login" && (
                    <BrutalistButton
                      type="button"
                      variant="ghost"
                      size="xs"
                      onClick={() => {
                        setMode("forgot_password");
                        clearMessages();
                      }}
                      className="text-[10px] text-electricViolet-glow hover:underline"
                    >
                      {t.auth.forgotBtn}
                    </BrutalistButton>
                  )}
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-500">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t.auth.passwordPlaceholder}
                    autoComplete={mode === "login" ? "current-password" : "new-password"}
                    className="w-full min-h-[44px] satin-well-input border-0 rounded-[14px] text-glass-primary text-base lg:text-xs pl-9 pr-12 py-2.5 focus:outline-none focus:ring-1 focus:ring-electricViolet transition-colors font-mono"
                  />
                  <BrutalistButton
                    type="button"
                    variant="ghost"
                    size="compact-icon"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Ocultar contraseña" : "Ver contraseña"}
                    className="absolute inset-y-0 right-1 my-auto text-glass-muted hover:text-glass-primary"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </BrutalistButton>
                </div>
              </div>
            )}

            {/* Botón de Acción Principal */}
            <BrutalistButton
              type="submit"
              variant="primary"
              size="lg"
              disabled={isLoading}
              isLoading={isLoading}
              className="w-full mt-2 rounded-[14px]"
            >
              {mode === "login" ? (
                <span>{t.auth.loginBtn}</span>
              ) : mode === "register" ? (
                <span>{t.auth.registerBtn}</span>
              ) : mode === "link" ? (
                <span>Vincular con Correo</span>
              ) : (
                <span>{t.auth.sendResetBtn}</span>
              )}
            </BrutalistButton>
          </form>

          {/* Volver al Login si está en Forgot Password */}
          {mode === "forgot_password" && (
            <BrutalistButton
              variant="ghost"
              onClick={() => {
                setMode("login");
                clearMessages();
              }}
              className="w-full mt-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Volver a entrar</span>
            </BrutalistButton>
          )}
            </>
          )}
        </div>
    </BrutalistModal>
  );
};
