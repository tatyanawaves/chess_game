class SoundManager {
  private audioContext: AudioContext | null = null;
  private enabled = true;

  private getContext(): AudioContext {
    if (!this.audioContext) {
      this.audioContext = new AudioContext();
    }
    return this.audioContext;
  }

  toggle() {
    this.enabled = !this.enabled;
    return this.enabled;
  }

  isEnabled() {
    return this.enabled;
  }

  private playTone(frequency: number, duration: number, type: OscillatorType = 'sine', volume = 0.15) {
    if (!this.enabled) return;
    try {
      const ctx = this.getContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(frequency, ctx.currentTime);
      gain.gain.setValueAtTime(volume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + duration);
    } catch {}
  }

  move() {
    this.playTone(600, 0.1, 'sine', 0.12);
  }

  capture() {
    this.playTone(400, 0.15, 'square', 0.1);
    setTimeout(() => this.playTone(300, 0.15, 'square', 0.1), 80);
  }

  select() {
    this.playTone(800, 0.05, 'sine', 0.08);
  }

  promote() {
    this.playTone(523, 0.1, 'sine', 0.12);
    setTimeout(() => this.playTone(659, 0.1, 'sine', 0.12), 100);
    setTimeout(() => this.playTone(784, 0.15, 'sine', 0.12), 200);
  }

  win() {
    this.playTone(523, 0.15, 'sine', 0.15);
    setTimeout(() => this.playTone(659, 0.15, 'sine', 0.15), 150);
    setTimeout(() => this.playTone(784, 0.15, 'sine', 0.15), 300);
    setTimeout(() => this.playTone(1047, 0.3, 'sine', 0.15), 450);
  }

  error() {
    this.playTone(200, 0.15, 'square', 0.1);
  }
}

export const soundManager = new SoundManager();
