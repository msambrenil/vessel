import React from "react";
import { AlertTriangle, RefreshCw, Radio } from "lucide-react";
import { StealthBadge, StealthButton, StealthCard } from "@/components/ui";
import { isDev } from "@/lib/env";
import { reportAppError } from "@/lib/observability/errorReporter";
import {
  buildCacheBustedUrl,
  canTriggerReload,
  isChunkLoadErrorMessage,
  isDevEnvironment,
  purgeBrowserCacheStorage,
} from "@/components/pwa/PwaRegister";

interface GlobalErrorBoundaryProps {
  children: React.ReactNode;
}

interface GlobalErrorBoundaryState {
  error: Error | null;
  errorId: string | null;
}

/**
 * Error Boundary global para proteger la app contra excepciones en renderizado.
 * Reemplaza a `src/app/error.tsx` y `src/app/global-error.tsx` de Next.js.
 */
export class GlobalErrorBoundary extends React.Component<
  GlobalErrorBoundaryProps,
  GlobalErrorBoundaryState
> {
  constructor(props: GlobalErrorBoundaryProps) {
    super(props);
    this.state = { error: null, errorId: null };
  }

  static getDerivedStateFromError(error: Error): Partial<GlobalErrorBoundaryState> {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    const report = reportAppError("GlobalErrorBoundary", error, {
      componentStack: info.componentStack,
    });
    this.setState({ errorId: report.id });
    if (
      typeof window !== "undefined" &&
      !isDevEnvironment() &&
      isChunkLoadErrorMessage(error?.message || "") &&
      canTriggerReload("ErrorBoundary chunk mismatch")
    ) {
      void purgeBrowserCacheStorage().finally(() => {
        window.location.replace(buildCacheBustedUrl(window.location.href, String(Date.now())));
      });
    }
  }

  private handleReset = () => {
    this.setState({ error: null, errorId: null });
  };

  private handleClearCacheAndReload = () => {
    try {
      if (typeof window !== "undefined") {
        sessionStorage.clear();
        window.location.href = "/";
      }
    } catch {
      window.location.reload();
    }
  };

  render() {
    const { error } = this.state;
    if (!error) {
      return this.props.children;
    }

    return (
      <div className="min-h-[100dvh] bg-glass-canvas text-glass-primary flex flex-col items-center justify-center p-4 selection:bg-electricViolet selection:text-white">
        <StealthCard
          tone="glass"
          padding="lg"
          className="w-full max-w-md flex flex-col items-center text-center space-y-5 animate-in fade-in zoom-in-95"
        >
          <div className="w-14 h-14 rounded-[20px] bg-bloodNeon/15 border-0 flex items-center justify-center text-bloodNeon shadow-blood-glow">
            <AlertTriangle className="w-7 h-7 animate-pulse" aria-hidden="true" />
          </div>

          <div className="space-y-2">
            <StealthBadge variant="blood" size="sm">
              Protocolo de recuperación
            </StealthBadge>
            <h1 className="text-xl font-sans font-bold text-glass-primary tracking-[-0.015em]">
              Interrupción en la conexión
            </h1>
            <p className="text-xs font-sans text-glass-muted max-w-xs mx-auto leading-relaxed">
              Se detectó una excepción en la interfaz. El sistema VESSEL evitó el bloqueo y preservó tu sesión.
            </p>
          </div>

          {(this.state.errorId || (isDev() && error.message)) && (
            <StealthCard
              tone="deep"
              padding="sm"
              radius="md"
              elevated={false}
              className="w-full text-left"
            >
              <span className="text-[11px] font-sans font-semibold text-glass-muted block mb-1">
                Diagnóstico técnico
              </span>
              {this.state.errorId && (
                <p className="text-[11px] font-mono text-glass-secondary break-words">
                  Referencia: {this.state.errorId}
                </p>
              )}
              {isDev() && error.message && (
                <p className="text-[11px] font-mono text-glass-muted break-words line-clamp-3 mt-1">
                  {error.message}
                </p>
              )}
            </StealthCard>
          )}

          <div className="w-full flex flex-col gap-2.5 pt-2">
            <StealthButton
              type="button"
              variant="primary"
              onClick={this.handleReset}
              className="w-full"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>Reintentar conexión</span>
            </StealthButton>

            <StealthButton
              type="button"
              variant="secondary"
              onClick={this.handleClearCacheAndReload}
              className="w-full"
            >
              <Radio className="w-4 h-4 text-electricViolet-glow" aria-hidden="true" />
              <span>Reiniciar al radar principal</span>
            </StealthButton>
          </div>
        </StealthCard>
      </div>
    );
  }
}
