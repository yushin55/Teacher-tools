import { read, write } from './store';

// 효과음. 파일 없이 브라우저가 바로 만들어 냅니다.
let ctx;
const audio = () => {
  if (read('mute', false)) return null;
  ctx ??= new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
};

function tone(freq, at = 0, length = 0.12, { type = 'triangle', volume = 0.16, to } = {}) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + at, o = a.createOscillator(), g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + length);
  g.gain.setValueAtTime(volume, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + length);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + length + 0.02);
}

function noise(at = 0, length = 0.1, volume = 0.12, cutoff = 1200) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + at, b = a.createBuffer(1, Math.ceil(a.sampleRate * length), a.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  s.buffer = b; f.type = 'lowpass'; f.frequency.value = cutoff; g.gain.value = volume;
  s.connect(f).connect(g).connect(a.destination);
  s.start(t);
}

export const sfx = {
  tick: () => tone(1500, 0, 0.03, { type: 'square', volume: 0.05 }),
  pop: () => tone(420, 0, 0.12, { to: 880 }),
  drop: () => tone(300, 0, 0.18, { to: 120, type: 'sine', volume: 0.25 }),
  hop: () => tone(260 + Math.random() * 300, 0, 0.1, { to: 700, volume: 0.07 }),
  stamp: () => { noise(0, 0.09, 0.4, 500); tone(110, 0, 0.12, { type: 'sine', volume: 0.35 }); },
  drum: (sec = 1) => { for (let t = 0; t < sec; t += 0.055) noise(t, 0.05, 0.05 + 0.12 * (t / sec), 700); },
  tada: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, i === 3 ? 0.7 : 0.16, { volume: 0.18 })),
  boom: () => { noise(0, 0.6, 0.35, 420); tone(90, 0, 0.5, { type: 'sine', to: 40, volume: 0.35 }); },
  growl: () => { tone(95, 0, 0.7, { type: 'sawtooth', to: 55, volume: 0.2 }); noise(0, 0.6, 0.2, 350); },
};

export const setMute = (on) => write('mute', on);
