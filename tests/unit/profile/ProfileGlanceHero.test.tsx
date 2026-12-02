import { describe, it, expect, vi } from "vitest";
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { ProfileGlanceHero } from "@/components/profile/ProfileGlanceHero";
import { TRANSLATIONS } from "@/lib/i18n/translations";
import type { VesselProfile } from "@/types/vessel";

const baseProfile: VesselProfile = {
  id: "hero-profile-1",
  codename: "MAYCO",
  age: 29,
  showAge: true,
  role: "Versatile",
  heightCm: 178,
  weightKg: 74,
  bodyArchetype: "Atlético",
  hosting: "Me muevo / voy",
  tagline: "Disponible",
  yoSoy: "Atlético / Deportista",
  mobility: "Me muevo / voy",
  bodyState: "open",
  distanceMeters: 400,
  intensity: 3,
  avatarUrl: "",
  galleryUrls: [],
  statement: "Disponible",
  desires: [],
  intentions: [],
  boundaries: [],
  kinks: [],
  hivStatus: "VIH Negativo",
  healthStatus: { prep: false, testedDate: "", details: "" },
  verification: {
    isVerified: true,
    hasFacialPrivacy: false,
    badgeLabel: "Verificado",
    trustScore: 95,
  },
  respectScore: 90,
  isAntiGhost: true,
  totalEncountersVerified: 2,
  privateVault: [],
  testimonials: [],
  coordinates: { lat: -34.6, lng: -58.4 },
};

describe("ProfileGlanceHero — Monograma y Cero /placeholder-avatar.png", () => {
  it("renderiza monograma Cinema cuando no hay fotos válidas ni /placeholder-avatar.png", () => {
    render(
      <ProfileGlanceHero
        profile={{ ...baseProfile, avatarUrl: "/placeholder-avatar.png" }}
        photos={["/placeholder-avatar.png"]}
        selectedPhotoIdx={0}
        setSelectedPhotoIdx={vi.fn()}
        prevPhoto={vi.fn()}
        nextPhoto={vi.fn()}
        language="es"
        t={TRANSLATIONS.es}
      />
    );

    const monogram = screen.getByTestId("hero-monogram-fallback");
    expect(monogram).toHaveTextContent("MA");
    expect(document.querySelector('img[src="/placeholder-avatar.png"]')).toBeNull();
  });

  it("cambia limpiamente a monograma cuando falla la carga de la foto (onError)", () => {
    render(
      <ProfileGlanceHero
        profile={{ ...baseProfile, avatarUrl: "https://broken.example.com/photo.jpg" }}
        photos={["https://broken.example.com/photo.jpg"]}
        selectedPhotoIdx={0}
        setSelectedPhotoIdx={vi.fn()}
        prevPhoto={vi.fn()}
        nextPhoto={vi.fn()}
        language="es"
        t={TRANSLATIONS.es}
      />
    );

    const img = screen.getByAltText("MAYCO");
    expect(img).toHaveAttribute("referrerpolicy", "no-referrer");
    fireEvent.error(img);

    expect(screen.getByTestId("hero-monogram-fallback")).toHaveTextContent("MA");
  });
});
