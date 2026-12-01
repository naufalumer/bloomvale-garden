// Bloomvale audio — music, SFX and ambience, all synthesised with WebAudio.
// No audio files, no network: plucked-string melody, splash, chime, pop,
// coin clink and a day-end lullaby sting, plus birds and bees.

let ctx = null;
let musicTimer = 0;
let ambienceTimer = 0;
let muted = false;

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

/** A short plucked note: triangle wave with a fast decay. */
function pluck(freq, when, dur = 0.35, vol = 0.12, type = 'triangle') {
  const c = ensureCtx();
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, when);
  gain.gain.linearRampToValueAtTime(vol, when + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  osc.connect(gain).connect(c.destination);
  osc.start(when);
  osc.stop(when + dur + 0.05);
}

/** A soft noise burst (water splash, weed rustle). */
function noiseBurst(when, dur = 0.3, vol = 0.15, lowpass = 1200) {
  const c = ensureCtx();
  const len = Math.max(1, Math.floor(c.sampleRate * dur));
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  src.buffer = buf;
  const filter = c.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const gain = c.createGain();
  gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(c.destination);
  src.start(when);
}

// Pentatonic melody for the gentle acoustic loop (C major pentatonic).
const MELODY = [523.25, 587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33];
const BASS = [130.81, 174.61, 196.0, 146.83];

/** Start the music loop + ambience. Call once, after the first user gesture. */
export function startAudio() {
  if (musicTimer) return;
  ensureCtx();
  let step = 0;
  const tick = () => {
    if (muted) return;
    const now = ctx.currentTime + 0.05;
    const note = MELODY[step % MELODY.length];
    pluck(note, now, 0.5, 0.09);
    if (step % 2 === 0) pluck(note / 2, now, 0.6, 0.06, 'sine');
    if (step % 4 === 0) pluck(BASS[(step / 4 | 0) % BASS.length], now, 0.9, 0.07, 'sine');
    step += 1;
  };
  tick();
  musicTimer = window.setInterval(tick, 520);
  // Ambience: a bird chirp every few seconds, bees hum near the hive.
  ambienceTimer = window.setInterval(() => {
    if (muted || Math.random() > 0.6) return;
    const now = ctx.currentTime + 0.05;
    const base = 2200 + Math.random() * 1200;
    pluck(base, now, 0.09, 0.04, 'sine');
    pluck(base * 1.2, now + 0.09, 0.08, 0.035, 'sine');
  }, 4000);
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function sfxPlant() {
  const c = ensureCtx();
  pluck(392, c.currentTime, 0.15, 0.12);
  pluck(523.25, c.currentTime + 0.07, 0.2, 0.1);
}

export function sfxWater() {
  const c = ensureCtx();
  noiseBurst(c.currentTime, 0.45, 0.18, 900);
  pluck(660, c.currentTime + 0.1, 0.15, 0.05, 'sine');
}

export function sfxHarvest() {
  const c = ensureCtx();
  const now = c.currentTime;
  [880, 1046.5, 1318.5].forEach((f, i) => pluck(f, now + i * 0.07, 0.3, 0.11));
}

export function sfxCoin() {
  const c = ensureCtx();
  const now = c.currentTime;
  pluck(1318.5, now, 0.12, 0.1, 'sine');
  pluck(1760, now + 0.08, 0.2, 0.09, 'sine');
}

export function sfxWeed() {
  const c = ensureCtx();
  noiseBurst(c.currentTime, 0.15, 0.12, 2400);
  pluck(220, c.currentTime, 0.12, 0.08, 'square');
}

export function sfxRabbit() {
  const c = ensureCtx();
  pluck(180, c.currentTime, 0.18, 0.12, 'square');
  pluck(140, c.currentTime + 0.1, 0.2, 0.1, 'square');
}

export function sfxDayEnd() {
  const c = ensureCtx();
  const now = c.currentTime;
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => pluck(f, now + i * 0.16, 0.6, 0.1));
}

export function sfxError() {
  const c = ensureCtx();
  pluck(196, c.currentTime, 0.15, 0.08, 'square');
}
