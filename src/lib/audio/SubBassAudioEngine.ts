// Web Audio API organic acoustic synthesizer & tactile haptic engine for VESSEL
// Architecture: Editorial Silence on UI controls + 5 discreet, warm organic tones (260Hz–660Hz)

interface ToneNoteOptions {
  type?: OscillatorType;
  startFreq: number;
  endFreq: number;
  startTimeOffset?: number;
  duration: number;
  peakGain: number;
  attack?: number;
  cutoffHz?: number;
}

class SubBassAudioEngine {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private hapticsEnabled: boolean = true;
  private isAudioUnlocked: boolean = false;
  private unlockListeners: ((unlocked: boolean) => void)[] = [];
  private hasAttachedGestureListeners: boolean = false;
  private hasAttachedVisibilityListener: boolean = false;

  constructor() {
    if (typeof window !== "undefined") {
      this.attachAutoUnlockListeners();
      this.attachVisibilityLifecycleListeners();
    }
  }

  public getIsAudioUnlocked(): boolean {
    return this.isAudioUnlocked;
  }

  public getIsWorkletLoaded(): boolean {
    return false;
  }

  public subscribeAudioUnlocked(callback: (unlocked: boolean) => void): () => void {
    this.unlockListeners.push(callback);
    callback(this.isAudioUnlocked);
    return () => {
      this.unlockListeners = this.unlockListeners.filter((cb) => cb !== callback);
    };
  }

  public attachAutoUnlockListeners() {
    if (typeof window === "undefined" || this.hasAttachedGestureListeners) return;
    this.hasAttachedGestureListeners = true;

    const unlockHandler = () => {
      this.unlockAudioOnUserGesture().then((success) => {
        if (success) {
          window.removeEventListener("pointerdown", unlockHandler, true);
          window.removeEventListener("touchstart", unlockHandler, true);
          window.removeEventListener("keydown", unlockHandler, true);
        }
      });
    };

    window.addEventListener("pointerdown", unlockHandler, { capture: true, passive: true });
    window.addEventListener("touchstart", unlockHandler, { capture: true, passive: true });
    window.addEventListener("keydown", unlockHandler, { capture: true, passive: true });
  }

