"use client";

import React, { useMemo, useState } from "react";
import {
  useSettings,
  useAuth,
  useRadarMatrix,
} from "@/context/VesselContext";
import { useChatOptional } from "@/context/domains/ChatContext";
import { useSignalOptional } from "@/context/domains/SignalContext";
import { useRouter } from "@/lib/navigation/router";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { pickLang } from "@/lib/i18n/localize";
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
  Ban,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  Crown,
} from "lucide-react";
import { isLocalEnvironment } from "@/lib/storage/localStorageSync";
import { checkIsAdminAuthorized } from "@/lib/admin/adminService";
import {
  BrutalistButton,
  BrutalistSwitch,
  BrutalistInput,
  StealthCard,
  TacticalAvatar,
  TacticalBadge,
} from "@/components/ui";
import { LegalCommunityFooter } from "@/components/legal/LegalCommunityFooter";
import { createVipInviteCode } from "@/lib/firebase/inviteService";

export const AppSettingsSection: React.FC = () => {
  const settings = useSettings();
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
  } = settings;
  const isUnlimited = Boolean(
    settings?.isUnlimited ?? settings?.weekendPass?.isActive
  );
  const {
    incognitoMode,
    silentReadMode,
    toggleIncognitoMode,
    toggleSilentReadMode,
    canClaimWeeklyFlash,
    weeklyFlashDaysRemaining,
  } = settings;
  const signalCtx = useSignalOptional();
  const {
    logout,
    deleteAccount,
    currentUserUid,
    authUser,
    isAuthenticated,
    openAuthModal,
  } = useAuth();
  const chat = useChatOptional();
  const radar = useRadarMatrix();
  const router = useRouter();

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isPurgeConfirmOpen, setIsPurgeConfirmOpen] = useState(false);
  const [isBlockedExpanded, setIsBlockedExpanded] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [deletePassword, setDeletePassword] = useState("");
  const [needsPasswordReauth, setNeedsPasswordReauth] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [customVipCode, setCustomVipCode] = useState("VESSEL-VIP-01");
  const [isCreatingVip, setIsCreatingVip] = useState(false);

  const blockedEntries = useMemo(() => {
    const boundariesMap = chat?.boundaries ?? {};
    return Object.entries(boundariesMap).filter(
      ([, bound]) => bound.protocol === "hard_boundary"
    );
  }, [chat?.boundaries]);

  const hasPasswordProvider = Boolean(
    authUser?.providerData?.some((p) => p.providerId === "password")
  );
  const deleteKeyword = pickLang(language, "BORRAR", "DELETE", "EXCLUIR");
  const isDeleteKeywordValid =
    deleteConfirmText.trim().toUpperCase() === deleteKeyword;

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

  const handleUnblockUser = (profileId: string, displayName: string) => {
    chat?.removeBoundaryProtocol?.(profileId);
    audioEngine.playPulse();
    showToast(
      pickLang(
        language,
        `${displayName} desbloqueado`,
        `${displayName} unblocked`,
        `${displayName} desbloqueado`
      )
    );
  };

  const handleConfirmDeleteAccount = async () => {
    if (!isDeleteKeywordValid || !deleteAccount) return;
    setDeleteError(null);
    setIsDeletingAccount(true);
    try {
      const res = await deleteAccount(deletePassword || undefined);
      if (!res.success) {
        if (res.requiresRecentLogin && res.provider === "password") {
          setNeedsPasswordReauth(true);
        }
        setDeleteError(
          res.error ||
            pickLang(
              language,
              "No pudimos borrar la cuenta. Reintentá.",
              "Could not delete account. Please try again.",
              "Não foi possível excluir a conta. Tente novamente."
            )
        );
        return;
      }

      setIsDeleteOpen(false);
      setDeleteConfirmText("");
      setDeletePassword("");
      showToast(
        pickLang(
          language,
          "Tu cuenta fue eliminada definitivamente",
          "Your account has been permanently deleted",
          "Sua conta foi excluída permanentemente"
        )
      );
      safeStartViewTransition(() => {
        router.push("/");
      });
    } finally {
      setIsDeletingAccount(false);
    }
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

      {/* 0b. MI PLAN Y SUSCRIPCIÓN (VESSEL UNLIMITED) */}
      <section
        data-testid="settings-subscription-section"
        aria-label={pickLang(
          language,
          "Mi plan y suscripción",
          "My plan & subscription",
          "Meu plano e assinatura"
        )}
        className="satin-surface-card rounded-2xl p-3.5 border-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-card-elevation text-glass-primary"
      >
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              isUnlimited
                ? "bg-mintNeon/18 text-[var(--vessel-sage-ink)]"
                : "bg-champagneGold/18 text-[var(--vessel-amber-ink)]"
            }`}
          >
            <Crown className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0 space-y-0.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-glass-primary font-sans">
                {pickLang(
                  language,
                  "Mi Plan y Suscripción",
                  "My Plan & Subscription",
                  "Meu Plano e Assinatura"
                )}
              </span>
              <TacticalBadge
                variant={isUnlimited ? "emerald" : "amber"}
                size="xs"
              >
                {isUnlimited
                  ? "Vessel Unlimited"
                  : pickLang(language, "Gratuito", "Free", "Gratuito")}
              </TacticalBadge>
            </div>
            <p className="text-[11px] font-sans text-glass-secondary leading-relaxed">
              {isUnlimited
                ? pickLang(
                    language,
                    "Membresía ilimitada activa. Revisá tus beneficios o pases disponibles.",
                    "Unlimited membership active. Review your perks or available passes.",
                    "Assinatura ilimitada ativa. Veja seus benefícios ou passes."
                  )
                : pickLang(
                    language,
                    "Pasate a Vessel Unlimited o activá pases cortos de 24h/72h y Destello 30 min.",
                    "Upgrade to Vessel Unlimited or grab flexible 24h/72h passes & 30m Boost.",
                    "Assine o Vessel Unlimited ou ative passes curtos de 24h/72h e Destaque."
                  )}
            </p>
          </div>
        </div>

        <BrutalistButton
          type="button"
          variant={isUnlimited ? "glass" : "amber"}
          size="compact"
          data-testid="settings-upgrade-btn"
          onClick={() => {
            audioEngine.playPulse();
            safeStartViewTransition(() => {
              router.push("/upgrade");
            });
          }}
          className="shrink-0 min-h-[40px] px-3.5 rounded-full text-xs font-sans font-bold"
        >
          <Crown className="w-3.5 h-3.5" aria-hidden="true" />
          <span>
            {isUnlimited
              ? pickLang(language, "Gestionar plan", "Manage plan", "Gerenciar plano")
              : pickLang(language, "Ver planes y pases", "View plans & passes", "Ver planos")}
          </span>
        </BrutalistButton>
      </section>

      {/* 0c. PRIVACIDAD & VENTAJAS UNLIMITED */}
      <StealthCard
        tone="card"
        padding="sm"
        radius="lg"
        elevated={false}
        testId="settings-unlimited-perks-section"
        className="space-y-3 text-glass-primary"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-sans font-bold text-glass-primary flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[var(--vessel-accent-ink)]" aria-hidden="true" />
            <span>
              {pickLang(
                language,
                "Privacidad & Ventajas Unlimited",
                "Privacy & Unlimited Perks",
                "Privacidade & Vantagens Unlimited"
              )}
            </span>
          </span>
          <TacticalBadge variant={isUnlimited ? "emerald" : "amber"} size="xs">
            {isUnlimited ? "Pro Activo" : "Unlimited"}
          </TacticalBadge>
        </div>

        {/* Toggle Modo Incógnito Pro */}
        <div className="flex items-center justify-between gap-3 py-1">
          <div className="min-w-0">
            <p className="text-xs font-sans font-semibold text-glass-primary">
              {pickLang(language, "Modo Incógnito Pro", "Incognito Pro Mode", "Modo Incógnito Pro")}
            </p>
            <p className="text-[11px] font-sans text-glass-muted leading-snug">
              {pickLang(
                language,
                "Navegá sin aparecer en Quién te vio ni en el radar hasta que vos contactes.",
                "Browse without leaving profile views or appearing on the radar until you reach out.",
                "Navegue sem aparecer em Visitas ou no radar."
              )}
            </p>
          </div>
          <BrutalistSwitch
            checked={Boolean(incognitoMode)}
            onChange={() => {
              toggleIncognitoMode();
            }}
            variant="violet"
            aria-label={pickLang(language, "Modo Incógnito Pro", "Incognito Pro Mode", "Modo Incógnito Pro")}
          />
        </div>

        {/* Toggle Leer sin marcar visto */}
        <div className="flex items-center justify-between gap-3 py-1 border-t border-glass-rim/25 pt-2.5">
          <div className="min-w-0">
            <p className="text-xs font-sans font-semibold text-glass-primary">
              {pickLang(language, "Leer sin marcar visto", "Silent read mode", "Ler sem marcar visto")}
            </p>
            <p className="text-[11px] font-sans text-glass-muted leading-snug">
              {pickLang(
                language,
                "Abrí hilos sin disparar el doble tilde de lectura al otro contacto.",
                "Open threads without sending read receipts to the other user.",
                "Abra conversas sem enviar confirmação de leitura."
              )}
            </p>
          </div>
          <BrutalistSwitch
            checked={Boolean(silentReadMode)}
            onChange={() => {
              toggleSilentReadMode();
            }}
            variant="violet"
            aria-label={pickLang(language, "Leer sin marcar visto", "Silent read mode", "Ler sem marcar visto")}
          />
        </div>

        {/* Destello semanal incluido */}
        <div className="flex items-center justify-between gap-3 border-t border-glass-rim/25 pt-2.5">
          <div className="min-w-0">
            <p className="text-xs font-sans font-semibold text-glass-primary">
              {pickLang(
                language,
                "Destello semanal incluido (30 min)",
                "Weekly included Signal Flash (30m)",
                "Destaque semanal incluído (30m)"
              )}
            </p>
            <p className="text-[11px] font-sans text-glass-muted leading-snug">
              {pickLang(
                language,
                "1 boost gratuito cada 7 días para subir arriba de todo en la matriz.",
                "1 free 30m boost every 7 days included with Unlimited.",
                "1 boost gratuito a cada 7 dias incluído no Unlimited."
              )}
            </p>
          </div>
          {isUnlimited ? (
            canClaimWeeklyFlash ? (
              <BrutalistButton
                type="button"
                variant="primary"
                size="compact"
                onClick={() => {
                  signalCtx?.claimWeeklyFreeFlash();
                }}
                data-testid="claim-weekly-flash-btn"
                className="shrink-0"
              >
                <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{pickLang(language, "Activar gratis", "Activate free", "Ativar grátis")}</span>
              </BrutalistButton>
            ) : (
              <TacticalBadge variant="neutral" size="xs" className="shrink-0 tabular-nums">
                {pickLang(
                  language,
                  `Disponible en ${weeklyFlashDaysRemaining}d`,
                  `Ready in ${weeklyFlashDaysRemaining}d`,
                  `Em ${weeklyFlashDaysRemaining}d`
                )}
              </TacticalBadge>
            )
          ) : (
            <BrutalistButton
              type="button"
              variant="amber"
              size="compact"
              onClick={() => {
                safeStartViewTransition(() => {
                  router.push("/upgrade");
                });
              }}
              className="shrink-0"
            >
              <span>{pickLang(language, "Incluido en Pro", "Pro Perk", "No Unlimited")}</span>
            </BrutalistButton>
          )}
        </div>
      </StealthCard>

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

        {/* Usuarios bloqueados */}
        <div
          data-testid="settings-blocked-users-card"
          className="satin-well-input rounded-2xl p-3.5 border-none space-y-3 shadow-sm text-glass-primary"
        >
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="space-y-0.5 min-w-0">
              <div className="flex items-center gap-2">
                <Ban className="w-3.5 h-3.5 text-bloodNeon shrink-0" aria-hidden="true" />
                <span className="text-xs font-bold text-glass-primary">
                  {pickLang(
                    language,
                    "Usuarios bloqueados",
                    "Blocked users",
                    "Usuários bloqueados"
                  )}
                </span>
                <TacticalBadge
                  variant={blockedEntries.length > 0 ? "blood" : "neutral"}
                  size="xs"
                >
                  {blockedEntries.length}
                </TacticalBadge>
              </div>
              <p className="text-[11px] text-glass-secondary">
                {pickLang(
                  language,
                  "Revisá perfiles bloqueados o desbloquealos cuando quieras.",
                  "Review blocked profiles or unblock them anytime.",
                  "Veja perfis bloqueados ou desbloqueie quando quiser."
                )}
              </p>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              <BrutalistButton
                type="button"
                variant="secondary"
                size="sm"
                data-testid="settings-blocked-toggle-btn"
                onClick={() => setIsBlockedExpanded((v) => !v)}
                className="min-h-[40px]"
              >
                <span>
                  {isBlockedExpanded
                    ? pickLang(language, "Ocultar", "Hide", "Ocultar")
                    : pickLang(language, "Ver lista", "View list", "Ver lista")}
                </span>
                {isBlockedExpanded ? (
                  <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </BrutalistButton>
              <BrutalistButton
                type="button"
                variant="ghost"
                size="compact"
                onClick={() => {
                  safeStartViewTransition(() => {
                    router.push("/account/security?section=boundaries");
                  });
                }}
                className="min-h-[40px] text-xs"
              >
                {pickLang(language, "Límites", "Boundaries", "Limites")}
              </BrutalistButton>
            </div>
          </div>

          {isBlockedExpanded && (
            <div className="space-y-2 pt-1">
              {blockedEntries.length > 0 ? (
                blockedEntries.map(([pId]) => {
                  const target = (radar.profiles ?? []).find((p) => p.id === pId);
                  const displayName = target?.codename || pId;
                  return (
                    <div
                      key={pId}
                      data-testid={`settings-blocked-row-${pId}`}
                      className="flex items-center justify-between gap-2 rounded-xl bg-obsidian-surface/60 p-2.5"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <TacticalAvatar
                          src={target?.avatarUrl}
                          alt={displayName}
                          codename={displayName}
                          size="xs"
                          borderVariant="neutral"
                        />
                        <span className="text-xs font-sans font-bold text-glass-primary truncate">
                          {displayName}
                        </span>
                      </div>

                      <BrutalistButton
                        type="button"
                        variant="secondary"
                        size="compact"
                        data-testid={`settings-unblock-btn-${pId}`}
                        onClick={() => handleUnblockUser(pId, displayName)}
                        className="min-h-[40px] px-3 shrink-0"
                      >
                        <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>
                          {pickLang(
                            language,
                            "Desbloquear",
                            "Unblock",
                            "Desbloquear"
                          )}
                        </span>
                      </BrutalistButton>
                    </div>
                  );
                })
              ) : (
                <p className="text-xs text-glass-secondary py-1">
                  {pickLang(
                    language,
                    "No tenés usuarios bloqueados en este momento.",
                    "You have no blocked users right now.",
                    "Você não tem usuários bloqueados no momento."
                  )}
                </p>
              )}
            </div>
          )}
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

          {/* Borrar mi cuenta (irreversible) */}
          <div
            data-testid="settings-delete-account-section"
            className="pt-3 border-t border-glass-rim/30 space-y-3"
          >
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="space-y-0.5">
                <span className="text-xs font-bold text-bloodNeon block">
                  {pickLang(
                    language,
                    "Borrar mi cuenta",
                    "Delete my account",
                    "Excluir minha conta"
                  )}
                </span>
                <p className="text-[11px] text-glass-secondary">
                  {pickLang(
                    language,
                    "Eliminá definitivamente tu perfil, fotos, mensajes y datos guardados.",
                    "Permanently delete your profile, photos, messages and stored data.",
                    "Exclua definitivamente seu perfil, fotos, mensagens e dados salvos."
                  )}
                </p>
              </div>

              {!isDeleteOpen && (
                <BrutalistButton
                  type="button"
                  variant="danger"
                  size="sm"
                  data-testid="settings-delete-account-btn"
                  onClick={() => {
                    setIsDeleteOpen(true);
                    setDeleteError(null);
                  }}
                  className="flex-shrink-0 !bg-bloodNeon/15 !border-0 !text-bloodNeon hover:!bg-bloodNeon hover:!text-white"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {pickLang(
                      language,
                      "Borrar mi cuenta",
                      "Delete my account",
                      "Excluir minha conta"
                    )}
                  </span>
                </BrutalistButton>
              )}
            </div>

            {isDeleteOpen && (
              <div
                data-testid="delete-account-confirm-panel"
                className="rounded-2xl bg-bloodNeon/10 p-3.5 space-y-3"
              >
                <div className="flex items-start gap-2 text-xs text-glass-primary leading-relaxed">
                  <AlertTriangle
                    className="w-4 h-4 text-bloodNeon shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <p>
                    {pickLang(
                      language,
                      `Esta acción es definitiva: borra tu perfil, álbumes, límites, agenda, grupos y usuario de acceso. Escribí "${deleteKeyword}" para confirmar.`,
                      `This action is permanent: it removes your profile, albums, boundaries, diary, groups and auth account. Type "${deleteKeyword}" to confirm.`,
                      `Esta ação é permanente: apaga seu perfil, álbuns, limites, agenda, grupos e acesso. Digite "${deleteKeyword}" para confirmar.`
                    )}
                  </p>
                </div>

                <BrutalistInput
                  type="text"
                  value={deleteConfirmText}
                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                  placeholder={deleteKeyword}
                  data-testid="delete-account-keyword-input"
                  aria-label={pickLang(
                    language,
                    `Escribí ${deleteKeyword} para confirmar el borrado`,
                    `Type ${deleteKeyword} to confirm deletion`,
                    `Digite ${deleteKeyword} para confirmar a exclusão`
                  )}
                />

                {(hasPasswordProvider || needsPasswordReauth) && (
                  <BrutalistInput
                    type="password"
                    value={deletePassword}
                    onChange={(e) => setDeletePassword(e.target.value)}
                    autoComplete="current-password"
                    label={pickLang(
                      language,
                      "Contraseña actual (para confirmar tu identidad)",
                      "Current password (to confirm your identity)",
                      "Senha atual (para confirmar sua identidade)"
                    )}
                    placeholder="••••••••"
                    data-testid="delete-account-password-input"
                  />
                )}

                {deleteError && (
                  <p
                    role="alert"
                    className="text-xs font-sans font-medium text-bloodNeon"
                  >
                    {deleteError}
                  </p>
                )}

                <div className="flex items-center justify-end gap-2">
                  <BrutalistButton
                    type="button"
                    variant="ghost"
                    size="compact"
                    disabled={isDeletingAccount}
                    onClick={() => {
                      setIsDeleteOpen(false);
                      setDeleteConfirmText("");
                      setDeletePassword("");
                      setDeleteError(null);
                    }}
                  >
                    {t.common.cancel}
                  </BrutalistButton>
                  <BrutalistButton
                    type="button"
                    variant="danger"
                    size="compact"
                    disabled={!isDeleteKeywordValid || isDeletingAccount}
                    data-testid="settings-delete-account-confirm-btn"
                    onClick={() => {
                      void handleConfirmDeleteAccount();
                    }}
                  >
                    {isDeletingAccount
                      ? pickLang(
                          language,
                          "Borrando...",
                          "Deleting...",
                          "Excluindo..."
                        )
                      : pickLang(
                          language,
                          "Confirmar borrado",
                          "Confirm deletion",
                          "Confirmar exclusão"
                        )}
                  </BrutalistButton>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <LegalCommunityFooter language={language} className="pt-2" />
    </div>
  );
};
