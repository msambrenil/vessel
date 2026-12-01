import { describe, it, expect, beforeEach, vi } from "vitest";
import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import {
  DEFAULT_COMMUNITY_ANNOUNCEMENTS,
  getCommunityAnnouncements,
  isAnnouncementVisibleNow,
  republishCommunityAnnouncement,
  sanitizeAnnouncementUrl,
} from "@/lib/announcements/communityAnnouncementService";
import { CommunityAnnouncementBanner } from "@/components/announcements/CommunityAnnouncementBanner";
import { AnnouncementsManagementTab } from "@/components/admin/tabs/AnnouncementsManagementTab";
import type { StaffMember } from "@/types/admin";

const MOCK_STAFF: StaffMember = {
  id: "staff-admin-1",
  name: "Admin Test",
  email: "admin@vessel.network",
  role: "superadmin",
  isActive: true,
  createdAt: "2026-01-01T00:00:00.000Z",
  lastLoginAt: "2026-12-01T00:00:00.000Z",
};

describe("Community Announcements — Servicio, Banner y Gestión Admin", () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.clearAllMocks();
  });

  describe("sanitizeAnnouncementUrl", () => {
    it("acepta URLs https/http y rutas internas relativas seguras, rechazando javascript: y //", () => {
      expect(
        sanitizeAnnouncementUrl("https://www.argentina.gob.ar/salud/vih-sida")
      ).toBe("https://www.argentina.gob.ar/salud/vih-sida");
      expect(sanitizeAnnouncementUrl("http://example.org/info")).toBe(
        "http://example.org/info"
      );
      expect(sanitizeAnnouncementUrl("/safety")).toBe("/safety");

      expect(sanitizeAnnouncementUrl("javascript:alert(1)")).toBeUndefined();
      expect(sanitizeAnnouncementUrl("//evil.example.com")).toBeUndefined();
      expect(sanitizeAnnouncementUrl("data:text/html,hi")).toBeUndefined();
      expect(sanitizeAnnouncementUrl("   ")).toBeUndefined();
    });
  });

  describe("isAnnouncementVisibleNow", () => {
    const base = DEFAULT_COMMUNITY_ANNOUNCEMENTS[0];

    it("evalúa estado activo y rango de fechas correctamente", () => {
      expect(isAnnouncementVisibleNow(base, "2026-12-01")).toBe(true);
      expect(
        isAnnouncementVisibleNow({ ...base, isActive: false }, "2026-12-01")
      ).toBe(false);
      expect(
        isAnnouncementVisibleNow(
          { ...base, startsAt: "2026-12-05" },
          "2026-12-01"
        )
      ).toBe(false);
      expect(
        isAnnouncementVisibleNow(
          { ...base, endsAt: "2026-11-30" },
          "2026-12-01"
        )
      ).toBe(false);
      expect(
        isAnnouncementVisibleNow(
          { ...base, startsAt: "2026-12-01", endsAt: "2026-12-02" },
          "2026-12-01"
        )
      ).toBe(true);
    });
  });

  describe("CommunityAnnouncementBanner", () => {
    it("renderiza el anuncio del Día Mundial del VIH con imagen, negritas seguras, CTA externo y descarte por revisión", async () => {
      const { rerender } = render(
        <CommunityAnnouncementBanner placement="radar" language="es" />
      );

      const banner = screen.getByTestId("community-announcement-banner");
      expect(banner).toBeInTheDocument();
      expect(banner).toHaveTextContent("Hoy es el Día Mundial del VIH");

      // Negrita segura sin dangerouslySetInnerHTML
      const strongEl = banner.querySelector("strong");
      expect(strongEl?.textContent).toBe("I = I:");

      // Imagen ilustrativa
      const img = banner.querySelector("img");
      expect(img).toHaveAttribute("src", "/announcements/world-hiv-day.jpg");

      // CTA externo seguro
      const cta = screen.getByTestId("community-announcement-cta");
      expect(cta).toHaveAttribute(
        "href",
        "https://www.argentina.gob.ar/salud/vih-sida"
      );
      expect(cta).toHaveAttribute("target", "_blank");
      expect(cta).toHaveAttribute("rel", "noopener noreferrer");

      // Cerrar lo oculta y persiste
      fireEvent.click(screen.getByTestId("community-announcement-dismiss-btn"));
      expect(
        screen.queryByTestId("community-announcement-banner")
      ).not.toBeInTheDocument();

      // Re-publicar (incrementa revision) vuelve a mostrarlo
      await republishCommunityAnnouncement("world-hiv-day-2026", MOCK_STAFF);
      rerender(<CommunityAnnouncementBanner placement="radar" language="es" />);
      await waitFor(() => {
        expect(
          screen.getByTestId("community-announcement-banner")
        ).toBeInTheDocument();
      });
    });
  });

  describe("AnnouncementsManagementTab (Admin)", () => {
    it("permite listar, crear con enlace, pausar y eliminar anuncios comunitarios", async () => {
      render(<AnnouncementsManagementTab currentStaff={MOCK_STAFF} />);

      expect(
        screen.getByTestId("admin-announcement-row-world-hiv-day-2026")
      ).toBeInTheDocument();

      // Crear nuevo anuncio
      fireEvent.click(screen.getByTestId("admin-new-announcement-btn"));

      fireEvent.change(screen.getByTestId("announcement-title-input"), {
        target: { value: "Jornada de Testeo Rápido en CABA" },
      });
      fireEvent.change(screen.getByTestId("announcement-bullets-input"), {
        target: { value: "Test gratuito y confidencial en 15 minutos." },
      });
      fireEvent.change(screen.getByTestId("announcement-url-input"), {
        target: { value: "https://www.argentina.gob.ar/salud/vih-sida" },
      });

      fireEvent.click(screen.getByTestId("announcement-save-btn"));

      await waitFor(() => {
        const list = getCommunityAnnouncements();
        expect(
          list.some((a) => a.title === "Jornada de Testeo Rápido en CABA")
        ).toBe(true);
      });

      // Toggle activar/pausar del anuncio por defecto
      const switchBtn = screen.getByRole("switch", {
        name: /Activar o pausar Hoy es el Día Mundial del VIH/i,
      });
      fireEvent.click(switchBtn);
      await waitFor(() => {
        const hiv = getCommunityAnnouncements().find(
          (a) => a.id === "world-hiv-day-2026"
        );
        expect(hiv?.isActive).toBe(false);
      });

      // Eliminar anuncio por defecto mediante ConfirmDialog
      fireEvent.click(
        screen.getByTestId("admin-delete-announcement-world-hiv-day-2026")
      );
      const confirmBtn = screen.getByRole("button", { name: /^Eliminar$/i });
      fireEvent.click(confirmBtn);

      await waitFor(() => {
        const list = getCommunityAnnouncements();
        expect(list.some((a) => a.id === "world-hiv-day-2026")).toBe(false);
      });
    });
  });
});
