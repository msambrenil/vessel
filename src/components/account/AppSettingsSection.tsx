"use client";

import React, { useState } from "react";
import {
  useSettings,
  useAuth,
} from "@/context/VesselContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import {
  Globe,
  Ruler,
  Cloud,
  RefreshCw,
  Volume2,
  Shield,
  Trash2,
  Sliders,
  Sparkles,
  Lock,
  LogOut,
  UserCheck,
  CheckCircle2,
  Zap,
} from "lucide-react";
import { isLocalEnvironment } from "@/lib/storage/localStorageSync";
import { checkIsAdminAuthorized } from "@/lib/admin/adminService";
import { BrutalistButton, BrutalistSwitch } from "@/components/ui";
import { createVipInviteCode } from "@/lib/firebase/inviteService";

export const AppSettingsSection: React.FC = () => {
  const {
    appSettings,
    updateAppSettings,
    language,
    setLanguage,
    unitSystem,
    setUnitSystem,
    t,
    isSyncingCloud,
    syncCloudNow,
    cleanupUserSessionData,
  } = useSettings();
  const {
    logout,
    currentUserUid,
    authUser,
    isAuthenticated,
    isAnonymous,
    openAuthModal,
    isCloudConnected,
  } = useAuth();

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isPurgeConfirmOpen, setIsPurgeConfirmOpen] = useState(false);
  const [customVipCode, setCustomVipCode] = useState("VESSEL-VIP-01");
  const [isCreatingVip, setIsCreatingVip] = useState(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleCreateAndCopyVipLink = async () => {
    setIsCreatingVip(true);
    audioEngine.playPulse();
    const res = await createVipInviteCode({
      code: customVipCode || "VESSEL-VIP",
      maxUses: 20,
      createdByUid: authUser?.uid || currentUserUid,
    });
    setIsCreatingVip(false);
    try {
      await navigator.clipboard.writeText(res.shareUrl);
      showToast(
        language === "es"
          ? `Link VIP (${res.code}) copiado al portapapeles`
          : `VIP Link (${res.code}) copied to clipboard`
      );
    } catch {
      showToast(res.shareUrl);
    }
  };

  const handleTestSound = () => {
    audioEngine.playVesselCrescendoAlert();
    showToast(
      language === "es"
        ? "Crescendo Háptico VESSEL (15ms ➔ 180ms + Sub-Bass 45-88Hz) emitido"
        : "VESSEL Crescendo Haptic & Sub-Bass emitted"
    );
  };

  const handleConfirmPurge = () => {
    audioEngine.playPulse();
    cleanupUserSessionData();
    setIsPurgeConfirmOpen(false);
    showToast(t.settings.purgedSuccess);
  };

  return (
    <div className="satin-surface-card rounded-2xl border-none p-4 space-y-6 shadow-card text-glass-primary">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-electricViolet text-white font-bold text-xs px-4 py-2 rounded-full shadow-violet-soft animate-in fade-in zoom-in-95">
          {toastMessage}
        </div>
      )}

      {/* 0. PANEL DE CONTROL ADMIN: CONMUTADOR DE MODO + PASES VIP + GPS 30M / FIESTA (Solo Admin / Local Dev) */}
      {(isLocalEnvironment() || (authUser?.email && checkIsAdminAuthorized(authUser.email))) && (
        <div className="satin-surface-card rounded-2xl p-3.5 border-0 space-y-3 shadow-card-elevation text-glass-primary">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-electricViolet" />
              <span className="text-xs font-bold text-glass-primary uppercase tracking-wider font-mono">
                {language === "es" ? "Pases de Invitación VIP" : "VIP Invitation Passes"}
              </span>
            </div>
            <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-electricViolet/20 text-electricViolet-glow border-0 shadow-sm font-bold">
              ADMIN
            </span>
          </div>

          {/* Generador de Códigos VIP */}
          <div className="space-y-2 pt-1 border-0">
          <label
            htmlFor="admin-custom-vip-code-input"
            className="text-[11px] text-glass-secondary leading-relaxed block"
          >
            {language === "es"
              ? "Generar y copiar link VIP (?vip=CODIGO) para invitar nuevos usuarios:"
              : "Generate and copy VIP link (?vip=CODE) to invite new users:"}
          </label>
          <div className="flex gap-2">
            <input
              id="admin-custom-vip-code-input"
              type="text"
              value={customVipCode}
              onChange={(e) => setCustomVipCode(e.target.value.toUpperCase())}
              placeholder="VESSEL-VIP-01"
              className="flex-1 h-11 min-h-[44px] px-3 rounded-[14px] satin-well-input border-0 text-base sm:text-xs font-mono uppercase tracking-wider text-glass-primary placeholder:text-glass-muted focus:ring-1 focus:ring-electricViolet focus:outline-none shadow-inner"
            />
            <BrutalistButton
              variant="primary"
              size="default"
              disabled={isCreatingVip}
              onClick={handleCreateAndCopyVipLink}
              className="px-4 h-11 rounded-[14px] text-xs font-sans font-medium transition-all cursor-pointer shrink-0 border-0 shadow-violet-soft"
            >
              {isCreatingVip
                ? "..."
                : language === "es"
                ? "Crear y Copiar Link"
                : "Create & Copy Link"}
            </BrutalistButton>
          </div>
        </div>
      </div>
      )}


      {/* 1. PREFERENCIAS GENERALES: IDIOMA & UNIDADES */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold text-electricViolet-glow uppercase tracking-wider">
          <Globe className="w-4 h-4" />
          <span>{t.settings.sectionGeneral}</span>
        </div>

        {/* Selector de Idioma */}
        <div className="satin-well-input rounded-2xl p-3.5 border-none space-y-2 shadow-sm text-glass-primary">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-glass-primary">
              {t.settings.languageLabel}
            </span>
            <span className="text-[10px] text-glass-secondary">
              {t.settings.languageDesc}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <BrutalistButton
              variant={language === "es" ? "primary" : "secondary"}
              size="default"
              onClick={() => {
                setLanguage("es");
                audioEngine.playPulse();
              }}
              aria-pressed={language === "es"}
              className="p-3 min-h-[44px] rounded-[14px] border-0 text-xs font-sans font-medium flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <span>🇦🇷</span>
              <span>Español (Rioplatense)</span>
            </BrutalistButton>

            <BrutalistButton
              variant={language === "en" ? "primary" : "secondary"}
              size="default"
              onClick={() => {
                setLanguage("en");
                audioEngine.playPulse();
              }}
              aria-pressed={language === "en"}
              className="p-3 min-h-[44px] rounded-[14px] border-0 text-xs font-sans font-medium flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <span>🇬🇧</span>
              <span>English</span>
            </BrutalistButton>
          </div>
        </div>

        {/* Selector de Sistema de Unidad */}
        <div className="satin-well-input rounded-[20px] p-3.5 border-none space-y-2 shadow-sm text-glass-primary">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-1.5">
              <Ruler className="w-3.5 h-3.5 text-glass-secondary" />
              <span className="text-xs font-bold text-glass-primary">
                {t.settings.unitSystemLabel}
              </span>
            </div>
            <span className="text-[10px] text-glass-secondary">
              {t.settings.unitSystemDesc}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <BrutalistButton
              variant={unitSystem === "metric" ? "primary" : "secondary"}
              size="default"
              onClick={() => {
                setUnitSystem("metric");
                audioEngine.playPulse();
              }}
              aria-pressed={unitSystem === "metric"}
              className="p-2.5 min-h-[44px] rounded-[14px] border-0 text-xs font-sans font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <span>📏 {t.settings.metricOption}</span>
            </BrutalistButton>

            <BrutalistButton
              variant={unitSystem === "imperial" ? "primary" : "secondary"}
              size="default"
              onClick={() => {
                setUnitSystem("imperial");
                audioEngine.playPulse();
              }}
              aria-pressed={unitSystem === "imperial"}
              className="p-2.5 min-h-[44px] rounded-[14px] border-0 text-xs font-sans font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <span>📐 {t.settings.imperialOption}</span>
            </BrutalistButton>
          </div>
        </div>
      </div>

      {/* 2. ALMACENAMIENTO & SINCRONIZACIÓN */}
      <div className="space-y-3 pt-2 border-0">
        <div className="flex items-center gap-2 text-xs font-bold text-electricViolet-glow uppercase tracking-wider font-mono">
          <Cloud className="w-4 h-4" />
          <span>{t.settings.sectionStorage}</span>
        </div>

        {/* Módulo Unificado de Sincronización en la Nube y Respaldo Automático */}
        <div className="satin-well-input rounded-2xl p-3.5 border-none space-y-3.5 shadow-sm text-glass-primary">
          {/* Sincronización en la Nube */}
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-bold text-glass-primary flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-emerald-400" />
                <span>{t.settings.cloudSyncLabel}</span>
                <span className={`text-[9px] font-mono px-2 py-0.5 rounded-full font-bold border-0 ${isCloudConnected ? "bg-emerald-500/20 text-emerald-400" : "bg-purple-950/40 text-purple-300"}`}>
                  {isCloudConnected
                    ? (language === "es" ? "NUBE CONECTADA" : "CLOUD ONLINE")
                    : (language === "es" ? "MEMORIA LOCAL" : "LOCAL CACHE")}
                </span>
              </div>
              <p className="text-[10px] text-glass-secondary mt-0.5">
                {t.settings.cloudSyncDesc}
              </p>
              {currentUserUid && currentUserUid !== "local-user" && (
                <p className="text-[9px] text-glass-muted font-mono mt-0.5 truncate">
                  UID: {currentUserUid}
                </p>
              )}
            </div>

            <BrutalistSwitch
              checked={appSettings.cloudSyncEnabled}
              onChange={(val) =>
                updateAppSettings({
                  cloudSyncEnabled: val,
                })
              }
              variant="emerald"
              aria-label="Activar o desactivar sincronización en la nube"
            />
          </div>

          <div className="flex items-center justify-between pt-0.5 border-0 text-[10px]">
            <span className="text-glass-secondary">
              {t.settings.lastSyncLabel}{" "}
              <strong className="text-glass-primary">
                {appSettings.lastCloudSyncAt || t.settings.neverSynced}
              </strong>
            </span>

            <BrutalistButton
              variant="secondary"
              size="sm"
              disabled={isSyncingCloud}
              onClick={syncCloudNow}
              className="px-3 py-2 min-h-[40px] rounded-[14px] flex items-center gap-1.5 font-medium transition-all disabled:opacity-50 cursor-pointer border-0 shadow-sm text-xs font-sans"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isSyncingCloud ? "animate-spin text-electricViolet-glow" : ""}`}
              />
              <span>{isSyncingCloud ? t.settings.syncing : t.settings.syncNowBtn}</span>
            </BrutalistButton>
          </div>

          {/* Separador Sutil */}
          <div className="h-px w-full bg-glass-rim/40 my-1" />

          {/* Copia de Seguridad Automática */}
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-glass-primary">
                {t.settings.autoBackupLabel}
              </span>
              <p className="text-[10px] text-glass-secondary">
                {t.settings.autoBackupDesc}
              </p>
            </div>

            <BrutalistSwitch
              checked={appSettings.autoBackupEnabled}
              onChange={(val) =>
                updateAppSettings({
                  autoBackupEnabled: val,
                })
              }
              variant="violet"
              aria-label="Activar o desactivar backup automático"
            />
          </div>
        </div>
      </div>

      {/* 3. EXPERIENCIA SENSORIAL */}
      <div className="space-y-3 pt-2 border-0">
        <div className="flex items-center gap-2 text-xs font-bold text-electricViolet-glow uppercase tracking-wider font-mono">
          <Volume2 className="w-4 h-4" />
          <span>{t.settings.sectionSensory}</span>
        </div>

        <div className="satin-well-input rounded-[20px] p-3.5 border-none space-y-3 shadow-sm text-glass-primary">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-glass-primary">
                {t.settings.soundLabel}
              </span>
              <p className="text-[10px] text-glass-secondary">
                {t.settings.soundDesc}
              </p>
            </div>

            <BrutalistSwitch
              checked={appSettings.soundEnabled}
              onChange={(val) =>
                updateAppSettings({ soundEnabled: val })
              }
              variant="violet"
              icon="bell"
              aria-label="Activar o desactivar sonido analógico"
            />
          </div>

          {/* Toggle Háptico Táctil */}
          <div className="flex items-center justify-between pt-2 border-0">
            <div>
              <span className="text-xs font-bold text-glass-primary">
                {t.settings.hapticLabel}
              </span>
              <p className="text-[10px] text-glass-secondary">
                {t.settings.hapticDesc}
              </p>
            </div>

            <BrutalistSwitch
              checked={appSettings.hapticFeedbackEnabled}
              onChange={(val) => {
                updateAppSettings({ hapticFeedbackEnabled: val });
                if (val) {
                  audioEngine.triggerTacticalPulse();
                }
              }}
              variant="violet"
              aria-label="Activar o desactivar respuesta háptica vibratoria"
            />
          </div>

          <div className="flex items-center justify-between pt-2 border-0">
            <BrutalistButton
              variant="secondary"
              size="default"
              onClick={handleTestSound}
              className="py-2 px-3 min-h-[44px] text-xs font-sans font-medium text-electricViolet-glow hover:text-white bg-electricViolet/15 hover:bg-electricViolet/25 rounded-[14px] border-0 flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t.settings.testToneBtn}</span>
            </BrutalistButton>
          </div>
        </div>
      </div>

      {/* 4. PRIVACIDAD & PURGA */}
      <div className="space-y-3 pt-2 border-0">
        <div className="flex items-center gap-2 text-xs font-bold text-bloodNeon uppercase tracking-wider font-mono">
          <Shield className="w-4 h-4" />
          <span>{t.settings.sectionPrivacy}</span>
        </div>

        <div className="satin-well-input rounded-2xl p-3.5 border-none space-y-3 shadow-sm text-glass-primary">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-glass-primary">
                {t.settings.strictAntiTriangulationLabel}
              </span>
              <p className="text-[10px] text-glass-secondary">
                {t.settings.strictAntiTriangulationDesc}
              </p>
            </div>

            <BrutalistSwitch
              checked={appSettings.antiTriangulationStrict}
              onChange={(val) =>
                updateAppSettings({
                  antiTriangulationStrict: val,
                })
              }
              variant="emerald"
              icon="lock"
              aria-label="Activar o desactivar anti-triangulación estricta"
            />
          </div>

          <div className="pt-2 border-0 flex items-center justify-between gap-3">
            <div>
              <span className="text-xs font-bold text-bloodNeon">
                {t.settings.purgeTitle}
              </span>
              <p className="text-[10px] text-glass-secondary">
                {t.settings.purgeDesc}
              </p>
            </div>

            {isPurgeConfirmOpen ? (
              <div className="flex items-center gap-2 flex-shrink-0">
                <BrutalistButton
                  variant="ghost"
                  size="compact"
                  onClick={() => setIsPurgeConfirmOpen(false)}
                >
                  Cancelar
                </BrutalistButton>
                <BrutalistButton
                  variant="danger"
                  size="compact"
                  onClick={handleConfirmPurge}
                >
                  Sí, Purgar
                </BrutalistButton>
              </div>
            ) : (
              <BrutalistButton
                variant="danger"
                size="sm"
                onClick={() => setIsPurgeConfirmOpen(true)}
                className="flex-shrink-0 !bg-bloodNeon/15 !border-0 !text-bloodNeon hover:!bg-bloodNeon hover:!text-white shadow-sm"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{t.settings.purgeBtn}</span>
              </BrutalistButton>
            )}
          </div>
        </div>
      </div>

      {/* 5. SESIÓN & CUENTA DE LA APP */}
      <div className="space-y-3 pt-2 border-0">
        <div className="flex items-center gap-2 text-xs font-bold text-glass-secondary uppercase tracking-wider font-mono">
          <UserCheck className="w-4 h-4 text-electricViolet-glow" />
          <span>{t.settings.sectionSession}</span>
        </div>

        {/* Información del Estado de Cuenta */}
        <div className="satin-well-input rounded-2xl p-4 border-none space-y-3 shadow-sm text-glass-primary">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-xs font-bold text-glass-primary block">
                {isAuthenticated ? (authUser?.email || "Cuenta Permanente") : "Cuenta Temporal (Invitado)"}
              </span>
              <span className="text-[10px] text-glass-secondary font-mono">
                {isAuthenticated ? `UID: ${currentUserUid}` : "Modo Exploración Anónima"}
              </span>
            </div>

            <span
              className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-full border-0 shadow-sm ${
                isAuthenticated
                  ? "bg-emerald-500/20 text-emerald-400"
                  : "bg-purple-950/40 text-purple-300"
              }`}
            >
              {isAuthenticated ? "VERIFICADA" : "TEMPORAL"}
            </span>
          </div>

          {/* Banner y Botón de Vinculación si no está autenticado */}
          {!isAuthenticated ? (
            <div className="p-3 bg-purple-950/20 border-0 rounded-2xl space-y-2.5 shadow-sm">
              <p className="text-xs text-glass-secondary leading-relaxed">
                {t.auth.guestWarning}
              </p>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <BrutalistButton
                  variant="primary"
                  onClick={() => openAuthModal("link")}
                >
                  <Zap className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Vincular Cuenta</span>
                </BrutalistButton>
                <BrutalistButton
                  variant="secondary"
                  onClick={() => openAuthModal("login")}
                >
                  Iniciar Sesión
                </BrutalistButton>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between pt-1 border-0">
              <span className="text-[10px] text-glass-secondary">
                Proveedor: <strong className="text-glass-primary uppercase font-mono">{authUser?.providerData[0]?.providerId.split(".")[0] || "Email"}</strong>
              </span>
              <BrutalistButton
                variant="danger"
                size="sm"
                onClick={() => {
                  if (window.confirm(t.settings.logoutConfirmDesc)) {
                    logout();
                    showToast(language === "es" ? "Sesión cerrada de forma segura" : "Logged out securely");
                  }
                }}
              >
                <LogOut className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>{t.settings.logoutBtn}</span>
              </BrutalistButton>
            </div>
          )}
        </div>
      </div>

      {/* Kernel & Version info */}
      <div className="pt-2 text-center text-[10px] font-mono text-neutral-500">
        <span>{t.settings.systemStatus}</span>
      </div>
    </div>
  );
};
