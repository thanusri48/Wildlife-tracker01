export class AudioEngine {
  constructor(muted = false) {
    this.muted = Boolean(muted);
    this.unlocked = false;
    this.ctx = null;
    this.lastStepAt = 0;
  }

  unlock() {
    this.unlocked = true;
    if (!this.muted) {
      this._ensureContext();
    }
  }

  _ensureContext() {
    if (this.muted || !this.unlocked) return null;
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

  setMuted(muted) {
    this.muted = Boolean(muted);
  }

  isMuted() {
    return this.muted;
  }

  _tone({ freq = 440, endFreq = null, duration = 0.12, type = 'sine', gain = 0.08, delay = 0 }) {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.exponentialRampToValueAtTime(gain, now + 0.015);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playStep(stealth = false) {
    const now = performance.now();
    const interval = stealth ? 360 : 230;
    if (now - this.lastStepAt < interval) return;
    this.lastStepAt = now;
    this._tone({
      freq: stealth ? 110 : 150,
      endFreq: 70,
      duration: 0.05,
      type: 'triangle',
      gain: stealth ? 0.025 : 0.045,
    });
  }

  playPrintFound() {
    this._tone({ freq: 520, endFreq: 780, duration: 0.12, type: 'sine', gain: 0.07 });
    this._tone({ freq: 780, endFreq: 980, duration: 0.1, type: 'sine', gain: 0.05, delay: 0.06 });
  }

  playPing() {
    this.playPrintFound();
  }

  playCorrect() {
    this._tone({ freq: 523.25, duration: 0.11, type: 'triangle', gain: 0.09 });
    this._tone({ freq: 659.25, duration: 0.11, type: 'triangle', gain: 0.09, delay: 0.09 });
    this._tone({ freq: 783.99, duration: 0.18, type: 'triangle', gain: 0.1, delay: 0.18 });
  }

  playWrongAnswer() {
    this._tone({ freq: 240, endFreq: 170, duration: 0.16, type: 'sawtooth', gain: 0.06 });
    this._tone({ freq: 185, endFreq: 120, duration: 0.22, type: 'sawtooth', gain: 0.06, delay: 0.14 });
  }

  playScanSuccess() {
    this.playCorrect();
  }

  playAlert() {
    this._tone({ freq: 680, endFreq: 420, duration: 0.14, type: 'sawtooth', gain: 0.05 });
  }

  playHazard() {
    this._tone({ freq: 180, endFreq: 75, duration: 0.22, type: 'sawtooth', gain: 0.09 });
  }

  playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this._tone({ freq: n, duration: 0.18, type: 'triangle', gain: 0.09, delay: idx * 0.11 });
    });
  }

  playGameOver() {
    this._tone({ freq: 300, endFreq: 160, duration: 0.25, type: 'sawtooth', gain: 0.07 });
    this._tone({ freq: 200, endFreq: 95, duration: 0.35, type: 'sawtooth', gain: 0.07, delay: 0.22 });
  }
}
