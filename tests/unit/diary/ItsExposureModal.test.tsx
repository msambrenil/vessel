import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import type { SupportedLanguage } from "@/types/vessel";

let mockLanguage: SupportedLanguage = "es";

vi.mock("@/context/domains/DiaryContext", () => ({
  useDiary: () => ({
    isItsExposureModalOpen: false,
    closeItsExposureModal: vi.fn(),
    sendAnonymousItsAlert: vi.fn(),
    diaryEntries: [],
  }),
}));

vi.mock("@/context/domains/SettingsContext", () => ({
  useSettings: () => ({
    language: mockLanguage,
  }),
}));

vi.mock("@/lib/version/systemControlService", () => ({
  getSystemControlState: vi.fn().mockResolvedValue({
    featureFlags: { anonymousStiAlertEnabled: true },
  }),
  subscribeToSystemControl: vi.fn().mockReturnValue(() => {}),
}));

import { ItsExposureModal } from "@/components/diary/ItsExposureModal";

describe("ItsExposureModal — Ruta embebida /diary/exposure, ETS y Português BR", () => {
  beforeEach(() => {
    mockLanguage = "es";
    vi.clearAllMocks();
  });

  it("renderiza correctamente cuando embedded=true aunque isItsExposureModalOpen sea false", async () => {
    render(<ItsExposureModal embedded={true} onClose={vi.fn()} />);

    await waitFor(() => {
      expect(screen.getByText(/Aviso anónimo ETS/i)).toBeInTheDocument();
    });
    expect(screen.getByTestId("subroute-glass-header")).toBeInTheDocument();
    expect(
      screen.getByText(/1. Diagnóstico o Sospecha Clínica:/i)
    ).toBeInTheDocument();
    const sectionHeading = screen.getByText(/1. Diagnóstico o Sospecha Clínica:/i);
    expect(sectionHeading.closest(".max-w-\\[2200px\\]")).not.toBeNull();
  });

  it("muestra textos en português brasileiro cuando language es 'pt'", async () => {
    mockLanguage = "pt";
    render(<ItsExposureModal embedded={true} onClose={vi.fn()} />);

    await waitFor(() => {
      expect(screen.getByText(/Aviso anônimo de IST/i)).toBeInTheDocument();
    });
    expect(
      screen.getByText(/1. Diagnóstico ou suspeita clínica:/i)
    ).toBeInTheDocument();
  });
});
