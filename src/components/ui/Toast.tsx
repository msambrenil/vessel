"use client";

import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import { CheckCircle2, Info, AlertTriangle, X } from "lucide-react";
import { VESSEL_TOKENS } from "./design-system/tokens";

export type ToastTone = "info" | "success" | "warning" | "danger";

export interface ToastPayload {
  id?: string;
  message: string;
  tone?: ToastTone;
  durationMs?: number;
}

interface ToastEntry extends Required<Pick<ToastPayload, "id" | "message" | "tone">> {}

interface ToastContextValue {
  showToast: (payload: ToastPayload | string) => void;
  dismissToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue>({
  showToast: () => {},
  dismissToast: () => {},
});

export const useToast = (): ToastContextValue => useContext(ToastContext);

/**
 * Accessible CSS-First Toast Notification Provider (@starting-style entry, aria-live="polite").
 */
export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastEntry[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (payload: ToastPayload | string) => {
      const normalized: ToastPayload =
        typeof payload === "string" ? { message: payload, tone: "info" } : payload;
      const id =
        normalized.id || `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const tone = normalized.tone || "info";
      const durationMs = normalized.durationMs ?? 3500;

      setToasts((prev) => [...prev.slice(-2), { id, message: normalized.message, tone }]);
      if (durationMs > 0) {
        window.setTimeout(() => dismissToast(id), durationMs);
      }
    },
    [dismissToast]
  );

  const contextValue = useMemo<ToastContextValue>(
    () => ({ showToast, dismissToast }),
    [showToast, dismissToast]
  );

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      <div
        role="region"
        aria-live="polite"
        aria-label="Notificaciones"
        className="fixed bottom-24 sm:bottom-6 right-4 left-4 sm:left-auto sm:max-w-sm z-[90] flex flex-col gap-2 pointer-events-none"
      >
        {toasts.map((t) => {
          const Icon =
            t.tone === "success"
              ? CheckCircle2
              : t.tone === "warning" || t.tone === "danger"
              ? AlertTriangle
              : Info;
          const accentClass =
            t.tone === "success"
              ? "text-[var(--vessel-sage-ink)] ring-emerald-500/35"
              : t.tone === "danger"
              ? "text-bloodNeon ring-bloodNeon/40"
              : t.tone === "warning"
              ? "text-[var(--vessel-amber-ink)] ring-amber-500/35"
              : "text-electricViolet-glow ring-electricViolet/35";

          return (
            <div
              key={t.id}
              role="status"
              className={`m3e-reveal pointer-events-auto flex items-center justify-between gap-3 px-4 py-2.5 min-h-[44px] rounded-2xl ${VESSEL_TOKENS.materials.sheet} ring-1 ring-inset ${accentClass}`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="text-xs sm:text-sm font-sans font-medium text-glass-primary">
                  {t.message}
                </span>
              </div>
              <button
                type="button"
                onClick={() => dismissToast(t.id)}
                aria-label="Cerrar notificación"
                className="w-8 h-8 min-w-[32px] min-h-[32px] rounded-lg flex items-center justify-center text-glass-muted hover:text-glass-primary border-0 cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};
