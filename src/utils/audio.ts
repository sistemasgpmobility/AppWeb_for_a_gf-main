// Web Audio API sound generator for authentic intimate sounds

class SoundEngine {
  private ctx: AudioContext | null = null;
  private musicInterval: number | null = null;
  private isMusicPlaying = false;
  private currentTrackIdx = 0;

  private unlocked = false;
  private autoUnlockInstalled = false;

  private initCtx() {
    if (!this.ctx) {
      const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtxClass) {
        this.ctx = new AudioCtxClass();
      }
    }
    // iOS Safari también usa el estado "interrupted"; cualquier estado distinto de "running" se intenta reanudar.
    if (this.ctx && this.ctx.state !== 'running') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  /**
   * Debe llamarse dentro de un gesto del usuario (toque/clic).
   * Crea el AudioContext, hace resume() y reproduce un buffer mudo, que es lo que
   * iOS Safari exige para dejar sonar el audio después.
   */
  public unlock(): Promise<void> {
    const ctx = this.initCtx();
    if (!ctx) return Promise.resolve();
    if (!this.unlocked) {
      try {
        const buffer = ctx.createBuffer(1, 1, 22050);
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        source.start(0);
        this.unlocked = true;
      } catch {
        // si falla, el siguiente gesto lo reintenta
      }
    }
    return ctx.state === 'running' ? Promise.resolve() : ctx.resume().catch(() => {});
  }

  /** Instala listeners globales que desbloquean el audio en el primer toque y lo reanudan al volver a la app. */
  public installAutoUnlock() {
    if (this.autoUnlockInstalled || typeof window === 'undefined') return;
    this.autoUnlockInstalled = true;

    const gestures = ['touchend', 'pointerdown', 'click', 'keydown'] as const;
    const onGesture = () => {
      this.unlock().then(() => {
        if (this.ctx && this.ctx.state === 'running') {
          gestures.forEach((g) => window.removeEventListener(g, onGesture));
        }
      });
    };
    gestures.forEach((g) => window.addEventListener(g, onGesture, { passive: true }));

    // iOS suspende el contexto al enviar la app a segundo plano.
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && this.ctx && this.ctx.state !== 'running') {
        this.ctx.resume().catch(() => {});
      }
    });
  }

  /** Vibración háptica web. No hace nada donde no existe (iOS Safari no la soporta). */
  public haptic(pattern: number | number[] = 40) {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(pattern);
      } catch {
        // ignorar
      }
    }
  }

  // Soft romantic heartbeat / haptic touch sound
  public playHeartbeat() {
    const ctx = this.initCtx();
    if (!ctx) return;

    const now = ctx.currentTime;
    
    // First beat
    this.createBeat(ctx, now, 65, 0.12, 0.28);
    // Second beat
    this.createBeat(ctx, now + 0.13, 50, 0.16, 0.22);
  }

  private createBeat(ctx: AudioContext, time: number, freq: number, duration: number, gainVal: number) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);
    osc.frequency.exponentialRampToValueAtTime(30, time + duration);

    gain.gain.setValueAtTime(gainVal, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(time);
    osc.stop(time + duration);
  }

  // Sparkling harmonic love chime
  public playLoveChime() {
    const ctx = this.initCtx();
    if (!ctx) return;

    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    const now = ctx.currentTime;

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.05);

      gain.gain.setValueAtTime(0.12, now + idx * 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.05 + 0.45);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + idx * 0.05);
      osc.stop(now + idx * 0.05 + 0.5);
    });
  }

  // NFC tap sync sound: dual tone soft vibration chime
  public playNfcTap() {
    const ctx = this.initCtx();
    if (!ctx) return;

    const now = ctx.currentTime;
    
    // Gentle sub buzz
    const buzzOsc = ctx.createOscillator();
    const buzzGain = ctx.createGain();
    buzzOsc.type = 'sine';
    buzzOsc.frequency.setValueAtTime(80, now);
    buzzGain.gain.setValueAtTime(0.2, now);
    buzzGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    buzzOsc.connect(buzzGain);
    buzzGain.connect(ctx.destination);
    buzzOsc.start(now);
    buzzOsc.stop(now + 0.15);

    // Sweet resonance chime
    const chimeOsc = ctx.createOscillator();
    const chimeGain = ctx.createGain();
    chimeOsc.type = 'sine';
    chimeOsc.frequency.setValueAtTime(880, now + 0.08); // A5
    chimeOsc.frequency.exponentialRampToValueAtTime(1174.66, now + 0.25); // D6
    chimeGain.gain.setValueAtTime(0.15, now + 0.08);
    chimeGain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
    chimeOsc.connect(chimeGain);
    chimeGain.connect(ctx.destination);
    chimeOsc.start(now + 0.08);
    chimeOsc.stop(now + 0.65);
  }

  // Background romantic musical chords loop (soft warm Rhodes piano simulation)
  public startMusic(trackIndex: number = 0) {
    const ctx = this.initCtx();
    if (!ctx) return;

    this.stopMusic();
    this.isMusicPlaying = true;
    this.currentTrackIdx = trackIndex;

    const chords = [
      // Fmaj7
      [349.23, 440.00, 523.25, 659.25],
      // Em7
      [329.63, 392.00, 493.88, 587.33],
      // Dm7
      [293.66, 349.23, 440.00, 523.25],
      // Cmaj7
      [261.63, 329.63, 392.00, 493.88]
    ];

    let chordStep = 0;

    const playChord = () => {
      if (!this.isMusicPlaying || !this.ctx) return;
      const currentChord = chords[chordStep % chords.length];
      chordStep++;
      const now = this.ctx.currentTime;

      currentChord.forEach((f, i) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + i * 0.04);

        // Soft bell-like swell and decay
        gain.gain.setValueAtTime(0.0001, now + i * 0.04);
        gain.gain.linearRampToValueAtTime(0.035, now + i * 0.04 + 0.1);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.04 + 1.8);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now + i * 0.04);
        osc.stop(now + i * 0.04 + 1.9);
      });
    };

    playChord();
    this.musicInterval = window.setInterval(playChord, 2000);
  }

  public stopMusic() {
    this.isMusicPlaying = false;
    if (this.musicInterval !== null) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
  }

  // Voice note warm simulation playback
  public playVoiceNoteSample() {
    const ctx = this.initCtx();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Simulate sweet recorded message tones (human vocal formant simulation)
    const tones = [260, 310, 290, 340, 260, 220];
    tones.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const time = now + idx * 0.15;

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, time);

      gain.gain.setValueAtTime(0.001, time);
      gain.gain.linearRampToValueAtTime(0.08, time + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.18);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(time);
      osc.stop(time + 0.2);
    });
  }
}

export const soundEngine = new SoundEngine();
