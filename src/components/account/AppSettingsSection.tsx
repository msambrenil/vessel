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
  AlertTriangle,
  Ban,
  CheckCheck,
  ChevronDown,
  ChevronUp,
  Crown,
  EyeOff,
  Globe,
  LogOut,
  Monitor,
  Moon,
  Palette,
  Shield,
  Sun,
  Trash2,
  UserCheck,
  Vibrate,
  Volume2,
  Zap,
} from "lucide-react";
import {
  BrutalistButton,
  BrutalistInput,
  BrutalistSwitch,
  ConfirmDialog,
  SectionBlockHeader,
  StealthCard,
  TacticalAvatar,
  TacticalBadge,
} from "@/components/ui";
import { LegalCommunityFooter } from "@/components/legal/LegalCommunityFooter";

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
    incognitoMode,
    silentReadMode,
    toggleIncognitoMode,
    toggleSilentReadMode,
    canClaimWeeklyFlash,
    weeklyFlashDaysRemaining,
  } = settings;
  const isUnlimited = Boolean(
    settings?.isUnlimited ?? settings?.weekendPass?.isActive
  );
  const signalCtx = useSignalOptional();
  const {
    logout,
    deleteAccount,
    authUser,
    isAuthenticated,
    openAuthModal,
  } = useAuth();
  const chat = useChatOptional();
  const radar = useRadarMatrix();
  const router = useRouter();

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isPurgeConfirmOpen, setIsPurgeConfirmOpen] = useState(false);
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);
  const [isBlockedExpanded, setIsBlockedExpanded] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [deletePassword, setDeletePassword] = useState("");
  const [needsPasswordReauth, setNeedsPasswordReauth] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);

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

  const handleConfirmPurge = () => {
    audioEngine.playPulse();
    cleanupUserSessionData?.();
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

  const appearanceLabel =
    glassAppearance === "system"
      ? pickLang(
          language,
          `Automático (${resolvedGlassTheme === "dark" ? "Oscuro" : "Claro"})`,
          `Auto (${resolvedGlassTheme === "dark" ? "Dark" : "Light"})`,
          `Automático (${resolvedGlassTheme === "dark" ? "Escuro" : "Claro"})`
        )
      : glassAppearance === "light"
        ? pickLang(language, "Claro cálido", "Warm Linen", "Linho claro")
        : pickLang(language, "Oscuro espresso", "Espresso Velvet", "Veludo escuro");

  return (
    <div className="w-full space-y-4 text-glass-primary select-none">
      {toastMessage && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-electricViolet text-white font-sans font-bold text-xs px-4 py-2 rounded-full shadow-violet-soft animate-in fade-in zoom-in-95">
          {toastMessage}
        </div>
      )}

      {/* 1. PLAN Y BENEFICIOS */}
      <StealthCard
        as="section"
        tone={isUnlimited ? "emerald" : "amber"}
        padding="md"
        radius="xl"
        testId="settings-subscription-section"
        aria-label={pickLang(
          language,
          "Plan y Beneficios",
          "Plan & Perks",
          "Plano e Benefícios"
        )}
        className="space-y-3.5"
      >
        <SectionBlockHeader
          tone={isUnlimited ? "emerald" : "amber"}
          icon={<Crown className="w-4.5 h-4.5" />}
          title={pickLang(
            language,
            "Plan y Beneficios",
            "Plan & Perks",
            "Plano e Benefícios"
          )}
          badge={
            <TacticalBadge
              variant={isUnlimited ? "emerald" : "amber"}
              size="xs"
            >
              {isUnlimited
                ? "Vessel Unlimited"
                : pickLang(language, "Gratuito", "Free", "Gratuito")}
            </TacticalBadge>
          }
          subtitle={
            isUnlimited
              ? pickLang(
                  language,
                  "Tenés alcance total, álbumes ilimitados e incógnito.",
                  "Full reach, unlimited albums and incognito mode active.",
                  "Alcance total, álbuns ilimitados e modo incógnito ativos."
                )
              : pickLang(
                  language,
                  "Desbloqueá alcance total, álbumes ilimitados o pases cortos.",
                  "Unlock full reach, unlimited albums or short passes.",
                  "Desbloqueie alcance total, álbuns ilimitados ou passes curtos."
                )
          }
          actions={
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
                  : pickLang(language, "Ver planes", "View plans", "Ver planos")}
              </span>
            </BrutalistButton>
          }
        />

        {/* Destello semanal incluido */}
        <div className="flex items-center justify-between gap-3 border-t border-glass-rim/25 pt-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <Zap
              className="w-4 h-4 text-[var(--vessel-amber-ink)] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="text-xs font-sans font-semibold text-glass-primary">
                {pickLang(
                  language,
                  "Destello semanal incluido (30 min)",
                  "Weekly Signal Flash (30m)",
                  "Destaque semanal incluído (30m)"
                )}
              </p>
              <p className="text-[11px] font-sans text-glass-muted leading-snug">
                {pickLang(
                  language,
                  "1 impulso semanal gratis para destacar tu perfil en el radar.",
                  "1 free weekly 30m boost included with Unlimited.",
                  "1 boost semanal gratuito incluído no Unlimited."
                )}
              </p>
            </div>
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
                <span>
                  {pickLang(language, "Activar gratis", "Activate free", "Ativar grátis")}
                </span>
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
              variant="glass"
              size="compact"
              onClick={() => {
                safeStartViewTransition(() => {
                  router.push("/upgrade");
                });
              }}
              className="shrink-0 text-xs"
            >
              <span>{pickLang(language, "Incluido en Pro", "Pro Perk", "No Unlimited")}</span>
            </BrutalistButton>
          )}
        </div>
      </StealthCard>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        <div className="space-y-4 min-w-0">
          {/* 2. APARIENCIA E IDIOMA */}
          <StealthCard
            as="section"
            tone="card"
            padding="md"
            radius="xl"
            className="space-y-4"
          >
            <SectionBlockHeader
              tone="primary"
              icon={<Palette className="w-4.5 h-4.5" />}
              title={pickLang(
                language,
                "Apariencia e Idioma",
                "Appearance & Language",
                "Aparência e Idioma"
              )}
              subtitle={pickLang(
                language,
                "Tema visual y lenguaje de la aplicación.",
                "Visual theme and app language.",
                "Tema visual e idioma do aplicativo."
              )}
              actions={
                <span className="text-[11px] font-sans text-glass-muted shrink-0 hidden sm:inline">
                  {appearanceLabel}
                </span>
              }
            />

        {/* Selector de Apariencia */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-sans font-semibold text-glass-primary">
              {pickLang(language, "Apariencia", "Appearance", "Aparência")}
            </span>
            <span className="text-[11px] font-sans text-glass-muted sm:hidden">
              {appearanceLabel}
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
            className="grid grid-cols-3 gap-2"
          >
            <BrutalistButton
              type="button"
              variant={glassAppearance === "light" ? "primary" : "secondary"}
              size="default"
              data-testid="settings-theme-light-btn"
              onClick={() => setGlassAppearance?.("light")}
              aria-pressed={glassAppearance === "light"}
              className="p-2.5 min-h-[44px] rounded-[14px] border-0 text-xs font-sans font-semibold flex items-center justify-center gap-1.5"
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
              className="p-2.5 min-h-[44px] rounded-[14px] border-0 text-xs font-sans font-semibold flex items-center justify-center gap-1.5"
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
              className="p-2.5 min-h-[44px] rounded-[14px] border-0 text-xs font-sans font-semibold flex items-center justify-center gap-1.5"
            >
              <Monitor className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{pickLang(language, "Auto", "Auto", "Auto")}</span>
            </BrutalistButton>
          </div>
        </div>

        {/* Selector de Idioma */}
        <div className="space-y-2 border-t border-glass-rim/25 pt-3.5">
          <div className="flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-glass-secondary" aria-hidden="true" />
            <span className="text-xs font-sans font-semibold text-glass-primary">
              {t.settings.languageLabel}
            </span>
          </div>

          <div
            role="radiogroup"
            aria-label={t.settings.languageLabel}
            className="grid grid-cols-1 sm:grid-cols-3 gap-2"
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
              className="p-2.5 min-h-[44px] rounded-[14px] border-0 text-xs font-sans font-semibold"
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
              className="p-2.5 min-h-[44px] rounded-[14px] border-0 text-xs font-sans font-semibold"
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
              className="p-2.5 min-h-[44px] rounded-[14px] border-0 text-xs font-sans font-semibold"
            >
              <span>English</span>
            </BrutalistButton>
          </div>
        </div>
      </StealthCard>

          {/* 3. SONIDO Y VIBRACIÓN */}
          <StealthCard
            as="section"
            tone="card"
            padding="md"
            radius="xl"
            className="space-y-3.5"
          >
            <SectionBlockHeader
              tone="primary"
              icon={<Volume2 className="w-4.5 h-4.5" />}
              title={pickLang(
                language,
                "Sonido y Vibración",
                "Sound & Haptics",
                "Som e Vibração"
              )}
              subtitle={pickLang(
                language,
                "Alertas discretas de mensajes, toques y respuestas táctiles.",
                "Subtle tones for messages, taps and haptic feedback.",
                "Alertas discretos de mensagens, toques e vibração."
              )}
            />

        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <span className="text-xs font-sans font-semibold text-glass-primary block">
                {t.settings.soundLabel}
              </span>
              <p className="text-[11px] font-sans text-glass-secondary leading-snug">
                {t.settings.soundDesc}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {appSettings.soundEnabled && (
                <BrutalistButton
                  type="button"
                  variant="glass"
                  size="xs"
                  data-testid="settings-preview-sound-btn"
                  onClick={() => {
                    void audioEngine.unlockAudioOnUserGesture().then(() => {
                      audioEngine.playMessageReceived();
                    });
                  }}
                  className="text-[11px]"
                >
                  <Volume2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    {pickLang(language, "Probar", "Preview", "Testar")}
                  </span>
                </BrutalistButton>
              )}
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
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-glass-rim/25 pt-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <Vibrate
                className="w-4 h-4 text-glass-secondary shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <span className="text-xs font-sans font-semibold text-glass-primary block">
                  {t.settings.hapticLabel}
                </span>
                <p className="text-[11px] font-sans text-glass-secondary leading-snug">
                  {t.settings.hapticDesc}
                </p>
              </div>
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
      </StealthCard>

        </div>

        <div className="space-y-4 min-w-0">
          {/* 4. PRIVACIDAD Y BLOQUEOS */}
          <StealthCard
            as="section"
            tone="card"
            padding="md"
            radius="xl"
            testId="settings-unlimited-perks-section"
            className="space-y-3.5"
          >
            <SectionBlockHeader
              tone="emerald"
              icon={<Shield className="w-4.5 h-4.5" />}
              title={pickLang(
                language,
                "Privacidad y Bloqueos",
                "Privacy & Blocks",
                "Privacidade e Bloqueios"
              )}
              subtitle={pickLang(
                language,
                "Visibilidad en radar, confirmaciones de lectura y perfiles bloqueados.",
                "Radar visibility, read receipts and blocked profiles.",
                "Visibilidade no radar, confirmação de leitura e bloqueios."
              )}
              actions={
                !isUnlimited ? (
                  <TacticalBadge variant="amber" size="xs" className="shrink-0">
                    Unlimited
                  </TacticalBadge>
                ) : undefined
              }
            />

        {/* Modo Incógnito Pro */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <EyeOff
              className="w-4 h-4 text-[var(--vessel-accent-ink)] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="text-xs font-sans font-semibold text-glass-primary">
                {pickLang(language, "Modo Incógnito Pro", "Incognito Pro Mode", "Modo Incógnito Pro")}
              </p>
              <p className="text-[11px] font-sans text-glass-muted leading-snug">
                {pickLang(
                  language,
                  "Navegá sin aparecer en Quién te vio ni en el radar hasta que vos contactes.",
                  "Browse without leaving profile views or appearing on radar until you reach out.",
                  "Navegue sem aparecer em Visitas ou no radar."
                )}
              </p>
            </div>
          </div>
          <BrutalistSwitch
            checked={Boolean(incognitoMode)}
            onChange={() => {
              toggleIncognitoMode?.();
            }}
            variant="violet"
            aria-label={pickLang(language, "Modo Incógnito Pro", "Incognito Pro Mode", "Modo Incógnito Pro")}
          />
        </div>

        {/* Leer sin marcar visto */}
        <div className="flex items-center justify-between gap-3 border-t border-glass-rim/25 pt-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <CheckCheck
              className="w-4 h-4 text-[var(--vessel-accent-ink)] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="text-xs font-sans font-semibold text-glass-primary">
                {pickLang(language, "Leer sin marcar visto", "Silent read mode", "Ler sem marcar visto")}
              </p>
              <p className="text-[11px] font-sans text-glass-muted leading-snug">
                {pickLang(
                  language,
                  "Abrí chats sin disparar el doble tilde de lectura al otro contacto.",
                  "Open threads without sending read receipts.",
                  "Abra conversas sem enviar confirmação de leitura."
                )}
              </p>
            </div>
          </div>
          <BrutalistSwitch
            checked={Boolean(silentReadMode)}
            onChange={() => {
              toggleSilentReadMode?.();
            }}
            variant="violet"
            aria-label={pickLang(language, "Leer sin marcar visto", "Silent read mode", "Ler sem marcar visto")}
          />
        </div>

        {/* Usuarios bloqueados */}
        <div
          data-testid="settings-blocked-users-card"
          className="border-t border-glass-rim/25 pt-3 space-y-2.5"
        >
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-start gap-2.5 min-w-0">
              <Ban className="w-4 h-4 text-bloodNeon shrink-0 mt-0.5" aria-hidden="true" />
              <div className="min-w-0 space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-sans font-semibold text-glass-primary">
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
                <p className="text-[11px] font-sans text-glass-muted">
                  {pickLang(
                    language,
                    "Revisá perfiles bloqueados o desbloquealos cuando quieras.",
                    "Review blocked profiles or unblock them anytime.",
                    "Veja perfis bloqueados ou desbloqueie quando quiser."
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 flex-shrink-0">
              <BrutalistButton
                type="button"
                variant="secondary"
                size="compact"
                data-testid="settings-blocked-toggle-btn"
                onClick={() => setIsBlockedExpanded((v) => !v)}
                className="min-h-[38px] text-xs"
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
                className="min-h-[38px] text-xs"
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
                      className="flex items-center justify-between gap-2 rounded-xl satin-well-input p-2.5"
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
                        className="min-h-[38px] px-3 shrink-0 text-xs"
                      >
                        <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>
                          {pickLang(language, "Desbloquear", "Unblock", "Desbloquear")}
                        </span>
                      </BrutalistButton>
                    </div>
                  );
                })
              ) : (
                <p className="text-xs font-sans text-glass-muted py-1">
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
      </StealthCard>

          {/* 5. CUENTA Y DATOS */}
          <StealthCard
            as="section"
            tone="card"
            padding="md"
            radius="xl"
            className="space-y-4"
          >
            <SectionBlockHeader
              tone="neutral"
              icon={<UserCheck className="w-4.5 h-4.5 text-[var(--vessel-accent-ink)]" />}
              title={pickLang(
                language,
                "Cuenta y Datos",
                "Account & Data",
                "Conta e Dados"
              )}
              subtitle={
                isAuthenticated
                  ? authUser?.email ||
                    pickLang(
                      language,
                      "Cuenta verificada activa",
                      "Verified account active",
                      "Conta verificada ativa"
                    )
                  : pickLang(
                      language,
                      "Cuenta temporal en este dispositivo",
                      "Temporary guest session on this device",
                      "Conta temporária neste dispositivo"
                    )
              }
              actions={
                <TacticalBadge
                  variant={isAuthenticated ? "emerald" : "violet"}
                  size="xs"
                  className="shrink-0"
                >
                  {isAuthenticated
                    ? pickLang(language, "Verificada", "Verified", "Verificada")
                    : pickLang(language, "Temporal", "Temporary", "Temporária")}
                </TacticalBadge>
              }
            />

        {/* Sesión / Vincular / Cerrar sesión */}
        {!isAuthenticated ? (
          <div className="p-3 satin-well-input rounded-2xl space-y-2.5">
            <p className="text-xs font-sans text-glass-secondary leading-relaxed">
              {t.auth.guestWarning}
            </p>
            <div className="grid grid-cols-2 gap-2">
              <BrutalistButton
                variant="primary"
                onClick={() => openAuthModal?.("link")}
              >
                <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {pickLang(language, "Vincular Cuenta", "Link Account", "Vincular Conta")}
                </span>
              </BrutalistButton>
              <BrutalistButton
                variant="secondary"
                onClick={() => openAuthModal?.("login")}
              >
                {t.auth.loginBtn}
              </BrutalistButton>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-sans text-glass-secondary">
              {pickLang(language, "Acceso con", "Signed in with", "Acesso com")}{" "}
              <strong className="text-glass-primary capitalize">
                {authUser?.providerData?.[0]?.providerId?.split(".")[0] || "Email"}
              </strong>
            </span>
            <BrutalistButton
              variant="secondary"
              size="compact"
              onClick={() => setIsLogoutConfirmOpen(true)}
              className="text-xs"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.settings.logoutBtn}</span>
            </BrutalistButton>
          </div>
        )}

        {/* Limpieza local */}
        <div className="border-t border-glass-rim/25 pt-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="min-w-0">
              <span className="text-xs font-sans font-semibold text-glass-primary block">
                {t.settings.purgeTitle}
              </span>
              <p className="text-[11px] font-sans text-glass-secondary leading-snug">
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
                  {pickLang(language, "Sí, Purgar", "Yes, Purge", "Sim, Limpar")}
                </BrutalistButton>
              </div>
            ) : (
              <BrutalistButton
                variant="ghost"
                size="compact"
                onClick={() => setIsPurgeConfirmOpen(true)}
                className="flex-shrink-0 text-xs text-bloodNeon hover:bg-bloodNeon/12"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.settings.purgeBtn}</span>
              </BrutalistButton>
            )}
          </div>
        </div>

        {/* Borrar cuenta definitivamente */}
        <div
          data-testid="settings-delete-account-section"
          className="pt-3.5 border-t border-glass-rim/25 space-y-3"
        >
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="space-y-0.5 min-w-0">
              <span className="text-xs font-sans font-bold text-bloodNeon block">
                {pickLang(
                  language,
                  "Borrar mi cuenta",
                  "Delete my account",
                  "Excluir minha conta"
                )}
              </span>
              <p className="text-[11px] font-sans text-glass-secondary leading-snug">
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
              <div className="flex items-start gap-2 text-xs font-sans text-glass-primary leading-relaxed">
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
                    ? pickLang(language, "Borrando...", "Deleting...", "Excluindo...")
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
      </StealthCard>
        </div>
      </div>

      <LegalCommunityFooter language={language} className="pt-2" />

      <ConfirmDialog
        isOpen={isLogoutConfirmOpen}
        onClose={() => setIsLogoutConfirmOpen(false)}
        onConfirm={() => {
          setIsLogoutConfirmOpen(false);
          logout?.();
          showToast(
            pickLang(
              language,
              "Sesión cerrada de forma segura",
              "Logged out securely",
              "Sessão encerrada com segurança"
            )
          );
        }}
        title={t.settings.logoutBtn}
        description={t.settings.logoutConfirmDesc}
        confirmLabel={t.settings.logoutBtn}
        cancelLabel={pickLang(language, "Cancelar", "Cancel", "Cancelar")}
        tone="primary"
      />
    </div>
  );
};
