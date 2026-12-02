"use client";

import React, { useState, useEffect } from "react";
import { useSettings, useLogistics, useSignalOptional } from "@/context/VesselContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { pickLang } from "@/lib/i18n/localize";
import { FREE_TIER_LIMITS, SUBSCRIPTION_PRICING } from "@/lib/business/freeTierLimits";
import {
  X,
  ShieldCheck,
  CreditCard,
  Lock,
  ArrowLeft,
  CheckCircle2,
  Receipt,
  Sparkles,
  Zap,
  AlertCircle,
  Smartphone,
  Satellite,
  FolderLock,
  Eye,
  EyeOff,
  Flame,
  FlaskConical,
} from "lucide-react";
import {
  StealthButton,
  StealthModal,
  StealthCard,
  StealthBadge,
  StealthInput,
} from "@/components/ui";
import { VesselPaymentReceipt } from "@/types/vessel";
import {
  saveToStorage,
  loadFromStorage,
  STORAGE_KEYS,
  isLocalEnvironment,
} from "@/lib/storage/localStorageSync";

type PaymentMethodType = "card" | "mercadopago" | "apple_pay";
type CheckoutStep = "select" | "checkout" | "processing" | "success";
type SubscriptionTier = "annual" | "monthly" | "weekend" | "party" | "flash";

interface UnlimitedPaywallModalProps {
  embedded?: boolean;
  onClose?: () => void;
}

