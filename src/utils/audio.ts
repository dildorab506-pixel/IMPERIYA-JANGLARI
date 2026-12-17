import { MusicStyle } from '../types/game';

// Procedural Web Audio API sound & multi-layered orchestral music synthesizer
// Completely zero external audio dependencies (prevents any 404 network errors)

interface MusicBarStep {
  melody?: number;
  harmony?: number[];
  bass?: number;
  pluck?: number;
  kick?: boolean;
  snare?: boolean;
  shaker?: boolean;
}

const STYLE_TEMPO_SEC: Record<MusicStyle, number> = {
  heroic: 0.265, // ~113 BPM 8th-notes
  march: 0.232,  // ~129 BPM war march
  calm: 0.34,    // ~88 BPM pastoral meadow
  steppe: 0.245, // ~122 BPM galloping steppe dombra
  siege: 0.288,  // ~104 BPM heavy fortress siege
};

const MUSIC_SCORES: Record<MusicStyle, MusicBarStep[]> = {
  // 1. Heroic Orchestral (D Dorian): Noble brass horn + string pads + timpani
  heroic: [
    { melody: 587.33, harmony: [293.66, 349.23, 440.0], bass: 146.83, pluck: 293.66, kick: true },
    { pluck: 440.0, shaker: true },
    { melody: 659.25, pluck: 349.23 },
    { melody: 698.46, pluck: 440.0, snare: true },
    { melody: 783.99, bass: 146.83, pluck: 587.33, kick: true },
    { pluck: 440.0, shaker: true },
    { melody: 698.46, pluck: 349.23 },
    { melody: 659.25, snare: true },
    { melody: 523.25, harmony: [261.63, 329.63, 392.0], bass: 130.81, pluck: 261.63, kick: true },
    { pluck: 392.0, shaker: true },
    { melody: 587.33, pluck: 329.63 },
    { melody: 659.25, pluck: 392.0, snare: true },
    { melody: 587.33, harmony: [293.66, 349.23, 440.0], bass: 116.54, pluck: 293.66, kick: true },
    { pluck: 440.0, shaker: true },
    { melody: 440.0, bass: 130.81, pluck: 523.25, kick: true },
    { melody: 523.25, snare: true, shaker: true },
  ],
  // 2. Driving War March (E Minor): Brass fifths + double snare + heavy timpani
  march: [
    { melody: 329.63, harmony: [164.81, 246.94, 329.63], bass: 82.41, kick: true, snare: true },
    { melody: 329.63, shaker: true },
    { melody: 392.0, kick: true },
    { melody: 440.0, snare: true },
    { melody: 493.88, harmony: [196.0, 293.66, 392.0], bass: 98.0, kick: true },
    { snare: true, shaker: true },
    { melody: 440.0, kick: true },
    { melody: 392.0, snare: true },
    { melody: 369.99, harmony: [185.0, 246.94, 369.99], bass: 92.5, kick: true },
    { melody: 369.99, shaker: true },
    { melody: 440.0, snare: true },
    { melody: 493.88, kick: true },
    { melody: 587.33, harmony: [146.83, 220.0, 293.66], bass: 73.42, kick: true, snare: true },
    { melody: 493.88, shaker: true },
    { melody: 440.0, bass: 82.41, kick: true },
    { melody: 392.0, snare: true, shaker: true },
  ],
  // 3. Calm Meadow Harp & Flute (A Minor Pentatonic)
  calm: [
    { melody: 523.25, harmony: [220.0, 261.63, 329.63], bass: 110.0, pluck: 220.0 },
    { pluck: 329.63 },
    { melody: 587.33, pluck: 440.0, shaker: true },
    { pluck: 523.25 },
    { melody: 659.25, harmony: [174.61, 261.63, 349.23], bass: 87.31, pluck: 349.23, kick: true },
    { pluck: 440.0 },
    { melody: 587.33, pluck: 523.25, shaker: true },
    { pluck: 440.0 },
    { melody: 440.0, harmony: [196.0, 246.94, 392.0], bass: 98.0, pluck: 196.0 },
    { pluck: 293.66 },
    { melody: 523.25, pluck: 392.0, shaker: true },
    { melody: 493.88, pluck: 329.63 },
    { melody: 440.0, harmony: [220.0, 261.63, 329.63], bass: 110.0, pluck: 220.0 },
    { pluck: 329.63 },
    { melody: 392.0, pluck: 440.0, shaker: true },
    { melody: 329.63, pluck: 392.0 },
  ],
  // 4. Turon Steppe Cavalry (D Pentatonic Minor): Dombra gallop + steppe flute
  steppe: [
    { melody: 587.33, harmony: [293.66, 440.0], bass: 146.83, pluck: 293.66, kick: true },
    { pluck: 440.0, shaker: true },
    { pluck: 587.33, kick: true },
    { melody: 698.46, pluck: 440.0, snare: true },
    { melody: 783.99, bass: 146.83, pluck: 293.66, kick: true },
    { pluck: 523.25, shaker: true },
    { melody: 698.46, pluck: 440.0, kick: true },
    { melody: 587.33, pluck: 523.25, snare: true },
    { melody: 523.25, harmony: [261.63, 392.0], bass: 130.81, pluck: 261.63, kick: true },
    { pluck: 392.0, shaker: true },
    { melody: 587.33, pluck: 523.25, kick: true },
    { melody: 440.0, pluck: 392.0, snare: true },
    { melody: 392.0, harmony: [233.08, 349.23], bass: 116.54, pluck: 233.08, kick: true },
    { melody: 440.0, pluck: 349.23, shaker: true },
    { melody: 523.25, bass: 130.81, pluck: 392.0, kick: true },
    { melody: 440.0, pluck: 440.0, snare: true, shaker: true },
  ],
  // 5. Titan Fortress Siege (D Phrygian Heavy): Deep ominous drums + dark low brass
  siege: [
    { melody: 293.66, harmony: [146.83, 220.0, 311.13], bass: 73.42, kick: true, snare: true },
    { shaker: true },
    { melody: 311.13, bass: 73.42, kick: true },
    { melody: 293.66, snare: true },
    { melody: 349.23, harmony: [155.56, 233.08, 349.23], bass: 77.78, kick: true },
    { melody: 311.13, shaker: true },
    { melody: 293.66, kick: true },
    { melody: 261.63, snare: true },
    { melody: 293.66, harmony: [130.81, 196.0, 293.66], bass: 65.41, kick: true, snare: true },
    { shaker: true },
    { melody: 392.0, kick: true },
    { melody: 349.23, snare: true },
    { melody: 311.13, harmony: [116.54, 174.61, 293.66], bass: 58.27, kick: true },
    { melody: 293.66, snare: true },
    { melody: 261.63, bass: 65.41, kick: true, snare: true },
    { melody: 220.0, shaker: true },
  ],
};

