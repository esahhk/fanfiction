export interface CatClipSpec {
  id: string;
  title: string;
  durationSec: number;
  bpm: number;
  baseNoteMidi: number[];
  stepBeats: number[];
  hasBassBacking?: boolean;
}

export const CAT_CLIPS: CatClipSpec[] = [
  {
    id: 'clip-600-7s',
    title: '早上 6:00 · 第一条试音清唱（7"）',
    durationSec: 7,
    bpm: 96,
    baseNoteMidi: [69, 71, 72, 76, 74, 72, 71, 69, 67, 69],
    stepBeats: [0.5, 0.5, 1, 1, 0.5, 0.5, 1, 0.5, 0.5, 2],
  },
  {
    id: 'clip-600-36s',
    title: '早上 6:00 · 睡醒没开滤镜完整清唱（36"）',
    durationSec: 36,
    bpm: 92,
    baseNoteMidi: [
      69, 71, 72, 76, 74, 72, 71, 69,
      64, 67, 69, 72, 71, 69, 67, 64,
      69, 72, 74, 76, 79, 76, 74, 72,
      71, 72, 74, 72, 69, 67, 69, 69,
      69, 71, 72, 74, 76, 74, 72, 71,
      69, 67, 64, 67, 69, 72, 71, 69,
    ],
    stepBeats: [
      0.75, 0.75, 1, 1.5, 0.5, 1, 1, 1.5,
      0.75, 0.75, 1, 1.5, 0.5, 1, 1, 1.5,
      0.75, 0.75, 1, 1.5, 1, 0.5, 1, 1,
      0.5, 0.5, 1, 1, 1, 0.5, 0.5, 2,
      0.75, 0.75, 1, 1, 1.5, 0.5, 1, 1,
      1, 0.5, 0.5, 1, 1, 1, 1, 2.5,
    ],
  },
  {
    id: 'clip-1-duet',
    title: '《1》副歌叠唱 · 配 yukki 二手贝斯底拍（18"）',
    durationSec: 18,
    bpm: 118,
    hasBassBacking: true,
    baseNoteMidi: [
      72, 74, 76, 76, 79, 76, 74, 72,
      74, 76, 74, 72, 69, 72, 74, 76,
      79, 76, 74, 72, 74, 72, 71, 69,
    ],
    stepBeats: [
      0.5, 0.5, 1, 1, 1, 0.5, 0.5, 1,
      0.5, 0.5, 1, 1, 1, 0.5, 0.5, 1,
      1, 1, 0.5, 0.5, 1, 0.5, 0.5, 2,
    ],
  },
  {
    id: 'clip-67-meme',
    title: '被“67”梗洗脑后随口瞎编的洗脑小调（11"）',
    durationSec: 11,
    bpm: 112,
    baseNoteMidi: [
      67, 69, 67, 64, 67, 69, 72,
      67, 69, 67, 64, 67, 71, 69, 67,
    ],
    stepBeats: [
      0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 1.5,
      0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 2,
    ],
  },
];

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

class CatSingingSynth {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeClipId: string | null = null;
  private stopTimer: number | null = null;
  private noteTimers: number[] = [];
  private onStateChange?: (clipId: string | null) => void;
  private onBeforePlay?: () => void;

  setStateListener(cb?: (clipId: string | null) => void) {
    this.onStateChange = cb;
  }

  setOnBeforePlay(cb?: () => void) {
    this.onBeforePlay = cb;
  }

  private ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.42;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  private playVocalNote(startTime: number, freq: number, duration: number, hasBass: boolean) {
    if (!this.ctx || !this.masterGain) return;
    const ctx = this.ctx;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const vibrato = ctx.createOscillator();
    const vibGain = ctx.createGain();
    const formant = ctx.createBiquadFilter();
    const env = ctx.createGain();

    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, startTime);
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    // Gentle human vocal vibrato
    vibrato.type = 'sine';
    vibrato.frequency.setValueAtTime(5.2, startTime);
    vibGain.gain.setValueAtTime(0, startTime);
    vibGain.gain.linearRampToValueAtTime(freq * 0.012, startTime + Math.min(0.18, duration * 0.4));
    vibrato.connect(vibGain);
    vibGain.connect(osc1.frequency);

    formant.type = 'bandpass';
    formant.frequency.setValueAtTime(Math.min(1800, freq * 2.4), startTime);
    formant.Q.setValueAtTime(1.4, startTime);

    const osc2Gain = ctx.createGain();
    osc2Gain.gain.value = 0.22;

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(0.32, startTime + 0.045);
    env.gain.exponentialRampToValueAtTime(0.24, startTime + Math.max(0.08, duration * 0.72));
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc1.connect(formant);
    osc2.connect(osc2Gain);
    osc2Gain.connect(formant);
    formant.connect(env);
    env.connect(this.masterGain);

    osc1.start(startTime);
    osc2.start(startTime);
    vibrato.start(startTime);
    osc1.stop(startTime + duration + 0.03);
    osc2.stop(startTime + duration + 0.03);
    vibrato.stop(startTime + duration + 0.03);

    if (hasBass) {
      const bass = ctx.createOscillator();
      const bassEnv = ctx.createGain();
      bass.type = 'triangle';
      bass.frequency.setValueAtTime(freq * 0.25, startTime);
      bassEnv.gain.setValueAtTime(0.0001, startTime);
      bassEnv.gain.linearRampToValueAtTime(0.22, startTime + 0.02);
      bassEnv.gain.exponentialRampToValueAtTime(0.0001, startTime + Math.min(0.36, duration));
      bass.connect(bassEnv);
      bassEnv.connect(this.masterGain);
      bass.start(startTime);
      bass.stop(startTime + Math.min(0.4, duration + 0.04));
    }
  }

  async toggleClip(clipId: string): Promise<string | null> {
    if (this.activeClipId === clipId) {
      this.stop();
      return null;
    }
    this.stop();
    const spec = CAT_CLIPS.find((c) => c.id === clipId);
    if (!spec) return null;

    this.onBeforePlay?.();
    this.ensureContext();
    if (!this.ctx) return null;

    this.activeClipId = clipId;
    this.onStateChange?.(clipId);

    const beatSec = 60 / spec.bpm;
    let cursor = this.ctx.currentTime + 0.05;

    spec.baseNoteMidi.forEach((midi, idx) => {
      const beats = spec.stepBeats[idx] ?? 0.5;
      const dur = beats * beatSec;
      this.playVocalNote(cursor, midiToFreq(midi), Math.max(0.14, dur * 0.9), Boolean(spec.hasBassBacking));
      cursor += dur;
    });

    const totalMs = Math.max(2500, (cursor - this.ctx.currentTime) * 1000 + 200);
    this.stopTimer = window.setTimeout(() => {
      if (this.activeClipId === clipId) {
        this.activeClipId = null;
        this.onStateChange?.(null);
      }
    }, totalMs);

    return clipId;
  }

  stop() {
    if (this.stopTimer !== null) {
      clearTimeout(this.stopTimer);
      this.stopTimer = null;
    }
    this.noteTimers.forEach((t) => clearTimeout(t));
    this.noteTimers = [];
    this.activeClipId = null;
    this.onStateChange?.(null);
  }
}

export const catSingingSynth = new CatSingingSynth();
