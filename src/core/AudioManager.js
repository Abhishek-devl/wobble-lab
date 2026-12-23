/**
 * AudioManager — Original procedural Web Audio API sound effects & quirky lab synth music.
 * Zero external audio assets required; instant load, copyright-safe, responsive controls.
 */

export class AudioManager {
  constructor(initialSettings = {}) {
    this.ctx = null;
    this.masterGain = null;
    this.sfxGain = null;
    this.musicGain = null;
    this.musicTimer = null;
    this.stepIndex = 0;
    this.musicMood = 'menu'; // 'menu' | 'play' | 'intense'
    this.coinCombo = 0;
    this.lastCoinTime = 0;

    this.musicVolume = initialSettings.musicVolume ?? 0.45;
    this.sfxVolume = initialSettings.sfxVolume ?? 0.75;
    this.muted = initialSettings.muted ?? false;
    this.portalMuted = false;
    this.paused = false;
    this.unlocked = false;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();

      this.sfxGain.connect(this.masterGain);
      this.musicGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      this.applyVolumes();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.unlocked) {
      this.unlocked = true;
      this.startMusicLoop();
    }
    return true;
  }

  applyVolumes() {
    if (!this.masterGain || !this.ctx) return;
    const now = this.ctx.currentTime;
    const active = !this.muted && !this.portalMuted;
    this.masterGain.gain.setTargetAtTime(active ? 1.0 : 0.0, now, 0.02);
    this.sfxGain.gain.setTargetAtTime(this.sfxVolume, now, 0.02);
    this.musicGain.gain.setTargetAtTime(this.musicVolume * 0.36, now, 0.03);
  }

  setMusicVolume(v) {
    this.musicVolume = Math.max(0, Math.min(1, v));
    this.applyVolumes();
  }

  setSfxVolume(v) {
    this.sfxVolume = Math.max(0, Math.min(1, v));
    this.applyVolumes();
  }

  setMuted(m) {
    this.muted = !!m;
    this.applyVolumes();
  }

  setPortalMuted(m) {
    this.portalMuted = !!m;
    this.applyVolumes();
  }

  setPaused(p) {
    this.paused = !!p;
  }

  setMusicMood(mood) {
    if (this.musicMood === mood) return;
    this.musicMood = mood;
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
      this.startMusicLoop();
    }
  }

  startMusicLoop() {
    if (this.musicTimer || !this.ctx) return;
    const tempoMs = this.musicMood === 'intense' ? 142 : this.musicMood === 'play' ? 162 : 205;

    // Playful lab-marimba / bouncy synth sequences (MIDI frequencies)
    const note = (midi) => 440 * Math.pow(2, (midi - 69) / 12);

    const patterns = {
      menu: {
        bass: [48, 0, 55, 0, 50, 0, 55, 0, 53, 0, 57, 0, 55, 0, 52, 0],
        lead: [72, 0, 76, 79, 0, 76, 74, 0, 69, 0, 72, 76, 79, 0, 74, 0],
        hat:  [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1]
      },
      play: {
        bass: [48, 0, 48, 55, 50, 0, 50, 57, 53, 0, 53, 60, 55, 0, 52, 55],
        lead: [72, 76, 79, 0, 81, 79, 76, 74, 72, 0, 76, 79, 84, 0, 79, 76],
        hat:  [1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1]
      },
      intense: {
        bass: [45, 45, 0, 52, 48, 48, 0, 55, 43, 43, 0, 50, 45, 0, 48, 52],
        lead: [76, 0, 79, 81, 84, 0, 81, 79, 76, 72, 76, 0, 79, 83, 81, 0],
        hat:  [1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1]
      }
    };

    this.musicTimer = setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running' || this.paused || this.muted || this.portalMuted || this.musicVolume <= 0.001) return;
      const p = patterns[this.musicMood] || patterns.play;
      const idx = this.stepIndex % 16;
      const now = this.ctx.currentTime;

      const bassMidi = p.bass[idx];
      if (bassMidi) {
        this._tone(note(bassMidi), 0.14, 'triangle', 0.24, this.musicGain, now, note(bassMidi) * 0.98);
      }
      const leadMidi = p.lead[idx];
      if (leadMidi) {
        this._tone(note(leadMidi), 0.11, 'sine', 0.16, this.musicGain, now, note(leadMidi) * 1.005);
        this._tone(note(leadMidi + 12), 0.05, 'triangle', 0.04, this.musicGain, now);
      }
      if (p.hat[idx]) {
        this._noiseBurst(0.025, 0.045, 6500, this.musicGain, now);
      }
      this.stepIndex++;
    }, tempoMs);
  }

  _tone(freq, duration, type = 'sine', gain = 0.25, dest = this.sfxGain, startTime = null, endFreq = null) {
    if (!this.ctx || !dest) return;
    const t = startTime ?? this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + duration);
    }
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + Math.min(0.012, duration * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(g);
    g.connect(dest);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  _noiseBurst(duration, gain = 0.15, filterFreq = 2000, dest = this.sfxGain, startTime = null) {
    if (!this.ctx || !dest) return;
    const t = startTime ?? this.ctx.currentTime;
    const bufferSize = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = filterFreq;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    src.connect(filter);
    filter.connect(g);
    g.connect(dest);
    src.start(t);
  }

  playClick() {
    if (!this.ensureContext()) return;
    this._tone(640, 0.07, 'sine', 0.22, this.sfxGain, null, 880);
  }

  playHover() {
    if (!this.ctx || this.ctx.state !== 'running') return;
    this._tone(520, 0.035, 'triangle', 0.08, this.sfxGain, null, 610);
  }

  playCountdown(isGo = false) {
    if (!this.ensureContext()) return;
    if (isGo) {
      this._tone(587, 0.16, 'triangle', 0.28, this.sfxGain, null, 880);
      this._tone(880, 0.22, 'sine', 0.22, this.sfxGain, this.ctx.currentTime + 0.06, 1175);
    } else {
      this._tone(440, 0.12, 'triangle', 0.22, this.sfxGain, null, 415);
    }
  }

  playJump() {
    if (!this.ensureContext()) return;
    const now = this.ctx.currentTime;
    this._tone(210, 0.17, 'sine', 0.30, this.sfxGain, now, 540);
    this._tone(320, 0.12, 'triangle', 0.12, this.sfxGain, now, 620);
  }

  playLand(intensity = 0.6) {
    if (!this.ensureContext()) return;
    const v = Math.min(1, Math.max(0.2, intensity));
    const now = this.ctx.currentTime;
    this._tone(135, 0.11, 'sine', 0.28 * v, this.sfxGain, now, 58);
    this._noiseBurst(0.05, 0.08 * v, 600, this.sfxGain, now);
  }

  playBounce() {
    if (!this.ensureContext()) return;
    const now = this.ctx.currentTime;
    this._tone(180, 0.28, 'sine', 0.38, this.sfxGain, now, 760);
    this._tone(360, 0.20, 'triangle', 0.18, this.sfxGain, now + 0.04, 920);
  }

  playCoin() {
    if (!this.ensureContext()) return;
    const now = this.ctx.currentTime;
    if (now - this.lastCoinTime < 1.2) {
      this.coinCombo = Math.min(7, this.coinCombo + 1);
    } else {
      this.coinCombo = 0;
    }
    this.lastCoinTime = now;
    const pitchBoost = Math.pow(1.06, this.coinCombo);
    this._tone(920 * pitchBoost, 0.09, 'sine', 0.24, this.sfxGain, now);
    this._tone(1318 * pitchBoost, 0.18, 'triangle', 0.22, this.sfxGain, now + 0.055);
  }

  playCheckpoint() {
    if (!this.ensureContext()) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this._tone(f, 0.18, 'triangle', 0.2, this.sfxGain, now + i * 0.055);
    });
  }

  playHit() {
    if (!this.ensureContext()) return;
    const now = this.ctx.currentTime;
    // Funny rubbery bonk + wobble
    this._tone(280, 0.2, 'sawtooth', 0.22, this.sfxGain, now, 85);
    this._tone(420, 0.16, 'sine', 0.25, this.sfxGain, now + 0.02, 160);
    this._noiseBurst(0.08, 0.18, 900, this.sfxGain, now);
  }

  playLaser() {
    if (!this.ensureContext()) return;
    const now = this.ctx.currentTime;
    this._tone(740, 0.18, 'square', 0.16, this.sfxGain, now, 110);
    this._tone(520, 0.14, 'sawtooth', 0.12, this.sfxGain, now + 0.03, 95);
  }

  playTileCrack() {
    if (!this.ensureContext()) return;
    this._tone(310, 0.07, 'triangle', 0.12, this.sfxGain, null, 200);
  }

  playFail() {
    if (!this.ensureContext()) return;
    const now = this.ctx.currentTime;
    this._tone(460, 0.22, 'triangle', 0.25, this.sfxGain, now, 260);
    this._tone(310, 0.26, 'sawtooth', 0.16, this.sfxGain, now + 0.16, 130);
    this._tone(180, 0.34, 'sine', 0.24, this.sfxGain, now + 0.34, 75);
  }

  playVictory() {
    if (!this.ensureContext()) return;
    const now = this.ctx.currentTime;
    const fanfare = [
      [523.25, 0.00, 0.14],
      [659.25, 0.10, 0.14],
      [783.99, 0.20, 0.14],
      [1046.5, 0.32, 0.42],
      [783.99, 0.48, 0.16],
      [1046.5, 0.60, 0.55]
    ];
    fanfare.forEach(([f, offset, dur]) => {
      this._tone(f, dur, 'triangle', 0.24, this.sfxGain, now + offset);
      this._tone(f * 0.5, dur, 'sine', 0.12, this.sfxGain, now + offset);
    });
  }

  playUnlock() {
    if (!this.ensureContext()) return;
    const now = this.ctx.currentTime;
    [587.33, 739.99, 880, 1174.66].forEach((f, i) => {
      this._tone(f, 0.22, 'sine', 0.22, this.sfxGain, now + i * 0.06);
    });
  }

  dispose() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
