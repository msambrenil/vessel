"use client";

import React, { useState } from "react";
import { useSettings, useAuth } from "@/context/VesselContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { pickLang } from "@/lib/i18n/translations";
import {
  Globe,
  Volume2,
  Shield,
  Trash2,
  Sparkles,
  LogOut,
  UserCheck,
  Zap,
  Sun,
  Moon,
  Monitor,
  Palette,
} from "lucide-react";
import { isLocalEnvironment } from "@/lib/storage/localStorageSync";
import { checkIsAdminAuthorized } from "@/lib/admin/adminService";
import {
  BrutalistButton,
  BrutalistSwitch,
  BrutalistInput,
} from "@/components/ui";
import { createVipInviteCode } from "@/lib/firebase/inviteService";

export const AppSettingsSection: React.FC = () => {
  const {
    appSettings,
    updateAppSettings,
    glassAppearance,
    resolvedGlassTheme,
    setGlassAppearance,
    language,
    setLanguage,
    t,
    cleanupUserSessionData,
  } = useSettings();
  const {
    logout,
    currentUserUid,
    authUser,
    isAuthenticated,
    openAuthModal,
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
        pickLang(
          language,
          `Link VIP (${res.code}) copiado al portapapeles`,
          `VIP Link (${res.code}) copied to clipboard`,
          `Link VIP (${res.code}) copiado para a área de transferência`
        )
      );
    } catch {
      showToast(res.shareUrl);
    }
  };

  const handleConfirmPurge = () => {
    audioEngine.playPulse();
    cleanupUserSessionData();
    setIsPurgeConfirmOpen(false);
    showToast(t.settings.purgedSuccess);
  };

  return (
    <div className="satin-surface-card rounded-2xl border-none p-4 space-y-6 shadow-card text-glass-primary">
      {toastMessage && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-electricViolet text-white font-bold text-xs px-4 py-2 rounded-full shadow-violet-soft animate-in fade-in zoom-in-95">
          {toastMessage}
        </div>
      )}

      {/* 0. PANEL ADMIN (Solo Admin / Local Dev) */}
      {(isLocalEnvironment() ||
        (authUser?.email && checkIsAdminAuthorized(authUser.email))) && (
        <div className="satin-surface-card rounded-2xl p-3.5 border-0 space-y-3 shadow-card-elevation text-glass-primary">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-electricViolet" />
              <span className="text-xs font-bold text-glass-primary uppercase tracking-wider font-sans">
                {pickLang(
                  language,
                  "Pases de Invitación VIP",
                  "VIP Invitation Passes",
                  "Convites VIP"
                )}
              </span>
            </div>
            <span className="text-[11px] font-sans px-2 py-0.5 rounded-full bg-electricViolet/20 text-electricViolet-glow border-0 shadow-sm font-bold">
              ADMIN
            </span>
          </div>

          <div className="space-y-2 pt-1 border-0">
            <label
              htmlFor="admin-custom-vip-code-input"
              className="text-[11px] text-glass-secondary leading-relaxed block"
            >
              {pickLang(
                language,
                "Generar y copiar link VIP (?vip=CODIGO) para invitar nuevos usuarios:",
                "Generate and copy VIP link (?vip=CODE) to invite new users:",
                "Gerar e copiar link VIP (?vip=CODIGO) para convidar novos usuários:"
              )}
            </label>
            <div className="flex gap-2 items-start">
              <div className="flex-1">
                <BrutalistInput
                  id="admin-custom-vip-code-input"
                  type="text"
                  value={customVipCode}
                  onChange={(e) =>
                    setCustomVipCode(e.target.value.toUpperCase())
                  }
                  placeholder="VESSEL-VIP-01"
                  className="!h-11 uppercase tracking-wider"
                />
              </div>
              <BrutalistButton
                variant="primary"
                size="default"
                disabled={isCreatingVip}
                onClick={handleCreateAndCopyVipLink}
                className="px-4 h-11 rounded-[14px] text-xs font-sans font-medium transition-all cursor-pointer shrink-0 border-0 shadow-violet-soft"
              >
                {isCreatingVip
                  ? "..."
                  : pickLang(
                      language,
                      "Crear y Copiar Link",
                      "Create & Copy Link",
                      "Criar e Copiar Link"
                    )}
              </BrutalistButton>
            </div>
          </div>
        </div>
      )}

      {/* 1. PREFERENCIAS GENERALES: APARIENCIA & IDIOMA */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--vessel-accent-ink)] font-sans">
          <Globe className="w-4 h-4" />
          <span>{t.settings.sectionGeneral}</span>
        </div>

        {/* Selector de Apariencia (Claro · Oscuro · Automático) */}
        <div className="satin-well-input rounded-2xl p-3.5 border-none space-y-2.5 shadow-sm text-glass-primary">
          <div className="flex justify-between items-center gap-2">
            <div className="flex items-center gap-1.5">
              <Palette
                className="w-3.5 h-3.5 text-[var(--vessel-accent-ink)]"
                aria-hidden="true"
              />
              <span className="text-xs font-bold text-glass-primary">
                {pickLang(language, "Apariencia", "Appearance", "Aparência")}
              </span>
            </div>
            <span className="text-[11px] text-glass-secondary">
              {glassAppearance === "system"
                ? pickLang(
                    language,
                    `Automático (${resolvedGlassTheme === "dark" ? "Oscuro" : "Claro"})`,
                    `Auto (${resolvedGlassTheme === "dark" ? "Dark" : "Light"})`,
                    `Automático (${resolvedGlassTheme === "dark" ? "Escuro" : "Claro"})`
                  )
                : glassAppearance === "light"
                ? pickLang(language, "Lino cálido", "Warm Linen", "Linho claro")
                : pickLang(
                    language,
                    "Terciopelo nocturno",
                    "Espresso Velvet",
                    "Veludo noturno"
                  )}
            </span>
          </div>

          <div
            role="radiogroup"
            aria-label={pickLang(
              language,
              "Selector de apariencia",
              "Appearance selector",
              "Seletor de aparência"
            )}
            className="grid grid-cols-3 gap-2 pt-0.5"
          >
            <BrutalistButton
              type="button"
              variant={glassAppearance === "light" ? "primary" : "secondary"}
              size="default"
              data-testid="settings-theme-light-btn"
              onClick={() => setGlassAppearance?.("light")}
              aria-pressed={glassAppearance === "light"}
              className="p-2.5 min-h-[44px] rounded-[14px] border-0 text-xs font-sans font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <Sun className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{pickLang(language, "Claro", "Light", "Claro")}</span>
            </BrutalistButton>

            <BrutalistButton
              type="button"
              variant={glassAppearance === "dark" ? "primary" : "secondary"}
              size="default"
              data-testid="settings-theme-dark-btn"
              onClick={() => setGlassAppearance?.("dark")}
              aria-pressed={glassAppearance === "dark"}
              className="p-2.5 min-h-[44px] rounded-[14px] border-0 text-xs font-sans font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <Moon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{pickLang(language, "Oscuro", "Dark", "Escuro")}</span>
            </BrutalistButton>

            <BrutalistButton
              type="button"
              variant={glassAppearance === "system" ? "primary" : "secondary"}
              size="default"
              data-testid="settings-theme-system-btn"
              onClick={() => setGlassAppearance?.("system")}
              aria-pressed={glassAppearance === "system"}
              className="p-2.5 min-h-[44px] rounded-[14px] border-0 text-xs font-sans font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <Monitor className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{pickLang(language, "Auto", "Auto", "Auto")}</span>
            </BrutalistButton>
          </div>
        </div>

        {/* Selector de Idioma (Español · Português BR · English) */}
        <div className="satin-well-input rounded-2xl p-3.5 border-none space-y-2 shadow-sm text-glass-primary">
          <div className="flex justify-between items-center gap-2 flex-wrap">
            <span className="text-xs font-bold text-glass-primary">
              {t.settings.languageLabel}
            </span>
            <span className="text-[11px] text-glass-secondary">
              {t.settings.languageDesc}
            </span>
          </div>

          <div
            role="radiogroup"
            aria-label={t.settings.languageLabel}
            className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1"
          >
            <BrutalistButton
              type="button"
              variant={language === "es" ? "primary" : "secondary"}
              size="default"
              data-testid="settings-lang-es-btn"
              onClick={() => {
                setLanguage("es");
                audioEngine.playPulse();
              }}
              aria-pressed={language === "es"}
              className="p-2.5 min-h-[44px] rounded-[14px] border-0 text-xs font-sans font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <span>Español</span>
            </BrutalistButton>

            <BrutalistButton
              type="button"
              variant={language === "pt" ? "primary" : "secondary"}
              size="default"
              data-testid="settings-lang-pt-btn"
              onClick={() => {
                setLanguage("pt");
                audioEngine.playPulse();
              }}
              aria-pressed={language === "pt"}
              className="p-2.5 min-h-[44px] rounded-[14px] border-0 text-xs font-sans font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <span>Português (BR)</span>
            </BrutalistButton>

            <BrutalistButton
              type="button"
              variant={language === "en" ? "primary" : "secondary"}
              size="default"
              data-testid="settings-lang-en-btn"
              onClick={() => {
                setLanguage("en");
                audioEngine.playPulse();
              }}
              aria-pressed={language === "en"}
              className="p-2.5 min-h-[44px] rounded-[14px] border-0 text-xs font-sans font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <span>English</span>
            </BrutalistButton>
          </div>
        </div>
      </div>

      {/* 2. EXPERIENCIA SENSORIAL */}
      <div className="space-y-3 pt-2 border-0">
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--vessel-accent-ink)] font-sans">
          <Volume2 className="w-4 h-4" />
          <span>{t.settings.sectionSensory}</span>
        </div>

        <div className="satin-well-input rounded-[20px] p-3.5 border-none space-y-3 shadow-sm text-glass-primary">
          <div className="flex items-center justify-between gap-3">
            <div>
              <span className="text-xs font-bold text-glass-primary">
                {t.settings.soundLabel}
              </span>
              <p className="text-[11px] text-glass-secondary">
                {t.settings.soundDesc}
              </p>
            </div>

            <BrutalistSwitch
              checked={appSettings.soundEnabled}
              onChange={(val) => updateAppSettings({ soundEnabled: val })}
              variant="violet"
              icon="bell"
              aria-label={pickLang(
                language,
                "Activar o desactivar sonidos de notificación",
                "Enable or disable notification sounds",
                "Ativar ou desativar sons de notificação"
              )}
            />
          </div>

          {appSettings.soundEnabled && (
            <div className="flex justify-end">
              <BrutalistButton
                type="button"
                variant="secondary"
                size="sm"
                data-testid="settings-preview-sound-btn"
                onClick={() => {
                  void audioEngine.unlockAudioOnUserGesture().then(() => {
                    audioEngine.playMessageReceived();
                  });
                }}
              >
                <Volume2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {pickLang(
                    language,
                    "Probar sonido",
                    "Preview sound",
                    "Testar som"
                  )}
                </span>
              </BrutalistButton>
            </div>
          )}

          <div className="flex items-center justify-between pt-2 border-0">
            <div>
              <span className="text-xs font-bold text-glass-primary">
                {t.settings.hapticLabel}
              </span>
              <p className="text-[11px] text-glass-secondary">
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
              aria-label={pickLang(
                language,
                "Activar o desactivar respuesta háptica vibratoria",
                "Enable or disable haptic vibration",
                "Ativar ou desativar vibração tátil"
              )}
            />
          </div>
        </div>
      </div>

      {/* 3. PRIVACIDAD & PURGA */}
      <div className="space-y-3 pt-2 border-0">
        <div className="flex items-center gap-2 text-xs font-semibold text-bloodNeon font-sans">
          <Shield className="w-4 h-4" />
          <span>{t.settings.sectionPrivacy}</span>
        </div>

        <div className="satin-well-input rounded-2xl p-3.5 border-none space-y-3 shadow-sm text-glass-primary">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div>
              <span className="text-xs font-bold text-bloodNeon">
                {t.settings.purgeTitle}
              </span>
              <p className="text-[11px] text-glass-secondary">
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
                  {t.common.cancel}
                </BrutalistButton>
                <BrutalistButton
                  variant="danger"
                  size="compact"
                  onClick={handleConfirmPurge}
                >
                  {pickLang(
                    language,
                    "Sí, Purgar",
                    "Yes, Purge",
                    "Sim, Limpar"
                  )}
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

      {/* 4. SESIÓN & CUENTA */}
      <div className="space-y-3 pt-2 border-0">
        <div className="flex items-center gap-2 text-xs font-semibold text-glass-secondary font-sans">
          <UserCheck className="w-4 h-4 text-[var(--vessel-accent-ink)]" />
          <span>{t.settings.sectionSession}</span>
        </div>

        <div className="satin-well-input rounded-2xl p-4 border-none space-y-3 shadow-sm text-glass-primary">
          <div className="flex items-center justify-between gap-2">
            <div className="space-y-0.5 min-w-0">
              <span className="text-xs font-bold text-glass-primary block truncate">
                {isAuthenticated
                  ? authUser?.email ||
                    pickLang(
                      language,
                      "Cuenta Permanente",
                      "Permanent Account",
                      "Conta Permanente"
                    )
                  : pickLang(
                      language,
                      "Cuenta Temporal (Invitado)",
                      "Temporary Account (Guest)",
                      "Conta Temporária (Convidado)"
                    )}
              </span>
              <span className="text-[11px] text-glass-secondary font-sans tabular-nums truncate block">
                {isAuthenticated
                  ? `UID: ${currentUserUid}`
                  : pickLang(
                      language,
                      "Modo Exploración Anónima",
                      "Anonymous Browsing Mode",
                      "Modo Navegação Anônima"
                    )}
              </span>
            </div>

            <span
              className={`text-[10px] font-sans font-semibold px-2.5 py-0.5 rounded-full border-0 shrink-0 ${
                isAuthenticated
                  ? "bg-emerald-500/15 text-[var(--vessel-sage-ink)]"
                  : "bg-electricViolet/12 text-[var(--vessel-accent-ink)]"
              }`}
            >
              {isAuthenticated
                ? pickLang(language, "Verificada", "Verified", "Verificada")
                : pickLang(language, "Temporal", "Temporary", "Temporária")}
            </span>
          </div>

          {!isAuthenticated ? (
            <div className="p-3 bg-electricViolet/10 border-0 rounded-2xl space-y-2.5 shadow-sm">
              <p className="text-xs text-glass-secondary leading-relaxed">
                {t.auth.guestWarning}
              </p>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <BrutalistButton
                  variant="primary"
                  onClick={() => openAuthModal("link")}
                >
                  <Zap className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>
                    {pickLang(
                      language,
                      "Vincular Cuenta",
                      "Link Account",
                      "Vincular Conta"
                    )}
                  </span>
                </BrutalistButton>
                <BrutalistButton
                  variant="secondary"
                  onClick={() => openAuthModal("login")}
                >
                  {t.auth.loginBtn}
                </BrutalistButton>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between pt-1 border-0">
              <span className="text-[11px] text-glass-secondary">
                {pickLang(language, "Proveedor:", "Provider:", "Provedor:")}{" "}
                <strong className="text-glass-primary uppercase">
                  {authUser?.providerData[0]?.providerId.split(".")[0] ||
                    "Email"}
                </strong>
              </span>
              <BrutalistButton
                variant="danger"
                size="sm"
                onClick={() => {
                  if (window.confirm(t.settings.logoutConfirmDesc)) {
                    logout();
                    showToast(
                      pickLang(
                        language,
                        "Sesión cerrada de forma segura",
                        "Logged out securely",
                        "Sessão encerrada com segurança"
                      )
                    );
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

      <div className="pt-2 text-center text-[11px] font-sans text-glass-muted">
        <span>{t.settings.systemStatus}</span>
      </div>
    </div>
  );
};
