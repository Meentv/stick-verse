import { mulberry32 } from '../cinematic/cinematicMath';

export type GameSound3D = 'step' | 'swing' | 'heavy' | 'hit' | 'pulse' | 'dialogue' | 'save' | 'gate';

/** Original synthesized sound only; no downloaded music or sound packs. */
export class AudioSystem3D {
  private context: AudioContext | null = null;
  private master: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private muted = false;

  async start(): Promise<void> {
    if (typeof AudioContext === 'undefined') return;
    if (!this.context) {
      this.context = new AudioContext();
      this.master = this.context.createGain();
      this.master.gain.value = this.muted ? 0 : 0.42;
      this.master.connect(this.context.destination);
      this.startAmbient();
    }
    if (this.context.state === 'suspended') await this.context.resume();
  }

  private startAmbient(): void {
    const context = this.context;
    const master = this.master;
    if (!context || !master) return;
    const length = context.sampleRate * 3;
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    const random = mulberry32(0xa11ce);
    let smoothed = 0;
    for (let index = 0; index < length; index += 1) {
      smoothed = smoothed * 0.985 + (random() * 2 - 1) * 0.015;
      data[index] = smoothed;
    }
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 620;
    this.ambientGain = context.createGain();
    this.ambientGain.gain.value = 0.12;
    source.connect(filter);
    filter.connect(this.ambientGain);
    this.ambientGain.connect(master);
    source.start();
  }

  getDiagnostics(): { state: string; ambient: boolean } {
    return {
      state: this.context?.state ?? (typeof AudioContext === 'undefined' ? 'unavailable' : 'not-started'),
      ambient: this.ambientGain !== null,
    };
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.context && this.master) this.master.gain.setTargetAtTime(muted ? 0 : 0.42, this.context.currentTime, 0.025);
  }

  play(sound: GameSound3D): void {
    const context = this.context;
    const master = this.master;
    if (!context || !master || this.muted) return;
    const now = context.currentTime;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const settings: Record<GameSound3D, { frequency: number; end: number; duration: number; volume: number; type: OscillatorType }> = {
      step: { frequency: 95, end: 55, duration: 0.07, volume: 0.12, type: 'triangle' },
      swing: { frequency: 240, end: 90, duration: 0.13, volume: 0.16, type: 'sawtooth' },
      heavy: { frequency: 150, end: 45, duration: 0.24, volume: 0.22, type: 'square' },
      hit: { frequency: 75, end: 38, duration: 0.16, volume: 0.25, type: 'triangle' },
      pulse: { frequency: 180, end: 720, duration: 0.65, volume: 0.2, type: 'sine' },
      dialogue: { frequency: 420, end: 520, duration: 0.08, volume: 0.08, type: 'sine' },
      save: { frequency: 440, end: 660, duration: 0.22, volume: 0.12, type: 'sine' },
      gate: { frequency: 110, end: 330, duration: 0.8, volume: 0.18, type: 'triangle' },
    };
    const setting = settings[sound];
    oscillator.type = setting.type;
    oscillator.frequency.setValueAtTime(setting.frequency, now);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, setting.end), now + setting.duration);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(setting.volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + setting.duration);
    oscillator.connect(gain);
    gain.connect(master);
    oscillator.start(now);
    oscillator.stop(now + setting.duration + 0.02);
  }

  dispose(): void {
    if (this.context) void this.context.close();
    this.context = null;
    this.master = null;
    this.ambientGain = null;
  }
}
