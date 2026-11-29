function createWarmSaturationCurve(amount = 6): Float32Array<ArrayBuffer> {
  const samples = 256;
  const buffer = new ArrayBuffer(samples * Float32Array.BYTES_PER_ELEMENT);
  const curve = new Float32Array(buffer);
  for (let i = 0; i < samples; i++) {
    const x = (i * 2) / samples - 1;
    curve[i] = ((3 + amount) * x * 20 * (Math.PI / 180)) / (Math.PI + amount * Math.abs(x));
  }
  return curve;
}

export class V8EngineSound {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private primaryOsc: OscillatorNode | null = null;
  private subOsc: OscillatorNode | null = null;
  private burbleOsc: OscillatorNode | null = null;
  private raspOsc: OscillatorNode | null = null;
  private noiseSource: AudioBufferSourceNode | null = null;
  private noiseGain: GainNode | null = null;
  private lpf: BiquadFilterNode | null = null;
  private active = false;

  public async setActive(enabled: boolean, rpm: number): Promise<boolean> {
    if (!enabled) {
      this.stop();
      return false;
    }

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();

      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.knee.value = 12;
      compressor.ratio.value = 4;
      compressor.connect(ctx.destination);

      const masterGain = ctx.createGain();
      masterGain.gain.value = 0.0001;
      masterGain.connect(compressor);

      const shaper = ctx.createWaveShaper();
      shaper.curve = createWarmSaturationCurve(8);
      shaper.oversample = '2x';
      shaper.connect(masterGain);

      const lpf = ctx.createBiquadFilter();
      lpf.type = 'lowpass';
      lpf.frequency.value = 480;
      lpf.Q.value = 2.0;
      lpf.connect(shaper);

      // 90-degree cross-plane V8 firing harmonics + uneven bank burble
      const primaryOsc = ctx.createOscillator();
      primaryOsc.type = 'sawtooth';

      const subOsc = ctx.createOscillator();
      subOsc.type = 'triangle';

      const burbleOsc = ctx.createOscillator();
      burbleOsc.type = 'sawtooth';

      const raspOsc = ctx.createOscillator();
      raspOsc.type = 'square';

      const subGain = ctx.createGain();
      subGain.gain.value = 0.72;
      const burbleGain = ctx.createGain();
      burbleGain.gain.value = 0.48;
      const raspGain = ctx.createGain();
      raspGain.gain.value = 0.16;

      primaryOsc.connect(lpf);
      subOsc.connect(subGain);
      subGain.connect(lpf);
      burbleOsc.connect(burbleGain);
      burbleGain.connect(lpf);
      raspOsc.connect(raspGain);
      raspGain.connect(lpf);

      // Filtered mechanical / intake air rush loop
      const bufSize = ctx.sampleRate * 2;
      const noiseBuf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noiseSource = ctx.createBufferSource();
      noiseSource.buffer = noiseBuf;
      noiseSource.loop = true;

      const noiseFilter = ctx.createBiquadFilter();
      noiseFilter.type = 'bandpass';
      noiseFilter.frequency.value = 850;
      noiseFilter.Q.value = 0.9;

      const noiseGain = ctx.createGain();
      noiseGain.gain.value = 0.06;

      noiseSource.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(masterGain);

      primaryOsc.start();
      subOsc.start();
      burbleOsc.start();
      raspOsc.start();
      noiseSource.start();

      this.ctx = ctx;
      this.compressor = compressor;
      this.masterGain = masterGain;
      this.primaryOsc = primaryOsc;
      this.subOsc = subOsc;
      this.burbleOsc = burbleOsc;
      this.raspOsc = raspOsc;
      this.noiseSource = noiseSource;
      this.noiseGain = noiseGain;
      this.lpf = lpf;
    }

    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }

    this.active = true;
    this.updateRpm(rpm, true);
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(0.42, this.ctx.currentTime, 0.06);
    }
    return true;
  }

  public updateRpm(rpm: number, running: boolean): void {
    if (
      !this.active ||
      !this.ctx ||
      !this.primaryOsc ||
      !this.subOsc ||
      !this.burbleOsc ||
      !this.raspOsc ||
      !this.noiseGain ||
      !this.lpf ||
      !this.masterGain
    ) {
      return;
    }

    const now = this.ctx.currentTime;
    if (!running) {
      this.masterGain.gain.setTargetAtTime(0.0001, now, 0.06);
      return;
    }

    this.masterGain.gain.setTargetAtTime(0.42, now, 0.05);
    const clampedRpm = Math.max(450, Math.min(8000, rpm));
    const rpmNorm = (clampedRpm - 450) / 7550;

    // V8 firing frequency = (RPM / 60) * 4
    const firingHz = (clampedRpm / 60) * 4;
    this.primaryOsc.frequency.setTargetAtTime(firingHz, now, 0.035);
    this.subOsc.frequency.setTargetAtTime(firingHz * 0.5, now, 0.035);
    // Cross-plane uneven 1.5x & 2.0x header harmonics
    this.burbleOsc.frequency.setTargetAtTime(firingHz * 1.5, now, 0.035);
    this.raspOsc.frequency.setTargetAtTime(firingHz * 2.0, now, 0.035);

    this.lpf.frequency.setTargetAtTime(340 + rpmNorm * 1650, now, 0.05);
    this.noiseGain.gain.setTargetAtTime(0.045 + rpmNorm * 0.11, now, 0.05);
  }

  public stop(): void {
    this.active = false;
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.05);
    }
  }

  public destroy(): void {
    this.stop();
    if (this.noiseSource) {
      try {
        this.noiseSource.stop();
      } catch {
        // ignore
      }
      this.noiseSource = null;
    }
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
