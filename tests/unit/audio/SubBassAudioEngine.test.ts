import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";

describe("SubBassAudioEngine — Silencio Editorial + 5 Señales Orgánicas & Háptica", () => {
  const originalVibrate = navigator.vibrate;
  let vibrateMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vibrateMock = vi.fn().mockReturnValue(true);
    Object.defineProperty(navigator, "vibrate", {
      value: vibrateMock,
      configurable: true,
      writable: true,
    });
    audioEngine.setMuted(false);
    audioEngine.setHapticsEnabled(true);
  });

  afterEach(() => {
    (audioEngine as unknown as { ctx: unknown }).ctx = null;
    Object.defineProperty(navigator, "vibrate", {
      value: originalVibrate,
      configurable: true,
      writable: true,
    });
    vi.restoreAllMocks();
  });

  it("debe activar y desactivar correctamente el estado de mute y hápticos", () => {
    audioEngine.setMuted(true);
    expect(audioEngine.getIsMuted()).toBe(true);
    audioEngine.setMuted(false);
    expect(audioEngine.getIsMuted()).toBe(false);

    audioEngine.setHapticsEnabled(false);
    expect(audioEngine.getHapticsEnabled()).toBe(false);
    audioEngine.setHapticsEnabled(true);
    expect(audioEngine.getHapticsEnabled()).toBe(true);
  });

  it("debe invocar navigator.vibrate con micro-vibración en triggerTacticalPulse", () => {
    audioEngine.triggerTacticalPulse();
    expect(vibrateMock).toHaveBeenCalledWith(12);
  });

  it("debe invocar navigator.vibrate con patrón tipo zumbido intermitente en triggerNudgeHaptic", () => {
    audioEngine.triggerNudgeHaptic();
    expect(vibrateMock).toHaveBeenCalledWith([70, 45, 70, 45, 120]);
  });

  it("debe ejecutar vibración háptica de zumbido al recibir un nudge entrante (playNudgeReceived)", () => {
    audioEngine.playNudgeReceived();
    expect(vibrateMock).toHaveBeenCalledWith([70, 45, 70, 45, 120]);
  });

  it("debe invocar navigator.vibrate con doble pulso en triggerWarningHaptic", () => {
    audioEngine.triggerWarningHaptic();
    expect(vibrateMock).toHaveBeenCalledWith([20, 35, 20]);
  });

  it("debe invocar navigator.vibrate con ráfaga SOS en triggerEmergencyBurst", () => {
    audioEngine.triggerEmergencyBurst();
    expect(vibrateMock).toHaveBeenCalledWith([80, 40, 80, 40, 120]);
  });

  it("no debe invocar navigator.vibrate cuando los hápticos están deshabilitados", () => {
    audioEngine.setHapticsEnabled(false);
    audioEngine.triggerTacticalPulse();
    audioEngine.playRadarPing();
    expect(vibrateMock).not.toHaveBeenCalled();
  });

  it("debe disparar respuesta háptica stealth incluso si el audio está silenciado (isMuted = true)", () => {
    audioEngine.setMuted(true);
    audioEngine.playPulse();
    expect(vibrateMock).toHaveBeenCalledWith(10);
  });

  it("mantiene las micro-interacciones de UI en silencio acústico (cero osciladores Web Audio, solo háptica)", () => {
    const fakeOsc = {
      type: "sine",
      frequency: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
      connect: vi.fn(),
      start: vi.fn(),
      stop: vi.fn(),
    };
    const fakeCtx = {
      currentTime: 0,
      state: "running",
      createOscillator: vi.fn(() => fakeOsc),
      createBiquadFilter: vi.fn(),
      createGain: vi.fn(),
      destination: {},
    };
    (audioEngine as unknown as { ctx: unknown }).ctx = fakeCtx;

    audioEngine.playPulse();
    audioEngine.playRadarPing();
    audioEngine.playSubBass(60, 0.3);
    audioEngine.playStateSwitch("open");

    expect(fakeCtx.createOscillator).not.toHaveBeenCalled();
    expect(vibrateMock).toHaveBeenCalled();
  });

  it("sintetiza las 5 señales orgánicas con Web Audio API (sin sawtooth ni MP3 externos)", () => {
    const createdTypes: OscillatorType[] = [];
    const createMockOsc = () => {
      const osc = {
        type: "sine" as OscillatorType,
        frequency: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
        connect: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
      };
      return new Proxy(osc, {
        set(target, prop, value) {
          if (prop === "type") createdTypes.push(value as OscillatorType);
          (target as Record<string | symbol, unknown>)[prop] = value;
          return true;
        },
      });
    };

    const fakeCtx = {
      currentTime: 1,
      state: "running",
      createOscillator: vi.fn(createMockOsc),
      createBiquadFilter: vi.fn(() => ({
        type: "lowpass",
        frequency: { setValueAtTime: vi.fn() },
        connect: vi.fn(),
      })),
      createGain: vi.fn(() => ({
        gain: {
          setValueAtTime: vi.fn(),
          linearRampToValueAtTime: vi.fn(),
          exponentialRampToValueAtTime: vi.fn(),
        },
        connect: vi.fn(),
      })),
      destination: {},
    };
    (audioEngine as unknown as { ctx: unknown }).ctx = fakeCtx;

    audioEngine.playMessageReceived(); // 2 notes
    audioEngine.playMessageSent(); // 1 note
    audioEngine.playPulseMatch(); // 2 notes
    audioEngine.playMilestoneConfirm(); // 3 notes
    audioEngine.playSoftAlert(); // 2 notes

    expect(fakeCtx.createOscillator).toHaveBeenCalledTimes(10);
    expect(createdTypes.every((t) => t === "sine" || t === "triangle")).toBe(true);
    expect(createdTypes).not.toContain("sawtooth");
  });

  it("no sintetiza osciladores en las 5 señales cuando isMuted es true, pero conserva la háptica", () => {
    const fakeCtx = {
      currentTime: 0,
      state: "running",
      createOscillator: vi.fn(),
    };
    (audioEngine as unknown as { ctx: unknown }).ctx = fakeCtx;

    audioEngine.setMuted(true);
    audioEngine.playMessageReceived();
    audioEngine.playMessageSent();
    audioEngine.playPulseMatch();
    audioEngine.playMilestoneConfirm();
    audioEngine.playSoftAlert();

    expect(fakeCtx.createOscillator).not.toHaveBeenCalled();
    expect(vibrateMock).toHaveBeenCalledTimes(5);
  });

  it("debe invocar patrones táctiles diferenciados según el evento acústico", () => {
    audioEngine.playSuccess();
    expect(vibrateMock).toHaveBeenCalledWith([12, 50, 18]);

    audioEngine.playError();
    expect(vibrateMock).toHaveBeenCalledWith([30, 40, 30]);

    audioEngine.playSignalSent();
    expect(vibrateMock).toHaveBeenCalledWith([20, 30, 45]);
  });

  it("debe gestionar la suscripción reactiva y el desbloqueo gestual de Web Audio API", async () => {
    let unlockedState = false;
    const unsubscribe = audioEngine.subscribeAudioUnlocked((unlocked) => {
      unlockedState = unlocked;
    });

    expect(typeof unlockedState).toBe("boolean");

    const success = await audioEngine.unlockAudioOnUserGesture();
    expect(typeof success).toBe("boolean");
    expect(audioEngine.getIsAudioUnlocked()).toBe(unlockedState);

    unsubscribe();
  });

  it("debe gestionar el ciclo de vida en segundo plano (suspendAudioOnHidden / resumeAudioOnVisible)", async () => {
    await expect(audioEngine.suspendAudioOnHidden()).resolves.toBeUndefined();
    await expect(audioEngine.resumeAudioOnVisible()).resolves.toBeUndefined();
  });

  it("debe invocar los patrones hápticos contextuales (Encounter Imminent y Safety Alert)", () => {
    audioEngine.triggerEncounterImminentHaptic();
    expect(vibrateMock).toHaveBeenCalledWith([20, 40, 20]);

    audioEngine.triggerSafetyAlertHaptic();
    expect(vibrateMock).toHaveBeenCalledWith([40, 60, 80]);

    audioEngine.playEncounterImminent();
    expect(vibrateMock).toHaveBeenCalledWith([20, 40, 20]);

    audioEngine.playSafetyAlert();
    expect(vibrateMock).toHaveBeenCalledWith([40, 60, 80]);
  });

  it("retorna false en initAudioWorklet al haber migrado 100% a síntesis orgánica nativa", async () => {
    const isLoaded = await audioEngine.initAudioWorklet();
    expect(isLoaded).toBe(false);
    expect(audioEngine.getIsWorkletLoaded()).toBe(false);
  });
});
