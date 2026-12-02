"use client";

import React from "react";
import { KeyRound, CheckCircle2, X, ChevronDown, ChevronUp } from "lucide-react";
import { BrutalistButton, BrutalistInput } from "@/components/ui";
import { pickLang } from "@/lib/i18n/localize";
import { SupportedLanguage } from "@/types/vessel";

interface InlinePromoCodeFieldProps {
  idPrefix: string;
  language: SupportedLanguage;
  codeInput: string;
  appliedCode: string;
  isValidating: boolean;
  collapsible?: boolean;
  isExpanded?: boolean;
  onToggleExpand?: () => void;
  onChangeCode: (value: string) => void;
  onApply: () => void;
  onClear: () => void;
}

export const InlinePromoCodeField: React.FC<InlinePromoCodeFieldProps> = ({
  idPrefix,
  language,
  codeInput,
  appliedCode,
  isValidating,
  collapsible = false,
  isExpanded = true,
  onToggleExpand,
  onChangeCode,
  onApply,
  onClear,
}) => {
  const tr = <T,>(es: T, en: T, pt: T): T => pickLang(language, es, en, pt);

  if (appliedCode) {
    return (
      <div
        data-testid={`${idPrefix}-promo-applied`}
        className="flex items-center justify-between gap-2 px-3.5 py-2.5 bg-emerald-500/12 border-0 ring-1 ring-emerald-500/25 rounded-[14px]"
      >
        <div className="flex items-center gap-2 min-w-0">
          <CheckCircle2 className="w-4 h-4 text-[var(--vessel-sage-ink)] shrink-0" aria-hidden="true" />
          <div className="min-w-0">
            <span className="block text-[10px] font-sans text-glass-muted">
              {tr("Código promocional / VIP aplicado", "Promo / VIP code applied", "Código promocional / VIP aplicado")}
            </span>
            <span className="font-mono text-xs font-bold tracking-wider text-glass-primary truncate block">
              {appliedCode}
            </span>
          </div>
        </div>
        <BrutalistButton
          type="button"
          variant="ghost"
          size="xs"
          onClick={onClear}
          aria-label={tr("Quitar código promocional", "Remove promo code", "Remover código promocional")}
          className="min-h-[36px] text-[11px] text-glass-muted hover:text-glass-primary shrink-0"
        >
          <X className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{tr("Cambiar", "Change", "Alterar")}</span>
        </BrutalistButton>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {collapsible && onToggleExpand && (
        <BrutalistButton
          type="button"
          variant="ghost"
          size="xs"
          onClick={onToggleExpand}
          aria-expanded={isExpanded}
          data-testid={`${idPrefix}-promo-toggle`}
          className="w-full min-h-[44px] justify-between px-3 rounded-[14px] satin-well-input text-xs font-medium text-glass-secondary hover:text-glass-primary"
        >
          <span className="flex items-center gap-2">
            <KeyRound className="w-3.5 h-3.5 text-[var(--vessel-accent-ink)]" aria-hidden="true" />
            <span>
              {tr(
                "¿Tenés un código promocional o VIP?",
                "Have a promo or VIP code?",
                "Tem um código promocional ou VIP?"
              )}
            </span>
          </span>
          {isExpanded ? (
            <ChevronUp className="w-4 h-4 text-glass-muted" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-4 h-4 text-glass-muted" aria-hidden="true" />
          )}
        </BrutalistButton>
      )}

      {(!collapsible || isExpanded) && (
        <div
          data-testid={`${idPrefix}-promo-panel`}
          className="p-3 rounded-[14px] satin-well-input space-y-2"
        >
          <label
            htmlFor={`${idPrefix}-promo-input`}
            className="block text-[11px] font-semibold text-glass-secondary"
          >
            {tr(
              "Código promocional o invitación VIP (opcional)",
              "Promo or VIP invite code (optional)",
              "Código promocional ou convite VIP (opcional)"
            )}
          </label>
          <div className="flex items-stretch gap-2">
            <div className="flex-1 min-w-0">
              <BrutalistInput
                id={`${idPrefix}-promo-input`}
                type="text"
                mono
                value={codeInput}
                onChange={(e) => onChangeCode(e.target.value.toUpperCase())}
                placeholder="VESSEL-VIP"
                autoComplete="one-time-code"
                autoCapitalize="characters"
                leftIcon={<KeyRound className="w-4 h-4 text-[var(--vessel-accent-ink)]" aria-hidden="true" />}
                className="uppercase tracking-widest"
                onKeyDown={(e) => {
                  if (e.nativeEvent.isComposing || e.keyCode === 229) return;
                  if (e.key === "Enter") {
                    e.preventDefault();
                    onApply();
                  }
                }}
              />
            </div>
            <BrutalistButton
              type="button"
              variant="secondary"
              size="md"
              disabled={isValidating || !codeInput.trim()}
              onClick={onApply}
              data-testid={`${idPrefix}-promo-apply`}
              className="min-h-[44px] px-4 rounded-[12px] text-xs font-semibold shrink-0"
            >
              {isValidating
                ? tr("Verificando...", "Checking...", "Verificando...")
                : tr("Aplicar", "Apply", "Aplicar")}
            </BrutalistButton>
          </div>
        </div>
      )}
    </div>
  );
};
