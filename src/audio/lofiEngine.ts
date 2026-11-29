import {
  LOFI_TRACKS,
  type LofiTrackId,
  getEighthNoteDurationSeconds,
  getStepOffsetSeconds,
  midiToFrequency,
  pickDeterministicMelodyMidi,
} from './musicTheory';

export class LofiAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private musicBus: BiquadFilterNode | null = null;
  private delayNode: DelayNode | null = null;
  private vinylSource: AudioBufferSourceNode | null = null;
  private vinylGain: GainNode | null = null;

  private isPlaying = false;
  private currentTrackId: LofiTrackId = 'rainy_desk';
  private volume = 0.68;

  private schedulerTimer: number | null = null;
  private nextNoteTime = 0;
  private currentStep = 0; // 8 steps per bar, 4 bars = 32 steps
  private pendingUnlockListener = false;

  private ensureContext(): AudioContext {
    if (this.ctx) return this.ctx;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -16;
    compressor.knee.value = 18;
    compressor.ratio.value = 3;
    compressor.attack.value = 0.008;
    compressor.release.value = 0.2;
    compressor.connect(ctx.destination);

    const masterGain = ctx.createGain();
    masterGain.gain.value = this.volume * 1.15;
    masterGain.connect(compressor);

    // Warm master low-pass filter keeping clear felt/Rhodes midrange on laptop speakers
    const musicBus = ctx.createBiquadFilter();
    musicBus.type = 'lowpass';
    musicBus.frequency.value = 2600;
    musicBus.Q.value = 0.45;
    musicBus.connect(masterGain);

    // Gentle tape echo delay
    const delayNode = ctx.createDelay(1.0);
    delayNode.delayTime.value = 0.34;
    const delayFeedback = ctx.createGain();
    delayFeedback.gain.value = 0.26;
    const delayFilter = ctx.createBiquadFilter();
    delayFilter.type = 'lowpass';
    delayFilter.frequency.value = 1350;

    delayNode.connect(delayFilter);
    delayFilter.connect(delayFeedback);
    delayFeedback.connect(delayNode);
    delayFilter.connect(musicBus);

    this.ctx = ctx;
    this.compressor = compressor;
    this.masterGain = masterGain;
    this.musicBus = musicBus;
    this.delayNode = delayNode;

    return ctx;
  }

  private installUnlockFallback(): void {
    if (this.pendingUnlockListener || typeof window === 'undefined') return;
    this.pendingUnlockListener = true;

    const unlock = () => {
      this.pendingUnlockListener = false;
      window.removeEventListener('pointerdown', unlock, true);
      window.removeEventListener('keydown', unlock, true);
      if (this.isPlaying && this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume().then(() => {
          if (this.ctx && this.isPlaying) {
            this.nextNoteTime = this.ctx.currentTime + 0.02;
            this.schedulerTick();
          }
        });
      }
    };

    window.addEventListener('pointerdown', unlock, true);
    window.addEventListener('keydown', unlock, true);
  }

  private startVinylAmbience(ctx: AudioContext): void {
    if (this.vinylSource || !this.masterGain) return;

    const bufferSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    // Warm brownian room noise + soft micro-crackle
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.02 * white) / 1.02;
      let sample = lastOut * 2.2;
      if (Math.random() < 0.00035) {
        sample += (Math.random() * 2 - 1) * 0.2;
      }
      data[i] = sample;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 780;
    filter.Q.value = 0.6;

    const vinylGain = ctx.createGain();
    vinylGain.gain.value = 0.024;

    source.connect(filter);
    filter.connect(vinylGain);
    vinylGain.connect(this.masterGain);
    source.start();

    this.vinylSource = source;
    this.vinylGain = vinylGain;
  }

  private stopVinylAmbience(): void {
    if (this.vinylSource) {
      try {
        this.vinylSource.stop();
        this.vinylSource.disconnect();
      } catch {
        // ignore if already stopped
      }
      this.vinylSource = null;
    }
    if (this.vinylGain) {
      this.vinylGain.disconnect();
      this.vinylGain = null;
    }
  }

  private scheduleRhodesNote(
    midi: number,
    time: number,
    duration: number,
    velocity: number,
    sendToDelay = true
  ): void {
    if (!this.ctx || !this.musicBus) return;
    const ctx = this.ctx;
    const freq = midiToFrequency(midi);

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = 'triangle';
    osc2.type = 'sine';

    // Subtle analog detune
    const detuneCents = (Math.random() - 0.5) * 4;
    osc1.frequency.setValueAtTime(freq, time);
    osc2.frequency.setValueAtTime(freq * 2, time);
    osc1.detune.setValueAtTime(detuneCents, time);
    osc2.detune.setValueAtTime(-detuneCents, time);

    const overtoneGain = ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.16 * velocity, time);
    overtoneGain.gain.exponentialRampToValueAtTime(0.001, time + Math.min(0.55, duration));

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(velocity, time + 0.022);
    env.gain.exponentialRampToValueAtTime(velocity * 0.52, time + duration * 0.45);
    env.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc1.connect(env);
    osc2.connect(overtoneGain);
    overtoneGain.connect(env);

    env.connect(this.musicBus);
    if (sendToDelay && this.delayNode) {
      const send = ctx.createGain();
      send.gain.value = 0.34;
      env.connect(send);
      send.connect(this.delayNode);
    }

    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + duration + 0.05);
    osc2.stop(time + duration + 0.05);
  }

  private scheduleWarmBass(midi: number, time: number, duration: number): void {
    if (!this.ctx || !this.musicBus) return;
    const ctx = this.ctx;
    const baseFreq = midiToFrequency(midi);

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, time);

    // Warm 2nd harmonic so bass line stays audible even on small laptop/phone speakers
    const harmonic = ctx.createOscillator();
    harmonic.type = 'triangle';
    harmonic.frequency.setValueAtTime(baseFreq * 2, time);

    const harmGain = ctx.createGain();
    harmGain.gain.value = 0.38;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(0.36, time + 0.04);
    env.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc.connect(env);
    harmonic.connect(harmGain);
    harmGain.connect(env);
    env.connect(this.musicBus);

    osc.start(time);
    harmonic.start(time);
    osc.stop(time + duration + 0.05);
    harmonic.stop(time + duration + 0.05);
  }

  private scheduleSoftPulse(kind: 'kick' | 'brush', time: number): void {
    if (!this.ctx || !this.musicBus) return;
    const ctx = this.ctx;

    if (kind === 'kick') {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(118, time);
      osc.frequency.exponentialRampToValueAtTime(46, time + 0.14);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.001, time);
      env.gain.linearRampToValueAtTime(0.32, time + 0.01);
      env.gain.exponentialRampToValueAtTime(0.0001, time + 0.24);

      osc.connect(env);
      env.connect(this.musicBus);
      osc.start(time);
      osc.stop(time + 0.26);
      return;
    }

    // Soft brush shaker
    const bufLen = Math.floor(ctx.sampleRate * 0.06);
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufLen * 0.3));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2100;
    filter.Q.value = 1.0;

    const env = ctx.createGain();
    env.gain.value = 0.055;

    noise.connect(filter);
    filter.connect(env);
    env.connect(this.musicBus);
    noise.start(time);
  }

  private scheduleStep(stepIndex: number, time: number): void {
    const track = LOFI_TRACKS[this.currentTrackId];
    const barIndex = Math.floor(stepIndex / 8) % track.chords.length;
    const stepInBar = stepIndex % 8;
    const eighthSec = getEighthNoteDurationSeconds(track.bpm);
    const chord = track.chords[barIndex];

    // Play warm chord voicing + bass at start of each bar
    if (stepInBar === 0) {
      const barDuration = eighthSec * 7.6;
      this.scheduleWarmBass(chord.bassMidi, time, barDuration);
      chord.voicingMidi.forEach((midi, idx) => {
        const strumDelay = idx * 0.022;
        this.scheduleRhodesNote(midi, time + strumDelay, barDuration, 0.24, false);
      });
    }

    // Soft rhythmic pulse
    if (stepInBar === 0 || stepInBar === 5) {
      this.scheduleSoftPulse('kick', time);
    }
    if (stepInBar === 2 || stepInBar === 6) {
      this.scheduleSoftPulse('brush', time);
    }

    // Sparse felt melody notes
    const melodyMidi = pickDeterministicMelodyMidi(chord, barIndex, stepInBar);
    if (melodyMidi !== null) {
      this.scheduleRhodesNote(melodyMidi, time, eighthSec * 2.8, 0.25, true);
    }
  }

  private schedulerTick = (): void => {
    if (!this.isPlaying || !this.ctx || this.ctx.state !== 'running') return;

    const track = LOFI_TRACKS[this.currentTrackId];
    const eighthSec = getEighthNoteDurationSeconds(track.bpm);
    const lookaheadSec = 0.22;

    if (this.nextNoteTime < this.ctx.currentTime - 0.5) {
      this.nextNoteTime = this.ctx.currentTime + 0.02;
    }

    while (this.nextNoteTime < this.ctx.currentTime + lookaheadSec) {
      const swingOffset = getStepOffsetSeconds(this.currentStep, eighthSec);
      this.scheduleStep(this.currentStep, this.nextNoteTime + swingOffset);
      this.nextNoteTime += eighthSec;
      this.currentStep = (this.currentStep + 1) % 32;
    }
  };

  public async play(trackId?: LofiTrackId): Promise<boolean> {
    if (trackId) {
      this.currentTrackId = trackId;
    }

    const ctx = this.ensureContext();
    const resumePromise = ctx.state === 'suspended' ? ctx.resume() : Promise.resolve();

    if (this.masterGain) {
      this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
      this.masterGain.gain.setTargetAtTime(this.volume * 1.15, ctx.currentTime, 0.04);
    }

    this.isPlaying = true;
    try {
      await resumePromise;
    } catch {
      this.installUnlockFallback();
    }

    if (ctx.state === 'suspended') {
      this.installUnlockFallback();
    }

    if (this.schedulerTimer === null) {
      this.nextNoteTime = ctx.currentTime + 0.015;
      this.startVinylAmbience(ctx);
      this.schedulerTick();
      this.schedulerTimer = window.setInterval(this.schedulerTick, 50);
    }

    return ctx.state === 'running';
  }

  public pause(): void {
    this.isPlaying = false;
    if (this.schedulerTimer !== null) {
      window.clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.05);
    }
    this.stopVinylAmbience();
  }

  public async toggle(trackId?: LofiTrackId): Promise<boolean> {
    if (this.isPlaying) {
      this.pause();
      return false;
    }
    await this.play(trackId);
    return this.isPlaying;
  }

  public setTrack(trackId: LofiTrackId): void {
    if (this.currentTrackId === trackId) return;
    this.currentTrackId = trackId;
    this.currentStep = 0;
    if (this.ctx && this.isPlaying) {
      this.nextNoteTime = this.ctx.currentTime + 0.02;
      this.schedulerTick();
    }
  }

  public setVolume(value: number): void {
    this.volume = Math.max(0, Math.min(1, value));
    if (this.ctx && this.masterGain && this.isPlaying) {
      this.masterGain.gain.setTargetAtTime(this.volume * 1.15, this.ctx.currentTime, 0.04);
    }
  }

  public getState(): { isPlaying: boolean; trackId: LofiTrackId; volume: number } {
    return {
      isPlaying: this.isPlaying,
      trackId: this.currentTrackId,
      volume: this.volume,
    };
  }

  public destroy(): void {
    this.pause();
    if (this.compressor) {
      this.compressor.disconnect();
      this.compressor = null;
    }
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}

export const lofiEngine = new LofiAudioEngine();