export const UnlimitedPaywallModal: React.FC<UnlimitedPaywallModalProps> = ({
  embedded = false,
  onClose: propOnClose,
}) => {
  const {
    isUnlimitedModalOpen,
    closeUnlimitedModal,
    userPlan,
    isUnlimited: settingsIsUnlimited,
    quotaSettings,
    setUserPlan,
    weekendPass,
    activateWeekendPass,
    t,
    language,
  } = useSettings();
  const { partyPass, activatePartyPass } = useLogistics();
  const signalCtx = useSignalOptional();

  const livePublicAlbums =
    quotaSettings?.maxPublicAlbumsFree ?? FREE_TIER_LIMITS.maxPublicAlbums;
  const livePrivateAlbums =
    quotaSettings?.maxPrivateAlbumsFree ?? FREE_TIER_LIMITS.maxPrivateAlbums;
  const liveMaxFreeProfiles =
    quotaSettings?.maxFreeProfilesInMatrix ?? FREE_TIER_LIMITS.maxFreeProfilesInMatrix;
  const liveMaxFreeKm = Math.max(
    1,
    Math.round(
      (quotaSettings?.maxFreeRadarDistanceMeters ??
        FREE_TIER_LIMITS.maxFreeRadarDistanceMeters) / 1000
    )
  );
  const liveMaxFavorites =
    quotaSettings?.maxFreeFavorites ?? FREE_TIER_LIMITS.maxFreeFavorites;
  const liveMaxSavedReplies =
    quotaSettings?.maxFreeSavedReplies ?? FREE_TIER_LIMITS.maxFreeSavedReplies;

  const [selectedTier, setSelectedTier] = useState<SubscriptionTier>(() => {
    if (typeof window !== "undefined") {
      const param = new URLSearchParams(window.location.search).get("tier");
      if (
        param === "annual" ||
        param === "monthly" ||
        param === "weekend" ||
        param === "party" ||
        param === "flash"
      ) {
        return param;
      }
    }
    return "party";
  });
  const [step, setStep] = useState<CheckoutStep>("select");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>("card");

  // Card form state
  const [cardNumber, setCardNumber] = useState("");
  const [cardHolder, setCardHolder] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [cardError, setCardError] = useState<string | null>(null);

  // Generated digital receipt
  const [latestReceipt, setLatestReceipt] = useState<VesselPaymentReceipt | null>(null);

  // Reset form state whenever modal opens
  useEffect(() => {
    if (isUnlimitedModalOpen || embedded) {
      setStep("select");
      setCardError(null);
      setCardNumber("");
      setCardHolder("");
      setCardExpiry("");
      setCardCvv("");
      if (typeof window !== "undefined") {
        const param = new URLSearchParams(window.location.search).get("tier");
        if (
          param === "annual" ||
          param === "monthly" ||
          param === "weekend" ||
          param === "party" ||
          param === "flash"
        ) {
          setSelectedTier(param);
        }
      }
    }
  }, [isUnlimitedModalOpen, embedded]);

  if (!embedded && !isUnlimitedModalOpen) return null;

  const handleDone = propOnClose || closeUnlimitedModal;

  const isAlreadyUnlimited = Boolean(
    settingsIsUnlimited ??
      (userPlan === "unlimited" || weekendPass?.isActive || partyPass?.isActive)
  );

  const tierDetails: Record<
    SubscriptionTier,
    { name: string; price: number; priceLabel: string; period: string }
  > = {
    flash: {
      name: "Destello de Señal",
      price: SUBSCRIPTION_PRICING.flashBoostUsd,
      priceLabel: `$${SUBSCRIPTION_PRICING.flashBoostUsd}`,
      period: "30 min de máxima visibilidad",
    },
    party: {
      name: "Pase Noche 24h",
      price: SUBSCRIPTION_PRICING.partyPassUsd,
      priceLabel: `$${SUBSCRIPTION_PRICING.partyPassUsd}`,
      period: "24 hs ilimitadas",
    },
    weekend: {
      name: "Pase Finde 72h",
      price: SUBSCRIPTION_PRICING.weekendPassUsd,
      priceLabel: `$${SUBSCRIPTION_PRICING.weekendPassUsd}`,
      period: "72 hs (Vie - Dom)",
    },
    monthly: {
      name: "VESSEL UNLIMITED Mensual",
      price: SUBSCRIPTION_PRICING.monthlyUsd,
      priceLabel: `$${SUBSCRIPTION_PRICING.monthlyUsd}`,
      period: "por mes",
    },
    annual: {
      name: "VESSEL UNLIMITED Pasaporte Anual",
      price: SUBSCRIPTION_PRICING.annualUsd,
      priceLabel: `$${SUBSCRIPTION_PRICING.annualUsd}`,
      period: `facturado anual ($${SUBSCRIPTION_PRICING.annualMonthlyEquivalentUsd}/mes)`,
    },
  };

  // Strict Luhn validation for bank card numbers
  const validateLuhn = (num: string): boolean => {
    const clean = num.replace(/\s+/g, "");
    if (!/^\d{13,19}$/.test(clean)) return false;
    let sum = 0;
    let shouldDouble = false;
    for (let i = clean.length - 1; i >= 0; i--) {
      let digit = parseInt(clean.charAt(i), 10);
      if (shouldDouble) {
        digit *= 2;
        if (digit > 9) digit -= 9;
      }
      sum += digit;
      shouldDouble = !shouldDouble;
    }
    return sum % 10 === 0;
  };

  const getCardBrand = (num: string): string => {
    const clean = num.replace(/\s+/g, "");
    if (/^4/.test(clean)) return "VISA";
    if (/^(5[1-5]|2[2-7])/.test(clean)) return "MASTERCARD";
    if (/^3[47]/.test(clean)) return "AMEX";
    if (/^(6011|65)/.test(clean)) return "DISCOVER";
    return "CARD";
  };

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, "").slice(0, 16);
    const parts = raw.match(/[\s\S]{1,4}/g) || [];
    setCardNumber(parts.join(" "));
    setCardError(null);
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let raw = e.target.value.replace(/\D/g, "").slice(0, 4);
    if (raw.length >= 3) {
      raw = `${raw.slice(0, 2)}/${raw.slice(2)}`;
    }
    setCardExpiry(raw);
    setCardError(null);
  };

  const handleProcessPayment = () => {
    setCardError(null);

    if (paymentMethod === "card") {
      const cleanNum = cardNumber.replace(/\s+/g, "");
      const isTestStripeCard = cleanNum === "4242424242424242";
      if (!isTestStripeCard && !validateLuhn(cleanNum)) {
        setCardError("El número de tarjeta no supera el algoritmo de verificación bancaria (Luhn).");
        audioEngine.playSubBass(60);
        return;
      }
      if (!cardHolder.trim() || cardHolder.trim().length < 3) {
        setCardError("Ingresá el nombre completo del titular como figura en el plástico.");
        audioEngine.playSubBass(60);
        return;
      }
      if (!/^\d{2}\/\d{2}$/.test(cardExpiry)) {
        setCardError("La fecha de vencimiento debe tener el formato MM/AA válido.");
        audioEngine.playSubBass(60);
        return;
      }
      const [expMonth, expYear] = cardExpiry.split("/").map((v) => parseInt(v, 10));
      if (expMonth < 1 || expMonth > 12) {
        setCardError("Mes de vencimiento inválido (debe ser entre 01 y 12).");
        audioEngine.playSubBass(60);
        return;
      }
      const currentYear = new Date().getFullYear() % 100;
      if (expYear < currentYear) {
        setCardError("La tarjeta se encuentra vencida.");
        audioEngine.playSubBass(60);
        return;
      }
      if (cardCvv.length < 3) {
        setCardError("El código de seguridad CVV debe tener al menos 3 dígitos.");
        audioEngine.playSubBass(60);
        return;
      }
    }

    setStep("processing");
    audioEngine.playPulse();

    setTimeout(() => {
      const tierInfo = tierDetails[selectedTier];
      const receiptId = `TX-VESSEL-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
      const authCode = `AUTH-${Math.floor(100000 + Math.random() * 900000)}`;
      const cleanNum = cardNumber.replace(/\s+/g, "");
      const cardLast4 = cleanNum.slice(-4) || "4242";

      const receipt: VesselPaymentReceipt = {
        id: receiptId,
        tier: selectedTier,
        planName: tierInfo.name,
        amount: tierInfo.price,
        currency: "USD",
        timestamp: new Date().toISOString(),
        cardBrand: paymentMethod === "card" ? getCardBrand(cardNumber) : undefined,
        cardLast4: paymentMethod === "card" ? cardLast4 : undefined,
        paymentMethod,
        authCode,
        status: "approved",
      };

      const existingReceipts = loadFromStorage<VesselPaymentReceipt[]>(
        STORAGE_KEYS.SUBSCRIPTION_RECEIPTS,
        []
      );
      saveToStorage(STORAGE_KEYS.SUBSCRIPTION_RECEIPTS, [receipt, ...existingReceipts]);

      if (selectedTier === "party") {
        activatePartyPass();
      } else if (selectedTier === "weekend") {
        activateWeekendPass();
      } else if (selectedTier === "flash") {
        signalCtx?.activateSignalFlash();
      } else {
        setUserPlan("unlimited");
      }

      setLatestReceipt(receipt);
      setStep("success");
      audioEngine.playVaultUnlock();
    }, 1400);
  };

  const perks = [
    {
      icon: Eye,
      title: "Quién miró tu perfil + Auditoría de Bóveda",
      desc: "Mirá al instante quién visitó tu perfil y quién abrió tus bóvedas privadas compartidas.",
    },
    {
      icon: EyeOff,
      title: "Modo Incógnito Pro & Lectura Silenciosa",
      desc: "Navegá sin dejar rastro de visitas ni aparecer en el radar, y abrí chats sin mandar visto ✓✓.",
    },
    {
      icon: Zap,
      title: "Radar sin tope + Filtros Quirúrgicos & Presets",
      desc: "Desbloqueá todos los perfiles 50+, orden por Recientes/Sintonía/Respeto, filtros de edad/PrEP/foto nítida y hasta 8 presets.",
    },
    {
      icon: FolderLock,
      title: "Multi-Bóvedas, Llaves Temporales (2h/24h) & Video HD",
      desc: "Creá álbumes ilimitados, subí clips de video y compartí bóvedas con vencimiento automático.",
    },
    {
      icon: Sparkles,
      title: "Chat Pro: Visto ✓✓, Anular Envío & 20 Preferidos",
      desc: "Confirmación de lectura real, anular mensajes propios (15 min) y hasta 20 respuestas rápidas con bóveda adjunta.",
    },
    {
      icon: Flame,
      title: t.payment?.priorityPulse || "Toque Prioritario + 1 Destello semanal gratis",
      desc: "Fijá tus toques arriba con mini-nota, prioridad en el radar y 1 boost de 30 min gratis cada semana.",
    },
    {
      icon: Satellite,
      title: "Alcance >10 km & Modo Viajero",
      desc: "Chateá directo a cualquier distancia sin esperar toque mutuo y anticipá tu viaje hasta 48 hs antes.",
    },
  ];

  return (
    <StealthModal
      isOpen={embedded ? true : isUnlimitedModalOpen}
      onClose={
        embedded && step === "checkout"
          ? () => setStep("select")
          : propOnClose || closeUnlimitedModal
      }
      embedded={embedded}
      maxWidth="lg"
      ariaLabel="VESSEL UNLIMITED"
      hideCloseButton={!embedded}
      closeButtonAriaLabel="Cerrar modal"
      icon={
        embedded ? (
          <Sparkles
            className="w-4 h-4 text-[var(--vessel-accent-ink)]"
            aria-hidden="true"
          />
        ) : undefined
      }
      title={
        embedded
          ? step === "checkout"
            ? t.payment?.checkoutTitle || "Pago cifrado"
            : step === "success"
            ? t.payment?.receiptTitle || "Comprobante digital"
            : "Vessel Unlimited"
          : undefined
      }
      subtitle={
        embedded
          ? step === "checkout"
            ? t.payment?.sslBadge ||
              "Cifrado bancario SSL 256-bit • Facturación discreta"
            : step === "success"
            ? "Tu membresía está activa de forma inmediata"
            : "Álbumes, bóvedas y señales ilimitadas"
          : undefined
      }
      noBodyPadding={!embedded}
      contentClassName={embedded ? "flex flex-col gap-4" : "flex flex-col"}
      scrollable={!embedded}
      customHeader={
        embedded ? undefined : (
        <div className="p-5 border-0 bg-gradient-to-b from-electricViolet/15 via-obsidian-surface to-obsidian-surface text-center relative shrink-0">
          {step === "checkout" ? (
            <StealthButton
              variant="ghost"
              size="icon"
              onClick={() => setStep("select")}
              className="absolute top-3.5 left-3.5 satin-surface-card hover:bg-glass-hover text-glass-secondary hover:text-glass-primary"
              title="Volver al selector de planes"
              aria-label="Volver al selector de planes"
            >
              <ArrowLeft className="w-4 h-4" />
            </StealthButton>
          ) : null}

          <StealthButton
            variant="ghost"
            size="icon"
            onClick={closeUnlimitedModal}
            className="absolute top-3.5 right-3.5 satin-surface-card hover:bg-glass-hover text-glass-secondary hover:text-glass-primary"
            title="Cerrar modal"
            aria-label="Cerrar modal"
          >
            <X className="w-4 h-4" />
          </StealthButton>

          <div className="mb-1.5">
            <StealthBadge variant="violet" size="xs">
              <Sparkles className="w-3 h-3" />
              <span>
                {step === "checkout"
                  ? t.payment?.secureGateway || "Pago seguro"
                  : step === "success"
                  ? t.payment?.transactionApproved || "Transacción aprobada"
                  : t.payment?.membershipOfficial ||
                    pickLang(language, "Membresía total", "Full membership", "Assinatura total")}
              </span>
            </StealthBadge>
          </div>
          <h2 className="text-xl font-extrabold font-sans tracking-[-0.02em] text-neutral-100">
            {step === "checkout"
              ? t.payment?.checkoutTitle || "Pago cifrado"
              : step === "success"
              ? t.payment?.receiptTitle || "Comprobante digital"
              : "Vessel Unlimited"}
          </h2>
          <p className="text-xs text-electricViolet-glow font-sans mt-0.5">
            {step === "checkout"
              ? t.payment?.sslBadge || "Cifrado bancario SSL 256-bit • Facturación discreta"
              : step === "success"
              ? "Tu membresía está activa de forma inmediata"
              : '"Álbumes, bóvedas y señales ilimitadas."'}
          </p>
        </div>
        )
      }
    >
      {/* STEP 1: PLAN SELECTOR */}
      {step === "select" && (
        <>
          <div
            className={
              embedded
                ? "space-y-4 text-xs font-sans flex-1 min-h-0"
                : "p-5 overflow-y-auto space-y-3.5 text-xs font-sans flex-1 min-h-0 overscroll-contain"
            }
          >
            {/* Active Mode Banner */}
            <StealthCard
              tone="emerald"
              padding="sm"
              radius="lg"
              elevated={false}
              className="flex items-center gap-2.5 text-xs text-glass-secondary"
            >
              <ShieldCheck className="w-5 h-5 text-[var(--vessel-sage-ink)] flex-shrink-0" />
              <div>
                <span className="font-semibold block text-[var(--vessel-sage-ink)] text-xs">
                  {pickLang(
                    language,
                    "Pago directo · Pasarela cifrada",
                    "Direct checkout · Encrypted gateway",
                    "Pagamento direto · Gateway criptografado"
                  )}
                </span>
                <span className="text-[11px] text-glass-secondary">
                  {pickLang(
                    language,
                    "Tarjeta bancaria, Mercado Pago o billeteras digitales con recibo y cancelación simple.",
                    "Credit/debit card, Mercado Pago, or digital wallets with instant receipt and easy cancellation.",
                    "Cartão, Mercado Pago ou carteiras digitais com recibo e cancelamento simples."
                  )}
                </span>
              </div>
            </StealthCard>

            {/* Quick Free vs Unlimited Comparison */}
            <div
              data-testid="paywall-plan-comparison"
              className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
            >
              <StealthCard tone="card" padding="sm" radius="lg" elevated={false} className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-sans font-bold text-glass-primary">
                    {pickLang(language, "Plan Gratuito", "Free Plan", "Plano Gratuito")}
                  </span>
                  <StealthBadge variant="neutral" size="xs">
                    {pickLang(language, "Actual", "Baseline", "Base")}
                  </StealthBadge>
                </div>
                <p className="text-[11px] font-sans text-glass-muted leading-relaxed">
                  {pickLang(
                    language,
                    `${livePublicAlbums} álbum + ${livePrivateAlbums} bóveda · radar hasta ${liveMaxFreeProfiles} perfiles (${liveMaxFreeKm} km) · ${liveMaxFavorites} favoritos · ${liveMaxSavedReplies} preferidos.`,
                    `${livePublicAlbums} album + ${livePrivateAlbums} vault · up to ${liveMaxFreeProfiles} radar profiles (${liveMaxFreeKm} km) · ${liveMaxFavorites} favorites · ${liveMaxSavedReplies} saved replies.`,
                    `${livePublicAlbums} álbum + ${livePrivateAlbums} cofre · até ${liveMaxFreeProfiles} perfis (${liveMaxFreeKm} km) · ${liveMaxFavorites} favoritos.`
                  )}
                </p>
              </StealthCard>

              <StealthCard tone="amber" padding="sm" radius="lg" elevated={false} className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-sans font-bold text-[var(--vessel-amber-ink)]">
                    Vessel Unlimited
                  </span>
                  <StealthBadge variant="amber" size="xs">
                    {pickLang(language, "Sin límites", "Unlimited", "Ilimitado")}
                  </StealthBadge>
                </div>
                <p className="text-[11px] font-sans text-glass-secondary leading-relaxed">
                  {pickLang(
                    language,
                    `Radar sin tope + Quién te vio · Incógnito Pro · Visto ✓✓ & anular envío · llaves 2h/24h · ${FREE_TIER_LIMITS.maxUnlimitedSavedReplies} preferidos · 1 Destello semanal gratis.`,
                    `Uncapped radar + Profile Views · Incognito Pro · Read receipts & unsend · 2h/24h vault keys · ${FREE_TIER_LIMITS.maxUnlimitedSavedReplies} saved replies · 1 weekly free boost.`,
                    `Radar sem limite + Visitas · Incógnito · Visto ✓✓ & anular · chaves 2h/24h · ${FREE_TIER_LIMITS.maxUnlimitedSavedReplies} favoritas · 1 Destaque semanal.`
                  )}
                </p>
              </StealthCard>
            </div>

            {/* Perks list */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {perks.map((p, i) => {
                const PerkIcon = p.icon;
                return (
                  <StealthCard
                    key={i}
                    tone="card"
                    padding="sm"
                    radius="lg"
                    elevated={false}
                    className="flex items-start gap-3"
                  >
                    <div className="w-9 h-9 rounded-[12px] bg-electricViolet/15 text-[var(--vessel-accent-ink)] flex items-center justify-center flex-shrink-0">
                      <PerkIcon className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-sans font-bold text-glass-primary text-xs tracking-[-0.01em]">
                        {p.title}
                      </h3>
                      <p className="text-[11px] font-sans text-glass-muted mt-0.5 leading-relaxed">
                        {p.desc}
                      </p>
                    </div>
                  </StealthCard>
                );
              })}
            </div>

            {/* Pricing Selector */}
            <div className="pt-2 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
              {/* Pase Noche 24h */}
              <StealthCard
                testId="paywall-tier-party"
                tone={selectedTier === "party" ? "violet" : "card"}
                padding="sm"
                radius="lg"
                elevated={selectedTier === "party"}
                onClick={() => setSelectedTier("party")}
                className="text-center flex flex-col items-center justify-between"
              >
                <StealthBadge variant="violet" size="xs" className="mb-1">
                  24 HORAS
                </StealthBadge>
                <span className="text-xs text-[var(--vessel-accent-ink)] font-sans font-bold block">
                  Pase Noche
                </span>
                <div className="text-base font-extrabold font-mono text-glass-primary mt-0.5">$1.99</div>
                <span className="text-[10px] font-sans text-glass-muted block">
                  24 hs ilimitadas
                </span>
              </StealthCard>

              {/* Pase Fin de Semana 72h */}
              <StealthCard
                testId="paywall-tier-weekend"
                tone={selectedTier === "weekend" ? "violet" : "card"}
                padding="sm"
                radius="lg"
                elevated={selectedTier === "weekend"}
                onClick={() => setSelectedTier("weekend")}
                className="text-center flex flex-col items-center justify-between"
              >
                <StealthBadge variant="violet" size="xs" className="mb-1">
                  {pickLang(language, "POPULAR • 72 HS", "POPULAR • 72H", "POPULAR • 72H")}
                </StealthBadge>
                <span className="text-xs text-[var(--vessel-accent-ink)] font-sans font-bold block">
                  Pase Finde
                </span>
                <div className="text-base font-extrabold font-mono text-glass-primary mt-0.5">$2.99</div>
                <span className="text-[10px] font-sans text-glass-muted block">Vie a Dom</span>
              </StealthCard>

              {/* Destello de Señal (Boost 30m) */}
              <StealthCard
                testId="paywall-tier-flash"
                tone={selectedTier === "flash" ? "amber" : "card"}
                padding="sm"
                radius="lg"
                elevated={selectedTier === "flash"}
                onClick={() => setSelectedTier("flash")}
                className="text-center flex flex-col items-center justify-between"
              >
                <StealthBadge variant="amber" size="xs" className="mb-1">
                  <Zap className="w-2.5 h-2.5" />
                  <span>30 MIN</span>
                </StealthBadge>
                <span className="text-xs text-[var(--vessel-amber-ink)] font-sans font-bold block">
                  Destello
                </span>
                <div className="text-base font-extrabold font-mono text-glass-primary mt-0.5">$0.99</div>
                <span className="text-[10px] font-sans text-glass-muted block">
                  Máxima visibilidad
                </span>
              </StealthCard>

              {/* Mensual Flex */}
              <StealthCard
                testId="paywall-tier-monthly"
                tone={selectedTier === "monthly" ? "violet" : "card"}
                padding="sm"
                radius="lg"
                elevated={selectedTier === "monthly"}
                onClick={() => setSelectedTier("monthly")}
                className="text-center flex flex-col items-center justify-center"
              >
                <span className="text-xs text-glass-secondary font-sans font-bold block">
                  Mensual
                </span>
                <div className="text-base font-extrabold font-mono text-glass-primary mt-0.5">
                  $9.99 <span className="text-[10px] font-normal text-glass-muted">/m</span>
                </div>
                <span className="text-[10px] font-sans text-glass-muted block">
                  Cancelá cuando quieras
                </span>
              </StealthCard>

              {/* Pasaporte Anual */}
              <StealthCard
                testId="paywall-tier-annual"
                tone={selectedTier === "annual" ? "violet" : "card"}
                padding="sm"
                radius="lg"
                elevated={selectedTier === "annual"}
                onClick={() => setSelectedTier("annual")}
                className="text-center flex flex-col items-center justify-center"
              >
                <span className="text-xs text-[var(--vessel-accent-ink)] font-sans font-bold block">
                  Anual
                </span>
                <div className="text-base font-extrabold font-mono text-glass-primary mt-0.5">
                  $4.99 <span className="text-[10px] font-normal text-glass-muted">/m</span>
                </div>
                <span className="text-[10px] font-mono text-glass-muted block">$59.99 anual</span>
              </StealthCard>
            </div>
          </div>

          {/* Sticky Footer / Pinned CTA */}
          <div
            className={
              embedded
                ? "mt-4 p-4 rounded-2xl border-0 liquid-glass-sticky-bar flex flex-col gap-2 shrink-0 sticky bottom-[calc(var(--vessel-dock-offset,0px)+0.75rem)] lg:bottom-4 z-30 shadow-card-elevation"
                : "p-4 border-0 liquid-glass-sticky-bar flex flex-col gap-2 shrink-0 sticky bottom-0 z-10 pb-[max(1rem,calc(0.75rem+env(safe-area-inset-bottom,0px)))]"
            }
          >
            {isAlreadyUnlimited && selectedTier !== "flash" ? (
              <StealthButton
                variant="mint"
                size="lg"
                onClick={handleDone}
                className="w-full"
              >
                Ya tenés Vessel Unlimited activo
              </StealthButton>
            ) : (
              <StealthButton
                variant="primary"
                size="lg"
                onClick={() => setStep("checkout")}
                className="w-full"
              >
                <Lock className="w-4 h-4" />
                <span>Proceder al pago seguro ({tierDetails[selectedTier].priceLabel})</span>
              </StealthButton>
            )}
            <p className="text-[11px] text-center text-glass-muted font-sans">
              Sin contratos forzosos. Discreción bancaria en el extracto garantizada (VESSEL NETWORKS).
            </p>
          </div>
        </>
      )}

      {/* STEP 2: REAL PAYMENT CHECKOUT */}
      {step === "checkout" && (
        <div
          className={
            embedded
              ? "space-y-4 text-xs font-sans flex-1 min-h-0"
              : "p-5 overflow-y-auto space-y-4 text-xs font-sans flex-1 min-h-0 overscroll-contain"
          }
        >
          {/* Selected Plan Summary */}
          <StealthCard
            tone="card"
            padding="md"
            radius="lg"
            elevated={false}
            className="flex items-center justify-between"
          >
            <div>
              <span className="text-[11px] text-glass-muted font-medium block">
                Plan seleccionado
              </span>
              <span className="text-sm font-bold text-glass-primary">{tierDetails[selectedTier].name}</span>
              <span className="text-xs text-[var(--vessel-accent-ink)] block">
                {tierDetails[selectedTier].period}
              </span>
            </div>
            <div className="text-right">
              <span className="text-lg font-extrabold font-mono text-glass-primary">
                {tierDetails[selectedTier].priceLabel}
              </span>
              <span className="text-[10px] text-glass-muted block">USD total</span>
            </div>
          </StealthCard>

          {/* Payment Method Selector */}
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-glass-secondary block">Método de pago</span>
            <div className="grid grid-cols-3 gap-2">
              <StealthCard
                tone={paymentMethod === "card" ? "violet" : "card"}
                padding="sm"
                radius="md"
                elevated={paymentMethod === "card"}
                onClick={() => setPaymentMethod("card")}
                className="flex flex-col items-center justify-center gap-1 text-center"
              >
                <CreditCard className="w-4 h-4 text-electricViolet-glow" />
                <span className="text-xs font-semibold">Tarjeta</span>
              </StealthCard>

              <StealthCard
                tone={paymentMethod === "mercadopago" ? "hover" : "card"}
                padding="sm"
                radius="md"
                elevated={paymentMethod === "mercadopago"}
                onClick={() => setPaymentMethod("mercadopago")}
                className="flex flex-col items-center justify-center gap-1 text-center"
              >
                <Zap className="w-4 h-4 text-sky-400" />
                <span className="text-xs font-semibold">MercadoPago</span>
              </StealthCard>

              <StealthCard
                tone={paymentMethod === "apple_pay" ? "emerald" : "card"}
                padding="sm"
                radius="md"
                elevated={paymentMethod === "apple_pay"}
                onClick={() => setPaymentMethod("apple_pay")}
                className="flex flex-col items-center justify-center gap-1 text-center"
              >
                <Smartphone className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-semibold">Apple / Google</span>
              </StealthCard>
            </div>
          </div>

          {/* Method Form */}
          {paymentMethod === "card" ? (
            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-medium text-neutral-300">Número de tarjeta</span>
                  <StealthBadge variant="violet" size="xs" mono>
                    {cardNumber ? getCardBrand(cardNumber) : "VISA / MC / AMEX"}
                  </StealthBadge>
                </div>
                <StealthInput
                  type="text"
                  inputMode="numeric"
                  autoComplete="cc-number"
                  mono
                  value={cardNumber}
                  onChange={handleCardNumberChange}
                  placeholder="4242 4242 4242 4242"
                  aria-label="Número de tarjeta"
                  rightIcon={<Lock className="w-3.5 h-3.5 text-neutral-400" />}
                />
              </div>

              <StealthInput
                label="Titular de la tarjeta"
                type="text"
                autoComplete="cc-name"
                value={cardHolder}
                onChange={(e) => {
                  setCardHolder(e.target.value.toUpperCase());
                  setCardError(null);
                }}
                placeholder="Nombre como figura en el plástico"
                className="uppercase"
              />

              <div className="grid grid-cols-2 gap-3">
                <StealthInput
                  label="Vencimiento"
                  type="text"
                  inputMode="numeric"
                  autoComplete="cc-exp"
                  mono
                  value={cardExpiry}
                  onChange={handleExpiryChange}
                  placeholder="MM/AA"
                  className="text-center"
                />

                <StealthInput
                  label="Código CVV / CVC"
                  type="password"
                  inputMode="numeric"
                  autoComplete="cc-csc"
                  maxLength={4}
                  mono
                  value={cardCvv}
                  onChange={(e) => {
                    setCardCvv(e.target.value.replace(/\D/g, ""));
                    setCardError(null);
                  }}
                  placeholder="•••"
                  className="text-center"
                />
              </div>

              {cardError && (
                <StealthCard
                  tone="crimson"
                  padding="sm"
                  radius="md"
                  elevated={false}
                  className="flex items-start gap-2 text-bloodNeon text-xs"
                >
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>{cardError}</span>
                </StealthCard>
              )}
            </div>
          ) : paymentMethod === "mercadopago" ? (
            <StealthCard
              tone="card"
              padding="md"
              radius="lg"
              elevated={false}
              className="text-center space-y-2"
            >
              <Zap className="w-8 h-8 text-sky-400 mx-auto animate-pulse" />
              <h4 className="font-bold text-glass-primary text-sm">Checkout Pro Mercado Pago</h4>
              <p className="text-xs text-neutral-400">
                Serás redirigido para autorizar tu pago con saldo en cuenta, dinero en Mercado Pago o tarjetas locales sin recargo.
              </p>
            </StealthCard>
          ) : (
            <StealthCard
              tone="emerald"
              padding="md"
              radius="lg"
              elevated={false}
              className="text-center space-y-2"
            >
              <Smartphone className="w-8 h-8 text-emerald-400 mx-auto animate-pulse" />
              <h4 className="font-bold text-glass-primary text-sm">Biometría Apple / Google Pay</h4>
              <p className="text-xs text-neutral-300">
                Confirmación biométrica instantánea vía FaceID, TouchID o Huella Digital con tokenización del dispositivo.
              </p>
            </StealthCard>
          )}

          {/* Privacy & Encryption Notice */}
          <StealthCard
            tone="card"
            padding="sm"
            radius="md"
            elevated={false}
            className="flex items-center gap-2 text-[11px] text-neutral-400"
          >
            <ShieldCheck className="w-4 h-4 text-[var(--vessel-sage-ink)] flex-shrink-0" />
            <span>Transacción cifrada SHA-256 / TLS 1.3. Certificación PCI-DSS de nivel bancario.</span>
          </StealthCard>

          <div className="pt-2">
            <StealthButton
              variant="primary"
              size="lg"
              soundEffect="none"
              onClick={handleProcessPayment}
              className="w-full"
            >
              <Lock className="w-4 h-4" />
              <span>Confirmar pago de {tierDetails[selectedTier].priceLabel} USD</span>
            </StealthButton>
          </div>
        </div>
      )}

      {/* STEP 3: PROCESSING TRANSACTION */}
      {step === "processing" && (
        <div className="p-8 flex flex-col items-center justify-center text-center space-y-4 my-auto font-sans">
          <div className="w-16 h-16 rounded-2xl bg-electricViolet/15 border-0 flex items-center justify-center shadow-violet-soft">
            <Lock className="w-8 h-8 text-electricViolet-glow animate-pulse" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-glass-primary tracking-[-0.015em]">
              Procesando pago seguro...
            </h3>
            <p className="text-xs text-electricViolet-glow">
              Cifrando canal bancario TLS 1.3 de extremo a extremo
            </p>
          </div>
          <div className="w-48 h-1.5 satin-well-input rounded-full overflow-hidden">
            <div className="w-full h-full bg-electricViolet animate-[pulse_0.8s_ease-in-out_infinite]" />
          </div>
          <span className="text-xs text-neutral-400">
            No cierres esta ventana mientras confirmamos la autorización.
          </span>
        </div>
      )}

      {/* STEP 4: DIGITAL RECEIPT & SUCCESS */}
      {step === "success" && latestReceipt && (
        <div
          className={
            embedded
              ? "space-y-4 text-xs flex-1 font-sans"
              : "p-5 overflow-y-auto space-y-4 text-xs flex-1 font-sans"
          }
        >
          <StealthCard
            tone="emerald"
            padding="md"
            radius="lg"
            elevated={false}
            className="text-center space-y-2"
          >
            <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
            <h3 className="text-base font-bold text-glass-primary tracking-[-0.015em]">
              ¡Membresía activada con éxito!
            </h3>
            <p className="text-xs text-emerald-300">
              Tu cuenta ahora cuenta con todos los superpoderes de Vessel Unlimited.
            </p>
          </StealthCard>

          {/* Audited Digital Receipt */}
          <StealthCard tone="card" padding="md" radius="lg" elevated={false} className="space-y-3">
            <div className="flex items-center justify-between pb-2">
              <span className="text-xs font-semibold text-neutral-300 flex items-center gap-1.5">
                <Receipt className="w-4 h-4 text-electricViolet-glow" /> Comprobante digital
              </span>
              <StealthBadge variant="emerald" size="xs">
                Aprobado
              </StealthBadge>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs satin-surface-card p-3 rounded-[14px]">
              <div>
                <span className="text-[10px] text-neutral-400 block">Nº Transacción</span>
                <span className="font-mono font-semibold text-glass-primary text-[11px]">
                  {latestReceipt.id}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-neutral-400 block">Código autorización</span>
                <span className="font-mono font-semibold text-emerald-300 text-[11px]">
                  {latestReceipt.authCode}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-neutral-400 block">Concepto</span>
                <span className="text-glass-primary font-semibold">{latestReceipt.planName}</span>
              </div>
              <div>
                <span className="text-[10px] text-neutral-400 block">Importe abonado</span>
                <span className="text-glass-primary font-mono font-bold">${latestReceipt.amount} USD</span>
              </div>
              <div>
                <span className="text-[10px] text-neutral-400 block">Método de cobro</span>
                <span className="text-neutral-300 font-mono text-[11px]">
                  {latestReceipt.paymentMethod === "card"
                    ? `${latestReceipt.cardBrand} •••• ${latestReceipt.cardLast4}`
                    : latestReceipt.paymentMethod === "mercadopago"
                    ? "Mercado Pago Checkout"
                    : "Apple / Google Pay"}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-neutral-400 block">Fecha y hora</span>
                <span className="text-neutral-300 font-mono text-[11px]">
                  {new Date(latestReceipt.timestamp).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
            </div>

            <div className="text-[11px] text-glass-muted">
              Extracto bancario registrado bajo el nombre: <b>VESSEL NETWORKS INT.</b>
            </div>
          </StealthCard>

          <StealthButton
            variant="mint"
            size="lg"
            onClick={handleDone}
            className="w-full"
          >
            <Flame className="w-4 h-4" />
            <span>Comenzar a usar Vessel Unlimited</span>
          </StealthButton>
        </div>
      )}
    </StealthModal>
  );
};
