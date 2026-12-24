// public/rebirth/sfx.js
// Pure Web Audio API 16-group Basquiat Life Roguelike Sound Effects Engine
// Zero external audio files · DynamicsCompressor limiter · Safe silent degradation

const SFX_STORAGE_KEY = 'rebirth_sfx_enabled_v2';

class RebirthSfx {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.compressor = null;
    this.noiseBuf = null;
    this.enabled = this._loadPref();
    this.lastPlayed = new Map();
    this._unlockBound = null;
  }

  _loadPref() {
    try {
      const v = localStorage.getItem(SFX_STORAGE_KEY);
      if (v === '0' || v === 'false') return false;
      return true; // Default ON; smoothly unlocks on first user gesture
    } catch {
      return true;
    }
  }

  isEnabled() {
    return this.enabled;
  }

  setEnabled(flag) {
    this.enabled = Boolean(flag);
    try {
      localStorage.setItem(SFX_STORAGE_KEY, this.enabled ? '1' : '0');
    } catch {
      // ignore storage errors
    }
    if (this.enabled) {
      this.unlock();
      this.click();
    }
    return this.enabled;
  }

  toggle() {
    return this.setEnabled(!this.enabled);
  }

  bindAutoUnlock() {
    if (typeof window === 'undefined' || this._unlockBound) return;
    this._unlockBound = () => {
      if (this.enabled) this.unlock();
    };
    window.addEventListener('pointerdown', this._unlockBound, { passive: true });
    window.addEventListener('keydown', this._unlockBound, { passive: true });
  }

  unlock() {
    if (!this.enabled) return null;
    if (typeof window === 'undefined') return null;
    try {
      const AudioCtx = window.AudioContext || window['webkitAudioContext'];
      if (!AudioCtx) return null;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
        this.compressor = this.ctx.createDynamicsCompressor();
        this.compressor.threshold.setValueAtTime(-14, this.ctx.currentTime);
        this.compressor.knee.setValueAtTime(18, this.ctx.currentTime);
        this.compressor.ratio.setValueAtTime(6, this.ctx.currentTime);
        this.compressor.attack.setValueAtTime(0.004, this.ctx.currentTime);
        this.compressor.release.setValueAtTime(0.14, this.ctx.currentTime);

        this.master = this.ctx.createGain();
        this.master.gain.setValueAtTime(0.32, this.ctx.currentTime);

        this.compressor.connect(this.master);
        this.master.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  _ready(key, throttleMs = 24) {
    if (!this.enabled) return null;
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const prev = this.lastPlayed.get(key) || 0;
    if (throttleMs > 0 && nowMs - prev < throttleMs) return null;
    this.lastPlayed.set(key, nowMs);
    const ctx = this.unlock();
    if (!ctx || !this.compressor) return null;
    return ctx;
  }

  _getNoiseBuffer(ctx) {
    if (this.noiseBuf && this.noiseBuf.sampleRate === ctx.sampleRate) {
      return this.noiseBuf;
    }
    const len = Math.floor(ctx.sampleRate * 1.2);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuf = buf;
    return buf;
  }

  _tone(ctx, {
    type = 'sine',
    freq = 440,
    freqEnd = null,
    start = 0,
    dur = 0.12,
    gain = 0.25,
    attack = 0.005,
    filterFreq = null,
    detune = 0,
  }) {
    const t0 = ctx.currentTime + start;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freq), t0);
    if (freqEnd !== null && freqEnd > 0) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t0 + dur);
    }
    if (detune) osc.detune.setValueAtTime(detune, t0);

    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(gain, t0 + Math.min(attack, dur * 0.4));
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    if (filterFreq) {
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.setValueAtTime(filterFreq, t0);
      osc.connect(f);
      f.connect(env);
    } else {
      osc.connect(env);
    }
    env.connect(this.compressor);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  _noise(ctx, {
    start = 0,
    dur = 0.06,
    gain = 0.16,
    filterType = 'bandpass',
    freq = 1600,
    freqEnd = null,
    q = 1.6,
  }) {
    const t0 = ctx.currentTime + start;
    const src = ctx.createBufferSource();
    src.buffer = this._getNoiseBuffer(ctx);

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(freq, t0);
    if (freqEnd !== null && freqEnd > 0) {
      filter.frequency.exponentialRampToValueAtTime(freqEnd, t0 + dur);
    }
    filter.Q.setValueAtTime(q, t0);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(gain, t0 + Math.min(0.006, dur * 0.3));
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    src.connect(filter);
    filter.connect(env);
    env.connect(this.compressor);
    src.start(t0);
    src.stop(t0 + dur + 0.02);
  }

  // ==================== 1. BASE TACTILE ====================
  // 1. click: 35ms crisp wood/paper tap
  click() {
    try {
      const ctx = this._ready('click', 26);
      if (!ctx) return;
      this._tone(ctx, { type: 'sine', freq: 520, freqEnd: 320, dur: 0.036, gain: 0.2, attack: 0.003 });
      this._noise(ctx, { dur: 0.022, gain: 0.1, filterType: 'bandpass', freq: 2400, q: 2.2 });
    } catch {}
  }

  // 2. cardFlip: 70ms paper whoosh
  cardFlip() {
    try {
      const ctx = this._ready('cardFlip', 40);
      if (!ctx) return;
      this._noise(ctx, { dur: 0.072, gain: 0.17, filterType: 'bandpass', freq: 950, freqEnd: 2900, q: 1.4 });
      this._tone(ctx, { type: 'triangle', freq: 260, freqEnd: 380, dur: 0.05, gain: 0.06 });
    } catch {}
  }

  // 3. talentPick(step): rising pluck (C5 -> E5 -> G5)
  talentPick(step = 1) {
    try {
      const ctx = this._ready('talentPick', 30);
      if (!ctx) return;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      const f = notes[Math.max(0, Math.min(notes.length - 1, (step || 1) - 1))];
      this._tone(ctx, { type: 'triangle', freq: f, dur: 0.16, gain: 0.26, attack: 0.004 });
      this._tone(ctx, { type: 'sine', freq: f * 2, dur: 0.09, gain: 0.08, attack: 0.003 });
    } catch {}
  }

  // ==================== 2. GAMBLE & TACTICS ====================
  // 4. diceTick(i): short mechanical tick rising with step
  diceTick(i = 0) {
    try {
      const ctx = this._ready('diceTick', 18);
      if (!ctx) return;
      const f = 540 + Math.min(12, i) * 38;
      this._tone(ctx, { type: 'square', freq: f, freqEnd: f * 0.72, dur: 0.024, gain: 0.1, filterFreq: 1800 });
      this._noise(ctx, { dur: 0.016, gain: 0.09, filterType: 'highpass', freq: 2600 });
    } catch {}
  }

  // 5. allIn: low charge push + crisp metallic chip clink
  allIn() {
    try {
      const ctx = this._ready('allIn', 60);
      if (!ctx) return;
      this._tone(ctx, { type: 'sawtooth', freq: 110, freqEnd: 260, dur: 0.18, gain: 0.22, filterFreq: 720 });
      this._tone(ctx, { type: 'sine', freq: 1760, freqEnd: 1820, start: 0.06, dur: 0.16, gain: 0.18 });
      this._tone(ctx, { type: 'sine', freq: 2637, start: 0.09, dur: 0.18, gain: 0.14 });
    } catch {}
  }

  // 6. reroll: tape rewind sweep + card brush
  reroll() {
    try {
      const ctx = this._ready('reroll', 80);
      if (!ctx) return;
      this._tone(ctx, { type: 'triangle', freq: 300, freqEnd: 780, dur: 0.16, gain: 0.2 });
      this._tone(ctx, { type: 'sine', freq: 720, freqEnd: 460, start: 0.1, dur: 0.11, gain: 0.14 });
      this._noise(ctx, { dur: 0.12, gain: 0.14, filterType: 'bandpass', freq: 2600, freqEnd: 900, q: 1.8 });
    } catch {}
  }

  // 7. shuffle: triple paper shuffle brush
  shuffle() {
    try {
      const ctx = this._ready('shuffle', 80);
      if (!ctx) return;
      [0, 0.055, 0.11].forEach((offset, idx) => {
        this._noise(ctx, {
          start: offset,
          dur: 0.048,
          gain: 0.17,
          filterType: 'bandpass',
          freq: 1200 + idx * 450,
          freqEnd: 2800,
          q: 1.5,
        });
      });
    } catch {}
  }

  // 8. marketOpen: mysterious bronze bell / low door chord
  marketOpen() {
    try {
      const ctx = this._ready('marketOpen', 120);
      if (!ctx) return;
      this._tone(ctx, { type: 'triangle', freq: 146.83, dur: 0.52, gain: 0.24, filterFreq: 680 });
      this._tone(ctx, { type: 'sine', freq: 220, start: 0.04, dur: 0.45, gain: 0.18 });
      this._tone(ctx, { type: 'sine', freq: 329.63, start: 0.08, dur: 0.44, gain: 0.15 });
      this._tone(ctx, { type: 'sine', freq: 880, start: 0.11, dur: 0.36, gain: 0.11, detune: 7 });
    } catch {}
  }

  // ==================== 3. FOUR-TIER OUTCOMES & KEY EVENTS ====================
  // 9. success: warm major triad C5-E5-G5
  success() {
    try {
      const ctx = this._ready('success', 60);
      if (!ctx) return;
      [523.25, 659.25, 783.99].forEach((f, i) => {
        this._tone(ctx, { type: 'triangle', freq: f, start: i * 0.048, dur: 0.22, gain: 0.22 });
      });
    } catch {}
  }

  // 10. crit: stamp thud + jazz maj7 sparkle arpeggio (C5-E5-G5-B5-D6)
  crit() {
    try {
      const ctx = this._ready('crit', 80);
      if (!ctx) return;
      // Heavy stamp thud
      this._tone(ctx, { type: 'sine', freq: 150, freqEnd: 52, dur: 0.16, gain: 0.36, attack: 0.003 });
      this._noise(ctx, { dur: 0.05, gain: 0.16, filterType: 'lowpass', freq: 1100 });
      // Sparkling Cmaj9 arpeggio
      const arp = [523.25, 659.25, 783.99, 987.77, 1174.66];
      arp.forEach((f, i) => {
        this._tone(ctx, { type: 'triangle', freq: f, start: 0.03 + i * 0.045, dur: 0.32, gain: 0.2 });
        this._tone(ctx, { type: 'sine', freq: f * 2, start: 0.03 + i * 0.045, dur: 0.18, gain: 0.07 });
      });
    } catch {}
  }

  // 11. fail: restrained two-note sigh (E4 -> C#4)
  fail() {
    try {
      const ctx = this._ready('fail', 60);
      if (!ctx) return;
      this._tone(ctx, { type: 'triangle', freq: 329.63, dur: 0.16, gain: 0.2, filterFreq: 900 });
      this._tone(ctx, { type: 'triangle', freq: 277.18, start: 0.11, dur: 0.24, gain: 0.2, filterFreq: 760 });
    } catch {}
  }

  // 12. busted: bass thump + dissonant tritone scrape
  busted() {
    try {
      const ctx = this._ready('busted', 80);
      if (!ctx) return;
      this._tone(ctx, { type: 'sine', freq: 120, freqEnd: 38, dur: 0.28, gain: 0.4, attack: 0.003 });
      this._tone(ctx, { type: 'sawtooth', freq: 220, freqEnd: 155.56, start: 0.03, dur: 0.28, gain: 0.18, filterFreq: 680 });
      this._tone(ctx, { type: 'sawtooth', freq: 311.13, freqEnd: 207.65, start: 0.04, dur: 0.26, gain: 0.14, filterFreq: 820 });
      this._noise(ctx, { start: 0.02, dur: 0.14, gain: 0.18, filterType: 'bandpass', freq: 720, q: 1.2 });
    } catch {}
  }

  // 13. blackSwan: double darkroom alert hum + static glitch
  blackSwan() {
    try {
      const ctx = this._ready('blackSwan', 140);
      if (!ctx) return;
      this._tone(ctx, { type: 'sawtooth', freq: 164.81, dur: 0.15, gain: 0.22, filterFreq: 620 });
      this._tone(ctx, { type: 'sawtooth', freq: 155.56, start: 0.18, dur: 0.22, gain: 0.24, filterFreq: 560 });
      this._noise(ctx, { start: 0.02, dur: 0.07, gain: 0.13, filterType: 'highpass', freq: 3200 });
      this._noise(ctx, { start: 0.2, dur: 0.06, gain: 0.11, filterType: 'highpass', freq: 3800 });
    } catch {}
  }

  // 14. foreshadow: nostalgic music-box triad (A4 -> E5 -> A5) with soft echo
  foreshadow() {
    try {
      const ctx = this._ready('foreshadow', 120);
      if (!ctx) return;
      const notes = [440, 659.25, 880];
      notes.forEach((f, i) => {
        const t = i * 0.095;
        this._tone(ctx, { type: 'sine', freq: f, start: t, dur: 0.42, gain: 0.2 });
        this._tone(ctx, { type: 'sine', freq: f, start: t + 0.16, dur: 0.34, gain: 0.07 });
      });
    } catch {}
  }

  // 15. actTransition(actIndex): wide paint-brush swipe + stamp clap + act mood chord
  actTransition(actIndex = 2) {
    try {
      const ctx = this._ready('actTransition', 180);
      if (!ctx) return;
      // Wide brush swipe
      this._noise(ctx, { dur: 0.24, gain: 0.2, filterType: 'bandpass', freq: 600, freqEnd: 2400, q: 0.9 });
      // Stamp landing clap
      this._tone(ctx, { type: 'sine', freq: 140, freqEnd: 58, start: 0.16, dur: 0.14, gain: 0.3 });
      // Mood chords per Act 1..5
      const chords = {
        1: [523.25, 659.25, 783.99],       // bright childhood
        2: [392.0, 493.88, 587.33, 783.99], // bold youth
        3: [146.83, 220.0, 261.63],         // midnight heavy bass
        4: [293.66, 369.99, 440.0, 554.37], // warm verdigris reflection
        5: [329.63, 493.88, 659.25, 987.77], // ethereal finale
      };
      const chord = chords[actIndex] || chords[2];
      chord.forEach((f, i) => {
        this._tone(ctx, { type: 'triangle', freq: f, start: 0.17 + i * 0.04, dur: 0.46, gain: 0.16, filterFreq: 1800 });
      });
    } catch {}
  }

  // 16. dangerBeat: restrained double heartbeat ("lub-dub"), non-looping
  dangerBeat() {
    try {
      const ctx = this._ready('dangerBeat', 800);
      if (!ctx) return;
      this._tone(ctx, { type: 'sine', freq: 78, freqEnd: 42, start: 0, dur: 0.13, gain: 0.34, attack: 0.008 });
      this._tone(ctx, { type: 'sine', freq: 68, freqEnd: 38, start: 0.19, dur: 0.16, gain: 0.28, attack: 0.008 });
    } catch {}
  }

  // ==================== 3.5 V3 TABLETOP JUICE SFX ====================
  // 17. chainPop(step, isNegative): Balatro-style ascending crisp combo pop
  chainPop(step = 0, isNegative = false) {
    try {
      const ctx = this._ready('chainPop', 24);
      if (!ctx) return;
      if (isNegative) {
        const negNotes = [246.94, 220.0, 196.0, 174.61];
        const f = negNotes[Math.min(negNotes.length - 1, Math.max(0, step))];
        this._tone(ctx, { type: 'sawtooth', freq: f, freqEnd: f * 0.82, dur: 0.11, gain: 0.16, filterFreq: 850 });
        this._noise(ctx, { dur: 0.03, gain: 0.08, filterType: 'lowpass', freq: 900 });
        return;
      }
      const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];
      const f = scale[Math.min(scale.length - 1, Math.max(0, step))];
      this._tone(ctx, { type: 'triangle', freq: f, freqEnd: f * 1.03, dur: 0.13, gain: 0.24, attack: 0.003 });
      this._tone(ctx, { type: 'sine', freq: f * 2, dur: 0.08, gain: 0.09, attack: 0.002 });
      this._noise(ctx, { dur: 0.018, gain: 0.07, filterType: 'bandpass', freq: 2800, q: 2.0 });
    } catch {}
  }

  // 18. cardSlap: crisp Slay-the-Spire tabletop card landing slap
  cardSlap() {
    try {
      const ctx = this._ready('cardSlap', 35);
      if (!ctx) return;
      this._tone(ctx, { type: 'sine', freq: 165, freqEnd: 62, dur: 0.07, gain: 0.28, attack: 0.002 });
      this._noise(ctx, { dur: 0.048, gain: 0.2, filterType: 'bandpass', freq: 1600, freqEnd: 650, q: 1.3 });
    } catch {}
  }

  // 19. diceLand: crisp twin wooden dice table clack
  diceLand() {
    try {
      const ctx = this._ready('diceLand', 40);
      if (!ctx) return;
      this._tone(ctx, { type: 'triangle', freq: 420, freqEnd: 210, start: 0, dur: 0.04, gain: 0.22, attack: 0.002 });
      this._noise(ctx, { start: 0, dur: 0.025, gain: 0.16, filterType: 'bandpass', freq: 2200, q: 1.8 });
      this._tone(ctx, { type: 'triangle', freq: 520, freqEnd: 260, start: 0.055, dur: 0.038, gain: 0.19, attack: 0.002 });
      this._noise(ctx, { start: 0.055, dur: 0.022, gain: 0.14, filterType: 'bandpass', freq: 2600, q: 2.0 });
    } catch {}
  }

  // 20. slashBanner(variant): Persona 5 comic diagonal whip-slash
  slashBanner(variant = 'allin') {
    try {
      const ctx = this._ready('slashBanner', 80);
      if (!ctx) return;
      this._noise(ctx, { dur: 0.15, gain: 0.18, filterType: 'bandpass', freq: 750, freqEnd: 3400, q: 1.1 });
      if (variant === 'busted') {
        this._tone(ctx, { type: 'sawtooth', freq: 196, freqEnd: 98, start: 0.03, dur: 0.16, gain: 0.16, filterFreq: 760 });
      } else {
        this._tone(ctx, { type: 'sawtooth', freq: 293.66, freqEnd: 587.33, start: 0.02, dur: 0.12, gain: 0.13, filterFreq: 1400 });
      }
    } catch {}
  }

  // ==================== 4. FIVE ENDING CODAS ====================
  ending(cardStyle = 'chill') {
    try {
      const ctx = this._ready(`ending_${cardStyle}`, 250);
      if (!ctx) return;

      if (cardStyle === 'disaster') {
        // Two short monitor beeps + soft 1.1s flatline fade
        this._tone(ctx, { type: 'sine', freq: 880, start: 0, dur: 0.09, gain: 0.15 });
        this._tone(ctx, { type: 'sine', freq: 880, start: 0.22, dur: 0.09, gain: 0.15 });
        this._tone(ctx, { type: 'sine', freq: 880, start: 0.46, dur: 1.1, gain: 0.13, attack: 0.02, filterFreq: 1400 });
      } else if (cardStyle === 'crown') {
        // Grand coronation progression: F4 -> G4 -> C5 chord
        const prog = [
          { t: 0, notes: [174.61, 220.0, 261.63, 349.23] },
          { t: 0.18, notes: [196.0, 246.94, 293.66, 392.0] },
          { t: 0.36, notes: [261.63, 329.63, 392.0, 523.25] },
        ];
        prog.forEach((step, idx) => {
          step.notes.forEach((f) => {
            this._tone(ctx, {
              type: 'triangle',
              freq: f,
              start: step.t,
              dur: idx === 2 ? 0.85 : 0.22,
              gain: 0.15,
              filterFreq: 2000,
            });
          });
        });
      } else if (cardStyle === 'chill') {
        // Soft sea breeze fade + warm jazz Fmaj7 slow arpeggio
        this._noise(ctx, { dur: 0.75, gain: 0.08, filterType: 'lowpass', freq: 650, freqEnd: 240 });
        [349.23, 440.0, 523.25, 659.25].forEach((f, i) => {
          this._tone(ctx, { type: 'sine', freq: f, start: 0.08 + i * 0.12, dur: 0.72, gain: 0.16 });
        });
      } else if (cardStyle === 'gallery') {
        // Ethereal piano-like open fifth D5 + A5
        this._tone(ctx, { type: 'triangle', freq: 587.33, start: 0.02, dur: 0.95, gain: 0.18, filterFreq: 2200 });
        this._tone(ctx, { type: 'sine', freq: 880.0, start: 0.12, dur: 0.95, gain: 0.16 });
        this._tone(ctx, { type: 'sine', freq: 293.66, start: 0.02, dur: 0.85, gain: 0.12 });
      } else if (cardStyle === 'secret') {
        // Holographic oracle crystal arpeggio + slight detuned shimmer
        const notes = [440, 554.37, 659.25, 830.61, 987.77, 1318.51];
        notes.forEach((f, i) => {
          this._tone(ctx, { type: 'sine', freq: f, start: i * 0.065, dur: 0.55, gain: 0.15 });
          this._tone(ctx, { type: 'sine', freq: f * 1.5, start: i * 0.065 + 0.02, dur: 0.4, gain: 0.06, detune: 11 });
        });
      }
    } catch {}
  }
}

export const sfx = new RebirthSfx();
export default sfx;
