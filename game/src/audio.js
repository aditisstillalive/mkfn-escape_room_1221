// Every sound is synthesised with WebAudio on the spot - no sound files. Keys thunk, dials tick
// with a heavy detent, locks clunk open, cracks shatter, pickups pluck, hints breathe, and under it
// all a low detuned drone that never quite settles. Started by the first click (browsers require it).

let ac = null;
let master = null;
let drone = null;
let muted = false;

export function startAudio() {
  if (ac) {
    if (ac.state === 'suspended') ac.resume();
    return;
  }
  const Ctx = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!Ctx) return;
  ac = new Ctx();
  master = ac.createGain();
  master.gain.value = muted ? 0 : 0.7;
  master.connect(ac.destination);
  startDrone();
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.setTargetAtTime(muted ? 0 : 0.7, ac.currentTime, 0.05);
  return muted;
}

function noiseBuffer(seconds) {
  const buf = ac.createBuffer(1, Math.floor(ac.sampleRate * seconds), ac.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i += 1) d[i] = Math.random() * 2 - 1;
  return buf;
}

/** A burst of filtered noise: the body of clicks, clunks and cracks. */
function noise(at, dur, freq, q, gain, type = 'bandpass') {
  const src = ac.createBufferSource();
  src.buffer = noiseBuffer(dur);
  const f = ac.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = ac.createGain();
  g.gain.setValueAtTime(gain, at);
  g.gain.exponentialRampToValueAtTime(0.001, at + dur);
  src.connect(f).connect(g).connect(master);
  src.start(at);
}

/** A pitched tone with a fast attack and a decay, optionally sliding. */
function tone(at, freq, dur, gain, type = 'sine', slideTo = null) {
  const o = ac.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(freq, at);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, at + dur);
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(gain, at + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  o.connect(g).connect(master);
  o.start(at);
  o.stop(at + dur + 0.05);
}

function startDrone() {
  drone = ac.createGain();
  drone.gain.value = 0.05;
  drone.connect(master);
  for (const [f, type] of [[55, 'sine'], [55.7, 'sine'], [82.4, 'triangle'], [116.9, 'sine']]) {
    const o = ac.createOscillator();
    o.type = type;
    o.frequency.value = f;
    const lfo = ac.createOscillator();
    lfo.frequency.value = 0.05 + Math.random() * 0.08;
    const depth = ac.createGain();
    depth.gain.value = f * 0.004;
    lfo.connect(depth).connect(o.frequency);
    o.connect(drone);
    o.start();
    lfo.start();
  }
}

const SOUNDS = {
  key: (t) => {
    tone(t, 180, 0.08, 0.25, 'square', 90);
    noise(t, 0.05, 2400, 2, 0.25);
  },
  clear: (t) => noise(t, 0.12, 900, 1, 0.3),
  tick: (t) => {
    noise(t, 0.04, 3200, 6, 0.5);
    tone(t, 120, 0.09, 0.3, 'sine', 60);
  },
  set: (t) => {
    tone(t, 90, 0.25, 0.5, 'sine', 45);
    noise(t, 0.12, 600, 2, 0.4);
  },
  unlock: (t) => {
    tone(t, 70, 0.4, 0.6, 'sine', 40);
    noise(t, 0.2, 400, 1, 0.5);
    tone(t + 0.18, 523, 0.9, 0.12, 'triangle');
    tone(t + 0.26, 784, 1.1, 0.1, 'triangle');
    tone(t + 0.34, 1046, 1.3, 0.06, 'sine');
  },
  crack: (t) => {
    noise(t, 0.5, 5000, 0.7, 0.6, 'highpass');
    noise(t, 0.25, 1800, 3, 0.5);
    tone(t, 1900, 0.3, 0.12, 'sawtooth', 300);
    tone(t, 60, 0.4, 0.5, 'sine', 30);
  },
  deny: (t) => tone(t, 110, 0.18, 0.25, 'square', 80),
  rattle: (t) => {
    for (let i = 0; i < 4; i += 1) noise(t + i * 0.045, 0.04, 1500 + i * 200, 4, 0.35);
  },
  pickup: (t) => {
    tone(t, 660, 0.25, 0.2, 'triangle');
    tone(t + 0.06, 990, 0.3, 0.14, 'sine');
  },
  combine: (t) => {
    noise(t, 0.08, 2000, 3, 0.3);
    tone(t + 0.05, 440, 0.4, 0.15, 'triangle');
    tone(t + 0.12, 660, 0.5, 0.12, 'triangle');
  },
  note: (t) => {
    tone(t, 1318, 1.4, 0.05, 'sine', 1300);
    tone(t + 0.02, 1975, 1.2, 0.03, 'sine');
  },
  glance: (t) => tone(t, 880, 0.15, 0.03, 'sine'),
  select: (t) => noise(t, 0.05, 1200, 2, 0.15),
  hint: (t) => {
    noise(t, 1.2, 700, 0.6, 0.12, 'lowpass');
    tone(t + 0.1, 330, 1.0, 0.05, 'sine', 320);
  },
  fit: (t) => {
    noise(t, 0.08, 1100, 2, 0.4);
    tone(t + 0.07, 140, 0.2, 0.4, 'square', 70);
  },
  creak: (t) => tone(t, 95, 0.7, 0.18, 'sawtooth', 160),
  flip: (t) => noise(t, 0.6, 3000, 1, 0.12, 'highpass'),
  ignite: (t) => noise(t, 0.4, 900, 0.5, 0.45, 'lowpass'),
  escape: (t) => {
    for (let i = 0; i < 5; i += 1) tone(t + i * 0.12, 392 * 2 ** (i / 5), 1.6, 0.06, 'sine');
  },
  tune: (t) => {
    // the music box: thin and a little out of tune; three notes are the three lit numerals
    const notes = [784, 698, 659, 587, 523, 587, 784, 932, 880];
    notes.forEach((f, i) => tone(t + i * 0.32, f * (1 + (i % 3) * 0.004), 0.6, 0.12, 'triangle'));
  },
};

/** Play the sounds for a frame's events. */
export function playEvents(events) {
  if (!ac || muted) return;
  const t = ac.currentTime + 0.01;
  for (const e of events) SOUNDS[e.type]?.(t);
}
