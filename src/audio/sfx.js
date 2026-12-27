// Procedural Web Audio SFX (zero external audio files, works offline)

let audioCtx = null;
let soundEnabled = true;

export function setSoundEnabled(enabled) {
  soundEnabled = Boolean(enabled);
}

export function isSoundEnabled() {
  return soundEnabled;
}

export function unlockAudio() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function tone({ freq = 440, endFreq = null, type = 'sine', duration = 0.12, gain = 0.12, delay = 0 }) {
  if (!soundEnabled) return;
  const ctx = unlockAudio();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== null) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
  }

  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.linearRampToValueAtTime(gain, now + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(amp);
  amp.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playTap() {
  tone({ freq: 520, endFreq: 680, type: 'triangle', duration: 0.065, gain: 0.08 });
}

export function playLane() {
  tone({ freq: 290, endFreq: 410, type: 'sine', duration: 0.075, gain: 0.065 });
}

export function playJump() {
  tone({ freq: 270, endFreq: 590, type: 'triangle', duration: 0.15, gain: 0.11 });
}

export function playSlide() {
  tone({ freq: 340, endFreq: 145, type: 'sine', duration: 0.16, gain: 0.09 });
}

export function playCoin(comboStep = 0) {
  const scale = [659, 740, 784, 880, 988, 1047, 1175];
  const base = scale[comboStep % scale.length];
  tone({ freq: base, type: 'sine', duration: 0.09, gain: 0.095 });
  tone({ freq: base * 1.5, type: 'triangle', duration: 0.12, gain: 0.05, delay: 0.045 });
}

export function playBoxPickup() {
  const notes = [523, 659, 784, 1047];
  notes.forEach((n, idx) => {
    tone({ freq: n, type: 'triangle', duration: 0.12, gain: 0.095, delay: idx * 0.05 });
  });
}

export function playCorrect() {
  tone({ freq: 523, type: 'triangle', duration: 0.11, gain: 0.11, delay: 0 });
  tone({ freq: 659, type: 'triangle', duration: 0.11, gain: 0.11, delay: 0.08 });
  tone({ freq: 784, type: 'triangle', duration: 0.14, gain: 0.12, delay: 0.16 });
  tone({ freq: 1047, type: 'sine', duration: 0.28, gain: 0.12, delay: 0.24 });
}

export function playWrong() {
  tone({ freq: 250, endFreq: 195, type: 'sawtooth', duration: 0.16, gain: 0.075, delay: 0 });
  tone({ freq: 205, endFreq: 150, type: 'sawtooth', duration: 0.2, gain: 0.07, delay: 0.12 });
}

export function playCrash() {
  tone({ freq: 190, endFreq: 68, type: 'sawtooth', duration: 0.34, gain: 0.14 });
  tone({ freq: 120, endFreq: 52, type: 'square', duration: 0.26, gain: 0.06, delay: 0.04 });
}

export function playVictory() {
  const melody = [523, 659, 784, 659, 1047, 988, 1047];
  const delays = [0, 0.09, 0.18, 0.27, 0.36, 0.5, 0.62];
  const durs = [0.09, 0.09, 0.1, 0.09, 0.16, 0.12, 0.4];
  melody.forEach((f, i) => {
    tone({ freq: f, type: 'triangle', duration: durs[i], gain: 0.11, delay: delays[i] });
  });
}

export function playBuy() {
  tone({ freq: 698, type: 'triangle', duration: 0.09, gain: 0.11, delay: 0 });
  tone({ freq: 880, type: 'triangle', duration: 0.09, gain: 0.11, delay: 0.06 });
  tone({ freq: 1175, type: 'sine', duration: 0.22, gain: 0.1, delay: 0.12 });
}

export function playGiftOpen() {
  // Drum-pop followed by sparkling rising arpeggio
  tone({ freq: 210, endFreq: 520, type: 'triangle', duration: 0.12, gain: 0.13, delay: 0 });
  const sparkle = [587, 740, 880, 1175, 1480];
  sparkle.forEach((f, i) => {
    tone({ freq: f, type: i >= 3 ? 'sine' : 'triangle', duration: i === 4 ? 0.34 : 0.13, gain: 0.1, delay: 0.1 + i * 0.055 });
  });
}

export function playRadarPing(distance = 0) {
  if (distance === 0) {
    playCorrect();
    return;
  }
  const pitch = Math.max(360, 920 - distance * 95);
  tone({ freq: pitch, endFreq: pitch * 1.18, type: 'sine', duration: 0.16, gain: 0.1 });
  tone({ freq: pitch * 1.5, type: 'triangle', duration: 0.12, gain: 0.05, delay: 0.08 });
}
