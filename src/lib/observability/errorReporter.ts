export interface AppErrorReport {
  id: string;
  scope: string;
  message: string;
  stack?: string;
  timestamp: string;
  meta?: Record<string, unknown>;
}

const MAX_CAPTURED_ERRORS = 50;
const capturedErrors: AppErrorReport[] = [];

export function reportAppError(
  scope: string,
  error: unknown,
  meta?: Record<string, unknown>
): AppErrorReport {
  const errObj = error instanceof Error ? error : new Error(String(error ?? "Unknown error"));
  const report: AppErrorReport = {
    id: `err_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    scope,
    message: errObj.message,
    stack: errObj.stack,
    timestamp: new Date().toISOString(),
    meta,
  };

  capturedErrors.unshift(report);
  if (capturedErrors.length > MAX_CAPTURED_ERRORS) {
    capturedErrors.length = MAX_CAPTURED_ERRORS;
  }

  console.error(`[VESSEL:${scope}] (${report.id})`, errObj.message, meta ?? "");
  return report;
}

export function getCapturedAppErrors(): readonly AppErrorReport[] {
  return capturedErrors;
}

export function clearCapturedAppErrors(): void {
  capturedErrors.length = 0;
}
