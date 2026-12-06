import { useSettingsStore } from '../store/useSettingsStore.js';

class WebAudioSoundEngine {
  private ctx: AudioContext | null = null;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const { muted } = useSettingsStore.getState();
    if (muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private getSfxGain(): number {
    const { masterVolume, sfxVolume, muted } = useSettingsStore.getState();
    if (muted) return 0;
    return Math.max(0, Math.min(1, masterVolume * sfxVolume));
  }

  private playTone(freq: number, durationSec: number, type: OscillatorType = 'sine', gainScale = 0.25, delaySec = 0): void {
    const ctx = this.getContext();
    const vol = this.getSfxGain() * gainScale;
    if (!ctx || vol <= 0.001) return;

    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec);
  }

  playCountdown(isGo = false): void {
    this.playTone(isGo ? 880 : 440, isGo ? 0.35 : 0.18, 'triangle', 0.35);
  }

  playCheckpoint(): void {
    this.playTone(587.33, 0.12, 'sine', 0.22, 0);
    this.playTone(880, 0.16, 'sine', 0.22, 0.07);
  }

  playCorrect(): void {
    this.playTone(523.25, 0.12, 'triangle', 0.25, 0);
    this.playTone(659.25, 0.12, 'triangle', 0.25, 0.08);
    this.playTone(783.99, 0.22, 'triangle', 0.28, 0.16);
  }

  playIncorrect(): void {
    this.playTone(220, 0.18, 'sawtooth', 0.18, 0);
    this.playTone(175, 0.24, 'sawtooth', 0.18, 0.12);
  }

  playNitro(): void {
    this.playTone(320, 0.25, 'sawtooth', 0.12, 0);
  }

  playVictory(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => this.playTone(n, 0.28, 'triangle', 0.28, i * 0.11));
  }
}

export const soundEngine = new WebAudioSoundEngine();
