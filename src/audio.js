/**
 * Synthétiseur Web Audio procédural Solarpunk (kalimba boisé, carillons pentatoniques Lydiens,
 * gouttes d'eau cristallines et harpe solaire). Zéro dépendance externe.
 */
export class SolarpunkAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    try {
      this.muted = localStorage.getItem('helios_muted') === '1';
    } catch {
      this.muted = false;
    }
  }

  ensureContext() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    try {
      localStorage.setItem('helios_muted', this.muted ? '1' : '0');
    } catch {
      // Ignore storage quota errors
    }
    if (!this.muted) {
      this.playSoftTick();
    }
    return this.muted;
  }

  playTone({ freq, type = 'sine', duration = 0.22, gain = 0.12, delay = 0, slideTo = null }) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
    }

    amp.gain.setValueAtTime(0.0001, start);
    amp.gain.linearRampToValueAtTime(gain, start + 0.014);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(amp);
    amp.connect(ctx.destination);

    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  playSoftTick() {
    this.playTone({ freq: 520, type: 'triangle', duration: 0.06, gain: 0.045, slideTo: 620 });
  }

  playPlant(family = 'flora') {
    if (family === 'water') {
      this.playTone({ freq: 440, type: 'sine', duration: 0.16, gain: 0.11, slideTo: 780 });
      this.playTone({ freq: 880, type: 'sine', duration: 0.12, gain: 0.06, delay: 0.05, slideTo: 1180 });
      return;
    }
    if (family === 'solar') {
      this.playTone({ freq: 587.33, type: 'triangle', duration: 0.18, gain: 0.09 });
      this.playTone({ freq: 880, type: 'sine', duration: 0.22, gain: 0.08, delay: 0.04 });
      return;
    }
    if (family === 'wildcard') {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, idx) => {
        this.playTone({ freq: f, type: 'triangle', duration: 0.16, gain: 0.07, delay: idx * 0.035 });
      });
      return;
    }
    // Kalimba boisé doux pour la flore
    this.playTone({ freq: 329.63, type: 'triangle', duration: 0.14, gain: 0.11, slideTo: 349.23 });
    this.playTone({ freq: 659.25, type: 'sine', duration: 0.11, gain: 0.05, delay: 0.02 });
  }

  playMerge(cascadeStep = 1, tier = 2) {
    // Gamme Lydienne lumineuse (Fa Lydien : F G A B C D E) façon Studio Ghibli
    const lydianScale = [349.23, 392.0, 440.0, 493.88, 523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 987.77, 1046.5];
    const offset = Math.min(lydianScale.length - 4, (cascadeStep - 1) * 2 + Math.max(0, tier - 2));
    const chord = [
      lydianScale[offset],
      lydianScale[offset + 2],
      lydianScale[offset + 3],
      lydianScale[Math.min(lydianScale.length - 1, offset + 5)]
    ];

    chord.forEach((freq, i) => {
      this.playTone({
        freq,
        type: i % 2 === 0 ? 'triangle' : 'sine',
        duration: 0.36 + cascadeStep * 0.06,
        gain: 0.10 - i * 0.015,
        delay: i * 0.055
      });
    });
  }

  playSunbeam() {
    const shimmer = [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98];
    shimmer.forEach((freq, idx) => {
      this.playTone({
        freq,
        type: 'sine',
        duration: 0.45,
        gain: 0.085,
        delay: idx * 0.04
      });
    });
  }

  playTierUp() {
    const fanfare = [349.23, 440.0, 523.25, 659.25, 783.99, 1046.5];
    fanfare.forEach((freq, idx) => {
      this.playTone({
        freq,
        type: idx < 3 ? 'triangle' : 'sine',
        duration: 0.5,
        gain: 0.1,
        delay: idx * 0.07
      });
    });
  }

  playSwap() {
    this.playTone({ freq: 392, type: 'sine', duration: 0.1, gain: 0.07, slideTo: 523.25 });
  }
}