class SoundEngine {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private masterVolume: number = 0.7;

  // Procedural Background Music Engine (Web Audio Lookahead Scheduler + Stereo Hall Bus)
  private musicEnabled: boolean = true;
  private musicVolume: number = 0.45;
  private musicStyle: MusicStyle = 'heroic';
  private musicTimer: ReturnType<typeof setInterval> | null = null;
  private musicStep: number = 0;
  private nextNoteTime: number = 0;
  private userHasInteracted: boolean = false;

  private musicBus: GainNode | null = null;
  private sfxDryBus: GainNode | null = null;
  private sfxReverbInput: GainNode | null = null;
  private sfxEchoInput: GainNode | null = null;

  // Throttle timestamps to keep dense multi-unit battle audio crisp & undistorted
  private lastUnitClashAt: number = 0;
  private lastArrowImpactAt: number = 0;
  private lastUnitBowAt: number = 0;
  private lastUnitFallAt: number = 0;

  private initCtx() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.ensureMusicBus();
    this.ensureSfxBus();
  }

  private ensureMusicBus() {
    if (!this.ctx || this.musicBus) return;
    const input = this.ctx.createGain();
    input.gain.value = 0.9;

    const compressor = this.ctx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-16, this.ctx.currentTime);
    compressor.knee.setValueAtTime(18, this.ctx.currentTime);
    compressor.ratio.setValueAtTime(4, this.ctx.currentTime);
    compressor.attack.setValueAtTime(0.01, this.ctx.currentTime);
    compressor.release.setValueAtTime(0.25, this.ctx.currentTime);

    const warmthFilter = this.ctx.createBiquadFilter();
    warmthFilter.type = 'lowpass';
    warmthFilter.frequency.setValueAtTime(3400, this.ctx.currentTime);

    // Subtle hall echo feedback loop for orchestral depth
    const delay = this.ctx.createDelay(1.0);
    delay.delayTime.setValueAtTime(0.21, this.ctx.currentTime);
    const delayTone = this.ctx.createBiquadFilter();
    delayTone.type = 'lowpass';
    delayTone.frequency.setValueAtTime(1400, this.ctx.currentTime);
    const delayGain = this.ctx.createGain();
    delayGain.gain.setValueAtTime(0.22, this.ctx.currentTime);

    input.connect(warmthFilter);
    warmthFilter.connect(compressor);
    warmthFilter.connect(delay);
    delay.connect(delayTone);
    delayTone.connect(delayGain);
    delayGain.connect(compressor);
    delayGain.connect(delay); // gentle hall tail

    compressor.connect(this.ctx.destination);
    this.musicBus = input;
  }

  private buildImpulseResponse(durationSec: number, decay: number): AudioBuffer | null {
    if (!this.ctx) return null;
    const sampleRate = this.ctx.sampleRate;
    const length = Math.max(1, Math.floor(sampleRate * durationSec));
    const impulse = this.ctx.createBuffer(2, length, sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let prev = 0;
      for (let i = 0; i < length; i++) {
        const t = i / length;
        // Early canyon/stone reflections boost followed by smooth warm exponential tail
        const earlyBoost = i < sampleRate * 0.045 ? 1.35 : 1.0;
        const raw = (Math.random() * 2 - 1) * Math.pow(1 - t, decay) * earlyBoost;
        // Gentle 1-pole high-frequency air absorption damping
        prev = prev * 0.38 + raw * 0.62;
        data[i] = prev;
      }
    }
    return impulse;
  }

  private ensureSfxBus() {
    if (!this.ctx || this.sfxDryBus) return;
    const now = this.ctx.currentTime;

    const compressor = this.ctx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-12, now);
    compressor.knee.setValueAtTime(14, now);
    compressor.ratio.setValueAtTime(5, now);
    compressor.attack.setValueAtTime(0.004, now);
    compressor.release.setValueAtTime(0.18, now);
    compressor.connect(this.ctx.destination);

    // Dry SFX master bus
    const dryBus = this.ctx.createGain();
    dryBus.gain.setValueAtTime(1.0, now);
    dryBus.connect(compressor);

    // Spatial Convolver Reverb bus (open meadow / stone valley resonance)
    const reverbInput = this.ctx.createGain();
    reverbInput.gain.setValueAtTime(0.85, now);
    const ir = this.buildImpulseResponse(1.45, 2.75);
    if (ir) {
      const convolver = this.ctx.createConvolver();
      convolver.buffer = ir;
      const wetFilter = this.ctx.createBiquadFilter();
      wetFilter.type = 'lowpass';
      wetFilter.frequency.setValueAtTime(3200, now);
      const wetGain = this.ctx.createGain();
      wetGain.gain.setValueAtTime(0.58, now);
      reverbInput.connect(convolver);
      convolver.connect(wetFilter);
      wetFilter.connect(wetGain);
      wetGain.connect(compressor);
    } else {
      reverbInput.connect(dryBus);
    }

    // Dual-tap Battle Echo bus (canyon echoes for fanfare, war horns & heavy strikes)
    const echoInput = this.ctx.createGain();
    echoInput.gain.setValueAtTime(0.8, now);

    const tap1 = this.ctx.createDelay(1.5);
    tap1.delayTime.setValueAtTime(0.24, now);
    const tap2 = this.ctx.createDelay(1.5);
    tap2.delayTime.setValueAtTime(0.46, now);

    const echoFilter1 = this.ctx.createBiquadFilter();
    echoFilter1.type = 'lowpass';
    echoFilter1.frequency.setValueAtTime(2200, now);

    const echoFilter2 = this.ctx.createBiquadFilter();
    echoFilter2.type = 'lowpass';
    echoFilter2.frequency.setValueAtTime(1450, now);

    const tap1Gain = this.ctx.createGain();
    tap1Gain.gain.setValueAtTime(0.36, now);
    const tap2Gain = this.ctx.createGain();
    tap2Gain.gain.setValueAtTime(0.22, now);
    const feedback = this.ctx.createGain();
    feedback.gain.setValueAtTime(0.26, now);

    echoInput.connect(tap1);
    tap1.connect(echoFilter1);
    echoFilter1.connect(tap1Gain);
    tap1Gain.connect(compressor);
    tap1Gain.connect(reverbInput);

    echoInput.connect(tap2);
    tap2.connect(echoFilter2);
    echoFilter2.connect(tap2Gain);
    tap2Gain.connect(compressor);
    tap2Gain.connect(feedback);
    feedback.connect(tap1);

    this.sfxDryBus = dryBus;
    this.sfxReverbInput = reverbInput;
    this.sfxEchoInput = echoInput;
  }

  private routeSfxNode(
    node: AudioNode,
    options?: { pan?: number; reverbSend?: number; echoSend?: number }
  ) {
    if (!this.ctx) return;
    this.ensureSfxBus();
    const dryTarget = this.sfxDryBus || this.ctx.destination;
    const panVal = Math.max(-0.88, Math.min(0.88, options?.pan ?? 0));

    let outNode: AudioNode = node;
    if (typeof this.ctx.createStereoPanner === 'function' && Math.abs(panVal) > 0.02) {
      const panner = this.ctx.createStereoPanner();
      panner.pan.setValueAtTime(panVal, this.ctx.currentTime);
      node.connect(panner);
      outNode = panner;
    }

    outNode.connect(dryTarget);

    const revAmt = options?.reverbSend ?? 0;
    if (revAmt > 0.01 && this.sfxReverbInput) {
      const revGain = this.ctx.createGain();
      revGain.gain.setValueAtTime(revAmt, this.ctx.currentTime);
      outNode.connect(revGain);
      revGain.connect(this.sfxReverbInput);
    }

    const echoAmt = options?.echoSend ?? 0;
    if (echoAmt > 0.01 && this.sfxEchoInput) {
      const echoGain = this.ctx.createGain();
      echoGain.gain.setValueAtTime(echoAmt, this.ctx.currentTime);
      outNode.connect(echoGain);
      echoGain.connect(this.sfxEchoInput);
    }
  }

  private createNoiseBuffer(durationSec: number, decayRate = 0.35): AudioBuffer | null {
    if (!this.ctx) return null;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * durationSec));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * decayRate));
    }
    return buf;
  }

  public unlockAndStartMusic() {
    this.userHasInteracted = true;
    this.initCtx();
    if (this.musicEnabled && !this.musicTimer) {
      this.startMusicLoop();
    }
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
  }

  public setVolume(volume: number) {
    this.masterVolume = Math.max(0, Math.min(1, volume));
  }

  public setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    if (!enabled) {
      this.stopMusicLoop();
    } else if (this.userHasInteracted) {
      this.initCtx();
      this.startMusicLoop();
    }
  }

  public setMusicVolume(volume: number) {
    this.musicVolume = Math.max(0, Math.min(1, volume));
  }

  public setMusicStyle(style: MusicStyle) {
    this.musicStyle = style;
    this.musicStep = 0;
    if (this.ctx) {
      this.nextNoteTime = this.ctx.currentTime + 0.05;
    }
  }

  private schedulePadChord(freqs: number[], time: number, dur: number, volAmt: number) {
    if (!this.ctx || !this.musicBus) return;
    const v = (volAmt * this.musicVolume) / Math.max(1, freqs.length);
    freqs.forEach((f, idx) => {
      if (!this.ctx || !this.musicBus) return;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = idx % 2 === 0 ? 'triangle' : 'sawtooth';
      osc.frequency.setValueAtTime(f, time);
      osc.detune.setValueAtTime(idx === 0 ? -5 : idx === 1 ? 4 : 0, time);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(860, time);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(v, time + 0.14);
      gain.gain.setValueAtTime(v * 0.85, time + dur * 0.65);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicBus);
      osc.start(time);
      osc.stop(time + dur + 0.03);
    });
  }

  private scheduleBassNote(freq: number, time: number, dur: number, volAmt: number) {
    if (!this.ctx || !this.musicBus) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(380, time);
    filter.frequency.exponentialRampToValueAtTime(190, time + dur);

    const v = volAmt * this.musicVolume;
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(v, time + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicBus);
    osc.start(time);
    osc.stop(time + dur + 0.02);
  }

  private schedulePluck(freq: number, time: number, dur: number, volAmt: number) {
    if (!this.ctx || !this.musicBus) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2200, time);
    filter.frequency.exponentialRampToValueAtTime(600, time + dur);

    const v = volAmt * this.musicVolume;
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(v, time + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicBus);
    osc.start(time);
    osc.stop(time + dur + 0.02);
  }

  private scheduleLeadVoice(freq: number, time: number, dur: number, style: MusicStyle) {
    if (!this.ctx || !this.musicBus) return;
    const osc = this.ctx.createOscillator();
    const vibrato = this.ctx.createOscillator();
    const vibGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = style === 'calm' ? 'sine' : style === 'march' || style === 'siege' ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(freq, time);

    // Subtle expressive vibrato
    vibrato.type = 'sine';
    vibrato.frequency.setValueAtTime(5.2, time);
    vibGain.gain.setValueAtTime(style === 'calm' ? 4 : 6, time);
    vibrato.connect(vibGain);
    vibGain.connect(osc.frequency);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(style === 'siege' ? 980 : style === 'calm' ? 1650 : 1450, time);

    const baseGain = style === 'march' || style === 'siege' ? 0.075 : 0.095;
    const v = baseGain * this.musicVolume;
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(v, time + 0.035);
    gain.gain.setValueAtTime(v * 0.8, time + dur * 0.6);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicBus);

    osc.start(time);
    vibrato.start(time);
    osc.stop(time + dur + 0.03);
    vibrato.stop(time + dur + 0.03);
  }

  private schedulePercussion(time: number, kind: 'kick' | 'snare' | 'shaker', heavy: boolean) {
    if (!this.ctx || !this.musicBus) return;
    if (kind === 'kick') {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(heavy ? 105 : 88, time);
      osc.frequency.exponentialRampToValueAtTime(36, time + 0.22);
      const v = (heavy ? 0.19 : 0.13) * this.musicVolume;
      gain.gain.setValueAtTime(v, time);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.25);
      osc.connect(gain);
      gain.connect(this.musicBus);
      osc.start(time);
      osc.stop(time + 0.26);
      return;
    }

    // Filtered noise burst for snare brush or shaker
    const len = Math.floor(this.ctx.sampleRate * (kind === 'snare' ? 0.12 : 0.045));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.35));
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;

    const filter = this.ctx.createBiquadFilter();
    filter.type = kind === 'snare' ? 'bandpass' : 'highpass';
    filter.frequency.setValueAtTime(kind === 'snare' ? 1600 : 4200, time);

    const gain = this.ctx.createGain();
    const v = (kind === 'snare' ? (heavy ? 0.095 : 0.06) : 0.032) * this.musicVolume;
    gain.gain.setValueAtTime(v, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + (kind === 'snare' ? 0.12 : 0.045));

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicBus);
    src.start(time);
    src.stop(time + (kind === 'snare' ? 0.13 : 0.05));
  }

  private scheduleMusicStep(stepIdx: number, time: number) {
    if (!this.musicEnabled || this.musicVolume <= 0.01) return;
    const score = MUSIC_SCORES[this.musicStyle] || MUSIC_SCORES.heroic;
    const stepDur = STYLE_TEMPO_SEC[this.musicStyle] || 0.265;
    const ev = score[stepIdx % score.length];

    if (ev.harmony) {
      this.schedulePadChord(ev.harmony, time, stepDur * 3.8, 0.075);
    }
    if (ev.bass) {
      this.scheduleBassNote(ev.bass, time, stepDur * 1.9, 0.085);
    }
    if (ev.pluck) {
      this.schedulePluck(ev.pluck, time, stepDur * 0.9, this.musicStyle === 'steppe' ? 0.085 : 0.06);
    }
    if (ev.melody) {
      this.scheduleLeadVoice(ev.melody, time, stepDur * 1.6, this.musicStyle);
    }
    if (ev.kick) {
      this.schedulePercussion(time, 'kick', this.musicStyle === 'siege' || this.musicStyle === 'march');
    }
    if (ev.snare) {
      this.schedulePercussion(time, 'snare', this.musicStyle === 'march' || this.musicStyle === 'siege');
    }
    if (ev.shaker) {
      this.schedulePercussion(time, 'shaker', false);
    }
  }

  private startMusicLoop() {
    if (this.musicTimer || !this.ctx) return;
    this.ensureMusicBus();
    this.nextNoteTime = this.ctx.currentTime + 0.05;

    this.musicTimer = setInterval(() => {
      if (!this.musicEnabled || !this.ctx || this.ctx.state !== 'running') return;
      const stepDur = STYLE_TEMPO_SEC[this.musicStyle] || 0.265;
      // Catch up cleanly if tab was backgrounded
      if (this.nextNoteTime < this.ctx.currentTime - 0.5) {
        this.nextNoteTime = this.ctx.currentTime + 0.05;
      }
      while (this.nextNoteTime < this.ctx.currentTime + 0.14) {
        this.scheduleMusicStep(this.musicStep, this.nextNoteTime);
        this.musicStep++;
        this.nextNoteTime += stepDur;
      }
    }, 45);
  }

  private stopMusicLoop() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  public playStanceOrder() {
    this.unlockAndStartMusic();
    if (this.isMuted || !this.ctx) return;
    const now = this.ctx.currentTime;
    [392, 523.25].forEach((freq, i) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.055);
      gain.gain.setValueAtTime(0.14 * this.masterVolume, now + i * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.16);
      osc.connect(gain);
      this.routeSfxNode(gain, { reverbSend: 0.28, echoSend: 0.15 });
      osc.start(now + i * 0.055);
      osc.stop(now + i * 0.055 + 0.18);
    });
  }

  public playClick() {
    this.unlockAndStartMusic();
    if (this.isMuted || !this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const now = this.ctx.currentTime;

    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, now);
    osc.frequency.exponentialRampToValueAtTime(400, now + 0.05);

    gain.gain.setValueAtTime(0.15 * this.masterVolume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.05);
  }

  /**
   * Immersive Commander Sword Strike with blade air-whoosh, multi-partial steel ring,
   * armor crunch transient, and battlefield valley reverberations.
   */
  public playSwordClash(options?: {
    intensity?: number;
    pan?: number;
    isCritical?: boolean;
    weaponMaterial?: 'steel' | 'heavy' | 'mythic';
  }) {
    this.unlockAndStartMusic();
    if (this.isMuted || !this.ctx) return;

    const now = this.ctx.currentTime;
    const intensity = Math.max(0.45, Math.min(1.4, options?.intensity ?? 1.0));
    const pan = options?.pan ?? 0;
    const isCritical = options?.isCritical ?? false;
    const material = options?.weaponMaterial ?? 'steel';
    const pitchJitter = 0.94 + Math.random() * 0.12;
    const matScale = material === 'heavy' ? 0.82 : material === 'mythic' ? 1.12 : 1.0;

    // 1. Air-cleaving blade whoosh (swept bandpass noise)
    const whooshBuf = this.createNoiseBuffer(0.16, 0.48);
    if (whooshBuf) {
      const whooshSrc = this.ctx.createBufferSource();
      whooshSrc.buffer = whooshBuf;
      const whooshFilter = this.ctx.createBiquadFilter();
      whooshFilter.type = 'bandpass';
      whooshFilter.frequency.setValueAtTime(520 * pitchJitter, now);
      whooshFilter.frequency.exponentialRampToValueAtTime(2400 * matScale, now + 0.055);
      whooshFilter.frequency.exponentialRampToValueAtTime(840, now + 0.15);
      whooshFilter.Q.setValueAtTime(1.8, now);

      const whooshGain = this.ctx.createGain();
      whooshGain.gain.setValueAtTime(0.001, now);
      whooshGain.gain.linearRampToValueAtTime(0.22 * intensity * this.masterVolume, now + 0.02);
      whooshGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

      whooshSrc.connect(whooshFilter);
      whooshFilter.connect(whooshGain);
      this.routeSfxNode(whooshGain, { pan, reverbSend: 0.32 });
      whooshSrc.start(now);
      whooshSrc.stop(now + 0.17);
    }

    // 2. Impact steel spark transient (crisp metallic bite at t+0.015s)
    const impactAt = now + 0.015;
    const sparkBuf = this.createNoiseBuffer(0.075, 0.25);
    if (sparkBuf) {
      const sparkSrc = this.ctx.createBufferSource();
      sparkSrc.buffer = sparkBuf;
      const sparkFilter = this.ctx.createBiquadFilter();
      sparkFilter.type = 'highpass';
      sparkFilter.frequency.setValueAtTime(2600, impactAt);
      const sparkGain = this.ctx.createGain();
      sparkGain.gain.setValueAtTime((isCritical ? 0.34 : 0.24) * intensity * this.masterVolume, impactAt);
      sparkGain.gain.exponentialRampToValueAtTime(0.001, impactAt + 0.075);

      sparkSrc.connect(sparkFilter);
      sparkFilter.connect(sparkGain);
      this.routeSfxNode(sparkGain, {
        pan,
        reverbSend: isCritical ? 0.72 : 0.48,
        echoSend: isCritical ? 0.35 : 0.16,
      });
      sparkSrc.start(impactAt);
      sparkSrc.stop(impactAt + 0.08);
    }

    // 3. Punchy low-mid impact thump
    const thumpOsc = this.ctx.createOscillator();
    const thumpGain = this.ctx.createGain();
    thumpOsc.type = 'sine';
    thumpOsc.frequency.setValueAtTime(168 * matScale, impactAt);
    thumpOsc.frequency.exponentialRampToValueAtTime(46, impactAt + 0.12);
    thumpGain.gain.setValueAtTime(0.28 * intensity * this.masterVolume, impactAt);
    thumpGain.gain.exponentialRampToValueAtTime(0.001, impactAt + 0.13);
    thumpOsc.connect(thumpGain);
    this.routeSfxNode(thumpGain, { pan, reverbSend: 0.28 });
    thumpOsc.start(impactAt);
    thumpOsc.stop(impactAt + 0.14);

    // 4. Long shimmering metallic blade ring & stone-valley reverberation
    const partials = isCritical
      ? [1440, 2210, 3290, 4480]
      : [1520, 2340, 3420];
    const ringBus = this.ctx.createGain();
    const ringFilter = this.ctx.createBiquadFilter();
    ringFilter.type = 'bandpass';
    ringFilter.frequency.setValueAtTime(2450 * matScale * pitchJitter, impactAt);
    ringFilter.Q.setValueAtTime(4.2, impactAt);

    partials.forEach((baseFreq, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const pGain = this.ctx.createGain();
      osc.type = idx % 2 === 0 ? 'triangle' : 'sawtooth';
      const f = baseFreq * matScale * pitchJitter;
      osc.frequency.setValueAtTime(f, impactAt);
      osc.frequency.exponentialRampToValueAtTime(f * 0.94, impactAt + (isCritical ? 0.52 : 0.36));

      const partialAmp = (0.14 / (idx + 1)) * intensity * this.masterVolume;
      pGain.gain.setValueAtTime(partialAmp, impactAt);
      pGain.gain.exponentialRampToValueAtTime(0.0008, impactAt + (isCritical ? 0.54 : 0.38));

      osc.connect(pGain);
      pGain.connect(ringFilter);
      osc.start(impactAt);
      osc.stop(impactAt + (isCritical ? 0.56 : 0.4));
    });

    ringFilter.connect(ringBus);
    this.routeSfxNode(ringBus, {
      pan,
      reverbSend: isCritical ? 0.85 : 0.62,
      echoSend: isCritical ? 0.45 : 0.22,
    });
  }

  /**
   * Dynamic battlefield unit-vs-unit clash feedback with per-weapon synthesis,
   * shield deflection resonance, stereo field panning, and polyphony throttling.
   */
  public playUnitClash(
    unitType: 'swordsman' | 'pikeman' | 'mace' | 'archer' | 'cavalry' | 'knight',
    options?: { pan?: number; intensity?: number; shielded?: boolean }
  ) {
    if (this.isMuted || !this.ctx || !this.userHasInteracted) return;
    const perfNow = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (perfNow - this.lastUnitClashAt < 65) return;
    this.lastUnitClashAt = perfNow;

    const now = this.ctx.currentTime;
    const pan = options?.pan ?? 0;
    const intensity = Math.max(0.35, Math.min(1.0, options?.intensity ?? 0.65));
    const jitter = 0.9 + Math.random() * 0.2;

    if (options?.shielded) {
      // Resonant wooden & iron shield block: hollow body thock + rim clang
      const shieldOsc = this.ctx.createOscillator();
      const rimOsc = this.ctx.createOscillator();
      const shieldGain = this.ctx.createGain();
      shieldOsc.type = 'triangle';
      shieldOsc.frequency.setValueAtTime(340 * jitter, now);
      shieldOsc.frequency.exponentialRampToValueAtTime(130, now + 0.14);

      rimOsc.type = 'sine';
      rimOsc.frequency.setValueAtTime(1420 * jitter, now);
      rimOsc.frequency.exponentialRampToValueAtTime(1180, now + 0.18);

      shieldGain.gain.setValueAtTime(0.14 * intensity * this.masterVolume, now);
      shieldGain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
      shieldOsc.connect(shieldGain);
      rimOsc.connect(shieldGain);
      this.routeSfxNode(shieldGain, { pan, reverbSend: 0.42, echoSend: 0.12 });
      shieldOsc.start(now);
      rimOsc.start(now);
      shieldOsc.stop(now + 0.2);
      rimOsc.stop(now + 0.2);
      return;
    }

    if (unitType === 'mace') {
      // Heavy iron mace crunch + low skull-rattling impact thud
      const thud = this.ctx.createOscillator();
      const thudGain = this.ctx.createGain();
      thud.type = 'sine';
      thud.frequency.setValueAtTime(125 * jitter, now);
      thud.frequency.exponentialRampToValueAtTime(38, now + 0.16);
      thudGain.gain.setValueAtTime(0.22 * intensity * this.masterVolume, now);
      thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
      thud.connect(thudGain);
      this.routeSfxNode(thudGain, { pan, reverbSend: 0.38 });
      thud.start(now);
      thud.stop(now + 0.18);

      const crunchBuf = this.createNoiseBuffer(0.11, 0.28);
      if (crunchBuf) {
        const src = this.ctx.createBufferSource();
        src.buffer = crunchBuf;
        const filt = this.ctx.createBiquadFilter();
        filt.type = 'bandpass';
        filt.frequency.setValueAtTime(680 * jitter, now);
        filt.Q.setValueAtTime(1.3, now);
        const cGain = this.ctx.createGain();
        cGain.gain.setValueAtTime(0.18 * intensity * this.masterVolume, now);
        cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
        src.connect(filt);
        filt.connect(cGain);
        this.routeSfxNode(cGain, { pan, reverbSend: 0.35 });
        src.start(now);
        src.stop(now + 0.12);
      }
      return;
    }

    // Crisp steel parry / lance / pike clash
    const baseFreq =
      unitType === 'pikeman'
        ? 2580
        : unitType === 'cavalry'
        ? 1720
        : unitType === 'knight'
        ? 1940
        : 2240;

    const oscA = this.ctx.createOscillator();
    const oscB = this.ctx.createOscillator();
    const filt = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    oscA.type = 'triangle';
    oscA.frequency.setValueAtTime(baseFreq * jitter, now);
    oscA.frequency.exponentialRampToValueAtTime(baseFreq * 0.72 * jitter, now + 0.15);

    oscB.type = 'square';
    oscB.frequency.setValueAtTime(baseFreq * 1.37 * jitter, now);
    oscB.frequency.exponentialRampToValueAtTime(baseFreq * 0.91 * jitter, now + 0.13);

    filt.type = 'bandpass';
    filt.frequency.setValueAtTime(baseFreq * 1.15, now);
    filt.Q.setValueAtTime(5.2, now);

    const dur = unitType === 'knight' || unitType === 'cavalry' ? 0.22 : 0.16;
    gain.gain.setValueAtTime(0.13 * intensity * this.masterVolume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    oscA.connect(filt);
    oscB.connect(filt);
    filt.connect(gain);
    this.routeSfxNode(gain, { pan, reverbSend: 0.45, echoSend: 0.12 });

    oscA.start(now);
    oscB.start(now);
    oscA.stop(now + dur + 0.01);
    oscB.stop(now + dur + 0.01);
  }

  /**
   * Subtle throttled arrow release for archer squads on the battlefield.
   */
  public playUnitBowRelease(pan = 0) {
    if (this.isMuted || !this.ctx || !this.userHasInteracted) return;
    const perfNow = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (perfNow - this.lastUnitBowAt < 140) return;
    this.lastUnitBowAt = perfNow;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    const f = 320 * (0.92 + Math.random() * 0.16);
    osc.frequency.setValueAtTime(f, now);
    osc.frequency.exponentialRampToValueAtTime(115, now + 0.09);

    gain.gain.setValueAtTime(0.08 * this.masterVolume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(gain);
    this.routeSfxNode(gain, { pan, reverbSend: 0.24 });
    osc.start(now);
    osc.stop(now + 0.11);
  }

  /**
   * Arrow landing impact (crisp wood/armor thwack or flaming sizzle).
   */
  public playArrowImpact(isFire = false, pan = 0) {
    if (this.isMuted || !this.ctx || !this.userHasInteracted) return;
    const perfNow = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (perfNow - this.lastArrowImpactAt < 95) return;
    this.lastArrowImpactAt = perfNow;

    const now = this.ctx.currentTime;
    const buf = this.createNoiseBuffer(isFire ? 0.14 : 0.065, 0.3);
    if (buf) {
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filt = this.ctx.createBiquadFilter();
      filt.type = isFire ? 'bandpass' : 'lowpass';
      filt.frequency.setValueAtTime(isFire ? 1750 : 1200, now);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime((isFire ? 0.13 : 0.095) * this.masterVolume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + (isFire ? 0.14 : 0.065));
      src.connect(filt);
      filt.connect(gain);
      this.routeSfxNode(gain, { pan, reverbSend: isFire ? 0.4 : 0.2 });
      src.start(now);
      src.stop(now + (isFire ? 0.15 : 0.07));
    }
  }

  /**
   * Soft armored clatter when a fallen warrior drops in battle.
   */
  public playUnitFall(pan = 0, byCommander = false) {
    if (this.isMuted || !this.ctx || !this.userHasInteracted) return;
    const perfNow = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (perfNow - this.lastUnitFallAt < 110) return;
    this.lastUnitFallAt = perfNow;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(byCommander ? 230 : 165, now);
    osc.frequency.exponentialRampToValueAtTime(62, now + 0.16);
    gain.gain.setValueAtTime((byCommander ? 0.14 : 0.085) * this.masterVolume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    this.routeSfxNode(gain, { pan, reverbSend: 0.35 });
    osc.start(now);
    osc.stop(now + 0.19);
  }

  public playMarch() {
    this.unlockAndStartMusic();
    if (this.isMuted || !this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.14);

    gain.gain.setValueAtTime(0.22 * this.masterVolume, now);
    gain.gain.exponentialRampToValueAtTime(0.005, now + 0.16);

    osc.connect(gain);
    this.routeSfxNode(gain, { reverbSend: 0.32 });

    osc.start(now);
    osc.stop(now + 0.17);
  }

  public playCannon() {
    this.unlockAndStartMusic();
    if (this.isMuted || !this.ctx) return;

    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(32, now + 0.42);

    oscGain.gain.setValueAtTime(0.55 * this.masterVolume, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.46);

    osc.connect(oscGain);
    this.routeSfxNode(oscGain, { reverbSend: 0.55, echoSend: 0.25 });

    const bufferSize = Math.floor(this.ctx.sampleRate * 0.35);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(640, now);
    filter.frequency.exponentialRampToValueAtTime(80, now + 0.35);

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.45 * this.masterVolume, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    whiteNoise.connect(filter);
    filter.connect(noiseGain);
    this.routeSfxNode(noiseGain, { reverbSend: 0.65, echoSend: 0.32 });

    osc.start(now);
    whiteNoise.start(now);
    osc.stop(now + 0.48);
    whiteNoise.stop(now + 0.36);
  }

  /**
   * Procedural Water Splash audio when cannonballs hit water or already-sunk ships.
   */
  public playWaterSplash() {
    this.unlockAndStartMusic();
    if (this.isMuted || !this.ctx) return;

    const now = this.ctx.currentTime;

    // Bandpass noise burst for spray
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.45);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.4));
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(950, now);
    filter.frequency.exponentialRampToValueAtTime(340, now + 0.42);
    filter.Q.setValueAtTime(1.4, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.42 * this.masterVolume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

    src.connect(filter);
    filter.connect(gain);
    this.routeSfxNode(gain, { reverbSend: 0.35 });
    src.start(now);
    src.stop(now + 0.45);

    // Bubble plop resonance
    const plop = this.ctx.createOscillator();
    const plopGain = this.ctx.createGain();
    plop.type = 'sine';
    plop.frequency.setValueAtTime(160, now + 0.03);
    plop.frequency.exponentialRampToValueAtTime(420, now + 0.16);
    plopGain.gain.setValueAtTime(0.22 * this.masterVolume, now + 0.03);
    plopGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    plop.connect(plopGain);
    this.routeSfxNode(plopGain, { reverbSend: 0.25 });
    plop.start(now + 0.03);
    plop.stop(now + 0.19);
  }

  public playCoin() {
    this.unlockAndStartMusic();
    if (this.isMuted || !this.ctx) return;

    const now = this.ctx.currentTime;
    const playChime = (freq: number, delay: number) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + delay);

      gain.gain.setValueAtTime(0, now + delay);
      gain.gain.linearRampToValueAtTime(0.24 * this.masterVolume, now + delay + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.35);

      osc.connect(gain);
      this.routeSfxNode(gain, { reverbSend: 0.35, echoSend: 0.15 });

      osc.start(now + delay);
      osc.stop(now + delay + 0.36);
    };

    playChime(1320, 0);
    playChime(1980, 0.08);
  }

  public playConquest() {
    this.unlockAndStartMusic();
    if (this.isMuted || !this.ctx) return;

    const now = this.ctx.currentTime;
    const notes = [440, 554, 659, 880];

    notes.forEach((freq, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.09);

      gain.gain.setValueAtTime(0.24 * this.masterVolume, now + idx * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.4);

      osc.connect(gain);
      this.routeSfxNode(gain, { reverbSend: 0.52, echoSend: 0.25 });

      osc.start(now + idx * 0.09);
      osc.stop(now + idx * 0.09 + 0.42);
    });
  }

  /**
   * Resonant Battlefield War Horn Rally call with valley echoes.
   */
  public playWarHorn() {
    this.unlockAndStartMusic();
    if (this.isMuted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const hornNotes = [
      { f: 146.83, t: 0, d: 0.45 },
      { f: 220.0, t: 0.04, d: 0.52 },
      { f: 293.66, t: 0.16, d: 0.65 },
      { f: 440.0, t: 0.28, d: 0.72 },
    ];
    hornNotes.forEach(({ f, t, d }, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const filt = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = idx < 2 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(f * 0.94, now + t);
      osc.frequency.exponentialRampToValueAtTime(f, now + t + 0.09);
      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(1150, now + t);
      gain.gain.setValueAtTime(0.001, now + t);
      gain.gain.linearRampToValueAtTime(0.15 * this.masterVolume, now + t + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + t + d);
      osc.connect(filt);
      filt.connect(gain);
      this.routeSfxNode(gain, { reverbSend: 0.7, echoSend: 0.48 });
      osc.start(now + t);
      osc.stop(now + t + d + 0.03);
    });
  }

  /**
   * Epic Victory Brass Fanfare with Timpani Triplets, Shimmering Chimes & Stereo Echoes.
   */
  public playVictory() {
    this.unlockAndStartMusic();
    if (this.isMuted || !this.ctx) return;

    const now = this.ctx.currentTime;
    // Ascending heroic brass chord progression (C5 -> D5 -> E5 -> Grand G5 Triumph)
    const chords = [
      { f: [261.63, 523.25, 659.25, 783.99], t: 0.0, d: 0.34, pan: -0.15 },
      { f: [293.66, 587.33, 739.99, 880.0], t: 0.26, d: 0.34, pan: 0.15 },
      { f: [329.63, 659.25, 830.61, 987.77], t: 0.52, d: 0.36, pan: -0.1 },
      { f: [392.0, 783.99, 987.77, 1174.66, 1567.98], t: 0.8, d: 1.35, pan: 0.0 },
    ];

    chords.forEach(({ f, t, d, pan }, cIdx) => {
      const isFinal = cIdx === chords.length - 1;
      f.forEach((freq, vIdx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const filt = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        osc.type = vIdx === 0 ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(freq * 0.992, now + t);
        osc.frequency.exponentialRampToValueAtTime(freq, now + t + 0.04);

        filt.type = 'lowpass';
        filt.frequency.setValueAtTime(isFinal ? 2600 : 1950, now + t);
        filt.frequency.exponentialRampToValueAtTime(950, now + t + d);

        const amp = (isFinal ? 0.14 : 0.12) * this.masterVolume;
        gain.gain.setValueAtTime(0.001, now + t);
        gain.gain.linearRampToValueAtTime(amp, now + t + 0.03);
        gain.gain.setValueAtTime(amp * 0.82, now + t + d * 0.55);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + t + d);

        osc.connect(filt);
        filt.connect(gain);
        this.routeSfxNode(gain, {
          pan,
          reverbSend: isFinal ? 0.88 : 0.55,
          echoSend: isFinal ? 0.65 : 0.3,
        });

        osc.start(now + t);
        osc.stop(now + t + d + 0.03);
      });

      // Timpani punctuation on chord strikes
      if (this.ctx) {
        const drum = this.ctx.createOscillator();
        const dGain = this.ctx.createGain();
        drum.type = 'sine';
        drum.frequency.setValueAtTime(isFinal ? 132 : 108, now + t);
        drum.frequency.exponentialRampToValueAtTime(42, now + t + (isFinal ? 0.42 : 0.22));
        dGain.gain.setValueAtTime((isFinal ? 0.32 : 0.2) * this.masterVolume, now + t);
        dGain.gain.exponentialRampToValueAtTime(0.001, now + t + (isFinal ? 0.45 : 0.24));
        drum.connect(dGain);
        this.routeSfxNode(dGain, { reverbSend: 0.55, echoSend: isFinal ? 0.32 : 0.12 });
        drum.start(now + t);
        drum.stop(now + t + 0.46);
      }
    });

    // Shimmering triumph bell overtone cascade on the final victory chord
    [1567.98, 1975.53, 2349.32].forEach((bellFreq, bIdx) => {
      if (!this.ctx) return;
      const startT = now + 0.84 + bIdx * 0.07;
      const bell = this.ctx.createOscillator();
      const bGain = this.ctx.createGain();
      bell.type = 'sine';
      bell.frequency.setValueAtTime(bellFreq, startT);
      bGain.gain.setValueAtTime(0.09 * this.masterVolume, startT);
      bGain.gain.exponentialRampToValueAtTime(0.0008, startT + 0.9);
      bell.connect(bGain);
      this.routeSfxNode(bGain, {
        pan: (bIdx - 1) * 0.35,
        reverbSend: 0.85,
        echoSend: 0.55,
      });
      bell.start(startT);
      bell.stop(startT + 0.92);
    });
  }

  /**
   * Somber Battlefield Defeat Brass & Distant Echoing Drum.
   */
  public playDefeat() {
    this.unlockAndStartMusic();
    if (this.isMuted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const notes = [
      { f: [293.66, 220.0], t: 0.0, d: 0.42 },
      { f: [261.63, 196.0], t: 0.35, d: 0.45 },
      { f: [220.0, 146.83], t: 0.72, d: 1.05 },
    ];
    notes.forEach(({ f, t, d }, idx) => {
      f.forEach((freq) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const filt = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + t);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.97, now + t + d);
        filt.type = 'lowpass';
        filt.frequency.setValueAtTime(920, now + t);
        gain.gain.setValueAtTime(0.001, now + t);
        gain.gain.linearRampToValueAtTime(0.14 * this.masterVolume, now + t + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + t + d);
        osc.connect(filt);
        filt.connect(gain);
        this.routeSfxNode(gain, {
          reverbSend: idx === 2 ? 0.82 : 0.5,
          echoSend: idx === 2 ? 0.45 : 0.2,
        });
        osc.start(now + t);
        osc.stop(now + t + d + 0.03);
      });
    });
  }

  public playPackOpeningSuspense() {
    this.unlockAndStartMusic();
    if (this.isMuted || !this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(900, now + 1.4);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(300, now);
    filter.frequency.exponentialRampToValueAtTime(2500, now + 1.4);

    gain.gain.setValueAtTime(0.05 * this.masterVolume, now);
    gain.gain.linearRampToValueAtTime(0.3 * this.masterVolume, now + 1.3);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.5);

    osc.connect(filter);
    filter.connect(gain);
    this.routeSfxNode(gain, { reverbSend: 0.45 });

    osc.start(now);
    osc.stop(now + 1.5);
  }

  public playLegendaryJackpot() {
    this.unlockAndStartMusic();
    if (this.isMuted || !this.ctx) return;

    const now = this.ctx.currentTime;
    const freqs = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98, 2093.0];
    freqs.forEach((freq, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);

      gain.gain.setValueAtTime(0.22 * this.masterVolume, now + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.6);

      osc.connect(gain);
      this.routeSfxNode(gain, { reverbSend: 0.72, echoSend: 0.42 });

      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.62);
    });
  }

  public playOverdriveRoar() {
    this.unlockAndStartMusic();
    if (this.isMuted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const chord = [146.83, 220, 293.66, 440, 587.33];
    chord.forEach((freq, i) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = i < 2 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq * 0.96, now);
      osc.frequency.exponentialRampToValueAtTime(freq, now + 0.14);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.16 * this.masterVolume, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
      osc.connect(gain);
      this.routeSfxNode(gain, { reverbSend: 0.75, echoSend: 0.45 });
      osc.start(now);
      osc.stop(now + 0.88);
    });
  }

  public playRelicCapture() {
    this.unlockAndStartMusic();
    if (this.isMuted || !this.ctx) return;
    const now = this.ctx.currentTime;
    [587.33, 880, 1174.66].forEach((freq, i) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.06);
      gain.gain.setValueAtTime(0.22 * this.masterVolume, now + i * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.35);
      osc.connect(gain);
      this.routeSfxNode(gain, { reverbSend: 0.6, echoSend: 0.32 });
      osc.start(now + i * 0.06);
      osc.stop(now + i * 0.06 + 0.38);
    });
  }

  /**
   * Procedural Warhorse Neigh / Whinny (vibrato formant cascade + breathy snort)
   */
  public playHorseNeigh() {
    this.unlockAndStartMusic();
    if (this.isMuted || !this.ctx) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const vibrato = this.ctx.createOscillator();
    const vibGain = this.ctx.createGain();
    const formant = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc2.type = 'triangle';

    // Expressive whinny pitch contour: sharp rise then rapid warble descend
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.14);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.32);
    osc.frequency.exponentialRampToValueAtTime(270, now + 0.56);

    osc2.frequency.setValueAtTime(510, now);
    osc2.frequency.exponentialRampToValueAtTime(1120, now + 0.14);
    osc2.frequency.exponentialRampToValueAtTime(390, now + 0.56);

    vibrato.type = 'sine';
    vibrato.frequency.setValueAtTime(19, now);
    vibGain.gain.setValueAtTime(42, now);
    vibrato.connect(vibGain);
    vibGain.connect(osc.frequency);
    vibGain.connect(osc2.frequency);

    formant.type = 'bandpass';
    formant.frequency.setValueAtTime(1150, now);
    formant.frequency.exponentialRampToValueAtTime(720, now + 0.54);
    formant.Q.setValueAtTime(2.6, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.24 * this.masterVolume, now + 0.06);
    gain.gain.setValueAtTime(0.2 * this.masterVolume, now + 0.3);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);

    osc.connect(formant);
    osc2.connect(formant);
    formant.connect(gain);
    this.routeSfxNode(gain, { reverbSend: 0.45, echoSend: 0.18 });

    osc.start(now);
    osc2.start(now);
    vibrato.start(now);
    osc.stop(now + 0.6);
    osc2.stop(now + 0.6);
    vibrato.stop(now + 0.6);
  }

  /**
   * Procedural Horse Leap & Hoof Launch Thud
   */
  public playHorseJump() {
    this.unlockAndStartMusic();
    if (this.isMuted || !this.ctx) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(135, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.18);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.34);

    gain.gain.setValueAtTime(0.28 * this.masterVolume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

    osc.connect(gain);
    this.routeSfxNode(gain, { reverbSend: 0.35 });
    osc.start(now);
    osc.stop(now + 0.38);
  }

  /**
   * Procedural Bow String Twang & Arrow Release
   */
  public playBowTwang(tier: 1 | 2 | 3 = 1) {
    this.unlockAndStartMusic();
    if (this.isMuted || !this.ctx) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = tier === 3 ? 'sawtooth' : 'triangle';
    const startFreq = tier === 3 ? 620 : tier === 2 ? 460 : 380;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.16);

    gain.gain.setValueAtTime(0.24 * this.masterVolume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc.connect(gain);
    this.routeSfxNode(gain, { reverbSend: 0.38, echoSend: tier === 3 ? 0.25 : 0.1 });
    osc.start(now);
    osc.stop(now + 0.2);
  }
}

export const sound = new SoundEngine();
