// Lantern of the Lost Tide — every sound is synthesized with WebAudio.
// No audio files exist: a click is a short blip, a pickup a two-note chime,
// the door a filtered noise sweep, the win a small arpeggio, and the sea is
// looped filtered noise kept very quiet underneath. Nothing plays before the
// player's first gesture (browsers demand that), and M mutes everything.

let ctx = null;
let master = null;
let seaGain = null;
let muted = false;

function ensure() {
  if (ctx) return true;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
    startSea();
    return true;
  } catch {
    return false;
  }
}

/** The sea: brown noise through a low-pass, swelling slowly, very quiet. */
function startSea() {
  const len = ctx.sampleRate * 4;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i += 1) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 3.5;
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 320;
  seaGain = ctx.createGain();
  seaGain.gain.value = 0.05;
  src.connect(filter);
  filter.connect(seaGain);
  seaGain.connect(master);
  src.start();
  // Slow swell: the tide breathing, one cycle every ~9 seconds.
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.11;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.02;
  lfo.connect(lfoGain);
  lfoGain.connect(seaGain.gain);
  lfo.start();
}

function tone(freq, dur, type, vol, when = 0, slideTo = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g);
  g.connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, filterFreq, vol, when = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + when;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq;
  filter.Q.value = 0.8;
  const g = ctx.createGain();
  g.gain.value = vol;
  src.connect(filter);
  filter.connect(g);
  g.connect(master);
  src.start(t0);
}

export const sfx = {
  /** Call on the first pointer/key gesture; safe to call more than once. */
  unlock() {
    if (ensure() && ctx.state === 'suspended') ctx.resume().catch(() => {});
  },
  click() {
    if (!ensure()) return;
    tone(660, 0.07, 'triangle', 0.12);
  },
  hover() {
    if (!ensure()) return;
    tone(880, 0.04, 'sine', 0.04);
  },
  pickup() {
    if (!ensure()) return;
    tone(523.25, 0.12, 'sine', 0.16);
    tone(783.99, 0.18, 'sine', 0.14, 0.09);
  },
  door() {
    if (!ensure()) return;
    noiseBurst(0.5, 300, 0.22);
    tone(98, 0.45, 'sawtooth', 0.05, 0, 55);
  },
  pour() {
    if (!ensure()) return;
    noiseBurst(0.7, 900, 0.1);
    tone(220, 0.5, 'sine', 0.06, 0.05, 330);
  },
  denied() {
    if (!ensure()) return;
    tone(196, 0.16, 'square', 0.07);
    tone(155.56, 0.2, 'square', 0.06, 0.1);
  },
  win() {
    if (!ensure()) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => tone(f, 0.5, 'sine', 0.15, i * 0.13));
    tone(1318.5, 0.9, 'sine', 0.1, 0.55);
  },
  toggleMute() {
    muted = !muted;
    if (master) master.gain.value = muted ? 0 : 0.5;
    return muted;
  },
  get muted() {
    return muted;
  },
};
