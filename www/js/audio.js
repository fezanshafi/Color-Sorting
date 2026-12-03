(function (reg) {
  'use strict';

/**
 * Audio Engine - Soothing Ambient Music Box BGM & Satisfying ASMR Water Sound FX
 * 100% Offline, Pure Web Audio API Synthesis
 * Tuned for sweet, gentle, relaxing listening experience ("Sun ny ma nihayat pyara aur sakoon-bakhsh")
 */
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.bgmEnabled = true;
    this.sfxEnabled = true;
    this.noiseBuffer = null;
    this.bgmTimer = null;
    this.bgmStep = 0;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this._generateSoftNoiseBuffer();
      }
    }
    if (this.ctx && !this.noiseBuffer) {
      this._generateSoftNoiseBuffer();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      const p = this.ctx.resume();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    }
  }

  _generateSoftNoiseBuffer() {
    if (!this.ctx) return;
    const bufferSize = this.ctx.sampleRate * 2;
    this.noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    // Gentle pink noise filter for soft acoustic water bed
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.0990460;
      b1 = 0.96300 * b1 + white * 0.1448560;
      b2 = 0.57000 * b2 + white * 0.5849900;
      data[i] = (b0 + b1 + b2 + white * 0.1) * 0.22;
    }
  }

  setBgmEnabled(enabled) {
    this.bgmEnabled = !!enabled;
    if (this.bgmEnabled) {
      this.startBgm();
    } else {
      this.stopBgm();
    }
  }

  setSfxEnabled(enabled) {
    this.sfxEnabled = !!enabled;
  }

  // ================= 1. Enchanting & Delightful Casual Puzzle BGM =================
  // Harmonically rich, relaxing, uplifting soundtrack (110 BPM)
  // 8-phrase melodic loop (32 measures) with warm electric piano chord pads,
  // crystal bell / marimba lead chimes, walking acoustic bass, and soft rhythm brush
  startBgm() {
    if (!this.bgmEnabled) return;
    this.init();
    if (!this.ctx) return;
    if (this.bgmTimer) return;

    // 8-Phrase progression in C Major / Pentatonic (32 beats total)
    const phrasePatterns = [
      // Phrase 1: C Major (Bright, catchy opening)
      {
        pad: [261.63, 329.63, 392.00], // C4, E4, G4
        bass: [130.81, null, 196.00, null],
        melody: [523.25, 659.25, 783.99, 1046.50, 783.99, 659.25, 587.33, 523.25],
        percussion: [true, false, true, false, true, false, true, true]
      },
      // Phrase 2: Em / B (Warm melodic lift)
      {
        pad: [246.94, 329.63, 392.00], // B3, E4, G4
        bass: [164.81, null, 196.00, null],
        melody: [659.25, 783.99, 987.77, 783.99, 659.25, 587.33, 523.25, 493.88],
        percussion: [true, false, true, false, true, false, true, true]
      },
      // Phrase 3: Am7 (Sweet, lyrical phrase)
      {
        pad: [220.00, 261.63, 329.63], // A3, C4, E4
        bass: [110.00, null, 164.81, null],
        melody: [440.00, 523.25, 659.25, 880.00, 783.99, 659.25, 523.25, 587.33],
        percussion: [true, false, true, false, true, false, true, true]
      },
      // Phrase 4: Fmaj7 (Playful rhythmic bounce)
      {
        pad: [174.61, 261.63, 329.63], // F3, C4, E4
        bass: [87.31, null, 130.81, null],
        melody: [349.23, 440.00, 523.25, 659.25, 587.33, 523.25, 440.00, 392.00],
        percussion: [true, false, true, false, true, false, true, true]
      },
      // Phrase 5: C / E (Sparkling arpeggio)
      {
        pad: [261.63, 329.63, 392.00], // C4, E4, G4
        bass: [130.81, null, 164.81, null],
        melody: [523.25, 659.25, 783.99, 659.25, 523.25, 587.33, 659.25, 783.99],
        percussion: [true, false, true, false, true, false, true, true]
      },
      // Phrase 6: Dm7 (Gentle jazz-pop swing)
      {
        pad: [220.00, 293.66, 349.23], // A3, D4, F4
        bass: [146.83, null, 220.00, null],
        melody: [587.33, 698.46, 880.00, 698.46, 587.33, 523.25, 440.00, 493.88],
        percussion: [true, false, true, false, true, false, true, true]
      },
      // Phrase 7: G7sus4 (Dominant buildup)
      {
        pad: [196.00, 261.63, 392.00], // G3, C4, G4
        bass: [98.00, null, 146.83, null],
        melody: [392.00, 493.88, 587.33, 783.99, 880.00, 783.99, 587.33, 493.88],
        percussion: [true, false, true, false, true, false, true, true]
      },
      // Phrase 8: Cadd9 Resolution (Satisfying harmonic resolution)
      {
        pad: [261.63, 293.66, 392.00], // C4, D4, G4
        bass: [130.81, null, 196.00, 130.81],
        melody: [523.25, 783.99, 659.25, 523.25, 587.33, 659.25, 523.25, null],
        percussion: [true, false, true, false, true, false, true, false]
      }
    ];

    const stepTime = 0.272; // ~110 BPM eighth note
    const phraseDuration = stepTime * 8; // 2.176s per phrase

    const playNextLoop = () => {
      if (!this.bgmEnabled || !this.ctx) return;
      const pattern = phrasePatterns[this.bgmStep % phrasePatterns.length];
      this.bgmStep++;

      const now = this.ctx.currentTime;

      // 1. Lush Soft Electric Piano / Ambient Pad (Tri-Sine Chord Foundation)
      if (pattern.pad) {
        pattern.pad.forEach(chordFreq => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(chordFreq, now);

          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.linearRampToValueAtTime(0.014, now + 0.06);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + phraseDuration);

          osc.connect(gain);
          gain.connect(this.ctx.destination);

          osc.start(now);
          osc.stop(now + phraseDuration);
        });
      }

      // 2. Walking Warm Acoustic Bass (Triangle Wave + 480Hz Warm Lowpass)
      pattern.bass.forEach((freq, idx) => {
        if (!freq) return;
        const noteTime = now + idx * stepTime;
        const osc = this.ctx.createOscillator();
        const lpf = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, noteTime);

        lpf.type = 'lowpass';
        lpf.frequency.setValueAtTime(480, noteTime);

        gain.gain.setValueAtTime(0.0001, noteTime);
        gain.gain.linearRampToValueAtTime(0.040, noteTime + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, noteTime + stepTime * 0.88);

        osc.connect(lpf);
        lpf.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(noteTime);
        osc.stop(noteTime + stepTime);
      });

      // 3. Playful Music Box / Crystal Bell Lead Melodies (Sine + soft overtone sparkle)
      pattern.melody.forEach((freq, idx) => {
        if (!freq) return;
        const noteTime = now + idx * stepTime;
        const osc = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc2.type = 'triangle';
        osc.frequency.setValueAtTime(freq, noteTime);
        osc2.frequency.setValueAtTime(freq * 2, noteTime); // subtle overtone sparkle

        gain.gain.setValueAtTime(0.0001, noteTime);
        gain.gain.linearRampToValueAtTime(0.032, noteTime + 0.009);
        gain.gain.exponentialRampToValueAtTime(0.0001, noteTime + stepTime * 0.82);

        osc.connect(gain);
        osc2.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(noteTime);
        osc2.start(noteTime);
        osc.stop(noteTime + stepTime);
        osc2.stop(noteTime + stepTime);
      });

      // 4. Gentle Rhythm Brush / Shaker
      pattern.percussion.forEach((hit, idx) => {
        if (!hit || !this.noiseBuffer) return;
        const noteTime = now + idx * stepTime;
        const noise = this.ctx.createBufferSource();
        noise.buffer = this.noiseBuffer;

        const hpf = this.ctx.createBiquadFilter();
        hpf.type = 'highpass';
        hpf.frequency.setValueAtTime(6500, noteTime);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.006, noteTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, noteTime + 0.040);

        noise.connect(hpf);
        hpf.connect(gain);
        gain.connect(this.ctx.destination);

        noise.start(noteTime);
        noise.stop(noteTime + 0.045);
      });

      this.bgmTimer = setTimeout(playNextLoop, (phraseDuration - 0.04) * 1000);
    };

    playNextLoop();
  }

  stopBgm() {
    if (this.bgmTimer) {
      clearTimeout(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  // ================= 2. Authentic Realistic Water Droplet & Pour SFX =================
  // Genuine trickling fluid rush with cascading water droplets, plunging bubble plops & cylinder resonance
  playPour(fillPercent = 0.5, duration = 0.5) {
    if (!this.sfxEnabled) return;
    this.init();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const dur = Math.max(0.45, duration);
    // Real acoustic cylinder column resonance: pitch rises naturally as water level rises
    const baseFreq = 380 + fillPercent * 420;

    // 1. Turbulent rushing liquid stream (dual swept-filter pink noise trickle)
    if (this.noiseBuffer) {
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;

      const bandpass = this.ctx.createBiquadFilter();
      bandpass.type = 'bandpass';
      bandpass.frequency.setValueAtTime(baseFreq * 1.4, t);
      bandpass.frequency.exponentialRampToValueAtTime(baseFreq * 2.1, t + dur);
      bandpass.Q.setValueAtTime(6.2, t);

      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.001, t);
      nGain.gain.linearRampToValueAtTime(0.25, t + 0.035);
      nGain.gain.setValueAtTime(0.25, t + dur - 0.05);
      nGain.gain.exponentialRampToValueAtTime(0.001, t + dur);

      noise.connect(bandpass);
      bandpass.connect(nGain);
      nGain.connect(this.ctx.destination);

      noise.start(t);
      noise.stop(t + dur + 0.05);
    }

    // 2. Cascade of organic water droplets plunging into bottle ("drip-drop-bloop-plop")
    const bubbleCount = Math.floor(dur / 0.055);
    for (let b = 0; b < bubbleCount; b++) {
      const bTime = t + 0.015 + b * 0.052 + (Math.random() * 0.016 - 0.008);
      const bOsc = this.ctx.createOscillator();
      const bGain = this.ctx.createGain();

      const bubblePitch = baseFreq + b * 24 + (Math.random() * 50 - 25);
      bOsc.type = 'sine';
      // Plunging water drop: fast downward drop followed by bursting cavitation bubble chirp
      bOsc.frequency.setValueAtTime(bubblePitch * 1.35, bTime);
      bOsc.frequency.exponentialRampToValueAtTime(bubblePitch * 0.82, bTime + 0.014);
      bOsc.frequency.exponentialRampToValueAtTime(bubblePitch * 1.55, bTime + 0.046);

      bGain.gain.setValueAtTime(0.0001, bTime);
      bGain.gain.linearRampToValueAtTime(0.22, bTime + 0.007);
      bGain.gain.exponentialRampToValueAtTime(0.0001, bTime + 0.050);

      bOsc.connect(bGain);
      bGain.connect(this.ctx.destination);

      bOsc.start(bTime);
      bOsc.stop(bTime + 0.058);
    }

    // 3. Fluid body FM water gurgle
    const carrier = this.ctx.createOscillator();
    const mod = this.ctx.createOscillator();
    const modGain = this.ctx.createGain();
    const cGain = this.ctx.createGain();

    carrier.type = 'sine';
    carrier.frequency.setValueAtTime(baseFreq, t);
    carrier.frequency.linearRampToValueAtTime(baseFreq + 150, t + dur);

    mod.type = 'sine';
    mod.frequency.setValueAtTime(46, t); // Water flutter rate
    modGain.gain.setValueAtTime(38, t);

    mod.connect(modGain);
    modGain.connect(carrier.frequency);

    cGain.gain.setValueAtTime(0.001, t);
    cGain.gain.linearRampToValueAtTime(0.22, t + 0.04);
    cGain.gain.setValueAtTime(0.22, t + dur - 0.05);
    cGain.gain.exponentialRampToValueAtTime(0.001, t + dur);

    carrier.connect(cGain);
    cGain.connect(this.ctx.destination);

    carrier.start(t);
    mod.start(t);
    carrier.stop(t + dur + 0.05);
    mod.stop(t + dur + 0.05);
  }

  // ================= Festive Fireworks & Firecrackers SFX =================
  // Rising rocket whistle sweep synchronized with visual firework launch
  playFireworkLaunch(riseDur = 0.34) {
    if (!this.sfxEnabled) return;
    this.init();
    if (!this.ctx) return;

    const t = this.ctx.currentTime + 0.005;
    const dur = Math.max(0.18, riseDur);
    const startFreq = 520 + Math.random() * 140;
    const endFreq = 1650 + Math.random() * 350;

    // 1. Rising whistle sweep
    const whistle = this.ctx.createOscillator();
    const wGain = this.ctx.createGain();
    whistle.type = 'sine';
    whistle.frequency.setValueAtTime(startFreq, t);
    whistle.frequency.exponentialRampToValueAtTime(endFreq, t + dur);

    wGain.gain.setValueAtTime(0.0005, t);
    wGain.gain.linearRampToValueAtTime(0.055, t + dur * 0.28);
    wGain.gain.exponentialRampToValueAtTime(0.0005, t + dur);

    whistle.connect(wGain);
    wGain.connect(this.ctx.destination);
    whistle.start(t);
    whistle.stop(t + dur + 0.02);

    // 2. Airy ascending rocket whoosh
    if (this.noiseBuffer) {
      const whoosh = this.ctx.createBufferSource();
      whoosh.buffer = this.noiseBuffer;

      const bpf = this.ctx.createBiquadFilter();
      bpf.type = 'bandpass';
      bpf.frequency.setValueAtTime(900, t);
      bpf.frequency.exponentialRampToValueAtTime(2400, t + dur);
      bpf.Q.setValueAtTime(2.2, t);

      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.001, t);
      nGain.gain.linearRampToValueAtTime(0.075, t + dur * 0.35);
      nGain.gain.exponentialRampToValueAtTime(0.001, t + dur);

      whoosh.connect(bpf);
      bpf.connect(nGain);
      nGain.connect(this.ctx.destination);
      whoosh.start(t);
      whoosh.stop(t + dur + 0.03);
    }
  }

  // Authentic explosive firecracker burst: sharp 120Hz->35Hz low-end boom + crackling 1500Hz-4000Hz noise bursts
  playFirecracker(intensity = 1.0) {
    if (!this.sfxEnabled) return;
    this.init();
    if (!this.ctx) return;

    const t = this.ctx.currentTime + 0.005;
    const scale = Math.max(0.55, Math.min(1.25, intensity));
    const pitchJitter = Math.random() * 14 - 7;

    // 1. Sharp Low-End Boom (120Hz -> 35Hz punch)
    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(120 + pitchJitter, t);
    subOsc.frequency.exponentialRampToValueAtTime(35, t + 0.24);

    subGain.gain.setValueAtTime(0.46 * scale, t);
    subGain.gain.exponentialRampToValueAtTime(0.001, t + 0.27);

    subOsc.connect(subGain);
    subGain.connect(this.ctx.destination);
    subOsc.start(t);
    subOsc.stop(t + 0.29);

    // 2. Crisp Mid-Low Firecracker Snap Transient
    const snapOsc = this.ctx.createOscillator();
    const snapGain = this.ctx.createGain();
    snapOsc.type = 'triangle';
    snapOsc.frequency.setValueAtTime(240 + pitchJitter * 2, t);
    snapOsc.frequency.exponentialRampToValueAtTime(48, t + 0.085);

    snapGain.gain.setValueAtTime(0.32 * scale, t);
    snapGain.gain.exponentialRampToValueAtTime(0.001, t + 0.095);

    snapOsc.connect(snapGain);
    snapGain.connect(this.ctx.destination);
    snapOsc.start(t);
    snapOsc.stop(t + 0.11);

    // 3. Initial Shockwave Pop + Staggered Crackling High-Frequency Bandpass Noise Bursts (1500Hz - 4000Hz)
    if (this.noiseBuffer) {
      // Main burst shockwave
      const blast = this.ctx.createBufferSource();
      blast.buffer = this.noiseBuffer;

      const blastFilter = this.ctx.createBiquadFilter();
      blastFilter.type = 'bandpass';
      blastFilter.frequency.setValueAtTime(1500 + Math.random() * 500, t);
      blastFilter.Q.setValueAtTime(1.6, t);

      const blastGain = this.ctx.createGain();
      blastGain.gain.setValueAtTime(0.34 * scale, t);
      blastGain.gain.exponentialRampToValueAtTime(0.001, t + 0.20);

      blast.connect(blastFilter);
      blastFilter.connect(blastGain);
      blastGain.connect(this.ctx.destination);
      blast.start(t);
      blast.stop(t + 0.22);

      // Multi-spark crackling pops across 1500Hz - 4000Hz
      const crackleCount = 10;
      for (let c = 0; c < crackleCount; c++) {
        const cTime = t + 0.03 + c * 0.036 + Math.random() * 0.025;
        const cDur = 0.028 + Math.random() * 0.028;
        const crackle = this.ctx.createBufferSource();
        crackle.buffer = this.noiseBuffer;

        const cFilter = this.ctx.createBiquadFilter();
        cFilter.type = 'bandpass';
        cFilter.frequency.setValueAtTime(1500 + Math.random() * 2500, cTime);
        cFilter.Q.setValueAtTime(3.2 + Math.random() * 2.5, cTime);

        const cGain = this.ctx.createGain();
        const peak = (0.24 - c * 0.015) * scale;
        cGain.gain.setValueAtTime(0.001, cTime);
        cGain.gain.linearRampToValueAtTime(Math.max(0.05, peak), cTime + 0.004);
        cGain.gain.exponentialRampToValueAtTime(0.0008, cTime + cDur);

        crackle.connect(cFilter);
        cFilter.connect(cGain);
        cGain.connect(this.ctx.destination);

        crackle.start(cTime, Math.random() * 1.2);
        crackle.stop(cTime + cDur + 0.01);
      }
    }
  }

  // ================= 3. Sweet Bottle Lift (Crystal Water Droplet) =================
  playLift() {
    if (!this.sfxEnabled) return;
    this.init();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    // Gentle water drop upward glide
    osc.frequency.setValueAtTime(587.33, t); // D5
    osc.frequency.exponentialRampToValueAtTime(783.99, t + 0.07); // G5

    gain.gain.setValueAtTime(0.18, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(t);
    osc.stop(t + 0.14);
  }

  // ================= 4. Gentle Bottle Drop (Mellow Wooden Thud) =================
  playDrop() {
    if (!this.sfxEnabled) return;
    this.init();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(392.00, t); // G4
    osc.frequency.exponentialRampToValueAtTime(261.63, t + 0.08); // C4

    gain.gain.setValueAtTime(0.16, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(t);
    osc.stop(t + 0.12);
  }

  // ================= 5. Satisfying Cork Pop & Cap Seal =================
  playCorkPop() {
    if (!this.sfxEnabled) return;
    this.init();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;

    // 1. Acoustic vacuum pop
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, t);
    osc.frequency.exponentialRampToValueAtTime(780, t + 0.032);
    osc.frequency.exponentialRampToValueAtTime(360, t + 0.065);

    gain.gain.setValueAtTime(0.32, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.075);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(t);
    osc.stop(t + 0.085);

    // 2. Crystal glass harmonic bell tail
    const bell = this.ctx.createOscillator();
    const bGain = this.ctx.createGain();
    bell.type = 'sine';
    bell.frequency.setValueAtTime(1318.51, t + 0.02); // E6
    bGain.gain.setValueAtTime(0.18, t + 0.02);
    bGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);

    bell.connect(bGain);
    bGain.connect(this.ctx.destination);

    bell.start(t + 0.02);
    bell.stop(t + 0.45);
  }

  // ================= 6. Tube Complete Harmonious Chime =================
  playTubeComplete() {
    if (!this.sfxEnabled) return;
    this.init();
    if (!this.ctx) return;

    // Beautiful ascending Major 9th chime: C5 -> E5 -> G5 -> B5 -> C6
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.50];
    const t = this.ctx.currentTime;

    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const noteTime = t + idx * 0.065;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, noteTime);

      gain.gain.setValueAtTime(0.001, noteTime);
      gain.gain.linearRampToValueAtTime(0.18, noteTime + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, noteTime + 0.55);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(noteTime);
      osc.stop(noteTime + 0.6);
    });
  }

  // ================= 7. Celebratory Victory Fanfare =================
  playWin() {
    if (!this.sfxEnabled) return;
    this.init();
    if (!this.ctx) return;

    // Rich, joyful acoustic chime fanfare
    const chords = [
      { t: 0.00, notes: [523.25, 659.25, 783.99] },           // C Major
      { t: 0.16, notes: [587.33, 739.99, 880.00] },           // D Major
      { t: 0.34, notes: [659.25, 783.99, 987.77] },           // E Minor
      { t: 0.54, notes: [783.99, 987.77, 1174.66, 1567.98] }  // Golden Gmaj9 Cascade
    ];

    const now = this.ctx.currentTime;
    chords.forEach((chord) => {
      chord.notes.forEach((freq) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const startTime = now + chord.t;

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, startTime);

        gain.gain.setValueAtTime(0.001, startTime);
        gain.gain.linearRampToValueAtTime(0.17, startTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.85);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(startTime);
        osc.stop(startTime + 0.9);
      });
    });
  }

  // ================= 8. Sparkle Crystal Coin Ding =================
  playCoin() {
    if (!this.sfxEnabled) return;
    this.init();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain1 = this.ctx.createGain();
    const gain2 = this.ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(1567.98, t); // G6
    gain1.gain.setValueAtTime(0.18, t);
    gain1.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
    osc1.connect(gain1);
    gain1.connect(this.ctx.destination);
    osc1.start(t);
    osc1.stop(t + 0.3);

    // Second sparkling harmonic bell
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(2093.00, t + 0.045); // C7
    gain2.gain.setValueAtTime(0.15, t + 0.045);
    gain2.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
    osc2.connect(gain2);
    gain2.connect(this.ctx.destination);
    osc2.start(t + 0.045);
    osc2.stop(t + 0.4);
  }

  // ================= 9. Soft Acoustic Button Tap =================
  playTap() {
    if (!this.sfxEnabled) return;
    this.init();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(740, t);
    osc.frequency.exponentialRampToValueAtTime(420, t + 0.04);

    gain.gain.setValueAtTime(0.16, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.06);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(t);
    osc.stop(t + 0.07);
  }

  // Gentle Error Bump
  playError() {
    if (!this.sfxEnabled) return;
    this.init();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(180, t);
    osc.frequency.setValueAtTime(140, t + 0.07);

    gain.gain.setValueAtTime(0.18, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(t);
    osc.stop(t + 0.18);
  }
}

  if (reg) reg.soundEngine = new SoundEngine();
})(typeof __csmReg !== 'undefined' ? __csmReg : window.__csmReg);