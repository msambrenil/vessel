import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { UnlimitedPaywallModal } from "@/components/subscription/UnlimitedPaywallModal";
import { FREE_TIER_LIMITS } from "@/lib/business/freeTierLimits";
import { TRANSLATIONS } from "@/lib/i18n/translations";

const mockCloseUnlimitedModal = vi.fn();
const mockSetUserPlan = vi.fn();
const mockActivateWeekendPass = vi.fn();
const mockActivatePartyPass = vi.fn();
const mockActivateSignalFlash = vi.fn();

let mockUserPlan = "free";
let mockWeekendPass = { isActive: false, expiresAt: null };
let mockPartyPass = { isActive: false, expiresAt: null };
let mockIsUnlimitedModalOpen = true;

vi.mock("@/context/VesselContext", () => ({
  useSettings: () => ({
    isUnlimitedModalOpen: mockIsUnlimitedModalOpen,
    closeUnlimitedModal: mockCloseUnlimitedModal,
    userPlan: mockUserPlan,
    setUserPlan: mockSetUserPlan,
    weekendPass: mockWeekendPass,
    activateWeekendPass: mockActivateWeekendPass,
    appMode: "real",
    t: TRANSLATIONS.es,
    language: "es",
  }),
  useLogistics: () => ({
    partyPass: mockPartyPass,
    activatePartyPass: mockActivatePartyPass,
  }),
  useSignalOptional: () => ({
    activateSignalFlash: mockActivateSignalFlash,
    isSignalBoosted: false,
  }),
}));

describe("Fase 7: Monetización Redefinida (Pases 24h/72h, Destello de Señal & Retiro Cuota 99)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUserPlan = "free";
    mockWeekendPass = { isActive: false, expiresAt: null };
    mockPartyPass = { isActive: false, expiresAt: null };
    mockIsUnlimitedModalOpen = true;
  });

  describe("Constantes de Negocio y Cuotas (FREE_TIER_LIMITS)", () => {
    it("debe activar el tope inteligente por densidad en el radar (50+ perfiles)", () => {
      expect(FREE_TIER_LIMITS.isGridQuotaEnforced).toBe(true);
      expect(FREE_TIER_LIMITS.maxFreeProfilesInMatrix).toBe(50);
    });

    it("debe definir la duración del Pase Noche en 24 horas", () => {
      expect(FREE_TIER_LIMITS.partyPassDurationHours).toBe(24);
    });

    it("debe definir la duración del Pase Finde en 72 horas", () => {
      expect(FREE_TIER_LIMITS.weekendPassDurationHours).toBe(72);
    });

    it("debe definir la duración del Destello de Señal en 30 minutos", () => {
      expect(FREE_TIER_LIMITS.signalFlashDurationMinutes).toBe(30);
    });
  });

  describe("UnlimitedPaywallModal — Selector de 5 Tiers", () => {
    it("debe renderizar los 5 planes: Pase Noche, Pase Finde, Destello, Mensual y Anual", () => {
      render(<UnlimitedPaywallModal />);

      expect(screen.getByTestId("paywall-tier-party")).toBeInTheDocument();
      expect(screen.getByTestId("paywall-tier-weekend")).toBeInTheDocument();
      expect(screen.getByTestId("paywall-tier-flash")).toBeInTheDocument();
      expect(screen.getByTestId("paywall-tier-monthly")).toBeInTheDocument();
      expect(screen.getByTestId("paywall-tier-annual")).toBeInTheDocument();
    });

    it("el Pase Noche debe mostrar $1.99 y 24 hs ilimitadas", () => {
      render(<UnlimitedPaywallModal />);

      const partyBtn = screen.getByTestId("paywall-tier-party");
      expect(partyBtn).toHaveTextContent("$1.99");
      expect(partyBtn).toHaveTextContent(/24 hs ilimitadas/i);
    });

    it("el Pase Finde debe mostrar $2.99 y 72 hs", () => {
      render(<UnlimitedPaywallModal />);

      const weekendBtn = screen.getByTestId("paywall-tier-weekend");
      expect(weekendBtn).toHaveTextContent("$2.99");
      expect(weekendBtn).toHaveTextContent(/72 HS/i);
    });

    it("el Destello de Señal debe mostrar $0.99 y 30 MIN", () => {
      render(<UnlimitedPaywallModal />);

      const flashBtn = screen.getByTestId("paywall-tier-flash");
      expect(flashBtn).toHaveTextContent("$0.99");
      expect(flashBtn).toHaveTextContent(/30 MIN/i);
    });

    it("al seleccionar Destello de Señal, debe permitir avanzar al checkout y mostrar el monto correspondiente", () => {
      render(<UnlimitedPaywallModal />);

      const flashBtn = screen.getByTestId("paywall-tier-flash");
      fireEvent.click(flashBtn);

      const proceedBtn = screen.getByText(/Proceder al pago seguro/i);
      fireEvent.click(proceedBtn);

      expect(screen.getByText(/Confirmar pago de \$0\.99 USD/i)).toBeInTheDocument();
    });

    it("al seleccionar Pase Finde, debe permitir avanzar al checkout y mostrar el monto correspondiente", () => {
      render(<UnlimitedPaywallModal />);

      const weekendBtn = screen.getByTestId("paywall-tier-weekend");
      fireEvent.click(weekendBtn);

      const proceedBtn = screen.getByText(/Proceder al pago seguro/i);
      fireEvent.click(proceedBtn);

      expect(screen.getByText(/Confirmar pago de \$2\.99 USD/i)).toBeInTheDocument();
    });

    it("al seleccionar Pase Noche, debe permitir avanzar al checkout y mostrar el monto correspondiente", () => {
      render(<UnlimitedPaywallModal />);

      const partyBtn = screen.getByTestId("paywall-tier-party");
      fireEvent.click(partyBtn);

      const proceedBtn = screen.getByText(/Proceder al pago seguro/i);
      fireEvent.click(proceedBtn);

      expect(screen.getByText(/Confirmar pago de \$1\.99 USD/i)).toBeInTheDocument();
    });

    it("en modo embedded (/upgrade) renderiza los planes y comparativa incluso si isUnlimitedModalOpen es false", () => {
      mockIsUnlimitedModalOpen = false;
      render(<UnlimitedPaywallModal embedded={true} onClose={vi.fn()} />);

      expect(screen.getByTestId("paywall-plan-comparison")).toBeInTheDocument();
      expect(screen.getByTestId("paywall-tier-party")).toBeInTheDocument();
      expect(screen.getByTestId("paywall-tier-annual")).toBeInTheDocument();
    });

    it("preselecciona el plan cuando recibe ?tier=flash en la URL", () => {
      mockIsUnlimitedModalOpen = false;
      window.history.replaceState({}, "", "/upgrade?tier=flash");
      render(<UnlimitedPaywallModal embedded={true} onClose={vi.fn()} />);

      expect(screen.getByText(/Proceder al pago seguro \(\$0\.99\)/i)).toBeInTheDocument();
      window.history.replaceState({}, "", "/");
    });
  });
});
