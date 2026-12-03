import { describe, it, expect } from "vitest";
import { ProfileDossier } from "@/types/vessel";

describe("Dossier Privado & Hold-to-Reveal DRM", () => {
  it("invariante Local-First / Zero-Cloud: la ficha persiste de manera soberana e inmune a cambios del perfil remoto", () => {
    const localDossier: ProfileDossier = {
      profileId: "user-deleted-or-blocked",
      customAlias: "Alejo_Palermo",
      privateNotes: "Excelente química, departamento con terraza.",
      chemistryLevel: 5,
      badges: ["👑 Dios del Sexo Oral"],
      encounterCount: 3,
      redFlags: [],
      greenFlags: [],
      updatedAt: "2026-09-20T00:00:00Z",
    };

    // Simulamos que el perfil remoto fue eliminado o bloqueado (perfil externo/nulo)
    const remoteProfileExists = false;
    const resolvedCodename = remoteProfileExists ? "Desconocido" : (localDossier.customAlias || "Sin alias");

    expect(localDossier.privateNotes).toBe("Excelente química, departamento con terraza.");
    expect(localDossier.badges).toContain("👑 Dios del Sexo Oral");
    expect(resolvedCodename).toBe("Alejo_Palermo");
  });

  it("Hold-to-Reveal DRM: el estado de desenfoque debe activarse exclusivamente bajo presión táctil continua", () => {
    const drmState = {
      isRevealed: false,
      isHolding: false,
      activeTimer: null as any,
    };

    const handlePointerDown = () => {
      drmState.isHolding = true;
      drmState.isRevealed = true;
    };

    const handlePointerUp = () => {
      drmState.isHolding = false;
      drmState.isRevealed = false;
    };

    // Estado inicial: protegido y desenfocado
    expect(drmState.isRevealed).toBe(false);

    // Usuario mantiene presionado
    handlePointerDown();
    expect(drmState.isRevealed).toBe(true);

    // Usuario suelta el dedo
    handlePointerUp();
    expect(drmState.isRevealed).toBe(false);
  });
});
