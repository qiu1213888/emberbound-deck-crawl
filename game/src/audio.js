// Tiny WebAudio synth: every sound is generated, no audio files, no network.
// M toggles mute. The context is created lazily on the first user gesture.

let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(dur, gain = 0.08, delay = 0, lowpass = 1200) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const amp = ac.createGain();
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  toggleMute() {
    muted = !muted;
    return muted;
  },
  isMuted: () => muted,
  click() { tone(660, 0.06, 'triangle', 0.06); },
  draw() { noise(0.09, 0.05, 0, 2400); },
  play() { tone(440, 0.12, 'triangle', 0.1, 660); noise(0.08, 0.04, 0, 3000); },
  hit() { noise(0.14, 0.14, 0, 900); tone(140, 0.16, 'square', 0.07, 70); },
  block() { tone(320, 0.14, 'triangle', 0.1, 240); tone(960, 0.08, 'sine', 0.05); },
  hurt() { tone(220, 0.22, 'sawtooth', 0.09, 110); },
  poison() { tone(520, 0.25, 'sine', 0.07, 260); },
  heal() { tone(523, 0.18, 'sine', 0.08); tone(784, 0.24, 'sine', 0.08, null, 0.1); },
  gold() { tone(1180, 0.09, 'square', 0.045); tone(1560, 0.14, 'square', 0.045, null, 0.07); },
  die() { tone(300, 0.4, 'triangle', 0.11, 60); noise(0.3, 0.08, 0, 600); },
  turn() { tone(392, 0.1, 'triangle', 0.07); tone(523, 0.12, 'triangle', 0.07, null, 0.08); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, 'triangle', 0.1, null, i * 0.13)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.36, 'triangle', 0.1, null, i * 0.16)); },
};
