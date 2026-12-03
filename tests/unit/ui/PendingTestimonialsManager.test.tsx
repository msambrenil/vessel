import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { PendingTestimonialsManager } from "@/components/account/PendingTestimonialsManager";
import { TRANSLATIONS } from "@/lib/i18n/translations";

const mockApproveTestimonial = vi.fn();
const mockToggleTestimonialVisibility = vi.fn();
const mockRejectTestimonial = vi.fn();

const sampleTestimonials = [
  {
    id: "t-pending-1",
    authorId: "u-2",
    authorCodename: "VALENTIN_MACRO",
    authorAvatar: "https://example.com/valentin.jpg",
    content: "Excelente anfitrión y súper puntual.",
    createdAt: "2026-11-28",
    validationMethod: "pin" as const,
    tags: ["Puntual"],
    status: "pending" as const,
  },
  {
    id: "t-approved-1",
    authorId: "u-3",
    authorCodename: "AMBER_PULSE",
    authorAvatar: "https://example.com/amber.jpg",
    content: "Todo claro desde el inicio, gran encuentro.",
    createdAt: "2026-11-20",
    validationMethod: "geofencing" as const,
    status: "approved" as const,
  },
  {
    id: "t-hidden-1",
    authorId: "u-4",
    authorCodename: "NOCTURNO_BA",
    content: "Buen trato, prefiero dejarlo privado.",
    createdAt: "2026-11-15",
    validationMethod: "pin" as const,
    status: "hidden" as const,
  },
];

let mockTestimonials = [...sampleTestimonials];

vi.mock("@/context/VesselContext", () => ({
  useDiary: () => ({
    myReceivedTestimonials: mockTestimonials,
    approveTestimonial: mockApproveTestimonial,
    toggleTestimonialVisibility: mockToggleTestimonialVisibility,
    rejectTestimonial: mockRejectTestimonial,
  }),
  useAuth: () => ({
    myProfile: {
      id: "user-me",
      codename: "LUCAS_BA",
      totalEncountersVerified: 4,
    },
  }),
  useSettings: () => ({
    language: "es" as const,
    t: TRANSLATIONS.es,
  }),
}));

vi.mock("@/lib/audio/SubBassAudioEngine", () => ({
  audioEngine: {
    playPulse: vi.fn(),
    playSubBass: vi.fn(),
    playSignalSent: vi.fn(),
  },
}));

describe("PendingTestimonialsManager", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockTestimonials = [...sampleTestimonials];
  });

  it("muestra las 2 pestañas simplificadas ('Por aprobar' y 'Recibidos') y permite publicar o descartar un testimonio pendiente", () => {
    render(<PendingTestimonialsManager />);

    expect(screen.getByTestId("testimonials-tab-pending")).toBeInTheDocument();
    expect(screen.getByTestId("testimonials-tab-received")).toBeInTheDocument();
    expect(screen.getByText("VALENTIN_MACRO")).toBeInTheDocument();

    fireEvent.click(screen.getByTestId("approve-testimonial-t-pending-1"));
    expect(mockApproveTestimonial).toHaveBeenCalledWith("me", "t-pending-1", true);

    fireEvent.click(screen.getByTestId("keep-private-testimonial-t-pending-1"));
    expect(mockApproveTestimonial).toHaveBeenCalledWith("me", "t-pending-1", false);

    fireEvent.click(screen.getByTestId("reject-testimonial-t-pending-1"));
    expect(mockRejectTestimonial).toHaveBeenCalledWith("me", "t-pending-1");
  });

  it("unifica públicos y privados en 'Recibidos' con switch de visibilidad y botón de eliminar", () => {
    render(<PendingTestimonialsManager />);

    fireEvent.click(screen.getByTestId("testimonials-tab-received"));

    expect(screen.getByText("AMBER_PULSE")).toBeInTheDocument();
    expect(screen.getByText("NOCTURNO_BA")).toBeInTheDocument();
    expect(screen.getByText("Público")).toBeInTheDocument();
    expect(screen.getByText("Solo privado")).toBeInTheDocument();

    const visibilitySwitch = screen.getByRole("switch", {
      name: /Visible en mi perfil \(AMBER_PULSE\)/i,
    });
    expect(visibilitySwitch).toHaveAttribute("aria-checked", "true");
    fireEvent.click(visibilitySwitch);
    expect(mockToggleTestimonialVisibility).toHaveBeenCalledWith("me", "t-approved-1");

    fireEvent.click(screen.getByTestId("delete-testimonial-t-hidden-1"));
    expect(mockRejectTestimonial).toHaveBeenCalledWith("me", "t-hidden-1");
  });

  it("abre directamente la pestaña 'Recibidos' si no hay testimonios pendientes", () => {
    mockTestimonials = sampleTestimonials.filter((item) => item.status !== "pending");
    render(<PendingTestimonialsManager />);

    expect(screen.getByText("AMBER_PULSE")).toBeInTheDocument();
    expect(screen.getByText("NOCTURNO_BA")).toBeInTheDocument();
  });
});
