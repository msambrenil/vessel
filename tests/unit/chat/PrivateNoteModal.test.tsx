import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { PrivateNoteModal } from "@/components/chat/PrivateNoteModal";
import { VesselProfile } from "@/types/vessel";
import { MOCK_PROFILES } from "@/data/mockProfiles";

const mockSaveProfileDossier = vi.fn();
const mockGetProfileDossier = vi.fn();

vi.mock("@/context/VesselContext", () => ({
  useDiary: () => ({
    getProfileDossier: mockGetProfileDossier,
    saveProfileDossier: mockSaveProfileDossier,
  }),
  useSettings: () => ({
    language: "es",
  }),
}));

vi.mock("@/lib/audio/SubBassAudioEngine", () => ({
  audioEngine: {
    playPulse: vi.fn(),
    playSubBass: vi.fn(),
  },
}));

describe("PrivateNoteModal", () => {
  const sampleProfile: VesselProfile = {
    ...MOCK_PROFILES[0],
    id: "user-jonathan-1",
    codename: "JONATHAN",
  };

  beforeEach(() => {
    vi.clearAllMocks();
    mockGetProfileDossier.mockReturnValue({
      customAlias: "Joni Palermo",
      privateNotes: "Muy buena onda",
      rating: 4,
      redFlags: [],
      greenFlags: ["Buena onda ⚡"],
    });
  });

  it("renderiza el modal con el usuario ya preseleccionado y sus datos cargados", () => {
    render(
      <PrivateNoteModal
        isOpen={true}
        onClose={vi.fn()}
        profile={sampleProfile}
      />
    );

    expect(screen.getByText("Nota Privada")).toBeInTheDocument();
    expect(screen.getByText(/Anotaciones confidenciales sobre JONATHAN/i)).toBeInTheDocument();
    expect(screen.getByDisplayValue("Joni Palermo")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Muy buena onda")).toBeInTheDocument();
  });

  it("permite modificar y guardar la nota privada llamando a saveProfileDossier", () => {
    const handleClose = vi.fn();
    render(
      <PrivateNoteModal
        isOpen={true}
        onClose={handleClose}
        profile={sampleProfile}
      />
    );

    const notesTextarea = screen.getByDisplayValue("Muy buena onda");
    fireEvent.change(notesTextarea, { target: { value: "Muy buena onda y tiene lugar impecable" } });

    const saveBtn = screen.getByRole("button", { name: /Guardar Nota Privada/i });
    fireEvent.click(saveBtn);

    expect(mockSaveProfileDossier).toHaveBeenCalledWith(
      "user-jonathan-1",
      expect.objectContaining({
        privateNotes: "Muy buena onda y tiene lugar impecable",
        customAlias: "Joni Palermo",
      })
    );
  });
});
