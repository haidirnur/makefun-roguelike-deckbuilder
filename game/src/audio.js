// Synthesised WebAudio sounds for FOLDWARD: paper whooshes, snips, thuds
// and a soft marimba-ish arpeggio. No audio files; everything is oscillators
// and filtered noise, created lazily on the first user gesture.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, { type = 'sine', gain = 0.12, slideTo = null, delay = 0 } = {}) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(dur, { gain = 0.1, from = 3000, to = 500, delay = 0 } = {}) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const length = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, length, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(from, t0);
  filter.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  const amp = ac.createGain();
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  draw() { noise(0.12, { gain: 0.05, from: 2400, to: 900 }); },
  play() { noise(0.16, { gain: 0.09, from: 1600, to: 4200 }); tone(520, 0.12, { type: 'triangle', gain: 0.05, slideTo: 780 }); },
  snip() { noise(0.07, { gain: 0.14, from: 5200, to: 2600 }); noise(0.07, { gain: 0.1, from: 4600, to: 2200, delay: 0.08 }); },
  hit() { tone(160, 0.18, { type: 'square', gain: 0.07, slideTo: 70 }); noise(0.12, { gain: 0.08, from: 900, to: 300 }); },
  block() { tone(340, 0.14, { type: 'triangle', gain: 0.09 }); tone(510, 0.16, { type: 'triangle', gain: 0.06, delay: 0.05 }); },
  hurt() { tone(220, 0.25, { type: 'sawtooth', gain: 0.06, slideTo: 110 }); },
  gold() { tone(1180, 0.1, { type: 'triangle', gain: 0.07 }); tone(1560, 0.16, { type: 'triangle', gain: 0.07, delay: 0.07 }); },
  heal() { [523, 659, 784].forEach((f, i) => tone(f, 0.22, { type: 'sine', gain: 0.07, delay: i * 0.09 })); },
  power() { [392, 587, 880].forEach((f, i) => tone(f, 0.3, { type: 'triangle', gain: 0.07, delay: i * 0.08 })); },
  turn() { tone(440, 0.12, { type: 'triangle', gain: 0.06 }); },
  click() { tone(700, 0.05, { type: 'triangle', gain: 0.04 }); },
  win() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.4, { type: 'triangle', gain: 0.09, delay: i * 0.13 })); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.45, { type: 'sine', gain: 0.09, delay: i * 0.18 })); },
};
