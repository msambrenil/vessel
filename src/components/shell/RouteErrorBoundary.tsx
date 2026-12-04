import React from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { BrutalistButton, StealthCard } from "@/components/ui";
import { reportAppError } from "@/lib/observability/errorReporter";
import { isDev } from "@/lib/env";

interface RouteErrorBoundaryProps {
  children: React.ReactNode;
  scope?: string;
  resetKey?: string;
}

interface RouteErrorBoundaryState {
  error: Error | null;
  errorId: string | null;
}

/**
 * Error Boundary granular por ruta o módulo administrativo para aislar fallos de renderizado
 * sin derribar la navegación principal ni la sesión del usuario.
 */
export class RouteErrorBoundary extends React.Component<
  RouteErrorBoundaryProps,
  RouteErrorBoundaryState
> {
  constructor(props: RouteErrorBoundaryProps) {
    super(props);
    this.state = { error: null, errorId: null };
  }

  static getDerivedStateFromError(error: Error): Partial<RouteErrorBoundaryState> {
    return { error };
  }

  componentDidUpdate(prevProps: RouteErrorBoundaryProps): void {
    if (this.state.error && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ error: null, errorId: null });
    }
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    const report = reportAppError(this.props.scope || "RouteErrorBoundary", error, {
      componentStack: info.componentStack,
    });
    this.setState({ errorId: report.id });
  }

  private handleRetry = () => {
    this.setState({ error: null, errorId: null });
  };

  render() {
    const { error, errorId } = this.state;
    if (!error) {
      return this.props.children;
    }

    return (
      <div className="w-full py-8 px-4 flex items-center justify-center">
        <StealthCard
          tone="glass"
          padding="lg"
          className="w-full max-w-md flex flex-col items-center text-center space-y-4"
        >
          <div className="w-12 h-12 rounded-2xl bg-bloodNeon/15 flex items-center justify-center text-bloodNeon">
            <AlertTriangle className="w-6 h-6" aria-hidden="true" />
          </div>

          <div className="space-y-1.5">
            <h2 className="text-base font-sans font-bold text-glass-primary">
              No pudimos cargar esta sección
            </h2>
            <p className="text-xs font-sans text-glass-muted leading-relaxed">
              Ocurrió un error inesperado al renderizar este módulo. Tu sesión sigue activa.
            </p>
            {errorId && (
              <p className="text-[11px] font-mono text-glass-muted">
                Código: {errorId}
              </p>
            )}
            {isDev() && error.message && (
              <p className="text-[11px] font-mono text-bloodNeon break-words pt-1">
                {error.message}
              </p>
            )}
          </div>

          <BrutalistButton
            type="button"
            variant="primary"
            onClick={this.handleRetry}
            className="w-full"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>Reintentar sección</span>
          </BrutalistButton>
        </StealthCard>
      </div>
    );
  }
}
