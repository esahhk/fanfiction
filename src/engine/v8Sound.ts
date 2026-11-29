export class V8EngineSound {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private primaryOsc: OscillatorNode | null = null;
  private subOsc: OscillatorNode | null = null;
  private burbleOsc: OscillatorNode | null = null;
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

      const masterGain = ctx.createGain();
      masterGain.gain.value = 0.0001;
      masterGain.connect(ctx.destination);

      const lpf = ctx.createBiquadFilter();
      lpf.type = 'lowpass';
      lpf.frequency.value = 260;
      lpf.Q.value = 1.6;
      lpf.connect(masterGain);

      // 90-degree cross-plane V8 firing fundamental (4 events per crank rev) + 2x uneven bank harmonic
      const primaryOsc = ctx.createOscillator();
      primaryOsc.type = 'sawtooth';

      const subOsc = ctx.createOscillator();
      subOsc.type = 'triangle';

      const burbleOsc = ctx.createOscillator();
      burbleOsc.type = 'sawtooth';

      const subGain = ctx.createGain();
      subGain.gain.value = 0.65;
      const burbleGain = ctx.createGain();
      burbleGain.gain.value = 0.35;

      primaryOsc.connect(lpf);
      subOsc.connect(subGain);
      subGain.connect(lpf);
      burbleOsc.connect(burbleGain);
      burbleGain.connect(lpf);

      primaryOsc.start();
      subOsc.start();
      burbleOsc.start();

      this.ctx = ctx;
      this.masterGain = masterGain;
      this.primaryOsc = primaryOsc;
      this.subOsc = subOsc;
      this.burbleOsc = burbleOsc;
      this.lpf = lpf;
    }

    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }

    this.active = true;
    this.updateRpm(rpm, true);
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(0.11, this.ctx.currentTime, 0.08);
    }
    return true;
  }

  public updateRpm(rpm: number, running: boolean): void {
    if (!this.active || !this.ctx || !this.primaryOsc || !this.subOsc || !this.burbleOsc || !this.lpf || !this.masterGain) {
      return;
    }

    const now = this.ctx.currentTime;
    if (!running) {
      this.masterGain.gain.setTargetAtTime(0.0001, now, 0.08);
      return;
    }

    this.masterGain.gain.setTargetAtTime(0.11, now, 0.06);
    const clampedRpm = Math.max(450, Math.min(8000, rpm));
    // V8 firing frequency = (RPM / 60) * 4
    const firingHz = (clampedRpm / 60) * 4;
    this.primaryOsc.frequency.setTargetAtTime(firingHz, now, 0.04);
    this.subOsc.frequency.setTargetAtTime(firingHz * 0.5, now, 0.04);
    // Cross-plane 1.25x & 1.5x uneven exhaust pulse modulation
    this.burbleOsc.frequency.setTargetAtTime(firingHz * 1.5, now, 0.04);
    this.lpf.frequency.setTargetAtTime(160 + (clampedRpm / 7500) * 780, now, 0.06);
  }

  public stop(): void {
    this.active = false;
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.06);
    }
  }

  public destroy(): void {
    this.stop();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}