  public attachVisibilityLifecycleListeners(): void {
    if (typeof document === "undefined" || this.hasAttachedVisibilityListener) return;
    this.hasAttachedVisibilityListener = true;

    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") {
        this.suspendAudioOnHidden();
      } else if (document.visibilityState === "visible") {
        this.resumeAudioOnVisible();
      }
    });
  }

  public async suspendAudioOnHidden(): Promise<void> {
    if (this.ctx && this.ctx.state === "running") {
      try {
        await this.ctx.suspend();
      } catch {}
    }
  }

  public async resumeAudioOnVisible(): Promise<void> {
    if (this.ctx && this.ctx.state === "suspended" && this.isAudioUnlocked) {
      try {
        await this.ctx.resume();
      } catch {}
    }
  }

  public async unlockAudioOnUserGesture(): Promise<boolean> {
    if (typeof window === "undefined") return false;
    this.initContext();
    if (!this.ctx) return false;

    try {
      if (this.ctx.state === "suspended") {
        await this.ctx.resume();
      }

      // iOS Safari silent buffer ping to unlock hardware audio route
      const silentBuffer = this.ctx.createBuffer(1, 1, 22050);
      const source = this.ctx.createBufferSource();
      source.buffer = silentBuffer;
      source.connect(this.ctx.destination);
      source.start(0);
    } catch {
      // Ignore if autoplay policy prevents immediate resume
    }

    if (this.ctx.state === "running") {
      if (!this.isAudioUnlocked) {
        this.isAudioUnlocked = true;
        this.notifyUnlockListeners(true);
        window.dispatchEvent(
          new CustomEvent("vessel:audio-unlocked", {
            detail: { sampleRate: this.ctx.sampleRate },
          })
        );
      }
      return true;
    }

    return false;
  }

  /**
   * Preserved as a safe no-op returning false (all synthesis runs inline via native Web Audio nodes).
   */
  public async initAudioWorklet(): Promise<boolean> {
    return false;
  }

  private notifyUnlockListeners(unlocked: boolean) {
    if (typeof queueMicrotask === "function") {
      queueMicrotask(() => {
        this.unlockListeners.forEach((listener) => {
          try {
            listener(unlocked);
          } catch {}
        });
      });
    } else {
      setTimeout(() => {
        this.unlockListeners.forEach((listener) => {
          try {
            listener(unlocked);
          } catch {}
        });
      }, 0);
    }
  }

  private initContext() {
    if (typeof window === "undefined") return;
    if (!this.ctx) {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioContextClass) {
        this.ctx = new AudioContextClass();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx
        .resume()
        .then(() => {
          if (this.ctx?.state === "running" && !this.isAudioUnlocked) {
            this.isAudioUnlocked = true;
            this.notifyUnlockListeners(true);
          }
        })
        .catch(() => {});
    } else if (this.ctx && this.ctx.state === "running" && !this.isAudioUnlocked) {
      this.isAudioUnlocked = true;
      this.notifyUnlockListeners(true);
    }
  }

  /**
   * Shared click-free Web Audio envelope helper using warm lowpass filtering.
   */
  private playToneNote({
    type = "sine",
    startFreq,
    endFreq,
    startTimeOffset = 0,
    duration,
    peakGain,
    attack = 0.006,
    cutoffHz = 1600,
  }: ToneNoteOptions): void {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx || typeof this.ctx.createOscillator !== "function" || typeof this.ctx.createGain !== "function") {
      return;
    }

    const start = this.ctx.currentTime + Math.max(0, startTimeOffset);
    const safeAttack = Math.min(Math.max(attack, 0.003), duration * 0.4);
    const safePeak = Math.max(peakGain, 0.001);
    const end = start + Math.max(duration, safeAttack + 0.02);

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter =
      typeof this.ctx.createBiquadFilter === "function"
        ? this.ctx.createBiquadFilter()
        : null;

    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(startFreq, 20), start);
    if (endFreq !== startFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(endFreq, 20), end);
    }

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(safePeak, start + safeAttack);
    gain.gain.exponentialRampToValueAtTime(0.0001, end);

    if (filter) {
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(cutoffHz, start);
      osc.connect(filter);
      filter.connect(gain);
    } else {
      osc.connect(gain);
    }
    gain.connect(this.ctx.destination);

    osc.start(start);
    osc.stop(end + 0.01);
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
  }

  public getIsMuted(): boolean {
    return this.isMuted;
  }

  public setHapticsEnabled(enabled: boolean) {
    this.hapticsEnabled = enabled;
  }

  public getHapticsEnabled(): boolean {
    return this.hapticsEnabled;
  }

  /**
   * Executes physical haptic vibration even when audio is muted (Stealth mode).
   */
  public triggerHaptic(pattern: number | number[]) {
    if (!this.hapticsEnabled) return;
    if (typeof window === "undefined" || typeof navigator === "undefined") return;
    if ("vibrate" in navigator && typeof navigator.vibrate === "function") {
      try {
        navigator.vibrate(pattern);
      } catch {
        // Ignore silently if device blocks vibration
      }
    }
  }

  public triggerTacticalPulse() {
    this.triggerHaptic(12);
  }

  public triggerNudgeHaptic() {
    this.triggerHaptic([70, 45, 70, 45, 120]);
  }

  public triggerWarningHaptic() {
    this.triggerHaptic([20, 35, 20]);
  }

  public triggerSuccessHaptic() {
    this.triggerHaptic([15, 40, 25]);
  }

  public triggerEmergencyBurst() {
    this.triggerHaptic([80, 40, 80, 40, 120]);
  }

  public triggerEncounterImminentHaptic() {
    this.triggerHaptic([20, 40, 20]);
  }

  public triggerSafetyAlertHaptic() {
    this.triggerHaptic([40, 60, 80]);
  }

  public triggerVesselCrescendoHaptic() {
    this.triggerHaptic([15, 90, 25, 75, 40, 60, 65, 45, 100, 30, 180]);
  }

  // =====================================================================
  // THE 5 CORE VESSEL ORGANIC SOUNDS
  // =====================================================================

  /**
   * 1. Message Received ("Velvet Drop", ~140ms):
   * Warm two-note ascending drop (D4 293.66Hz -> A4 440Hz) for incoming 1:1 & group messages.
   */
  public playMessageReceived() {
    this.triggerTacticalPulse();
    if (this.isMuted) return;

    this.playToneNote({
      type: "sine",
      startFreq: 293.66,
      endFreq: 293.66,
      startTimeOffset: 0,
      duration: 0.07,
      peakGain: 0.14,
      attack: 0.005,
      cutoffHz: 1600,
    });
    this.playToneNote({
      type: "triangle",
      startFreq: 440,
      endFreq: 440,
      startTimeOffset: 0.055,
      duration: 0.085,
      peakGain: 0.15,
      attack: 0.006,
      cutoffHz: 1600,
    });
  }

  /**
   * 2. Message Sent ("Soft Wood Tap", ~55ms):
   * Ultra-short, gentle organic tap (F4 349.23Hz -> 280Hz) for outgoing chat/group messages.
   */
  public playMessageSent() {
    this.triggerTacticalPulse();
    if (this.isMuted) return;

    this.playToneNote({
      type: "sine",
      startFreq: 349.23,
      endFreq: 280,
      startTimeOffset: 0,
      duration: 0.055,
      peakGain: 0.09,
      attack: 0.004,
      cutoffHz: 1100,
    });
  }

  /**
   * 3. Pulse / Match Spark ("Warm Spark", ~220ms):
   * Silky interval (A4 440Hz -> E5 659.25Hz) for incoming pulses, mutual matches, and sent pulses.
   */
  public playPulseMatch(hapticPattern?: number | number[]) {
    this.triggerHaptic(hapticPattern ?? [70, 45, 70, 45, 120]);
    if (this.isMuted) return;

    this.playToneNote({
      type: "sine",
      startFreq: 440,
      endFreq: 440,
      startTimeOffset: 0,
      duration: 0.1,
      peakGain: 0.14,
      attack: 0.006,
      cutoffHz: 2000,
    });
    this.playToneNote({
      type: "triangle",
      startFreq: 659.25,
      endFreq: 659.25,
      startTimeOffset: 0.085,
      duration: 0.135,
      peakGain: 0.15,
      attack: 0.008,
      cutoffHz: 2000,
    });
  }

  /**
   * 4. Milestone Confirmed ("Matte Glass Chord", ~260ms):
   * Gentle 3-note triad arpeggio (D4 -> F4 -> A4) for Pact sealed, arrival <50m, vault unlocked, group created.
   */
  public playMilestoneConfirm(hapticPattern?: number | number[]) {
    this.triggerHaptic(hapticPattern ?? [15, 40, 25]);
    if (this.isMuted) return;

    const notes = [293.66, 349.23, 440];
    notes.forEach((freq, idx) => {
      this.playToneNote({
        type: "sine",
        startFreq: freq,
        endFreq: freq,
        startTimeOffset: idx * 0.06,
        duration: 0.13,
        peakGain: 0.14,
        attack: 0.007,
        cutoffHz: 1800,
      });
    });
  }

  /**
   * 5. Soft Alert / Critical Error ("Soft Muted Thud", ~160ms):
   * Dampened double pulse (220Hz -> 165Hz, pure sine, lowpass 600Hz) without harsh sawtooth edges.
   */
  public playSoftAlert(hapticPattern?: number | number[]) {
    this.triggerHaptic(hapticPattern ?? [20, 35, 20]);
    if (this.isMuted) return;

    this.playToneNote({
      type: "sine",
      startFreq: 220,
      endFreq: 165,
      startTimeOffset: 0,
      duration: 0.075,
      peakGain: 0.16,
      attack: 0.005,
      cutoffHz: 600,
    });
    this.playToneNote({
      type: "sine",
      startFreq: 200,
      endFreq: 155,
      startTimeOffset: 0.085,
      duration: 0.075,
      peakGain: 0.14,
      attack: 0.005,
      cutoffHz: 600,
    });
  }

  // =====================================================================
  // UI MICRO-INTERACTIONS — 100% SILENT (HAPTIC-ONLY)
  // =====================================================================

  public playPulse() {
    this.triggerHaptic(10);
  }

  public playRadarPing() {
    this.triggerHaptic(10);
  }

  public playSubBass(_frequency: number = 45, duration: number = 0.4) {
    this.triggerHaptic(Math.min(Math.round(duration * 50), 25));
  }

  public playStateSwitch(state: "open" | "occupied" | "dormant") {
    if (state === "open") {
      this.triggerHaptic(12);
    } else if (state === "occupied") {
      this.triggerHaptic([18, 40, 18]);
    } else {
      this.triggerHaptic(8);
    }
  }

  public startFillSound() {}
  public updateFillProgress(_progress: number) {}
  public stopFillSound() {}
  public playAmbientPreview(_vibe: string) {}
  public stopAmbientPreview() {}

  // =====================================================================
  // SEMANTIC ADAPTERS MAPPED TO THE 5 NEW ORGANIC SOUNDS
  // =====================================================================

  public playChatMessageSound() {
    this.playMessageReceived();
  }

  public playNudgeReceived() {
    this.playPulseMatch([70, 45, 70, 45, 120]);
  }

  public playSignalSent() {
    this.playPulseMatch([20, 30, 45]);
  }

  public playSuccess() {
    this.playMilestoneConfirm([12, 50, 18]);
  }

  public playVaultUnlock() {
    this.playMilestoneConfirm([15, 30, 25, 40, 35]);
  }

  public playEncounterImminent() {
    this.playMilestoneConfirm([20, 40, 20]);
  }

  public playVesselCrescendoAlert() {
    this.playMilestoneConfirm([15, 90, 25, 75, 40, 60, 65, 45, 100, 30, 180]);
  }

  public playError() {
    this.playSoftAlert([30, 40, 30]);
  }

  public playSafetyAlert() {
    this.playSoftAlert([40, 60, 80]);
  }
}

export const audioEngine = new SubBassAudioEngine();
